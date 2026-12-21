export const projectViews = {
  caseStudy: "Olist Order Delivery Analysis",
  student: "Student Performance & Academic Insights",
  sql: "Product Analysis Using SQL",
} as const;

export const events = {
  home: "Home views",
  ...projectViews,
  engaged: "30 seconds of active viewing",
  question: "Ask Suhel questions",
  download: "All download clicks",
  cv: "CV downloads",
  workbook: "Workbook downloads",
  github: "GitHub clicks",
  linkedin: "LinkedIn clicks",
  verify: "Credential verifications",
  contact: "Contact clicks",
} as const;

export type EventName = keyof typeof events;

export function record(event: EventName) {
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)) return;
  void fetch("/api/activity", {method: "POST", body: event, keepalive: true}).catch(() => {});
}
