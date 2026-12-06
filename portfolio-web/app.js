(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const dicts = window.PORTFOLIO_I18N;
  let lang = localStorage.getItem("portfolio_lang");
  lang = lang === "en" ? "en" : "vi";
  let projects = {};
  let activeProject = "";
  let activeDemo = "dialogue";

  const fallback = {
    "DB-DEMO-01": {
      code: "DB-DEMO-01",
      title: {
        vi: "Bản địa hóa 50 chương Webtoon Hàn–Việt (Demo)",
        en: "Korean–Vietnamese Webtoon Localization — 50 Chapters (Demo)",
      },
      client: "Demo Project 01",
      category: { vi: "Bản địa hóa Truyện tranh", en: "Webtoon Localization" },
      progress: 72,
      completedUnits: 36,
      totalUnits: 50,
      unitLabel: { vi: "chương", en: "chapters" },
      status: "in_progress",
      currentStage: 3,
      deadline: "2026-12-10",
      updatedAt: "2026-12-06 01:30",
      logs: [
        {
          time: "2026-12-04 21:15",
          vi: "Hoàn tất bộ Glossary 84 thuật ngữ & hệ thống xưng hô nhân vật.",
          en: "Completed 84-term glossary and character pronoun matrix.",
        },
        {
          time: "2026-12-05 22:40",
          vi: "Điều phối AI xử lý lô chương 01–40, xuất bảng đối chiếu 2 cột.",
          en: "AI batch orchestration completed for Chapters 01–40.",
        },
        {
          time: "2026-12-06 01:30",
          vi: "Đã hiệu đính 36/50 chương. Đang rà soát lô cuối.",
          en: "Human QA completed for 36/50 chapters; final batch in review.",
        },
      ],
    },
    "DB-DEMO-02": {
      code: "DB-DEMO-02",
      title: {
        vi: "Chuẩn hóa 300 SKU sản phẩm (Demo)",
        en: "300 Product SKUs Standardization (Demo)",
      },
      client: "Demo Project 02",
      category: { vi: "Chuẩn hóa Dữ liệu TMĐT", en: "E-Commerce Data Ops" },
      progress: 100,
      completedUnits: 300,
      totalUnits: 300,
      unitLabel: { vi: "SKU", en: "SKUs" },
      status: "completed",
      currentStage: 4,
      deadline: "2026-12-05",
      updatedAt: "2026-12-05 23:10",
      logs: [
        {
          time: "2026-12-04 21:00",
          vi: "Kiểm tra CSV, khóa mã SKU và cột giá.",
          en: "Audited CSV schema and locked SKU and pricing columns.",
        },
        {
          time: "2026-12-05 22:00",
          vi: "Hoàn tất tiêu đề & mô tả chuẩn SEO cho 300 sản phẩm.",
          en: "Finished SEO titles and descriptions for 300 products.",
        },
        {
          time: "2026-12-05 23:10",
          vi: "Bàn giao bảng đối chiếu & CSV sẵn sàng import.",
          en: "Delivered review sheet and import-ready CSV.",
        },
      ],
    },
  };

  function renderDemo(type = activeDemo) {
    activeDemo = type;
    const demo = $("#demo");
    const copy = dicts[lang].demo[type];
    demo.innerHTML = copy;
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    $$("[data-i]").forEach((element) => {
      const value = dicts[lang][element.dataset.i];
      if (value) element.textContent = value;
    });
    renderDemo(activeDemo);
    if (activeProject) showProject(activeProject);
    estimate();
  }

  $$(".tab").forEach((button) =>
    button.addEventListener("click", () => {
      $$(".tab").forEach((tab) =>
        tab.classList.toggle("active", tab === button),
      );
      renderDemo(button.dataset.tab);
    }),
  );

  $("#lang").addEventListener("click", () => {
    lang = lang === "vi" ? "en" : "vi";
    localStorage.setItem("portfolio_lang", lang);
    applyLanguage();
  });
  applyLanguage();

  $("#menu").onclick = () => $("#navlinks").classList.toggle("open");
  const img = $(".avatar-img");
  const showMonogram = () => {
    img.style.display = "none";
    $(".monogram").style.display = "grid";
  };
  img.onerror = showMonogram;
  if (img.complete && img.naturalWidth === 0) showMonogram();

  function showProject(code) {
    const project = projects[code];
    if (!project) {
      activeProject = "";
      $("#trackerResult").innerHTML =
        `<div class="card">${dicts[lang].notFound}</div>`;
      return;
    }
    activeProject = code;
    const steps =
      lang === "vi"
        ? [
            "01 Tiếp nhận & Thuật ngữ",
            "02 Điều phối AI",
            "03 Hiệu đính 100%",
            "04 Bàn giao 2 cột",
          ]
        : [
            "01 Brief & Glossary",
            "02 AI Batch",
            "03 100% Human QA",
            "04 2-Col Delivery",
          ];
    $("#trackerResult").innerHTML =
      `<article class="card project"><div class="project-top"><div><span>${project.code} · ${project.category[lang]}</span><h3>${project.title[lang]}</h3><p>${project.client} · ${project.status === "completed" ? dicts[lang].completed : dicts[lang].inProgress}</p></div><b>${project.progress}%</b></div><div class="progress"><i style="width:${project.progress}%"></i></div><p>${project.completedUnits} / ${project.totalUnits} ${project.unitLabel[lang]} · ${dicts[lang].deadline} ${project.deadline} · ${dicts[lang].updated} ${project.updatedAt}</p><div class="steps">${steps.map((step, index) => `<span class="${index + 1 < project.currentStage ? "done" : index + 1 === project.currentStage ? "active" : ""}">${step}</span>`).join("")}</div><ul class="logs">${project.logs.map((entry) => `<li><b>${entry.time}</b> — ${entry[lang]}</li>`).join("")}</ul><small>${dicts[lang].trackerNote}</small></article>`;
  }

  async function loadProjects() {
    try {
      const response = await fetch("./data/projects.json");
      if (!response.ok) throw new Error("Project data unavailable");
      projects = await response.json();
    } catch {
      projects = fallback;
    }
    const params = new URLSearchParams(location.search);
    const code = (params.get("track") || "DB-DEMO-01").toUpperCase();
    $("#projectCode").value = code;
    showProject(code);
  }

  $("#lookup").onclick = () =>
    showProject($("#projectCode").value.trim().toUpperCase());
  $$(".chips button").forEach((button) =>
    button.addEventListener("click", () => {
      $("#projectCode").value = button.dataset.code;
      showProject(button.dataset.code);
    }),
  );
  $("#copyTrack").onclick = async () => {
    const code = $("#projectCode").value.trim() || "DB-DEMO-01";
    try {
      await navigator.clipboard.writeText(
        `${location.href.split("?")[0]}?track=${encodeURIComponent(code)}`,
      );
      toast("Tracking link copied");
    } catch {
      toast(`?track=${code}`);
    }
  };
  loadProjects();

  function estimate() {
    const volume = +$("#volume").value;
    $("#volout").textContent = volume;
    const days = Math.max(1, Math.ceil(volume / 20));
    const fast = $("#speed").selectedIndex === 1;
    $("#timeline").textContent = dicts[lang].days(
      fast ? Math.max(1, Math.ceil(days * 0.65)) : days,
      fast ? days : days + 2,
    );
    const currency = lang === "vi" ? "vi-VN" : "en-US";
    $("#price").textContent = dicts[lang].price(
      (volume * 10000).toLocaleString(currency),
      (volume * 30000).toLocaleString(currency),
    );
  }
  $("#volume").oninput = estimate;
  $("#speed").onchange = estimate;
  $("#useEstimate").onclick = () => {
    $("#briefService").value = $("#service").value;
    $("#briefNotes").value =
      `${dicts[lang].volumeLabel}: ${$("#volume").value}\n${dicts[lang].timelineLabel}: ${$("#timeline").textContent}\n${$("#price").textContent}\n`;
    location.hash = "contact";
  };
  $("#brief").onsubmit = (event) => {
    event.preventDefault();
    const body = [...new FormData(event.target)]
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
    location.href = `mailto:duybaodt26112008@gmail.com?subject=${encodeURIComponent("Project inquiry / Free sample")}&body=${encodeURIComponent(body)}`;
  };
  $("#copyBrief").onclick = async () => {
    const body = [...new FormData($("#brief"))]
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(body);
      toast("Brief copied");
    } catch {
      toast("Select and copy your brief");
    }
  };
  $("#copyEmail").onclick = () =>
    navigator.clipboard
      ?.writeText("duybaodt26112008@gmail.com")
      .then(() => toast("Email copied"));
  function toast(message) {
    $("#toast").textContent = message;
    setTimeout(() => ($("#toast").textContent = ""), 2500);
  }
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("shown");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.1 },
  );
  $$(".card,.section-head").forEach((element) => {
    element.classList.add("reveal");
    observer.observe(element);
  });
})();
