import type { ReactNode } from "react";
import Link from "next/link";
import { cgpaBands, majors, share, student } from "./content/student-insights";
import { site, sqlProject } from "./content/portfolio";
import { ThemeToggle } from "./theme-toggle";

type Metrics = readonly { label: string; value: string }[];

export function MetricGrid({ metrics, label, card = false }: { metrics: Metrics; label: string; card?: boolean }) {
  return (
    <div className={card ? "project-kpi-grid" : "case-metric-grid"} role="group" aria-label={label}>
      {metrics.map(metric => (
        <div key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong></div>
      ))}
    </div>
  );
}

export function ProjectCard({ title, href, category, tool, overview, techniques, children, resources, result }: {
  title: string; href: string; category: string; tool: string; overview: string;
  techniques: readonly string[]; children: ReactNode; resources?: ReactNode; result?: string;
}) {
  return (
    <article className="featured-project">
      <div className="featured-project-copy">
        <div className="project-badges">
          <span className="status-badge status-known">{tool}</span><span>{category}</span>
        </div>
        <h3><a href={href}>{title}</a></h3>
        <p>{overview}</p>
        {result && <p className="project-result">{result}</p>}
        <div className="project-techniques">{techniques.map(t => <span key={t}>{t}</span>)}</div>
        <div className="project-links">
          <a className="button button-primary" href={href} aria-label={`View case study for ${title}`}>
            View case study <span aria-hidden="true">→</span>
          </a>
          {resources}
        </div>
      </div>
      {children}
    </article>
  );
}

export function SqlResources() {
  return <>
    <a className="resource-link" href={sqlProject.sql} download>Download SQL ↓</a>
    <a className="resource-link" href={sqlProject.csv} download>Download CSV ↓</a>
    <a className="resource-link" href={`${site.github}/blob/main/product_analysis.sql`} target="_blank" rel="noreferrer">GitHub ↗</a>
  </>;
}

export function WorkbookLink() {
  return <a className="resource-link" href={student.workbook} download>Download Excel workbook ↓</a>;
}

export function CaseNav() {
  return <>
    <a className="skip-link" href="#top">Skip to content</a>
    <header className="case-study-nav section-wrap">
      <Link className="brand" href="/#home" aria-label="Return to Sheikh Suhel Ahmed portfolio">
        <span className="brand-mark">SA</span>
        <span className="brand-copy"><strong>Sheikh Suhel Ahmed</strong><small>Data &amp; Business Analytics</small></span>
      </Link>
      <div className="case-study-nav-actions">
        <ThemeToggle />
        <Link className="button button-secondary" href="/#projects">← All projects</Link>
      </div>
    </header>
  </>;
}

export function CaseFooter() {
  return <footer className="site-footer section-wrap">
    <div><span className="brand-mark">SA</span><strong>Sheikh Suhel Ahmed</strong></div>
    <Link href="/#ask-suhel-ai">Ask Suhel AI</Link>
    <Link href="/#projects">All projects →</Link>
  </footer>;
}

export function Histogram({ compact = false }: { compact?: boolean }) {
  const peak = Math.max(...cgpaBands.map(b => b.count));
  return (
    <figure className={`verified-chart grade-chart${compact ? " compact" : ""}`}>
      <figcaption><span>CGPA histogram · {student.count} students</span><strong>Students by CGPA range</strong></figcaption>
      <div className="histogram" aria-hidden="true">
        {cgpaBands.map(band => (
          <div key={band.label} style={{ height: `${100 * band.count / peak}%` }} data-peak={band.count === peak}>
            <b>{band.count}</b>
          </div>
        ))}
      </div>
      <div className="hist-axis" aria-hidden="true">
        {cgpaBands.map(band => <span key={band.label}>{band.label.slice(0, 4)}</span>)}<span>4.00</span>
      </div>
      <p className="chart-note">The tallest bar covers 3.00–3.24, with 19 students (38%).</p>
      {compact ? <p className="sr-only">{cgpaBands.map(b => `${b.label}, ${b.count} students`).join(". ")}</p> :
        <details className="chart-data">
          <summary>View exact ranges and percentages</summary>
          <table>
            <caption className="sr-only">Distribution of CGPA</caption>
            <thead><tr><th scope="col">CGPA</th><th scope="col">Students</th><th scope="col">Share</th></tr></thead>
            <tbody>{cgpaBands.map(b => <tr key={b.label}><th scope="row">{b.label}</th><td>{b.count}</td><td>{share(b.count)}</td></tr>)}</tbody>
          </table>
        </details>
      }
    </figure>
  );
}

export function MajorDistribution() {
  return (
    <figure className="verified-chart major-chart">
      <figcaption><span>Bar chart · {majors.length} majors</span><strong>Students by major</strong></figcaption>
      <ul>
        {majors.map(({ label, count }) => (
          <li key={label}>
            <span>{label}</span>
            <div aria-hidden="true"><i style={{ width: `${100 * count / majors[0].count}%` }} /></div>
            <b>{count} <small>({share(count)})</small></b>
          </li>
        ))}
      </ul>
    </figure>
  );
}
