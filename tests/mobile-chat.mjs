import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(process.env.BROWSER_TEST_MODULES + "/package.json");
const {chromium} = require("playwright-core");
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const root = "http://127.0.0.1:4173";
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url() + " " + r.status()); });
  page.setDefaultTimeout(12000);
  // Exercise copy without touching the machine's clipboard.
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copiedAnswer=text;}}});
  });
  await page.goto(root + "/#ask-suhel-ai");
  const box = page.getByRole("textbox",{name:"Ask a recruiter question"});
  await box.fill("Explain the Olist project.");
  await box.press("Shift+Enter");
  assert.match(await box.inputValue(),/\n$/);
  await box.press("Enter");
  await page.getByText("Portfolio sources",{exact:true}).waitFor();
  await box.fill("What tools did you use?");
  await box.press("Enter");
  await page.locator(".answer-body p").filter({hasText:/Suhel used.*pivot tables/i}).waitFor();
  await page.getByRole("button",{name:"Retry",exact:true}).click();
  await page.getByRole("button",{name:"Retry",exact:true}).waitFor();
  assert.equal(await page.locator(".message-user").count(),2);
  await page.getByRole("button",{name:"Clear conversation"}).click();
  assert.equal(await page.locator(".message-user").count(),0);
  assert.equal(await page.getByRole("button",{name:"Send question"}).isDisabled(),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  const ask = async (text, expected) => {
    const count = await page.locator(".message-user").count();
    await box.fill(text);
    await box.press("Enter");
    await page.locator(".message-assistant").nth(count).filter({hasText:expected}).waitFor();
    assert.equal(await page.locator(".message-user").count(),count+1);
  };
  await page.setViewportSize({width:320,height:720});
  await page.getByRole("button",{name:"সুহেলের প্রজেক্টগুলো কী কী?"}).click();
  await page.locator('.message-assistant[lang="bn"] li').filter({hasText:"Olist"}).waitFor();
  assert.equal(await page.locator(".message-assistant li").count(),3);
  await page.getByRole("button",{name:"কপি করুন"}).click();
  await page.getByText("উত্তর কপি হয়েছে।",{exact:true}).waitFor();
  assert.match(await page.evaluate(()=>window.copiedAnswer),/সুহেলের.*Olist.*Student Performance.*SQL/s);
  const font = await page.locator(".message-assistant .chat-bubble p").first().evaluate(el=>{
    const style=getComputedStyle(el);
    return {height:el.getBoundingClientRect().height,size:parseFloat(style.fontSize),line:parseFloat(style.lineHeight)};
  });
  assert.ok(font.height>0 && font.size>=16 && font.line>=font.size*1.6);
  await ask("Olist টা একটু বিস্তারিত বলো।",/99,441/);
  await ask("এখানে কী tools ব্যবহার করেছে?",/pivot table/);
  await ask("What did he recommend?",/timestamps/);
  assert.equal(await page.locator(".message-assistant").last().getAttribute("lang"),"en");
  await ask("Tar CGPA koto?",/যাচাইকৃত তথ্য নেই/);
  assert.equal(await page.locator(".message-assistant").last().getAttribute("lang"),"bn");
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll(".chat-log, .chat-bubble, .chat-form, .chat-header")].every(el=>el.scrollWidth<=el.clientWidth+1)));
  await page.getByRole("button",{name:"চ্যাট মুছুন"}).click();
  assert.equal(await page.locator(".message-user").count(),0);
  await ask("SQL query ta dekhao, show the code",/SELECT ProductID/);
  await page.locator(".chat-bubble pre code").waitFor();
  assert.ok(await page.locator(".chat-bubble pre").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole("button",{name:"চ্যাট মুছুন"}).click();
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"What did the student performance project find?"}).click();
  await page.locator(".answer-body p").filter({hasText:/3\.17/}).waitFor();
  await page.locator(".answer-body .source-link").first().click();
  await page.waitForURL(root + "/projects/student-performance");
  await page.locator(".chart-data summary").click();
  assert.equal(await page.locator(".chart-data tbody tr").count(),8);
  assert.equal(await page.locator(".major-chart li").count(),16);

  for (const path of ["/projects/student-performance","/projects/product-analysis-sql","/projects/olist-excel-analytics","/"]) {
    const response = await page.goto(root + path);
    assert.equal(response.status(),200);
    assert.equal(await page.locator("h1").count(),1);
    for (const width of [320,390,768,1121,1280]) {
      await page.setViewportSize({width,height:845});
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("h1,h2,h3,main p,main article a,code")].every(el => {
          const rect = el.getBoundingClientRect();
          return !rect.width || (rect.x >= -1 && rect.right <= innerWidth + 1);
        }));
      assert.ok(fits, path + " exceeds viewport at " + width);
    }
  }
  await page.locator(".headshot-frame img").evaluate(img => img.decode());
  for (const filename of ["student-performance-insights.xlsx","sheikh-suhel-ahmed-cv.pdf","product_analysis.sql","product_analysis.csv"]) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('a[download][href="/' + filename + '"]').first().click(),
    ]);
    assert.equal(download.suggestedFilename(),filename);
    assert.equal(await download.failure(),null);
    const actual = await readFile(await download.path());
    const source = await readFile(new URL("../public/" + filename,import.meta.url));
    assert.ok(source.equals(actual), filename + " differs from the source");
  }
  assert.deepEqual(errors,[]);
  console.log("Mobile chat, four production pages, portrait, charts and four downloads passed.");
} finally {await browser.close();}
