import { normalize } from "./language";

// Index concepts across scripts, rather than translating visitors' sentences.
// Multiword aliases are matched as phrases, including Banglish spelling variations.
const aliases = {
  suhel: "suhel|sohel|suhail|suhelr|suheler|সুহেল|সোহেল|সুহাইল",
  profile: "about suhel|about sheikh|who is he|who is suhel|who is sheikh|who s suhel|who are you|full name|his name|suhel s name|suhel er nam|নাম|what does suhel do|what does he do|সুহেল কী করেন|সুহেল কি করেন|introduce|introduction|profile|biography|background|পরিচয়|পরিচিতি|সম্পর্কে|পরিচিত|কে|somporke|shomporke|porichoy|ke|suhel ki kore|নিজের সম্পর্কে",
  education: "study|studies|studying|graduate|graduation|graduating|degree|nsu|north south|university|college|school|bba|education|academic background|educational|student at|পড়ে|পড়ছেন|পড়াশোনা|লেখাপড়া|পড়াশুনা|বিশ্ববিদ্যালয়|শিক্ষাগত|যোগ্যতা|এনএসইউ|বিবিএ|pore|porashona|porashuna|porche|poren",
  semester: "semester|term|সেমিস্টার|semister",
  major: "major|majors|specialisation|specialization|mis|declared|মেজর|বিভাগ|ঘোষণা",
  mix: "majors|largest major|major distribution|major wise|common major|representation|which major had|fields of study|মেজরভিত্তিক|মেজরগুলো|বেশি শিক্ষার্থী",
  career: "goal|goals|career|interests|interest|interested|seeking|looking for|direction|aspiration|aspirations|future|target role|after graduation|career plans|wants to work|কাজ করতে চান|finance analytics|ক্যারিয়ার|আগ্রহ|লক্ষ্য|ভবিষ্যৎ|আগ্রহী|লক্ষ|চান|চায়|agroho|agrohi|chay|chai",
  intern: "internship|internships|intern|interns|ইন্টার্নশিপ|ইন্টার্ন",
  fit: "fit|suitable|suitability|consider|hire|hiring|candidate|offer|why should|good match|recruit|potential|relevant|value add|worth considering|good choice|right person|right candidate|উপযুক্ত|যোগ্য|কেন নেব|নেওয়া উচিত|নিয়োগ|প্রার্থী|কেন নিব|upojukto|joggo|nibo|keno nebo",
  skills: "skill|skills|strength|strengths|abilities|ability|capabilities|capability|proficiency|proficient|know|knows|strongest|good at|comfortable|দক্ষতা|দক্ষ|জানে|পারেন|পারে|স্কিল|জানেন|ভালো|bhalo|valo|pare|paren|jane|janen",
  learning: "learn|learning|improving|developing|currently learning|development|শিখছেন|শিখছে|শেখার|শিখতে|চর্চা|shikhche|shikhtese|shikhe|sikhche",
  projects: "projects|project|case studies|case study|portfolio work|প্রজেক্ট|প্রোজেক্ট|প্রকল্প|কাজগুলো|প্রজেক্টস|projeckt|projekt|projectgula|projectgulo|kaj|কাজ",
  list: "list|all|which projects|what projects|examples|how many projects|ki ki|koyta project|shob|sob|কী কী|কি কি|কোন কোন|কতগুলো|সব|তালিকা|কয়টা|কটি",
  excel: "excel|spreadsheet|এক্সেল|এক্সেলে",
  bi: "power bi|powerbi|পাওয়ার বিআই|পাওয়ার বি আই",
  python: "python|পাইথন",
  olist: "olist|ol ist|ecommerce|e commerce|orders|order|delivery|deliveries|delivered|fulfilment|fulfillment|brazilian|brazil|ওলিস্ট|অলিস্ট|অর্ডার|ডেলিভারি|ই কমার্স|ডেলিভারির",
  sql: "sql|sqls|product analysis|products|territory|territories|sales regions|order details|order headers|joins|join|inner join|এসকিউএল|এস কিউ এল|পণ্য|বিক্রয়|অঞ্চল|জয়েন",
  student: "statistics|stats|statistical|student performance|student project|student performance project|student insights|student sample|student statistics|student dataset|student analysis|student data|student workbook|student grades|academic insights|academic performance|students|student excel|cgpa distribution|academic project|শিক্ষার্থী|শিক্ষার্থীর|ছাত্র|ছাত্রী|পরিসংখ্যান|স্ট্যাটিস্টিক্স|স্টুডেন্ট|ফলাফল বিশ্লেষণ",
  average: "mean|median|average|avg|standard deviation|sd|গড়|মধ্যক|বিচ্যুতি|gor|গড়ে",
  cgpa: "cgpa|c g p a|gpa|সিজিপিএ|সিজিপিএর|জিপিএ|সি জি পি এ|grades|grade|marks|সিজিপিএটা|গ্রেড|রেজাল্ট",
  methods: "method|methods|methodology|workflow|process|approach|techniques|technique|steps|formulas|formula|pivot|pivots|queries|query|joins|join|syntax|functions|filters|tables|chart|charts|bar chart|histogram|frequency|পদ্ধতি|ধাপ|চার্ট|গ্রাফ|হিস্টোগ্রাম|ফর্মুলা|কোয়েরি|বিশ্লেষণ করেছে|কীভাবে|কিভাবে|কোন উপায়ে|kivabe|kibhabe|kemne",
  tools: "tool|tools|software|technology|technologies|tech stack|টুল|টুলস|সফটওয়্যার|ব্যবহার|babohar|bebohar|byabohar|use korse|use koreche",
  findings: "findings|outcome|outcomes|result|results|metrics|insight|insights|find|found|discover|conclusion|takeaways|takeaway|conclusions|ফলাফল|পর্যবেক্ষণ|কী পেয়েছে|ফল|জানতে|paise|pelo|peyeche",
  limits: "issues|issue|challenge|challenges|problem|limitation|limitations|missing|unknown|incomplete|data quality|gaps|bias|representative|generalise|generalize|anomalies|সমস্যা|সীমাবদ্ধতা|বাদ|ঘাটতি|অসম্পূর্ণ|সমস্যাগুলো|shomossha",
  recommend: "recommend|recommendations|recommendation|suggest|suggestions|improve|improved|improvements|improvement|next steps|actions|সুপারিশ|পরামর্শ|উন্নতি|করণীয়|poramorsho",
  sample: "sample|dataset|records|sample size|observations|how many students|koto jon|kotojon|কতজন|কত জন|নমুনা|ডেটাসেট|ডাটাসেট|ডেটা সেট",
  share: "distribution|percentage|proportion|share|percent|বণ্টন|শতাংশ|ভাগ|হার",
  time: "late|delay|delays|late rate|on time count|timing|দেরি|বিলম্ব|সময়মতো|deri",
  quartile: "quartile|quartiles|iqr|q1|q3|outliers|outlier|box plot|কোয়ার্টাইল|ব্যতিক্রমী",
  volume: "yearly|annual|purchase year|by year|প্রতিবছর|বছরভিত্তিক",
  analysis: "analysis|analytics|analysed|analyzed|analyse|analyze|বিশ্লেষণ|অ্যানালাইসিস",
  code: "code|snippet|example query|actual query|show the query|write the query|query ta|কোড|কোয়েরিটি|কোয়েরি দেখাও",
  credential: "certificate|certificates|certification|certifications|credentials|credential|training|courses|course|qualifications|award|সনদ|সার্টিফিকেট|সার্টিফিকেশন|কোর্স|প্রশিক্ষণ|সনদপত্র",
  google: "google|গুগল",
  ibm: "ibm|আইবিএম|আই বি এম",
  genAi: "generative ai|genai|gen ai|জেনারেটিভ এআই",
  aspire: "aspire|cohort|leadership|leaders program|আস্পায়ার|নেতৃত্ব",
  courses: "gp academy|grameenphone|grameen phone|ai era|গ্রামীণফোন",
  cv: "cv|resume|résumé|সিভি|জীবনবৃত্তান্ত",
  github: "github|repository|repositories|repo|গিটহাব",
  linkedin: "linkedin|linked in|লিংকডইন|লিঙ্কডইন",
  contact: "contact|contact details|email|mail|e mail|reach|connect|get in touch|যোগাযোগ|ইমেইল|মেইল|ইমেল|jogajog",
  navigation: "navigation|navigate|sections|browse|site map|সেকশন|বিভাগগুলো",
  download: "download|file|workbook|xlsx|spreadsheet file|csv|ডাউনলোড|ফাইল|ওয়ার্কবুক",
  detail: "detail|details|detailed|more|in depth|elaborate|walk me through|thoroughly|deep dive|বিস্তারিত|বিস্তারিতে|আরও|আরো|খুলে বলো|bistarito|bistarit|aro|aar o",
  reference: "it|its|this|that|these|those|there|here|same|previous|one|এটা|ওটা|সেটা|এটি|ওটি|সেটি|এখানে|ওখানে|এতে|ওতে|এই|ওই|এটার|তার|এখান|ওটার|ota|eta|oita|eita|ekhane|oikhane|etar|otar|tar",
  compare: "compare|comparison|difference|versus|vs|তুলনা|পার্থক্য|tulona",
} as const;

export type Concept = keyof typeof aliases;
const index = new Map<string, Concept[]>();
for (const key of Object.keys(aliases) as Concept[]) {
  for (const term of aliases[key].split("|")) {
    const alias = normalize(term);
    index.set(alias, [...(index.get(alias) ?? []), key]);
  }
}

export function concepts(query: string) {
  const words = query.replace(/\b(suhel|olist|sql|excel|project|skill|certificate)(?:er|ta|gula|gulo|te|r)\b/g,"$1").split(" ");
  const result = new Set<Concept>();
  for (let i=0; i<words.length; i++) {
    for (let n=1; n<=4 && i+n<=words.length; n++) {
      const phrase = words.slice(i,i+n).join(" ");
      const stem = phrase.replace(/(গুলোতে|গুলো|টির|গুলোকে|গুলোর|গুলি|গুলা|টায়|টিতে|টাকে|টার|তে|টা|টি|দের|য়ের|এর|ের|র|ে)$/u, "");
      for (const hit of index.get(phrase) ?? index.get(stem) ?? []) result.add(hit);
    }
  }
  return result;
}
