import { sameOrigin } from "../../server/origin";
import { resolve, sources, type Turn } from "../../content/knowledge";
import { evidence, knownId, type EvidenceId } from "../../content/evidence";
import { containsPrivateText, notices, replyLanguage } from "../../content/language";
import { createProvider } from "../../server/chat-provider";
import { admission, pauseCloud } from "../../server/chat-limit";

const json = (data: unknown, status = 200, extra: Record<string,string> = {}) => Response.json(data,{status,headers:{"Cache-Control":"no-store",...extra}});

async function readInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error("invalid");
  const bytes: number[] = [];
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    if (bytes.length + value.length > 8192) { await reader.cancel(); throw Error("large"); }
    bytes.push(...value);
  }
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(new Uint8Array(bytes)));
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({error:"Origin rejected"},403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return json({error:"JSON required"},415);
  if (Number(request.headers.get("content-length")) > 8192) return json({error:"Request too large"},413);
  let input;
  try { input = await readInput(request); } catch (e) { return json({error:"Invalid request"}, e instanceof Error && e.message === "large" ? 413 : 400); }

  const language = typeof input?.question === "string" ? replyLanguage(input.question) : "en";
  if (!input || typeof input.question !== "string" || !input.question.trim() || input.question.length > 600 ||
      !Array.isArray(input.history) || input.history.length > 3 ||
      !input.history.every((s: unknown)=>typeof s === "string" && s.length <= 600) ||
      (input.answers !== undefined && (!Array.isArray(input.answers) || input.answers.length!==input.history.length ||
        !input.answers.every((id:unknown)=>id===null || knownId(id)))) ||
      (input.source !== undefined && !sources.some(s=>s.title===input.source))) {
    return json({error:notices[language].invalid},400);
  }
  const question = input.question.trim();
  const history: Turn[] = [];
  const recentQuestions: string[] = [], priorEvidence: string[] = [];
  for (let i=0; i<input.history.length; i++) {
    const text: string = input.history[i];
    if (containsPrivateText(text)) continue;
    let prior = resolve(text,history).fallback;
    const id: EvidenceId | null | undefined = input.answers?.[i];
    // The first retained question may itself be a follow-up. Recheck its
    // claimed topic against the question using only canonical public facts.
    if (i===0 && id && prior.source?.id !== id) {
      const hint: Turn = {role:"assistant",mode:"Portfolio sources",text:"",source:evidence(id,"en")};
      const replay = resolve(text,[hint]).fallback;
      if (replay.source?.id === id) prior = replay;
    }
    const source = prior.source;
    history.push(prior);
    if (source) {
      recentQuestions.push(text);
      priorEvidence.push(source.title);
    }
  }
  // Compatibility with the English client from the preceding deployment.
  if (!input.answers && input.source) {
    const source = sources.find(s=>s.title===input.source);
    history.push({role:"assistant",text:"",mode:"Portfolio sources",source});
  }
  const {fallback,records,language:reply} = resolve(question,history);
  const provider = createProvider();
  // Keep sensitive, code, contact and credential-status answers deterministic.
  if (!provider || !fallback.source || containsPrivateText(question) ||
      ["genAi","aspire","gpAward","credentials","education","major","contact","linkedin","github","sqlCode"].includes(fallback.source.id)) {
    return json(fallback);
  }
  const limited = (seconds:number) => json({...fallback,notice:notices[reply].limit},429,{"Retry-After":String(seconds)});
  const retry = await admission(request);
  if (retry) return limited(retry);
  const result = await provider.generate({question,recentQuestions,priorEvidence,language:reply,evidence:records});
  if (result.turn) {
    const references = result.turn.references ?? [];
    const extras = fallback.references?.filter(s=>!records.some(r=>r.id===s.id)) ?? [];
    return json({...result.turn,references:[...references,...extras]});
  }
  if (result.reason === "limit") {
    const wait = result.retryAfter || 60;
    pauseCloud(wait);
    return limited(wait);
  }
  return json({...fallback,notice:notices[reply].provider});
}
