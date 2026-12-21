import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// These tests import the same TypeScript modules that Next resolves at build time.
registerHooks({resolve(specifier, context, next) {
  if (specifier.startsWith(".") && !/\.[a-z]+$/.test(specifier)) return next(specifier + ".ts", context);
  return next(specifier, context);
}});
const {answer} = await import("../app/content/assistant.ts");
const {GET} = await import("../app/admin/route.ts");
const {POST} = await import("../app/api/activity/route.ts");
const {events} = await import("../app/analytics-events.ts");

test("portfolio retrieval answers specific questions and retains the topic", async () => {
  const olist = await answer("Tell me about Suhel's Olist project.", []);
  assert.match(olist.text, /99,441/);
  const follow = await answer("What recommendations came from that?", [olist]);
  assert.match(follow.text, /timestamps/);
  const sql = await answer("What about SQL?", [olist, follow]);
  assert.match(sql.text, /7,591/);
  assert.equal((await answer("What is his salary?", [])).text, "I don't have verified information about that yet.");
});

test("on-device generation receives retrieved evidence and releases its session", async t => {
  let closed = false;
  t.mock.method(globalThis, "fetch", () => { throw Error("Unexpected network access"); });
  globalThis.LanguageModel = {availability: async () => "available", create: async () => ({
    prompt: async input => {assert.match(input, /North South University/); return "Suhel studies business.";},
    destroy: () => {closed = true;},
  })};
  t.after(() => {delete globalThis.LanguageModel;});
  assert.equal((await answer("What degree is he studying?", [], true)).text, "Suhel studies business.");
  assert.equal(closed, true);
});

test("dashboard fails closed and reads seven days only after authentication", async t => {
  const names = ["ADMIN_ANALYTICS_TOKEN","UPSTASH_REDIS_REST_URL","UPSTASH_REDIS_REST_TOKEN"];
  const before = names.map(key => process.env[key]);
  t.after(() => names.forEach((key,i) => {if (before[i] === undefined) delete process.env[key]; else process.env[key] = before[i];}));
  for (const key of names) delete process.env[key];
  const url = "https://portfolio.example/admin";
  assert.equal((await GET(new Request(url))).status, 503);
  process.env.ADMIN_ANALYTICS_TOKEN = "x".repeat(32);
  assert.equal((await GET(new Request(url))).status, 401);
  process.env.UPSTASH_REDIS_REST_URL = "https://storage.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-storage-token";
  const auth = {Authorization: "Basic " + btoa("admin:" + process.env.ADMIN_ANALYTICS_TOKEN)};
  const transport = t.mock.method(globalThis, "fetch", async (_, options) => {
    const commands = JSON.parse(options.body);
    if (commands[0][0] === "HINCRBY") {
      assert.equal(commands[0][2], "question");
      assert.equal(commands[1][0], "EXPIRE");
      return Response.json([{result: 1}, {result: 1}]);
    }
    assert.equal(commands.length, 8);
    assert.equal(commands.pop()[0], "ZCOUNT");
    assert.ok(commands.every(c => c[0] === "HMGET" && c[2] === "visits"));
    return Response.json([...commands.map(() => ({result: [2, ...Object.keys(events).map(() => 2)]})), {result: 9}]);
  });
  const response = await GET(new Request(url, {headers: auth}));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const html = await response.text();
  assert.match(html, /Total visits<\/h3><strong>14<\/strong>/);
  assert.match(html, /Unique visitors<\/h3><strong>9<\/strong>/);
  assert.match(html, /Page views<\/h3><strong>56<\/strong>/);
  assert.match(html, /Most visited projects/);
  assert.doesNotMatch(html, /test-storage-token|xxxxxxxxxxxxxxx/);
  assert.equal((await GET(new Request(url, {headers: {Authorization: "Basic wrong"}}))).status, 401);
  const activity = (body, origin) => POST(new Request("https://portfolio.example/api/activity", {method:"POST", headers:{origin},body}));
  assert.equal((await activity("question","https://other.example")).status,403);
  assert.equal((await activity("unknown","https://portfolio.example")).status,400);
  assert.equal((await activity("x".repeat(40),"https://portfolio.example")).status,413);
  assert.equal((await activity("question","https://portfolio.example")).status,204);
  assert.equal(transport.mock.callCount(),2);
});

test("page views count repeat sessions safely and respect privacy preferences", async t => {
  const prior = process.env;
  process.env = { ...prior, ADMIN_ANALYTICS_TOKEN:"z".repeat(40), UPSTASH_REDIS_REST_URL:"https://storage.example", UPSTASH_REDIS_REST_TOKEN:"test" };
  t.after(() => {process.env = prior;});
  const received = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url.protocol, "https:");
    const commands = JSON.parse(opts.body);
    received.push(commands);
    return Response.json(commands.map(() => ({result: 1})));
  });
  const origin = "https://portfolio.example";
  const send = (body, headers = {}) => POST(new Request(origin + "/api/activity", {method: "POST", headers: {origin,...headers},body}));
  for (const headers of [{dnt:"1"},{"sec-gpc":"1"}]) {
    const res = await send("home", headers);
    assert.equal(res.status,204);
    assert.equal(res.headers.get("set-cookie"),null);
  }
  assert.equal(received.length,0);
  const first = await send("student");
  assert.equal(first.status,204);
  const cookies = first.headers.getSetCookie();
  assert.equal(cookies.length,2);
  for (const cookie of cookies) assert.match(cookie,/Path=\/api\/activity; HttpOnly; Secure; SameSite=Strict/);
  assert.match(cookies[0],/Max-Age=604800/);
  assert.match(cookies[1],/Max-Age=1800/);
  const values = cookies.map(s => s.split(";")[0]);
  await send("sql", {cookie: values.join("; ")});
  await send("caseStudy", {cookie:values[0]});
  assert.deepEqual(received.map(commands => commands.some(c=>c[2] === "visits")), [true,false,true]);
  const hashes = received.map(commands => commands.find(c=>c[0] === "ZADD")[3]);
  assert.equal(new Set(hashes).size,1);
  assert.match(hashes[0], /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(received).includes(values[0].split("=")[1]));
  assert.ok(received.every(commands => commands.some(c=>c[0] === "ZREMRANGEBYSCORE")));
  for (const event of ["cv","workbook","github","linkedin","question"]) {
    assert.equal((await send(event)).headers.get("set-cookie"), null);
    assert.equal(received.at(-1)[0][2],event);
  }
  assert.equal((await send("visits")).status,400);
});

test("the Excel study, profile, links and evidence stay distinct", async () => {
  const {student,majors,cgpaBands} = await import("../app/content/student-insights.ts");
  assert.equal(majors.length,16);
  assert.equal(majors.reduce((n,v)=>n+v.count,0),50);
  assert.deepEqual(cgpaBands.map(b=>b.count),[1,0,4,9,19,7,5,5]);
  assert.equal(student.atLeastThree,36);
  const ask = (q, previous = []) => answer(q,previous);
  const study = await ask("What did the student performance project find?");
  assert.equal(study.source.href,student.path);
  assert.match(study.text,/36 of 50 students \(72%\)/);
  assert.match((await ask("What methods did he use?", [study])).text, /histogram/);
  assert.match((await ask("Which majors were most common?", [study])).text,/Finance/);
  assert.match((await ask("How large was the sample?", [study])).text,/50 students/);
  assert.match((await ask("What is the major distribution in the student project?")).text,/Accounting/);
  assert.match((await ask("What tools do you use?")).text,/Excel and SQL/);
  assert.equal((await ask("Can I download the workbook?",[study])).source.href,student.workbook);
  assert.match((await ask("Which semester is he in?", [study])).text,/third semester/);
  assert.match((await ask("What are his professional interests?",[study])).text,/finance analytics/);
  assert.match((await ask("Which skills does he have?",[study])).text,/Excel and SQL/);
  assert.match((await ask("Which portfolio sections are available?")).text,/Credentials/);
  assert.match((await ask("Where is the CV?")).source.href,/cv\.pdf$/);
  assert.equal((await ask("What is Suhel's CGPA?",[study])).source,undefined);
  assert.match((await ask("List all projects", [study])).text,/Student Performance/);
  assert.match((await ask("What certificates has he completed?",[study])).text,/Grameenphone/);
});
