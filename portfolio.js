(() => {
  const gallery = document.getElementById("gallery");
  const tools = document.getElementById("archive-tools");
  if (!gallery || !tools) return;

  const filterButtons = [...tools.querySelectorAll("[data-category]")];
  const viewButtons = [...tools.querySelectorAll("[data-view]")];
  const archiveCount = document.getElementById("archive-count");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 46rem)");
  const ease = getComputedStyle(document.documentElement).getPropertyValue("--ease").trim() || "ease-out";
  const order = (index) => String(index + 1).padStart(2, "0");
  const noteCount = (length) => length + (length === 1 ? " fotografie" : length >= 20 ? " de fotografii" : " fotografii");
  const photos = [...gallery.querySelectorAll(".gallery-card")].map((card) => ({
    card,
    image: card.querySelector("img"),
    url: card.href,
    title: card.querySelector(".gallery-title").textContent,
    category: card.dataset.category,
    label: card.dataset.label,
    ratio: Number(card.style.getPropertyValue("--photo-ratio")) || 1.5
  }));

  if (!photos.length) return;
  let filter = "all";
  let view = "grid";
  let visible = photos;
  const revealed = new WeakSet();

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !target.isConnected) continue;
          observer.unobserve(target);
          if (!motion.matches && !target.matches(":focus-within")) {
            target.classList.add("photo-arrived");
          }
          revealed.add(target);
        }
      }, { threshold: .12 })
    : null;

  // Keep the order of the photographs and find row breaks closest to the target height.
  function groupRows(items, mobile) {
    const target = mobile ? 1.5 : 2.85;
    const max = mobile ? 2 : 3;
    const totals = new Array(items.length + 1).fill(Infinity);
    const sizes = [];
    totals[items.length] = 0;

    for (let start = items.length - 1; start >= 0; start--) {
      let sum = 0;
      for (let size = 1; size <= max && start + size <= items.length; size++) {
        const end = start + size;
        sum += items[end - 1].ratio;
        if (mobile && size > 1 && (items[start].ratio > 1.15 || items[end - 1].ratio > 1.15)) break;
        const deviation = Math.log(sum / target);
        const lonePortrait = size === 1 && sum < 1;
        const score = deviation ** 2 + totals[end] + (lonePortrait && !mobile ? .6 : 0);
        if (score < totals[start]) {
          totals[start] = score;
          sizes[start] = size;
        }
      }
    }

    const groups = [];
    for (let position = 0; position < items.length; position += sizes[position]) {
      groups.push(items.slice(position, position + sizes[position]));
    }
    return groups;
  }

  function renderGallery() {
    const active = document.activeElement;
    const mobile = narrow.matches;
    const sheet = document.createElement("div");
    sheet.className = view === "grid" ? "gallery-grid" : "gallery-index";
    observer?.disconnect();
    for (const { card } of photos) card.classList.remove("photo-arrived");

    if (view === "grid") {
      for (const group of groupRows(visible, mobile)) {
        const row = document.createElement("div");
        row.className = "gallery-row";
        const ratio = group.reduce((sum, photo) => sum + photo.ratio, 0);
        const fill = mobile ? 1 : Math.min(1, ratio / 2.45);
        row.style.setProperty("--row-width", fill * 100 + "%");
        row.style.setProperty("--row-ratio", ratio);
        row.style.setProperty("--row-gaps", group.length - 1);
        row.append(...group.map(({ card }) => card));
        sheet.append(row);
      }
    } else {
      sheet.append(...visible.map(({ card }) => card));
    }

    gallery.replaceChildren(sheet);
    if (view === "grid" && !motion.matches) {
      for (const { card } of visible) {
        if (!revealed.has(card)) observer?.observe(card);
      }
    }
    if (sheet.contains(active)) active.focus({ preventScroll: true });
  }

  function setFilter(category) {
    filter = category;
    visible = filter === "all" ? photos : photos.filter((photo) => photo.category === filter);
    for (const button of filterButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.category === filter));
    }
    if (archiveCount) archiveCount.textContent = noteCount(visible.length);
    renderGallery();
  }

  function confirmSelection(button) {
    if (motion.matches || typeof button.animate !== "function") return;
    button.animate([
      { transform: "scale(1)" },
      { transform: "scale(.96)", offset: .35 },
      { transform: "scale(1)" }
    ], { duration: 190, easing: ease });
  }

  for (const button of filterButtons) {
    const category = button.dataset.category;
    const count = category === "all" ? photos.length : photos.filter((photo) => photo.category === category).length;
    if (!count) {
      button.hidden = true;
      continue;
    }
    const label = document.createElement("span");
    label.className = "filter-count";
    label.textContent = String(count);
    label.setAttribute("aria-hidden", "true");
    button.append(label);
    button.addEventListener("click", () => {
      if (filter === category) return;
      setFilter(category);
      confirmSelection(button);
    });
  }

  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      if (view === button.dataset.view) return;
      view = button.dataset.view;
      for (const control of viewButtons) {
        control.setAttribute("aria-pressed", String(control === button));
      }
      renderGallery();
      confirmSelection(button);
    });
  }

  narrow.addEventListener("change", () => { if (view === "grid") renderGallery(); });
  setFilter("all");
  tools.hidden = false;

  // Native modal focus containment with explicit wrapping and restoration to the source photograph.
  const viewer = document.getElementById("viewer");
  if (typeof viewer?.showModal !== "function") return;
  const stage = document.getElementById("viewer-stage");
  const shell = document.getElementById("viewer-shell");
  const closeButton = document.getElementById("viewer-close");
  const previous = document.getElementById("viewer-prev");
  const next = document.getElementById("viewer-next");
  const controls = document.getElementById("viewer-controls");
  const title = document.getElementById("viewer-title");
  const category = document.getElementById("viewer-category");
  const count = document.getElementById("viewer-count");
  const status = document.getElementById("viewer-status");
  const play = document.getElementById("viewer-play");
  const presentation = document.querySelector(".show-reel");

  const timeline = document.createElement("span");
  const timelineFill = document.createElement("span");
  timeline.className = "viewer-timeline";
  timeline.setAttribute("aria-hidden", "true");
  timeline.hidden = true;
  timeline.append(timelineFill);
  viewer.querySelector(".viewer-top").append(timeline);

  const notice = document.createElement("p");
  notice.className = "viewer-notice";
  notice.setAttribute("role", "status");
  notice.hidden = true;
  shell.append(notice);

  let group = [];
  let activeIndex = 0;
  let requestedIndex = 0;
  let request = 0;
  let currentImage;
  let openingMotion;
  let returnMotion;
  let slideMotion;
  let progressMotion;
  let opener;
  let sourceImage;
  let sourcePhoto;
  let sourceScroll;
  let closing = false;
  let playing = false;
  let timer;
  const frameDuration = 5000;

  const allowsAnimation = () => !motion.matches && typeof stage.animate === "function";
  const plainClick = (event) => event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;

  function updateCaption(photo) {
    title.textContent = photo.title;
    category.textContent = photo.label;
    count.textContent = order(activeIndex) + " / " + order(group.length - 1);
    status.textContent = photo.title + ", fotografia " + (activeIndex + 1) + " din " + group.length;
  }

  function makePoster(photo, previewUrl, image = new Image()) {
    image.className = "viewer-image";
    image.alt = photo.image.alt;
    image.draggable = false;
    if (image.src !== previewUrl) image.src = previewUrl;
    image.style.setProperty("--photo-ratio", photo.ratio);

    if (image.src !== photo.url) {
      const full = new Image();
      full.src = photo.url;
      full.decode().then(() => {
        if (viewer.open && image === currentImage) image.src = photo.url;
      }).catch(() => {
        // Keep the loaded preview when the full-size image is unavailable.
      });
    }
    return image;
  }

  // Only start on request. Give each frame its full time after decoding.
  function scheduleSlide() {
    clearTimeout(timer);
    progressMotion?.cancel();
    const advancing = playing && viewer.open;
    timeline.hidden = !advancing || !allowsAnimation();
    if (!timeline.hidden) {
      progressMotion = timelineFill.animate([
        { transform: "scaleX(0)" },
        { transform: "scaleX(1)" }
      ], { duration: frameDuration, fill: "forwards" });
    }
    if (advancing) timer = setTimeout(() => stepViewer(1, true), frameDuration);
  }

  function playback(enabled) {
    if (playing && !enabled) {
      request++;
      requestedIndex = activeIndex;
      notice.hidden = true;
    }
    playing = enabled && group.length > 1;
    const label = playing ? "Pune prezentarea pe pauză" : "Pornește prezentarea";
    play.title = label;
    play.setAttribute("aria-label", label);
    play.classList.toggle("playing", playing);
    scheduleSlide();
  }

  function frameTransform(destination, source) {
    const scale = Math.min(source.width / destination.width, source.height / destination.height);
    const x = source.left + (source.width - destination.width) / 2 - destination.left;
    const y = source.top + (source.height - destination.height) / 2 - destination.top;
    return "translate(" + x + "px, " + y + "px) scale(" + scale + ")";
  }

  function openViewer(event, selection, index, thumbnail, autoplay = false) {
    if (!plainClick(event) || viewer.open || closing || !thumbnail || index < 0) return;
    event.preventDefault();
    opener = event.currentTarget;
    sourceScroll = { left: window.scrollX, top: window.scrollY, behavior: "instant" };
    group = selection;
    activeIndex = requestedIndex = index;
    const photo = group[index];
    // Use the visible frame when a cover crops the photograph.
    sourceImage = autoplay ? null : thumbnail.closest(".facade, [data-photo-frame]") || thumbnail;
    sourcePhoto = photo;
    const origin = sourceImage?.getBoundingClientRect();
    currentImage = makePoster(photo, thumbnail.currentSrc || photo.image.src);
    stage.replaceChildren(currentImage);
    controls.hidden = group.length < 2;
    play.hidden = controls.hidden;
    updateCaption(photo);
    viewer.showModal();
    playback(autoplay);
    document.documentElement.classList.add("viewer-open");

    if (autoplay || !allowsAnimation()) return;
    const destination = currentImage.getBoundingClientRect();
    if (!origin?.width || !origin.height || !destination.width || !destination.height) return;
    openingMotion = currentImage.animate([
      { opacity: .85, transform: frameTransform(destination, origin) },
      { opacity: 1, transform: "none" }
    ], { duration: 360, easing: ease });
  }

  // The thumbnail and the enlarged frame move when a phone rotates.
  window.addEventListener("resize", () => {
    openingMotion?.cancel();
    returnMotion?.cancel();
  });
  motion.addEventListener("change", () => {
    if (motion.matches) {
      openingMotion?.cancel();
      returnMotion?.cancel();
      slideMotion?.cancel();
      shell.getAnimations?.().forEach(animation => animation.cancel());
      progressMotion?.cancel();
      timeline.hidden = true;
    }
  });

  async function stepViewer(direction, automatic = false) {
    if (closing || !viewer.open || group.length < 2) return;
    if (!automatic) playback(false);
    requestedIndex = (requestedIndex + direction + group.length) % group.length;
    const target = requestedIndex;
    const id = ++request;
    notice.hidden = true;
    if (target === activeIndex) return;

    const photo = group[target];
    const requestIsCurrent = () => !closing && viewer.open && request === id && (!automatic || playing);
    const loading = setTimeout(() => {
      if (!requestIsCurrent()) return;
      notice.textContent = "Se încarcă fotografia…";
      notice.hidden = false;
    }, 250);
    const preview = new Image();
    preview.src = photo.image.currentSrc || photo.image.src;
    let ready = await preview.decode().then(() => true, () => false);
    if (!ready && requestIsCurrent() && preview.src !== photo.url) {
      preview.src = photo.url;
      ready = await preview.decode().then(() => true, () => false);
    }
    clearTimeout(loading);
    if (!requestIsCurrent()) return;
    if (!ready) {
      playback(false);
      requestedIndex = activeIndex;
      notice.textContent = "Fotografia nu s-a încărcat. Încearcă din nou sau mergi în cealaltă direcție.";
      notice.hidden = false;
      return;
    }
    notice.hidden = true;

    // Let the stage fade as one layer, swapping pictures at the midpoint.
    // Keep the stage partially visible throughout the swap.
    if (allowsAnimation()) {
      openingMotion?.cancel();
      slideMotion?.cancel();
      const exit = stage.animate([{ opacity: 1 }, { opacity: .68 }], { duration: 90, fill: "forwards" });
      slideMotion = exit;
      await exit.finished.catch(() => {});
      if (!requestIsCurrent()) {
        exit.cancel();
        return;
      }
    }

    activeIndex = target;
    currentImage = makePoster(photo, preview.src, preview);
    stage.replaceChildren(currentImage);
    slideMotion?.cancel();
    if (allowsAnimation()) {
      slideMotion = stage.animate([
        { opacity: .68, transform: "translateX(" + (direction * 1.15) + "%)" },
        { opacity: 1, transform: "none" }
      ], { duration: 220, easing: ease });
    }
    updateCaption(photo);
    scheduleSlide();
  }

  async function closeViewer() {
    if (!viewer.open || closing) return;
    closing = true;
    playback(false);
    request++;
    notice.hidden = true;
    if (!allowsAnimation()) {
      viewer.close();
      return;
    }
    viewer.classList.add("is-closing");
    const currentBounds = currentImage.getBoundingClientRect();
    openingMotion?.cancel();
    slideMotion?.cancel();
    const rest = currentImage.getBoundingClientRect();
    const source = sourcePhoto === group[activeIndex] && sourceImage?.getBoundingClientRect();
    const canReturn = source && source.width && source.height && rest.width && rest.height &&
      source.top >= 0 && source.left >= 0 && source.bottom <= viewer.clientHeight && source.right <= viewer.clientWidth;
    const duration = canReturn ? 270 : 170;
    const fade = shell.animate([
      { opacity: 1 },
      { opacity: canReturn ? .75 : 0, offset: .72 },
      { opacity: 0 }
    ], { duration, fill: "forwards" });
    if (canReturn) {
      returnMotion = currentImage.animate([
        { transform: frameTransform(rest, currentBounds) },
        { transform: frameTransform(rest, source) }
      ], { duration, easing: ease, fill: "forwards" });
    }
    await fade.finished.catch(() => {});
    viewer.close();
  }

  for (const photo of photos) {
    photo.card.setAttribute("aria-haspopup", "dialog");
    photo.card.addEventListener("click", (event) => {
      openViewer(event, visible, visible.indexOf(photo), photo.image);
    });
  }

  for (const link of document.querySelectorAll("a[data-view-photo]")) {
    const index = photos.findIndex((photo) => photo.url === link.href);
    const image = link.querySelector("img");
    if (index < 0 || !image) continue;
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => openViewer(event, photos, index, image));
  }

  if (presentation && photos.length > 1) {
    presentation.hidden = false;
    presentation.setAttribute("aria-haspopup", "dialog");
    presentation.addEventListener("click", event => openViewer(event, photos, 0, photos[0].image, true));
  }
  play.addEventListener("click", () => playback(!playing));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) playback(false);
  });

  viewer.addEventListener("close", () => {
    playback(false);
    openingMotion = null;
    returnMotion?.cancel();
    returnMotion = null;
    slideMotion?.cancel();
    slideMotion = null;
    shell.getAnimations?.().forEach((animation) => animation.cancel());
    viewer.classList.remove("is-closing");
    document.documentElement.classList.remove("viewer-open");
    stage.replaceChildren();
    currentImage = null;
    sourceImage = null;
    sourcePhoto = null;
    closing = false;
    opener?.focus({ preventScroll: true });
    window.scrollTo(sourceScroll);
  });
  viewer.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeViewer();
  });
  closeButton.addEventListener("click", closeViewer);
  previous.addEventListener("click", () => stepViewer(-1));
  next.addEventListener("click", () => stepViewer(1));
  stage.addEventListener("click", (event) => {
    if (event.target === stage) closeViewer();
  });

  let touch;
  stage.addEventListener("touchstart", (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchcancel", () => { touch = null; }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (!touch || event.touches.length || event.changedTouches.length !== 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.5) stepViewer(dx > 0 ? -1 : 1);
  }, { passive: true });

  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      stepViewer(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (event.key !== "Tab") return;
    const first = controls.hidden ? closeButton : play;
    const last = controls.hidden ? closeButton : next;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
