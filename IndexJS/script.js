const CURRENCY = "₱";
const BUDGET = 1000;

const CATEGORY_META = {
  Food: { icon: "🍔", color: "#ff6b57" },
  Transport: { icon: "🚌", color: "#5bc0eb" },
  School: { icon: "📚", color: "#a78bfa" },
  Shopping: { icon: "🛍️", color: "#ff8fc7" },
  Games: { icon: "🎮", color: "#4ade80" },
  Bills: { icon: "💡", color: "#ffd23f" },
  Health: { icon: "💊", color: "#2dd4bf" },
  Other: { icon: "⭐", color: "#fb923c" },
};
const CATEGORIES = ["All", ...Object.keys(CATEGORY_META)];

const STORAGE_KEY = "expense-quest-data";
const sampleExpenses = [
  { id: 1, title: "Jabee", amount: 109, category: "Food" },
  { id: 2, title: "PRC Jeep", amount: 12, category: "Transport" },
  { id: 3, title: "Smiley cup bottle", amount: 299, category: "Shopping" },
  { id: 4, title: "Ballpen", amount: 10, category: "School" },
  { id: 5, title: "MLBB top-up", amount: 99, category: "Games" },
];

function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.filter((e) => e && CATEGORY_META[e.category] && Number.isFinite(e.amount));
    }
  } catch (err) { /* ignore broken or blocked storage */ }
  return sampleExpenses;
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) { /* storage unavailable: app still works, just won't persist */ }
}

let expenses = loadExpenses();
let nextId = expenses.reduce((max, { id }) => Math.max(max, id), 0) + 1;
let activeFilter = "All";
let lastAddedId = null;
let audioCtx = null;

const form = document.getElementById("expense-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const errorBox = document.getElementById("error");
const listEl = document.getElementById("expense-list");
const totalEl = document.getElementById("total");
const totalNote = document.getElementById("total-note");
const filtersEl = document.getElementById("filters");
const todayEl = document.getElementById("today");
const registerEl = document.getElementById("register");
const receiptEl = document.getElementById("receipt");
const hpFill = document.getElementById("hp-fill");
const hpText = document.getElementById("hp-text");
const hpNote = document.getElementById("hp-note");

function formatMoney(value) {
  return CURRENCY + value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getVisibleExpenses() {
  if (activeFilter === "All") return expenses;
  return expenses.filter((expense) => expense.category === activeFilter);
}

function createRow(expense) {
  const { id, title, amount, category } = expense;
  const { icon, color } = CATEGORY_META[category];

  const li = document.createElement("li");
  li.className = "row" + (id === lastAddedId ? " print" : "");
  li.style.setProperty("--c", color);

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = icon;

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = title;
  const small = document.createElement("small");
  small.textContent = category;
  name.appendChild(small);

  const amt = document.createElement("span");
  amt.className = "amt";
  amt.textContent = formatMoney(amount);

  const del = document.createElement("button");
  del.className = "del";
  del.type = "button";
  del.textContent = "✕";
  del.setAttribute("aria-label", "Delete " + title);
  del.addEventListener("click", () => deleteExpense(id));

  li.append(badge, name, amt, del);
  return li;
}

function renderList() {
  const visible = getVisibleExpenses();
  listEl.replaceChildren();

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No items in this slot yet.";
    listEl.appendChild(empty);
    return;
  }

  const rows = visible.map((expense) => createRow(expense));
  listEl.append(...rows);
  lastAddedId = null;
}

function sumAmounts(list) {
  return list.reduce((sum, { amount }) => sum + amount, 0);
}

function renderTotal() {
  totalEl.textContent = formatMoney(sumAmounts(getVisibleExpenses()));
  totalNote.textContent = activeFilter.toUpperCase();
}

function renderHP() {
  const spent = sumAmounts(expenses);
  const hp = Math.max(0, Math.round(100 - (spent / BUDGET) * 100));
  hpFill.style.width = hp + "%";
  hpFill.style.background = hp > 50 ? "#4ade80" : hp > 25 ? "#ffd23f" : "#ff5470";
  hpText.textContent = hp + "%";
  hpNote.textContent = formatMoney(spent) + " of " + formatMoney(BUDGET) + " spent";
}

function renderFilters() {
  filtersEl.replaceChildren();
  const keys = CATEGORIES.map((cat) => {
    const isAll = cat === "All";
    const count = isAll ? expenses.length : expenses.filter((e) => e.category === cat).length;
    const { icon, color } = isAll ? { icon: "🧾", color: "#ffd23f" } : CATEGORY_META[cat];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key";
    btn.style.setProperty("--c", color);
    btn.setAttribute("aria-pressed", String(cat === activeFilter));

    const ic = document.createElement("span");
    ic.className = "ic";
    ic.textContent = icon;
    const nm = document.createElement("span");
    nm.className = "nm";
    nm.textContent = cat + " x" + count;
    btn.append(ic, nm);

    btn.addEventListener("click", () => {
      activeFilter = cat;
      blip(660, 0.05);
      render();
    });
    return btn;
  });
  filtersEl.append(...keys);
}

function render() {
  renderFilters();
  renderList();
  renderTotal();
  renderHP();
}

function blip(freq, duration = 0.08, type = "square", delay = 0) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = audioCtx || new AC();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const t = audioCtx.currentTime + delay;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration);
  } catch (err) { /* sound is optional */ }
}

const coinSound = () => { blip(988, 0.07); blip(1319, 0.25, "square", 0.08); };
const errorSound = () => blip(150, 0.25, "sawtooth");

function showError(message, ...badFields) {
  errorBox.textContent = message;
  errorBox.classList.toggle("show", message !== "");
  document.getElementById("title-field").classList.toggle("invalid", badFields.includes("title"));
  document.getElementById("amount-field").classList.toggle("invalid", badFields.includes("amount"));
  if (message !== "") errorSound();
}

function deleteExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses();
  blip(300, 0.12, "triangle");
  render();
}

function ringRegister() {
  registerEl.classList.remove("ding");
  void registerEl.offsetWidth;
  registerEl.classList.add("ding");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;

  if (title === "") {
    showError("Oops! Give your item a title.", "title");
    titleInput.focus();
    return;
  }
  if (amountInput.value === "" || !Number.isFinite(amount) || amount <= 0) {
    showError("Amount must be a number greater than 0.", "amount");
    amountInput.focus();
    return;
  }

  const newExpense = { id: nextId++, title, amount, category };
  expenses = [...expenses, newExpense];
  saveExpenses();
  lastAddedId = newExpense.id;

  if (activeFilter !== "All" && activeFilter !== category) activeFilter = "All";

  showError("");
  form.reset();
  titleInput.focus();
  render();
  ringRegister();
  coinSound();
});

categoryInput.append(
  ...Object.entries(CATEGORY_META).map(([name, { icon }]) => new Option(icon + " " + name, name))
);

todayEl.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long", month: "long", day: "numeric", year: "numeric",
});
receiptEl.addEventListener("animationend", () => receiptEl.classList.remove("rolling"), { once: true });
render();
