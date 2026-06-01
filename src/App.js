import { useState, useMemo, useEffect, useCallback } from "react";

// ── Data ─────────────────────────────────────────────────────────
const INITIAL_LEADS = [
  { id: 1,  name: "Markaz International School",         phone: "+91 85890 11630", email: "",          stage: "New",       priority: "High",   notes: "⚠️ Shares number with Markazul Uloom — verify before calling", contactPerson: "",               lastContact: "" },
  { id: 2,  name: "Markazul Uloom",                      phone: "+91 85890 11630", email: "",          stage: "New",       priority: "High",   notes: "⚠️ Shares number with Markaz International — verify before calling", contactPerson: "",            lastContact: "" },
  { id: 3,  name: "Navabharath Model School",            phone: "",               email: "available", stage: "New",       priority: "Medium", notes: "📧 Email available — request it before calling",                contactPerson: "",               lastContact: "" },
  { id: 4,  name: "AWH Special School",                  phone: "+91 94960 00000", email: "",          stage: "New",       priority: "High",   notes: "♿ Specialized outreach approach required",                      contactPerson: "",               lastContact: "" },
  { id: 5,  name: "Kondotty Govt. Higher Secondary",     phone: "+91 94470 12345", email: "",          stage: "New",       priority: "High",   notes: "",                                                               contactPerson: "",               lastContact: "" },
  { id: 6,  name: "Al Aman English Medium School",       phone: "+91 97460 88800", email: "",          stage: "Contacted", priority: "Medium", notes: "",                                                               contactPerson: "Headmaster",     lastContact: "2024-01-15" },
  { id: 7,  name: "Holy Cross English Medium School",    phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 8,  name: "Kendriya Vidyalaya Kondotty",         phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 9,  name: "National Public School",              phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 10, name: "Bismillah English Medium School",     phone: "+91 94005 33210", email: "",          stage: "Qualified", priority: "High",   notes: "Very interested. Follow up with demo.",                          contactPerson: "Principal Farida", lastContact: "2024-01-18" },
  { id: 11, name: "Al Noor Public School",               phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 12, name: "Fathima Matha School",                phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 13, name: "Hilal English School",                phone: "+91 88912 44100", email: "",          stage: "New",       priority: "Medium", notes: "",                                                               contactPerson: "",               lastContact: "" },
  { id: 14, name: "St. Mary's English Medium School",    phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 15, name: "Thowheed English School",             phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 16, name: "MES English Medium School",           phone: "+91 97440 00210", email: "",          stage: "Contacted", priority: "High",   notes: "",                                                               contactPerson: "VP Rasheed",     lastContact: "2024-01-14" },
  { id: 17, name: "Al Rasheed Public School",            phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 18, name: "Safa Public School",                  phone: "+91 80890 77650", email: "",          stage: "New",       priority: "Medium", notes: "",                                                               contactPerson: "",               lastContact: "" },
  { id: 19, name: "Green Valley School",                 phone: "",               email: "",          stage: "New",       priority: "Low",    notes: "🔍 Research priority — no contact info",                         contactPerson: "",               lastContact: "" },
  { id: 20, name: "Sunrise Public School",               phone: "+91 96336 22100", email: "",          stage: "Converted", priority: "High",   notes: "✅ Onboarded! First batch starts Feb.",                          contactPerson: "Principal Anwar", lastContact: "2024-01-20" },
];

const STAGES    = ["New", "Contacted", "Qualified", "Converted", "Inactive"];
const PRIORITIES = ["High", "Medium", "Low"];
const STORAGE_KEY = "kondotty-crm-v1";

const STAGE_CFG = {
  New:       { color: "#60a5fa", bg: "rgba(96,165,250,0.12)",  dot: "#3b82f6" },
  Contacted: { color: "#fb923c", bg: "rgba(251,146,60,0.12)",  dot: "#f97316" },
  Qualified: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)", dot: "#8b5cf6" },
  Converted: { color: "#34d399", bg: "rgba(52,211,153,0.12)",  dot: "#10b981" },
  Inactive:  { color: "#94a3b8", bg: "rgba(148,163,184,0.10)", dot: "#64748b" },
};
const PRI_CFG = {
  High:   { color: "#f87171", icon: "▲" },
  Medium: { color: "#fbbf24", icon: "●" },
  Low:    { color: "#64748b", icon: "▼" },
};

// ── localStorage helpers ─────────────────────────────────────────
function loadLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveLeads(leads) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(leads)); } catch {}
}

// ── Modal ────────────────────────────────────────────────────────
function Modal({ lead, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ ...lead });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(6px)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:"#0f172a", border:"1px solid #1e293b", borderRadius:16, padding:28, width:"min(100%,500px)", boxShadow:"0 25px 60px rgba(0,0,0,0.6)", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <h3 style={{ color:"#f1f5f9", fontSize:15, fontWeight:700, margin:0 }}>{lead.id ? "✏️ EDIT LEAD" : "➕ ADD LEAD"}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#64748b", fontSize:20, cursor:"pointer", lineHeight:1 }}>✕</button>
        </div>

        {[["School Name","name","text"],["Phone","phone","tel"],["Email","email","email"],["Contact Person","contactPerson","text"],["Last Contact Date","lastContact","date"]].map(([label,key,type]) => (
          <div key={key} style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:"#94a3b8", fontSize:10, fontWeight:600, letterSpacing:"0.08em", marginBottom:5 }}>{label.toUpperCase()}</label>
            <input type={type} value={form[key]||""} onChange={e=>set(key,e.target.value)}
              style={{ width:"100%", background:"#1e293b", border:"1px solid #334155", borderRadius:8, padding:"8px 12px", color:"#f1f5f9", fontSize:13, outline:"none" }} />
          </div>
        ))}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
          {[["Stage","stage",STAGES],["Priority","priority",PRIORITIES]].map(([label,key,opts]) => (
            <div key={key}>
              <label style={{ display:"block", color:"#94a3b8", fontSize:10, fontWeight:600, letterSpacing:"0.08em", marginBottom:5 }}>{label.toUpperCase()}</label>
              <select value={form[key]} onChange={e=>set(key,e.target.value)}
                style={{ width:"100%", background:"#1e293b", border:"1px solid #334155", borderRadius:8, padding:"8px 12px", color:"#f1f5f9", fontSize:13, outline:"none" }}>
                {opts.map(o=><option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>

        <div style={{ marginBottom:20 }}>
          <label style={{ display:"block", color:"#94a3b8", fontSize:10, fontWeight:600, letterSpacing:"0.08em", marginBottom:5 }}>NOTES</label>
          <textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)} rows={3}
            style={{ width:"100%", background:"#1e293b", border:"1px solid #334155", borderRadius:8, padding:"8px 12px", color:"#f1f5f9", fontSize:13, outline:"none", resize:"vertical" }} />
        </div>

        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>onSave(form)} style={{ flex:1, background:"linear-gradient(135deg,#3b82f6,#6366f1)", color:"#fff", border:"none", borderRadius:8, padding:"10px", fontWeight:700, fontSize:13, cursor:"pointer" }}>
            SAVE
          </button>
          {lead.id && (
            <button onClick={()=>onDelete(lead.id)} style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", color:"#ef4444", borderRadius:8, padding:"10px 14px", fontSize:13, cursor:"pointer" }}>
              🗑
            </button>
          )}
          <button onClick={onClose} style={{ background:"#1e293b", color:"#94a3b8", border:"1px solid #334155", borderRadius:8, padding:"10px 14px", fontSize:13, cursor:"pointer" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────
export default function App() {
  const [leads, setLeads]               = useState(() => loadLeads() || INITIAL_LEADS);
  const [search, setSearch]             = useState("");
  const [stageFilter, setStageFilter]   = useState("All");
  const [priFilter, setPriFilter]       = useState("All");
  const [contactFilter, setContact]     = useState("All");
  const [modal, setModal]               = useState(null);
  const [expandedNotes, setExpNotes]    = useState({});
  const [savedAt, setSavedAt]           = useState("");
  const [toast, setToast]               = useState("");

  // Persist on every leads change
  useEffect(() => {
    saveLeads(leads);
    const t = new Date().toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });
    setSavedAt(t);
  }, [leads]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const setAndSave = useCallback(updater => setLeads(prev => typeof updater === "function" ? updater(prev) : updater), []);

  const updateLead = useCallback((id, key, val) => {
    setAndSave(ls => ls.map(l => l.id === id ? { ...l, [key]: val } : l));
  }, [setAndSave]);

  const saveLead = useCallback((form) => {
    if (form.id) {
      setAndSave(ls => ls.map(l => l.id === form.id ? form : l));
      showToast("✅ Lead updated");
    } else {
      setAndSave(ls => [...ls, { ...form, id: Date.now() }]);
      showToast("✅ School added");
    }
    setModal(null);
  }, [setAndSave]);

  const deleteLead = useCallback((id) => {
    if (window.confirm("Delete this lead?")) {
      setAndSave(ls => ls.filter(l => l.id !== id));
      setModal(null);
      showToast("🗑 Lead deleted");
    }
  }, [setAndSave]);

  const resetData = () => {
    if (window.confirm("Reset ALL data to defaults? This cannot be undone.")) {
      setAndSave(INITIAL_LEADS);
      showToast("↺ Data reset to defaults");
    }
  };

  const exportCSV = () => {
    const cols = ["name","phone","email","stage","priority","contactPerson","lastContact","notes"];
    const rows = [cols.join(","), ...leads.map(l => cols.map(c => `"${(l[c]||"").replace(/"/g,'""')}"`).join(","))];
    const blob = new Blob([rows.join("\n")], { type:"text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "kondotty_crm.csv"; a.click();
    showToast("📥 CSV exported");
  };

  const filtered = useMemo(() => leads.filter(l => {
    if (search && !l.name.toLowerCase().includes(search.toLowerCase()) && !l.contactPerson.toLowerCase().includes(search.toLowerCase())) return false;
    if (stageFilter !== "All" && l.stage !== stageFilter) return false;
    if (priFilter !== "All" && l.priority !== priFilter) return false;
    if (contactFilter === "Has Contact" && !l.phone && !l.email) return false;
    if (contactFilter === "No Contact" && (l.phone || l.email)) return false;
    return true;
  }), [leads, search, stageFilter, priFilter, contactFilter]);

  const stats = useMemo(() => {
    const s = { New:0, Contacted:0, Qualified:0, Converted:0, Inactive:0 };
    leads.forEach(l => s[l.stage]++);
    return s;
  }, [leads]);

  const noContact = leads.filter(l => !l.phone && !l.email).length;

  const pill = (label, val, set, color) => (
    <button onClick={() => set(val)}
      style={{ padding:"5px 12px", borderRadius:20, border:`1px solid ${val === label ? (color||"#3b82f6") : "#1e293b"}`, background: val === label ? `${color||"#3b82f6"}15` : "transparent", color: val === label ? (color||"#60a5fa") : "#64748b", fontSize:11, fontWeight:600, cursor:"pointer", letterSpacing:"0.04em", whiteSpace:"nowrap" }}>
      {label}
    </button>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#080f1e", fontFamily:"'DM Mono','Courier New',monospace", color:"#f1f5f9", paddingBottom:60 }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        input::placeholder { color: #475569; }
        select { font-family: inherit; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:#0f172a; }
        ::-webkit-scrollbar-thumb { background:#1e293b; border-radius:3px; }
        tr:hover td { background: rgba(59,130,246,0.04) !important; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", top:20, right:20, zIndex:2000, background:"#1e293b", border:"1px solid #334155", borderRadius:10, padding:"10px 18px", fontSize:13, color:"#f1f5f9", animation:"fadeIn 0.2s ease", boxShadow:"0 8px 24px rgba(0,0,0,0.4)" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ background:"linear-gradient(180deg,#0d1b2e,#080f1e)", borderBottom:"1px solid #1e293b", padding:"24px 24px 18px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:14, marginBottom:18 }}>
            <div>
              <div style={{ fontSize:10, color:"#3b82f6", fontWeight:700, letterSpacing:"0.18em", marginBottom:4 }}>📍 KONDOTTY OUTREACH CAMPAIGN</div>
              <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:"#f1f5f9", letterSpacing:"-0.02em" }}>Lead Management CRM</h1>
              <div style={{ fontSize:11, color:"#475569", marginTop:4 }}>
                {leads.length} schools · {noContact} need research
                {savedAt && <span style={{ color:"#22c55e", marginLeft:12 }}>✓ Saved {savedAt}</span>}
              </div>
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <button onClick={resetData} style={{ background:"transparent", border:"1px solid #334155", color:"#ef4444", padding:"8px 12px", borderRadius:8, fontSize:11, cursor:"pointer", fontWeight:600 }}>↺ Reset</button>
              <button onClick={exportCSV} style={{ background:"#1e293b", border:"1px solid #334155", color:"#94a3b8", padding:"8px 14px", borderRadius:8, fontSize:11, cursor:"pointer", fontWeight:600 }}>⬇ CSV</button>
              <button onClick={()=>setModal({id:null,name:"",phone:"",email:"",stage:"New",priority:"Medium",notes:"",contactPerson:"",lastContact:""})}
                style={{ background:"linear-gradient(135deg,#3b82f6,#6366f1)", color:"#fff", border:"none", padding:"8px 16px", borderRadius:8, fontSize:12, cursor:"pointer", fontWeight:700 }}>
                + Add School
              </button>
            </div>
          </div>

          {/* Stage summary */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {["All",...STAGES].map(s => {
              const c = STAGE_CFG[s] || { color:"#f1f5f9", bg:"rgba(255,255,255,0.05)" };
              const count = s==="All" ? leads.length : stats[s];
              const active = stageFilter === s;
              return (
                <div key={s} onClick={()=>setStageFilter(s)}
                  style={{ display:"flex", alignItems:"center", gap:7, background: active ? c.bg : "rgba(255,255,255,0.02)", border:`1px solid ${active ? c.color+"40" : "#1e293b"}`, borderRadius:10, padding:"6px 12px", cursor:"pointer", transition:"all 0.15s" }}>
                  <span style={{ fontSize:16, fontWeight:800, color: s==="All" ? "#f1f5f9" : c.color }}>{count}</span>
                  <span style={{ fontSize:9, color:"#64748b", fontWeight:700, letterSpacing:"0.1em" }}>{s.toUpperCase()}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters bar */}
      <div style={{ padding:"14px 24px", borderBottom:"1px solid #0f172a", background:"rgba(0,0,0,0.2)" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <input placeholder="🔍 Search school or contact…" value={search} onChange={e=>setSearch(e.target.value)}
            style={{ flex:1, minWidth:180, background:"#1e293b", border:"1px solid #334155", borderRadius:8, padding:"8px 12px", color:"#f1f5f9", fontSize:12, outline:"none" }} />
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {["All","High","Medium","Low"].map(p => pill(p, priFilter, setPriFilter, PRI_CFG[p]?.color))}
          </div>
          <div style={{ display:"flex", gap:6 }}>
            {["All","Has Contact","No Contact"].map(c => pill(c, contactFilter, setContact))}
          </div>
          <span style={{ fontSize:11, color:"#334155", marginLeft:"auto" }}>{filtered.length}/{leads.length}</span>
        </div>
      </div>

      {/* Table */}
      <div style={{ padding:"20px 24px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ overflowX:"auto", borderRadius:12, border:"1px solid #1e293b" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", minWidth:760 }}>
              <thead>
                <tr style={{ background:"#0d1b2e", borderBottom:"1px solid #1e293b" }}>
                  {["#","School","Contact","Stage","Priority","Notes","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:9, fontWeight:700, color:"#334155", letterSpacing:"0.12em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead, i) => {
                  const sc = STAGE_CFG[lead.stage];
                  const pc = PRI_CFG[lead.priority];
                  const noteExp = expandedNotes[lead.id];
                  const hasContact = lead.phone || lead.email;
                  return (
                    <tr key={lead.id} style={{ borderBottom:"1px solid #0a1628" }}>
                      <td style={{ padding:"10px 14px", color:"#334155", fontSize:11 }}>{i+1}</td>

                      <td style={{ padding:"10px 14px", minWidth:180 }}>
                        <div style={{ fontSize:12, fontWeight:600, color:"#e2e8f0", lineHeight:1.4 }}>{lead.name}</div>
                        {lead.contactPerson && <div style={{ fontSize:10, color:"#64748b", marginTop:2 }}>👤 {lead.contactPerson}</div>}
                        {lead.lastContact   && <div style={{ fontSize:10, color:"#475569", marginTop:1 }}>📅 {lead.lastContact}</div>}
                      </td>

                      <td style={{ padding:"10px 14px", minWidth:150 }}>
                        {lead.phone
                          ? <a href={`tel:${lead.phone}`} style={{ color:"#60a5fa", fontSize:11, display:"block", textDecoration:"none" }}>📞 {lead.phone}</a>
                          : <span style={{ fontSize:10, color:"#ef4444" }}>No phone</span>}
                        {lead.email && lead.email !== "available" && <a href={`mailto:${lead.email}`} style={{ color:"#a78bfa", fontSize:11, marginTop:2, display:"block", textDecoration:"none" }}>✉ {lead.email}</a>}
                        {lead.email === "available" && <span style={{ fontSize:10, color:"#fbbf24", marginTop:2, display:"block" }}>📧 Email avail.</span>}
                        {!hasContact && <span style={{ fontSize:10, color:"#ef444460", fontStyle:"italic" }}>— not listed</span>}
                      </td>

                      <td style={{ padding:"10px 14px" }}>
                        <select value={lead.stage} onChange={e=>updateLead(lead.id,"stage",e.target.value)}
                          style={{ background:sc.bg, border:`1px solid ${sc.color}35`, borderRadius:16, padding:"3px 10px", color:sc.color, fontSize:10, fontWeight:700, cursor:"pointer", outline:"none" }}>
                          {STAGES.map(s=><option key={s}>{s}</option>)}
                        </select>
                      </td>

                      <td style={{ padding:"10px 14px" }}>
                        <select value={lead.priority} onChange={e=>updateLead(lead.id,"priority",e.target.value)}
                          style={{ background:"transparent", border:"none", color:pc.color, fontSize:11, fontWeight:700, cursor:"pointer", outline:"none" }}>
                          {PRIORITIES.map(p=><option key={p}>{p}</option>)}
                        </select>
                      </td>

                      <td style={{ padding:"10px 14px", maxWidth:200 }}>
                        {lead.notes ? (
                          <div style={{ fontSize:10, color:"#64748b", lineHeight:1.5 }}>
                            {noteExp ? lead.notes : lead.notes.slice(0,55)}
                            {lead.notes.length>55 && (
                              <button onClick={()=>setExpNotes(n=>({...n,[lead.id]:!n[lead.id]}))}
                                style={{ background:"none", border:"none", color:"#3b82f6", fontSize:9, cursor:"pointer", marginLeft:3 }}>
                                {noteExp ? "less" : "…more"}
                              </button>
                            )}
                          </div>
                        ) : <span style={{ fontSize:10, color:"#1e293b", fontStyle:"italic" }}>—</span>}
                      </td>

                      <td style={{ padding:"10px 14px" }}>
                        <div style={{ display:"flex", gap:5 }}>
                          <button onClick={()=>setModal(lead)}
                            style={{ background:"#1e293b", border:"1px solid #334155", borderRadius:6, padding:"4px 9px", color:"#94a3b8", fontSize:10, cursor:"pointer" }}>✏️</button>
                          {lead.phone && (
                            <a href={`https://wa.me/${lead.phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer"
                              style={{ background:"#14532d", border:"1px solid #166534", borderRadius:6, padding:"4px 9px", color:"#4ade80", fontSize:10, textDecoration:"none" }}>💬</a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign:"center", padding:40, color:"#334155", fontSize:13 }}>No leads match your filters.</div>
            )}
          </div>
        </div>
      </div>

      {/* Research warning */}
      {noContact > 0 && (
        <div style={{ maxWidth:1200, margin:"0 24px", padding:"12px 18px", background:"rgba(239,68,68,0.06)", border:"1px solid rgba(239,68,68,0.18)", borderRadius:10, display:"flex", gap:12, alignItems:"center" }}>
          <span style={{ fontSize:16 }}>🔍</span>
          <div>
            <div style={{ fontSize:12, fontWeight:700, color:"#f87171" }}>{noContact} schools have no contact info</div>
            <div style={{ fontSize:10, color:"#94a3b8", marginTop:2 }}>Direct visits or local directories recommended before campaign goes live.</div>
          </div>
        </div>
      )}

      {modal && <Modal lead={modal} onClose={()=>setModal(null)} onSave={saveLead} onDelete={deleteLead} />}
    </div>
  );
}
