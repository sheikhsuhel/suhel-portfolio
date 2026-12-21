"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { record, type EventName } from "./analytics-events";
import { site, sqlProject } from "./content/portfolio";
import { student } from "./content/student-insights";

const pageEvents = new Map<string, EventName>([
  ["/", "home"],
  ["/projects/olist-excel-analytics", "caseStudy"],
  [student.path, "student"],
  [sqlProject.path, "sql"],
]);

export function Activity() {
  const path = usePathname();
  useEffect(() => {
    const view = pageEvents.get(path);
    if (!view) return;
    record(view);
    let remaining = 30000;
    let started = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    function toggle() {
      if (timer !== undefined) {
        clearTimeout(timer);
        remaining -= performance.now() - started;
        timer = undefined;
      }
      if (!document.hidden && !done) {
        started = performance.now();
        timer = setTimeout(() => { done = true; timer = undefined; record("engaged"); }, Math.max(0, remaining));
      }
    }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link) return;
      const local = link.origin === window.location.origin;
      if (local && (link.hasAttribute("download") || link.pathname === site.cv || link.pathname === student.workbook)) {
        record("download");
        if (link.pathname === site.cv) record("cv");
        if (link.pathname === student.workbook) record("workbook");
      }
      if (link.hostname === "github.com") record("github");
      if (link.hostname === "coursera.org" || link.hostname === "www.coursera.org") record("verify");
      if (link.protocol === "mailto:" || link.hostname === "www.linkedin.com") record("contact");
      if (link.hostname === "www.linkedin.com") record("linkedin");
    }
    toggle();
    document.addEventListener("visibilitychange", toggle);
    document.addEventListener("click", click);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", toggle);
      document.removeEventListener("click", click);
    };
  }, [path]);
  return null;
}
