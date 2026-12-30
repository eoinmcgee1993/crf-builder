// Runs the built site against a stand in for AI Gateway. Needs `next build`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { after, before, test } from "node:test";

const PIC = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
let calls = [], answer, gateway;
const running = [];

const start = async (port, env) => {
  const p = spawn("node_modules/.bin/next", ["start", "-p", String(port)], {
    env: { ...process.env, AI_GATEWAY_API_KEY: "test", AI_WRAP_GATEWAY: `http://127.0.0.1:${gateway.address().port}`, ...env },
    stdio: "ignore", detached: true,
  });
  running.push(p);
  for (let i = 0; i < 100; i++) {
    try { await fetch(`http://localhost:${port}/api/wrap`); return; } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  throw new Error("The site did not start");
};
const post = (port, body, headers = {}) => fetch(`http://localhost:${port}/api/wrap`, {
  method: "POST", body: JSON.stringify(body),
  headers: { "Content-Type": "application/json", Origin: `http://localhost:${port}`, "x-real-ip": "10.0.0.1", ...headers },
});

before(async () => {
  gateway = http.createServer(async (req, res) => {
    let s = ""; for await (const c of req) s += c;
    calls.push({ auth: req.headers.authorization, body: JSON.parse(s) });
    res.writeHead(answer.status ?? 200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(answer.body ?? { choices: [{ message: { content: answer.text } }] }));
  });
  await new Promise((r) => gateway.listen(0, "127.0.0.1", r));
  await start(4311, { AI_WRAP: "on" });
  await start(4312, { AI_WRAP: "", VERCEL_ENV: "production" });
});
after(() => { for (const p of running) try { process.kill(-p.pid); } catch {} gateway.close(); });

test("is off in production until it is switched on", async () => {
  assert.deepEqual(await (await fetch("http://localhost:4312/api/wrap")).json(), { on: false });
  assert.equal((await post(4312, { ask: "red" })).status, 503);
  assert.equal(calls.length, 0);
});
test("returns a tidied design", async () => {
  answer = { text: 'Here: {"note":"Hi","base":"red","svg":"<path d=\'M0 0\'/>","extra":1,"pictures":[{"picture":99,"w":1e9,"blend":"x"}]}' };
  const res = await post(4311, { pictures: [PIC], ask: "more green" });
  const { design } = await res.json();
  assert.equal(res.status, 200);
  assert.equal(design.base, "#101014");
  assert.equal(design.extra, undefined);
  assert.deepEqual([design.pictures[0].picture, design.pictures[0].w, design.pictures[0].blend], [6, 3000, "source-over"]);
  assert.equal(calls.at(-1).auth, "Bearer test");
  assert.match(calls.at(-1).body.messages[0].content.at(-1).text, /more green/);
});
test("refuses other sites, bad pictures and empty requests without spending", async () => {
  const n = calls.length;
  assert.equal((await post(4311, { ask: "red" }, { Origin: "https://example.com" })).status, 403);
  assert.equal((await post(4311, { pictures: ["https://example.com/a.jpg"] })).status, 400);
  assert.equal((await post(4311, { pictures: Array(7).fill(PIC) })).status, 400);
  assert.equal((await post(4311, {})).status, 400);
  assert.equal(calls.length, n);
});
test("reports an unusable answer and a refusal", async () => {
  answer = { text: "Sorry" };
  assert.equal((await post(4311, { ask: "red" }, { "x-real-ip": "10.0.0.2" })).status, 502);
  answer = { status: 402, body: { error: { type: "insufficient_funds" } } };
  assert.equal((await post(4311, { ask: "red" }, { "x-real-ip": "10.0.0.2" })).status, 429);
});
test("limits one visitor", async () => {
  answer = { text: '{"svg":"<path/>"}' };
  let last; for (let i = 0; i < 13; i++) last = await post(4311, { ask: "red" }, { "x-real-ip": "10.0.0.3" });
  assert.equal(last.status, 429);
});
