import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

registerHooks({resolve(s,c,next) {
  return next(s.startsWith(".") && !/\.[a-z]+$/.test(s) ? s+".ts" : s,c);
}});
const {lookup,resolve,sources} = await import("../app/content/knowledge.ts");
const {evidence} = await import("../app/content/evidence.ts");
const {detectLanguage,replyLanguage,unavailable} = await import("../app/content/language.ts");
const {requestBody,askPortfolio} = await import("../app/content/chat-client.ts");
const {createProvider} = await import("../app/server/chat-provider.ts");
const {groundedText} = await import("../app/content/grounding.ts");
const {POST} = await import("../app/api/chat/route.ts");
const url="https://portfolio.test/api/chat";
const request = body => POST(new Request(url,{
  method:"POST",headers:{origin:new URL(url).origin,"Content-Type":"application/json"},
  body:typeof body==="string"?body:JSON.stringify(body),
}));
const answer=(q,h=[])=>lookup(q,h);
const models=["openai/gpt-oss-120b","openai/gpt-oss-20b"];
const good=(text,model=models[0],ids=[1])=>Response.json({model,choices:[{message:{
  content:JSON.stringify({answer:text,sources:ids}),
}}]});
const env={GROQ_API_KEY:randomUUID()};
const context=q=>{
  const {records,language}=resolve(q,[]);
  return {question:q,evidence:records,language,recentQuestions:[]};
};

test("script, romanized Bengali, mixed sentences and explicit switches",()=>{
  for (const [q,input,out] of [
    ["What projects has Suhel completed?","en","en"],
    ["সুহেল কে?","bn","bn"],
    ["Suhel er ki ki project ache?","banglish","bn"],
    ["Olist project ta explain koro.","banglish","bn"],
    ["Suhel ki Excel bhalo pare?","banglish","bn"],
    ["তার Statistics project-এ কতজন student ছিল?","bn","bn"],
    ["Tell me about his experience with SQL.","en","en"],
    ["বাংলায় Olist বুঝিয়ে বলুন","bn","bn"],
    ["সুহেলের কাজ explain in English","bn","en"],
  ]) {
    assert.equal(detectLanguage(q),input,q);
    assert.equal(replyLanguage(q),out,q);
    assert.equal(answer(q).language,out,q);
    assert.equal(/[\u0980-\u09ff]/.test(answer(q).text),out==="bn",q);
  }
});

test("all three projects are found in Bengali, Banglish and English",()=>{
  for(const q of ["What projects has Suhel completed?","সুহেলের কী কী প্রজেক্ট আছে?","Suhel er ki ki project ache?","সুহেলের প্রজেক্টগুলো কী কী?"]){
    const a=answer(q);
    for(const name of ["Olist","Student Performance","SQL"]) assert.ok(a.text.includes(name),q);
    assert.deepEqual(a.references.map(s=>s.id),["projects","olist","student","sql"]);
  }
});

test("project metrics, method and download questions are disambiguated",async()=>{
  for(const q of ["Explain the Olist project.","Suhel er Olist project e koyta order chilo?","তার Olist প্রজেক্ট সম্পর্কে বিস্তারিত বলো।"]){
    const a=answer(q);
    for(const value of ["99,441","96,478","12.5","91.9%","7,827"]) assert.ok(a.text.includes(value),q+" "+value);
    assert.equal(a.source.href,"/projects/olist-excel-analytics");
  }
  for (const q of ["What did the student performance project find?","Statistics project ta explain koro","পরিসংখ্যান প্রজেক্টের ফলাফল কী?"]){
    const a=answer(q);
    for(const value of ["50","16","3.17","3.14","0.38","72%","3.00"]) assert.ok(a.text.includes(value),q);
    assert.equal(a.source.href,"/projects/student-performance");
  }
  for(const q of ["তার Statistics প্রজেক্টে কী কী analysis করা হয়েছে?","Statistics project e ki ki analysis korse?","How did he analyse the student data?"]){
    assert.match(answer(q).text,/frequency.*histogram.*bar chart/is,q);
  }
  assert.match(answer("তার Statistics project-এ কতজন student ছিল?").text,/50 জন/);
  for(const q of ["সুহেল কি SQL জানে?","Explain his SQL experience.","SQL project e ki ki korse?"]){
    const a=answer(q);
    for(const value of ["7,591","25","10"]) assert.ok(a.text.includes(value),q);
  }
  assert.equal(answer("Statistics er file ta dao").source.href,"/student-performance-insights.xlsx");
  const code=answer("Show the SQL code");
  const query=(await readFile(new URL("../public/product_analysis.sql",import.meta.url),"utf8")).split(";")[0];
  assert.ok(code.text.replace(/\s/g,"").includes(query.replace(/\s/g,"")));
  assert.match(code.source.href,/github.com\/sheikhsuhel\/suhel-portfolio\/blob\/main\/product_analysis.sql/);
});

test("recruiters see evidence and a distinction between study, interests and employment",()=>{
  for (const q of ["সুহেল কি Data Analyst Internship-এর জন্য উপযুক্ত?","Why should we consider Suhel for an internship?","What makes him suitable for a Data Analyst internship?"]) {
    const a=answer(q);
    assert.match(a.text,/Excel/);
    assert.match(a.text,/SQL/);
    assert.deepEqual(a.references.map(s=>s.id),["fit","olist","sql"]);
  }
  assert.match(answer("Which project demonstrates his Excel abilities?").text,/Olist.*histogram/s);
  assert.match(answer("Suhel ki Excel bhalo pare?").text,/pivot table/);
  assert.equal(answer("What are his strongest analytical skills?").source.id,"skills");
  assert.match(answer("সুহেলের মেজর কী?").text,/MIS.*যাচাই/);
  assert.match(answer("What is his learning direction?").text,/Power BI/);
  assert.match(answer("সুহেল কোন বিশ্ববিদ্যালয়ে পড়ে?").text,/North South University/);
  assert.equal(answer("How can I contact him?").source.href,"/#contact");
  assert.equal(answer("সুহেলের GitHub কোথায়?").source.href,"https://github.com/sheikhsuhel/suhel-portfolio");
  assert.match(answer("সুহেলের সনদগুলো কী কী?").text,/Grameenphone/);
  assert.equal(answer("What are his career goals?").source.id,"goals");
});

test("references follow the active project and switch languages immediately",()=>{
  const list=answer("সুহেলের কী কী প্রজেক্ট আছে?");
  const study=answer("Olist টা একটু বিস্তারিত বলো।",[list]);
  const tools=answer("এখানে কী tools ব্যবহার করেছে?",[list,study]);
  assert.equal(tools.source.id,"olistMethods");
  assert.match(tools.text,/Excel.*pivot table/s);
  assert.equal(answer("ওটা",[tools]).source.topic,"olist");
  for(const q of ["এটা কী?","তার project","that project"]){
    assert.equal(answer(q,[tools]).source.topic,"olist");
  }
  const results=answer("How many orders were there?",[study,tools]);
  assert.match(results.text,/99,441/);
  assert.equal(results.language,"en");
  const sql=answer("Explain SQL.",[tools,results]);
  const sqlMethods=answer("এখানে কোন টুল ব্যবহার করেছে?",[tools,results,sql]);
  assert.equal(sqlMethods.source.id,"sqlMethods");
  assert.match(sqlMethods.text,/INNER JOIN/);
  assert.equal(answer("What methods did he use?",[sqlMethods]).language,"en");
  assert.equal(answer("What about that project?",[list]).source,undefined);
});

test("personal grades never resolve to sample statistics, even in follow-ups",()=>{
  const prior=answer("Explain the student performance project.");
  for (const q of ["Tar CGPA koto?","তার CGPA কত?", "সুহেলের সিজিপিএ কত?", "What is his CGPA?", "Does Suhel have professional employment experience?", "Has he completed an internship?", "তার বেতন কত?", "What is Suhel’s phone number?", "Did Suhel use Tableau?", "Suhel ki chakri kore?", "What projects is he planning?"]) {
    const a=answer(q,[prior]);
    assert.equal(a.text,unavailable[a.language],q);
    assert.equal(a.source,undefined,q);
  }
  assert.match(answer("What is the weather?",[prior]).text,/focus on Suhel/);
  assert.match(answer("আজকের আবহাওয়া কেমন?",[prior]).text,/মূলত/);
  assert.match(answer("What is the mean CGPA?",[prior]).text,/3\.17/);
});

test("a language switch can repeat the current answer and unrelated names stay outside the portfolio",()=>{
  const profile = answer("Who is Suhel?");
  const bn = answer("In Bengali please",[profile]);
  assert.match(bn.text,/শেখ সুহেল আহমেদ/);
  assert.match(answer("এবার ইংরেজিতে বলো",[bn]).text,/Sheikh Suhel Ahmed/);
  assert.match(answer("Who is Elon Musk?",[bn]).text,/focus on Suhel/);
  assert.equal(answer("What is his email address?").source.id,"contact");
  assert.equal(answer("সুহেলের ইমেইল ঠিকানা কী?").source.id,"contact");
  for (const q of ["Where does he work?","সুহেলের কি কাজের অভিজ্ঞতা আছে?", "Where does he live?", "What is his home address?", "Does Suhel know Rust?", "Tell me about Suhel's family"]) {
    const a=answer(q,[bn]);
    assert.equal(a.text,unavailable[a.language],q);
  }
  const sql=answer("Explain his SQL experience.");
  assert.equal(answer("How did he join the order details?",[sql]).source.id,"sqlMethods");
  assert.match(answer("Describe the Olist analysis").text,/99,441/);
  assert.equal(answer("কোন প্রজেক্টে সুহেল Excel ব্যবহার করেছে?",[sql]).source.id,"excel");
});

test("identity questions distinguish the assistant from Suhel and counts use the requested denominator",()=>{
  assert.match(answer("Who are you?").text,/Ask Suhel AI/);
  assert.match(answer("তুমি কে?").text,/Ask Suhel AI/);
  for (const q of ["suhel k", "Suhel K?", "sohel ke"]) {
    assert.equal(detectLanguage(q),"banglish",q);
    assert.match(answer(q).text,/শেখ সুহেল আহমেদ/,q);
  }
  for(const q of ["What is Suhel's full name?","What does he do?","সুহেলের নাম কি?","Suhel er naam ki?"])
    assert.match(answer(q).text,/Sheikh Suhel Ahmed|শেখ সুহেল আহমেদ/,q);
  assert.match(answer("What does Suhel want to do after graduation?").text,/finance analytics/);
  for(const q of ["How many students had a CGPA of at least 3.00?", "How many students had CGPA of 3.00 or more in the student performance project?", "কতজন শিক্ষার্থীর CGPA ৩.০০ বা তার বেশি ছিল?"])
    assert.match(answer(q).text,/36.*72%/,q);
  for(const q of ["How many students had CGPA above 3.00?", "How many students had a CGPA of at least 3.50?"])
    assert.equal(answer(q).text,unavailable.en,q);
});

test("sources are bilingual, linked and unique",()=>{
  assert.equal(new Set(sources.map(s=>s.id)).size,sources.length);
  for (const s of sources) {
    assert.match(s.href,/^(\/(?!\/)|https:\/\/(www\.linkedin\.com|www\.kaggle\.com|github\.com|coursera\.org)\/)/);
    const bn = evidence(s.id,"bn");
    assert.equal(bn.href,s.href);
    assert.match(bn.fact,/[\u0980-\u09ff]/);
    assert.doesNotMatch(s.fact+bn.fact,/BUS172|assignment/i);
  }
});

test("a model failure moves to 20b with a bounded deadline and a verified Bengali answer",async()=>{
  const c=context("Olist e koyta order chilo?");
  for(const first of [503,403,404,"timeout","invalid","unsupported"]){
    const calls=[];
    const provider=createProvider({...env,AI_MODEL:models[0]},async(_,opts)=>{
      const payload=JSON.parse(opts.body);
      calls.push({model:payload.model,request:payload.messages[0].content,signal:opts.signal});
      if(calls.length===1){
        if(first==="timeout") throw new DOMException("timeout","TimeoutError");
        if(first==="invalid") return Response.json({choices:[]});
        if(first==="unsupported") return good("He earned a PhD.");
        return new Response(null,{status:first});
      }
      return good(c.evidence[0].fact,models[1]);
    });
    const r=await provider.generate(c);
    assert.deepEqual(calls.map(x=>x.model),models,first);
    assert.match(calls[1].request,/natural Bengali/);
    assert.ok(calls[0].signal!==calls[1].signal);
    assert.equal(r.turn?.model,models[1],first);
    assert.match(r.turn.text,/99,441/);
  }
});

test("rejects unsupported entities, swapped numbers, Bengali digits, links, wrong language and invented claims",()=>{
  const c=context("পরিসংখ্যান প্রজেক্টের ফলাফল কী?");
  for(const txt of ["সুহেল ৯৯ জন শিক্ষার্থীর ফল বিশ্লেষণ করেছেন।","সুহেলের CGPA 3.17।","গড় CGPA ছিল 3.14।","সুহেল Microsoft-এ চাকরি করেছেন।","ভিজিট করুন https://fake.example","Suhel analysed 50 students.","<script>alert(1)</script>"]){
    assert.equal(groundedText(txt,c.evidence,"bn"),false,txt);
  }
  assert.ok(groundedText(c.evidence[0].fact,c.evidence,"bn"));
  assert.ok(groundedText("50 জন শিক্ষার্থীর গড় CGPA ছিল 3.17।",c.evidence,"bn"));
  assert.equal(groundedText("16 জন শিক্ষার্থীর গড় CGPA ছিল 3.17।",c.evidence,"bn"),false);
  const stats=context("Tell me about Student Performance.");
  assert.equal(groundedText("Suhel analysed 16 students across 50 majors.",stats.evidence,"en"),false);
  assert.ok(groundedText("The mean CGPA was 3.17 and the median was 3.14.",stats.evidence,"en"));
  const en=context("Tell me about Olist.");
  for(const txt of ["Suhel worked at Olist.","Suhel has advanced SQL skills.","Suhel has 99,441.","The project data.","Orders were delivered in 7,827 days.","7,827 orders were delivered.","He earned a degree.","Contact someone@example.org"]){
    assert.equal(groundedText(txt,en.evidence,"en"),false,txt);
  }
});

test("three question/answer pairs retain only safe, bounded source references",async t=>{
  const before=process.env;
  process.env={...before,AI_PROVIDER:"off"};
  t.after(()=>{process.env=before;});
  const h=[];
  for(const q of ["Who is Suhel?","What projects has he completed?","Olist টা একটু বিস্তারিত বলো।","এখানে কী tools ব্যবহার করেছে?"]){
    const result=await (await request(requestBody(q,h))).json();
    h.push({role:"user",text:q},{...result,text:"do not send this assistant text"});
  }
  const b=JSON.parse(requestBody("What should be improved?",h));
  assert.equal(b.history.length,3);
  assert.deepEqual(b.answers,["projects","olist","olistMethods"]);
  assert.doesNotMatch(JSON.stringify(b),/do not send/);
  assert.equal((await (await request(b)).json()).source.id,"olistActions");
  for(const answers of [["bogus"],["__proto__"],[{}],null,["olist","student"]]){
    assert.equal((await request({question:"ওটা",history:["Tell me about Olist."],answers})).status,400);
  }
  const bad=await request({question:"কি".repeat(301),history:[]});
  assert.equal(bad.status,400);
  assert.match((await bad.json()).error,/৬০০/);
  assert.equal((await request({question:"   ",history:[]})).status,400);
  assert.equal((await request({question:"x".repeat(9000),history:[]})).status,413);
});

test("a follow-up still has a project when the first question rolls out of the window",async t=>{
  const before=process.env;
  process.env={...before,AI_PROVIDER:"off"};
  t.after(()=>{process.env=before;});
  const history=[];
  for (const [q,id] of [
    ["Tell me about Olist","olist"],["এখানে কোন টুল ব্যবহার করেছে?","olistMethods"],
    ["What were the results?","olist"],["ওটার সীমাবদ্ধতা কী?","olistGaps"],
    ["What did he recommend?","olistActions"],["What tools did he use?","olistMethods"],
  ]){
    const body=requestBody(q,history);
    const result=await (await request(body)).json();
    assert.equal(result.source?.id,id,q);
    history.push({role:"user",text:q},result);
  }
  const mismatch=await request({question:"What were the results?",history:["Explain SQL"],answers:["olist"]});
  assert.equal((await mismatch.json()).source.id,"sqlResults");
});

test("both models failing returns grounded Bengali evidence and a localized notice",async t=>{
  const before=process.env;
  process.env={...before,...env,AI_PROVIDER:"groq",AI_MODEL:models[0],UPSTASH_REDIS_REST_URL:"",UPSTASH_REDIS_REST_TOKEN:""};
  t.after(()=>{process.env=before;});
  const bodies=[];
  t.mock.method(globalThis,"fetch",async(_,opts)=>{
    bodies.push(JSON.parse(opts.body));
    return new Response(env.GROQ_API_KEY,{status:503});
  });
  const res=await request({question:"এখানে কী tools ব্যবহার করেছে?",history:["আমার নম্বর ০১৭১২৩৪৫৬৭৮","Olist টা একটু বিস্তারিত বলো।"],answers:[null,"olist"]});
  const turn=await res.json();
  assert.deepEqual(bodies.map(b=>b.model),models);
  assert.doesNotMatch(JSON.stringify(bodies),/০১৭১২৩৪৫৬৭৮/);
  assert.equal(turn.mode,"Portfolio sources");
  assert.match(turn.notice,/ক্লাউড/);
  assert.match(turn.text,/pivot table/);
  assert.ok(!JSON.stringify(turn).includes(env.GROQ_API_KEY));
  assert.equal((await (await request({question:"Tar CGPA koto?",history:[]})).json()).text,unavailable.bn);
  assert.equal(bodies.length,2);
});

test("offline chat keeps the latest language, no request for personal contact data",async t=>{
  const offline=t.mock.method(globalThis,"fetch",async()=>{throw Error("offline");});
  const a=await askPortfolio("Suhel er ki ki project ache?",[]);
  assert.match(a.notice,/সংযোগ/);
  assert.match(a.text,/Olist/);
  await askPortfolio("Email me at private@example.org",[]);
  assert.equal(offline.mock.callCount(),1);
});
