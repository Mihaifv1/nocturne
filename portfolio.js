(() => {
  if (typeof photos === "undefined" || typeof categories === "undefined") return;

  const byId = (id) => document.getElementById(id);
  const assets = new Map(photos.map((photo) => [photo.image, photo]));
  const featurePhotos = featured.map((image) => assets.get(image)).filter(Boolean);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrowGallery = matchMedia("(max-width: 43rem)");
  const ease = "cubic-bezier(.22, 1, .36, 1)";
  const url = (photo, small = false) => "./photos/" + photo.image + (small ? "-small" : "") + ".jpg";
  const count = (amount) => amount + (amount === 1 ? " cadru" : amount < 20 ? " cadre" : " de cadre");
  const order = (index) => String(index + 1).padStart(2, "0");
  const position = (index, length) => order(index) + " / " + order(length - 1);
  const stepIndex = (index, step, length) => (index + step + length) % length;

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function photoImage(photo, { small = false, lazy = false } = {}) {
    const image = new Image();
    image.alt = photo.alt;
    image.decoding = "async";
    image.loading = lazy ? "lazy" : "eager";
    image.draggable = false;
    image.src = url(photo, small);
    return image;
  }

  function photoSurface(photo, small = true) {
    const surface = element("span", "photo-surface");
    surface.style.setProperty("--photo-ratio", photo.ratio);
    surface.append(photoImage(photo, { small, lazy: true }));
    return surface;
  }

  function isPlainClick(event) {
    return event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
  }

  function swipe(element, onStep) {
    let start;
    element.addEventListener("touchstart", (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    element.addEventListener("touchcancel", () => { start = null; }, { passive: true });
    element.addEventListener("touchend", (event) => {
      if (!start) return;
      const end = event.changedTouches[0];
      const x = end.clientX - start.clientX;
      const y = end.clientY - start.clientY;
      start = null;
      if (Math.abs(x) < 44 || Math.abs(x) < Math.abs(y) * 1.4) return;
      if (event.cancelable) event.preventDefault();
      onStep(x < 0 ? 1 : -1);
    });
  }

  function arrowDirection(event) {
    if (event.key === "ArrowLeft") return -1;
    if (event.key === "ArrowRight") return 1;
    return 0;
  }

  async function decode(image) {
    try {
      if (image.decode) await image.decode();
      return true;
    } catch {
      return false;
    }
  }

  function switchImage(stage, previous, incoming, direction, isCover) {
    if (!previous || motion.matches || !incoming.animate) {
      stage.replaceChildren(incoming);
      return;
    }
    previous.getAnimations().forEach((animation) => animation.cancel());
    previous.setAttribute("aria-hidden", "true");
    stage.replaceChildren(previous, incoming);
    const startClip = direction > 0 ? "inset(0 0 0 32%)" : "inset(0 32% 0 0)";
    previous.animate([
      { opacity: 1, transform: "translateX(0)" },
      { opacity: .14, transform: "translateX(" + (-direction * 3) + "%)" }
    ], { duration: isCover ? 540 : 420, easing: ease, fill: "forwards" });
    const transition = incoming.animate([
      { opacity: 0, clipPath: isCover ? startClip : "inset(0)", transform: "translateX(" + (direction * 4) + "%) scale(1.027)" },
      { opacity: 1, clipPath: "inset(0)", transform: "translateX(0) scale(1)" }
    ], { duration: isCover ? 675 : 475, easing: ease });
    transition.finished.then(() => previous.remove(), () => previous.remove());
  }

  const revealed = new Set();
  const revealKeys = new WeakMap();
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && target.isConnected) reveal(target);
        }
      }, { rootMargin: "0px 0px -18px", threshold: .12 })
    : null;

  function reveal(target) {
    target.classList.remove("is-waiting");
    revealed.add(revealKeys.get(target));
    observer?.unobserve(target);
  }

  function observePhoto(target, key, index = 0) {
    if (!observer || motion.matches || revealed.has(key)) return;
    revealKeys.set(target, key);
    target.style.setProperty("--reveal-delay", (index % 3) * 52 + "ms");
    target.classList.add("has-reveal", "is-waiting");
    target.addEventListener("focusin", () => reveal(target), { once: true });
    observer.observe(target);
  }

  // The cover keeps its original image and link when scripting is unavailable.
  const feature = byId("featured");
  const featureFrame = byId("featured-frame");
  const featureTitle = byId("featured-title");
  const featureCount = byId("featured-count");
  const featureStatus = byId("featured-status");
  const strip = byId("featured-strip");
  let featureIndex = 0;
  let featureTarget = 0;
  let coverImage = featureFrame.querySelector("img");

  function updateFeatureText() {
    featureTitle.textContent = featurePhotos[featureIndex].title;
    featureCount.textContent = position(featureIndex, featurePhotos.length);
    for (const [index, control] of [...strip.children].entries()) {
      control.setAttribute("aria-pressed", String(index === featureIndex));
    }
  }

  async function turnCover(direction, chosen) {
    if (featurePhotos.length < 2) return;
    featureTarget = chosen ?? stepIndex(featureTarget, direction, featurePhotos.length);
    const target = featureTarget;
    if (featureIndex === target) return;
    const photo = featurePhotos[target];
    const incoming = photoImage(photo);
    incoming.className = "hero-photo";
    if (!await decode(incoming) || featureTarget !== target || featureIndex === target) return;
    featureIndex = target;
    featureFrame.href = url(photo);
    switchImage(featureFrame, coverImage, incoming, direction, true);
    coverImage = incoming;
    updateFeatureText();
    featureStatus.textContent = featureTitle.textContent + ", cadrul " + (target + 1) + " din " + featurePhotos.length;
  }

  if (featurePhotos.length > 1) {
    for (const [index, photo] of featurePhotos.entries()) {
      const control = element("button", "film-frame");
      control.type = "button";
      control.setAttribute("aria-label", "Pe copertă — " + photo.title);
      control.setAttribute("aria-controls", "featured-frame");
      const thumb = photoImage(photo, { small: true });
      thumb.alt = "";
      control.append(thumb);
      control.addEventListener("click", () => turnCover(Math.sign(index - featureIndex), index));
      strip.append(control);
    }
    strip.hidden = false;
    updateFeatureText();
    byId("featured-controls").hidden = false;
    byId("featured-prev").addEventListener("click", () => turnCover(-1));
    byId("featured-next").addEventListener("click", () => turnCover(1));
    feature.addEventListener("keydown", (event) => {
      const direction = arrowDirection(event);
      if (!direction) return;
      event.preventDefault();
      turnCover(direction);
      if (strip.contains(event.target)) strip.children[featureTarget].focus({ preventScroll: true });
    });
    swipe(featureFrame, turnCover);
    window.addEventListener("load", () => {
      photoImage(featurePhotos[1]);
      photoImage(featurePhotos.at(-1));
    }, { once: true });
  }
  featureFrame.addEventListener("click", (event) => {
    if (featurePhotos[featureIndex]) openFromLink(event, featurePhotos, featureIndex, coverImage);
  });

  // Featured series apply the matching archive filter before following their in-page link.
  const storyGrid = byId("story-grid");
  const photoCounts = new Map();
  for (const photo of photos) photoCounts.set(photo.category, (photoCounts.get(photo.category) ?? 0) + 1);

  for (const [index, story] of stories.entries()) {
    const photo = assets.get(story.image);
    if (!photo) continue;
    const card = element("a", "story photo-link");
    card.href = "#archive";
    if (photo.ratio < 1) card.dataset.portrait = "";
    const caption = element("span", "story-caption");
    const heading = element("span", "story-heading");
    heading.append(
      element("span", "story-title", story.title),
      element("span", "story-count", count(photoCounts.get(story.category) ?? 0))
    );
    caption.append(heading, element("span", "story-description", story.description));
    card.append(photoSurface(photo, false), caption);
    card.addEventListener("click", (event) => {
      if (!isPlainClick(event)) return;
      filterArchive(story.category);
      byId("archive-title").focus({ preventScroll: true });
    });
    storyGrid.append(card);
    observePhoto(card, "story-" + photo.image, index);
  }

  const contactSheet = byId("gallery");
  const archiveFilters = byId("archive-filters");
  const archiveCount = byId("archive-count");
  const archiveTools = byId("archive-tools");
  let filter = "all";
  let view = "grid";
  let shown = photos;
  let cards = [];

  function createArchiveCard(photo, index) {
    const card = element("a", "gallery-card photo-link");
    card.href = url(photo);
    card.style.setProperty("--photo-ratio", photo.ratio);
    const surface = photoSurface(photo);
    const caption = element("span", "gallery-caption");
    const title = element("span", "gallery-title", photo.title);
    const label = element("span", "gallery-category", categories[photo.category]);
    caption.append(title, label);
    card.append(element("span", "index-number", order(index)), surface, caption);
    card.addEventListener("click", (event) => openFromLink(event, shown, index, surface.firstChild));
    return card;
  }

  function layoutArchive(animate = false) {
    const sheet = element("div", view === "grid" ? "gallery-grid" : "gallery-index");
    const focusedCard = cards.includes(document.activeElement) ? document.activeElement : null;
    if (view === "grid") {
      const narrow = narrowGallery.matches;
      const desiredRatio = narrow ? 2 : 3.4;
      const maxCards = narrow ? 2 : 4;
      let first = 0;
      let totalRatio = 0;
      for (const [index, photo] of shown.entries()) {
        totalRatio += Number(photo.ratio);
        const rowSize = index - first + 1;
        if (totalRatio < desiredRatio && rowSize < maxCards && index < shown.length - 1) continue;
        const row = element("div", "gallery-row");
        const fill = narrow && rowSize > 1 ? 1 : Math.min(1, totalRatio / desiredRatio);
        row.style.setProperty("--row-width", fill * 100 + "%");
        row.append(...cards.slice(first, index + 1));
        sheet.append(row);
        first = index + 1;
        totalRatio = 0;
      }
    } else {
      sheet.append(...cards);
    }
    for (const card of cards) card.classList.toggle("index-card", view === "index");
    contactSheet.replaceChildren(sheet);
    if (animate && !motion.matches && sheet.animate) {
      sheet.animate([
        { opacity: .35, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" }
      ], { duration: 390, easing: ease });
    }
    focusedCard?.focus({ preventScroll: true });
  }

  function filterArchive(category) {
    for (const card of cards) observer?.unobserve(card);
    filter = category;
    shown = category === "all" ? photos : photos.filter((photo) => photo.category === category);
    cards = shown.map(createArchiveCard);
    for (const button of archiveFilters.children) button.setAttribute("aria-pressed", String(button.dataset.category === filter));
    archiveCount.textContent = count(shown.length);
    layoutArchive(!archiveTools.hidden);
    for (const [index, card] of cards.entries()) observePhoto(card, "archive-" + shown[index].image, index);
  }

  for (const [category, title] of [["all", "Toate"], ...Object.entries(categories)]) {
    const button = element("button", "filter-button", title);
    button.type = "button";
    button.dataset.category = category;
    button.addEventListener("click", () => {
      if (filter !== category) filterArchive(category);
    });
    archiveFilters.append(button);
  }

  const viewButtons = [...archiveTools.querySelectorAll("[data-view]")];
  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      if (view === button.dataset.view) return;
      view = button.dataset.view;
      for (const control of viewButtons) control.setAttribute("aria-pressed", String(control === button));
      layoutArchive(true);
    });
  }
  narrowGallery.addEventListener("change", () => { if (view === "grid") layoutArchive(); });
  filterArchive("all");
  archiveTools.hidden = false;

  const aboutPhoto = assets.get("DSCF1995");
  if (aboutPhoto) {
    const card = element("a", "about-card photo-link");
    card.href = url(aboutPhoto);
    const surface = photoSurface(aboutPhoto, false);
    card.append(surface);
    card.addEventListener("click", (event) => openFromLink(event, photos, photos.indexOf(aboutPhoto), surface.firstChild));
    byId("about-photo").append(card);
    observePhoto(card, "about-" + aboutPhoto.image);
  }

  // Native modal focus containment with explicit wrapping and restoration to the source photograph.
  const viewer = byId("viewer");
  const viewerStage = byId("viewer-stage");
  const viewerShell = byId("viewer-shell");
  const viewerClose = byId("viewer-close");
  const viewerPrev = byId("viewer-prev");
  const viewerNext = byId("viewer-next");
  const viewerControls = byId("viewer-controls");
  const viewerTitle = byId("viewer-title");
  const viewerCategory = byId("viewer-category");
  const viewerCount = byId("viewer-count");
  const viewerStatus = byId("viewer-status");
  let viewerPhotos = [];
  let viewerIndex = 0;
  let viewerRequest = 0;
  let viewerTarget = 0;
  let viewerImage;
  let viewerAnchor;
  let viewerClosing = false;

  function updateViewerText(photo) {
    viewerTitle.textContent = photo.title;
    viewerCategory.textContent = categories[photo.category];
    viewerCount.textContent = position(viewerIndex, viewerPhotos.length);
    viewerStatus.textContent = photo.title + ", fotografia " + (viewerIndex + 1) + " din " + viewerPhotos.length;
  }

  function viewerPoster(photo, previewUrl) {
    const image = new Image();
    image.className = "viewer-image";
    image.alt = photo.alt;
    image.draggable = false;
    image.style.setProperty("--photo-ratio", photo.ratio);
    image.src = previewUrl || url(photo, true);
    if (image.src !== new URL(url(photo), location.href).href) {
      const full = photoImage(photo);
      decode(full).then((decoded) => {
        if (decoded && image === viewerImage) image.src = full.src;
      });
    }
    return image;
  }

  function openFromLink(event, group, index, thumbnail) {
    if (!isPlainClick(event) || typeof viewer.showModal !== "function" || viewer.open || viewerClosing) return;
    event.preventDefault();
    viewerAnchor = event.currentTarget;
    viewerPhotos = group;
    viewerIndex = index;
    viewerTarget = index;
    const photo = viewerPhotos[viewerIndex];
    const origin = thumbnail.getBoundingClientRect();
    viewerImage = viewerPoster(photo, thumbnail.currentSrc);
    viewerStage.replaceChildren(viewerImage);
    viewerControls.hidden = group.length < 2;
    updateViewerText(photo);
    viewer.showModal();
    const destination = viewerImage.getBoundingClientRect();
    if (motion.matches || !viewerImage.animate || !origin.width || !destination.width || !destination.height) return;
    const scale = Math.min(origin.width / destination.width, origin.height / destination.height);
    const x = origin.left + origin.width / 2 - destination.left - destination.width / 2;
    const y = origin.top + origin.height / 2 - destination.top - destination.height / 2;
    viewerImage.animate([
      { opacity: .76, transform: "translate(" + x + "px, " + y + "px) scale(" + scale + ")" },
      { opacity: 1, transform: "none" }
    ], { duration: 540, easing: ease });
  }

  async function advanceViewer(direction) {
    if (viewerClosing || viewerPhotos.length < 2) return;
    viewerTarget = stepIndex(viewerTarget, direction, viewerPhotos.length);
    const target = viewerTarget;
    const request = ++viewerRequest;
    const photo = viewerPhotos[target];
    const preview = photoImage(photo, { small: true });
    const ready = await decode(preview);
    if (viewerClosing || !viewer.open || request !== viewerRequest || viewerIndex === target) return;
    viewerIndex = target;
    const incoming = viewerPoster(photo, ready ? preview.src : url(photo));
    switchImage(viewerStage, viewerImage, incoming, direction, false);
    viewerImage = incoming;
    updateViewerText(photo);
  }

  function closeViewer() {
    if (viewerClosing || !viewer.open) return;
    viewerClosing = true;
    viewerRequest += 1;
    if (motion.matches || !viewerShell.animate) {
      viewer.close();
      return;
    }
    viewer.classList.add("is-closing");
    viewerShell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease", fill: "forwards" })
      .finished.then(() => viewer.close(), () => viewer.close());
  }

  viewer.addEventListener("close", () => {
    viewerShell.getAnimations().forEach((animation) => animation.cancel());
    viewer.classList.remove("is-closing");
    viewerStage.replaceChildren();
    viewerImage = null;
    viewerClosing = false;
    viewerAnchor?.focus({ preventScroll: true });
  });
  viewer.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeViewer();
  });
  viewerClose.addEventListener("click", closeViewer);
  viewerPrev.addEventListener("click", () => advanceViewer(-1));
  viewerNext.addEventListener("click", () => advanceViewer(1));
  viewerStage.addEventListener("click", (event) => { if (event.target === viewerStage) closeViewer(); });
  swipe(viewerStage, advanceViewer);
  viewer.addEventListener("keydown", (event) => {
    const direction = arrowDirection(event);
    if (direction) {
      event.preventDefault();
      advanceViewer(direction);
    }
    if (event.key !== "Tab") return;
    const last = viewerControls.hidden ? viewerClose : viewerNext;
    if (event.shiftKey && document.activeElement === viewerClose) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      viewerClose.focus();
    }
  });

  document.body.classList.add("intro-in");
})();
