// Counts use the workbook's frequency tables and original two-decimal CGPA intervals.
export const cgpaBands = [
  { label: "2.00–2.24", count: 1 },
  { label: "2.25–2.49", count: 0 },
  { label: "2.50–2.74", count: 4 },
  { label: "2.75–2.99", count: 9 },
  { label: "3.00–3.24", count: 19 },
  { label: "3.25–3.49", count: 7 },
  { label: "3.50–3.74", count: 5 },
  { label: "3.75–4.00", count: 5 },
] as const;

export const majors = [
  { label: "Finance", count: 11 },
  { label: "Accounting", count: 10 },
  { label: "Marketing", count: 7 },
  { label: "Economics", count: 4 },
  { label: "CSE", count: 4 },
  { label: "Management", count: 3 },
  { label: "BBT", count: 2 },
  { label: "BBA", count: 1 },
  { label: "Structural Engineering", count: 1 },
  { label: "SCM", count: 1 },
  { label: "Environmental Science", count: 1 },
  { label: "Linguistics", count: 1 },
  { label: "BPH", count: 1 },
  { label: "Architecture", count: 1 },
  { label: "MIS", count: 1 },
  { label: "Biochemistry", count: 1 },
] as const;

const count = cgpaBands.reduce((sum, band) => sum + band.count, 0);
const atLeastThree = cgpaBands.slice(4).reduce((sum, band) => sum + band.count, 0);
const largestThree = majors.slice(0, 3).reduce((sum, major) => sum + major.count, 0);

export function share(value: number) {
  return Math.round(100 * value / count) + "%";
}

export const student = {
  title: "Student Performance & Academic Insights",
  path: "/projects/student-performance",
  workbook: "/student-performance-insights.xlsx",
  count, atLeastThree, largestThree,
  overview: "I used Microsoft Excel to group CGPAs, compare the representation of majors and measure how much grades varied across the sample.",
  finding: `${atLeastThree} of ${count} students (${share(atLeastThree)}) had a CGPA of at least 3.00. The most common range was 3.00–3.24, with 19 students (38%).`,
  mix: `Finance, Accounting and Marketing accounted for ${largestThree} of ${count} students (${share(largestThree)}).`,
  techniques: ["Frequency tables", "Sample SD", "Quartiles", "Histogram"],
  metrics: [
    { label: "Students", value: String(count) },
    { label: "Majors", value: String(majors.length) },
    { label: "Mean CGPA", value: "3.17" },
    { label: "Median CGPA", value: "3.14" },
    { label: "Sample std. deviation", value: "0.38" },
    { label: "CGPA ≥ 3.00", value: share(atLeastThree) },
  ],
} as const;
