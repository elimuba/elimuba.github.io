document.addEventListener("DOMContentLoaded", () => {
    const slideshowAssets = [
      [
        "traumablog_1.webp",
        "traumablog_2.webp",
        "traumablog_3.webp",
        "traumablog_4.webp",
        "traumablog_5.webp",
      ],
      [
        "CAJASYMUDANZAS_1.webp",
        "CAJASYMUDANZAS_2.webp",
        "CAJASYMUDANZAS_3.webp",
      ],
      [
        "tote_1.webp",
        "tote_2.webp",
        "tote_3.webp",
        "tote_4.webp",
        "tote_5.webp",
        "tote_6.webp",
      ],
      ["prints_1.mp4", "prints_2.mp4"],
      ["DITIFEST_1.webp", "DITIFEST_2.webp"],
      ["KEMIA_1.webp", "KEMIA_2.webp"],
      ["EXTASE_1.webp", "EXTASE_2.webp"],
      ["JUGAVALENCIA_1.webp", "JUGAVALENCIA_2.webp"],
      ["garbados_1.webp", "garbados_2.webp"],
    ];

    document.querySelectorAll("gallery-slideshow").forEach((gallery, galleryIndex) => {
      const root = gallery.shadowRoot;
      const track = root && root.querySelector(".slide-list");
      if (!root || !track) return;

      const items = Array.from(gallery.children).filter(
        (child) => child.tagName === "MEDIA-ITEM"
      );
      items.forEach((item, index) => {
        const asset = slideshowAssets[galleryIndex]?.[index];
        if (!asset) return;
        const source = `Elimuba_files/${asset}`;
        const isVideo = asset.toLowerCase().endsWith(".mp4");
        if (asset.startsWith("CAJASYMUDANZAS_")) {
          item.setAttribute("data-carousel-tone", "print");
        }
        const mediaSelector = isVideo
          ? 'video[slot="custom-media"]'
          : 'img[slot="custom-media"]';
        let media = item.querySelector(mediaSelector);
        if (!media) {
          media = document.createElement(isVideo ? "video" : "img");
          media.slot = "custom-media";
          item.querySelector('[slot="custom-media"]')?.remove();
          item.append(media);
        }
        item.shadowRoot
          ?.querySelector('slot[name="custom-media"]')
          ?.classList.remove("sf-hidden");
        media.src = source;
        if (isVideo) {
          media.autoplay = true;
          media.loop = true;
          media.muted = true;
          media.playsInline = true;
          media.load();
        } else {
          media.alt = `Project slide ${index + 1}`;
        }
      });

      const slides = new Map(
        Array.from(track.children).map((slide) => [
          slide.getAttribute("slot"),
          slide,
        ])
      );
      const orderedSlides = items
        .map((item) => slides.get(item.getAttribute("slot")))
        .filter(Boolean);
      if (orderedSlides.length < 2) return;

      orderedSlides.forEach((slide) => {
        slide.querySelector("slot")?.classList.remove("sf-hidden");
      });
      track.replaceChildren(...orderedSlides);

      gallery.setAttribute("role", "region");
      gallery.setAttribute("aria-roledescription", "carousel");
      gallery.setAttribute("aria-label", "Project slideshow");
      gallery.tabIndex = 0;

      const previous = document.createElement("button");
      previous.className = "fix-nav fix-prev";
      previous.type = "button";
      previous.textContent = "‹";
      previous.setAttribute("aria-label", "Previous slide");
      previous.textContent = String.fromCharCode(8592);

      const next = document.createElement("button");
      next.className = "fix-nav fix-next";
      next.type = "button";
      next.textContent = "›";
      next.setAttribute("aria-label", "Next slide");
      next.textContent = String.fromCharCode(8594);
      const counter = document.createElement("div");
      counter.className = "fix-counter";
      counter.setAttribute("aria-live", "polite");
      const actions = document.createElement("div");
      actions.className = "fix-actions";
      actions.append(previous, next);
      const controls = document.createElement("div");
      controls.className = "fix-controls";
      controls.append(counter, actions);
      root.append(controls);

      let activeIndex = 0;
      const transitionSeconds = Number.parseFloat(
        gallery.getAttribute("transition-speed")
      );
      const transitionMs = Number.isFinite(transitionSeconds)
        ? Math.max(0, transitionSeconds * 1000)
        : 500;
      track.style.setProperty("--fix-transition", `${transitionMs}ms`);

      const render = () => {
        const width = gallery.getBoundingClientRect().width;
        track.style.transform = `translateX(${-activeIndex * width}px)`;
        counter.textContent =
          `${String(activeIndex + 1).padStart(2, "0")} / ` +
          String(orderedSlides.length).padStart(2, "0");
        orderedSlides.forEach((slide, index) => {
          slide.classList.toggle("active-slide", index === activeIndex);
          slide.setAttribute("aria-hidden", String(index !== activeIndex));
          slide.setAttribute("role", "group");
          slide.setAttribute(
            "aria-label",
            `Slide ${index + 1} of ${orderedSlides.length}`
          );
        });
      };

      const show = (offset) => {
        activeIndex =
          (activeIndex + offset + orderedSlides.length) % orderedSlides.length;
        render();
      };

      previous.addEventListener("click", () => show(-1));
      next.addEventListener("click", () => show(1));
      let suppressClick = false;
      gallery.addEventListener("click", (event) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        const path = event.composedPath();
        if (
          path.some(
            (node) => node instanceof Element && node.matches("a, button")
          ) ||
          !path.some(
            (node) => node instanceof Element && node.tagName === "MEDIA-ITEM"
          )
        ) {
          return;
        }
        const bounds = gallery.getBoundingClientRect();
        show(event.clientX < bounds.left + bounds.width / 2 ? -1 : 1);
      });
      gallery.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          show(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          show(1);
        }
      });

      let pointerStart;
      gallery.addEventListener("pointerdown", (event) => {
        if (event.target.closest("button")) return;
        pointerStart = event.clientX;
      });
      gallery.addEventListener("pointerup", (event) => {
        if (pointerStart === undefined) return;
        const distance = event.clientX - pointerStart;
        pointerStart = undefined;
        if (Math.abs(distance) > 45) {
          show(distance < 0 ? 1 : -1);
          suppressClick = true;
          window.setTimeout(() => {
            suppressClick = false;
          }, 0);
        }
      });

      new ResizeObserver(render).observe(gallery);
      render();
    });
  });

document.addEventListener("DOMContentLoaded", () => {
    const clock = document.querySelector("digital-clock");
    if (!clock) return;

    const renderClock = () => {
      const now = new Date();
      const twentyFourHour = clock.hasAttribute("twentyfour-hour");
      const padHour = clock.hasAttribute("pad-hour");
      const hours = twentyFourHour
        ? now.getHours()
        : now.getHours() % 12 || 12;
      const hour = padHour ? String(hours).padStart(2, "0") : String(hours);
      const minute = String(now.getMinutes()).padStart(2, "0");
      const second = String(now.getSeconds()).padStart(2, "0");
      const value = `${hour}:${minute}:${second}`;
      const root = clock.shadowRoot;

      if (root) {
        root.querySelector('[part~="hour"]').textContent = hour;
        root.querySelector('[part~="minute"]').textContent = minute;
        root.querySelector('[part~="second"]').textContent = second;
      } else {
        clock.textContent = value;
      }

      clock.setAttribute("aria-label", value);
    };

    renderClock();
    window.setInterval(renderClock, 1000);
  });
