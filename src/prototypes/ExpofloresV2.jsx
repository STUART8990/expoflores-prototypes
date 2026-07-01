import { useState, useEffect, useRef } from "react";

// ════════════════════════════════════════════════════════════
// DATA
// ════════════════════════════════════════════════════════════
const STAGES = [
  { id:"pinch",    label:"Pinch",             short:"01", icon:"✂️", desc:"Corte de yema apical para estimular brotación" },
  { id:"brot",     label:"Brotación",          short:"02", icon:"🌱", desc:"Brotes laterales activos y visibles" },
  { id:"des-t",    label:"Desarro. temprano",  short:"03", icon:"🪴", desc:"Elongación inicial del tallo floral" },
  { id:"des-tard", label:"Desarro. tardío",    short:"04", icon:"🌿", desc:"Tallo al 50% de longitud objetivo" },
  { id:"elong",    label:"Elongación",         short:"05", icon:"📏", desc:"Crecimiento activo hacia altura de corte" },
  { id:"btn-vis",  label:"Botón visible",      short:"06", icon:"🔵", desc:"Primer botón floral observable a simple vista" },
  { id:"btn-cerr", label:"Botón cerrado",      short:"07", icon:"🌹", desc:"Botón completamente formado, pétalos cerrados" },
  { id:"pto",      label:"Punto de corte",     short:"08", icon:"🎯", desc:"Estado óptimo técnico para corte del tallo" },
  { id:"pre-ap",   label:"Pre-apertura",       short:"09", icon:"🌷", desc:"Pétalos iniciando apertura leve" },
  { id:"ap-parc",  label:"Apertura parcial",   short:"10", icon:"🌸", desc:"Flor abierta al 40–60%" },
  { id:"ap-comp",  label:"Apertura completa",  short:"11", icon:"🌺", desc:"Flor completamente abierta, lista para clasificar" },
  { id:"cosecha",  label:"Cosecha",            short:"12", icon:"⭐", desc:"Punto final del ciclo — lista para empaque" },
];
const BAJA_REASONS = [
  { id:"ciego",    label:"Ciego",            desc:"Sin desarrollo de botón floral",  icon:"👁️" },
  { id:"torcido",  label:"Torcido",          desc:"Tallo doblado o mal formado",     icon:"〰️" },
  { id:"mecanico", label:"Daño mecánico",    desc:"Rotura física del tallo",         icon:"⚠️" },
  { id:"plaga",    label:"Plaga/Enfermedad", desc:"Afectación fitosanitaria",        icon:"🦠" },
];
const RECENT_PHOTOS = [
  { code:"R-2024-B07-L3-038", hora:"07:15", fecha:"2026-05-30", kb:"663 KB", ok:true },
  { code:"R-2024-B07-L3-031", hora:"06:52", fecha:"2026-05-30", kb:"701 KB", ok:true },
  { code:"R-2024-B07-L3-029", hora:"06:44", fecha:"2026-05-30", kb:"589 KB", ok:false },
];

// ════════════════════════════════════════════════════════════
// TOKENS
// ════════════════════════════════════════════════════════════
const C = {
  pri:"#1A7A8A",priDk:"#0e5866",priLt:"#e3f4f7",priMd:"#c0e5ee",
  ok:"#1e7a3a",okLt:"#e8f5ed",okMd:"#b5d8c2",
  warn:"#c96b10",warnLt:"#fef0e0",
  danger:"#bf253a",dangerLt:"#fff1f2",dangerMd:"#f5c0c8",
  bg:"#eef2f5",white:"#ffffff",
  text:"#0d2530",mid:"#3a5a68",muted:"#7a9aaa",border:"#d2e0e8",
};

// ════════════════════════════════════════════════════════════
// GLOBAL CSS
// ════════════════════════════════════════════════════════════
const GCSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.ef-root{min-height:100vh;background:linear-gradient(155deg,#b5c9d4 0%,#9fb8c7 100%);
  display:flex;align-items:flex-start;justify-content:center;padding:28px 16px 48px;
  font-family:'Nunito',sans-serif;}
.ef-phone{width:390px;height:844px;background:${C.bg};border-radius:44px;overflow:hidden;
  box-shadow:0 44px 100px rgba(0,0,0,.22),0 10px 30px rgba(0,0,0,.1);
  position:relative;display:flex;flex-direction:column;}
.scroll{overflow-y:auto;overflow-x:hidden;flex:1;-webkit-overflow-scrolling:touch;padding-bottom:86px}
.scroll::-webkit-scrollbar{display:none}

/* Home cards */
.hcard{background:${C.white};border-radius:20px;cursor:pointer;
  box-shadow:0 2px 10px rgba(0,0,0,.07);border:2.5px solid transparent;
  transition:transform .18s,box-shadow .18s,border-color .18s;overflow:hidden;}
.hcard:active{transform:scale(.955)}
.hcard:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(0,0,0,.12)}
.hcard.done{border-color:${C.okMd}}

/* Tabs */
.tab-bar{display:flex;border-bottom:2px solid ${C.border};background:${C.white}}
.tab-btn{flex:1;padding:14px 0;border:none;background:transparent;
  font-family:'Nunito',sans-serif;font-size:14px;font-weight:800;color:${C.muted};
  cursor:pointer;transition:color .2s;border-bottom:3px solid transparent;margin-bottom:-2px}
.tab-btn.active{color:${C.pri};border-bottom-color:${C.pri}}

/* Bottom sheet */
.bs-ov{position:absolute;inset:0;background:rgba(5,18,26,.55);backdrop-filter:blur(4px);
  z-index:80;display:flex;align-items:flex-end;animation:fadeIn .2s ease}
.bs-panel{width:100%;background:${C.white};border-radius:28px 28px 0 0;
  animation:slideUp .3s cubic-bezier(.22,.68,0,1.2);max-height:91%;display:flex;flex-direction:column}
.bs-list{overflow-y:auto;flex:1;padding:0 16px 28px}
.bs-list::-webkit-scrollbar{display:none}
.bsi{display:flex;align-items:center;gap:12px;padding:13px 12px;border-radius:14px;
  cursor:pointer;transition:background .15s;margin-bottom:3px;border:2px solid transparent}
.bsi:hover{background:#f0f7f9}
.bsi.sel{background:${C.priLt};border-color:${C.pri}}

/* Slide panel */
.sp{overflow:hidden;transition:max-height .4s ease,opacity .3s ease}
.sp.open{max-height:540px;opacity:1}
.sp.closed{max-height:0;opacity:0}

/* Bottom nav */
.bnav{position:absolute;bottom:0;left:0;right:0;height:76px;background:${C.white};
  border-top:1.5px solid ${C.border};display:flex;z-index:20}
.bni{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:4px;cursor:pointer;border:none;background:transparent;
  font-family:'Nunito',sans-serif;font-size:11px;font-weight:700;color:${C.muted};
  transition:color .18s;padding-bottom:8px}
.bni.active{color:${C.pri}}

/* Ham menu */
.ham-ov{position:absolute;inset:0;background:rgba(5,18,26,.5);
  z-index:200;display:flex;justify-content:flex-end;animation:fadeIn .2s ease}
.ham-panel{width:74%;background:${C.white};height:100%;display:flex;flex-direction:column;
  animation:fromRight .25s ease}

/* Buttons */
.btn{width:100%;padding:17px;border-radius:16px;border:none;
  font-family:'Nunito',sans-serif;font-size:17px;font-weight:800;cursor:pointer;transition:all .2s}
.btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 7px 20px rgba(0,0,0,.14)}
.btn:active:not(:disabled){transform:scale(.98)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn2{width:100%;padding:14px;border-radius:14px;border:2px solid ${C.border};background:transparent;
  font-family:'Nunito',sans-serif;font-size:15px;font-weight:700;color:${C.mid};cursor:pointer;transition:all .2s}
.btn2:hover{border-color:${C.pri};color:${C.pri}}

/* Selector field */
.sel-field{width:100%;padding:14px 16px;border-radius:18px;border:2.5px solid ${C.border};
  background:${C.white};display:flex;align-items:center;gap:13px;cursor:pointer;
  transition:all .2s;text-align:left}
.sel-field:hover{border-color:${C.pri};background:${C.priLt}}
.sel-field.filled{border-color:${C.pri};background:${C.priLt}}

/* Reason card */
.reason-card{border:2.5px solid ${C.border};border-radius:14px;padding:14px 16px;
  cursor:pointer;transition:all .2s;background:${C.white};display:flex;align-items:center;gap:12px}
.reason-card:hover{border-color:${C.danger};transform:translateX(3px)}
.reason-card.sel{border-color:${C.danger};background:${C.dangerLt}}

/* QR scanner */
.qr-viewfinder{
  position:relative;width:220px;height:220px;
  border-radius:20px;overflow:hidden;
}
.qr-corner{position:absolute;width:28px;height:28px;border-color:#1A7A8A;border-style:solid}
.qr-scan-line{
  position:absolute;left:0;right:0;height:2.5px;
  background:linear-gradient(90deg,transparent,${C.pri},transparent);
  animation:scanLine 2s ease-in-out infinite;
  box-shadow:0 0 8px ${C.pri};
}
@keyframes scanLine{0%,100%{top:12%}50%{top:82%}}
@keyframes scanSuccess{0%{transform:scale(.8);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes flash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
@keyframes qrPulse{0%,100%{box-shadow:0 0 0 0 rgba(26,122,138,.5)}50%{box-shadow:0 0 0 12px rgba(26,122,138,0)}}

/* Camera shutter */
.shutter-btn{
  width:72px;height:72px;border-radius:50%;border:5px solid white;
  background:rgba(255,255,255,.2);cursor:pointer;
  transition:all .15s;display:flex;align-items:center;justify-content:center;
  box-shadow:0 4px 20px rgba(0,0,0,.3);
}
.shutter-btn:active{transform:scale(.9);background:rgba(255,255,255,.6)}
.shutter-inner{width:52px;height:52px;border-radius:50%;background:white;
  transition:all .15s}

/* Animations */
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes fromRight{from{transform:translateX(100%)}to{transform:translateX(0)}}
@keyframes slideIn{from{opacity:0;transform:translateY(-7px)}to{opacity:1;transform:translateY(0)}}
@keyframes popIn{0%{transform:scale(.93)}60%{transform:scale(1.04)}100%{transform:scale(1)}}
@keyframes checkDraw{from{stroke-dashoffset:70}to{stroke-dashoffset:0}}
.anim-in{animation:slideIn .35s ease}
.anim-pop{animation:popIn .3s ease}
`;

// ════════════════════════════════════════════════════════════
// SHARED SUB-COMPONENTS
// ════════════════════════════════════════════════════════════
function SBar({ light=false }) {
  return (
    <div style={{height:44,background:light?"rgba(0,0,0,.4)":C.priDk,
      display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 24px",flexShrink:0}}>
      <span style={{color:"rgba(255,255,255,.8)",fontSize:13,fontWeight:700}}>9:41</span>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        <svg width="16" height="12" fill="rgba(255,255,255,.8)">
          <rect x="0" y="5" width="3" height="7" rx="1"/><rect x="4" y="3" width="3" height="9" rx="1"/>
          <rect x="8" y="1" width="3" height="11" rx="1"/><rect x="12" y="0" width="3" height="12" rx="1" opacity=".3"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0" y="1" width="22" height="10" rx="3" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="1.5"/>
          <rect x="22.5" y="3.5" width="2" height="5" rx="1" fill="rgba(255,255,255,.7)"/>
          <rect x="1.5" y="2.5" width="16" height="7" rx="2" fill="rgba(255,255,255,.9)"/>
        </svg>
      </div>
    </div>
  );
}

function TopBar({ title, subtitle, onBack, light=false }) {
  return (
    <div style={{background:light?"rgba(0,0,0,.35)":C.pri,padding:"12px 20px 16px",
      flexShrink:0,display:"flex",alignItems:"center",gap:14}}>
      <button onClick={onBack} style={{width:40,height:40,borderRadius:12,border:"none",
        background:"rgba(255,255,255,.18)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M14 17l-6-6 6-6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <div style={{flex:1}}>
        {subtitle&&<p style={{color:"rgba(255,255,255,.65)",fontSize:11,fontWeight:700,
          letterSpacing:".07em",textTransform:"uppercase"}}>{subtitle}</p>}
        <p style={{color:"white",fontSize:17,fontWeight:900}}>{title}</p>
      </div>
    </div>
  );
}

function NavIco({type,active}) {
  const c=active?C.pri:C.muted; const s=24; const w=active?"2.2":"1.8";
  if(type==="home") return <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke={c} strokeWidth={w} strokeLinejoin="round"/><path d="M9 21V12h6v9" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if(type==="tallos") return <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 20V5M8 9c0-3 2-5 4-4s4 2 4 4" stroke={c} strokeWidth={w} strokeLinecap="round"/><path d="M12 11c-2 0-4-1-5-3M12 15c2 0 4-1 5-3" stroke={c} strokeWidth={w} strokeLinecap="round"/></svg>;
  if(type==="prod") return <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="14" width="4" height="7" rx="1" stroke={c} strokeWidth={w}/><rect x="10" y="9" width="4" height="12" rx="1" stroke={c} strokeWidth={w}/><rect x="17" y="4" width="4" height="17" rx="1" stroke={c} strokeWidth={w}/></svg>;
  if(type==="tasks") return <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5h6M9 12l2 2 4-4" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if(type==="more") return <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h18M3 18h18" stroke={c} strokeWidth={w} strokeLinecap="round"/></svg>;
  return null;
}

function BottomNav({onMore}) {
  return <div className="bnav">
    {[{t:"home",l:"Inicio",a:true},{t:"tallos",l:"Tallos"},{t:"prod",l:"Producción"},{t:"tasks",l:"Tareas"},{t:"more",l:"Más",fn:onMore}].map(i=>(
      <button key={i.t} className={`bni${i.a?" active":""}`} onClick={i.fn}><NavIco type={i.t} active={i.a}/>{i.l}</button>
    ))}
  </div>;
}

function HamMenu({onClose}) {
  return <div className="ham-ov" onClick={onClose}>
    <div className="ham-panel" onClick={e=>e.stopPropagation()}>
      <div style={{background:C.pri,padding:"56px 24px 22px",flexShrink:0}}>
        <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}>
          <button onClick={onClose} style={{width:36,height:36,borderRadius:10,border:"none",
            background:"rgba(255,255,255,.18)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 2l14 14M16 2L2 16" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div style={{width:52,height:52,borderRadius:16,background:"rgba(255,255,255,.2)",
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,marginBottom:10}}>👨‍🌾</div>
        <p style={{color:"white",fontSize:17,fontWeight:800}}>flormare1</p>
        <p style={{color:"rgba(255,255,255,.7)",fontSize:13,fontWeight:600,marginTop:2}}>Operador de finca · Flor Mare</p>
      </div>
      <div style={{flex:1,padding:"16px 0"}}>
        {[{i:"🔑",l:"Cambiar contraseña"},{i:"📥",l:"Datos sin conexión"},{i:"🚪",l:"Cerrar sesión",d:true}].map(it=>(
          <div key={it.l} style={{display:"flex",alignItems:"center",gap:14,padding:"16px 24px",
            cursor:"pointer",color:it.d?C.danger:C.text}}
            onMouseEnter={e=>e.currentTarget.style.background="#f5f5f5"}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <span style={{fontSize:20}}>{it.i}</span>
            <span style={{fontSize:16,fontWeight:700}}>{it.l}</span>
          </div>
        ))}
      </div>
      <div style={{padding:"16px 24px",borderTop:`1.5px solid ${C.border}`}}>
        <p style={{fontSize:12,color:C.muted,fontWeight:600}}>EXPOFLORES · v9.1.0 · Hoja Verde Cia. Ltda.</p>
      </div>
    </div>
  </div>;
}

// ════════════════════════════════════════════════════════════
// SVG ICONS HOME
// ════════════════════════════════════════════════════════════
function IcoSensor({c=C.pri,s=52}){return <svg width={s} height={s} viewBox="0 0 52 52" fill="none"><circle cx="26" cy="26" r="24" fill={c} opacity=".13"/><path d="M26 14v13M20 21l6-7 6 7" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/><rect x="13" y="33" width="26" height="7" rx="3.5" fill={c} opacity=".2"/><path d="M17 36.5h18" stroke={c} strokeWidth="2.5" strokeLinecap="round"/></svg>;}
function IcoDLI({c=C.pri,s=52}){return <svg width={s} height={s} viewBox="0 0 52 52" fill="none"><circle cx="26" cy="26" r="24" fill={c} opacity=".13"/><circle cx="26" cy="22" r="8" stroke={c} strokeWidth="2.5"/><path d="M26 10v4M26 32v4M12 22h4M36 22h4M16.5 13.5l2.8 2.8M32.7 13.5l-2.8 2.8" stroke={c} strokeWidth="2.2" strokeLinecap="round"/><rect x="17" y="36" width="18" height="8" rx="3" fill={c} opacity=".18"/><text x="26" y="42" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={c} fontFamily="monospace">DLI</text></svg>;}
function IcoCamera({c=C.pri,s=52}){return <svg width={s} height={s} viewBox="0 0 52 52" fill="none"><circle cx="26" cy="26" r="24" fill={c} opacity=".13"/><rect x="10" y="19" width="32" height="22" rx="5" stroke={c} strokeWidth="2.5"/><circle cx="26" cy="30" r="6.5" stroke={c} strokeWidth="2.5"/><path d="M20 19l2.5-5h7l2.5 5" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="37" cy="24" r="2.5" fill={c}/></svg>;}
function IcoScissors({c=C.pri,s=52}){return <svg width={s} height={s} viewBox="0 0 52 52" fill="none"><circle cx="26" cy="26" r="24" fill={c} opacity=".13"/><circle cx="17" cy="19" r="5.5" stroke={c} strokeWidth="2.5"/><circle cx="17" cy="33" r="5.5" stroke={c} strokeWidth="2.5"/><path d="M21.8 21.8L41 13M21.8 30.2L41 39" stroke={c} strokeWidth="2.8" strokeLinecap="round"/></svg>;}

// ════════════════════════════════════════════════════════════
// HOME SCREEN
// ════════════════════════════════════════════════════════════
function HomeCard({icon,title,status,onTap}) {
  const done=status==="done";
  return <div className={`hcard${done?" done":""}`} onClick={onTap} style={{display:"flex",flexDirection:"column"}}>
    <div style={{height:6,background:done?C.okMd:C.priMd}}/>
    <div style={{flex:1,padding:"18px 14px 16px",display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
      <div style={{width:64,height:64,borderRadius:18,background:done?C.okLt:C.priLt,
        display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</div>
      <p style={{fontSize:15,fontWeight:800,color:C.text,textAlign:"center",lineHeight:1.3}}>{title}</p>
      <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",borderRadius:100,background:done?C.okLt:C.warnLt}}>
        {done?<svg width="13" height="10" viewBox="0 0 13 10" fill="none"><path d="M1 5l3.5 3.5L12 1" stroke={C.ok} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
             :<div style={{width:8,height:8,borderRadius:"50%",background:C.warn}}/>}
        <span style={{fontSize:12,fontWeight:800,color:done?C.ok:C.warn,letterSpacing:".04em"}}>{done?"COMPLETADO":"PENDIENTE"}</span>
      </div>
    </div>
  </div>;
}

function HomeScreen({tasks,onGo,onMore}) {
  const done=Object.values(tasks).filter(Boolean).length;
  const cards=[
    {key:"sensor",title:"Subir datos del sensor",icon:<IcoSensor c={tasks.sensor?C.ok:C.pri}/>,nav:"sensor"},
    {key:"dli",   title:"Ingresar luz DLI",       icon:<IcoDLI    c={tasks.dli?C.ok:C.pri}/>,   nav:"dli"},
    {key:"foto",  title:"Tomar foto de planta",   icon:<IcoCamera c={tasks.foto?C.ok:C.pri}/>,  nav:"foto"},
    {key:"corte", title:"Registrar Corte y Pinch",icon:<IcoScissors c={tasks.corte?C.ok:C.pri}/>,nav:"registro"},
  ];
  return <>
    <div style={{background:`linear-gradient(170deg,${C.priDk} 0%,${C.pri} 100%)`,padding:"14px 20px 20px",flexShrink:0}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:40,height:40,borderRadius:12,background:"rgba(255,255,255,.18)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🌹</div>
          <div>
            <p style={{color:"rgba(255,255,255,.7)",fontSize:11,fontWeight:700,letterSpacing:".07em",textTransform:"uppercase"}}>Hoja Verde Cia. Ltda.</p>
            <p style={{color:"white",fontSize:16,fontWeight:900,lineHeight:1.1}}>Flor Mare</p>
          </div>
        </div>
        <button style={{width:40,height:40,borderRadius:12,border:"none",background:"rgba(255,255,255,.15)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onMore}>
          <svg width="20" height="16" viewBox="0 0 20 16" fill="none"><path d="M1 8h18M1 1.5h18M1 14.5h18" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10,background:"rgba(255,255,255,.12)",borderRadius:14,padding:"10px 14px"}}>
        <div style={{width:36,height:36,borderRadius:10,background:"rgba(255,255,255,.22)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>👨‍🌾</div>
        <div>
          <p style={{color:"white",fontSize:14,fontWeight:800}}>flormare1</p>
          <p style={{color:"rgba(255,255,255,.65)",fontSize:12,fontWeight:600}}>Operador de finca</p>
        </div>
      </div>
    </div>
    <div className="scroll">
      <div style={{margin:"16px 16px 0",background:C.white,borderRadius:20,padding:"16px 18px",boxShadow:"0 2px 10px rgba(0,0,0,.07)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <p style={{fontSize:14,fontWeight:800,color:C.text}}>Tareas de hoy</p>
          <span style={{fontSize:13,fontWeight:800,color:done===4?C.ok:C.pri}}>{done} de 4 completadas</span>
        </div>
        <div style={{display:"flex",gap:5,marginBottom:8}}>
          {cards.map(c=><div key={c.key} style={{flex:1,height:8,borderRadius:4,background:tasks[c.key]?C.ok:C.border,transition:"background .4s"}}/>)}
        </div>
        <p style={{fontSize:12,color:C.muted,fontWeight:600}}>{done===4?"¡Todas completadas! 🎉":`${4-done} pendiente${4-done!==1?"s":""}`}</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,padding:"14px 16px 0"}}>
        {cards.map(c=><HomeCard key={c.key} icon={c.icon} title={c.title}
          status={tasks[c.key]?"done":"pend"} onTap={()=>onGo(c.nav)}/>)}
      </div>
      <div style={{margin:"14px 16px 0",padding:"13px 16px",background:C.white,borderRadius:16,
        border:`1.5px solid ${C.border}`,display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:18,flexShrink:0}}>☀️</span>
        <div>
          <p style={{fontSize:13,fontWeight:800,color:C.text}}>Miércoles 3 jun — Ciclo 3, semana 6</p>
          <p style={{fontSize:12,color:C.mid,marginTop:3,lineHeight:1.45}}>Invernadero B · Red Naomi / Freedom · 42 plantas activas</p>
        </div>
      </div>
    </div>
    <BottomNav onMore={onMore}/>
  </>;
}

// ════════════════════════════════════════════════════════════
// FOTO SCREEN
// ════════════════════════════════════════════════════════════
function FotoScreen({onBack,onQR,photoPreview}) {
  const [tab,setTab]=useState("foto");
  const [comentario,setComentario]=useState("");

  return <>
    <SBar/>
    <TopBar title="Tomar foto" subtitle="Registrar" onBack={onBack}/>
    {/* Tabs */}
    <div className="tab-bar" style={{flexShrink:0}}>
      <button className={`tab-btn${tab==="foto"?" active":""}`} onClick={()=>setTab("foto")}>Foto</button>
      <button className={`tab-btn${tab==="estado"?" active":""}`} onClick={()=>setTab("estado")}>Estado Captura</button>
    </div>

    {tab==="foto"&&<div className="scroll">
      {/* Preview or scan zone */}
      <div style={{margin:"18px 16px 0",background:C.white,borderRadius:20,
        border:`2px dashed ${photoPreview?C.ok:C.border}`,
        minHeight:200,display:"flex",flexDirection:"column",
        alignItems:"center",justifyContent:"center",overflow:"hidden",
        transition:"border-color .3s",position:"relative"}}>
        {photoPreview?(
          /* ── Photo preview ── */
          <div style={{width:"100%",height:220,position:"relative"}}>
            {/* Simulated photo */}
            <div style={{width:"100%",height:"100%",
              background:"linear-gradient(135deg,#1a3a20 0%,#2d6b3a 40%,#8b5a6a 70%,#c96b8a 100%)",
              display:"flex",alignItems:"center",justifyContent:"center"}}>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:80,filter:"brightness(1.1)"}}>🌹</div>
                <div style={{color:"rgba(255,255,255,.7)",fontSize:11,fontWeight:700,marginTop:4,letterSpacing:".06em"}}>
                  Red Naomi · R-2024-B07-L3-042
                </div>
              </div>
            </div>
            {/* OK badge */}
            <div style={{position:"absolute",top:12,right:12,background:C.ok,borderRadius:10,
              padding:"5px 10px",display:"flex",alignItems:"center",gap:6}}>
              <svg width="12" height="9" fill="none"><path d="M1 4.5L4.5 8 11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span style={{color:"white",fontSize:11,fontWeight:800}}>Foto capturada</span>
            </div>
          </div>
        ):(
          /* ── Scan prompt ── */
          <div style={{padding:"32px 24px",textAlign:"center"}}>
            <div style={{width:72,height:72,borderRadius:20,background:C.priLt,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,margin:"0 auto 14px"}}>📷</div>
            <p style={{fontSize:15,fontWeight:800,color:C.text,marginBottom:6}}>Escaneá el QR de la planta</p>
            <p style={{fontSize:13,color:C.muted,fontWeight:600,lineHeight:1.5}}>
              Apuntá la cámara al código QR del tallo para registrar automáticamente
            </p>
          </div>
        )}
      </div>

      {/* QR Button */}
      {!photoPreview&&(
        <div style={{padding:"16px 16px 0"}}>
          <button className="btn" onClick={onQR}
            style={{background:`linear-gradient(135deg,${C.priDk},${C.pri})`,color:"white",
              display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="2" y="2" width="7" height="7" rx="1.5" stroke="white" strokeWidth="2"/>
              <rect x="13" y="2" width="7" height="7" rx="1.5" stroke="white" strokeWidth="2"/>
              <rect x="2" y="13" width="7" height="7" rx="1.5" stroke="white" strokeWidth="2"/>
              <rect x="13" y="13" width="4" height="4" rx="1" fill="white"/>
              <rect x="18" y="13" width="2" height="2" rx=".5" fill="white"/>
              <rect x="13" y="18" width="2" height="2" rx=".5" fill="white"/>
            </svg>
            Escanear QR
          </button>
        </div>
      )}

      {/* Comentario */}
      <div style={{padding:"16px 16px 0"}}>
        <p style={{fontSize:13,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",marginBottom:10}}>
          Comentario <span style={{fontStyle:"italic",fontWeight:500,textTransform:"none"}}>— opcional</span>
        </p>
        <textarea value={comentario} onChange={e=>setComentario(e.target.value)}
          placeholder="Agrega observaciones sobre la foto..."
          style={{width:"100%",padding:"13px 15px",borderRadius:14,border:`2px solid ${C.border}`,
            fontFamily:"'Nunito',sans-serif",fontSize:14,fontWeight:600,color:C.text,
            background:C.white,resize:"none",outline:"none",height:84,lineHeight:1.5,transition:"border-color .2s"}}
          onFocus={e=>e.target.style.borderColor=C.pri}
          onBlur={e=>e.target.style.borderColor=C.border}/>
      </div>

      {/* Enviar */}
      <div style={{padding:"14px 16px 0"}}>
        <button className="btn" disabled={!photoPreview}
          style={{background:photoPreview?`linear-gradient(135deg,${C.priDk},${C.pri})`:"#d5e2e8",
            color:photoPreview?"white":"#8aa0a8",
            display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          Enviar
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
            <path d="M1 7h16M10 1l7 6-7 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Último registro */}
      <div style={{margin:"16px 16px 0",background:C.white,borderRadius:18,
        border:`1.5px solid ${C.border}`,padding:"14px 16px"}}>
        <p style={{fontSize:12,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",
          textAlign:"center",marginBottom:12}}>Información último registro</p>
        <div style={{display:"flex",justifyContent:"space-around"}}>
          {[{l:"Fecha",v:"2026-05-30"},{l:"Hora",v:"07:15"},{l:"Tamaño foto",v:"663 KB"}].map((x,i)=>(
            <div key={i} style={{textAlign:"center",padding:"0 8px",
              borderLeft:i>0?`1px solid ${C.border}`:undefined}}>
              <p style={{fontSize:11,color:C.muted,fontWeight:700}}>{x.l}</p>
              <p style={{fontSize:14,fontWeight:800,color:C.text,marginTop:3}}>{x.v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>}

    {tab==="estado"&&<div className="scroll">
      <div style={{padding:"16px 16px 0"}}>
        <p style={{fontSize:13,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",marginBottom:12}}>
          Capturas recientes
        </p>
        {RECENT_PHOTOS.map((p,i)=>(
          <div key={i} style={{background:C.white,borderRadius:16,padding:"14px 16px",
            marginBottom:10,border:`1.5px solid ${C.border}`,
            display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:48,height:48,borderRadius:14,flexShrink:0,overflow:"hidden",
              background:"linear-gradient(135deg,#1a3a20,#2d6b3a)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🌹</div>
            <div style={{flex:1}}>
              <p style={{fontSize:13,fontWeight:800,color:C.text}}>{p.code}</p>
              <p style={{fontSize:11,color:C.muted,marginTop:2,fontWeight:600}}>{p.fecha} · {p.hora} · {p.kb}</p>
            </div>
            <div style={{padding:"4px 10px",borderRadius:100,
              background:p.ok?C.okLt:C.dangerLt}}>
              <span style={{fontSize:11,fontWeight:800,color:p.ok?C.ok:C.danger}}>{p.ok?"OK":"Error"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>}
  </>;
}

// ════════════════════════════════════════════════════════════
// QR SCAN SCREEN
// ════════════════════════════════════════════════════════════
function QRScanScreen({onBack,onDetected}) {
  const [state,setState]=useState("scanning"); // scanning | detected
  const [progress,setProgress]=useState(0);

  useEffect(()=>{
    if(state!=="scanning") return;
    const t=setTimeout(()=>setState("detected"),2600);
    const iv=setInterval(()=>setProgress(p=>Math.min(p+4,100)),100);
    return ()=>{clearTimeout(t);clearInterval(iv)};
  },[state]);

  const PLANT={code:"R-2024-B07-L3-042",variedad:"Red Naomi",bloque:"B7",cama:"Cama 07",ciclo:"Ciclo 3"};

  return <div style={{flex:1,display:"flex",flexDirection:"column",background:"#051a12",position:"relative"}}>
    <SBar light/>

    {/* Top bar overlay */}
    <div style={{padding:"12px 20px 14px",display:"flex",alignItems:"center",gap:14,flexShrink:0,
      background:"rgba(0,0,0,.3)"}}>
      <button onClick={onBack} style={{width:40,height:40,borderRadius:12,border:"none",
        background:"rgba(255,255,255,.18)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M14 17l-6-6 6-6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <div>
        <p style={{color:"rgba(255,255,255,.65)",fontSize:11,fontWeight:700,letterSpacing:".07em",textTransform:"uppercase"}}>Escaneando</p>
        <p style={{color:"white",fontSize:17,fontWeight:900}}>Código QR de planta</p>
      </div>
    </div>

    {/* Camera bg */}
    <div style={{flex:1,position:"relative",overflow:"hidden",
      background:"radial-gradient(ellipse at 60% 40%, #1a3a28 0%, #051a10 60%, #020e08 100%)"}}>

      {/* Bokeh effect */}
      {[[18,22,60],[55,68,40],[72,30,50],[30,75,35]].map(([x,y,o],i)=>(
        <div key={i} style={{position:"absolute",left:`${x}%`,top:`${y}%`,
          width:80,height:80,borderRadius:"50%",
          background:"rgba(100,200,130,.07)",filter:"blur(20px)",opacity:o/100}}/>
      ))}

      {/* Plant silhouette */}
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
        <div style={{fontSize:140,opacity:.08,filter:"blur(3px)",transform:"translateY(-20px)"}}>🌹</div>
      </div>

      {/* Scan box + corners */}
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",
        alignItems:"center",justifyContent:"center",gap:24}}>

        <div style={{position:"relative",width:220,height:220}}>
          {/* Dark overlay outside box done with box-shadow */}
          <div style={{position:"absolute",inset:-1000,
            boxShadow:`0 0 0 1000px rgba(5,26,18,${state==="detected"?.6:.72})`,
            borderRadius:24,pointerEvents:"none",zIndex:0}}/>

          {/* Box bg */}
          <div style={{position:"absolute",inset:0,borderRadius:22,
            background:state==="detected"?"rgba(30,122,58,.12)":"rgba(255,255,255,.03)",
            border:state==="detected"?`2px solid ${C.ok}`:"2px solid rgba(255,255,255,.15)",
            transition:"all .4s ease",zIndex:1}}/>

          {/* Corners */}
          {[
            {top:0,left:0,borderTop:"3px solid",borderLeft:"3px solid",borderRadius:"6px 0 0 0"},
            {top:0,right:0,borderTop:"3px solid",borderRight:"3px solid",borderRadius:"0 6px 0 0"},
            {bottom:0,left:0,borderBottom:"3px solid",borderLeft:"3px solid",borderRadius:"0 0 0 6px"},
            {bottom:0,right:0,borderBottom:"3px solid",borderRight:"3px solid",borderRadius:"0 0 6px 0"},
          ].map((pos,i)=>(
            <div key={i} style={{
              position:"absolute",width:32,height:32,
              borderColor:state==="detected"?C.ok:C.pri,
              transition:"border-color .4s",zIndex:2,...pos}}/>
          ))}

          {/* Scan line */}
          {state==="scanning"&&(
            <div className="qr-scan-line" style={{position:"absolute",left:16,right:16,zIndex:3}}/>
          )}

          {/* Success check */}
          {state==="detected"&&(
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",
              justifyContent:"center",zIndex:4,animation:"scanSuccess .4s ease"}}>
              <div style={{width:64,height:64,borderRadius:"50%",background:C.ok,
                display:"flex",alignItems:"center",justifyContent:"center",
                boxShadow:`0 0 0 12px rgba(30,122,58,.2)`}}>
                <svg width="32" height="24" fill="none">
                  <path d="M2 12L12 22L30 2" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
                    style={{strokeDasharray:60,strokeDashoffset:0,animation:"checkDraw .4s ease .1s both"}}/>
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Status text */}
        <div style={{textAlign:"center"}}>
          {state==="scanning"?(
            <div>
              <p style={{color:"white",fontSize:15,fontWeight:700,marginBottom:8}}>
                Buscando código QR...
              </p>
              {/* Progress dots */}
              <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                {[0,1,2].map(i=>(
                  <div key={i} style={{width:8,height:8,borderRadius:"50%",
                    background:C.pri,opacity:.4+((Math.floor(Date.now()/400)%3===i)?0.6:0),
                    transition:"opacity .2s"}}/>
                ))}
              </div>
            </div>
          ):(
            <p style={{color:C.ok,fontSize:16,fontWeight:800,animation:"scanSuccess .4s ease"}}>
              ✅ QR detectado
            </p>
          )}
        </div>
      </div>
    </div>

    {/* Plant info card — slides up when detected */}
    {state==="detected"&&(
      <div style={{background:C.white,borderRadius:"24px 24px 0 0",padding:"20px 20px 32px",
        flexShrink:0,animation:"slideUp .4s cubic-bezier(.22,.68,0,1.2)"}}>
        <div style={{width:36,height:5,borderRadius:3,background:C.border,margin:"0 auto 18px"}}/>
        <p style={{fontSize:13,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",marginBottom:12}}>
          Planta identificada
        </p>
        <div style={{display:"flex",gap:14,alignItems:"center",marginBottom:16}}>
          <div style={{width:52,height:52,borderRadius:15,background:C.priLt,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>🌹</div>
          <div>
            <p style={{fontSize:16,fontWeight:900,color:C.text}}>{PLANT.code}</p>
            <p style={{fontSize:12,color:C.muted,fontWeight:700,marginTop:2}}>{PLANT.variedad} · {PLANT.ciclo}</p>
          </div>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
          {[{l:"📍 "+PLANT.cama},{l:"🏷️ Bloque "+PLANT.bloque},{l:"📅 Día 38"}].map((t,i)=>(
            <span key={i} style={{fontSize:12,padding:"4px 10px",borderRadius:100,
              background:C.priLt,color:C.pri,fontWeight:700}}>{t.l}</span>
          ))}
        </div>
        <button className="btn" onClick={()=>onDetected(PLANT)}
          style={{background:`linear-gradient(135deg,${C.priDk},${C.pri})`,color:"white",
            display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          Tomar foto
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="6" width="18" height="14" rx="3" stroke="white" strokeWidth="2"/>
            <circle cx="11" cy="13" r="4" stroke="white" strokeWidth="2"/>
            <path d="M7 6l1.5-3h5L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    )}
  </div>;
}

// ════════════════════════════════════════════════════════════
// CAMERA SCREEN
// ════════════════════════════════════════════════════════════
function CameraScreen({plant,onBack,onConfirm}) {
  const [state,setState]=useState("viewfinder"); // viewfinder | flash | preview

  function capture(){
    setState("flash");
    setTimeout(()=>setState("preview"),350);
  }

  return <div style={{flex:1,display:"flex",flexDirection:"column",background:"#051a12"}}>
    <SBar light/>

    {/* Flash overlay */}
    {state==="flash"&&(
      <div style={{position:"absolute",inset:0,background:"white",zIndex:99,
        animation:"flash .35s ease forwards",pointerEvents:"none"}}/>
    )}

    {/* Viewfinder / Preview */}
    <div style={{flex:1,position:"relative",overflow:"hidden",
      background:state==="preview"
        ?"linear-gradient(145deg,#1a4a26 0%,#2d6b3a 35%,#9b4a6a 70%,#c96b8a 100%)"
        :"radial-gradient(ellipse at 55% 38%,#1a3a24 0%,#051a10 60%,#020e08 100%)"}}>

      {/* Bokeh */}
      {state==="viewfinder"&&[[15,25,50],[60,65,40],[75,28,45],[35,72,38]].map(([x,y,o],i)=>(
        <div key={i} style={{position:"absolute",left:`${x}%`,top:`${y}%`,
          width:90,height:90,borderRadius:"50%",background:"rgba(100,200,130,.07)",filter:"blur(22px)",opacity:o/100}}/>
      ))}

      {/* Rose */}
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:state==="preview"?130:110,
            filter:state==="preview"?"brightness(1.15)":"blur(1px) brightness(.85)",
            transition:"all .3s",transform:"translateY(-10px)"}}>🌹</div>
          {state==="preview"&&(
            <div style={{color:"rgba(255,255,255,.7)",fontSize:12,fontWeight:700,
              marginTop:4,letterSpacing:".06em",textShadow:"0 1px 4px rgba(0,0,0,.5)"}}>
              {plant?.code||"R-2024-B07-L3-042"}
            </div>
          )}
        </div>
      </div>

      {/* Camera UI overlay — viewfinder mode */}
      {state==="viewfinder"&&<>
        {/* Plant chip */}
        <div style={{position:"absolute",top:14,left:0,right:0,display:"flex",justifyContent:"center"}}>
          <div style={{background:"rgba(0,0,0,.5)",backdropFilter:"blur(8px)",borderRadius:100,
            padding:"6px 16px",display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:14}}>🌹</span>
            <span style={{color:"white",fontSize:12,fontWeight:700}}>{plant?.code||"R-2024-B07-L3-042"}</span>
          </div>
        </div>

        {/* Crosshair frame */}
        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{width:180,height:180,position:"relative"}}>
            {[{top:0,left:0,borderTop:"2px solid",borderLeft:"2px solid"},
              {top:0,right:0,borderTop:"2px solid",borderRight:"2px solid"},
              {bottom:0,left:0,borderBottom:"2px solid",borderLeft:"2px solid"},
              {bottom:0,right:0,borderBottom:"2px solid",borderRight:"2px solid"},
            ].map((p,i)=>(
              <div key={i} style={{position:"absolute",width:28,height:28,
                borderColor:"rgba(255,255,255,.7)",...p}}/>
            ))}
          </div>
        </div>
      </>}

      {/* Preview check badge */}
      {state==="preview"&&(
        <div style={{position:"absolute",top:14,right:14,background:"rgba(30,122,58,.9)",
          borderRadius:12,padding:"7px 14px",display:"flex",alignItems:"center",gap:7,
          backdropFilter:"blur(8px)"}}>
          <svg width="13" height="10" fill="none"><path d="M1 5l3.5 3.5L12 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span style={{color:"white",fontSize:12,fontWeight:800}}>Foto lista</span>
        </div>
      )}
    </div>

    {/* Controls */}
    {state==="viewfinder"?(
      <div style={{background:"rgba(0,0,0,.65)",backdropFilter:"blur(10px)",padding:"20px 24px 32px",
        flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <button onClick={onBack} style={{width:48,height:48,borderRadius:"50%",border:"none",
          background:"rgba(255,255,255,.12)",cursor:"pointer",
          display:"flex",alignItems:"center",justifyContent:"center"}}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M14 17l-6-6 6-6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button className="shutter-btn" onClick={capture}>
          <div className="shutter-inner"/>
        </button>
        <div style={{width:48,height:48}}/>
      </div>
    ):(
      <div style={{background:"rgba(0,0,0,.7)",backdropFilter:"blur(10px)",padding:"20px 20px 32px",
        flexShrink:0,display:"flex",gap:12}}>
        <button className="btn2" onClick={()=>setState("viewfinder")}
          style={{flex:1,borderColor:"rgba(255,255,255,.3)",color:"white",background:"rgba(255,255,255,.08)"}}>
          Retomar
        </button>
        <button className="btn" onClick={onConfirm}
          style={{flex:2,background:`linear-gradient(135deg,${C.ok},#2aaa52)`,color:"white"}}>
          Usar esta foto ✓
        </button>
      </div>
    )}
  </div>;
}

// ════════════════════════════════════════════════════════════
// BOTTOM SHEET (stage selector)
// ════════════════════════════════════════════════════════════
function BottomSheet({selected,onSelect,onClose}) {
  return <div className="bs-ov" onClick={onClose}>
    <div className="bs-panel" onClick={e=>e.stopPropagation()}>
      <div style={{width:40,height:5,borderRadius:3,background:C.border,margin:"12px auto 0"}}/>
      <div style={{padding:"14px 20px 10px",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
        <div>
          <p style={{fontSize:19,fontWeight:900,color:C.text}}>Estado fenológico</p>
          <p style={{fontSize:12,color:C.muted,marginTop:2,fontWeight:600}}>12 estados · deslizá para ver todos</p>
        </div>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,border:"none",background:C.bg,cursor:"pointer",fontSize:16,color:C.mid,fontWeight:700}}>✕</button>
      </div>
      <div style={{margin:"0 16px 10px",padding:"10px 14px",borderRadius:12,background:C.bg,
        border:`1.5px solid ${C.border}`,display:"flex",gap:8,alignItems:"center",flexShrink:0}}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="5" stroke={C.muted} strokeWidth="1.5"/>
          <path d="M11 11l3 3" stroke={C.muted} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <p style={{fontSize:13,color:C.muted,fontWeight:600}}>Buscar estado fenológico...</p>
      </div>
      <div className="bs-list">
        {STAGES.map(s=>{
          const isSel=selected?.id===s.id; const isCos=s.id==="cosecha";
          return <div key={s.id} className={`bsi${isSel?" sel":""}`}
            style={isSel&&isCos?{background:"#e8f5ed",borderColor:C.ok}:{}}
            onClick={()=>onSelect(s)}>
            <div style={{width:34,height:34,borderRadius:10,flexShrink:0,
              background:isSel?(isCos?C.ok:C.pri):"#f0f4f6",
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:11,fontWeight:900,color:isSel?"white":C.muted,transition:"all .2s"}}>{s.short}</div>
            <span style={{fontSize:22,flexShrink:0}}>{s.icon}</span>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:14,fontWeight:800,color:isSel?(isCos?C.ok:C.pri):C.text}}>{s.label}</p>
              <p style={{fontSize:11,color:C.muted,marginTop:2,lineHeight:1.35,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.desc}</p>
            </div>
            {isSel&&<div style={{width:22,height:22,borderRadius:"50%",background:isCos?C.ok:C.pri,
              display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <svg width="12" height="9" fill="none">
                <path d="M1 4.5L4.5 8 11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>}
          </div>;
        })}
      </div>
    </div>
  </div>;
}

// ════════════════════════════════════════════════════════════
// REGISTRO CORTE Y PINCH
// ════════════════════════════════════════════════════════════
function RegistroScreen({plant,stage,sheetOpen,darBaja,bajaPanel,bajaReason,
  onBack,onOpenSheet,onCloseSheet,onSelectStage,onToggleBaja,onSelectBaja,onSave}) {
  const isCosecha=stage?.id==="cosecha";
  const canSave=stage&&(!darBaja||bajaReason);
  const si=stage?STAGES.findIndex(s=>s.id===stage.id):-1;

  return <>
    <TopBar title="Corte y Pinch" subtitle="Registrar" onBack={onBack}/>
    <div className="scroll">

      {/* Plant info */}
      <div style={{margin:"16px 16px 0",background:C.white,borderRadius:20,padding:"15px 16px",
        border:`1.5px solid ${C.border}`,boxShadow:"0 2px 10px rgba(0,0,0,.06)"}}>
        <div style={{display:"flex",gap:13,alignItems:"center"}}>
          {/* Thumb photo */}
          <div style={{width:52,height:52,borderRadius:14,flexShrink:0,overflow:"hidden",
            background:"linear-gradient(135deg,#1a3a20,#2d6b3a)",
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🌹</div>
          <div style={{flex:1}}>
            <p style={{fontSize:11,color:C.muted,fontWeight:700,letterSpacing:".07em",textTransform:"uppercase"}}>
              {plant?.variedad||"Red Naomi"} · Ciclo 3
            </p>
            <p style={{fontSize:15,fontWeight:900,color:C.text,letterSpacing:"-.01em"}}>
              {plant?.code||"R-2024-B07-L3-042"}
            </p>
            <div style={{display:"flex",gap:7,marginTop:5,flexWrap:"wrap"}}>
              {[`📍 ${plant?.cama||"Cama 07"}`,`Bloque ${plant?.bloque||"B7"}`,`📅 Día 38`].map((t,i)=>(
                <span key={i} style={{fontSize:11,padding:"3px 9px",borderRadius:100,
                  background:C.priLt,color:C.pri,fontWeight:700}}>{t}</span>
              ))}
              {/* Foto chip — shows that photo was taken */}
              <span style={{fontSize:11,padding:"3px 9px",borderRadius:100,
                background:C.okLt,color:C.ok,fontWeight:700}}>📷 Foto registrada</span>
            </div>
          </div>
        </div>
      </div>

      {/* Estado selector */}
      <div style={{padding:"18px 16px 0"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <p style={{fontSize:13,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase"}}>Estado fenológico</p>
          <span style={{fontSize:12,color:C.danger,fontWeight:700}}>Requerido *</span>
        </div>
        <div className={`sel-field${stage?" filled":""}`} onClick={onOpenSheet}>
          <div style={{width:48,height:48,borderRadius:14,flexShrink:0,
            background:stage?C.priLt:C.bg,display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:24,transition:"background .2s"}}>{stage?stage.icon:"🌿"}</div>
          <div style={{flex:1}}>
            <p style={{fontSize:14,fontWeight:800,color:stage?C.pri:C.muted}}>
              {stage?`${stage.short} · ${stage.label}`:"Seleccionar estado"}</p>
            <p style={{fontSize:12,color:C.muted,marginTop:2,fontWeight:600}}>
              {stage?stage.desc:"12 estados disponibles"}</p>
          </div>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none"
            style={{flexShrink:0,transition:"transform .3s",transform:sheetOpen?"rotate(180deg)":""}}>
            <path d="M5 8.5l6 6 6-6" stroke={stage?C.pri:C.muted} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>

      {/* Progress bar */}
      {stage&&<div className="anim-in" style={{padding:"14px 16px 0"}}>
        <div style={{display:"flex",gap:2.5,marginBottom:5}}>
          {STAGES.map((_,i)=><div key={i} style={{flex:1,height:5,borderRadius:2.5,
            background:i<si?C.pri:i===si?(isCosecha?C.ok:C.pri):C.border,
            opacity:i<si?.6:1,transition:"background .3s"}}/>)}
        </div>
        <div style={{display:"flex",justifyContent:"space-between"}}>
          <span style={{fontSize:11,color:C.muted,fontWeight:600}}>Pinch</span>
          <span style={{fontSize:12,fontWeight:800,color:isCosecha?C.ok:C.pri}}>{stage.short}/12 · {stage.label}</span>
          <span style={{fontSize:11,color:C.muted,fontWeight:600}}>Cosecha</span>
        </div>
      </div>}

      {/* Cosecha banner */}
      {isCosecha&&<div className="anim-in" style={{margin:"14px 16px 0",background:C.ok,borderRadius:18,padding:"16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:36}}>🏆</span>
          <div>
            <p style={{color:"white",fontWeight:900,fontSize:16}}>¡Lista para cosechar!</p>
            <p style={{color:"rgba(255,255,255,.8)",fontSize:12,marginTop:3,lineHeight:1.4}}>Esta planta completó su ciclo con éxito.</p>
          </div>
        </div>
        <div style={{marginTop:14,display:"flex",background:"rgba(255,255,255,.14)",borderRadius:12,overflow:"hidden"}}>
          {[{v:"72",l:"días ciclo"},{v:"60cm",l:"tallo est."},{v:"Calidad A",l:"clasificación"}].map((x,i)=>(
            <div key={i} style={{flex:1,padding:"10px 0",textAlign:"center",borderLeft:i>0?"1px solid rgba(255,255,255,.2)":undefined}}>
              <p style={{color:"white",fontWeight:900,fontSize:15}}>{x.v}</p>
              <p style={{color:"rgba(255,255,255,.65)",fontSize:11,marginTop:2,fontWeight:600}}>{x.l}</p>
            </div>
          ))}
        </div>
      </div>}

      {/* Dar de baja */}
      {stage&&!isCosecha&&<div style={{padding:"16px 16px 0"}}>
        <div style={{padding:"15px 16px",borderRadius:18,
          border:`2.5px solid ${darBaja?C.danger:C.border}`,
          background:darBaja?C.dangerLt:C.white,cursor:"pointer",transition:"all .25s"}}
          onClick={()=>onToggleBaja(!darBaja)}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:13,background:darBaja?C.dangerMd:C.bg,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,transition:"background .3s"}}>
                {darBaja?"🚫":"⚪"}
              </div>
              <div>
                <p style={{fontWeight:800,fontSize:15,color:darBaja?C.danger:C.text}}>Dar de baja</p>
                <p style={{fontSize:12,color:C.muted,marginTop:2,fontWeight:600}}>La planta no alcanzó cosecha</p>
              </div>
            </div>
            <div style={{width:50,height:28,borderRadius:14,background:darBaja?C.danger:C.border,
              position:"relative",transition:"background .3s",flexShrink:0}}>
              <div style={{width:22,height:22,borderRadius:"50%",background:"white",position:"absolute",
                top:3,left:darBaja?25:3,transition:"left .3s",boxShadow:"0 2px 6px rgba(0,0,0,.15)"}}/>
            </div>
          </div>
        </div>

        <div className={`sp${bajaPanel?" open":" closed"}`}>
          <div style={{paddingTop:12}}>
            <div style={{background:"#fff8e7",border:"1.5px solid #f0d57a",borderRadius:14,
              padding:"12px 14px",display:"flex",gap:10,alignItems:"flex-start",marginBottom:12}}>
              <span style={{fontSize:17,flexShrink:0}}>ℹ️</span>
              <p style={{fontSize:12,color:"#7a5a10",lineHeight:1.5,fontWeight:600}}>
                Al dar de baja, la planta queda como <strong>pérdida del ciclo</strong> y no se contabilizará en producción.
              </p>
            </div>
            <p style={{fontSize:12,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",marginBottom:10}}>Motivo de baja *</p>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {BAJA_REASONS.map(r=>(
                <div key={r.id} className={`reason-card${bajaReason?.id===r.id?" sel":""}`}
                  onClick={()=>onSelectBaja(r)}>
                  <div style={{width:44,height:44,borderRadius:13,flexShrink:0,
                    background:bajaReason?.id===r.id?C.dangerMd:C.bg,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,transition:"background .2s"}}>{r.icon}</div>
                  <div style={{flex:1}}>
                    <p style={{fontWeight:800,fontSize:14,color:bajaReason?.id===r.id?C.danger:C.text}}>{r.label}</p>
                    <p style={{fontSize:12,color:C.muted,marginTop:2,fontWeight:600}}>{r.desc}</p>
                  </div>
                  <div style={{width:22,height:22,borderRadius:"50%",flexShrink:0,
                    border:`2.5px solid ${bajaReason?.id===r.id?C.danger:C.border}`,
                    background:bajaReason?.id===r.id?C.danger:"transparent",
                    display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}>
                    {bajaReason?.id===r.id&&<svg width="11" height="8" fill="none">
                      <path d="M1 4L4 7l6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>}

      {/* Observaciones */}
      <div style={{padding:"18px 16px 0"}}>
        <p style={{fontSize:13,fontWeight:800,color:C.muted,letterSpacing:".07em",textTransform:"uppercase",marginBottom:10}}>
          Observaciones <span style={{fontStyle:"italic",fontWeight:500,textTransform:"none"}}>— opcional</span>
        </p>
        <textarea placeholder="Agrega notas sobre el estado de la planta..."
          style={{width:"100%",padding:"14px 16px",borderRadius:16,border:`2px solid ${C.border}`,
            fontFamily:"'Nunito',sans-serif",fontSize:14,fontWeight:600,color:C.text,
            background:C.white,resize:"none",outline:"none",height:88,lineHeight:1.5,transition:"border-color .2s"}}
          onFocus={e=>e.target.style.borderColor=C.pri}
          onBlur={e=>e.target.style.borderColor=C.border}/>
      </div>

      <div style={{padding:"18px 16px 0",display:"flex",flexDirection:"column",gap:10}}>
        {darBaja?(
          <button className="btn" disabled={!canSave} onClick={onSave}
            style={{background:canSave?`linear-gradient(135deg,${C.danger},#e05a6a)`:"#e0d8ce",
              color:canSave?"white":"#b0a89e"}}>
            🚫 Registrar baja · {bajaReason?.label||"seleccioná motivo"}
          </button>
        ):(
          <button className="btn" disabled={!canSave} onClick={onSave}
            style={{background:canSave?(isCosecha?`linear-gradient(135deg,${C.ok},#2aaa52)`:`linear-gradient(135deg,${C.priDk},${C.pri})`):"#d5e2e8",
              color:canSave?"white":"#8aa0a8"}}>
            {isCosecha?"⭐ Confirmar cosecha":"✅ Guardar registro"}
          </button>
        )}
        <button className="btn2" onClick={onBack}>Cancelar</button>
      </div>
    </div>
    {sheetOpen&&<BottomSheet selected={stage} onSelect={onSelectStage} onClose={onCloseSheet}/>}
  </>;
}

// ════════════════════════════════════════════════════════════
// SUCCESS SCREEN
// ════════════════════════════════════════════════════════════
function SuccessScreen({stage,darBaja,bajaReason,isCosecha,onBack}) {
  return <>
    <div style={{background:darBaja?`linear-gradient(170deg,${C.danger},#e05a6a)`:`linear-gradient(170deg,${C.priDk},${C.pri})`,
      padding:"12px 20px 18px",flexShrink:0,display:"flex",alignItems:"center",gap:14}}>
      <button onClick={onBack} style={{width:40,height:40,borderRadius:12,border:"none",
        background:"rgba(255,255,255,.18)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M14 17l-6-6 6-6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <p style={{color:"white",fontSize:17,fontWeight:900}}>
        {darBaja?"Baja registrada":isCosecha?"Cosecha registrada":"Registro guardado"}
      </p>
    </div>
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"40px 28px",textAlign:"center",animation:"slideIn .4s ease"}}>
      <div style={{width:90,height:90,borderRadius:"50%",
        background:darBaja?`linear-gradient(135deg,${C.danger},#e05a6a)`:`linear-gradient(135deg,${C.ok},#2aaa52)`,
        display:"flex",alignItems:"center",justifyContent:"center",marginBottom:24,
        boxShadow:`0 16px 40px ${darBaja?"rgba(192,37,58,.3)":"rgba(30,122,58,.3)"}`}}>
        <svg width="42" height="32" viewBox="0 0 42 32" fill="none">
          <path d="M3 16L16 29L39 3" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
            style={{strokeDasharray:70,strokeDashoffset:0,animation:"checkDraw .5s ease .2s both"}}/>
        </svg>
      </div>
      <h2 style={{fontSize:26,fontWeight:900,color:C.text,marginBottom:10}}>
        {darBaja?"Baja registrada":isCosecha?"¡Excelente trabajo!":"¡Registro exitoso!"}
      </h2>
      <p style={{fontSize:14,color:C.mid,lineHeight:1.6,marginBottom:32,fontWeight:600}}>
        {darBaja?`Planta dada de baja por: ${bajaReason?.label}.`
          :isCosecha?"La planta completó su ciclo exitosamente."
          :`Estado "${stage?.label}" guardado correctamente.`}
      </p>
      <div style={{width:"100%",background:C.bg,borderRadius:18,padding:"16px 20px",textAlign:"left",marginBottom:28,border:`1.5px solid ${C.border}`}}>
        {[{l:"Planta",v:"R-2024-B07-L3-042"},{l:"Estado",v:stage?.label},
          {l:"Acción",v:darBaja?`Baja · ${bajaReason?.label}`:isCosecha?"Cosecha ⭐":"Avance ✅",vc:darBaja?C.danger:C.ok},
          {l:"Foto",v:"📷 Incluida",vc:C.pri},{l:"Fecha",v:"Mié 3 jun, 9:41 AM"},
        ].map(r=>(
          <div key={r.l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
            padding:"7px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:13,color:C.muted,fontWeight:700}}>{r.l}</span>
            <span style={{fontSize:13,fontWeight:800,color:r.vc||C.text}}>{r.v}</span>
          </div>
        ))}
      </div>
      <button className="btn" onClick={onBack}
        style={{background:`linear-gradient(135deg,${C.priDk},${C.pri})`,color:"white",marginBottom:12}}>
        Volver al inicio
      </button>
      <button className="btn2" onClick={onBack}>Registrar otra planta</button>
    </div>
  </>;
}

// ════════════════════════════════════════════════════════════
// APP ROOT
// ════════════════════════════════════════════════════════════
export default function ExpofloresV2() {
  // Navigation
  const [screen,setScreen]=useState("home");
  const [menuOpen,setMenuOpen]=useState(false);

  // Tasks completion
  const [tasks,setTasks]=useState({sensor:false,dli:true,foto:false,corte:false});

  // Photo flow state
  const [photoPlant,setPhotoPlant]=useState(null);  // plant from QR scan
  const [photoTaken,setPhotoTaken]=useState(false); // whether photo was confirmed

  // Registro state
  const [stage,setStage]=useState(null);
  const [sheetOpen,setSheetOpen]=useState(false);
  const [darBaja,setDarBaja]=useState(false);
  const [bajaPanel,setBajaPanel]=useState(false);
  const [bajaReason,setBajaReason]=useState(null);

  const isCosecha=stage?.id==="cosecha";

  function goHome() {
    setScreen("home");
    setStage(null); setSheetOpen(false);
    setDarBaja(false); setBajaPanel(false); setBajaReason(null);
    setPhotoPlant(null); setPhotoTaken(false);
  }

  function handleSelectStage(s) {
    setStage(s); setSheetOpen(false);
    setDarBaja(false); setBajaPanel(false); setBajaReason(null);
  }

  function handleToggleBaja(v) { setDarBaja(v); setBajaPanel(v); if(!v) setBajaReason(null); }

  function handleSave() {
    if(screen==="registro"){
      setTasks(t=>({...t,corte:true}));
    }
    setScreen("success");
  }

  // Photo flow
  function handleQRDetected(plant) {
    setPhotoPlant(plant);
    setScreen("camera");
  }

  function handlePhotoConfirmed() {
    setPhotoTaken(true);
    // go to registro with plant pre-loaded from QR
    setScreen("registro");
  }

  return (
    <div className="ef-root">
      <style>{GCSS}</style>
      <div className="ef-phone">
        <SBar/>

        {screen==="home"&&
          <HomeScreen tasks={tasks} onGo={(t)=>{
            if(t==="foto"){ setPhotoPlant(null); setPhotoTaken(false); }
            setScreen(t);
          }} onMore={()=>setMenuOpen(true)}/>}

        {screen==="foto"&&
          <FotoScreen onBack={()=>setScreen("home")} onQR={()=>setScreen("qr")}
            photoPreview={photoTaken}/>}

        {screen==="qr"&&
          <QRScanScreen onBack={()=>setScreen("foto")} onDetected={handleQRDetected}/>}

        {screen==="camera"&&
          <CameraScreen plant={photoPlant} onBack={()=>setScreen("qr")}
            onConfirm={handlePhotoConfirmed}/>}

        {screen==="registro"&&
          <RegistroScreen plant={photoPlant}
            stage={stage} sheetOpen={sheetOpen}
            darBaja={darBaja} bajaPanel={bajaPanel} bajaReason={bajaReason}
            onBack={goHome}
            onOpenSheet={()=>setSheetOpen(true)}
            onCloseSheet={()=>setSheetOpen(false)}
            onSelectStage={handleSelectStage}
            onToggleBaja={handleToggleBaja}
            onSelectBaja={setBajaReason}
            onSave={handleSave}/>}

        {screen==="success"&&
          <SuccessScreen stage={stage} darBaja={darBaja} bajaReason={bajaReason}
            isCosecha={isCosecha} onBack={goHome}/>}

        {menuOpen&&<HamMenu onClose={()=>setMenuOpen(false)}/>}
      </div>
    </div>
  );
}
