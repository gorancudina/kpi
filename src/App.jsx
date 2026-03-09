import { useState, useEffect, useMemo, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from "recharts";

// --- Telco process names mapped to IDs ---
const PROCESS_NAMES = {
  "019bdac8": "SIM Card Activation",
  "019bdac9": "Number Portability Request",
  "019bdad9": "Invoice Generation – Postpaid",
  "019bdad5": "Credit Limit Check",
  "019bdab2": "Contract Termination",
  "019bdabd": "Roaming Service Enable",
  "019bdabe": "Bundle Upgrade Processing",
  "019bdabf": "Prepaid Top-Up Reconciliation",
  "019bda80": "CRM Account Sync",
  "019bdac3": "Network Fault Ticket Creation",
  "019bdadb": "Monthly Bill Dispatch",
  "019bdadc": "Direct Debit Collection",
  "019bdade": "KYC Document Verification",
  "019bdadf": "Churn Risk Scoring",
  "019bdae0": "IMEI Blacklist Check",
  "019bdae1": "Service Order Fulfilment",
  "019bdae2": "Tariff Plan Migration",
  "019bdae3": "Dunning Letter Generation",
  "019bdb10": "Invoice Dispute Resolution",
  "019bdb11": "Wholesale Billing Reconciliation",
  "019bdb12": "Fibre Installation Scheduling",
  "019bdb13": "SLA Breach Notification",
  "019bdb20": "Regulatory Report – HAKOM",
  "019bdb40": "Number Inventory Replenishment",
  "019bdb41": "Fraud Alert Processing",
  "019bdb4c_r1": "Revenue Assurance Audit",
  "019bdb4c_r2": "Revenue Assurance Audit",
  "019bdb4c_r3": "Partner Settlement Export",
  "019bdb4c_r4": "Partner Settlement Export",
  "019bdb4c_r5": "Partner Settlement Export",
};

const RAW_DATA = [
  { processId: "019bdac8",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: 8.11 },
  { processId: "019bdac9",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: 20.63 },
  { processId: "019bdad9",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: 2.28, aht_process_avg: 11.61 },
  { processId: "019bdad5",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: 27.8 },
  { processId: "019bdab2",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: null },
  { processId: "019bdabd",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: null },
  { processId: "019bdabe",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: null },
  { processId: "019bdabf",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: 9.94 },
  { processId: "019bda80",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: null },
  { processId: "019bdac3",    date: "2026-01-20", received: 0, processed: 0, failed: 0, run_sec: null,  aht_item_avg: null, aht_process_avg: 6.15 },
  { processId: "019bdadb",    date: "2026-01-20", received: 2, processed: 2, failed: 0, run_sec: 23.11, aht_item_avg: 2.62, aht_process_avg: 11.2 },
  { processId: "019bdadc",    date: "2026-01-20", received: 2, processed: 1, failed: 1, run_sec: 21.5,  aht_item_avg: 3.1,  aht_process_avg: 10.5 },
  { processId: "019bdade",    date: "2026-01-20", received: 3, processed: 3, failed: 0, run_sec: 28.4,  aht_item_avg: 2.9,  aht_process_avg: 9.8 },
  { processId: "019bdadf",    date: "2026-01-20", received: 2, processed: 2, failed: 0, run_sec: 19.3,  aht_item_avg: 2.4,  aht_process_avg: 8.9 },
  { processId: "019bdae0",    date: "2026-01-20", received: 3, processed: 2, failed: 1, run_sec: 24.6,  aht_item_avg: 3.3,  aht_process_avg: 12.1 },
  { processId: "019bdae1",    date: "2026-01-20", received: 2, processed: 1, failed: 1, run_sec: 22.0,  aht_item_avg: 2.8,  aht_process_avg: 11.5 },
  { processId: "019bdae2",    date: "2026-01-20", received: 3, processed: 3, failed: 0, run_sec: 31.2,  aht_item_avg: 2.5,  aht_process_avg: 10.2 },
  { processId: "019bdae3",    date: "2026-01-20", received: 2, processed: 2, failed: 0, run_sec: 18.9,  aht_item_avg: 2.2,  aht_process_avg: 9.1 },
  { processId: "019bdb10",    date: "2026-02-05", received: 3, processed: 2, failed: 1, run_sec: 15.89, aht_item_avg: 3.39, aht_process_avg: 10.19 },
  { processId: "019bdb11",    date: "2026-02-05", received: 3, processed: 2, failed: 1, run_sec: 16.5,  aht_item_avg: 3.2,  aht_process_avg: 10.8 },
  { processId: "019bdb12",    date: "2026-02-05", received: 3, processed: 3, failed: 0, run_sec: 14.2,  aht_item_avg: 2.9,  aht_process_avg: 9.5 },
  { processId: "019bdb13",    date: "2026-02-05", received: 3, processed: 1, failed: 2, run_sec: 17.1,  aht_item_avg: 4.1,  aht_process_avg: 11.3 },
  { processId: "019bdb20",    date: "2026-02-06", received: 3, processed: 1, failed: 2, run_sec: null,  aht_item_avg: 1.37, aht_process_avg: 4.12 },
  { processId: "019bdb40",    date: "2026-03-02", received: 3, processed: 2, failed: 1, run_sec: 14.68, aht_item_avg: 3.4,  aht_process_avg: 10.22 },
  { processId: "019bdb41",    date: "2026-03-02", received: 3, processed: 2, failed: 1, run_sec: 15.1,  aht_item_avg: 3.2,  aht_process_avg: 9.8 },
  { processId: "019bdb4c_r1", date: "2026-03-03", received: 3, processed: 2, failed: 1, run_sec: 13.27, aht_item_avg: 3.06, aht_process_avg: 9.18 },
  { processId: "019bdb4c_r2", date: "2026-03-03", received: 3, processed: 2, failed: 1, run_sec: 13.5,  aht_item_avg: 2.9,  aht_process_avg: 8.8 },
  { processId: "019bdb4c_r3", date: "2026-03-05", received: 3, processed: 1, failed: 2, run_sec: null,  aht_item_avg: 2.72, aht_process_avg: 8.16 },
  { processId: "019bdb4c_r4", date: "2026-03-05", received: 3, processed: 1, failed: 2, run_sec: null,  aht_item_avg: 2.8,  aht_process_avg: 8.4 },
  { processId: "019bdb4c_r5", date: "2026-03-05", received: 3, processed: 2, failed: 1, run_sec: null,  aht_item_avg: 2.6,  aht_process_avg: 7.9 },
];

// Unique processes (by name, collapsing duplicates)
const UNIQUE_PROCESSES = [...new Map(
  RAW_DATA.map(r => [r.processId, { id: r.processId, name: PROCESS_NAMES[r.processId] || r.processId }])
).values()].sort((a, b) => a.name.localeCompare(b.name));

const ALL_IDS = UNIQUE_PROCESSES.map(p => p.id);
const ALL_DATES = [...new Set(RAW_DATA.map(r => r.date))].sort();
const MIN_DATE = ALL_DATES[0];
const MAX_DATE = ALL_DATES[ALL_DATES.length - 1];
const PIE_COLORS = ["#22d3a8", "#f43f5e"];
const TABS = ["Pregled", "Vremenska crta", "AHT Analiza", "Detalji runova"];

function buildDailyAgg(data) {
  const agg = {};
  data.forEach(r => {
    if (!agg[r.date]) agg[r.date] = { date: r.date, received: 0, processed: 0, failed: 0, rs: [], ai: [], ap: [] };
    const d = agg[r.date];
    d.received += r.received; d.processed += r.processed; d.failed += r.failed;
    if (r.run_sec) d.rs.push(r.run_sec);
    if (r.aht_item_avg) d.ai.push(r.aht_item_avg);
    if (r.aht_process_avg) d.ap.push(r.aht_process_avg);
  });
  const avg = arr => arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : null;
  return Object.values(agg).sort((a, b) => a.date.localeCompare(b.date)).map(d => ({
    date: d.date.slice(5),
    received: d.received, processed: d.processed, failed: d.failed,
    success_rate: d.received > 0 ? +(d.processed / d.received * 100).toFixed(1) : null,
    avg_run_sec: avg(d.rs),
    avg_aht_item: avg(d.ai),
    avg_aht_process: avg(d.ap),
  }));
}

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2035", border: "1px solid #2d3d5e", borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "monospace" }}>
      <div style={{ color: "#8b9ab5", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.color }}>{p.name}: <strong>{typeof p.value === "number" ? p.value.toFixed(2) : p.value}</strong></div>)}
    </div>
  );
};

const StatCard = ({ label, value, sub, accent }) => (
  <div style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${accent}33`, borderRadius: 12, padding: "20px 24px", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", background: accent, borderRadius: "12px 0 0 12px" }} />
    <div style={{ color: "#8b9ab5", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 32, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: "#f0f4ff", lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ color: accent, fontSize: 12, marginTop: 6 }}>{sub}</div>}
  </div>
);

// --- Searchable multi-select dropdown ---
function ProcessDropdown({ allProcesses, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = allProcesses.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOne = id => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange(next);
  };

  const allSelected = selected.size === allProcesses.length;

  const label = allSelected
    ? "Svi procesi"
    : selected.size === 0
    ? "Nijedan proces"
    : selected.size === 1
    ? allProcesses.find(p => selected.has(p.id))?.name
    : `${selected.size} procesa odabrano`;

  return (
    <div ref={ref} style={{ position: "relative", minWidth: 280 }}>
      {/* Trigger */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: "100%", background: "#131f36", border: `1px solid ${open ? "#22d3a8" : "#2d3d5e"}`,
          borderRadius: 8, color: allSelected ? "#8b9ab5" : "#f0f4ff",
          padding: "8px 12px", fontSize: 12, fontFamily: "monospace",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          cursor: "pointer", transition: "border-color 0.15s", gap: 8,
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ color: "#5a6a85", flexShrink: 0 }}>{open ? "▲" : "▼"}</span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0,
          background: "#131f36", border: "1px solid #2d3d5e", borderRadius: 8,
          zIndex: 100, boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          maxHeight: 320, display: "flex", flexDirection: "column",
        }}>
          {/* Search */}
          <div style={{ padding: "10px 12px", borderBottom: "1px solid #1e2d4a" }}>
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pretraži proces…"
              style={{
                width: "100%", background: "#0d1526", border: "1px solid #2d3d5e",
                borderRadius: 6, color: "#f0f4ff", padding: "6px 10px",
                fontSize: 12, fontFamily: "monospace", outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          {/* Select all / clear */}
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1e2d4a" }}>
            <button onClick={() => onChange(new Set(allProcesses.map(p => p.id)))} style={{ flex: 1, background: "none", border: "none", color: "#22d3a8", padding: "7px 12px", fontSize: 11, cursor: "pointer", borderRight: "1px solid #1e2d4a" }}>
              ✓ Odaberi sve
            </button>
            <button onClick={() => onChange(new Set())} style={{ flex: 1, background: "none", border: "none", color: "#f43f5e", padding: "7px 12px", fontSize: 11, cursor: "pointer" }}>
              ✕ Očisti sve
            </button>
          </div>

          {/* List */}
          <div style={{ overflowY: "auto", flex: 1 }}>
            {filtered.length === 0 && (
              <div style={{ padding: "14px 12px", color: "#3d5070", fontSize: 12 }}>Nema rezultata</div>
            )}
            {filtered.map(p => {
              const isSelected = selected.has(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => toggleOne(p.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 12px", cursor: "pointer",
                    background: isSelected ? "rgba(34,211,168,0.07)" : "transparent",
                    borderBottom: "1px solid #0d1526",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = isSelected ? "rgba(34,211,168,0.12)" : "rgba(255,255,255,0.04)"}
                  onMouseLeave={e => e.currentTarget.style.background = isSelected ? "rgba(34,211,168,0.07)" : "transparent"}
                >
                  <div style={{
                    width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                    border: `2px solid ${isSelected ? "#22d3a8" : "#2d3d5e"}`,
                    background: isSelected ? "#22d3a8" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s",
                  }}>
                    {isSelected && <span style={{ color: "#0d1526", fontSize: 10, fontWeight: 700 }}>✓</span>}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: isSelected ? "#f0f4ff" : "#8b9ab5" }}>{p.name}</div>
                    <div style={{ fontSize: 10, color: "#3d5070" }}>{p.id.slice(0, 12)}…</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [dateFrom, setDateFrom] = useState(MIN_DATE);
  const [dateTo, setDateTo] = useState(MAX_DATE);
  const [selectedIds, setSelectedIds] = useState(new Set(ALL_IDS));

  useEffect(() => {
    setMounted(true);
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400;500&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const applyPreset = p => {
    if (p === "all")  { setDateFrom(MIN_DATE); setDateTo(MAX_DATE); }
    if (p === "jan")  { setDateFrom("2026-01-01"); setDateTo("2026-01-31"); }
    if (p === "feb")  { setDateFrom("2026-02-01"); setDateTo("2026-02-28"); }
    if (p === "mar")  { setDateFrom("2026-03-01"); setDateTo("2026-03-31"); }
  };

  const resetAll = () => { setSelectedIds(new Set(ALL_IDS)); setDateFrom(MIN_DATE); setDateTo(MAX_DATE); };

  const filtered = useMemo(() =>
    RAW_DATA.filter(r => r.date >= dateFrom && r.date <= dateTo && selectedIds.has(r.processId)),
    [dateFrom, dateTo, selectedIds]
  );

  const timeline = useMemo(() => buildDailyAgg(filtered), [filtered]);

  const totalReceived  = filtered.reduce((s, r) => s + r.received, 0);
  const totalProcessed = filtered.reduce((s, r) => s + r.processed, 0);
  const totalFailed    = filtered.reduce((s, r) => s + r.failed, 0);
  const ahtItems       = filtered.filter(r => r.aht_item_avg).map(r => r.aht_item_avg);
  const avgAhtItem     = ahtItems.length ? +(ahtItems.reduce((a, b) => a + b, 0) / ahtItems.length).toFixed(2) : 0;
  const runSecs        = filtered.filter(r => r.run_sec).map(r => r.run_sec);
  const avgRunSec      = runSecs.length ? +(runSecs.reduce((a, b) => a + b, 0) / runSecs.length).toFixed(2) : 0;
  const ahtProcs       = filtered.filter(r => r.aht_process_avg).map(r => r.aht_process_avg);
  const avgAhtProc     = ahtProcs.length ? +(ahtProcs.reduce((a, b) => a + b, 0) / ahtProcs.length).toFixed(2) : 0;
  const sr             = totalReceived > 0 ? +(totalProcessed / totalReceived * 100).toFixed(1) : 0;
  const isFiltered     = selectedIds.size < ALL_IDS.length || dateFrom !== MIN_DATE || dateTo !== MAX_DATE;
  const pieData        = [{ name: "Obrađeno", value: totalProcessed }, { name: "Neuspješno", value: totalFailed }];
  const scatter        = filtered.filter(r => r.aht_item_avg && r.aht_process_avg).map(r => ({ x: +r.aht_item_avg, y: +r.aht_process_avg, date: r.date, name: PROCESS_NAMES[r.processId] || r.processId }));

  const brd = "1px solid #1e2d4a";
  const card = { background: "rgba(255,255,255,0.03)", border: brd, borderRadius: 12, padding: 20 };
  const sec = { fontSize: 11, letterSpacing: 2, color: "#8b9ab5", textTransform: "uppercase", marginBottom: 16 };

  const presetActive = preset => {
    if (preset === "all") return dateFrom === MIN_DATE && dateTo === MAX_DATE;
    if (preset === "jan") return dateFrom === "2026-01-01" && dateTo === "2026-01-31";
    if (preset === "feb") return dateFrom === "2026-02-01" && dateTo === "2026-02-28";
    if (preset === "mar") return dateFrom === "2026-03-01" && dateTo === "2026-03-31";
    return false;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d1526", color: "#f0f4ff", fontFamily: "'DM Mono', monospace", paddingBottom: 40, opacity: mounted ? 1 : 0, transition: "opacity 0.4s" }}>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg,#111d35,#0d1526)", borderBottom: brd, padding: "24px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#22d3a8", textTransform: "uppercase", marginBottom: 6 }}>ROBOTIQ.AI · KPI PLATFORMA</div>
          <div style={{ fontSize: 24, fontFamily: "'Syne',sans-serif", fontWeight: 800 }}>Process Performance Dashboard</div>
          <div style={{ fontSize: 11, color: "#5a6a85", marginTop: 4 }}>
            {dateFrom} — {dateTo} · <span style={{ color: isFiltered ? "#f59e0b" : "#5a6a85" }}>{filtered.length} zapisa</span> · {selectedIds.size}/{ALL_IDS.length} procesa
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {isFiltered && (
            <button onClick={resetAll} style={{ background: "rgba(245,158,11,0.1)", border: "1px solid #f59e0b44", borderRadius: 6, color: "#f59e0b", padding: "6px 14px", fontSize: 10, cursor: "pointer", letterSpacing: 1 }}>
              ✕ RESET
            </button>
          )}
          <div style={{ background: sr >= 75 ? "rgba(34,211,168,0.1)" : "rgba(244,63,94,0.1)", border: `1px solid ${sr >= 75 ? "#22d3a8" : "#f43f5e"}44`, borderRadius: 8, padding: "8px 18px", textAlign: "center" }}>
            <div style={{ fontSize: 28, fontFamily: "'Syne',sans-serif", fontWeight: 800, color: sr >= 75 ? "#22d3a8" : "#f43f5e" }}>{sr}%</div>
            <div style={{ fontSize: 10, color: "#8b9ab5", letterSpacing: 1 }}>SUCCESS RATE</div>
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div style={{ background: "#0b1220", borderBottom: brd, padding: "14px 32px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>

          {/* Period label */}
          <div style={{ fontSize: 10, color: "#5a6a85", letterSpacing: 2, textTransform: "uppercase", flexShrink: 0 }}>Period</div>

          {/* Date inputs */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="date" value={dateFrom} min={MIN_DATE} max={dateTo}
              onChange={e => setDateFrom(e.target.value)}
              style={{ background: "#131f36", border: "1px solid #2d3d5e", borderRadius: 6, color: "#f0f4ff", padding: "6px 10px", fontSize: 12, fontFamily: "monospace", colorScheme: "dark" }} />
            <span style={{ color: "#3d5070" }}>—</span>
            <input type="date" value={dateTo} min={dateFrom} max={MAX_DATE}
              onChange={e => setDateTo(e.target.value)}
              style={{ background: "#131f36", border: "1px solid #2d3d5e", borderRadius: 6, color: "#f0f4ff", padding: "6px 10px", fontSize: 12, fontFamily: "monospace", colorScheme: "dark" }} />
          </div>

          {/* Presets */}
          <div style={{ display: "flex", gap: 4 }}>
            {[["all","Sve"], ["jan","Sij"], ["feb","Velj"], ["mar","Ožu"]].map(([k, l]) => (
              <button key={k} onClick={() => applyPreset(k)} style={{
                background: presetActive(k) ? "rgba(96,165,250,0.15)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${presetActive(k) ? "#60a5fa" : "#1e2d4a"}`,
                borderRadius: 6, color: presetActive(k) ? "#60a5fa" : "#8b9ab5",
                padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: "monospace",
              }}>{l}</button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ width: 1, height: 28, background: "#1e2d4a", flexShrink: 0 }} />

          {/* Process label */}
          <div style={{ fontSize: 10, color: "#5a6a85", letterSpacing: 2, textTransform: "uppercase", flexShrink: 0 }}>Proces</div>

          {/* Dropdown */}
          <ProcessDropdown
            allProcesses={UNIQUE_PROCESSES}
            selected={selectedIds}
            onChange={setSelectedIds}
          />
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", gap: 2, padding: "16px 32px 0", borderBottom: brd }}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} style={{
            background: tab === i ? "rgba(34,211,168,0.1)" : "transparent",
            border: "none", borderBottom: tab === i ? "2px solid #22d3a8" : "2px solid transparent",
            color: tab === i ? "#22d3a8" : "#5a6a85", padding: "10px 20px",
            cursor: "pointer", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", transition: "all 0.2s",
          }}>{t}</button>
        ))}
      </div>

      <div style={{ padding: "28px 32px" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#3d5070" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>∅</div>
            <div style={{ fontSize: 13 }}>Nema podataka za odabrane filtere.</div>
            <button onClick={resetAll} style={{ marginTop: 16, background: "rgba(34,211,168,0.1)", border: "1px solid #22d3a844", borderRadius: 6, color: "#22d3a8", padding: "8px 16px", fontSize: 11, cursor: "pointer" }}>Reset filtera</button>
          </div>
        ) : (
          <>
            {/* TAB 0 – PREGLED */}
            {tab === 0 && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
                  <StatCard label="Ukupno primljeno" value={totalReceived} sub="itema u periodu" accent="#60a5fa" />
                  <StatCard label="Obrađeno" value={totalProcessed} sub={`${sr}% success rate`} accent="#22d3a8" />
                  <StatCard label="Neuspješno" value={totalFailed} sub={totalReceived > 0 ? `${+(totalFailed/totalReceived*100).toFixed(1)}% error rate` : "—"} accent="#f43f5e" />
                  <StatCard label="Avg AHT / item" value={`${avgAhtItem}s`} sub={`Avg run: ${avgRunSec}s`} accent="#a78bfa" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <div style={card}>
                    <div style={sec}>Volumen po datumu</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={timeline} barCategoryGap="30%">
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                        <XAxis dataKey="date" tick={{ fill: "#5a6a85", fontSize: 10 }} />
                        <YAxis tick={{ fill: "#5a6a85", fontSize: 10 }} />
                        <Tooltip content={<TT />} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="received"  name="Primljeno"   fill="#3b5bdb" radius={[4,4,0,0]} />
                        <Bar dataKey="processed" name="Obrađeno"    fill="#22d3a8" radius={[4,4,0,0]} />
                        <Bar dataKey="failed"    name="Neuspješno"  fill="#f43f5e" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={card}>
                    <div style={sec}>Distribucija ishoda</div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                      <ResponsiveContainer width="60%" height={220}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                            {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                          </Pie>
                          <Tooltip content={<TT />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div>
                        {pieData.map((d, i) => (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                            <div style={{ width: 12, height: 12, borderRadius: 3, background: PIE_COLORS[i] }} />
                            <div>
                              <div style={{ fontSize: 11, color: "#8b9ab5" }}>{d.name}</div>
                              <div style={{ fontSize: 22, fontFamily: "'Syne',sans-serif", fontWeight: 700, color: PIE_COLORS[i] }}>{d.value}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1 – TIMELINE */}
            {tab === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={card}>
                  <div style={sec}>Success Rate trend (%)</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={timeline.filter(d => d.success_rate !== null)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                      <XAxis dataKey="date" tick={{ fill: "#5a6a85", fontSize: 11 }} />
                      <YAxis domain={[0,100]} tick={{ fill: "#5a6a85", fontSize: 11 }} unit="%" />
                      <Tooltip content={<TT />} />
                      <Line type="monotone" dataKey="success_rate" name="Success Rate" stroke="#22d3a8" strokeWidth={2.5} dot={{ r: 5, fill: "#22d3a8" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div style={card}>
                  <div style={sec}>Run trajanje (sek) — trend</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={timeline.filter(d => d.avg_run_sec)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                      <XAxis dataKey="date" tick={{ fill: "#5a6a85", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#5a6a85", fontSize: 11 }} unit="s" />
                      <Tooltip content={<TT />} />
                      <Line type="monotone" dataKey="avg_run_sec" name="Avg run_sec" stroke="#60a5fa" strokeWidth={2.5} dot={{ r: 5, fill: "#60a5fa" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* TAB 2 – AHT */}
            {tab === 2 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <StatCard label="Avg AHT item"    value={`${avgAhtItem}s`} sub="prosječno po itemu"    accent="#22d3a8" />
                  <StatCard label="Avg AHT process" value={`${avgAhtProc}s`} sub="prosječno po procesu" accent="#a78bfa" />
                </div>
                <div style={card}>
                  <div style={sec}>AHT trend (item vs. process)</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={timeline.filter(d => d.avg_aht_item || d.avg_aht_process)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                      <XAxis dataKey="date" tick={{ fill: "#5a6a85", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#5a6a85", fontSize: 11 }} unit="s" />
                      <Tooltip content={<TT />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="avg_aht_item"    name="AHT item (avg)"    stroke="#22d3a8" strokeWidth={2.5} dot={{ r: 5 }} connectNulls />
                      <Line type="monotone" dataKey="avg_aht_process" name="AHT process (avg)" stroke="#a78bfa" strokeWidth={2.5} dot={{ r: 5 }} connectNulls />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div style={card}>
                  <div style={sec}>AHT item vs. AHT process (scatter po runu)</div>
                  <div style={{ fontSize: 10, color: "#3d5070", marginBottom: 14 }}>Svaka točka = jedan run. Idealno: niska vrijednost na obje osi.</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                      <XAxis dataKey="x" name="AHT item" type="number" tick={{ fill: "#5a6a85", fontSize: 11 }} label={{ value: "AHT item (s)", fill: "#5a6a85", fontSize: 10, position: "insideBottom", offset: -2 }} />
                      <YAxis dataKey="y" name="AHT process" type="number" tick={{ fill: "#5a6a85", fontSize: 11 }} />
                      <ZAxis range={[40, 80]} />
                      <Tooltip cursor={{ strokeDasharray: "3 3" }} content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0]?.payload;
                        return (
                          <div style={{ background: "#1a2035", border: "1px solid #2d3d5e", borderRadius: 8, padding: "8px 12px", fontSize: 11, fontFamily: "monospace" }}>
                            <div style={{ color: "#f0f4ff", marginBottom: 4 }}>{d?.name}</div>
                            <div style={{ color: "#8b9ab5" }}>{d?.date}</div>
                            <div style={{ color: "#22d3a8" }}>AHT item: {d?.x}s</div>
                            <div style={{ color: "#a78bfa" }}>AHT process: {d?.y}s</div>
                          </div>
                        );
                      }} />
                      <Scatter data={scatter} fill="#f59e0b" opacity={0.8} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* TAB 3 – DETALJI */}
            {tab === 3 && (
              <div>
                <div style={{ marginBottom: 12, fontSize: 11, color: "#5a6a85" }}>
                  {filtered.filter(r => r.received > 0).length} runova s volumenom
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead>
                      <tr style={{ borderBottom: brd }}>
                        {["Datum","Proces","Primljeno","Obrađeno","Neuspješno","Success %","run_sec","AHT item","AHT proc"].map((h, i) => (
                          <th key={i} style={{ padding: "10px 12px", textAlign: "left", color: "#5a6a85", fontWeight: 400, letterSpacing: 1, fontSize: 10, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.filter(r => r.received > 0).sort((a, b) => a.date.localeCompare(b.date)).map((r, i) => {
                        const s = r.received > 0 ? +(r.processed / r.received * 100).toFixed(0) : null;
                        return (
                          <tr key={i} style={{ borderBottom: "1px solid #131f36", background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                            <td style={{ padding: "10px 12px", color: "#8b9ab5", whiteSpace: "nowrap" }}>{r.date.slice(5)}</td>
                            <td style={{ padding: "10px 12px", color: "#f0f4ff", maxWidth: 200 }}>
                              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{PROCESS_NAMES[r.processId] || r.processId}</div>
                              <div style={{ fontSize: 10, color: "#3d5070" }}>{r.processId.slice(0,12)}…</div>
                            </td>
                            <td style={{ padding: "10px 12px" }}>{r.received}</td>
                            <td style={{ padding: "10px 12px", color: "#22d3a8", fontWeight: 600 }}>{r.processed}</td>
                            <td style={{ padding: "10px 12px", color: r.failed > 0 ? "#f43f5e" : "#5a6a85" }}>{r.failed}</td>
                            <td style={{ padding: "10px 12px" }}>
                              {s !== null ? <span style={{ background: s >= 80 ? "rgba(34,211,168,0.15)" : s >= 50 ? "rgba(245,158,11,0.15)" : "rgba(244,63,94,0.15)", color: s >= 80 ? "#22d3a8" : s >= 50 ? "#f59e0b" : "#f43f5e", padding: "2px 8px", borderRadius: 4, fontSize: 11, whiteSpace: "nowrap" }}>{s}%</span> : "—"}
                            </td>
                            <td style={{ padding: "10px 12px", color: "#8b9ab5" }}>{r.run_sec ? r.run_sec.toFixed(1) : "—"}</td>
                            <td style={{ padding: "10px 12px", color: "#a78bfa" }}>{r.aht_item_avg ?? "—"}</td>
                            <td style={{ padding: "10px 12px", color: "#f59e0b" }}>{r.aht_process_avg ?? "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
