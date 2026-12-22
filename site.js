(() => {
  const about = document.querySelector("#about");
  const trigger = document.querySelector(".about-link");
  if (typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
    const modal = document.createElement("dialog");
    modal.id = "about-dialog";
    modal.className = "bio-modal";
    modal.setAttribute("aria-labelledby", "about-title");
    modal.append(about.firstElementChild);
    about.replaceWith(modal);
    trigger.setAttribute("aria-controls", modal.id);
    trigger.addEventListener("click", event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      modal.showModal();
    });
    modal.querySelector(".dismiss").addEventListener("click", event => {
      event.preventDefault();
      modal.close();
    });
    modal.addEventListener("click", event => {
      if (event.target === modal) modal.close();
    });
    if (location.hash === "#about") {
      modal.showModal();
      modal.addEventListener("close", () => {
        if (location.hash === "#about") history.replaceState(null, "", location.href.split("#")[0]);
      }, { once: true });
    }
  }

  const controls = document.querySelector(".pair-switch");
  if (!controls) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const panels = [...document.querySelectorAll(".panel")].map(panel => {
    const scene = panel.querySelector(".scene");
    const title = panel.querySelector(".scene-title");
    const slides = JSON.parse(panel.dataset.covers);
    if (matchMedia("(pointer: fine) and (hover: hover)").matches) {
      const arrow = panel.querySelector(".enter");
      let frame, x, y;
      function drift() {
        frame = 0;
        if (motion.matches) return;
        const bounds = panel.getBoundingClientRect();
        const offsetX = (x - bounds.left) / bounds.width - .5;
        const offsetY = (y - bounds.top) / bounds.height - .5;
        scene.style.setProperty("--drift-x", -offsetX * 2.8 + "%");
        scene.style.setProperty("--drift-y", -offsetY * 2.8 + "%");
        arrow.style.setProperty("--pull-x", offsetX * 20 + "px");
        arrow.style.setProperty("--pull-y", offsetY * 16 + "px");
      }
      panel.addEventListener("pointermove", event => {
        if (motion.matches) return;
        x = event.clientX;
        y = event.clientY;
        if (!frame) frame = requestAnimationFrame(drift);
      });
    }
    return { scene, title, slides };
  });

  const count = panels[0].slides.length;
  controls.style.setProperty("--progress", 1 / count);
  const status = controls.querySelector("[aria-live]");
  const counter = controls.querySelector(".pair-number");
  function showNumber(value, direction) {
    const previous = counter.textContent.slice(-2);
    const label = String(value).padStart(2, "0");
    if (motion.matches || !counter.animate) {
      counter.textContent = label;
      return;
    }
    const old = document.createElement("span");
    const next = document.createElement("span");
    old.textContent = previous;
    old.setAttribute("aria-hidden", "true");
    next.textContent = label;
    counter.replaceChildren(old, next);
    const timing = { duration: 260, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" };
    old.animate([{ transform: "none" }, { transform: "translateY(" + -direction * 100 + "%)" }], timing);
    next.animate([{ transform: "translateY(" + direction * 100 + "%)" }, { transform: "none" }], timing)
      .onfinish = () => old.remove();
  }
  const error = document.querySelector(".cover-error");
  let index = 0;
  let target = 0;
  let request = 0;
  async function change(step) {
    error.hidden = true;
    const ticket = ++request;
    target = (target + count + step) % count;
    if (target === index) return;
    const pair = panels.map(({ slides }) => {
      const img = new Image();
      img.src = slides[target].src;
      img.alt = "";
      img.draggable = false;
      return img;
    });
    try {
      await Promise.all(pair.map(img => img.decode()));
    } catch {
      if (request === ticket) {
        target = index;
        error.hidden = false;
      }
      return;
    }
    if (request !== ticket) return;
    index = target;
    panels.forEach(({ scene, title, slides }, i) => {
      const incoming = pair[i];
      const old = scene.lastElementChild;
      scene.replaceChildren(old, incoming);
      title.textContent = slides[index].title;
      if (motion.matches || !incoming.animate) {
        old.remove();
        return;
      }
      const reveal = incoming.animate([
        { opacity: 0, scale: 1.06, translate: step * 2 + "%" },
        { opacity: 1, scale: 1 }
      ], { duration: 720, easing: "cubic-bezier(.22,1,.36,1)" });
      reveal.onfinish = () => old.remove();
      title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    });
    showNumber(index + 1, step);
    controls.style.setProperty("--progress", (index + 1) / count);
    status.textContent = "Perechea " + (index + 1) + " din " + count + ". " + panels.map(p => p.title.textContent).join(". ");
  }
  controls.querySelector(".prev").addEventListener("click", () => change(-1));
  controls.querySelector(".next").addEventListener("click", () => change(1));
  const diptych = document.querySelector("#portfolios");
  let start;
  diptych.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  diptych.addEventListener("touchcancel", () => { start = null; });
  diptych.addEventListener("touchend", event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) change(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener("keydown", event => {
    if (document.querySelector("dialog[open]") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") change(1);
    if (event.key === "ArrowLeft") change(-1);
  });
  controls.hidden = false;
})();
