import type { Metadata } from "next";
import { sqlProject as project } from "../../content/portfolio";
import { CaseFooter, CaseNav, MetricGrid, SqlResources } from "../../project-views";

const title = `${project.title} | Sheikh Suhel Ahmed`;
const description = "Two SQL queries trace selected products across 10 territories. Explore the joins and download the SQL and 7,591-row result set.";

export const metadata: Metadata = {
  title, description, alternates: { canonical: project.path },
  openGraph: { title, description, url: project.path, images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function ProductAnalysis() {
  return (
    <div className="case-study-shell">
      <CaseNav />
      <main id="top">
        <section className="case-hero section-wrap">
          <div className="case-hero-copy">
            <p className="eyebrow">SQL · Sales analysis</p>
            <h1>{project.title}</h1>
            <p>{project.overview}</p>
            <div className="case-hero-actions"><SqlResources /></div>
          </div>
          <MetricGrid metrics={project.metrics} label="SQL output summary" />
        </section>
        <section className="case-section section-wrap two-column-story" id="workflow">
          <article className="case-story-card">
            <p className="eyebrow">Query 01 · Product filter</p>
            <h2>Which products match?</h2>
            <p>I selected product ID, list price and size for black products with names starting with ML or MO. The first query uses IDs from 1 to 4,000 and sorts them in descending order.</p>
            <div className="field-list"><code>WHERE</code><code>LIKE</code><code>BETWEEN</code><code>ORDER BY</code></div>
          </article>
          <article className="case-story-card">
            <p className="eyebrow">Query 02 · Sales territories</p>
            <h2>Where did they sell?</h2>
            <p>The second query narrows the ID range to 1–1,000. I joined products to sales order details by product ID, matched each detail to its order header, then used the territory ID to find the sales region.</p>
            <div className="field-list"><code>INNER JOIN</code><code>SalesRegion</code></div>
          </article>
        </section>
        <section className="case-section section-wrap" id="findings">
          <div className="case-section-heading"><p className="eyebrow">Reading the result</p><h2>25 products across 10 territories</h2></div>
          <ol className="findings-list">
            <li><span>01</span><p>{project.unit} Counting distinct product IDs separates the 25 products from the 7,591 matched rows.</p></li>
            <li><span>02</span><p>The CSV contains product ID, list price, size and sales region, in that order, with no header row. It shows geographic coverage. Calculating revenue would also require quantities and actual selling prices.</p></li>
          </ol>
          <div className="case-hero-actions"><SqlResources /></div>
        </section>
      </main>
      <CaseFooter />
    </div>
  );
}
