// Run with Node after changing the catalog. The published site needs no server-side code.
const fs = require("node:fs");
const path = require("node:path");
const collections = require("./catalog");
const baseURL = "https://mihaifv1.github.io/nocturne/";
const previews = {
  home: "Nocturne și Diurne, un pieton între faruri și o fațadă în soare, fotografiate de Mihai.",
  nocturne: "Nocturne de Mihai. Un pieton traversează strada între farurile mașinilor.",
  diurne: "Diurne de Mihai. O fațadă în soare și o dâră de avion deasupra acoperișurilor."
};
const entries = Object.entries(collections);
const pairCount = collections.nocturne.covers.length;
const two = n => String(n).padStart(2, "0");
const escapeText = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const find = (collection, name) => collection.photos.find(photo => photo.image === name);
const url = (photo, small = false) => `./photos/${photo.image}${small ? "-small" : ""}.jpg`;

const seen = new Set();
for (const [, set] of entries) {
  if (set.covers.length !== pairCount || !set.covers.every(id => find(set, id))) throw Error("Invalid cover series");
  for (const photo of set.photos) {
    if (seen.has(photo.image) || !set.categories[photo.category] || !(photo.ratio > 0) || !photo.alt || !photo.title)
      throw Error("Invalid or duplicate photograph: " + photo.image);
    seen.add(photo.image);
    for (const small of [true, false]) fs.accessSync(path.join(__dirname, url(photo, small)));
  }
}

function svg(body, viewBox = "0 0 24 24", cls = "") {
  return `<svg aria-hidden="true" class="${cls}" width="24" height="24" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
const arrow = svg('<path d="M3 12h18m-8-8 8 8-8 8"/>', "0 0 24 24", "arrow");
const diagonal = svg('<path d="M5 19 19 5M6 5h13v13"/>');
const close = svg('<path d="m5 5 14 14M19 5 5 19"/>');
const play = svg('<path fill="currentColor" stroke="none" d="M6.5 3.5 21 12 6.5 20.5Z"/>', "0 0 24 24", "play");
const pause = svg('<path stroke-width="3.5" stroke-linecap="butt" d="M8 5v14m8-14v14"/>', "0 0 24 24", "pause");
const grid = svg('<path fill="currentColor" stroke="none" d="M2 2h8.5v8.5H2zm11.5 0H22v8.5h-8.5zM2 13.5h8.5V22H2zm11.5 0H22V22h-8.5z"/>');
const list = svg('<path stroke-width="2" d="M3 5h18M3 12h18M3 19h18"/>');
const logo = svg(Array.from({ length: 12 }, (_, i) =>
  `<path fill="currentColor" stroke="none" transform="rotate(${i * 30} 24 24)" d="M22 1h4l-3 15-4 3z"/>`).join(""), "0 0 48 48", "mark");

function emblem(key) {
  const star = '<path fill="currentColor" stroke="none" d="M0-9Q.8-.9 7 0 1 1 0 9-1 1-7 0-.8-.9 0-9Z"/>';
  if (key === "nocturne") return svg(`
    <path d="M42 17a26 26 0 1 0 25 36A25 25 0 0 1 42 17Z"/>
    <g class="spark" transform="translate(57 31) scale(1.25)">${star}</g>
    <g transform="translate(72 16) scale(.56)">${star}</g>
    <g transform="translate(74 43) scale(.45)">${star}</g>
    <circle cx="54" cy="12" r="1.2" fill="currentColor" stroke="none"/>`, "0 0 88 88", "emblem moon");
  const rays = Array.from({ length: 32 }, (_, i) =>
    `<path transform="rotate(${i * 11.25} 44 44)" d="M44 21V${i % 2 ? 15 : i % 4 ? 9 : 4}"/>`).join("");
  return svg(`<circle cx="44" cy="44" r="17"/><g>${rays}</g>`, "0 0 88 88", "emblem sun");
}

function picture(photo, sizes, eager = false, decoration = false) {
  return `<img src="${url(photo, true)}" srcset="${url(photo, true)} 640w, ${url(photo)} ${photo.width}w" sizes="${sizes}"
    width="${photo.width}" height="${Math.round(photo.width / photo.ratio)}" alt="${decoration ? "" : escapeText(photo.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" draggable="false">`;
}

function documentPage(key, title, description, content) {
  const home = key === "home";
  const theme = key === "diurne" ? "#f7f4ed" : "#10100f";
  const canonical = home ? baseURL : baseURL + key + ".html";
  const preview = baseURL + "previews/" + key + ".jpg";
  const pageTitle = escapeText(title) + " — Mihai · Jurnal fotografic";
  return `<!doctype html>
<html lang="ro">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${theme}">
  <meta name="description" content="${escapeText(description)}">
  <title>${pageTitle}</title>
  <link rel="canonical" href="${canonical}">
  <meta name="author" content="Mihai">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ro_RO">
  <meta property="og:site_name" content="Mihai · Jurnal fotografic">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${escapeText(description)}">
  <meta property="og:image" content="${preview}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeText(previews[key])}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${escapeText(description)}">
  <meta name="twitter:image" content="${preview}">
  <meta name="twitter:image:alt" content="${escapeText(previews[key])}">
  <link rel="icon" href="./favicon.svg" type="image/svg+xml">
  <link rel="preload" href="./fonts/instrument-regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="./fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="./fonts/fonts.css">
  <link rel="stylesheet" href="./site.css?v=5">
  ${home ? '<link rel="stylesheet" href="./covers.css?v=4">' : '<link rel="stylesheet" href="./portfolio.css?v=4">\n  <script defer src="./portfolio.js?v=5"></script>'}
  ${home ? "" : `<link rel="stylesheet" href="./${key === "diurne" ? "editorial" : "nocturne"}.css">\n  `}<script defer src="./site.js?v=4"></script>
</head>
<body class="${key}" id="top">
  <a class="skip" href="#${home ? "portfolios" : "archive"}">${home ? "Alege un portofoliu" : "Sari la fotografii"}</a>
  <header class="masthead">
    <a class="signature" href="./index.html" aria-label="Mihai — pagina principală">${logo}<span>Mihai</span></a>
    ${home ? '<span class="mast-note">Jurnal fotografic</span>' : `<nav aria-label="Portofolii">${entries.map(([id, set]) =>
      `<a href="./${id}.html"${id === key ? ' aria-current="page"' : ""}>${set.title}</a>`).join("")}</nav>`}
    <a class="about-link" href="#about" aria-haspopup="dialog">Despre mine ${diagonal}</a>
  </header>
  ${content}
  <aside id="about" aria-labelledby="about-title">
    <div class="bio">
      ${picture(find(collections.nocturne, "DSCF1995"), "(max-width: 700px) 90vw, 460px")}
      <div class="bio-copy">
        <h2 id="about-title">Sunt <em>Mihai.</em></h2>
        <p>Ziua mă opresc la o umbră pe un zid sau la un om care trece prin lumină. Seara urmăresc farurile și ferestrele aprinse.</p>
        <p>Când ies din oraș, caut aceeași lumină în cerul nopții.</p>
      </div>
      <a href="#top" class="dismiss" aria-label="Închide">${close}</a>
    </div>
  </aside>
</body>
</html>
`;
}

function cover(key, set) {
  const photo = find(set, set.covers[0]);
  const covers = set.covers.map(id => {
    const p = find(set, id);
    return { src: url(p), title: p.title };
  });
  return `<a class="panel ${key}" href="./${key}.html" data-covers="${escapeText(JSON.stringify(covers))}" aria-labelledby="${key}-title" aria-describedby="${key}-description">
      <div class="scene">${picture(photo, "(max-width: 700px) 100vw, max(50vw, 100svh)", true, true)}</div>
      <div class="selection">
        ${emblem(key)}
        <h2 id="${key}-title">${set.title}</h2>
        <p id="${key}-description">${key === "nocturne" ? "Stradă nocturnă <span>·</span> Astrofotografie" : "Arhitectură <span>·</span> Viață urbană"}</p>
        <span class="enter">${arrow}</span>
      </div>
      <span class="scene-title" aria-hidden="true">${escapeText(photo.title)}</span>
    </a>`;
}

function landing() {
  return documentPage("home", "Nocturne & Diurne", "Două portofolii fotografice de Mihai. Străzi după apus și astrofotografie în Nocturne, arhitectură și viață urbană în Diurne.", `<main id="portfolios">
    <h1 class="sr-only">Alege un portofoliu fotografic</h1>
    ${entries.map(([key, set]) => cover(key, set)).join("\n    ")}
    <div class="pair-switch" role="group" aria-label="Perechi de coperte" hidden>
      <button aria-label="Coperțile anterioare" type="button" class="prev">${arrow}</button>
      <span class="pair-number">01</span><span class="pair-track"></span><span>${two(pairCount)}</span>
      <button aria-label="Coperțile următoare" type="button" class="next">${arrow}</button>
      <span class="sr-only" aria-live="polite"></span>
    </div>
    <p class="cover-error" role="alert" hidden>Coperțile nu s-au încărcat. Încearcă din nou.</p>
  </main>`);
}

function card(photo, index, set) {
  return `<a class="gallery-card" href="${url(photo)}" data-category="${photo.category}" data-label="${set.categories[photo.category]}" style="--photo-ratio:${photo.ratio}">
        <span class="index-number">${two(index + 1)}</span>
        <span class="photo-surface">${picture(photo, "(max-width: 700px) 92vw, (max-width: 1100px) 55vw, 40vw")}</span>
        <span class="gallery-caption"><span class="gallery-title">${escapeText(photo.title)}</span><span class="gallery-category">${set.categories[photo.category]}</span></span>
      </a>`;
}

function actions() {
  return `<div class="actions">
          <a class="jump" href="#archive">${arrow} Vezi fotografiile</a>
          <button type="button" class="show-reel" hidden>${play} Prezentare</button>
        </div>`;
}

function dayCover(set) {
  const facade = find(set, "DSCF2449");
  const print = find(set, "DSCF2455");
  return `<section class="edition" aria-labelledby="collection-title">
      <div class="spread">
        <div class="folio">${emblem("diurne")} <span>Vol. II</span><i></i><span>${two(set.photos.length)} fotografii</span></div>
        <h1 class="display" id="collection-title">${set.title}</h1>
        <a class="facade" data-view-photo href="${url(facade)}" aria-label="Mărește fotografia ${facade.title}">
          ${picture(facade, "(max-width: 760px) 100vw, 62vw", true)}
          <span class="sky" aria-hidden="true"><span class="display">${set.title}</span></span>
        </a>
        <a class="proof" data-view-photo href="${url(print)}" aria-label="Mărește fotografia ${print.title}">
          ${picture(print, "(max-width: 760px) 24vw, 15vw", true)}
          <span>${diagonal}</span>
        </a>
        <div class="foreword">
          <p>${set.description}</p>
          ${actions()}
        </div>
      </div>
    </section>`;
}

function intro(key, set) {
  if (key === "diurne") return dayCover(set);
  const lead = find(set, set.covers[0]);
  const andromeda = find(set, "M31_camp");
  return `<section class="night-cover" aria-labelledby="collection-title">
      <div class="night-opening">
        <a class="night-frame" data-view-photo data-photo-frame href="${url(lead)}" aria-label="Mărește fotografia ${escapeText(lead.title)}">
          ${picture(lead, "100vw", true)}
          <span class="frame-caption">${escapeText(lead.title)} ${diagonal}</span>
        </a>
        <h1 id="collection-title">${set.title}</h1>
      </div>
      <div class="night-notes">
        <div class="night-copy">
          <p>${set.description}</p>
          ${actions()}
        </div>
        <a class="night-sky" data-view-photo href="${url(andromeda)}" aria-label="Mărește fotografia ${escapeText(andromeda.title)}">
          ${picture(andromeda, "(max-width: 520px) 38vw, 240px")}
          <span><small>Astrofotografie</small><strong>${escapeText(andromeda.title)}</strong></span>
          ${diagonal}
        </a>
      </div>
    </section>`;
}

function collection(key, set) {
  const [other, next] = entries.find(([k]) => k !== key);
  const filters = Object.entries(set.categories).filter(([id]) => set.photos.some(p => p.category === id));
  const buttons = [["all", "Toate"], ...filters].map(([id, label]) =>
    `<button type="button" class="filter-button" data-category="${id}" aria-pressed="${id === "all"}">${label}</button>`).join("\n          ");
  return documentPage(key, set.title, set.description, `<main>
    ${intro(key, set)}
    <section class="archive" id="archive" aria-label="Galerie ${set.title}">
      <div id="archive-tools" hidden>
        <div id="archive-filters">
          ${buttons}
        </div>
        <span id="archive-count" aria-live="polite"></span>
        <div class="view-options">
          <button type="button" data-view="grid" aria-pressed="true" aria-label="Grilă">${grid}</button>
          <button type="button" data-view="index" aria-pressed="false" aria-label="Listă">${list}</button>
        </div>
      </div>
      <div id="gallery">
      ${set.photos.map((p, i) => card(p, i, set)).join("\n      ")}
      </div>
    </section>
    <a class="next-volume" href="./${other}.html">
      ${picture(find(next, next.covers[0]), "100vw", false, true)}
      <span>Continuă cu</span>
      <strong>${next.title} ${arrow}</strong>
    </a>
  </main>
  <footer class="colophon">
    <a href="./index.html">${logo} Portofolii</a>
    <span>© 2026 Mihai</span>
    <a href="#top">Înapoi sus ${arrow}</a>
  </footer>
  ${viewer(set.title)}`);
}


function viewer(title) {
  return `<dialog class="viewer" id="viewer" aria-labelledby="viewer-label">
    <div class="viewer-shell" id="viewer-shell">
      <header class="viewer-top">
        <p class="wordmark" id="viewer-label">${emblem(title.toLowerCase())} ${title.toUpperCase()}<span class="sr-only"> — vizualizare fotografie</span></p>
        <button type="button" class="icon-button" id="viewer-play" aria-label="Pornește prezentarea" title="Pornește prezentarea">${play}${pause}</button>
        <button type="button" class="icon-button close-button" id="viewer-close" aria-label="Închide fotografia" autofocus><span aria-hidden="true"></span></button>
      </header>
      <figure class="viewer-content">
        <div class="viewer-stage" id="viewer-stage"></div>
        <figcaption class="viewer-caption">
          <span class="viewer-title" id="viewer-title"></span>
          <span class="viewer-category" id="viewer-category"></span>
        </figcaption>
      </figure>
      <div class="film-controls viewer-controls" id="viewer-controls" role="group" aria-label="Navighează printre fotografii">
        <span class="film-count" id="viewer-count" aria-hidden="true"></span>
        <button type="button" class="icon-button" id="viewer-prev" aria-label="Fotografia anterioară"><span class="chevron previous" aria-hidden="true"></span></button>
        <button type="button" class="icon-button" id="viewer-next" aria-label="Fotografia următoare"><span class="chevron next" aria-hidden="true"></span></button>
      </div>
      <span class="sr-only" id="viewer-status" role="status"></span>
    </div>
  </dialog>`;
}

fs.writeFileSync(path.join(__dirname, "favicon.svg"), logo
  .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  .replace('class="mark"', 'color="#fffaf0"')
  .replace('><path', '><rect width="48" height="48" rx="8" stroke="none" fill="#10100f"/><path') + "\n");
fs.writeFileSync(path.join(__dirname, "index.html"), landing());
for (const [key, set] of entries) fs.writeFileSync(path.join(__dirname, key + ".html"), collection(key, set));
