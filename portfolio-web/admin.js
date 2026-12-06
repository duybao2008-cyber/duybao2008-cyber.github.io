import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const ADMIN_EMAIL = (window.ADMIN_EMAIL || "duybaodt26112008@gmail.com").toLowerCase();

if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
  $("#setupWarning").classList.remove("hidden");
  $("#googleLoginBtn").disabled = true;
} else {
  const app = initializeApp(window.FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  let unsubInquiries = null;
  let unsubProjects = null;
  let audioCtx = null;
  let bellEnabled = localStorage.getItem("admin_bell_enabled") !== "false";
  const knownInquiryIds = new Set();
  let initialLoad = true;

  const bellToggleBtn = $("#bellToggleBtn");
  const testBellBtn = $("#testBellBtn");
  const adminToast = $("#adminToast");

  const updateBellUi = () => {
    if (!bellToggleBtn) return;
    bellToggleBtn.textContent = bellEnabled ? "🔔 Chuông: BẬT" : "🔕 Chuông: TẮT";
    bellToggleBtn.classList.toggle("bell-btn-on", bellEnabled);
  };
  updateBellUi();

  const ensureAudio = async () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") {
      try { await audioCtx.resume(); } catch {}
    }
    return audioCtx;
  };

  const playBellChime = async () => {
    try {
      const ctx = await ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const start = now + idx * 0.22;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.22, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.68);
      });
    } catch {}
  };

  const showAdminToast = (msg) => {
    if (!adminToast) return;
    adminToast.textContent = msg;
    adminToast.classList.add("show");
    clearTimeout(adminToast._timer);
    adminToast._timer = setTimeout(() => adminToast.classList.remove("show"), 6000);
  };

  if (bellToggleBtn) {
    bellToggleBtn.onclick = async () => {
      await ensureAudio();
      bellEnabled = !bellEnabled;
      localStorage.setItem("admin_bell_enabled", String(bellEnabled));
      updateBellUi();
      if (bellEnabled) {
        playBellChime();
        showAdminToast("🔔 Đã bật chuông thông báo khi có khách mới!");
        if (typeof Notification !== "undefined" && Notification.permission === "default") {
          Notification.requestPermission().catch(() => {});
        }
      } else {
        showAdminToast("🔕 Đã tạm tắt chuông thông báo.");
      }
    };
  }

  if (testBellBtn) {
    testBellBtn.onclick = async () => {
      await playBellChime();
      showAdminToast("🔔 Ting-tong! Chuông thông báo khách mới đang hoạt động.");
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        Notification.requestPermission().catch(() => {});
      }
    };
  }

  $("#googleLoginBtn").onclick = async () => {
    $("#authError").textContent = "";
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      $("#authError").textContent = "Đăng nhập không thành công: " + (err.message || err);
    }
  };

  $("#signOutBtn").onclick = () => signOut(auth);

  $$(".admin-tabs .tab").forEach((btn) => {
    btn.onclick = () => {
      $$(".admin-tabs .tab").forEach((t) => t.classList.toggle("active", t === btn));
      $("#inquiriesPanel").classList.toggle("hidden", btn.dataset.panel !== "inquiriesPanel");
      $("#projectsPanel").classList.toggle("hidden", btn.dataset.panel !== "projectsPanel");
    };
  });

  const statusLabels = {
    new: "Mới",
    reviewed: "Đã xem",
    replied: "Đã phản hồi",
    in_progress: "Đang làm",
    completed: "Hoàn thành",
    archived: "Lưu trữ",
  };

  const escapeHtml = (str) =>
    String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function startListeners() {
    knownInquiryIds.clear();
    initialLoad = true;
    const qInq = query(collection(db, "inquiries"), orderBy("createdAt", "desc"));
    unsubInquiries = onSnapshot(qInq, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const newCount = items.filter((x) => x.status === "new").length;
      $("#newCount").textContent = newCount;
      document.title =
        newCount > 0
          ? `(${newCount} mới) Quản trị viên — Nguyễn Duy Bảo`
          : "Quản trị viên — Nguyễn Duy Bảo";

      if (initialLoad) {
        items.forEach((item) => knownInquiryIds.add(item.id));
        initialLoad = false;
      } else {
        const addedNew = items.filter(
          (item) => !knownInquiryIds.has(item.id) && item.status === "new",
        );
        if (addedNew.length) {
          const latest = addedNew[0];
          const detail = `${latest.name || "Khách hàng"} — ${latest.services || "Tư vấn chung"}`;
          if (bellEnabled) playBellChime();
          showAdminToast(`🔔 Yêu cầu mới: ${detail}`);
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("Yêu cầu công việc mới!", { body: detail });
          }
        }
        items.forEach((item) => knownInquiryIds.add(item.id));
      }

      if (!items.length) {
        $("#inquiriesList").innerHTML = '<div class="card muted">Chưa có yêu cầu công việc nào.</div>';
        return;
      }
      $("#inquiriesList").innerHTML = items
        .map((item) => {
          const dt = item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString("vi-VN") : "Vừa gửi";
          return `<article class="card inq-card">
            <div class="inq-head">
              <div>
                <strong>${escapeHtml(item.name)}</strong> · <span class="inq-meta">${escapeHtml(item.contact)}</span>
              </div>
              <span class="inq-meta">${escapeHtml(dt)}</span>
            </div>
            <div class="inq-services">Dịch vụ: ${escapeHtml(item.services || "Tư vấn chung")} · Hạn: ${escapeHtml(item.deadline || "Linh hoạt")}</div>
            <div class="inq-notes">${escapeHtml(item.notes || "(Không có ghi chú thêm)")}</div>
            <div class="inq-actions">
              <select data-status-id="${item.id}">
                ${Object.entries(statusLabels)
                  .map(([k, v]) => `<option value="${k}" ${item.status === k ? "selected" : ""}>${v}</option>`)
                  .join("")}
              </select>
              <button class="button ghost small btn-danger" data-del-id="${item.id}">Xóa</button>
            </div>
          </article>`;
        })
        .join("");

      $$("[data-status-id]").forEach((sel) => {
        sel.onchange = async () => {
          await updateDoc(doc(db, "inquiries", sel.dataset.statusId), {
            status: sel.value,
            updatedAt: serverTimestamp(),
          });
        };
      });
      $$("[data-del-id]").forEach((btn) => {
        btn.onclick = async () => {
          if (confirm("Xóa yêu cầu này?")) {
            await deleteDoc(doc(db, "inquiries", btn.dataset.delId));
          }
        };
      });
    });

    unsubProjects = onSnapshot(collection(db, "projects"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (!list.length) {
        $("#projectsList").innerHTML = '<div class="card muted">Chưa có dự án khách hàng nào trên Firestore. Hãy tạo mã dự án ở form bên trái!</div>';
        return;
      }
      $("#projectsList").innerHTML = list
        .map((p) => {
          const title = typeof p.title === "object" ? p.title.vi : p.title;
          const trackUrl = `${location.origin}${location.pathname.replace(/admin\.html$/, "index.html")}?track=${encodeURIComponent(p.code)}`;
          return `<article class="card inq-card">
            <div class="inq-head">
              <strong>${escapeHtml(p.code)} — ${escapeHtml(title)}</strong>
              <strong style="color:var(--cyan)">${p.progress}%</strong>
            </div>
            <div class="inq-meta">${escapeHtml(p.client)} · ${p.completedUnits}/${p.totalUnits} ${escapeHtml(typeof p.unitLabel === "object" ? p.unitLabel.vi : p.unitLabel)} · Chặng ${p.currentStage}/4</div>
            <div class="inq-actions">
              <button class="button ghost small" data-copy-track="${escapeHtml(trackUrl)}">Sao chép link cho khách</button>
              <button class="button ghost small btn-danger" data-del-proj="${escapeHtml(p.code)}">Xóa</button>
            </div>
          </article>`;
        })
        .join("");

      $$("[data-copy-track]").forEach((btn) => {
        btn.onclick = () => navigator.clipboard.writeText(btn.dataset.copyTrack).then(() => (btn.textContent = "✓ Đã chép link"));
      });
      $$("[data-del-proj]").forEach((btn) => {
        btn.onclick = async () => {
          if (confirm(`Xóa dự án ${btn.dataset.delProj}?`)) {
            await deleteDoc(doc(db, "projects", btn.dataset.delProj));
          }
        };
      });
    });
  }

  $("#projectForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const code = String(fd.get("code") || "").trim().toUpperCase();
    const statusEl = $("#projStatus");
    statusEl.className = "send-status";
    statusEl.textContent = "Đang lưu...";
    try {
      const ref = doc(db, "projects", code);
      const existing = await getDoc(ref);
      const prevLogs = existing.exists() && Array.isArray(existing.data().logs) ? existing.data().logs : [];
      const note = String(fd.get("logNote") || "").trim();
      const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
      const logs = note ? [...prevLogs, { time: nowStr, vi: note, en: note }] : prevLogs;
      const progress = Math.min(100, Math.max(0, Number(fd.get("progress") || 0)));
      const payload = {
        code,
        title: { vi: String(fd.get("titleVi")).trim(), en: String(fd.get("titleEn")).trim() },
        client: String(fd.get("client")).trim(),
        category: { vi: String(fd.get("category")).trim(), en: String(fd.get("category")).trim() },
        progress,
        completedUnits: Number(fd.get("completedUnits") || 0),
        totalUnits: Number(fd.get("totalUnits") || 1),
        unitLabel: { vi: String(fd.get("unitLabel")).trim(), en: String(fd.get("unitLabel")).trim() },
        status: progress >= 100 ? "completed" : "in_progress",
        currentStage: Number(fd.get("currentStage") || 1),
        deadline: String(fd.get("deadline")).trim(),
        updatedAt: nowStr,
        logs,
      };
      if (existing.exists() && existing.data().createdAt) {
        payload.createdAt = existing.data().createdAt;
      } else {
        payload.createdAt = nowStr;
      }
      await setDoc(ref, payload);
      statusEl.textContent = `✓ Đã lưu tiến độ ${code} (${progress}%)!`;
    } catch (err) {
      statusEl.className = "send-status err";
      statusEl.textContent = "Lỗi lưu dự án: " + (err.message || err);
    }
  };

  onAuthStateChanged(auth, async (user) => {
    if (unsubInquiries) { unsubInquiries(); unsubInquiries = null; }
    if (unsubProjects) { unsubProjects(); unsubProjects = null; }

    if (!user) {
      $("#loginGate").classList.remove("hidden");
      $("#dashboard").classList.add("hidden");
      $("#signOutBtn").classList.add("hidden");
      return;
    }

    if (!user.emailVerified || (user.email || "").toLowerCase() !== ADMIN_EMAIL) {
      await signOut(auth);
      $("#authError").textContent = "Truy cập bị từ chối: Chỉ email quản trị duybaodt26112008@gmail.com được phép đăng nhập.";
      return;
    }

    $("#loginGate").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
    $("#signOutBtn").classList.remove("hidden");
    $("#adminEmailLabel").textContent = `Đăng nhập với quyền Quản trị: ${user.email}`;
    startListeners();
  });
}
