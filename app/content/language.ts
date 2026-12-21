export type Language = "en" | "bn";
export type InputLanguage = Language | "banglish";

export const unavailable = {
  en: "I don't have verified information about that yet.",
  bn: "এই বিষয়ে আমার কাছে এখনো যাচাইকৃত তথ্য নেই।",
};

export const notices = {
  en: {
    offline: "The chat service is offline. I’m using the public portfolio.",
    limit: "The cloud limit was reached. Here’s what the portfolio confirms.",
    provider: "Cloud AI is unavailable. This answer comes from portfolio sources.",
    invalid: "Please enter a question of up to 600 characters.",
  },
  bn: {
    offline: "চ্যাট সার্ভিসে সংযোগ করা যায়নি। পোর্টফোলিওর তথ্য থেকে উত্তর দিচ্ছি।",
    limit: "আপাতত ক্লাউডে প্রশ্নের সীমা শেষ। পোর্টফোলিও থেকে যা জানা যায় তা বলছি।",
    provider: "ক্লাউড AI এখন পাওয়া যাচ্ছে না। উত্তরটি পোর্টফোলিওর তথ্য থেকে দেওয়া হয়েছে।",
    invalid: "অনুগ্রহ করে ৬০০ অক্ষরের মধ্যে একটি প্রশ্ন লিখুন।",
  },
};

export function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase()
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/[০-৯]/g, n => String(n.charCodeAt(0) - 0x9e6))
    .replace(/([a-z])([\u0980-\u09ff])/g, "$1 $2")
    .replace(/([\u0980-\u09ff])([a-z])/g, "$1 $2")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim()
    // In this short identity question, “k” is the Banglish spelling of কে.
    .replace(/^(suhel|sohel|suhail) k$/, "$1 ke");
}

const roman = new Set((
  "ami amar amake apni tumi tomar shey se tar taar tader orar unar uni nam naam oita ota oi eita eta ekhane oikhane " +
  "er ta tah te tay ti ke ki kii kno keno kibhabe kivabe kmne kemne kemon konta kon kono koy koyta " +
  "koita kotota koto kotogulo kotogula kothay kothai kobe kokhon ache achhe ase achey chilo chhilo " +
  "hoyeche hoise hoyeche hoyse korse koreche korechhe korche kore kori korlo kora korar koro koraise " +
  "dekhaw dekhao dekha dekhbo dekhi dekhte dao daw den diba din bolo bolen bolben bolun bolba bol " +
  "ektu aktu details-e bistarito bistarit somporke shomporke bepare bujhao bujhiye bujhaiya janan jane " +
  "jani janate jante pare paren paro valo bhalo shikhe shikhche shikhse shikhtese pore porche porashona " +
  "babohar bebohar byabohar bebhohar jonno jonne joggo upojukto dorkar gula gulo gular gulor gulote " +
  "shob sob ar aar aar-o aro aaro niye jodi naki nai na shathe sathe banglay banglai banglish"
).split(" "));

export function detectLanguage(question: string): InputLanguage {
  const q = normalize(question);
  if (/[\u0980-\u09ff]/.test(q)) return "bn";
  const tokens = q.split(" ");
  if (tokens.some(w => roman.has(w) || /^(?:suhel|sohel|suh[eai]l|olist|project|skill|certificate|excel|sql)(?:er|r|ta|gula|gulo|te|e)$/.test(w))) return "banglish";
  return "en";
}

export function replyLanguage(question: string, previous: Language = "en"): Language {
  const q = normalize(question);
  if (/\b(?:in english|english please|english e (?:bolo|bolun)|reply english)\b|ইংরেজিতে/.test(q)) return "en";
  if (/\bin (?:bangla|bengali|banglish)\b|বাংলায়|বাংলায়/.test(q)) return "bn";
  // A project name alone carries no grammatical signal.
  if (/^(?:sql|excel|python|power bi|olist|ibm|cgpa|github|cv)$/.test(q)) return previous;
  return detectLanguage(question) === "en" ? "en" : "bn";
}

export function containsPrivateText(text: string) {
  const plain = text.normalize("NFKC").replace(/[০-৯]/g, n => String(n.charCodeAt(0) - 0x9e6));
  return /(?:gsk_|sk-|ghp_|github_pat_|AKIA)\S+|[\w.+-]+@[\w.-]+\.\w+|(?:\d[ ()-]?){9,}|https?:\/\/\S+|(?:password|api key|secret|token|পাসওয়ার্ড|পাসওয়ার্ড|টোকেন)\s*[:=]/i.test(plain);
}
