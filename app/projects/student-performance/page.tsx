import Link from "next/link";
import type { Metadata } from "next";
import { student } from "../../content/student-insights";
import { CaseFooter, CaseNav, Histogram, MajorDistribution, MetricGrid, WorkbookLink } from "../../project-views";

const title = `${student.title} | Sheikh Suhel Ahmed`;
const description = "An Excel analysis of CGPA and major distributions for 50 students, with frequency tables, descriptive statistics, charts and a downloadable workbook.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: student.path },
  openGraph: { title, description, url: student.path, images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function StudentPerformance() {
  return (
    <div className="case-study-shell">
      <CaseNav />
      <main id="top">
        <section className="case-hero section-wrap">
          <div className="case-hero-copy">
            <p className="eyebrow">Microsoft Excel · Descriptive statistics</p>
            <h1>{student.title}</h1>
            <p>{student.finding}</p>
            <div className="case-hero-actions">
              <a className="button button-primary" href="#charts">Explore the charts ↓</a>
              <WorkbookLink />
            </div>
          </div>
          <MetricGrid metrics={student.metrics} label="Sample statistics" />
        </section>
        <section id="dataset" className="case-section section-wrap two-column-story">
          <article className="case-story-card">
            <p className="eyebrow">Dataset overview</p>
            <h2>What does the average leave out?</h2>
            <p>Each row represents one student and records their semester, major and cumulative grade point average (CGPA). The 50 records span 16 majors, with CGPAs from 2.00 to 3.90.</p>
            <p>I wanted to see how tightly scores clustered around the average and which majors contributed most to that picture.</p>
          </article>
          <article id="workflow" className="case-story-card">
            <p className="eyebrow">Method</p>
            <h2>From individual scores to a distribution</h2>
            <p>I counted students by major and by CGPA range. Dividing each count by 50 gave the share of the sample in each group. Both tables total 50.</p>
            <p>The CGPAs sum to 158.57, giving a mean of 3.1714. I calculated the sample standard deviation using the sum of squared scores and a denominator of 49. It rounds to 0.38 CGPA points.</p>
          </article>
        </section>
        <section id="charts" className="case-section section-wrap">
          <div className="case-section-heading">
            <p className="eyebrow">Distributions</p>
            <h2>Where scores cluster and who is represented</h2>
          </div>
          <div className="verified-chart-grid student-charts">
            <Histogram />
            <MajorDistribution />
          </div>
        </section>
        <section className="case-section section-wrap" id="findings">
          <div className="case-section-heading">
            <p className="eyebrow">Findings</p>
            <h2>How to interpret this sample</h2>
          </div>
          <ol className="findings-list">
            <li><span>01</span><p>The middle half of scores falls between 2.97 and 3.36. The median of 3.14 is close to the mean of 3.17.</p></li>
            <li><span>02</span><p>One score, 2.00, falls below the lower outlier threshold of 2.385. I kept it in the analysis. A flagged value warrants a check before exclusion.</p></li>
            <li><span>03</span><p>{student.mix} Nine majors have just one student each. I would check enrolment proportions and collect more observations before comparing programmes or planning support across a wider population.</p></li>
            <li><span>04</span><p>The third semester was the most common, with 12 students (24%). Weighting each semester by its share of the sample gives an average semester number of 4.46.</p></li>
          </ol>
          <details className="course-documents method-note">
            <summary>How the workbook calculates quartiles</summary>
            <p>I used the median of each half of the sorted scores, matching the worksheet formulas. The upper quartile is 3.36 and the interquartile range is 0.39. The embedded box plot labels them 3.35 and 0.38. The figures here follow the worksheet and its findings.</p>
          </details>
          <div className="case-hero-actions">
            <WorkbookLink />
            <Link className="button button-secondary" href="/#ask-suhel-ai">Ask Suhel AI</Link>
          </div>
        </section>
      </main>
      <CaseFooter />
    </div>
  );
}
