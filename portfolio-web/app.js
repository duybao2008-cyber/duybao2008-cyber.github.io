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

  let fbDb = null;
  let fbMod = null;
  const initFirebaseIfReady = async () => {
    if (fbDb) return { db: fbDb, mod: fbMod };
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) return null;
    try {
      const appMod = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js");
      const fsMod = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js");
      const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(window.FIREBASE_CONFIG);
      fbDb = fsMod.getFirestore(app);
      fbMod = fsMod;
      return { db: fbDb, mod: fbMod };
    } catch {
      return null;
    }
  };

  async function lookupProject(code) {
    const upper = code.trim().toUpperCase();
    if (!upper) return;
    if (projects[upper]) {
      showProject(upper);
      return;
    }
    const fb = await initFirebaseIfReady();
    if (fb) {
      try {
        const snap = await fb.mod.getDoc(fb.mod.doc(fb.db, "projects", upper));
        if (snap.exists()) {
          projects[upper] = snap.data();
          showProject(upper);
          return;
        }
      } catch {}
    }
    showProject(upper);
  }

  $("#lookup").onclick = () => lookupProject($("#projectCode").value);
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
  const selectedServices = new Set();
  const syncSelectedServices = () => {
    const names = [...selectedServices].map(
      (key) => dicts[lang][key] || key,
    );
    $("#briefService").value = names.join(", ");
  };
  $$(".svc-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.svc;
      if (selectedServices.has(key)) {
        selectedServices.delete(key);
        chip.classList.remove("selected");
      } else {
        selectedServices.add(key);
        chip.classList.add("selected");
      }
      syncSelectedServices();
    });
  });

  const buildBriefText = () => {
    syncSelectedServices();
    const fd = new FormData($("#brief"));
    const name = (fd.get("name") || "").trim() || "(Chưa nhập tên)";
    const sender = (fd.get("sender") || "").trim() || "(Chưa nhập liên hệ)";
    const services =
      (fd.get("service") || "").trim() ||
      (lang === "vi" ? "Chưa chọn cụ thể (cần tư vấn)" : "General inquiry");
    const notes = (fd.get("notes") || "").trim() || "-";
    const deadline = (fd.get("deadline") || "").trim() || "-";
    return lang === "vi"
      ? `Chào Nguyễn Duy Bảo,\n\nHọ tên: ${name}\nLiên hệ (Email/Zalo): ${sender}\nDịch vụ quan tâm: ${services}\nHạn bàn giao mong muốn: ${deadline}\nGhi chú thêm:\n${notes}`
      : `Hi Nguyen Duy Bao,\n\nName: ${name}\nContact (Email/Zalo): ${sender}\nSelected services: ${services}\nTarget deadline: ${deadline}\nNotes:\n${notes}`;
  };

  $("#useEstimate").onclick = () => {
    const selOpt = $("#service").selectedOptions[0];
    const svcKey = selOpt?.dataset?.i;
    if (svcKey) {
      selectedServices.add(svcKey);
      const chip = $(`.svc-chip[data-svc="${svcKey}"]`);
      if (chip) chip.classList.add("selected");
      syncSelectedServices();
    }
    $("#briefNotes").value =
      `${dicts[lang].volumeLabel}: ${$("#volume").value}\n${dicts[lang].timelineLabel}: ${$("#timeline").textContent}\n${$("#price").textContent}\n`;
    location.hash = "contact";
  };

  $("#brief").onsubmit = async (event) => {
    event.preventDefault();
    syncSelectedServices();
    const status = $("#sendStatus");
    const btn = $("#sendDirect");
    const defaultBtnText =
      btn.dataset.defaultLabel || btn.textContent.trim();
    btn.dataset.defaultLabel = defaultBtnText;
    status.className = "send-status sending";
    status.textContent =
      lang === "vi"
        ? "⏳ Đang gửi yêu cầu trực tiếp tới Nguyễn Duy Bảo..."
        : "⏳ Sending your message directly to Nguyen Duy Bao...";
    btn.disabled = true;
    btn.textContent = lang === "vi" ? "Đang gửi..." : "Sending...";
    try {
      const fd = new FormData($("#brief"));
      const nameVal = String(fd.get("name") || "").trim().slice(0, 120);
      const contactVal = String(fd.get("sender") || "").trim().slice(0, 160);
      const servicesVal = String(fd.get("service") || "Tư vấn chung").trim().slice(0, 400);
      const deadlineVal = String(fd.get("deadline") || "Linh hoạt").trim().slice(0, 120);
      const notesVal = String(fd.get("notes") || "").trim().slice(0, 2000);

      const withTimeout = (promise, ms) =>
        Promise.race([
          promise,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("timeout")), ms),
          ),
        ]);

      let savedToFirestore = false;
      const fb = await initFirebaseIfReady();
      if (fb && nameVal && contactVal) {
        try {
          await withTimeout(
            fb.mod.addDoc(fb.mod.collection(fb.db, "inquiries"), {
              name: nameVal,
              contact: contactVal,
              services: servicesVal,
              deadline: deadlineVal,
              notes: notesVal,
              status: "new",
              createdAt: fb.mod.serverTimestamp(),
            }),
            6000,
          );
          savedToFirestore = true;
        } catch {}
      }

      const payload = {
        name: nameVal,
        contact: contactVal,
        services: servicesVal,
        deadline: deadlineVal,
        notes: notesVal,
        _subject: `Yêu cầu dự án mới từ ${nameVal || "Khách hàng"} (Portfolio)`,
        _template: "table",
      };

      const sendEmailNotification = async (timeoutMs = 25000) => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
          const res = await fetch(
            "https://formsubmit.co/ajax/duybaodt26112008@gmail.com",
            {
              method: "POST",
              keepalive: true,
              signal: ctrl.signal,
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(payload),
            },
          );
          return res.ok;
        } catch {
          return false;
        } finally {
          clearTimeout(timer);
        }
      };

      let emailSent = false;
      if (savedToFirestore) {
        // Fire email notification in background with generous timeout so FormSubmit completes
        sendEmailNotification(25000);
      } else {
        emailSent = await sendEmailNotification(12000);
      }

      if (!savedToFirestore && !emailSent) throw new Error("Send failed");

      const sentTime = new Date().toLocaleTimeString(
        lang === "vi" ? "vi-VN" : "en-US",
        { hour: "2-digit", minute: "2-digit" },
      );
      status.className = "send-status ok-box";
      status.textContent =
        lang === "vi"
          ? `✓ Đã gửi yêu cầu thành công lúc ${sentTime}! Tin nhắn của ${nameVal || "bạn"} đã được chuyển trực tiếp tới Nguyễn Duy Bảo. Mình sẽ phản hồi qua ${contactVal || "thông tin bạn để lại"} trong thời gian sớm nhất.`
          : `✓ Request sent successfully at ${sentTime}! Your message (${nameVal || "Client"}) has been delivered directly to Nguyen Duy Bao. I will reply via ${contactVal || "your contact"} shortly.`;
      toast(lang === "vi" ? "✓ Đã gửi yêu cầu thành công!" : "✓ Message sent!");
      btn.textContent =
        lang === "vi" ? "✓ Đã gửi thành công!" : "✓ Sent!";
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.textContent = dicts[lang]?.sendDirect || defaultBtnText;
      }, 3500);
      event.target.reset();
      selectedServices.clear();
      $$(".svc-chip").forEach((c) => c.classList.remove("selected"));
      syncSelectedServices();
    } catch {
      status.className = "send-status err-box";
      status.textContent =
        lang === "vi"
          ? "✕ Gửi chưa thành công do kết nối mạng. Bạn vui lòng bấm thử lại hoặc nhắn trực tiếp qua Gmail / Zalo ở cột bên trái nhé!"
          : "✕ Could not send due to a network issue. Please retry or reach out directly via Gmail / Zalo on the left!";
      btn.textContent = dicts[lang]?.sendDirect || defaultBtnText;
    } finally {
      btn.disabled = false;
    }
  };

  if ($("#sendZalo")) {
    $("#sendZalo").onclick = async () => {
      const body = buildBriefText();
      try {
        await navigator.clipboard.writeText(body);
        toast(
          lang === "vi"
            ? "Đã chép sẵn nội dung! Chỉ cần Dán (Ctrl+V) vào Zalo."
            : "Brief copied! Paste it into Zalo chat.",
        );
      } catch {
        toast("Mở Zalo: 0849858323");
      }
      window.open("https://zalo.me/0849858323", "_blank", "noopener");
    };
  }

  if ($("#copyBrief")) {
    $("#copyBrief").onclick = async () => {
      const body = buildBriefText();
      try {
        await navigator.clipboard.writeText(body);
        toast(lang === "vi" ? "Đã sao chép nội dung yêu cầu!" : "Brief copied!");
      } catch {
        toast("Select and copy your brief");
      }
    };
  }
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
