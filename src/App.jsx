import { useState, useEffect } from "react";

const GOAL_KCAL_IN  = 2800;
const GOAL_KCAL_OUT = 1000;
const MACROS_GOAL   = { prot: 180, carbs: 280, fat: 70 };

const SPORTS = [
  { id: "fuerza",       emoji: "🏋️", label: "Fuerza",        base: 700 },
  { id: "running",      emoji: "👟", label: "Running",       base: 850 },
  { id: "trail",        emoji: "🏔️", label: "Trail Running", base: 950 },
  { id: "kitesurf",     emoji: "🪁", label: "Kitesurf",      base: 600 },
  { id: "surf",         emoji: "🏄", label: "Surf",          base: 500 },
  { id: "snowboard",    emoji: "🏂", label: "Snowboard",     base: 600 },
  { id: "ski-mo",       emoji: "⛷️", label: "Ski-Mo",        base: 950 },
  { id: "bici-enduro",  emoji: "⚡", label: "Bici Enduro E", base: 550 },
  { id: "bici-gravel",  emoji: "🚵", label: "Bici Gravel",   base: 750 },
  { id: "descanso",     emoji: "😴", label: "Descanso",      base: 0   },
];

const INTENSITY = [
  { id: "low",  label: "Baja",  mult: 0.7, color: "#4ADE80" },
  { id: "med",  label: "Media", mult: 1.0, color: "#FACC15" },
  { id: "high", label: "Alta",  mult: 1.3, color: "#F87171" },
];

const MEAL_CATS = ["Desayuno", "Almuerzo", "Cena", "Snack"];

const DEFAULT_FOODS = [
  { id: "f1",  name: "Tostadas con aguacate",     kcal: 320, prot: 7,  carbs: 38, fat: 16, cat: "Desayuno" },
  { id: "f2",  name: "Café solo",                 kcal: 5,   prot: 0,  carbs: 1,  fat: 0,  cat: "Desayuno" },
  { id: "f3",  name: "Café con leche vegetal",    kcal: 60,  prot: 2,  carbs: 9,  fat: 2,  cat: "Desayuno" },
  { id: "f4",  name: "Avena con plátano",         kcal: 380, prot: 12, carbs: 68, fat: 6,  cat: "Desayuno" },
  { id: "f5",  name: "Batido proteína",           kcal: 180, prot: 30, carbs: 8,  fat: 3,  cat: "Snack"    },
  { id: "f6",  name: "Arroz + legumbres",         kcal: 450, prot: 18, carbs: 78, fat: 5,  cat: "Almuerzo" },
  { id: "f7",  name: "Ensalada grande",           kcal: 220, prot: 6,  carbs: 18, fat: 12, cat: "Almuerzo" },
  { id: "f8",  name: "Pasta integral + tofu",     kcal: 520, prot: 24, carbs: 82, fat: 9,  cat: "Cena"     },
  { id: "f9",  name: "Hummus + crudités",         kcal: 200, prot: 8,  carbs: 20, fat: 10, cat: "Snack"    },
  { id: "f10", name: "Fruta (pieza)",             kcal: 80,  prot: 1,  carbs: 20, fat: 0,  cat: "Snack"    },
  { id: "f11", name: "Creatina (5g)",             kcal: 0,   prot: 0,  carbs: 0,  fat: 0,  cat: "Snack"    },
  { id: "f12", name: "Yogur de soja",             kcal: 120, prot: 10, carbs: 12, fat: 3,  cat: "Desayuno" },
  { id: "f13", name: "Lentejas guisadas",         kcal: 340, prot: 22, carbs: 52, fat: 4,  cat: "Cena"     },
  { id: "f14", name: "Salmón a la plancha",       kcal: 280, prot: 36, carbs: 0,  fat: 14, cat: "Cena"     },
  { id: "f15", name: "Pan integral (2 rebanadas)",kcal: 160, prot: 6,  carbs: 30, fat: 2,  cat: "Desayuno" },
];

const estimateProtein = (name, kcal) => {
  const n = name.toLowerCase();
  if (/proteína|protein|whey|caseína/.test(n))                                              return Math.round(kcal * 0.17);
  if (/pollo|pavo|atún|salmón|merluza|huevo|tofu|tempeh|soja|lenteja|garbanzo|edamame/.test(n)) return Math.round(kcal * 0.13);
  if (/queso|yogur|kéfir/.test(n))                                                          return Math.round(kcal * 0.09);
  if (/almendra|nuez|cacahuete|frutos secos/.test(n))                                       return Math.round(kcal * 0.07);
  if (/arroz|pasta|pan|avena|patata|cereales/.test(n))                                      return Math.round(kcal * 0.05);
  if (/fruta|zumo|bebida|café|té/.test(n))                                                  return Math.round(kcal * 0.01);
  return Math.round(kcal * 0.06);
};

// ── Storage: window.storage con fallback a localStorage ──────────────────────
const todayKey = () => new Date().toISOString().slice(0, 10);

const store = {
  async get(key) {
    try {
      if (window.storage) {
        const r = await window.storage.get(key);
        return r ? JSON.parse(r.value) : null;
      }
    } catch {}
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
  },
  async set(key, val) {
    try { if (window.storage) await window.storage.set(key, JSON.stringify(val)); } catch {}
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  },
  async list(prefix) {
    try {
      if (window.storage) {
        const r = await window.storage.list(prefix);
        return r?.keys || [];
      }
    } catch {}
    try {
      return Object.keys(localStorage).filter(k => k.startsWith(prefix));
    } catch { return []; }
  },
};

async function loadDay(date) {
  return await store.get(`funu:day:${date}`);
}
async function saveDay(d) {
  await store.set(`funu:day:${d.date}`, d);
}
async function loadFoods() {
  const r = await store.get("funu:foods");
  return r || DEFAULT_FOODS;
}
async function saveFoods(foods) {
  await store.set("funu:foods", foods);
}
async function loadHistory() {
  try {
    const keys = await store.list("funu:day:");
    const days = await Promise.all(keys.map(k => store.get(k.replace("funu:day:", "funu:day:").startsWith("funu:day:") ? k.replace(/^funu:day:/, "") : k).catch(() => null)));
    // fallback: keys might be full key or just date
    const results = [];
    for (const k of keys) {
      try {
        const key = k.startsWith("funu:day:") ? k.replace("funu:day:", "") : k;
        const d = await loadDay(key);
        if (d) results.push(d);
      } catch {}
    }
    return results.sort((a, b) => b.date.localeCompare(a.date));
  } catch { return []; }
}

const emptyDay   = () => ({ date: todayKey(), weight: "", sessions: [], meals: [] });
const sumKcalOut = (s) => s.reduce((a, x) => a + (x.kcal || 0), 0);
const sumKcalIn  = (m) => m.reduce((a, x) => a + (x.kcal || 0), 0);
const sumMacro   = (m, k) => m.reduce((a, x) => a + (Number(x[k]) || 0), 0);

// ── Styles ────────────────────────────────────────────────────────────────────
const st = {
  card:  { background: "#111827", borderRadius: 16, padding: 16, marginBottom: 12 },
  label: { color: "#6B7280", fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: "0 0 10px" },
  row:   { display: "flex", alignItems: "center", justifyContent: "space-between" },
  input: { width: "100%", background: "#1F2937", color: "white", borderRadius: 12, padding: "10px 14px", fontSize: 13, border: "none", outline: "none", boxSizing: "border-box" },
  btn:   (ok) => ({ background: ok ? "white" : "#374151", color: ok ? "#111" : "#6B7280", borderRadius: 12, padding: "13px 0", fontWeight: 700, fontSize: 14, border: "none", cursor: ok ? "pointer" : "default", width: "100%" }),
  pill:  (active) => ({ padding: "5px 12px", borderRadius: 20, border: "none", background: active ? "white" : "#1F2937", color: active ? "#111" : "#9CA3AF", fontSize: 12, fontWeight: 600, cursor: "pointer", flexShrink: 0 }),
};

// ── Components ────────────────────────────────────────────────────────────────
function MacroBar({ label, value, goal, color }) {
  const pct = Math.min((value / goal) * 100, 100);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ ...st.row, fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: "#9CA3AF" }}>{label}</span>
        <span style={{ color: "white", fontWeight: 600 }}>{value}<span style={{ color: "#6B7280" }}>/{goal}g</span></span>
      </div>
      <div style={{ height: 6, background: "#374151", borderRadius: 9999 }}>
        <div style={{ height: 6, width: `${pct}%`, background: color, borderRadius: 9999, transition: "width 0.4s" }} />
      </div>
    </div>
  );
}

function BalanceRing({ kcalIn, kcalOut }) {
  const net = kcalIn - kcalOut;
  const color = net >= 0 ? "#4ADE80" : "#F87171";
  const pct = Math.min(Math.abs(net) / 800 * 100, 100);
  const r = 44, cx = 56, cy = 56, circ = 2 * Math.PI * r;
  return (
    <svg width="112" height="112">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1F2937" strokeWidth="8" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${(circ * pct) / 100} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`} />
      <text x={cx} y={cy - 6} textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">{net > 0 ? "+" : ""}{net}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#9CA3AF" fontSize="9">kcal netas</text>
      <text x={cx} y={cy + 22} textAnchor="middle" fill={color} fontSize="9" fontWeight="bold">{net >= 0 ? "SUPERÁVIT" : "DÉFICIT"}</text>
    </svg>
  );
}

function Overlay({ onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "flex-end", zIndex: 50 }} onClick={onClose}>
      <div style={{ background: "#111827", borderRadius: "24px 24px 0 0", width: "100%", maxWidth: 520, margin: "0 auto", padding: "20px 20px 36px", maxHeight: "88vh", overflowY: "auto" }}
        onClick={e => e.stopPropagation()}>
        <div style={{ width: 40, height: 4, background: "#4B5563", borderRadius: 9999, margin: "0 auto 18px" }} />
        {children}
      </div>
    </div>
  );
}

function SessionModal({ onSave, onClose }) {
  const [type, setType]           = useState("fuerza");
  const [intensity, setIntensity] = useState("med");
  const [duration, setDuration]   = useState(60);
  const [notes, setNotes]         = useState("");

  const sport = SPORTS.find(x => x.id === type) || SPORTS[0];
  const intObj = INTENSITY.find(x => x.id === intensity) || INTENSITY[1];
  const kcal = Math.round((sport.base / 60) * duration * intObj.mult);

  return (
    <Overlay onClose={onClose}>
      <p style={{ color: "white", fontWeight: 700, fontSize: 17, margin: "0 0 14px" }}>Nueva sesión</p>

      <p style={st.label}>Deporte</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6, marginBottom: 14 }}>
        {SPORTS.map(sp => (
          <button key={sp.id} onClick={() => setType(sp.id)}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "7px 3px", borderRadius: 12, border: `2px solid ${type === sp.id ? "white" : "#374151"}`, background: type === sp.id ? "#1F2937" : "transparent", cursor: "pointer" }}>
            <span style={{ fontSize: 16 }}>{sp.emoji}</span>
            <span style={{ color: type === sp.id ? "white" : "#9CA3AF", fontSize: 9, marginTop: 2, textAlign: "center", lineHeight: 1.2 }}>{sp.label}</span>
          </button>
        ))}
      </div>

      <p style={st.label}>Intensidad</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {INTENSITY.map(i => (
          <button key={i.id} onClick={() => setIntensity(i.id)}
            style={{ flex: 1, padding: "8px 0", borderRadius: 12, border: "none", background: intensity === i.id ? i.color : "#1F2937", color: intensity === i.id ? "#111" : "#9CA3AF", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
            {i.label}
          </button>
        ))}
      </div>

      <p style={{ ...st.label, margin: "0 0 8px" }}>Duración: <span style={{ color: "white" }}>{duration} min</span></p>
      <input type="range" min={15} max={240} step={15} value={duration} onChange={e => setDuration(+e.target.value)}
        style={{ width: "100%", marginBottom: 14, accentColor: "white" }} />

      <div style={{ background: "#1F2937", borderRadius: 12, padding: "10px 14px", ...st.row, marginBottom: 12 }}>
        <span style={{ color: "#9CA3AF", fontSize: 13 }}>Gasto estimado</span>
        <span style={{ color: "#F87171", fontWeight: 700, fontSize: 20 }}>{kcal} kcal</span>
      </div>

      <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notas opcionales…"
        style={{ ...st.input, marginBottom: 14 }} />

      <button onClick={() => { onSave({ type, intensity, duration, notes, kcal }); onClose(); }} style={st.btn(true)}>
        Guardar sesión
      </button>
    </Overlay>
  );
}

function MealModal({ foods, onSave, onSaveFoodAndAdd, onClose }) {
  const [mode, setMode]     = useState("library");
  const [search, setSearch] = useState("");
  const [cat, setCat]       = useState("Desayuno");
  const [name, setName]     = useState("");
  const [kcal, setKcal]     = useState("");
  const [prot, setProt]     = useState("");
  const [carbs, setCarbs]   = useState("");
  const [fat, setFat]       = useState("");
  const [newCat, setNewCat] = useState("Desayuno");

  const filtered = foods.filter(f => f.cat === cat && f.name.toLowerCase().includes(search.toLowerCase()));
  const valid = name.trim() && kcal;

  const autoEstimate = (val) => {
    if (name && !prot) setProt(String(estimateProtein(name, +val)));
  };

  return (
    <Overlay onClose={onClose}>
      <div style={{ display: "flex", background: "#0F172A", borderRadius: 12, padding: 3, marginBottom: 16, gap: 3 }}>
        {[["library", "📋 Mis alimentos"], ["new", "➕ Nuevo"]].map(([id, lbl]) => (
          <button key={id} onClick={() => setMode(id)}
            style={{ flex: 1, padding: "7px 0", borderRadius: 9, border: "none", background: mode === id ? "white" : "transparent", color: mode === id ? "#111" : "#6B7280", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
            {lbl}
          </button>
        ))}
      </div>

      {mode === "library" && (
        <>
          <div style={{ display: "flex", gap: 6, marginBottom: 12, overflowX: "auto", paddingBottom: 4 }}>
            {MEAL_CATS.map(c => <button key={c} onClick={() => setCat(c)} style={st.pill(cat === c)}>{c}</button>)}
          </div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar…"
            style={{ ...st.input, marginBottom: 12 }} />
          {filtered.length === 0
            ? <p style={{ color: "#4B5563", fontSize: 13, textAlign: "center", padding: "16px 0" }}>Sin resultados — crea uno nuevo →</p>
            : filtered.map(f => (
              <button key={f.id} onClick={() => { onSave(f); onClose(); }}
                style={{ ...st.row, background: "#1F2937", borderRadius: 12, padding: "12px 14px", border: "none", cursor: "pointer", width: "100%", marginBottom: 8 }}>
                <div style={{ textAlign: "left" }}>
                  <p style={{ color: "white", fontWeight: 600, fontSize: 13, margin: 0 }}>{f.name}</p>
                  <p style={{ color: "#6B7280", fontSize: 11, margin: "2px 0 0" }}>P:{f.prot}g · C:{f.carbs}g · G:{f.fat}g</p>
                </div>
                <span style={{ color: "#4ADE80", fontWeight: 700, fontSize: 14, marginLeft: 10 }}>{f.kcal} kcal</span>
              </button>
            ))
          }
        </>
      )}

      {mode === "new" && (
        <>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nombre del alimento *"
            style={{ ...st.input, marginBottom: 10 }} />
          <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
            {MEAL_CATS.map(c => <button key={c} onClick={() => setNewCat(c)} style={st.pill(newCat === c)}>{c}</button>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            {[
              { label: "Kcal *", val: kcal, set: (v) => { setKcal(v); autoEstimate(v); }, color: "#FB923C" },
              { label: `Proteína (g)${prot ? "" : " ≈ auto"}`, val: prot, set: setProt, color: "#60A5FA" },
              { label: "Carbos (g)", val: carbs, set: setCarbs, color: "#FACC15" },
              { label: "Grasa (g)", val: fat, set: setFat, color: "#F472B6" },
            ].map(({ label, val, set, color }) => (
              <div key={label}>
                <p style={{ color, fontSize: 11, margin: "0 0 4px" }}>{label}</p>
                <input type="number" value={val} onChange={e => set(e.target.value)} placeholder="0" style={st.input} />
              </div>
            ))}
          </div>
          <p style={{ color: "#4B5563", fontSize: 11, margin: "0 0 14px" }}>💡 Proteína se estima sola si la dejas vacía</p>
          <button disabled={!valid} onClick={() => {
            const food = {
              id: `f_${Date.now()}`,
              name: name.trim(), kcal: +kcal,
              prot:  +prot  || estimateProtein(name, +kcal),
              carbs: +carbs || 0,
              fat:   +fat   || 0,
              cat: newCat,
            };
            onSaveFoodAndAdd(food);
            onClose();
          }} style={st.btn(valid)}>
            Guardar y añadir al diario
          </button>
        </>
      )}
    </Overlay>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab]             = useState("hoy");
  const [day, setDay]             = useState(null);
  const [history, setHistory]     = useState([]);
  const [foods, setFoods]         = useState(DEFAULT_FOODS);
  const [loading, setLoading]     = useState(true);
  const [showSession, setShowSession] = useState(false);
  const [showMeal, setShowMeal]   = useState(false);
  const [saved, setSaved]         = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [stored, storedFoods, hist] = await Promise.all([
          loadDay(todayKey()),
          loadFoods(),
          loadHistory(),
        ]);
        setDay(stored || emptyDay());
        if (storedFoods) setFoods(storedFoods);
        setHistory(hist);
      } catch (e) {
        console.error(e);
        setDay(emptyDay());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

  const persist = async (updated) => {
    setDay(updated);
    try { await saveDay(updated); flash(); } catch {}
    try { const hist = await loadHistory(); setHistory(hist); } catch {}
  };

  const addSession    = (s) => persist({ ...day, sessions: [...day.sessions, s] });
  const removeSession = (i) => persist({ ...day, sessions: day.sessions.filter((_, j) => j !== i) });
  const addMeal       = (m) => persist({ ...day, meals: [...day.meals, { ...m, addedAt: Date.now() }] });
  const removeMeal    = (i) => persist({ ...day, meals: day.meals.filter((_, j) => j !== i) });

  const saveFoodAndAdd = async (food) => {
    if (!foods.some(f => f.name.toLowerCase() === food.name.toLowerCase())) {
      const updated = [...foods, food];
      setFoods(updated);
      try { await saveFoods(updated); } catch {}
    }
    addMeal(food);
  };

  if (loading || !day) return (
    <div style={{ minHeight: "100vh", background: "#030712", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#4B5563", fontSize: 14 }}>Cargando Funu…</p>
    </div>
  );

  const kcalOut = sumKcalOut(day.sessions);
  const kcalIn  = sumKcalIn(day.meals);
  const prot    = sumMacro(day.meals, "prot");
  const carbs   = sumMacro(day.meals, "carbs");
  const fat     = sumMacro(day.meals, "fat");

  return (
    <div style={{ minHeight: "100vh", background: "#030712", color: "white", fontFamily: "system-ui,sans-serif", maxWidth: 520, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ padding: "28px 20px 12px" }}>
        <div style={st.row}>
          <div>
            <p style={{ color: "#4B5563", fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: 0 }}>Diario Definición</p>
            <h1 style={{ color: "white", fontSize: 24, fontWeight: 900, margin: "2px 0 0", letterSpacing: -1 }}>
              FUNU <span style={{ color: "#374151", fontWeight: 400, fontSize: 13 }}>{day.date}</span>
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {saved && <span style={{ color: "#4ADE80", fontSize: 11 }}>✓</span>}
            <input type="number" value={day.weight} onChange={e => persist({ ...day, weight: e.target.value })}
              placeholder="kg"
              style={{ width: 56, background: "#1F2937", color: "white", textAlign: "center", borderRadius: 12, padding: "7px 0", fontSize: 14, border: "none", outline: "none" }} />
          </div>
        </div>
        <div style={{ display: "flex", background: "#111827", borderRadius: 14, padding: 4, marginTop: 14, gap: 4 }}>
          {[["hoy", "Hoy"], ["historial", "Historial"]].map(([id, lbl]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{ flex: 1, padding: "8px 0", borderRadius: 10, border: "none", background: tab === id ? "white" : "transparent", color: tab === id ? "#111" : "#6B7280", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* HOY */}
      {tab === "hoy" && (
        <div style={{ padding: "0 20px 100px" }}>

          {/* Balance */}
          <div style={{ ...st.card, display: "flex", alignItems: "center", gap: 14 }}>
            <BalanceRing kcalIn={kcalIn} kcalOut={kcalOut} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { lbl: "Ingeridas", val: kcalIn,  goal: GOAL_KCAL_IN,  color: "#4ADE80" },
                { lbl: "Quemadas",  val: kcalOut, goal: GOAL_KCAL_OUT, color: "#F87171" },
              ].map(({ lbl, val, goal, color }) => (
                <div key={lbl} style={{ background: "#1F2937", borderRadius: 12, padding: "10px 12px" }}>
                  <p style={{ color: "#9CA3AF", fontSize: 11, margin: "0 0 2px" }}>{lbl}</p>
                  <p style={{ color, fontWeight: 700, fontSize: 18, margin: 0 }}>{val} <span style={{ color: "#4B5563", fontWeight: 400, fontSize: 11 }}>/ {goal}</span></p>
                  <div style={{ height: 4, background: "#374151", borderRadius: 9999, marginTop: 5 }}>
                    <div style={{ height: 4, width: `${Math.min(val / goal * 100, 100)}%`, background: color, borderRadius: 9999 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Macros */}
          <div style={st.card}>
            <p style={st.label}>Macros</p>
            <MacroBar label="Proteína"      value={prot}  goal={MACROS_GOAL.prot}  color="#60A5FA" />
            <MacroBar label="Carbohidratos" value={carbs} goal={MACROS_GOAL.carbs} color="#FACC15" />
            <MacroBar label="Grasa"         value={fat}   goal={MACROS_GOAL.fat}   color="#F472B6" />
          </div>

          {/* Entrenos */}
          <div style={st.card}>
            <div style={{ ...st.row, marginBottom: 10 }}>
              <p style={{ ...st.label, margin: 0 }}>Entrenos</p>
              <button onClick={() => setShowSession(true)}
                style={{ background: "#1F2937", color: "white", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 12, cursor: "pointer" }}>
                + Añadir
              </button>
            </div>
            {day.sessions.length === 0 && <p style={{ color: "#4B5563", fontSize: 13, textAlign: "center", padding: "10px 0" }}>Sin sesiones hoy</p>}
            {day.sessions.map((session, i) => {
              const sp = SPORTS.find(x => x.id === session.type) || SPORTS[0];
              const it = INTENSITY.find(x => x.id === session.intensity) || INTENSITY[1];
              return (
                <div key={i} style={{ ...st.row, background: "#1F2937", borderRadius: 12, padding: "10px 12px", marginBottom: 7 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{sp.emoji}</span>
                    <div>
                      <p style={{ color: "white", fontWeight: 600, fontSize: 13, margin: 0 }}>{sp.label} <span style={{ color: "#6B7280", fontWeight: 400, fontSize: 12 }}>{session.duration}min · {it.label}</span></p>
                      {session.notes && <p style={{ color: "#4B5563", fontSize: 11, margin: 0 }}>{session.notes}</p>}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: "#F87171", fontWeight: 700, fontSize: 13 }}>{session.kcal} kcal</span>
                    <button onClick={() => removeSession(i)} style={{ color: "#4B5563", background: "none", border: "none", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Alimentación */}
          <div style={st.card}>
            <div style={{ ...st.row, marginBottom: 10 }}>
              <p style={{ ...st.label, margin: 0 }}>Alimentación</p>
              <button onClick={() => setShowMeal(true)}
                style={{ background: "#1F2937", color: "white", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 12, cursor: "pointer" }}>
                + Añadir
              </button>
            </div>
            {day.meals.length === 0 && <p style={{ color: "#4B5563", fontSize: 13, textAlign: "center", padding: "10px 0" }}>Sin comidas registradas</p>}
            {day.meals.map((m, i) => (
              <div key={i} style={{ ...st.row, background: "#1F2937", borderRadius: 12, padding: "10px 12px", marginBottom: 7 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: "white", fontWeight: 600, fontSize: 13, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</p>
                  <p style={{ color: "#4B5563", fontSize: 11, margin: 0 }}>P:{m.prot}g · C:{m.carbs}g · G:{m.fat}g</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 8 }}>
                  <span style={{ color: "#4ADE80", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{m.kcal} kcal</span>
                  <button onClick={() => removeMeal(i)} style={{ color: "#4B5563", background: "none", border: "none", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HISTORIAL */}
      {tab === "historial" && (
        <div style={{ padding: "0 20px 100px" }}>
          {history.length === 0
            ? <p style={{ color: "#4B5563", textAlign: "center", padding: "48px 0", fontSize: 14 }}>No hay días registrados aún.</p>
            : history.map(d => {
                const kIn = sumKcalIn(d.meals), kOut = sumKcalOut(d.sessions), net = kIn - kOut;
                return (
                  <div key={d.date} style={{ ...st.card, ...st.row }}>
                    <div>
                      <p style={{ color: "white", fontWeight: 700, fontSize: 14, margin: 0 }}>{d.date}</p>
                      <p style={{ color: "#4B5563", fontSize: 12, margin: "2px 0 0" }}>
                        {d.sessions.length} sesión{d.sessions.length !== 1 ? "es" : ""}{d.weight ? ` · ${d.weight} kg` : ""}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ color: net >= 0 ? "#4ADE80" : "#F87171", fontWeight: 900, fontSize: 20, margin: 0 }}>{net > 0 ? "+" : ""}{net}</p>
                      <p style={{ color: "#4B5563", fontSize: 11, margin: 0 }}>↑{kIn} ↓{kOut}</p>
                    </div>
                  </div>
                );
              })
          }
        </div>
      )}

      {showSession && <SessionModal onSave={addSession} onClose={() => setShowSession(false)} />}
      {showMeal && <MealModal foods={foods} onSave={addMeal} onSaveFoodAndAdd={saveFoodAndAdd} onClose={() => setShowMeal(false)} />}
    </div>
  );
}
