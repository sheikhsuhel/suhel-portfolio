import { lookup, type Turn } from "./knowledge";
import { containsPrivateText, notices, replyLanguage } from "./language";

// Keep the last three exchanges in memory. A short source ID represents the
// assistant's answer. Never submit answer prose or a visitor-supplied URL.
export function requestBody(question: string, history: Turn[]) {
  const pairs: { question: string; id: string | null }[] = [];
  for (let i=1; i<history.length; i++) {
    const ask = history[i-1], reply = history[i];
    if (ask.role !== "user" || reply.role !== "assistant" || containsPrivateText(ask.text)) continue;
    pairs.push({question:ask.text.slice(0,600),id:reply.source?.id ?? null});
  }
  const recent = pairs.slice(-3);
  const encode = () => JSON.stringify({question, history:recent.map(p=>p.question), answers:recent.map(p=>p.id)});
  while (recent.length && new TextEncoder().encode(encode()).length > 8192) recent.shift();
  return encode();
}

export async function askPortfolio(question: string, history: Turn[]): Promise<Turn> {
  const language = replyLanguage(question,history.at(-1)?.language);
  if (containsPrivateText(question)) return lookup(question,history);
  try {
    const result = await fetch("/api/chat",{
      method:"POST", headers:{"Content-Type":"application/json"}, signal:AbortSignal.timeout(10000),
      body:requestBody(question,history),
    });
    if (result.ok || result.status === 429) {
      const turn = await result.json() as Turn;
      if (turn.role === "assistant" && turn.text && turn.mode) return turn;
    } else if (result.status===400 || result.status===413) {
      return {role:"assistant",language, text:notices[language].invalid};
    }
  } catch { /* Keep public sources accessible when the network is offline. */ }
  const fallback = lookup(question,history);
  return fallback.source ? {...fallback,notice:notices[language].offline} : fallback;
}
