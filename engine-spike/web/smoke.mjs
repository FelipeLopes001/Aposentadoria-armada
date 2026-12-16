import { chromium } from "playwright";

const baseUrl = process.env.SPIKE_URL ?? "http://127.0.0.1:4173/";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
const wasmResponses = [];

page.on("pageerror", error => errors.push(error.message));
page.on("console", message => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("response", response => {
  if (response.url().endsWith(".wasm")) wasmResponses.push(response.status());
});

try {
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 30_000 });
  await page.waitForFunction(() => {
    const canvas = document.querySelector("#glcanvas");
    return canvas && canvas.width > 0 && canvas.height > 0;
  }, { timeout: 20_000 });

  const initial = await page.locator("#glcanvas").evaluate(canvas => ({
    width: canvas.width,
    height: canvas.height,
    clientWidth: canvas.clientWidth,
    clientHeight: canvas.clientHeight,
  }));

  if (initial.width <= 0 || initial.height <= 0) throw new Error("Canvas sem dimensões.");
  if (!wasmResponses.some(status => status === 200)) throw new Error("O arquivo WASM não respondeu HTTP 200.");
  if (errors.length) throw new Error(errors.join("\n"));

  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(250);
  await page.keyboard.up("ArrowRight");

  await page.setViewportSize({ width: 640, height: 720 });
  await page.waitForTimeout(250);
  const resized = await page.locator("#glcanvas").evaluate(canvas => ({
    width: canvas.width,
    height: canvas.height,
  }));

  if (resized.width <= 0 || resized.height <= 0) throw new Error("Canvas inválido após resize.");
  if (errors.length) throw new Error(errors.join("\n"));

  await page.screenshot({ path: "engine-spike-browser.png" });
  console.log(JSON.stringify({ result: "PASS", initial, resized, wasmResponses, errors }));
} finally {
  await browser.close();
}
