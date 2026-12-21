import { olistCaseStudy as olist } from "./olist-case-study";
import { credentials, courses, site, sqlProject } from "./portfolio";
import { student } from "./student-insights";
import type { Language } from "./language";

const project = "/projects/" + olist.slug;
const sqlExample = "\n\n```sql\nSELECT ProductID, ListPrice, Size FROM Production.Product\nWHERE Color = 'black'\nAND (NAME LIKE 'ML%'\nOR NAME LIKE 'MO%')\nAND ProductID BETWEEN 1 AND 4000\nAND color is not NULL\nORDER BY ProductID DESC;\n```";

// Stable IDs are used across languages. Only the server's own copy of a record
// can supply a fact or a citation to the provider.
const records = {
  about: {
    topic: "profile", title: "About Suhel", href: "/#about", label: "সুহেলের পরিচয়",
    en: "Sheikh Suhel Ahmed is a BBA student at North South University completing his third semester. He is interested in internships in data analysis, business analysis and finance analytics.",
    bn: "শেখ সুহেল আহমেদ North South University-তে BBA পড়ছেন। তিনি এখন তৃতীয় সেমিস্টার শেষ করছেন। Data Analytics, Business Analysis ও Finance Analytics নিয়ে কাজ করতে আগ্রহী।",
  },
  education: {
    topic: "education", title: "Education", href: "/#education", label: "শিক্ষাগত যোগ্যতা",
    en: "Suhel studies business and is completing his third semester as a BBA student at North South University. He intends to major in Management Information Systems (MIS) and expects to graduate in 2029.",
    bn: "সুহেল North South University-তে BBA-র তৃতীয় সেমিস্টার শেষ করছেন। তিনি Management Information Systems (MIS) মেজর হিসেবে নিতে চান। তাঁর পড়াশোনা 2029 সালে শেষ হওয়ার কথা।",
  },
  student: {
    topic: "student", title: student.title, href: student.path, label: "Student Performance & Academic Insights",
    en: `In Student Performance & Academic Insights, Suhel analysed 50 students across 16 majors in Microsoft Excel. The mean CGPA was 3.17, the median was 3.14 and the sample standard deviation was 0.38. ${student.finding}`,
    bn: "সুহেল Microsoft Excel-এ 16টি মেজরের 50 জন শিক্ষার্থীর ফল বিশ্লেষণ করেছেন। গড় CGPA ছিল 3.17, মধ্যক 3.14 এবং নমুনার standard deviation 0.38। 36 জনের (72%) CGPA ছিল 3.00 বা তার বেশি। সবচেয়ে বেশি শিক্ষার্থী (19 জন) ছিলেন 3.00–3.24 সীমায়।",
  },
  studentMethods: {
    topic: "student", title: "Student analysis methods", href: student.path + "#workflow", label: "পরিসংখ্যানের পদ্ধতি",
    en: "In Excel, Suhel built frequency tables for CGPA ranges and majors, calculated counts and percentages and plotted a histogram and a bar chart. He also calculated the mean, median, sample standard deviation and quartiles.",
    bn: "Excel-এ সুহেল মেজর ও CGPA-র শ্রেণি অনুযায়ী শিক্ষার্থীর সংখ্যা ও শতকরা হার বের করেছেন। তিনি frequency table, histogram ও bar chart দিয়ে বণ্টন দেখিয়েছেন। গড়, মধ্যক, sample standard deviation ও quartile-ও হিসাব করেছেন।",
  },
  studentMix: {
    topic: "student", title: "Major distribution and limitations", href: student.path + "#findings", label: "মেজর অনুযায়ী বণ্টন",
    en: `Finance was the largest major with 11 students (22%), followed by Accounting with 10 (20%) and Marketing with 7 (14%). ${student.mix} Nine majors had only one student each. The sample cannot establish how the wider student population performs.`,
    bn: "Finance-এ 11 জন (22%), Accounting-এ 10 জন (20%) ও Marketing-এ 7 জন (14%) শিক্ষার্থী ছিলেন। এই তিন মেজর থেকেই এসেছেন নমুনার 56%। 9টি মেজরে মাত্র একজন করে থাকায় এই নমুনা দিয়ে সব মেজরের ফল তুলনা করা কঠিন।",
  },
  workbook: {
    topic: "student", title: "Download the student analysis workbook", href: student.workbook, label: "Excel ফাইল ডাউনলোড",
    en: "The Excel workbook contains the student data, two frequency tables, charts, descriptive statistics, semester probabilities and findings.",
    bn: "Excel ফাইলে মূল ডেটা, দুটি frequency table, চার্ট, গড় ও standard deviation-এর হিসাব, সেমিস্টারভিত্তিক সম্ভাবনা এবং পর্যবেক্ষণ দেখতে পাবেন।",
  },
  olist: {
    topic: "olist", title: olist.title, href: project, label: "Olist Order Delivery Analysis",
    en: "Suhel analysed 99,441 Olist orders in Excel. Of those, 96,478 were delivered. Delivery took 12.5 days on average. Among orders with known timing, 91.9% arrived on time and 7,827 arrived late.",
    bn: "সুহেল Excel-এ Olist-এর 99,441টি অর্ডার বিশ্লেষণ করেছেন। এর মধ্যে 96,478টি ডেলিভারি হয়েছে। গড়ে সময় লেগেছে 12.5 দিন। যেসব অর্ডারের ডেলিভারির সময় যাচাই করা গেছে, সেগুলোর 91.9% সময়মতো পৌঁছেছে। 7,827টি অর্ডার দেরিতে পৌঁছেছে।",
  },
  olistMethods: {
    topic: "olist", title: "Excel workflow", href: project + "#workflow", label: "Olist-এর Excel বিশ্লেষণ",
    en: "Suhel used Excel formulas (`IF`, `AND`, `OR`, `DAYS`), three pivot tables, a KPI summary and charts. He grouped orders by status, purchase year and delivery timing.",
    bn: "সুহেল Excel-এ `IF`, `AND`, `OR` ও `DAYS` দিয়ে ডেলিভারির সময় ও অবস্থা নির্ণয় করেছেন। তিনটি pivot table-এ অর্ডারের অবস্থা, কেনার বছর এবং ডেলিভারি সময়মতো হয়েছে কি না দেখিয়েছেন। এরপর KPI ও চার্ট দিয়ে ফলাফল তুলে ধরেছেন।",
  },
  olistActions: {
    topic: "olist", title: "Olist recommendations", href: project + "#findings", label: "Olist বিশ্লেষণের সুপারিশ",
    en: "Suhel recommended comparing approval, carrier handoff and delivery timestamps to locate delays. He also recommended checking the 2,965 orders with incomplete timing data.",
    bn: "দেরি ঠিক কোন ধাপে হচ্ছে, তা জানতে সুহেল অর্ডার অনুমোদন, কুরিয়ারের কাছে হস্তান্তর ও গ্রাহকের কাছে পৌঁছানোর সময় তুলনা করার পরামর্শ দিয়েছেন। 2,965টি অর্ডারের অসম্পূর্ণ তারিখও যাচাই করা দরকার।",
  },
  sql: {
    topic: "sql", title: "SQL product analysis", href: sqlProject.path, label: "SQL দিয়ে পণ্য বিশ্লেষণ",
    en: "Suhel joined products, order details, order headers and sales territories to identify where selected black ML and MO products sold. The CSV has 7,591 rows covering 25 products and 10 territories. Rows represent matches to order details, so a product can appear repeatedly.",
    bn: "সুহেল SQL ব্যবহার করে দেখেছেন, যেসব কালো পণ্যের নাম ML বা MO দিয়ে শুরু সেগুলো কোন কোন অঞ্চলে বিক্রি হয়েছে। চারটি টেবিল যুক্ত করে 7,591টি সারিতে 25টি আলাদা পণ্য ও 10টি বিক্রয় অঞ্চল পেয়েছেন। একটি পণ্য একাধিক সারিতে থাকতে পারে।",
  },
  skills: {
    topic: "skills", title: "Skills and evidence", href: "/#skills", label: "দক্ষতার প্রমাণ",
    en: "Suhel’s strongest project evidence is in Excel and SQL. He used formulas, pivot tables and descriptive statistics in Excel. He filtered products and joined four tables in SQL. He studied Python through IBM and is developing his Power BI skills.",
    bn: "সুহেল Excel-এ formula, pivot table ও বর্ণনামূলক পরিসংখ্যান ব্যবহার করেছেন। SQL দিয়ে পণ্য বাছাই করেছেন এবং চারটি টেবিল যুক্ত করেছেন। IBM-এর কোর্সে তিনি Python দিয়ে ডেটা বিশ্লেষণ শিখেছেন। তিনি এখন Power BI ও ব্যবসায়িক কেস বিশ্লেষণের দক্ষতা বাড়াচ্ছেন।",
  },
  credentials: {
    topic: "credentials", title: "Credentials", href: "/#certificates", label: "সনদ ও প্রশিক্ষণ",
    en: "The portfolio includes Google Data Analytics, IBM Data Analysis with Python, the Aspire Leaders Program (Cohort 3), and three Grameenphone Academy courses in Data Analytics in the AI Era. IBM Generative AI is listed as additional training.",
    bn: "সুহেলের সনদের মধ্যে আছে Google Data Analytics, IBM Data Analysis with Python, Aspire Leaders Program এবং Grameenphone Academy-র তিনটি কোর্স। IBM Generative AI অতিরিক্ত প্রশিক্ষণ হিসেবে তালিকাভুক্ত।",
  },
  google: {
    topic: "google", title: "Google credential", href: credentials[0].verify, label: "Google-এর সনদ যাচাই",
    en: "Suhel completed the nine-course Google Data Analytics Professional Certificate on March 24, 2026.",
    bn: "সুহেল 24 মার্চ 2026-এ নয়টি কোর্সের Google Data Analytics Professional Certificate সম্পন্ন করেছেন।",
  },
  ibm: {
    topic: "ibm", title: "IBM credential", href: credentials[1].verify, label: "IBM-এর সনদ যাচাই",
    en: "Suhel completed IBM Data Analysis with Python on September 25, 2026. The portfolio links to the Coursera verification record.",
    bn: "সুহেল 25 সেপ্টেম্বর 2026-এ IBM-এর Data Analysis with Python কোর্স শেষ করেছেন। Coursera-তে সনদটি যাচাই করতে পারেন।",
  },
  aspire: {
    topic: "aspire", title: "Aspire certificate", href: credentials[2].pdf, label: "Aspire-এর সনদ",
    en: "The public Aspire Institute certificate records completion of all modules and 40 hours of the 2026 Aspire Leaders Program in September 2026. Suhel identifies Cohort 3. The certificate does not specify a cohort number.",
    bn: "Aspire Institute-এর সনদ অনুযায়ী সুহেল সেপ্টেম্বর 2026-এ Aspire Leaders Program-এর 40 ঘণ্টা ও সব মডিউল শেষ করেছেন। সুহেল তাঁর ব্যাচকে Cohort 3 বলেছেন। সনদে ব্যাচ নম্বর উল্লেখ নেই।",
  },
  courses: {
    topic: "courses", title: "Course documents", href: "/#certificates", label: "Grameenphone Academy-র কোর্স",
    en: "The three Grameenphone Academy course documents are Data Foundations with AI (August 17, 2026), AI-Powered Analytics (August 25, 2026), and From Insights to Influence (August 31, 2026).",
    bn: "Grameenphone Academy-তে সুহেল Data Foundations with AI (17 আগস্ট), AI-Powered Analytics (25 আগস্ট) ও From Insights to Influence (31 আগস্ট) শেষ করেছেন। তিনটি সনদই 2026 সালের।",
  },
  olistGaps: {
    topic: "olist", title: "Delivery data limitations", href: project, label: "অসম্পূর্ণ ডেটা",
    en: "The workbook classifies 2,965 orders with missing dates as Unknown. Suhel calculated the on-time rate only from the orders with known timing.",
    bn: "2,965টি অর্ডারের প্রয়োজনীয় তারিখ ছিল না। সুহেল সেগুলোকে `Unknown` হিসেবে আলাদা রেখেছেন। তাই সময়মতো পৌঁছানোর হার হিসাব করেছেন শুধু যেসব অর্ডারের সময় জানা ছিল, সেগুলো দিয়ে।",
  },
  sqlMethods: {
    topic: "sql", title: "SQL methods", href: sqlProject.sql, label: "SQL কোয়েরি",
    en: "Suhel filtered products with `WHERE`, `LIKE` and `BETWEEN`, then sorted with `ORDER BY`. He used `INNER JOIN` to connect products, sales details, order headers and sales territories.",
    bn: "সুহেল `WHERE`, `LIKE` ও `BETWEEN` দিয়ে পণ্য বাছাই করেছেন এবং `ORDER BY` দিয়ে সাজিয়েছেন। `INNER JOIN` দিয়ে পণ্য, বিক্রির বিস্তারিত তথ্য, অর্ডারের মূল তথ্য ও বিক্রয় অঞ্চলের টেবিল যুক্ত করেছেন।",
  },
  sqlResults: {
    topic: "sql", title: "SQL results", href: sqlProject.csv, label: "SQL ফলাফল ডাউনলোড",
    en: "The query output contains 7,591 matched rows for 25 products across 10 territories. This shows geographic coverage for the selected products. It does not establish profit, revenue growth or a top-performing territory.",
    bn: "CSV-তে 7,591টি সারি আছে। এগুলো 25টি আলাদা পণ্য ও 10টি বিক্রয় অঞ্চলের তথ্য। কোন অঞ্চলে কী পণ্য বিক্রি হয়েছে তা বোঝা যায়। মোট আয় বের করতে বিক্রির পরিমাণ ও প্রকৃত বিক্রয়মূল্যও লাগবে।",
  },
  analysis: {
    topic: "analysis", title: "Business analysis in practice", href: project, label: "ব্যবসায়িক বিশ্লেষণ",
    en: "In the Olist study, Suhel checked which orders could be assessed before calculating the on-time rate. Counting missing delivery dates as delays would distort that measure.",
    bn: "ডেলিভারির নির্ভরযোগ্যতা বোঝার আগে সুহেল দেখেছেন কোন অর্ডারের সময় যাচাই করা যায়। তারিখ না থাকা অর্ডারকে দেরিতে পৌঁছানো অর্ডার ধরে নিলে ফল বদলে যেত।",
  },
  python: {
    topic: "python-tech", title: "Python coursework", href: credentials[1].verify, label: "Python শেখার প্রমাণ",
    en: "Python can be used to clean, transform and summarize tabular data. Suhel’s documented evidence is IBM Data Analysis with Python coursework. His projects demonstrate Excel and SQL. The portfolio does not establish production Python experience.",
    bn: "সুহেল IBM-এর Data Analysis with Python কোর্স শেষ করেছেন এবং Python চর্চা করছেন। তাঁর প্রকাশিত প্রজেক্টগুলোতে Excel ও SQL-এর কাজ দেখা যায়। পেশাগতভাবে Python ব্যবহারের তথ্য যাচাই করা যায়নি।",
  },
  genAi: {
    topic: "ibm-gen", title: "Published IBM evidence", href: "/#certificates", label: "IBM Generative AI প্রশিক্ষণ",
    en: "Suhel lists IBM Generative AI as additional training. The portfolio does not provide an issuer record or document confirming an IBM Generative AI credential.",
    bn: "IBM Generative AI অতিরিক্ত প্রশিক্ষণ হিসেবে উল্লেখ আছে। এর সনদ যাচাইয়ের জন্য কোনো নথি বা ইস্যুকারীর লিংক প্রকাশিত হয়নি।",
  },
  gpAward: {
    topic: "courses", title: "Grameenphone Academy records", href: "/#certificates", label: "প্রশিক্ষণের নথি",
    en: "Three Grameenphone Academy course certificates are public. They establish course completion. A separate Data Analytics in the AI Era program award is not verified by these documents.",
    bn: "Grameenphone Academy-র তিনটি আলাদা কোর্সের সনদ আছে। পুরো Data Analytics in the AI Era প্রোগ্রামের জন্য আলাদা সনদ যাচাই করা যায়নি।",
  },
  foundations: {
    topic: "foundations", title: "Data Foundations with AI", href: courses[0].pdf, label: "Data Foundations with AI",
    en: "Grameenphone Academy’s Data Foundations with AI certificate names Sheikh Suhel and is dated August 17, 2026.",
    bn: "Grameenphone Academy-এর Data Foundations with AI সনদে Sheikh Suhel-এর নাম এবং 17 আগস্ট 2026 তারিখ রয়েছে।",
  },
  powered: {
    topic: "powered", title: "AI-Powered Analytics", href: courses[1].pdf, label: "AI-Powered Analytics",
    en: "Grameenphone Academy’s AI-Powered Analytics certificate names Sheikh Suhel and is dated August 25, 2026.",
    bn: "Grameenphone Academy-এর AI-Powered Analytics সনদে Sheikh Suhel-এর নাম এবং 25 আগস্ট 2026 তারিখ রয়েছে।",
  },
  influence: {
    topic: "influence", title: "From Insights to Influence", href: courses[2].pdf, label: "From Insights to Influence",
    en: "Grameenphone Academy’s From Insights to Influence certificate names Sheikh Suhel and is dated August 31, 2026.",
    bn: "Grameenphone Academy-এর From Insights to Influence সনদে Sheikh Suhel-এর নাম এবং 31 আগস্ট 2026 তারিখ রয়েছে।",
  },
  cv: {
    topic: "cv", title: "Download CV (PDF)", href: site.cv, label: "CV ডাউনলোড (PDF)",
    en: "Suhel’s one-page CV summarises his BBA studies, Excel and SQL projects, skills and training.",
    bn: "সুহেলের এক পাতার CV-তে তাঁর পড়াশোনা, Excel ও SQL প্রজেক্ট, দক্ষতা ও প্রশিক্ষণের সারাংশ আছে।",
  },
  projects: {
    topic: "projects", title: "Selected projects", href: "/#projects", label: "সব প্রজেক্ট",
    en: "Suhel has published three analytics projects.\n\n- **Olist Order Delivery Analysis** — delivery reliability in Excel.\n- **Student Performance & Academic Insights** — CGPA and major distributions for 50 students in Excel.\n- **Product Analysis Using SQL** — 25 products across 10 sales territories.",
    bn: "সুহেলের তিনটি প্রকাশিত প্রজেক্ট আছে।\n\n- **Olist Order Delivery Analysis** — Excel-এ ডেলিভারির সময় ও নির্ভরযোগ্যতা।\n- **Student Performance & Academic Insights** — Excel-এ 50 জন শিক্ষার্থীর CGPA ও মেজরের বণ্টন।\n- **Product Analysis Using SQL** — 10টি বিক্রয় অঞ্চলে 25টি পণ্যের বিশ্লেষণ।",
  },
  navigation: {
    topic: "navigation", title: "Portfolio navigation", href: "/#home", label: "পোর্টফোলিওর বিভাগ",
    en: "From the top menu, choose Projects to open the case studies, About and Education for Suhel’s background, Skills and Credentials for training, or Contact for his CV, GitHub and LinkedIn.",
    bn: "Projects-এ প্রজেক্টগুলো, About ও Education-এ সুহেলের পরিচয় ও পড়াশোনা এবং Skills ও Credentials-এ দক্ষতা ও সনদ পাবেন। Contact থেকে CV, GitHub ও LinkedIn দেখতে পারবেন।",
  },
  contact: {
    topic: "contact", title: "Contact Suhel", href: "/#contact", label: "যোগাযোগ",
    en: `Email Suhel at ${site.email} or use the LinkedIn link in Contact.`,
    bn: `সুহেলকে ${site.email} ঠিকানায় ইমেইল করতে পারেন। Contact বিভাগে তাঁর LinkedIn ও GitHub লিংকও পাবেন।`,
  },
  fit: {
    topic: "career", title: "Internship fit", href: "/#projects", label: "ইন্টার্নশিপের জন্য প্রাসঙ্গিক কাজ",
    en: "Suhel can show how he checks data quality, chooses a denominator and joins records. In Excel, he separated missing delivery dates before calculating Olist’s on-time rate. In SQL, he distinguished sales rows from distinct products. These are useful examples for a data or business analyst internship.",
    bn: "সুহেলের কাজ থেকে তিনটি দক্ষতার প্রমাণ মেলে। তিনি ডেটার ঘাটতি খুঁজতে পারেন, সঠিক ভিত্তিতে শতকরা হার হিসাব করতে পারেন এবং একাধিক টেবিল যুক্ত করতে পারেন। Excel-এ Olist-এর যেসব অর্ডারের তারিখ ছিল না, সেগুলো আলাদা করেছেন আর SQL-এ বিক্রির সারি ও আলাদা পণ্যের সংখ্যার পার্থক্য দেখিয়েছেন। Data Analyst ইন্টার্নশিপে এ কাজগুলো প্রাসঙ্গিক।",
  },
  goals: {
    topic: "career", title: "Career interests", href: "/#about", label: "পেশাগত আগ্রহ",
    en: "Suhel is looking for an internship in data analysis, business analysis or finance analytics. He is developing his Power BI, Python and business case analysis skills.",
    bn: "সুহেল Data Analysis, Business Analysis বা Finance Analytics-এ ইন্টার্নশিপ খুঁজছেন। তিনি Power BI, Python ও ব্যবসায়িক কেস বিশ্লেষণের দক্ষতা বাড়াচ্ছেন।",
  },
  learning: {
    topic: "skills", title: "Learning direction", href: "/#skills", label: "যা শিখছেন",
    en: "Suhel is developing Power BI and Python skills and practising business case analysis. His published analytics projects demonstrate Excel and SQL.",
    bn: "সুহেল এখন Power BI ও Python চর্চা করছেন এবং ব্যবসায়িক কেস বিশ্লেষণ শিখছেন। তাঁর প্রকাশিত প্রজেক্টে Excel ও SQL-এর ব্যবহার দেখা যায়।",
  },
  excel: {
    topic: "skills", title: "Excel projects", href: "/#projects", label: "Excel-এর কাজ",
    en: "Two projects demonstrate Suhel’s Excel skills. He used formulas, pivot tables and KPIs to analyse Olist deliveries. In the student study he built frequency tables, calculated sample standard deviation and visualised CGPAs with a histogram.",
    bn: "দুটি প্রজেক্টে সুহেলের Excel দক্ষতা দেখা যায়। Olist-এ তিনি formula, pivot table ও KPI দিয়ে ডেলিভারি বিশ্লেষণ করেছেন। শিক্ষার্থীদের ফল বিশ্লেষণে frequency table বানিয়েছেন, sample standard deviation হিসাব করেছেন এবং histogram দিয়ে CGPA-র বণ্টন দেখিয়েছেন।",
  },
  github: {
    topic: "contact", title: "Portfolio on GitHub", href: site.github, label: "GitHub রিপোজিটরি",
    en: "Suhel’s public GitHub portfolio contains the website source, SQL queries, CSV output and Excel analysis workbook.",
    bn: "সুহেলের GitHub রিপোজিটরিতে পোর্টফোলিওর কোড, SQL কোয়েরি, CSV ফলাফল এবং Excel ফাইল পাবেন।",
  },
  linkedin: {
    topic: "contact", title: "LinkedIn", href: site.linkedin, label: "LinkedIn প্রোফাইল",
    en: "You can reach Suhel through his public LinkedIn profile.",
    bn: "LinkedIn প্রোফাইল থেকে সরাসরি সুহেলের সঙ্গে যোগাযোগ করতে পারেন।",
  },
  quartiles: {
    topic: "student", title: "Quartiles and outliers", href: student.path + "#findings", label: "কোয়ার্টাইল ও ব্যতিক্রমী মান",
    en: "Using the medians of the two sorted halves, Suhel calculated Q1 of 2.97 and Q3 of 3.36, giving an IQR of 0.39. The embedded plot uses different labels. He retained the score of 2.00 below the lower fence of 2.385.",
    bn: "সাজানো ডেটার দুই অর্ধের মধ্যক থেকে Q1 হয়েছে 2.97 এবং Q3 হয়েছে 3.36। তাই IQR হলো 0.39। ফাইলের box plot-এর লেবেল কিছুটা আলাদা। নিচের সীমা 2.385-এর কম হলেও 2.00 স্কোরটি বিশ্লেষণে রাখা হয়েছে।",
  },
  studentSample: {
    topic: "student", title: "Dataset and scope", href: student.path + "#dataset", label: "নমুনার বিবরণ",
    en: "The workbook records semester, major and CGPA for 50 students in 16 majors. CGPAs range from 2.00 to 3.90. The results describe this sample only.",
    bn: "প্রতি সারিতে একজন শিক্ষার্থীর সেমিস্টার, মেজর ও CGPA আছে। 16টি মেজরের 50 জন শিক্ষার্থীর CGPA 2.00 থেকে 3.90 পর্যন্ত। ফলাফল শুধু এই নমুনার জন্য প্রযোজ্য।",
  },
  studentSemester: {
    topic: "student", title: "Semesters in the sample", href: student.path + "#findings", label: "সেমিস্টারভিত্তিক ফল",
    en: "The third semester was the most common in the sample, with 12 of 50 students (24%). The weighted average semester number was 4.46.",
    bn: "এই নমুনায় সবচেয়ে বেশি শিক্ষার্থী তৃতীয় সেমিস্টারের। 50 জনের মধ্যে 12 জন (24%) এই সেমিস্টারে ছিলেন। সেমিস্টার নম্বরের ভারিত গড় 4.46।",
  },
  olistData: {
    topic: "olist", title: "Olist dataset on Kaggle", href: olist.dataset.url, label: "Kaggle-এ Olist ডেটাসেট",
    en: "The Brazilian E-Commerce Public Dataset by Olist is available on Kaggle. Suhel analysed the order table with 99,441 rows and 10 fields. Olist published the original data.",
    bn: "সুহেল Kaggle-এ প্রকাশিত Brazilian E-Commerce Public Dataset by Olist-এর অর্ডার টেবিল ব্যবহার করেছেন। এতে 99,441টি সারি ও 10টি ফিল্ড ছিল। মূল ডেটা প্রকাশ করেছে Olist।",
  },
  olistBreakdown: {
    topic: "olist", title: "Delivery classification", href: project + "#findings", label: "ডেলিভারির শ্রেণিবিন্যাস",
    en: "The delivery classification pivot shows 88,649 orders on time, 7,827 late and 2,965 with unknown timing. The late rate was 8.1% among orders with known timing.",
    bn: "সময়মতো পৌঁছেছে 88,649টি অর্ডার, দেরিতে পৌঁছেছে 7,827টি এবং 2,965টির সময় জানা যায়নি। যেগুলোর সময় জানা গেছে, সেগুলোর 8.1% দেরিতে পৌঁছেছে।",
  },
  sqlCode: {
    topic: "sql", title: "View query on GitHub", href: `${site.github}/blob/main/product_analysis.sql`, label: "GitHub-এ SQL কোয়েরি",
    en: "The first query selects black products whose names start with `ML` or `MO` and sorts their IDs in descending order." + sqlExample,
    bn: "প্রথম কোয়েরিতে `ML` বা `MO` দিয়ে নাম শুরু হওয়া কালো পণ্যগুলো বেছে নিয়ে ProductID বড় থেকে ছোট ক্রমে সাজানো হয়েছে।" + sqlExample,
  },
  major: {
    topic: "education", title: "Intended major", href: "/#education", label: "পছন্দের মেজর",
    en: "Management Information Systems (MIS) is Suhel’s intended major. The portfolio does not confirm an official declaration.",
    bn: "সুহেল Management Information Systems (MIS) মেজর হিসেবে নিতে চান। তিনি আনুষ্ঠানিকভাবে এটি ঘোষণা করেছেন কি না, সে তথ্য যাচাই করা যায়নি।",
  },
  olistTimeline: {
    topic: "olist", title: "Order volume by year", href: project, label: "বছর অনুযায়ী অর্ডার",
    en: "The purchase-year pivot shows 329 orders in 2016, 45,101 in 2017 and 54,011 in 2018.",
    bn: "বছরভিত্তিক pivot table-এ 2016 সালে 329টি, 2017 সালে 45,101টি এবং 2018 সালে 54,011টি অর্ডার দেখা যায়।",
  },
  sqlGithub: {
    topic: "sql", title: "SQL source on GitHub", href: `${site.github}/blob/main/product_analysis.sql`, label: "GitHub-এ SQL ফাইল",
    en: "Both product queries are on GitHub. The first filters products and the second traces their sales territories using four tables.",
    bn: "প্রথম SQL কোয়েরিতে পণ্য বাছাই এবং দ্বিতীয়টিতে চারটি টেবিল যুক্ত করে বিক্রয় অঞ্চল নির্ণয় করা হয়েছে। GitHub-এ দুটো কোয়েরিই দেখতে পাবেন।",
  },
  studentGithub: {
    topic: "student", title: "Workbook on GitHub", href: `${site.github}/blob/main/public/student-performance-insights.xlsx`, label: "GitHub-এ Excel ফাইল",
    en: "The Excel workbook for Student Performance & Academic Insights is available in Suhel’s public portfolio repository.",
    bn: "Student Performance & Academic Insights-এর মূল Excel ফাইলটি সুহেলের GitHub রিপোজিটরিতে আছে।",
  },
} as const;

export type EvidenceId = keyof typeof records;
export type Topic = typeof records[EvidenceId]["topic"];
export type PortfolioSource = {
  id: EvidenceId; topic: Topic; title: string; label: string; href: string; fact: string;
};

export function evidence(id: EvidenceId, language: Language): PortfolioSource {
  const record = records[id];
  return { id, topic: record.topic, title: record.title, href: record.href,
    label: language === "bn" ? record.label : record.title, fact: record[language] };
}

export function knownId(value: unknown): value is EvidenceId {
  return typeof value === "string" && Object.hasOwn(records, value);
}

export const sources = (Object.keys(records) as EvidenceId[]).map(id => evidence(id, "en"));
