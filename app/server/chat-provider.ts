import { instruction, type PortfolioSource, type Turn } from "../content/knowledge";
import { groundedText } from "../content/grounding";
import type { Language } from "../content/language";

const models = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
type Context = {
  question: string;
  recentQuestions: string[];
  priorEvidence?: string[];
  language?: Language;
  evidence: PortfolioSource[];
};
type Result = {turn?: Turn; reason?: "unavailable" | "limit"; retryAfter?: number};
export interface ChatProvider { generate(context: Context): Promise<Result> }

export function providerConfig(env: Record<string, string | undefined> = process.env) {
  const model = env.AI_MODEL || models[0];
  if ((env.AI_PROVIDER || "groq") !== "groq" || !env.GROQ_API_KEY?.trim() || !models.includes(model)) return null;
  return {key: env.GROQ_API_KEY.trim(), model, allowAlternate: model === models[0]};
}

function grounded(content: string, context: Context): Turn | undefined {
  const item = JSON.parse(content);
  const language = context.language ?? "en";
  if (!Array.isArray(item?.sources) || !item.sources.length || item.sources.length > context.evidence.length ||
      !item.sources.every((id: unknown) => Number.isInteger(id) && Number(id) >= 1 && Number(id) <= context.evidence.length)) return;
  const references = context.evidence.filter((_, i) => item.sources.includes(i + 1));
  if (!groundedText(item.answer,references,language)) return;
  return {role:"assistant", language, text:item.answer.trim(), mode:"Cloud AI", source:references[0], references};
}

function retrySeconds(value: string | null) {
  const seconds = value && /^\d+$/.test(value) ? Number(value) : (Date.parse(value ?? "")-Date.now())/1000;
  return Number.isFinite(seconds) ? Math.min(86400,Math.max(1,Math.ceil(seconds))) : 60;
}

export function createProvider(env: Record<string, string | undefined> = process.env, send: typeof fetch = fetch): ChatProvider | null {
  const config = providerConfig(env);
  if (!config) return null;
  return {async generate(context) {
    const candidates = config.allowAlternate ? models : [config.model];
    const deadline = Date.now()+8000;
    const language = context.language === "bn" ? "natural Bengali in Bengali script, even for romanized Banglish" : "English";
    const messages = [
      {role:"system", content:instruction + " Answer in " + language +
        ". Prefer wording from the passages. Preserve Latin digits. Use short paragraphs or Markdown bullets, bold labels and inline code, with no HTML or links. Return a JSON object with answer (string) and sources (array of 1-based evidence IDs)."},
      {role:"user", content:JSON.stringify({
        question:context.question,
        recentExchanges:context.recentQuestions.slice(-3).map((question,i)=>({
          question, previousTopic:context.priorEvidence?.[i],
        })),
        evidence:context.evidence.map((s,i)=>({id:i+1,title:s.label,fact:s.fact})),
      })},
    ];
    for (const [index,model] of candidates.entries()) {
      const remaining = deadline-Date.now();
      if (remaining <= 0) break;
      // Reserve time for the smaller model even when the primary times out.
      const signal = AbortSignal.timeout(Math.min(remaining, index===0 && candidates.length>1 ? 5000 : 8000));
      try {
        const response = await send("https://api.groq.com/openai/v1/chat/completions", {
          method:"POST", cache:"no-store", redirect:"error", signal,
          headers:{"Content-Type":"application/json",Authorization:"Bearer " + config.key},
          body:JSON.stringify({model, max_completion_tokens:640, reasoning_effort:"low", response_format:{type:"json_object"}, messages}),
        });
        // Authentication and explicit backoff apply to the shared account.
        if (response.status===401) return {reason:"unavailable"};
        if (response.status===429) return {reason:"limit",retryAfter:retrySeconds(response.headers.get("retry-after"))};
        if (!response.ok) continue;
        const data = await response.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (typeof raw !== "string") continue;
        const turn = grounded(raw,context);
        if (!turn) continue;
        if (models.includes(data.model)) turn.model = data.model;
        return {turn};
      } catch { /* Network failure, timeout or malformed response. Try the next candidate. */ }
    }
    return {reason:"unavailable"};
  }};
}
