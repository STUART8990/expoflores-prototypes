import { useState, useRef, useEffect } from "react";

const STAGES = [
  { id: "pinch",       label: "Pinch",              short: "01", icon: "✂️",  color: "#7c6f5c", desc: "Corte de yema apical para estimular brotación" },
  { id: "brotacion",   label: "Brotación",           short: "02", icon: "🌱",  color: "#4a7c59", desc: "Aparición de brotes laterales activos" },
  { id: "des-temp",    label: "Desarrollo temprano", short: "03", icon: "🪴",  color: "#3a6b48", desc: "Elongación inicial del tallo floral" },
  { id: "des-tard",    label: "Desarrollo tardío",   short: "04", icon: "🌿",  color: "#2e5c3a", desc: "Tallo alcanza 50% de longitud objetivo" },
  { id: "elongacion",  label: "Elongación",          short: "05", icon: "📏",  color: "#26503a", desc: "Crecimiento activo hacia altura de corte" },
  { id: "boton-vis",   label: "Botón visible",       short: "06", icon: "🔵",  color: "#b06a7a", desc: "Primer botón floral observable a simple vista" },
  { id: "boton-cerr",  label: "Botón cerrado",       short: "07", icon: "🌹",  color: "#c2607a", desc: "Botón completamente formado, pétalos cerrados" },
  { id: "pto-corte",   label: "Punto de corte",      short: "08", icon: "🎯",  color: "#d4486a", desc: "Estado óptimo técnico para corte de tallo" },
  { id: "pre-aper",    label: "Pre-apertura",        short: "09", icon: "🌷",  color: "#e03060", desc: "Pétalos iniciando apertura leve" },
  { id: "aper-parc",   label: "Apertura parcial",    short: "10", icon: "🌸",  color: "#e8384a", desc: "Flor abierta al 40–60%, visible desde lejos" },
  { id: "aper-comp",   label: "Apertura completa",   short: "11", icon: "🌺",  color: "#f03040", desc: "Flor completamente abierta, lista para clasificar" },
  { id: "cosecha",     label: "Cosecha",             short: "12", icon: "⭐",  color: "#1a6b3a", desc: "Punto final del ciclo — planta lista para empaque" },
];

// ─── Shared tokens ─────────────────────────────────────────────────────────────
const G = {
  green: "#1c3d2b",
  greenLight: "#2a8a4a",
  cream: "#f5f0eb",
  creamDark: "#e8e0d4",
  border: "#ddd5c8",
  text: "#1c2b20",
  muted: "#8a8078",
  rose: "#e05a6a",
  roseDark: "#c0253a",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Lora:ital,wght@0,500;1,400&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #e8e2da; }

  .wrap {
    min-height: 100vh;
    background: linear-gradient(160deg,#ddd6ca 0%,#ccc4b8 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 28px 16px 48px;
    font-family: 'Sora', sans-serif;
  }

  /* ── Comparison toggle ── */
  .mode-bar {
    display: flex;
    background: rgba(255,255,255,0.55);
    backdrop-filter: blur(12px);
    border: 1.5px solid rgba(255,255,255,0.7);
    border-radius: 100px;
    padding: 4px;
    gap: 4px;
    margin-bottom: 28px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  }
  .mode-btn {
    padding: 10px 22px;
    border-radius: 100px;
    border: none;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all .25s ease;
    color: #6b6158;
    background: transparent;
    white-space: nowrap;
  }
  .mode-btn.active {
    background: #1c3d2b;
    color: white;
    box-shadow: 0 4px 14px rgba(28,61,43,0.3);
  }

  /* ── Phone frame ── */
  .phone {
    width: 375px;
    background: #fff;
    border-radius: 44px;
    overflow: hidden;
    box-shadow: 0 40px 100px rgba(0,0,0,0.22), 0 8px 24px rgba(0,0,0,0.1),
                inset 0 0 0 1px rgba(255,255,255,0.6);
    position: relative;
  }

  .statusbar {
    height: 44px;
    background: #1c3d2b;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 24px;
  }

  .navbar {
    background: #1c3d2b;
    padding: 10px 20px 18px;
  }

  /* ── Content scroll area ── */
  .content {
    overflow-y: auto;
    max-height: 700px;
    padding-bottom: 36px;
  }
  .content::-webkit-scrollbar { display: none; }

  /* ── Section header ── */
  .section-label {
    font-size: 11px;
    font-weight: 700;
    color: #8a8078;
    letter-spacing: .09em;
    text-transform: uppercase;
    margin: 0 0 10px;
  }

  /* ──────────────────────────────────────────────
     OPTION A — Bottom Sheet
  ────────────────────────────────────────────── */
  .selector-field {
    width: 100%;
    padding: 16px 18px;
    border-radius: 18px;
    border: 2px solid #ddd5c8;
    background: #faf7f3;
    display: flex; align-items: center; gap: 14px;
    cursor: pointer;
    transition: all .2s ease;
    text-align: left;
  }
  .selector-field:hover { border-color: #1c3d2b; background: #f0f5f0; }
  .selector-field.filled { border-color: #1c3d2b; background: #f0f5f0; }

  .bottom-sheet-overlay {
    position: absolute; inset: 0;
    background: rgba(10,20,14,0.55);
    backdrop-filter: blur(3px);
    z-index: 50;
    display: flex; align-items: flex-end;
    animation: fadeIn .2s ease;
  }
  .bottom-sheet {
    width: 100%;
    background: #fff;
    border-radius: 28px 28px 0 0;
    padding: 0 0 24px;
    animation: slideUp .3s cubic-bezier(.22,.68,0,1.2);
    max-height: 88%;
  }
  .sheet-handle {
    width: 40px; height: 5px; border-radius: 3px;
    background: #ddd5c8;
    margin: 12px auto 0;
  }
  .sheet-list {
    overflow-y: auto;
    max-height: 480px;
    padding: 8px 16px 0;
  }
  .sheet-list::-webkit-scrollbar { display: none; }
  .sheet-item {
    display: flex; align-items: center; gap: 14px;
    padding: 13px 14px;
    border-radius: 16px;
    cursor: pointer;
    transition: all .18s ease;
    margin-bottom: 4px;
    border: 2px solid transparent;
  }
  .sheet-item:hover { background: #f5f0ea; }
  .sheet-item.selected { background: #edf5f0; border-color: #1c3d2b; }
  .sheet-item.cosecha-sel { background: #e8f5ed; border-color: #2a8a4a; }

  /* ──────────────────────────────────────────────
     OPTION B — Horizontal scroll
  ────────────────────────────────────────────── */
  .h-scroll-wrap {
    overflow-x: auto;
    overflow-y: visible;
    display: flex;
    gap: 10px;
    padding: 4px 20px 16px;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    cursor: grab;
  }
  .h-scroll-wrap::-webkit-scrollbar { display: none; }
  .h-scroll-wrap:active { cursor: grabbing; }

  .h-card {
    flex-shrink: 0;
    width: 96px;
    scroll-snap-align: start;
    border-radius: 18px;
    border: 2.5px solid #ddd5c8;
    background: #faf7f3;
    padding: 14px 8px 12px;
    text-align: center;
    cursor: pointer;
    transition: all .2s ease;
    position: relative;
  }
  .h-card:hover { transform: translateY(-3px); box-shadow: 0 6px 18px rgba(0,0,0,.1); }
  .h-card.active { border-color: #1c3d2b; background: #edf5f0; transform: translateY(-3px); box-shadow: 0 6px 20px rgba(28,61,43,.18); }
  .h-card.cosecha-card { border-color: #2a8a4a; background: #e8f5ed; }

  .h-dot-track {
    display: flex; justify-content: center; gap: 5px;
    padding: 0 20px 4px;
  }
  .h-dot {
    width: 6px; height: 6px; border-radius: 3px;
    background: #ddd5c8;
    transition: all .3s ease;
  }
  .h-dot.visible { background: #1c3d2b; width: 18px; }

  /* ──────────────────────────────────────────────
     OPTION C — Stepper
  ────────────────────────────────────────────── */
  .stepper-box {
    border: 2px solid #ddd5c8;
    border-radius: 20px;
    background: #faf7f3;
    padding: 20px;
  }
  .stepper-nav {
    display: flex; gap: 10px; margin-top: 18px;
  }
  .step-btn {
    flex: 1; padding: 12px; border-radius: 14px;
    border: 2px solid #ddd5c8; background: #fff;
    font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600;
    color: #1c3d2b; cursor: pointer;
    transition: all .2s ease;
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .step-btn:hover:not(:disabled) { background: #edf5f0; border-color: #1c3d2b; }
  .step-btn:disabled { opacity: .3; cursor: not-allowed; }
  .step-btn.next { background: #1c3d2b; color: white; border-color: #1c3d2b; }
  .step-btn.next:hover { background: #2a8a4a; }

  .mini-track {
    display: flex; gap: 3px; margin-bottom: 16px;
  }
  .mini-seg {
    flex: 1; height: 4px; border-radius: 2px;
    background: #ddd5c8;
    transition: background .35s ease;
  }
  .mini-seg.done { background: #1c3d2b; }
  .mini-seg.current { background: #2a8a4a; }

  /* ── Shared animations ── */
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes popIn { 0%{transform:scale(.94)} 60%{transform:scale(1.03)} 100%{transform:scale(1)} }
  .pop { animation: popIn .3s ease; }
`;

// ─── Shared sub-components ──────────────────────────────────────────────────────
function StatusBar() {
  return (
    <div className="statusbar">
      <span style={{color:"rgba(255,255,255,.8)",fontSize:12,fontWeight:600}}>9:41</span>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        {/* signal bars */}
        <svg width="16" height="12" fill="rgba(255,255,255,.8)">
          <rect x="0" y="5" width="3" height="7" rx="1"/>
          <rect x="4" y="3" width="3" height="9" rx="1"/>
          <rect x="8" y="1" width="3" height="11" rx="1"/>
          <rect x="12" y="0" width="3" height="12" rx="1" opacity=".35"/>
        </svg>
        {/* battery */}
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0" y="1" width="22" height="10" rx="3" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.5"/>
          <rect x="22.5" y="3.5" width="2" height="5" rx="1" fill="rgba(255,255,255,.8)"/>
          <rect x="1.5" y="2.5" width="16" height="7" rx="2" fill="rgba(255,255,255,.9)"/>
        </svg>
      </div>
    </div>
  );
}

function NavBar({ label }) {
  return (
    <div className="navbar">
      <p style={{color:"rgba(255,255,255,.55)",fontSize:11,fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",marginBottom:2}}>
        Opción · {label}
      </p>
      <p style={{color:"white",fontSize:17,fontWeight:700,fontFamily:"'Lora',serif"}}>
        🌹 Registro fenológico
      </p>
    </div>
  );
}

function PlantCard() {
  return (
    <div style={{margin:"18px 20px 0",background:"linear-gradient(135deg,#f5f0ea,#ede8df)",borderRadius:18,padding:"15px 16px",border:"1px solid #e0d8ce",display:"flex",gap:14,alignItems:"center"}}>
      <div style={{width:48,height:48,borderRadius:14,background:"#1c3d2b",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>🌹</div>
      <div>
        <p style={{fontSize:11,color:"#9a9085",fontWeight:600,letterSpacing:".06em",textTransform:"uppercase"}}>Red Naomi · Ciclo 3</p>
        <p style={{fontSize:14,fontWeight:700,color:"#1c2b20",letterSpacing:"-.01em"}}>R-2024-B07-L3-042</p>
        <div style={{display:"flex",gap:6,marginTop:5}}>
          <span style={{fontSize:11,padding:"3px 8px",borderRadius:100,background:"#e8f0eb",color:"#2a5a3b",fontWeight:600}}>📍 Cama 07</span>
          <span style={{fontSize:11,padding:"3px 8px",borderRadius:100,background:"#f0e8dd",color:"#6b4a2a",fontWeight:600}}>📅 Día 38</span>
        </div>
      </div>
    </div>
  );
}

function SaveBtn({ stage }) {
  const isCos = stage?.id === "cosecha";
  const ok = !!stage;
  return (
    <div style={{padding:"20px 20px 0"}}>
      <button style={{
        width:"100%",padding:"15px",borderRadius:16,border:"none",
        fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:700,
        background: ok ? (isCos ? "linear-gradient(135deg,#1c3d2b,#2a8a4a)" : "linear-gradient(135deg,#2a4a3a,#3a7a52)") : "#e0d8ce",
        color: ok ? "white" : "#b0a89e",
        cursor: ok ? "pointer" : "not-allowed",
        transition:"all .2s ease",
        boxShadow: ok ? "0 6px 20px rgba(28,61,43,.22)" : "none",
      }}>
        {ok ? (isCos ? "⭐ Confirmar cosecha" : `✅ Guardar · ${stage.label}`) : "Seleccioná un estado"}
      </button>
    </div>
  );
}

function StageTag({ stage }) {
  if (!stage) return null;
  return (
    <div key={stage.id} style={{
      margin:"14px 20px 0",
      background:"#edf5f0",border:"1.5px solid #b8d8c2",
      borderRadius:14,padding:"12px 16px",
      display:"flex",gap:12,alignItems:"center",
      animation:"slideIn .3s ease",
    }}>
      <span style={{fontSize:22}}>{stage.icon}</span>
      <div>
        <p style={{fontSize:12,color:"#4a7a5a",fontWeight:700}}>{stage.short} · {stage.label}</p>
        <p style={{fontSize:11,color:"#6a8a72",lineHeight:1.4,marginTop:2}}>{stage.desc}</p>
      </div>
    </div>
  );
}

// ─── OPCIÓN A — Bottom Sheet ────────────────────────────────────────────────────
function OptionBottomSheet() {
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <NavBar label="A · Bottom Sheet" />
      <div className="content">
        <PlantCard />

        <div style={{padding:"20px 20px 0"}}>
          <p className="section-label">Estado fenológico</p>

          {/* Trigger field */}
          <div
            className={`selector-field ${selected ? "filled" : ""}`}
            onClick={() => setOpen(true)}
          >
            <div style={{
              width:44,height:44,borderRadius:13,flexShrink:0,
              background: selected ? "#edf5f0" : "#f0ece6",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,
              transition:"background .2s",
            }}>
              {selected ? selected.icon : "🌿"}
            </div>
            <div style={{flex:1}}>
              <p style={{fontSize:13,fontWeight:700,color:selected?"#1c3d2b":"#9a9085"}}>
                {selected ? `${selected.short} · ${selected.label}` : "Seleccionar estado"}
              </p>
              <p style={{fontSize:11,color:"#b0a89e",marginTop:2}}>
                {selected ? selected.desc : "12 estados disponibles"}
              </p>
            </div>
            {/* chevron */}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{flexShrink:0,transform:open?"rotate(180deg)":"",transition:"transform .3s"}}>
              <path d="M5 7.5l5 5 5-5" stroke={selected?"#1c3d2b":"#b0a89e"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        {/* Selected tag */}
        {selected && <StageTag stage={selected} />}

        <SaveBtn stage={selected} />

        {/* Mini progress track */}
        {selected && (
          <div style={{padding:"16px 20px 0"}}>
            <p className="section-label" style={{marginBottom:8}}>Posición en el ciclo</p>
            <div style={{display:"flex",gap:3}}>
              {STAGES.map((s,i) => {
                const si = STAGES.findIndex(x=>x.id===selected.id);
                return <div key={s.id} style={{flex:1,height:5,borderRadius:3,background:i<si?"#1c3d2b":i===si?"#2a8a4a":"#ddd5c8",transition:"background .3s"}} />;
              })}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:5}}>
              <span style={{fontSize:10,color:"#b0a89e"}}>Pinch</span>
              <span style={{fontSize:11,fontWeight:700,color:"#2a8a4a"}}>{selected.short}/12 · {selected.label}</span>
              <span style={{fontSize:10,color:"#b0a89e"}}>Cosecha</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sheet Overlay */}
      {open && (
        <div className="bottom-sheet-overlay" onClick={()=>setOpen(false)}>
          <div className="bottom-sheet" onClick={e=>e.stopPropagation()}>
            <div className="sheet-handle"/>
            <div style={{padding:"16px 20px 10px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <p style={{fontFamily:"'Lora',serif",fontSize:18,fontWeight:600,color:"#1c2b20"}}>Estado fenológico</p>
                <p style={{fontSize:12,color:"#9a9085",marginTop:2}}>12 estados · deslizá para ver todos</p>
              </div>
              <button onClick={()=>setOpen(false)} style={{width:32,height:32,borderRadius:10,border:"none",background:"#f0ece6",cursor:"pointer",fontSize:16}}>✕</button>
            </div>

            {/* Search hint */}
            <div style={{margin:"0 16px 10px",padding:"10px 14px",borderRadius:12,background:"#f5f0ea",border:"1.5px solid #e0d8ce",display:"flex",gap:8,alignItems:"center"}}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="#b0a89e" strokeWidth="1.5"/><path d="M11 11l3 3" stroke="#b0a89e" strokeWidth="1.5" strokeLinecap="round"/></svg>
              <p style={{fontSize:13,color:"#b0a89e"}}>Buscar estado...</p>
            </div>

            <div className="sheet-list">
              {STAGES.map((s,i) => (
                <div
                  key={s.id}
                  className={`sheet-item ${selected?.id===s.id?(s.id==="cosecha"?"cosecha-sel":"selected"):""}`}
                  onClick={()=>{ setSelected(s); setOpen(false); }}
                >
                  {/* Number badge */}
                  <div style={{
                    width:32,height:32,borderRadius:10,flexShrink:0,
                    background: selected?.id===s.id ? "#1c3d2b" : "#f0ece6",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    fontSize:11,fontWeight:800,
                    color: selected?.id===s.id ? "white" : "#9a9085",
                    transition:"all .2s",
                  }}>
                    {s.short}
                  </div>
                  <span style={{fontSize:22}}>{s.icon}</span>
                  <div style={{flex:1}}>
                    <p style={{fontSize:13,fontWeight:700,color:selected?.id===s.id?"#1c3d2b":"#2c2420"}}>{s.label}</p>
                    <p style={{fontSize:11,color:"#9a9085",lineHeight:1.35,marginTop:1}}>{s.desc}</p>
                  </div>
                  {selected?.id===s.id && (
                    <div style={{width:22,height:22,borderRadius:"50%",background:"#1c3d2b",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      <svg width="12" height="9" fill="none"><path d="M1 4.5L4.5 8 11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── OPCIÓN B — Horizontal Scroll ───────────────────────────────────────────────
function OptionHScroll() {
  const [selected, setSelected] = useState(null);
  const scrollRef = useRef(null);
  const [visibleRange, setVisibleRange] = useState([0, 3]);

  // Track which cards are "in view" for the dot indicator
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => {
      const cardW = 106; // card width + gap
      const start = Math.floor(el.scrollLeft / cardW);
      const count = Math.floor(el.clientWidth / cardW);
      setVisibleRange([start, start + count - 1]);
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  // Drag-to-scroll
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollStartX = useRef(0);

  const onMouseDown = (e) => {
    isDragging.current = true;
    startX.current = e.pageX;
    scrollStartX.current = scrollRef.current.scrollLeft;
  };
  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    const dx = e.pageX - startX.current;
    scrollRef.current.scrollLeft = scrollStartX.current - dx;
  };
  const onMouseUp = () => { isDragging.current = false; };

  return (
    <>
      <NavBar label="B · Scroll Horizontal" />
      <div className="content">
        <PlantCard />

        <div style={{padding:"20px 20px 8px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <p className="section-label" style={{margin:0}}>Estado fenológico</p>
            <p style={{fontSize:11,color:"#9a9085"}}>← deslizá →</p>
          </div>
        </div>

        {/* Horizontal scroll */}
        <div
          ref={scrollRef}
          className="h-scroll-wrap"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {STAGES.map((s,i) => {
            const isSel = selected?.id === s.id;
            const isCos = s.id === "cosecha";
            return (
              <div
                key={s.id}
                className={`h-card ${isSel?(isCos?"cosecha-card":"active"):""}`}
                onClick={() => setSelected(s)}
              >
                {/* Number */}
                <div style={{
                  position:"absolute",top:8,right:8,
                  width:20,height:20,borderRadius:6,
                  background: isSel?"#1c3d2b":"#ede8df",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:9,fontWeight:800,
                  color: isSel?"white":"#9a9085",
                }}>
                  {s.short}
                </div>
                <div style={{fontSize:28,marginBottom:6}}>{s.icon}</div>
                <p style={{
                  fontSize:11,fontWeight:700,lineHeight:1.25,
                  color:isSel?"#1c3d2b":"#3a3028",
                }}>
                  {s.label}
                </p>
                {/* Selected indicator */}
                {isSel && (
                  <div style={{marginTop:8,width:24,height:24,borderRadius:"50%",background:"#1c3d2b",display:"flex",alignItems:"center",justifyContent:"center",margin:"8px auto 0"}}>
                    <svg width="12" height="9" fill="none"><path d="M1 4.5L4.5 8 11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Dot track — shows visible window */}
        <div className="h-dot-track">
          {STAGES.map((_,i) => (
            <div key={i} className={`h-dot ${i>=visibleRange[0]&&i<=visibleRange[1]?"visible":""}`}/>
          ))}
        </div>

        {/* Selected details card */}
        {selected && <StageTag stage={selected} />}

        {/* Full progress bar */}
        {selected && (
          <div style={{padding:"14px 20px 0"}}>
            <div style={{display:"flex",gap:3}}>
              {STAGES.map((s,i) => {
                const si = STAGES.findIndex(x=>x.id===selected.id);
                return <div key={s.id} style={{flex:1,height:5,borderRadius:3,background:i<si?"#1c3d2b":i===si?"#2a8a4a":"#ddd5c8",transition:"background .3s"}} />;
              })}
            </div>
            <p style={{fontSize:11,fontWeight:700,color:"#2a8a4a",textAlign:"center",marginTop:6}}>{selected.short}/12 · {selected.label}</p>
          </div>
        )}

        <SaveBtn stage={selected} />
      </div>
    </>
  );
}

// ─── OPCIÓN C — Stepper ─────────────────────────────────────────────────────────
function OptionStepper() {
  const [idx, setIdx] = useState(null); // null = no seleccionado
  const [confirmed, setConfirmed] = useState(false);
  const stage = idx !== null ? STAGES[idx] : null;

  const handleSet = (newIdx) => {
    setConfirmed(false);
    setIdx(newIdx);
  };

  return (
    <>
      <NavBar label="C · Stepper Prev/Next" />
      <div className="content">
        <PlantCard />

        <div style={{padding:"20px 20px 0"}}>
          <p className="section-label">Estado fenológico</p>

          {/* Mini progress bar */}
          <div className="mini-track">
            {STAGES.map((s,i)=>(
              <div key={s.id} className={`mini-seg ${idx===null?"":(i<idx?"done":i===idx?"current":"")}`}
                onClick={()=>handleSet(i)} style={{cursor:"pointer"}} title={s.label}
              />
            ))}
          </div>

          <div className="stepper-box">
            {/* Central stage display */}
            <div style={{textAlign:"center",minHeight:120,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              {stage ? (
                <div key={stage.id} style={{animation:"popIn .3s ease"}}>
                  <div style={{fontSize:48,marginBottom:8}}>{stage.icon}</div>
                  <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center",marginBottom:6}}>
                    <span style={{
                      padding:"3px 10px",borderRadius:100,
                      background:"#1c3d2b",color:"white",
                      fontSize:11,fontWeight:700,
                    }}>{stage.short}/12</span>
                    <p style={{fontSize:17,fontWeight:700,color:"#1c2b20",fontFamily:"'Lora',serif"}}>{stage.label}</p>
                  </div>
                  <p style={{fontSize:12,color:"#8a8078",lineHeight:1.5,maxWidth:240,margin:"0 auto"}}>{stage.desc}</p>
                </div>
              ) : (
                <div style={{color:"#c0b8ae",textAlign:"center"}}>
                  <div style={{fontSize:40,marginBottom:8}}>🌿</div>
                  <p style={{fontSize:13}}>Usá las flechas para seleccionar</p>
                </div>
              )}
            </div>

            {/* Nav buttons */}
            <div className="stepper-nav">
              <button
                className="step-btn"
                disabled={idx === null || idx === 0}
                onClick={()=>handleSet(idx-1)}
              >
                ← Anterior
              </button>
              <button
                className="step-btn next"
                disabled={idx === STAGES.length-1}
                onClick={()=>handleSet(idx===null?0:idx+1)}
              >
                {idx===null?"Iniciar →":"Siguiente →"}
              </button>
            </div>
          </div>

          {/* Quick jump chips */}
          <div style={{marginTop:14}}>
            <p style={{fontSize:11,color:"#9a9085",fontWeight:600,letterSpacing:".07em",textTransform:"uppercase",marginBottom:8}}>Acceso rápido</p>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {[0,5,6,7,11].map(i=>(
                <button key={i} onClick={()=>handleSet(i)} style={{
                  padding:"6px 12px",borderRadius:100,border:"1.5px solid",
                  fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:600,
                  cursor:"pointer",transition:"all .2s",
                  borderColor:idx===i?"#1c3d2b":"#ddd5c8",
                  background:idx===i?"#1c3d2b":"transparent",
                  color:idx===i?"white":"#6b6158",
                }}>
                  {STAGES[i].icon} {STAGES[i].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <SaveBtn stage={stage} />
      </div>
    </>
  );
}

// ─── ROOT ───────────────────────────────────────────────────────────────────────
const OPTIONS = [
  { key:"sheet",   label:"A · Bottom Sheet" },
  { key:"hscroll", label:"B · Scroll horiz." },
  { key:"stepper", label:"C · Stepper" },
];

export default function SelectorComparativa() {
  const [mode, setMode] = useState("sheet");

  return (
    <>
      <style>{css}</style>
      <div className="wrap">
        {/* Header */}
        <div style={{textAlign:"center",marginBottom:20}}>
          <p style={{fontFamily:"'Lora',serif",fontSize:22,fontWeight:600,color:"#1c2b20",marginBottom:4}}>
            Comparativa de selectores
          </p>
          <p style={{fontSize:13,color:"#7a7068"}}>
            12 estados fenológicos · Elige la opción que preferiís
          </p>
        </div>

        {/* Mode toggle */}
        <div className="mode-bar">
          {OPTIONS.map(o=>(
            <button key={o.key} className={`mode-btn ${mode===o.key?"active":""}`} onClick={()=>setMode(o.key)}>
              {o.label}
            </button>
          ))}
        </div>

        {/* Phone */}
        <div className="phone">
          <StatusBar />
          {mode === "sheet"   && <OptionBottomSheet />}
          {mode === "hscroll" && <OptionHScroll />}
          {mode === "stepper" && <OptionStepper />}
        </div>

        {/* Legend */}
        <div style={{marginTop:24,maxWidth:375,width:"100%"}}>
          <div style={{
            background:"rgba(255,255,255,.55)",backdropFilter:"blur(12px)",
            border:"1.5px solid rgba(255,255,255,.7)",borderRadius:20,
            padding:"16px 20px",
          }}>
            {mode==="sheet" && <>
              <p style={{fontWeight:700,fontSize:13,color:"#1c2b20",marginBottom:4}}>✅ Bottom Sheet</p>
              <p style={{fontSize:12,color:"#6b6158",lineHeight:1.55}}>Toca el campo → panel desde abajo con lista completa + buscador. Ideal para muchos estados con descripción. Requiere un tap extra pero máxima claridad.</p>
            </>}
            {mode==="hscroll" && <>
              <p style={{fontWeight:700,fontSize:13,color:"#1c2b20",marginBottom:4}}>↔️ Scroll horizontal</p>
              <p style={{fontSize:12,color:"#6b6158",lineHeight:1.55}}>Deslizá entre tarjetas. Fluido e intuitivo, cero altura extra. Limitado en descripción por espacio. Mejor con íconos claros y nombres cortos.</p>
            </>}
            {mode==="stepper" && <>
              <p style={{fontWeight:700,fontSize:13,color:"#1c2b20",marginBottom:4}}>⬅️ Stepper</p>
              <p style={{fontSize:12,color:"#6b6158",lineHeight:1.55}}>Avanzás o retrocedés estado por estado con flechas. Máximo detalle por estado visible. Accesos rápidos a estados clave. Ideal si el avance es siempre progresivo y el usuario rara vez vuelve atrás.</p>
            </>}
          </div>
        </div>
      </div>
    </>
  );
}
