import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(path = "/", origin = "http://localhost") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`${origin}${path}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the verified portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Sheikh Suhel Ahmed/);
  assert.match(html, /Olist Order Delivery Analysis/);
  assert.match(html, /Google Data Analytics Professional Certificate/);
  assert.match(html, /Management Information Systems/);
  assert.match(html, /Ask Suhel AI/);
  assert.doesNotMatch(html, /Information Required|Coming Soon|Portfolio prototype/i);
  assert.doesNotMatch(html, /Private preview|Not published/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("keeps production metadata free of local-host references", async () => {
  const response = await render("/", "https://portfolio.example");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /property="og:url" content="https:\/\/suhel-portfolio-blue\.vercel\.app"/);
  assert.match(html, /property="og:image" content="https:\/\/suhel-portfolio-blue\.vercel\.app\/og\.png"/);
  assert.match(html, /rel="canonical" href="https:\/\/suhel-portfolio-blue\.vercel\.app"/);
  assert.match(html, /rel="icon" href="https:\/\/suhel-portfolio-blue\.vercel\.app\/favicon\.svg"/);
  assert.doesNotMatch(html, /localhost|127\.0\.0\.1/);
});

test("server-renders the Olist case-study route", async () => {
  const response = await render("/projects/olist-excel-analytics");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /99,441/);
  assert.match(html, /91\.9%/);
  assert.match(html, /Order Distribution by Status/);
  assert.match(html, /Business recommendations/);
  assert.match(html, /Skills demonstrated/);
  assert.match(html, /Brazilian E-Commerce Public Dataset by Olist/);
  assert.match(html, /Independent Excel data analysis project completed for skills development/);
  assert.match(html, /14 May 2026/);
  assert.match(html, /did not collect the original transaction data/);
});

test("keeps claims bounded and supports Enter-key submission", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const caseStudy = await readFile(new URL("../app/content/olist-case-study.ts", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");

  assert.match(page, /event\.key === "Enter"/);
  assert.match(page, /event\.nativeEvent\.isComposing/);
  assert.match(page, /Project queries/);
  assert.match(page, /IBM coursework/);
  assert.match(caseStudy, /7_827/);
  assert.match(caseStudy, /2_965/);
  assert.doesNotMatch(page, /skill-progress|skill-percentage/);
  assert.match(css, /prefers-reduced-motion/);
  assert.doesNotMatch(layout, /localhost|127\.0\.0\.1/);
});

test("new pages render project evidence, correct metadata, and valid resources",async()=>{
  const [home, student, sql] = await Promise.all(["/","/projects/student-performance","/projects/product-analysis-sql"].map(async path=>{
    const response=await render(path);
    assert.equal(response.status,200);
    const html=await response.text();
    assert.doesNotMatch(html,/BUS172|headshot\.jpg|\bassignment\b/i);
    if(path !== "/") assert.ok(html.includes('rel="canonical" href="https://suhel-portfolio-blue.vercel.app'+path+'"'));
    return html;
  }));
  assert.match(home,/sheikh-suhel-ahmed-portrait.jpg/);
  assert.match(home,/Completing 3rd semester/);
  assert.match(home,/sheikh-suhel-ahmed-cv.pdf/);
  assert.match(home,/github.com\/sheikhsuhel\/suhel-portfolio/);
  assert.match(home,/linkedin.com\/in\/sheike-suhel-ahmed-17b195364\//);
  assert.match(student,/student-performance-insights.xlsx/);
  assert.match(student,/Students by CGPA range/);
  assert.match(student,/Students by major/);
  assert.match(student,/3\.36/);
  assert.match(sql,/7,591/);
  assert.match(sql,/product_analysis.sql/);
  assert.match(sql,/product_analysis.csv/);
  const files = new Set([...(home+student+sql).matchAll(/href="\/(?!\/)([^"]+\.(?:sql|csv|xlsx|pdf))"/g)].map(m=>m[1]));
  assert.equal(files.size,10);
  for (const file of files) assert.ok((await readFile(new URL("../public/"+file,import.meta.url))).length > 0);
});
