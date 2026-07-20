// app.js — Skin Control
// Todo el estado se guarda en localStorage. No hay backend ni conexión externa.

const KEYS = {
  config: "sc_config",
  routines: "sc_routines",
  catalogState: "sc_catalog_state",
  quiz: "sc_quiz_result",
};

const SKIN_LABELS = { grasa: "Grasa", seca: "Seca", mixta: "Mixta", sensible: "Sensible" };
const CONCERN_LABELS = { acne: "Acné o granitos", manchas: "Manchas", arrugas: "Arrugas o líneas finas", deshidratacion: "Deshidratación", poros: "Poros visibles" };

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let state = {
  config: loadJSON(KEYS.config, null),
  routines: loadJSON(KEYS.routines, {}),
  catalogState: loadJSON(KEYS.catalogState, {}),
  quiz: loadJSON(KEYS.quiz, null),
};

function persist(part) {
  saveJSON(KEYS[part], state[part]);
}

// ---------- Utilidades de fecha ----------
function fmtDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(d, n) {
  const nd = new Date(d);
  nd.setDate(nd.getDate() + n);
  return nd;
}
function todayStr() { return fmtDate(new Date()); }
function niceDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
}

// ---------- Toast ----------
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
}

// ---------- Confirm modal ----------
function askConfirm(message, onAccept) {
  const modal = document.getElementById("confirm-modal");
  document.getElementById("confirm-message").textContent = message;
  modal.classList.remove("hidden");
  const accept = document.getElementById("confirm-accept");
  const cancel = document.getElementById("confirm-cancel");
  const cleanup = () => {
    modal.classList.add("hidden");
    accept.removeEventListener("click", onAcceptHandler);
    cancel.removeEventListener("click", onCancelHandler);
  };
  const onAcceptHandler = () => { cleanup(); onAccept(); };
  const onCancelHandler = () => cleanup();
  accept.addEventListener("click", onAcceptHandler);
  cancel.addEventListener("click", onCancelHandler);
}

// ---------- Routine helpers ----------
function routineKey(dateStr, moment) { return `${dateStr}_${moment}`; }
function getRoutine(dateStr, moment) { return state.routines[routineKey(dateStr, moment)] || null; }
function stepsList(moment) { return moment === "morning" ? MORNING_STEPS : NIGHT_STEPS; }

function anyStepDone(entry) {
  if (!entry) return false;
  return Object.values(entry.steps || {}).some(Boolean);
}
function allStepsDone(entry, moment) {
  if (!entry) return false;
  return stepsList(moment).every((s) => entry.steps && entry.steps[s]);
}
function hasActivity(dateStr) {
  return anyStepDone(getRoutine(dateStr, "morning")) || anyStepDone(getRoutine(dateStr, "night"));
}
function computeStreak() {
  let streak = 0;
  const today = new Date();
  let cursor = hasActivity(todayStr()) ? today : addDays(today, -1);
  while (hasActivity(fmtDate(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
function toggleHomeStep(dateStr, moment, stepId) {
  const key = routineKey(dateStr, moment);
  const entry = state.routines[key] || { steps: {}, products: {}, note: "", createdAt: new Date().toISOString() };
  entry.steps[stepId] = !entry.steps[stepId];
  entry.updatedAt = new Date().toISOString();
  state.routines[key] = entry;
  persist("routines");
  renderHome();
  renderProgreso();
}

// ---------- Navigation ----------
const NAV_TITLES = { home: "Skin Control", rutina: "Rutina", catalogo: "Catálogo", quiz: "Quiz de piel", progreso: "Progreso" };
function navigate(view) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.add("hidden"));
  document.getElementById(`view-${view}`).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === view);
  });
  document.getElementById("topbar-title").textContent = NAV_TITLES[view];
  if (view === "rutina") renderRoutineHistory();
  if (view === "catalogo") renderCatalog();
  if (view === "progreso") renderProgreso();
  if (view === "home") renderHome();
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", () => navigate(el.dataset.nav));
});

// ---------- HOME ----------
function renderHome() {
  if (!state.config) return;
  document.getElementById("home-greeting").textContent = `Hola, ${state.config.name}`;
  document.getElementById("home-date").textContent = niceDate(todayStr());
  document.getElementById("home-skintype").textContent = state.config.skinType
    ? `Tipo de piel: ${SKIN_LABELS[state.config.skinType]}`
    : "Todavía no definiste tu tipo de piel";

  renderHomeStepList("home-morning-steps", "morning");
  renderHomeStepList("home-night-steps", "night");

  document.getElementById("home-streak").textContent = `${computeStreak()} días`;

  const catalogEntries = Object.entries(state.catalogState).filter(([, v]) => v.have || v.favorite);
  const last = catalogEntries[catalogEntries.length - 1];
  document.getElementById("home-last-product").textContent = last
    ? CATALOG.find((c) => c.id === last[0])?.name || "—"
    : "—";

  document.getElementById("home-last-quiz").textContent = state.quiz
    ? SKIN_LABELS[state.quiz.skinType]
    : "—";
}

function renderHomeStepList(containerId, moment) {
  const container = document.getElementById(containerId);
  const entry = getRoutine(todayStr(), moment);
  container.innerHTML = "";
  stepsList(moment).forEach((stepId) => {
    const done = entry && entry.steps && entry.steps[stepId];
    const li = document.createElement("li");
    li.className = "step-item" + (done ? " done" : "");
    li.innerHTML = `<span class="step-checkbox">${done ? "✓" : ""}</span><span>${STEP_LABELS[stepId]}</span>`;
    li.addEventListener("click", () => toggleHomeStep(todayStr(), moment, stepId));
    container.appendChild(li);
  });
}

// ---------- RUTINA ----------
const routineForm = document.getElementById("routine-form");
const routineDateInput = document.getElementById("routine-date");
const routineMomentSelect = document.getElementById("routine-moment");
const routineStepsListEl = document.getElementById("routine-steps-list");
const routineNoteInput = document.getElementById("routine-note");
let editingRoutineKey = null;

routineDateInput.value = todayStr();

function renderRoutineStepsForm() {
  const moment = routineMomentSelect.value;
  const dateStr = routineDateInput.value || todayStr();
  const existing = getRoutine(dateStr, moment);
  routineStepsListEl.innerHTML = "";
  stepsList(moment).forEach((stepId) => {
    const checked = existing && existing.steps && existing.steps[stepId];
    const productVal = (existing && existing.products && existing.products[stepId]) || "";
    const row = document.createElement("div");
    row.className = "step-check-row";
    row.innerHTML = `
      <input type="checkbox" data-step="${stepId}" ${checked ? "checked" : ""} />
      <span class="step-name">${STEP_LABELS[stepId]}</span>
      <input type="text" data-product="${stepId}" placeholder="Producto (opcional)" value="${productVal}" />
    `;
    routineStepsListEl.appendChild(row);
  });
  if (existing) routineNoteInput.value = existing.note || "";
  else routineNoteInput.value = "";
}
routineMomentSelect.addEventListener("change", renderRoutineStepsForm);
routineDateInput.addEventListener("change", renderRoutineStepsForm);
renderRoutineStepsForm();

routineForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const dateStr = routineDateInput.value;
  const moment = routineMomentSelect.value;
  const key = routineKey(dateStr, moment);
  const steps = {};
  const products = {};
  routineStepsListEl.querySelectorAll("input[type=checkbox]").forEach((cb) => {
    steps[cb.dataset.step] = cb.checked;
  });
  routineStepsListEl.querySelectorAll("input[type=text]").forEach((inp) => {
    if (inp.value.trim()) products[inp.dataset.product] = inp.value.trim();
  });
  const prevEntry = state.routines[key];
  state.routines[key] = {
    id: prevEntry ? prevEntry.id : `r_${Date.now()}`,
    date: dateStr,
    moment,
    steps,
    products,
    note: routineNoteInput.value.trim(),
    createdAt: prevEntry ? prevEntry.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDemo: false,
  };
  persist("routines");
  showToast("Rutina registrada correctamente.");
  renderRoutineHistory();
  renderHome();
  renderProgreso();
});

function renderRoutineHistory() {
  const container = document.getElementById("routine-history");
  const entries = Object.entries(state.routines).sort((a, b) => (a[1].date < b[1].date ? 1 : -1));
  if (entries.length === 0) {
    container.innerHTML = `<div class="empty-state">Aún no hay registros. Comenzá agregando la primera rutina.</div>`;
    return;
  }
  container.innerHTML = "";
  entries.forEach(([key, entry]) => {
    const doneSteps = Object.entries(entry.steps || {}).filter(([, v]) => v).map(([s]) => STEP_LABELS[s]);
    const card = document.createElement("div");
    card.className = "history-card";
    card.innerHTML = `
      <div class="history-top">
        <span class="history-title">${entry.moment === "morning" ? "🌤️ Mañana" : "🌙 Noche"}</span>
        <span class="history-meta">${niceDate(entry.date)}</span>
      </div>
      <div class="history-meta">${doneSteps.length ? doneSteps.join(", ") : "Sin pasos marcados"}</div>
      ${entry.note ? `<div class="history-meta">📝 ${entry.note}</div>` : ""}
      <div class="history-actions">
        <button class="edit-btn">Editar</button>
        <button class="delete-btn">Eliminar</button>
      </div>
    `;
    card.querySelector(".edit-btn").addEventListener("click", () => {
      routineDateInput.value = entry.date;
      routineMomentSelect.value = entry.moment;
      renderRoutineStepsForm();
      navigate("rutina");
      window.scrollTo(0, 0);
    });
    card.querySelector(".delete-btn").addEventListener("click", () => {
      askConfirm("¿Querés eliminar este registro?", () => {
        delete state.routines[key];
        persist("routines");
        renderRoutineHistory();
        renderHome();
        renderProgreso();
      });
    });
    container.appendChild(card);
  });
}

// ---------- CATÁLOGO ----------
let activeCatalogFilter = "Todos";
function renderCatalogFilters() {
  const categories = ["Todos", ...new Set(CATALOG.map((c) => c.category))];
  const container = document.getElementById("catalog-filters");
  container.innerHTML = "";
  categories.forEach((cat) => {
    const chip = document.createElement("button");
    chip.className = "chip" + (cat === activeCatalogFilter ? " active" : "");
    chip.textContent = cat;
    chip.addEventListener("click", () => {
      activeCatalogFilter = cat;
      renderCatalogFilters();
      renderCatalog();
    });
    container.appendChild(chip);
  });
}
function renderCatalog() {
  renderCatalogFilters();
  const search = document.getElementById("catalog-search").value.trim().toLowerCase();
  const list = document.getElementById("catalog-list");
  const filtered = CATALOG.filter((c) => {
    const matchesCategory = activeCatalogFilter === "Todos" || c.category === activeCatalogFilter;
    const matchesSearch = !search || c.name.toLowerCase().includes(search) || c.description.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">No encontramos productos con este filtro.</div>`;
    return;
  }
  list.innerHTML = "";
  filtered.forEach((product) => {
    const cs = state.catalogState[product.id] || {};
    const card = document.createElement("div");
    card.className = "catalog-card";
    card.innerHTML = `
      <div class="catalog-card-top">
        <div>
          <div class="catalog-name">${product.name}</div>
          <div class="catalog-category">${product.category}</div>
        </div>
      </div>
      <div class="catalog-desc">${product.description}</div>
      <div class="catalog-tags">${product.skinTypes.map((t) => `<span class="tag">${SKIN_LABELS[t]}</span>`).join("")}</div>
      <div class="catalog-actions">
        <button class="toggle-btn have-btn ${cs.have ? "on" : ""}">${cs.have ? "✓ Lo tengo" : "Lo tengo"}</button>
        <button class="toggle-btn fav-btn ${cs.favorite ? "on" : ""}">${cs.favorite ? "★ Favorito" : "☆ Favorito"}</button>
      </div>
    `;
    card.querySelector(".have-btn").addEventListener("click", () => toggleCatalogState(product.id, "have"));
    card.querySelector(".fav-btn").addEventListener("click", () => toggleCatalogState(product.id, "favorite"));
    list.appendChild(card);
  });
}
function toggleCatalogState(productId, field) {
  const cs = state.catalogState[productId] || { have: false, favorite: false, isDemo: false };
  cs[field] = !cs[field];
  state.catalogState[productId] = cs;
  persist("catalogState");
  renderCatalog();
  renderHome();
}
document.getElementById("catalog-search").addEventListener("input", renderCatalog);

// ---------- QUIZ ----------
const QUIZ_QUESTIONS = [
  { id: "skin_afternoon", text: "¿Cómo se siente tu piel a media tarde?", options: [
    { value: "grasa", label: "Brillante o con exceso de grasa" },
    { value: "seca", label: "Tirante o reseca" },
    { value: "mixta", label: "Grasa en la zona T, seca en las mejillas" },
    { value: "sensible", label: "Sensible o con rojeces" },
  ]},
  { id: "sensitivity", text: "¿Tenés sensibilidad o enrojecimiento frecuente?", options: [
    { value: "si", label: "Sí, con frecuencia" },
    { value: "no", label: "No, casi nunca" },
  ]},
  { id: "concern", text: "¿Cuál es tu principal preocupación?", options: [
    { value: "acne", label: "Acné o granitos" },
    { value: "manchas", label: "Manchas" },
    { value: "arrugas", label: "Arrugas o líneas finas" },
    { value: "deshidratacion", label: "Deshidratación" },
    { value: "poros", label: "Poros visibles" },
  ]},
  { id: "steps_today", text: "¿Cuántos pasos hacés hoy en tu rutina?", options: [
    { value: "pocos", label: "1 a 2 pasos" },
    { value: "algunos", label: "3 a 5 pasos" },
    { value: "muchos", label: "6 o más pasos" },
  ]},
  { id: "hydration", text: "¿Sentís que tu piel se deshidrata rápido durante el día?", options: [
    { value: "si", label: "Sí" },
    { value: "no", label: "No" },
  ]},
];
function renderQuizForm() {
  const form = document.getElementById("quiz-form");
  form.innerHTML = "";
  QUIZ_QUESTIONS.forEach((q, qi) => {
    const wrap = document.createElement("div");
    wrap.className = "quiz-question";
    wrap.innerHTML = `<p class="q-text">${qi + 1}. ${q.text}</p><div class="quiz-options"></div>`;
    const optsWrap = wrap.querySelector(".quiz-options");
    q.options.forEach((opt, oi) => {
      const id = `${q.id}_${oi}`;
      const label = document.createElement("label");
      label.className = "quiz-option";
      label.innerHTML = `<input type="radio" name="${q.id}" value="${opt.value}" id="${id}" ${oi === 0 ? "" : ""} /> <span>${opt.label}</span>`;
      optsWrap.appendChild(label);
    });
  });
  document.getElementById("quiz-result").classList.add("hidden");
}
document.getElementById("quiz-submit").addEventListener("click", () => {
  const form = document.getElementById("quiz-form");
  const answers = {};
  let missing = false;
  QUIZ_QUESTIONS.forEach((q) => {
    const checked = form.querySelector(`input[name="${q.id}"]:checked`);
    if (!checked) missing = true;
    answers[q.id] = checked ? checked.value : null;
  });
  if (missing) {
    showToast("Respondé todas las preguntas para ver tu resultado.");
    return;
  }
  const skinType = answers.sensitivity === "si" ? "sensible" : answers.skin_afternoon;
  const suggestion = ROUTINE_SUGGESTIONS[skinType] || ROUTINE_SUGGESTIONS.mixta;
  const result = {
    date: todayStr(),
    skinType,
    concern: answers.concern,
    morning: suggestion.morning,
    night: suggestion.night,
    tip: suggestion.tip,
    isDemo: false,
  };
  state.quiz = result;
  persist("quiz");
  renderQuizResult(result);
  renderHome();
  showToast("Resultado guardado.");
});
function renderQuizResult(result) {
  const el = document.getElementById("quiz-result");
  el.classList.remove("hidden");
  el.innerHTML = `
    <h3>Tipo de piel estimado: ${SKIN_LABELS[result.skinType]}</h3>
    <p class="muted">Preocupación principal: ${CONCERN_LABELS[result.concern] || "—"}</p>
    <p><strong>Rutina de mañana sugerida:</strong> ${result.morning.map((s) => STEP_LABELS[s]).join(" → ")}</p>
    <p><strong>Rutina de noche sugerida:</strong> ${result.night.map((s) => STEP_LABELS[s]).join(" → ")}</p>
    <p class="tip">${result.tip}</p>
    <p class="muted">Este resultado es orientativo y no reemplaza la consulta con un profesional de la piel.</p>
  `;
}

// ---------- PROGRESO ----------
document.querySelectorAll(".segmented-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".segmented-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const range = btn.dataset.range;
    document.getElementById("progreso-today").classList.toggle("hidden", range !== "today");
    document.getElementById("progreso-week").classList.toggle("hidden", range !== "week");
  });
});
function renderProgreso() {
  const morningEntry = getRoutine(todayStr(), "morning");
  const nightEntry = getRoutine(todayStr(), "night");
  const morningCount = morningEntry ? Object.values(morningEntry.steps || {}).filter(Boolean).length : 0;
  const nightCount = nightEntry ? Object.values(nightEntry.steps || {}).filter(Boolean).length : 0;
  document.getElementById("today-morning-count").textContent = `${morningCount}/${MORNING_STEPS.length}`;
  document.getElementById("today-night-count").textContent = `${nightCount}/${NIGHT_STEPS.length}`;
  document.getElementById("today-streak").textContent = `${computeStreak()} días`;

  const days = [];
  for (let i = 6; i >= 0; i--) days.push(fmtDate(addDays(new Date(), -i)));

  const chart = document.getElementById("week-chart");
  chart.innerHTML = "";
  let morningCompleteDays = 0;
  let nightCompleteDays = 0;
  let activityFlags = [];
  days.forEach((d) => {
    const m = getRoutine(d, "morning");
    const n = getRoutine(d, "night");
    const mDone = m ? Object.values(m.steps || {}).filter(Boolean).length : 0;
    const nDone = n ? Object.values(n.steps || {}).filter(Boolean).length : 0;
    if (allStepsDone(m, "morning")) morningCompleteDays++;
    if (allStepsDone(n, "night")) nightCompleteDays++;
    activityFlags.push(hasActivity(d));
    const total = mDone + nDone;
    const maxTotal = MORNING_STEPS.length + NIGHT_STEPS.length;
    const pct = Math.max(4, Math.round((total / maxTotal) * 100));
    const col = document.createElement("div");
    col.className = "week-bar-col";
    const [, , dayNum] = d.split("-");
    col.innerHTML = `<div class="week-bar" style="height:${pct}%"></div><span class="week-bar-label">${Number(dayNum)}</span>`;
    chart.appendChild(col);
  });

  let bestStreak = 0, cur = 0;
  activityFlags.forEach((flag) => {
    cur = flag ? cur + 1 : 0;
    bestStreak = Math.max(bestStreak, cur);
  });

  document.getElementById("week-morning-days").textContent = `${morningCompleteDays}/7`;
  document.getElementById("week-night-days").textContent = `${nightCompleteDays}/7`;
  document.getElementById("week-best-streak").textContent = `${bestStreak} días`;

  const obs = document.getElementById("progreso-observations");
  obs.innerHTML = "";
  const observations = [];
  observations.push(`Esta semana completaste tu rutina de noche ${nightCompleteDays} de 7 días.`);
  observations.push(`Esta semana completaste tu rutina de mañana ${morningCompleteDays} de 7 días.`);
  observations.push(`Tu racha actual es de ${computeStreak()} días seguidos.`);
  if (state.quiz) observations.push(`Según tu último quiz, tu piel es de tipo ${SKIN_LABELS[state.quiz.skinType].toLowerCase()}.`);
  observations.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    obs.appendChild(li);
  });
}

// ---------- CONFIGURACIÓN ----------
document.getElementById("btn-settings").addEventListener("click", () => {
  document.getElementById("settings-name").value = state.config.name;
  document.getElementById("settings-skin").value = state.config.skinType || "";
  document.getElementById("settings-modal").classList.remove("hidden");
});
document.getElementById("settings-close").addEventListener("click", () => {
  document.getElementById("settings-modal").classList.add("hidden");
});
document.getElementById("settings-save").addEventListener("click", () => {
  const name = document.getElementById("settings-name").value.trim();
  if (!name) { showToast("Ingresá un nombre."); return; }
  state.config.name = name;
  state.config.skinType = document.getElementById("settings-skin").value;
  persist("config");
  document.getElementById("settings-modal").classList.add("hidden");
  showToast("Cambios guardados.");
  renderHome();
});
document.getElementById("settings-delete-demo").addEventListener("click", () => {
  Object.keys(state.routines).forEach((k) => { if (state.routines[k].isDemo) delete state.routines[k]; });
  Object.keys(state.catalogState).forEach((k) => { if (state.catalogState[k].isDemo) delete state.catalogState[k]; });
  if (state.quiz && state.quiz.isDemo) state.quiz = null;
  persist("routines"); persist("catalogState"); persist("quiz");
  showToast("Datos de demostración eliminados.");
  renderHome(); renderRoutineHistory(); renderCatalog(); renderProgreso();
});
document.getElementById("settings-delete-all").addEventListener("click", () => {
  askConfirm("Esta acción eliminará todos los registros guardados y no podrá deshacerse.", () => {
    state.routines = {};
    state.catalogState = {};
    state.quiz = null;
    persist("routines"); persist("catalogState"); persist("quiz");
    document.getElementById("settings-modal").classList.add("hidden");
    showToast("Registros eliminados.");
    renderHome(); renderRoutineHistory(); renderCatalog(); renderProgreso(); renderQuizForm();
  });
});

// ---------- ONBOARDING ----------
document.getElementById("onboarding-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("ob-name").value.trim();
  const skinType = document.getElementById("ob-skin").value;
  state.config = { name, skinType, onboarded: true };
  persist("config");
  seedDemoData();
  startApp();
});

function seedDemoData() {
  const yesterday = fmtDate(addDays(new Date(), -1));
  state.routines[routineKey(yesterday, "morning")] = {
    id: "demo_r1", date: yesterday, moment: "morning",
    steps: { cleanser: true, toner: true, serum: true, moisturizer: true, spf: true },
    products: { serum: "Sérum de niacinamida" },
    note: "Ejemplo de demostración",
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDemo: true,
  };
  state.routines[routineKey(yesterday, "night")] = {
    id: "demo_r2", date: yesterday, moment: "night",
    steps: { double_cleanse: true, toner: true, moisturizer: true },
    products: {}, note: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDemo: true,
  };
  state.catalogState["c6"] = { have: true, favorite: true, isDemo: true };
  state.catalogState["c8"] = { have: true, favorite: false, isDemo: true };
  state.quiz = {
    date: yesterday, skinType: "mixta", concern: "poros",
    morning: ROUTINE_SUGGESTIONS.mixta.morning, night: ROUTINE_SUGGESTIONS.mixta.night,
    tip: ROUTINE_SUGGESTIONS.mixta.tip, isDemo: true,
  };
  persist("routines"); persist("catalogState"); persist("quiz");
}

// ---------- ARRANQUE ----------
function startApp() {
  document.getElementById("view-onboarding").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  renderQuizForm();
  navigate("home");
}

if (state.config && state.config.onboarded) {
  startApp();
} else {
  document.getElementById("view-onboarding").classList.remove("hidden");
}

// ---------- Service worker ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}
