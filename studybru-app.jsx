import { useState, useEffect, useCallback } from "react";

// ─── STORAGE HELPERS ────────────────────────────────────────────────────────
const STORAGE_KEY = "studybru_orders_v2";

function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {}
}

function generatePin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateRef(orders) {
  const n = orders.length + 1;
  return `SB-${String(n).padStart(4, "0")}`;
}

const PACKS = {
  survival: {
    name: "Survival Pack",
    price: 150,
    tagline: "Get through the night. Ace the morning.",
    items: ["1× Red Bull / Monster", "2× Mixed Peanuts", "2× Bio Plus", "2× Jungle Bars"],
  },
  ace: {
    name: "Ace's Pack",
    price: 250,
    tagline: "For the ones who came to win.",
    items: ["1× Red Bull", "1× Powerade / Energade", "3× Mixed Peanuts", "3× Jungle Bars", "3× Bio Plus", "Doritos / Lay's / Sweets"],
  },
};

const ADMIN_PIN = "1234";

// ─── STYLES ────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0a;
    --surface: #141414;
    --surface2: #1e1e1e;
    --border: #2a2a2a;
    --accent: #d4ff00;
    --accent2: #ff6b35;
    --text: #f0f0f0;
    --muted: #888;
    --danger: #ff4444;
    --success: #44cc77;
    --font-display: 'Bebas Neue', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --radius: 12px;
    --radius-sm: 8px;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  /* NAV */
  .nav {
    position: sticky; top: 0; z-index: 100;
    background: rgba(10,10,10,0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 20px; height: 56px;
  }
  .nav-brand {
    font-family: var(--font-display);
    font-size: 22px; letter-spacing: 1px; color: var(--accent);
  }
  .nav-tabs { display: flex; gap: 4px; }
  .nav-tab {
    background: none; border: none; cursor: pointer;
    color: var(--muted); font-family: var(--font-body); font-size: 13px;
    font-weight: 500; padding: 6px 14px; border-radius: 20px;
    transition: all .2s;
  }
  .nav-tab:hover { color: var(--text); background: var(--surface2); }
  .nav-tab.active { color: var(--bg); background: var(--accent); font-weight: 600; }

  /* HERO */
  .hero {
    text-align: center;
    padding: 48px 20px 32px;
    background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(212,255,0,0.12), transparent);
  }
  .hero-title {
    font-family: var(--font-display);
    font-size: clamp(40px, 8vw, 72px);
    line-height: 1; letter-spacing: 2px;
    color: var(--text); margin-bottom: 8px;
  }
  .hero-title span { color: var(--accent); }
  .hero-sub { color: var(--muted); font-size: 15px; font-weight: 400; }

  /* CONTAINER */
  .container { max-width: 520px; margin: 0 auto; padding: 0 16px 80px; }

  /* SECTION LABEL */
  .section-label {
    font-size: 10px; font-weight: 600; letter-spacing: 2px;
    color: var(--muted); text-transform: uppercase; margin: 28px 0 12px;
  }

  /* PACK CARDS */
  .pack-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .pack-card {
    border: 2px solid var(--border);
    border-radius: var(--radius); padding: 16px;
    cursor: pointer; transition: all .2s; background: var(--surface);
    position: relative; overflow: hidden;
  }
  .pack-card::before {
    content: ''; position: absolute; inset: 0;
    opacity: 0; transition: opacity .2s;
    background: radial-gradient(circle at 50% 0%, rgba(212,255,0,0.07), transparent 70%);
  }
  .pack-card:hover::before { opacity: 1; }
  .pack-card.selected {
    border-color: var(--accent);
    background: rgba(212,255,0,0.06);
  }
  .pack-card.selected::before { opacity: 1; }
  .pack-price {
    font-family: var(--font-display); font-size: 28px; color: var(--accent);
    line-height: 1; margin-bottom: 4px;
  }
  .pack-name { font-size: 14px; font-weight: 600; color: var(--text); margin-bottom: 6px; }
  .pack-tagline { font-size: 11px; color: var(--muted); margin-bottom: 10px; font-style: italic; }
  .pack-items { list-style: none; }
  .pack-items li { font-size: 11px; color: #aaa; padding: 2px 0; }
  .pack-items li::before { content: '·  '; color: var(--accent); }
  .pack-badge {
    position: absolute; top: 10px; right: 10px;
    background: var(--accent); color: var(--bg);
    font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 10px;
    opacity: 0; transition: opacity .2s;
  }
  .pack-card.selected .pack-badge { opacity: 1; }

  /* FORM */
  .form-group { margin-bottom: 14px; }
  .form-label { font-size: 12px; font-weight: 500; color: var(--muted); margin-bottom: 6px; display: block; }
  .form-input {
    width: 100%; background: var(--surface); border: 1.5px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-family: var(--font-body); font-size: 14px;
    padding: 11px 14px; transition: border-color .2s; outline: none;
  }
  .form-input:focus { border-color: var(--accent); }
  .form-input.error { border-color: var(--danger); }
  .form-input option { background: var(--surface); }
  .error-msg { font-size: 11px; color: var(--danger); margin-top: 4px; }

  /* QTY */
  .qty-row { display: flex; align-items: center; gap: 0; width: fit-content; }
  .qty-btn {
    width: 36px; height: 36px; background: var(--surface2);
    border: 1.5px solid var(--border); color: var(--text);
    font-size: 18px; cursor: pointer; border-radius: var(--radius-sm);
    display: flex; align-items: center; justify-content: center;
    transition: all .15s; line-height: 1;
  }
  .qty-btn:hover { background: var(--accent); color: var(--bg); border-color: var(--accent); }
  .qty-val {
    width: 48px; text-align: center; font-size: 16px; font-weight: 600;
    background: var(--surface); border-top: 1.5px solid var(--border);
    border-bottom: 1.5px solid var(--border); border-left: none; border-right: none;
    color: var(--text); height: 36px; line-height: 36px;
  }

  /* PAYMENT */
  .pay-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
  .pay-card {
    border: 2px solid var(--border); border-radius: var(--radius-sm);
    padding: 12px 8px; text-align: center; cursor: pointer;
    background: var(--surface); transition: all .2s;
  }
  .pay-card:hover { border-color: #555; }
  .pay-card.selected { border-color: var(--accent); background: rgba(212,255,0,0.06); }
  .pay-icon { font-size: 20px; margin-bottom: 4px; }
  .pay-name { font-size: 12px; font-weight: 600; color: var(--text); }
  .pay-sub { font-size: 10px; color: var(--muted); margin-top: 2px; }

  /* SUMMARY */
  .summary-box {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 16px; margin: 20px 0;
  }
  .summary-row {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 13px; padding: 3px 0; color: var(--muted);
  }
  .summary-row.total {
    color: var(--text); font-weight: 600; font-size: 16px;
    border-top: 1px solid var(--border); margin-top: 8px; padding-top: 10px;
  }
  .summary-row.total span:last-child { color: var(--accent); font-family: var(--font-display); font-size: 22px; }

  /* BUTTONS */
  .btn-primary {
    width: 100%; padding: 15px; background: var(--accent);
    color: var(--bg); border: none; border-radius: var(--radius);
    font-family: var(--font-display); font-size: 18px; letter-spacing: 1px;
    cursor: pointer; transition: all .2s; display: flex;
    align-items: center; justify-content: center; gap: 8px;
  }
  .btn-primary:hover { background: #e8ff30; transform: translateY(-1px); box-shadow: 0 4px 20px rgba(212,255,0,0.25); }
  .btn-primary:active { transform: translateY(0); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .btn-secondary {
    width: 100%; padding: 12px; background: transparent;
    color: var(--text); border: 1.5px solid var(--border); border-radius: var(--radius);
    font-family: var(--font-body); font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all .2s; margin-top: 10px;
  }
  .btn-secondary:hover { border-color: var(--text); }

  /* SUCCESS */
  .success-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 16px; padding: 28px 20px; text-align: center;
    animation: popIn .4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.92) translateY(10px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }
  .success-check {
    width: 56px; height: 56px; background: var(--accent);
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 24px; margin: 0 auto 16px; color: var(--bg);
  }
  .success-title {
    font-family: var(--font-display); font-size: 32px; color: var(--accent); margin-bottom: 6px;
  }
  .ref-badge {
    display: inline-block; background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius-sm); padding: 6px 16px;
    font-family: var(--font-display); font-size: 20px; color: var(--muted);
    letter-spacing: 2px; margin-bottom: 16px;
  }
  .pin-display {
    background: var(--bg); border: 2px solid var(--accent);
    border-radius: var(--radius); padding: 16px; margin: 16px 0;
  }
  .pin-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .pin-number {
    font-family: var(--font-display); font-size: 48px; letter-spacing: 8px;
    color: var(--accent); line-height: 1;
  }
  .pin-hint { font-size: 11px; color: var(--muted); margin-top: 6px; }

  .wa-btn {
    width: 100%; padding: 13px; background: #25D366;
    color: white; border: none; border-radius: var(--radius);
    font-family: var(--font-body); font-size: 14px; font-weight: 600;
    cursor: pointer; transition: all .2s; margin-bottom: 8px;
  }
  .wa-btn:hover { background: #22c55e; }

  /* TRACK */
  .track-input-row { display: flex; gap: 10px; margin-bottom: 20px; }
  .track-input-row .form-input { flex: 1; }
  .find-btn {
    padding: 11px 20px; background: var(--accent); color: var(--bg);
    border: none; border-radius: var(--radius-sm);
    font-family: var(--font-display); font-size: 16px; cursor: pointer;
    transition: all .2s; white-space: nowrap;
  }
  .find-btn:hover { background: #e8ff30; }

  .not-found {
    text-align: center; padding: 32px;
    color: var(--muted); font-size: 14px;
  }
  .not-found-icon { font-size: 32px; margin-bottom: 8px; }

  /* STATUS STEPS */
  .steps {
    display: flex; align-items: center; justify-content: space-between;
    margin: 20px 0; position: relative;
  }
  .steps::before {
    content: ''; position: absolute; top: 14px; left: 14px; right: 14px;
    height: 2px; background: var(--border); z-index: 0;
  }
  .step { display: flex; flex-direction: column; align-items: center; gap: 4px; z-index: 1; }
  .step-dot {
    width: 28px; height: 28px; border-radius: 50%;
    background: var(--surface2); border: 2px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; transition: all .3s;
  }
  .step.done .step-dot { background: var(--accent); border-color: var(--accent); color: var(--bg); }
  .step.active .step-dot { background: var(--accent2); border-color: var(--accent2); color: white; animation: pulse 1.5s infinite; }
  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255,107,53,0.4); }
    50% { box-shadow: 0 0 0 6px rgba(255,107,53,0); }
  }
  .step-name { font-size: 9px; color: var(--muted); text-align: center; }
  .step.done .step-name, .step.active .step-name { color: var(--text); }

  /* ORDER DETAIL CARD */
  .order-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); overflow: hidden;
  }
  .order-card-header {
    background: var(--surface2); padding: 14px 16px;
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid var(--border);
  }
  .order-ref { font-family: var(--font-display); font-size: 18px; letter-spacing: 1px; }
  .status-chip {
    font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 20px;
    text-transform: uppercase; letter-spacing: 1px;
  }
  .status-pending { background: rgba(255,200,0,0.15); color: #ffc800; }
  .status-confirmed { background: rgba(212,255,0,0.15); color: var(--accent); }
  .status-paid { background: rgba(68,204,119,0.15); color: var(--success); }
  .status-delivered { background: rgba(68,204,119,0.25); color: var(--success); }
  .status-cancelled { background: rgba(255,68,68,0.15); color: var(--danger); }

  .order-detail-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 0;
  }
  .detail-item {
    padding: 12px 16px; border-bottom: 1px solid var(--border);
  }
  .detail-item:nth-child(odd) { border-right: 1px solid var(--border); }
  .detail-key { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 3px; }
  .detail-val { font-size: 13px; font-weight: 500; color: var(--text); }

  .order-footer {
    padding: 14px 16px; display: flex; justify-content: space-between; align-items: center;
  }
  .order-total { font-family: var(--font-display); font-size: 24px; color: var(--accent); }
  .lock-note { font-size: 11px; color: var(--muted); }

  /* ADMIN */
  .admin-lock {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; min-height: 60vh; gap: 20px; text-align: center;
  }
  .admin-lock-icon { font-size: 48px; margin-bottom: 4px; }
  .admin-lock-title { font-family: var(--font-display); font-size: 28px; color: var(--text); }
  .admin-lock-sub { font-size: 13px; color: var(--muted); }
  .pin-input-row { display: flex; gap: 8px; }
  .pin-input {
    width: 160px; background: var(--surface); border: 2px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-family: var(--font-display); font-size: 28px; letter-spacing: 6px;
    padding: 10px 16px; outline: none; text-align: center;
    transition: border-color .2s;
  }
  .pin-input:focus { border-color: var(--accent); }
  .unlock-btn {
    padding: 10px 20px; background: var(--accent); color: var(--bg);
    border: none; border-radius: var(--radius-sm);
    font-family: var(--font-display); font-size: 16px; cursor: pointer;
    transition: all .2s;
  }
  .unlock-btn:hover { background: #e8ff30; }

  /* STATS */
  .stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 10px; margin-bottom: 20px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius-sm); padding: 14px 12px; text-align: center;
  }
  .stat-val { font-family: var(--font-display); font-size: 26px; color: var(--accent); line-height: 1; }
  .stat-label { font-size: 10px; color: var(--muted); margin-top: 3px; text-transform: uppercase; letter-spacing: 1px; }

  /* FILTER TABS */
  .filter-row { display: flex; gap: 6px; margin-bottom: 16px; overflow-x: auto; padding-bottom: 4px; }
  .filter-tab {
    padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 500;
    border: 1.5px solid var(--border); background: var(--surface);
    color: var(--muted); cursor: pointer; transition: all .2s; white-space: nowrap;
  }
  .filter-tab:hover { color: var(--text); border-color: #555; }
  .filter-tab.active { background: var(--accent); color: var(--bg); border-color: var(--accent); font-weight: 600; }

  /* ADMIN ORDERS */
  .admin-order-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); margin-bottom: 10px; overflow: hidden;
    transition: border-color .2s;
  }
  .admin-order-card:hover { border-color: #444; }
  .admin-order-head {
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px 16px; cursor: pointer;
  }
  .admin-order-left { display: flex; align-items: center; gap: 10px; }
  .admin-ref { font-family: var(--font-display); font-size: 16px; letter-spacing: 1px; }
  .admin-name { font-size: 13px; color: var(--muted); }
  .admin-order-right { display: flex; align-items: center; gap: 8px; }
  .admin-price { font-family: var(--font-display); font-size: 16px; color: var(--accent); }
  .chevron { font-size: 12px; color: var(--muted); transition: transform .2s; }
  .chevron.open { transform: rotate(180deg); }

  .admin-order-body {
    border-top: 1px solid var(--border); padding: 14px 16px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
  }
  .admin-detail { font-size: 12px; }
  .admin-detail-key { color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
  .admin-detail-val { color: var(--text); margin-top: 2px; }

  .status-select {
    width: 100%; background: var(--surface2); border: 1.5px solid var(--border);
    color: var(--text); font-family: var(--font-body); font-size: 13px;
    padding: 8px 12px; border-radius: var(--radius-sm); outline: none;
    margin-top: 10px; cursor: pointer; transition: border-color .2s;
  }
  .status-select:focus { border-color: var(--accent); }

  /* ACTION ROW */
  .action-row { display: flex; gap: 10px; margin-bottom: 16px; }
  .action-btn {
    flex: 1; padding: 10px; background: var(--surface2);
    border: 1.5px solid var(--border); color: var(--text);
    border-radius: var(--radius-sm); font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all .2s; text-align: center;
  }
  .action-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* ADD ORDER FORM */
  .add-form {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px; margin-bottom: 16px;
    animation: slideDown .2s ease;
  }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .add-form-title { font-family: var(--font-display); font-size: 20px; margin-bottom: 16px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  /* VERIFY PIN */
  .verify-row { display: flex; gap: 8px; margin-bottom: 16px; }
  .verify-result {
    padding: 12px 16px; border-radius: var(--radius-sm);
    font-size: 13px; font-weight: 500; margin-bottom: 12px;
  }
  .verify-ok { background: rgba(68,204,119,0.12); color: var(--success); border: 1px solid rgba(68,204,119,0.3); }
  .verify-fail { background: rgba(255,68,68,0.12); color: var(--danger); border: 1px solid rgba(255,68,68,0.3); }

  .empty-state {
    text-align: center; padding: 48px 20px; color: var(--muted);
  }
  .empty-icon { font-size: 40px; margin-bottom: 10px; }

  @media (max-width: 400px) {
    .stats-grid { grid-template-columns: 1fr 1fr; }
    .pack-grid { grid-template-columns: 1fr; }
    .form-row { grid-template-columns: 1fr; }
  }
`;

// STATUS CONFIG
const STATUS_STEPS = [
  { key: "pending", icon: "⏳", label: "Ordered" },
  { key: "confirmed", icon: "✓", label: "Confirmed" },
  { key: "paid", icon: "💳", label: "Paid" },
  { key: "delivered", icon: "📦", label: "Delivered" },
];
const STATUS_ORDER = ["pending", "confirmed", "paid", "delivered", "cancelled"];

function getStepState(stepKey, orderStatus) {
  if (orderStatus === "cancelled") return "done";
  const stepIdx = STATUS_ORDER.indexOf(stepKey);
  const orderIdx = STATUS_ORDER.indexOf(orderStatus);
  if (stepIdx < orderIdx) return "done";
  if (stepIdx === orderIdx) return "active";
  return "";
}

// ─── ORDER PAGE ─────────────────────────────────────────────────────────────
function OrderPage({ orders, setOrders }) {
  const [pack, setPack] = useState(null);
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState(null);
  const [errors, setErrors] = useState({});
  const [placed, setPlaced] = useState(null);

  const packData = pack ? PACKS[pack] : null;
  const total = packData ? packData.price * qty : 0;

  const validate = () => {
    const e = {};
    if (!pack) e.pack = "Please select a pack";
    if (!name.trim()) e.name = "Name required";
    if (!whatsapp.trim()) e.whatsapp = "WhatsApp number required";
    if (!school.trim()) e.school = "School required";
    if (!grade) e.grade = "Grade required";
    if (!date) e.date = "Delivery date required";
    if (!payment) e.payment = "Payment method required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const newOrder = {
      id: Date.now(),
      ref: generateRef(orders),
      pin: generatePin(),
      pack, packName: packData.name, packPrice: packData.price,
      qty, total,
      name: name.trim(), whatsapp: whatsapp.trim(),
      school: school.trim(), grade, date, note: note.trim(),
      payment, status: "pending",
      createdAt: new Date().toISOString(),
    };
    const updated = [...orders, newOrder];
    setOrders(updated);
    saveOrders(updated);
    setPlaced(newOrder);
  };

  const resetForm = () => {
    setPack(null); setQty(1); setName(""); setWhatsapp(""); setSchool("");
    setGrade(""); setDate(""); setNote(""); setPayment(null); setErrors({});
    setPlaced(null);
  };

  const waMessage = placed
    ? `Hello! I just placed an order with The Study Snack Bru! 🎉\n\nRef: ${placed.ref}\nPIN: ${placed.pin}\nPack: ${placed.packName}\nTotal: R${placed.total}\nDelivery: ${placed.date}\n\nKeeping this safe! 💪`
    : "";

  if (placed) return (
    <div className="container">
      <div style={{ height: 24 }} />
      <div className="success-card">
        <div className="success-check">✓</div>
        <div className="success-title">ORDER PLACED!</div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 12 }}>
          Pack confirmed 🎉 Save your PIN — you'll need it to track and collect your order.
        </p>
        <div className="ref-badge">{placed.ref}</div>
        <div className="pin-display">
          <div className="pin-label">🔐 Your Order PIN</div>
          <div className="pin-number">{placed.pin}</div>
          <div className="pin-hint">Use this to track your order & collect your pack.<br />Don't share it until you've received your order.</div>
        </div>
        <button className="wa-btn" onClick={() => {
          window.open(`https://wa.me/?text=${encodeURIComponent(waMessage)}`);
        }}>💬 Save to my WhatsApp</button>
        <button className="btn-secondary" onClick={resetForm}>Place Another Order</button>
      </div>
    </div>
  );

  return (
    <div className="container">
      <div className="section-label">Choose Your Pack</div>
      <div className="pack-grid">
        {Object.entries(PACKS).map(([key, p]) => (
          <div
            key={key}
            className={`pack-card${pack === key ? " selected" : ""}`}
            onClick={() => { setPack(key); setErrors(e => ({ ...e, pack: null })); }}
          >
            <div className="pack-badge">✓ SELECTED</div>
            <div className="pack-price">R{p.price}</div>
            <div className="pack-name">{p.name}</div>
            <div className="pack-tagline">"{p.tagline}"</div>
            <ul className="pack-items">{p.items.map((i, x) => <li key={x}>{i}</li>)}</ul>
          </div>
        ))}
      </div>
      {errors.pack && <div className="error-msg" style={{ marginTop: 6 }}>⚠ {errors.pack}</div>}

      <div className="section-label">Your Details</div>
      <div style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: "10px 14px", fontSize: 12, color: "var(--muted)", marginBottom: 16, borderLeft: "3px solid var(--accent)" }}>
        🔐 You'll get a unique 6-digit PIN after ordering. Use it to track and collect your pack.
      </div>

      <div className="form-group">
        <label className="form-label">Full Name</label>
        <input className={`form-input${errors.name ? " error" : ""}`} value={name} onChange={e => { setName(e.target.value); setErrors(x => ({ ...x, name: null })); }} placeholder="Your full name" />
        {errors.name && <div className="error-msg">⚠ {errors.name}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">WhatsApp Number</label>
        <input className={`form-input${errors.whatsapp ? " error" : ""}`} value={whatsapp} onChange={e => { setWhatsapp(e.target.value); setErrors(x => ({ ...x, whatsapp: null })); }} placeholder="e.g. 0812345678" type="tel" />
        {errors.whatsapp && <div className="error-msg">⚠ {errors.whatsapp}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">School Name</label>
        <input className={`form-input${errors.school ? " error" : ""}`} value={school} onChange={e => { setSchool(e.target.value); setErrors(x => ({ ...x, school: null })); }} placeholder="Your school" />
        {errors.school && <div className="error-msg">⚠ {errors.school}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">Grade / Class</label>
        <select className={`form-input${errors.grade ? " error" : ""}`} value={grade} onChange={e => { setGrade(e.target.value); setErrors(x => ({ ...x, grade: null })); }}>
          <option value="">Select your grade</option>
          {["Grade 8","Grade 9","Grade 10","Grade 11","Grade 12"].map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        {errors.grade && <div className="error-msg">⚠ {errors.grade}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">Delivery Date Needed</label>
        <input className={`form-input${errors.date ? " error" : ""}`} type="date" value={date} min={new Date().toISOString().split("T")[0]} onChange={e => { setDate(e.target.value); setErrors(x => ({ ...x, date: null })); }} />
        {errors.date && <div className="error-msg">⚠ {errors.date}</div>}
      </div>

      <div className="form-group">
        <label className="form-label">Quantity</label>
        <div className="qty-row">
          <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
          <div className="qty-val">{qty}</div>
          <button className="qty-btn" onClick={() => setQty(q => q + 1)}>+</button>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Special Request (optional)</label>
        <input className="form-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Any special requests?" />
      </div>

      <div className="section-label">Payment Method</div>
      <div className="pay-grid">
        {[
          { key: "card", icon: "💳", name: "Card", sub: "Yoco tap" },
          { key: "eft", icon: "📲", name: "EFT", sub: "PayShap" },
          { key: "cash", icon: "💵", name: "Cash", sub: "On delivery" },
        ].map(p => (
          <div key={p.key} className={`pay-card${payment === p.key ? " selected" : ""}`}
            onClick={() => { setPayment(p.key); setErrors(x => ({ ...x, payment: null })); }}>
            <div className="pay-icon">{p.icon}</div>
            <div className="pay-name">{p.name}</div>
            <div className="pay-sub">{p.sub}</div>
          </div>
        ))}
      </div>
      {errors.payment && <div className="error-msg" style={{ marginTop: 6 }}>⚠ {errors.payment}</div>}

      <div className="summary-box">
        <div className="summary-row"><span>{packData?.name || "No pack selected"}</span><span>{packData ? `R${packData.price}` : "—"}</span></div>
        <div className="summary-row"><span>Quantity</span><span>× {qty}</span></div>
        <div className="summary-row"><span>Payment</span><span style={{ textTransform: "capitalize" }}>{payment || "—"}</span></div>
        <div className="summary-row total"><span>TOTAL</span><span>R{total}</span></div>
      </div>

      <button className="btn-primary" onClick={handleSubmit}>PLACE MY ORDER 🚀</button>
    </div>
  );
}

// ─── TRACK PAGE ──────────────────────────────────────────────────────────────
function TrackPage({ orders }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleFind = () => {
    const q = query.trim().toLowerCase();
    if (!q) return;
    const found = orders.find(o =>
      o.pin === q || o.ref.toLowerCase() === q
    );
    setResult(found || null);
    setSearched(true);
  };

  return (
    <div className="container">
      <div style={{ height: 16 }} />
      <div className="section-label">Track Your Order</div>
      <div className="track-input-row">
        <input
          className="form-input"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleFind()}
          placeholder="Enter your 6-digit PIN or ref like SB-0001"
        />
        <button className="find-btn" onClick={handleFind}>FIND</button>
      </div>

      {searched && !result && (
        <div className="not-found">
          <div className="not-found-icon">🔍</div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Order Not Found</div>
          <div style={{ fontSize: 12 }}>Double-check your PIN or ref number.</div>
        </div>
      )}

      {result && (
        <div>
          <div className="steps">
            {STATUS_STEPS.map(s => {
              const state = getStepState(s.key, result.status);
              return (
                <div key={s.key} className={`step${state ? " " + state : ""}`}>
                  <div className="step-dot">{state === "done" ? "✓" : s.icon}</div>
                  <div className="step-name">{s.label}</div>
                </div>
              );
            })}
          </div>

          <div className="order-card">
            <div className="order-card-header">
              <div className="order-ref">{result.ref}</div>
              <div className={`status-chip status-${result.status}`}>{result.status.toUpperCase()}</div>
            </div>
            <div className="order-detail-grid">
              {[
                { k: "Pack", v: result.packName },
                { k: "Delivery Date", v: result.date },
                { k: "Name", v: result.name },
                { k: "School", v: result.school },
                { k: "Grade", v: result.grade },
                { k: "Payment", v: result.payment?.toUpperCase() },
              ].map(({ k, v }) => (
                <div key={k} className="detail-item">
                  <div className="detail-key">{k}</div>
                  <div className="detail-val">{v}</div>
                </div>
              ))}
            </div>
            <div className="order-footer">
              <div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 2 }}>Total</div>
                <div className="order-total">R{result.total}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 2 }}>🔐 Your PIN</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: 4, color: "var(--accent)" }}>{result.pin}</div>
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center", marginTop: 10 }}>
            🔒 View only — only The Study Snack Bru can update your order status
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
function AdminPage({ orders, setOrders }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [filter, setFilter] = useState("all");
  const [verifyPin, setVerifyPin] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", whatsapp: "", school: "", grade: "", pack: "", qty: 1, payment: "cash", date: "", note: "" });

  const handleUnlock = () => {
    if (pinInput === ADMIN_PIN) { setUnlocked(true); setPinError(false); }
    else { setPinError(true); setPinInput(""); }
  };

  const updateStatus = (id, status) => {
    const updated = orders.map(o => o.id === id ? { ...o, status } : o);
    setOrders(updated);
    saveOrders(updated);
  };

  const handleVerify = () => {
    const found = orders.find(o => o.pin === verifyPin.trim());
    setVerifyResult(found ? { ok: true, order: found } : { ok: false });
  };

  const handleExportCSV = () => {
    const headers = ["Ref","PIN","Name","WhatsApp","School","Grade","Pack","Qty","Total","Payment","Date","Status","Notes","Created"];
    const rows = orders.map(o => [
      o.ref, o.pin, o.name, o.whatsapp, o.school, o.grade,
      o.packName, o.qty, o.total, o.payment, o.date, o.status,
      o.note || "", new Date(o.createdAt).toLocaleDateString("en-ZA")
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csv = [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `studybru-orders-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  const handleWASummary = () => {
    const pending = orders.filter(o => o.status === "pending").length;
    const paid = orders.filter(o => o.status === "paid").length;
    const revenue = orders.reduce((s, o) => s + (o.status !== "cancelled" ? o.total : 0), 0);
    const msg = `📊 *StudyBru Order Summary*\n\nTotal orders: ${orders.length}\nPending: ${pending}\nPaid: ${paid}\nRevenue: R${revenue}\n\nGenerated: ${new Date().toLocaleString("en-ZA")}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const handleAddOrder = () => {
    const { name, whatsapp, school, grade, pack, date } = addForm;
    if (!name || !whatsapp || !school || !grade || !pack || !date) return;
    const packData = PACKS[pack];
    const newOrder = {
      id: Date.now(), ref: generateRef(orders), pin: generatePin(),
      pack, packName: packData.name, packPrice: packData.price,
      qty: Number(addForm.qty), total: packData.price * Number(addForm.qty),
      name, whatsapp, school, grade, date,
      note: addForm.note, payment: addForm.payment, status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    const updated = [...orders, newOrder];
    setOrders(updated); saveOrders(updated);
    setShowAdd(false);
    setAddForm({ name: "", whatsapp: "", school: "", grade: "", pack: "", qty: 1, payment: "cash", date: "", note: "" });
  };

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
    done: orders.filter(o => o.status === "delivered").length,
  };

  if (!unlocked) return (
    <div className="container">
      <div className="admin-lock">
        <div className="admin-lock-icon">🔐</div>
        <div className="admin-lock-title">ADMIN ACCESS</div>
        <div className="admin-lock-sub">Enter your admin PIN to continue</div>
        <div className="pin-input-row">
          <input
            className="pin-input" type="password" maxLength={4}
            value={pinInput} onChange={e => setPinInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleUnlock()}
            placeholder="••••"
          />
          <button className="unlock-btn" onClick={handleUnlock}>UNLOCK 🔓</button>
        </div>
        {pinError && <div style={{ color: "var(--danger)", fontSize: 13 }}>❌ Wrong PIN — try again</div>}
      </div>
    </div>
  );

  return (
    <div className="container">
      <div style={{ height: 16 }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>ORDERS</div>
        <button
          onClick={() => { setUnlocked(false); setPinInput(""); }}
          style={{ background: "none", border: "1.5px solid var(--border)", color: "var(--muted)", padding: "5px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer" }}
        >🔒 Lock</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-val">{stats.total}</div><div className="stat-label">Total</div></div>
        <div className="stat-card"><div className="stat-val">{stats.pending}</div><div className="stat-label">Pending</div></div>
        <div className="stat-card"><div className="stat-val" style={{ fontSize: 18 }}>R{stats.revenue}</div><div className="stat-label">Revenue</div></div>
        <div className="stat-card"><div className="stat-val">{stats.done}</div><div className="stat-label">Done</div></div>
      </div>

      {/* VERIFY PIN */}
      <div className="section-label">Verify Customer PIN</div>
      <div className="verify-row">
        <input className="form-input" placeholder="Enter customer PIN" value={verifyPin} onChange={e => setVerifyPin(e.target.value)} onKeyDown={e => e.key === "Enter" && handleVerify()} />
        <button className="find-btn" onClick={handleVerify}>CHECK</button>
      </div>
      {verifyResult && (
        <div className={`verify-result ${verifyResult.ok ? "verify-ok" : "verify-fail"}`}>
          {verifyResult.ok
            ? `✅ Valid — ${verifyResult.order.name} | ${verifyResult.order.packName} | ${verifyResult.order.ref}`
            : "❌ Invalid PIN — no matching order found"}
        </div>
      )}

      {/* ACTIONS */}
      <div className="action-row">
        <button className="action-btn" onClick={handleExportCSV}>📊 Export CSV</button>
        <button className="action-btn" onClick={handleWASummary}>💬 Summary to WA</button>
        <button className="action-btn" onClick={() => setShowAdd(s => !s)}>+ Add Order</button>
      </div>

      {/* ADD ORDER FORM */}
      {showAdd && (
        <div className="add-form">
          <div className="add-form-title">+ Add Manual Order</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} placeholder="Name" />
            </div>
            <div className="form-group">
              <label className="form-label">WhatsApp</label>
              <input className="form-input" value={addForm.whatsapp} onChange={e => setAddForm(f => ({ ...f, whatsapp: e.target.value }))} placeholder="Number" />
            </div>
            <div className="form-group">
              <label className="form-label">School</label>
              <input className="form-input" value={addForm.school} onChange={e => setAddForm(f => ({ ...f, school: e.target.value }))} placeholder="School" />
            </div>
            <div className="form-group">
              <label className="form-label">Grade</label>
              <select className="form-input" value={addForm.grade} onChange={e => setAddForm(f => ({ ...f, grade: e.target.value }))}>
                <option value="">Select</option>
                {["Grade 8","Grade 9","Grade 10","Grade 11","Grade 12"].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Pack</label>
              <select className="form-input" value={addForm.pack} onChange={e => setAddForm(f => ({ ...f, pack: e.target.value }))}>
                <option value="">Select pack</option>
                <option value="survival">Survival Pack — R150</option>
                <option value="ace">Ace's Pack — R250</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Qty</label>
              <input className="form-input" type="number" min="1" value={addForm.qty} onChange={e => setAddForm(f => ({ ...f, qty: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Payment</label>
              <select className="form-input" value={addForm.payment} onChange={e => setAddForm(f => ({ ...f, payment: e.target.value }))}>
                <option value="cash">Cash on delivery</option>
                <option value="eft">EFT / PayShap</option>
                <option value="card">Card (Yoco)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Delivery Date</label>
              <input className="form-input" type="date" value={addForm.date} onChange={e => setAddForm(f => ({ ...f, date: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <input className="form-input" value={addForm.note} onChange={e => setAddForm(f => ({ ...f, note: e.target.value }))} placeholder="Any notes" />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" style={{ flex: 1 }} onClick={handleAddOrder}>SAVE ORDER</button>
            <button className="btn-secondary" style={{ flex: 1, marginTop: 0 }} onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="filter-row">
        {["all","pending","confirmed","paid","delivered","cancelled"].map(f => (
          <button key={f} className={`filter-tab${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)} {f === "all" ? `(${orders.length})` : `(${orders.filter(o => o.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div>No orders here yet</div>
        </div>
      ) : filtered.map(order => (
        <div key={order.id} className="admin-order-card">
          <div className="admin-order-head" onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
            <div className="admin-order-left">
              <div>
                <div className="admin-ref">{order.ref}</div>
                <div className="admin-name">{order.name} · {order.school}</div>
              </div>
            </div>
            <div className="admin-order-right">
              <div className={`status-chip status-${order.status}`}>{order.status}</div>
              <div className="admin-price">R{order.total}</div>
              <div className={`chevron${expanded === order.id ? " open" : ""}`}>▼</div>
            </div>
          </div>
          {expanded === order.id && (
            <div className="admin-order-body">
              {[
                { k: "Pack", v: order.packName },
                { k: "Qty", v: order.qty },
                { k: "WhatsApp", v: order.whatsapp },
                { k: "Grade", v: order.grade },
                { k: "Delivery Date", v: order.date },
                { k: "Payment", v: order.payment?.toUpperCase() },
                { k: "PIN", v: order.pin },
                { k: "Ordered", v: new Date(order.createdAt).toLocaleDateString("en-ZA") },
                ...(order.note ? [{ k: "Note", v: order.note }] : []),
              ].map(({ k, v }) => (
                <div key={k} className="admin-detail">
                  <div className="admin-detail-key">{k}</div>
                  <div className="admin-detail-val">{v}</div>
                </div>
              ))}
              <div style={{ gridColumn: "1 / -1" }}>
                <select className="status-select" value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
                  {STATUS_ORDER.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── ROOT APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("order");
  const [orders, setOrders] = useState(loadOrders);

  return (
    <>
      <style>{css}</style>
      <nav className="nav">
        <div className="nav-brand">STUDYBRU</div>
        <div className="nav-tabs">
          <button className={`nav-tab${tab === "order" ? " active" : ""}`} onClick={() => setTab("order")}>🛒 Order</button>
          <button className={`nav-tab${tab === "track" ? " active" : ""}`} onClick={() => setTab("track")}>📍 Track</button>
          <button className={`nav-tab${tab === "admin" ? " active" : ""}`} onClick={() => setTab("admin")}>⚙️ Admin</button>
        </div>
      </nav>

      {tab === "order" && (
        <div className="hero">
          <div className="hero-title">EXAM FUEL<br /><span>DELIVERED 💪</span></div>
          <div className="hero-sub">Study snacks delivered to your door</div>
        </div>
      )}

      {tab === "order" && <OrderPage orders={orders} setOrders={setOrders} />}
      {tab === "track" && <TrackPage orders={orders} />}
      {tab === "admin" && <AdminPage orders={orders} setOrders={setOrders} />}
    </>
  );
}
