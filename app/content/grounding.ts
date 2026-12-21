import type { PortfolioSource } from "./evidence";
import { normalize, type Language } from "./language";

const numbers = (s: string) => s.normalize("NFKC")
  .replace(/[০-৯]/g,n => String(n.charCodeAt(0) - 0x9e6))
  .replace(/,(?=\d{3}\b)/g,"").replace(/\s*(?:percent\b|শতাংশ|%)/g,"%")
  .match(/\d+(?:\.\d+)?%?/g) ?? [];
const neutral = new Set(normalize(
  "a an about also across and are as at be by can case checked contains contain cover covers data did do does each example for from had has have he here his how in include includes into is it its mainly of on one out over project result results see shows study studies suhel that the these this those through to together using used uses was were what where which with workbook work analysed analyzed " +
  "সুহেল সুহেলের তিনি তাঁর এই এতে এখানে যে যেসব যা তা আছে করা করেছেন করতে কাজ থেকে নিয়ে ও আর এবং ছিল মধ্যে মোট জন টি হিসেবে হলো দেখা যায় তথ্য বিশ্লেষণ ব্যবহার হয়েছে করে হয় তার জন্য যেমন এইভাবে তাই দিয়ে প্রজেক্ট প্রজেক্টে প্রায় অর্ডার শিক্ষার্থী"
).split(" "));

const terms = (s:string) => normalize(s).split(" ").map(t=>t
  .replace(/(?:গুলো|টির|টি|টিতে|দের|য়ের|তে|ের|কে|র|ে)$/u,"")
  .replace(/^([a-z]{4,})s$/,"$1"));

// This is a conservative acceptance filter, not a second generative model.
// Unsupported wording, citations or numbers fall back to curated public text.
export function groundedText(text: unknown, records: PortfolioSource[], language: Language): text is string {
  if (typeof text !== "string" || !text.trim() || text.length > 2400 || !records.length ||
      /(?:https?:|www\.|@|<|>|\]\(|javascript:|data:|[\u0000-\u0008\u200b-\u200f\u202a-\u202e\u2066-\u2069])/i.test(text)) return false;
  if ((language==="bn") !== /[\u0980-\u09ff]/.test(text)) return false;
  if (language==="bn" && (text.match(/[\u0980-\u09ff]/g)?.length ?? 0) < 6) return false;

  const q = normalize(text);
  if (/his (?:personal )?(?:cgpa|grade)|suhel s (?:cgpa|gpa)|(?:সুহেলের|তার|তাঁর) (?:সিজিপিএ|cgpa)|\b(?:employed|salary|employee|expert|advanced|mastered|hired|officially|professional experience|interned|worked at|declared|earned|guaranteed)\b|বিশেষজ্ঞ|চাকরি|বেতন|আনুষ্ঠানিকভাবে|অফিসিয়াল/.test(q)) return false;
  const facts = records.map(s=>s.fact).join(" ");
  const known = new Set(numbers(facts));
  if (numbers(text).some(n=>!known.has(n))) return false;
  const sourceTerms = new Set(terms(facts));
  let anchors = 0;
  for (const term of terms(text)) {
    if (!term || /^\d+$/.test(term)) continue;
    if (sourceTerms.has(term)) { if (!neutral.has(term)) anchors++; continue; }
    if (!neutral.has(term)) return false;
  }
  if (!anchors) return false;
  if (/\b(?:suhel|his|he)\s+(?:has|had|got|scored|received|earned|is|was)\s+\d|সুহেল(?:ের)? (?:পেয়েছেন|পেয়েছে|নিজের) \d/.test(q)) return false;
  // Reject exchanged metrics even if both numbers occur in the same passage.
  const numeric = text.replace(/[০-৯]/g,n=>String(n.charCodeAt(0)-0x9e6)).replace(/,(?=\d{3}\b)/g,"")
    .replace(/[*_`]/g,"").normalize("NFKC").toLowerCase();
  const bindings: [RegExp,string][] = [
    [/(?:mean(?: cgpa)?|average cgpa|গড়(?: cgpa)?)\s*(?:is|was|ছিল|হলো|:)?\s*(\d+\.\d+)/g,"3.17"],
    [/(?:median(?: cgpa)?|মধ্যক)\s*(?:is|was|ছিল|হলো|:)?\s*(\d+\.\d+)/g,"3.14"],
    [/(?:standard deviation|মানক বিচ্যুতি)\s*(?:of|is|was|ছিল|হলো|:)?\s*(\d+\.\d+)/g,"0.38"],
    [/(\d+)(?:টি)?\s*(?:orders?\s+)?(?:were\s+)?(?:delivered|অর্ডার ডেলিভারি হয়েছে)/g,"96478"],
    [/(?:delivered orders|orders delivered|ডেলিভারি হয়েছে)\s*(?:were|was|:)?\s*(\d+)/g,"96478"],
    [/(?:total orders|মোট অর্ডার)\s*(?:were|was|:)?\s*(\d+)/g,"99441"],
    [/(?:late deliveries|late orders)\s*(?:were|was|:)?\s*(\d+)/g,"7827"],
    [/(\d+(?:\.\d+)?)\s*(?:days\b|দিন)/g,"12.5"],
    [/(\d+)(?:টি)?\s*(?:orders?\s+)?(?:were\s+)?(?:late|arrived late|অর্ডার দেরিতে)/g,"7827"],
    [/(\d+)(?:টি)?\s*(?:distinct\s+)?(?:products?\b|আলাদা পণ্য)/g,"25"],
    [/(\d+)(?:টি)?\s*(?:sales\s+)?(?:territories|বিক্রয় অঞ্চল)/g,"10"],
  ];
  if (records.every(s=>s.id==="student" || s.id==="studentSample")) {
    bindings.push([/(\d+)(?:টি)?\s*(?:majors\b|মেজর)/g,"16"]);
    if (/\b16 students?\b|16 জন শিক্ষার্থী|\b50 majors?\b|50টি মেজর/.test(numeric)) return false;
  }
  if (records.some(s=>s.topic==="student") &&
      /\b(?:his|personal|suhel s|he has|he had) (?:mean |average |own )?(?:cgpa|gpa|grades?)\b|সুহেলের (?:নিজের |গড় )?(?:সিজিপিএ|cgpa)/.test(q)) return false;
  for (const [pattern, expected] of bindings) {
    for (const match of numeric.matchAll(pattern)) if (match[1]!==expected) return false;
  }
  return true;
}
