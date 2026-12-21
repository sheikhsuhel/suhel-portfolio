export const site = {
  url: "https://suhel-portfolio-blue.vercel.app",
  github: "https://github.com/sheikhsuhel/suhel-portfolio",
  linkedin: "https://www.linkedin.com/in/sheike-suhel-ahmed-17b195364/",
  email: "sheikesuhelahmed@gmail.com",
  cv: "/sheikh-suhel-ahmed-cv.pdf",
  portrait: "/sheikh-suhel-ahmed-portrait.jpg",
} as const;

export const sqlProject = {
  title: "Product Analysis Using SQL",
  path: "/projects/product-analysis-sql",
  overview: "Which territories sold the selected black ML and MO products? Two queries filter product records and trace sales through order details, order headers and territories.",
  sql: "/product_analysis.sql",
  csv: "/product_analysis.csv",
  techniques: ["SELECT", "WHERE", "ORDER BY", "INNER JOIN"],
  metrics: [
    { label: "Sales detail rows", value: "7,591" },
    { label: "Products", value: "25" },
    { label: "Territories", value: "10" },
    { label: "Joined tables", value: "4" },
  ],
  unit: "Each CSV row is a matched sales detail. A product can appear in multiple rows and territories.",
} as const;

export const courses = [
  { name: "Data Foundations with AI", date: "August 17, 2026", pdf: "/certificate-data-foundations-with-ai.pdf" },
  { name: "AI-Powered Analytics", date: "August 25, 2026", pdf: "/certificate-ai-powered-analytics.pdf" },
  { name: "From Insights to Influence", date: "August 31, 2026", pdf: "/certificate-from-insights-to-influence.pdf" },
] as const;

export const credentials = [
  {
    issuer: "Google · Coursera", mark: "G", title: "Google Data Analytics Professional Certificate",
    detail: "March 24, 2026 · 9 courses",
    pdf: "/sheikh-suhel-ahmed-google-data-analytics-certificate.pdf",
    verify: "https://coursera.org/verify/professional-cert/FTD860N9SA70",
  },
  {
    issuer: "IBM · Coursera", mark: "IBM", title: "Data Analysis with Python",
    detail: "September 25, 2026",
    pdf: "/ibm-data-analysis-with-python.pdf",
    verify: "https://coursera.org/verify/T8U7BENJRMUJ",
  },
  {
    issuer: "Aspire Institute", mark: "A", title: "Aspire Leaders Program · Cohort 3",
    detail: "September 2026 · 40 hours",
    pdf: "/aspire-institute-leadership-certificate.pdf",
  },
] as const;
