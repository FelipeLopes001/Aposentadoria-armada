import { chromium } from "playwright";
const url = process.env.ENGINE_URL ?? "http://127.0.0.1:4174/";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [], wasm = [];
page.on("pageerror", e => errors.push(e.message));
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("response", r => { if (r.url().endsWith(".wasm")) wasm.push(r.status()); });
try {
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForFunction(() => { const c=document.querySelector("#glcanvas"); return c && c.width>0 && c.height>0; }, {timeout:20000});
  const initial = await page.locator("#glcanvas").evaluate(c => ({width:c.width,height:c.height,clientWidth:c.clientWidth,clientHeight:c.clientHeight}));
  if (!wasm.includes(200)) throw new Error("WASM não respondeu HTTP 200.");
  if (errors.length) throw new Error(errors.join("\n"));
  await page.keyboard.down("ArrowRight"); await page.waitForTimeout(100); await page.keyboard.up("ArrowRight");
  await page.setViewportSize({width:640,height:720}); await page.waitForTimeout(250);
  const resized = await page.locator("#glcanvas").evaluate(c => ({width:c.width,height:c.height}));
  if (resized.width<=0 || resized.height<=0 || errors.length) throw new Error("Canvas/JS inválido após resize: "+errors.join("\n"));
  await page.screenshot({path:"engine/engine-browser-smoke.png"});
  console.log(JSON.stringify({result:"PASS",initial,resized,wasm,errors}));
} finally { await browser.close(); }
