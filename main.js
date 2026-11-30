(function () {
  const totalSlides = SLIDES_DATA.length;
  let currentIndex = 0;
  let touchStartX = 0;

  const slideCard = document.getElementById("slideCard");
  const slideCounter = document.getElementById("slideCounter");
  const progressFill = document.getElementById("progressFill");
  const progressTrack = document.querySelector(".progress-track");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const restartBtn = document.getElementById("restartBtn");
  const toggleIndexBtn = document.getElementById("toggleIndexBtn");
  const closeIndexBtn = document.getElementById("closeIndexBtn");
  const focusModeBtn = document.getElementById("focusModeBtn");
  const slideIndexDrawer = document.getElementById("slideIndexDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const slideIndexList = document.getElementById("slideIndexList");
  const stageWrapper = document.getElementById("stageWrapper");

  function renderScheduleTable(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return "";
    const bodyRows = rows
      .map(
        (row) => `
        <tr>
          <td><strong>${row.period}</strong></td>
          <td>${row.task}</td>
        </tr>`
      )
      .join("");

    return `
      <div class="schedule-table-wrap">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>الفترة</th>
              <th>مهام العناية</th>
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>`;
  }

  function renderPoints(points) {
    if (!Array.isArray(points) || points.length === 0) return "";
    const cards = points
      .map(
        (item) => `
        <div class="point-box">
          <h3>${item.heading}</h3>
          <p>${item.text}</p>
        </div>`
      )
      .join("");

    return `<div class="points-grid">${cards}</div>`;
  }

  function renderSlide(index) {
    currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
    const slide = SLIDES_DATA[currentIndex];

    slideCard.style.animation = "none";
    void slideCard.offsetWidth;
    slideCard.style.animation = "";

    const startBtnHtml = slide.isCover
      ? `<div class="hero-cta-row"><button type="button" id="startPresentationBtn" class="btn btn-primary">بدء العرض ←</button></div>`
      : "";

    slideCard.innerHTML = `
      <div class="slide-top-grid">
        <div>
          <div class="slide-meta">
            <span class="slide-tag">${slide.tag}</span>
            <span class="slide-number-badge">الشريحة ${slide.id} / ${totalSlides}</span>
          </div>
          <h2 class="slide-heading">${slide.title}</h2>
          <p class="slide-lead">${slide.lead}</p>
          ${startBtnHtml}
        </div>
        <div class="slide-media-box">
          <img
            src="${slide.image}"
            alt="${slide.imageAlt}"
            class="slide-photo"
            loading="lazy"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
          />
        </div>
      </div>
      ${renderPoints(slide.points)}
      ${renderScheduleTable(slide.schedule)}
    `;

    const startBtn = document.getElementById("startPresentationBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => renderSlide(1));
    }

    const slideNum = currentIndex + 1;
    slideCounter.textContent = `شريحة ${slideNum} من ${totalSlides}`;
    const percent = (slideNum / totalSlides) * 100;
    progressFill.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(slideNum));

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalSlides - 1;

    updateIndexActiveState();
  }

  function openDrawer() {
    slideIndexDrawer.classList.remove("hidden");
    drawerBackdrop.classList.remove("hidden");
    toggleIndexBtn.setAttribute("aria-expanded", "true");
  }

  function closeDrawer() {
    slideIndexDrawer.classList.add("hidden");
    drawerBackdrop.classList.add("hidden");
    toggleIndexBtn.setAttribute("aria-expanded", "false");
  }

  function buildIndexList() {
    slideIndexList.innerHTML = "";
    SLIDES_DATA.forEach((slide, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "index-item-btn";
      btn.textContent = `${slide.id}. ${slide.title}`;
      btn.addEventListener("click", () => {
        renderSlide(idx);
        closeDrawer();
      });
      li.appendChild(btn);
      slideIndexList.appendChild(li);
    });
    updateIndexActiveState();
  }

  function updateIndexActiveState() {
    const buttons = slideIndexList.querySelectorAll(".index-item-btn");
    buttons.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === currentIndex);
    });
  }

  prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));
  restartBtn.addEventListener("click", () => renderSlide(0));

  toggleIndexBtn.addEventListener("click", () => {
    const isOpen = !slideIndexDrawer.classList.contains("hidden");
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  closeIndexBtn.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", closeDrawer);

  focusModeBtn.addEventListener("click", () => {
    const enabled = document.body.classList.toggle("focus-mode");
    focusModeBtn.setAttribute("aria-pressed", String(enabled));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      if (currentIndex < totalSlides - 1) renderSlide(currentIndex + 1);
    } else if (e.key === "ArrowRight") {
      if (currentIndex > 0) renderSlide(currentIndex - 1);
    } else if (e.key === "Escape") {
      closeDrawer();
    }
  });

  stageWrapper.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  stageWrapper.addEventListener(
    "touchend",
    (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && currentIndex < totalSlides - 1) {
          renderSlide(currentIndex + 1);
        } else if (diff < 0 && currentIndex > 0) {
          renderSlide(currentIndex - 1);
        }
      }
    },
    { passive: true }
  );

  buildIndexList();
  renderSlide(0);
})();