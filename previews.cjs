// Optional after node build.js. Requires Playwright and its Chromium browser.
// Capture the site with its local fonts, without interactive elements.
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

async function capture(browser, key) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce"
  });
  const filename = key === "home" ? "index" : key;
  await page.goto(pathToFileURL(join(__dirname, filename + ".html")).href);
  await page.addStyleTag({ content: `
    .masthead nav, .about-link, .actions, .scene-title, .enter, .pair-switch, .archive, .next-volume, .colophon {
      display: none;
    }
    body .masthead, .home .masthead { position: absolute; top: 24px; padding: 0 56px; min-height: 60px }
    .signature { font-size: 46px }
    .signature .mark { width: 42px; height: 42px }
    .mast-note { font-size: 18px }
    .selection .emblem { width: 80px }
    .selection p { font-size: 16px; letter-spacing: .11em }
    .selection h2 { font-size: 146px }
    .intro { height: 630px; padding: 48px 56px 0; grid-template-columns: 41fr 59fr }
    .prologue { padding: 0 }
    .prologue p { display: none }
    .intro h1 { font-size: 133px }
    .volume { font-size: 19px }
    .volume .emblem { width: 64px; height: 64px }
    .plates { margin-top: -48px }
    .diurne .masthead, .proof span { display: none }
    body.nocturne .masthead, .frame-caption, .night-notes { display: none }
    body.nocturne .night-cover { margin: 0 }
    body.nocturne .night-opening { block-size: 630px }
    .diurne .edition { margin: 30px 42px }
    .diurne .spread { min-height: 570px }
    .diurne .foreword::after { content: "Mihai  /  Jurnal fotografic"; display: block; margin-top: 32px; font-size: 19px; font-weight: 600 }
  ` });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll(".scene img, .night-frame img, .edition img")].map(img => img.decode()));
  });
  await page.screenshot({ path: join(__dirname, "previews", key + ".jpg"), quality: 91 });
  await page.close();
}

(async () => {
  mkdirSync(join(__dirname, "previews"), { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const key of ["home", "nocturne", "diurne"]) await capture(browser, key);
  } finally {
    await browser.close();
  }
})();
