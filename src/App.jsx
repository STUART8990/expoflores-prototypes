import { useState } from 'react'
import ExpofloresV2   from './prototypes/ExpofloresV2'
import SelectorComparativa from './prototypes/SelectorComparativa'
import RosaTracker    from './prototypes/RosaTracker'

// ─── Registry: add new prototypes here ──────────────────────
const PROTOTYPES = [
  {
    id: 'expoflores-v2',
    name: 'EXPOFLORES — Operador de Finca',
    version: 'v2.1',
    desc: 'Home · Tomar foto · QR scan · Cámara · Corte y Pinch · Dar de baja · 12 pantallas navegables',
    tags: ['Mobile', 'Flujo completo', 'Campo'],
    color: '#1A7A8A',
    icon: '🌹',
    component: ExpofloresV2,
    status: 'activo',
  },
  {
    id: 'selector-fenologico',
    name: 'Selector de Estado Fenológico',
    version: 'v1.0',
    desc: 'Comparativa de 3 patrones UI para seleccionar entre 12+ estados: Bottom Sheet · Scroll horizontal · Stepper',
    tags: ['UX Research', 'Comparativa', 'Mobile'],
    color: '#4a7c59',
    icon: '🌿',
    component: SelectorComparativa,
    status: 'activo',
  },
  {
    id: 'rosa-tracker',
    name: 'Rosa Tracker — Registro fenológico',
    version: 'v1.0',
    desc: 'Pantalla de registro de avance por planta con lógica de dar de baja y banner de cosecha',
    tags: ['Formulario', 'Mobile', 'MVP'],
    color: '#c2607a',
    icon: '🌸',
    component: RosaTracker,
    status: 'activo',
  },
]

// ─── Status badge ────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    activo:    { bg: '#e8f5ed', color: '#1e7a3a', label: '● Activo' },
    borrador:  { bg: '#fef0e0', color: '#c96b10', label: '◐ Borrador' },
    archivado: { bg: '#f0f0f0', color: '#888',    label: '○ Archivado' },
  }
  const s = map[status] || map.borrador
  return (
    <span style={{
      fontSize: 11, fontWeight: 800, padding: '3px 10px',
      borderRadius: 100, background: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  )
}

// ─── Tag chip ─────────────────────────────────────────────────
function Tag({ label }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: '3px 9px',
      borderRadius: 100, background: '#f0f4f6', color: '#4a6670',
    }}>
      {label}
    </span>
  )
}

// ─── Prototype Card ───────────────────────────────────────────
function ProtoCard({ proto, onOpen }) {
  return (
    <div
      onClick={() => onOpen(proto.id)}
      style={{
        background: '#fff',
        borderRadius: 20,
        border: '2px solid #e2eaee',
        padding: '22px 22px 18px',
        cursor: 'pointer',
        transition: 'transform .18s, box-shadow .18s, border-color .18s',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,.1)'
        e.currentTarget.style.borderColor = proto.color
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.borderColor = '#e2eaee'
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 15, flexShrink: 0,
          background: proto.color + '18',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26,
        }}>
          {proto.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <StatusBadge status={proto.status} />
            <span style={{ fontSize: 11, color: '#aaa', fontWeight: 600 }}>{proto.version}</span>
          </div>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0d2530', lineHeight: 1.25 }}>
            {proto.name}
          </h2>
        </div>
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: '#5a7080', fontWeight: 600, lineHeight: 1.55 }}>
        {proto.desc}
      </p>

      {/* Tags */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {proto.tags.map(t => <Tag key={t} label={t} />)}
      </div>

      {/* CTA */}
      <div style={{
        marginTop: 4, padding: '11px 0 0',
        borderTop: '1.5px solid #eef2f5',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: proto.color }}>
          Ver prototipo
        </span>
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: proto.color + '15',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M8 3l5 5-5 5" stroke={proto.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  )
}

// ─── Viewer wrapper ───────────────────────────────────────────
function ProtoViewer({ proto, onBack }) {
  const Comp = proto.component
  return (
    <div style={{ minHeight: '100vh', background: '#0d2530' }}>
      {/* Slim top bar */}
      <div style={{
        background: '#0e5866', padding: '10px 20px',
        display: 'flex', alignItems: 'center', gap: 14,
        position: 'sticky', top: 0, zIndex: 999,
        borderBottom: '1px solid rgba(255,255,255,.1)',
      }}>
        <button
          onClick={onBack}
          style={{
            padding: '7px 14px', borderRadius: 10, border: 'none',
            background: 'rgba(255,255,255,.15)', color: 'white',
            cursor: 'pointer', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <path d="M15 6H1M6 1L1 6l5 5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Prototipos
        </button>
        <div style={{ flex: 1 }}>
          <span style={{ color: 'rgba(255,255,255,.6)', fontSize: 11, fontWeight: 700 }}>
            {proto.version} ·
          </span>
          {' '}
          <span style={{ color: 'white', fontSize: 13, fontWeight: 800 }}>{proto.name}</span>
        </div>
        <span style={{
          fontSize: 11, fontWeight: 700,
          background: 'rgba(255,255,255,.12)', color: 'rgba(255,255,255,.8)',
          padding: '4px 10px', borderRadius: 8,
        }}>
          EXPOFLORES
        </span>
      </div>

      {/* Prototype renders itself (has its own phone frame + bg) */}
      <Comp />
    </div>
  )
}

// ─── Hub / Landing ────────────────────────────────────────────
function Hub({ onOpen }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(155deg, #0d2530 0%, #1A7A8A 100%)',
      fontFamily: "'Nunito', sans-serif",
    }}>
      {/* Hero */}
      <div style={{ padding: '48px 24px 40px', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 12,
          background: 'rgba(255,255,255,.08)', borderRadius: 100,
          padding: '8px 18px', marginBottom: 28,
        }}>
          <span style={{ fontSize: 22 }}>🌹</span>
          <span style={{ color: 'rgba(255,255,255,.9)', fontSize: 14, fontWeight: 800, letterSpacing: '.06em' }}>
            EXPOFLORES
          </span>
        </div>

        <h1 style={{
          color: 'white', fontSize: 'clamp(26px, 5vw, 40px)',
          fontWeight: 900, lineHeight: 1.15, marginBottom: 14,
        }}>
          Prototipos de diseño
        </h1>
        <p style={{
          color: 'rgba(255,255,255,.65)', fontSize: 16, fontWeight: 600,
          maxWidth: 480, margin: '0 auto 12px', lineHeight: 1.6,
        }}>
          Sistema de captura de datos para producción y proyección de rosas.
          Flujos mobile-first para el Operador de Finca.
        </p>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,255,255,.1)', borderRadius: 10, padding: '7px 14px',
        }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,.7)', fontWeight: 700 }}>
            📁 {PROTOTYPES.length} prototipos · Hoja Verde Cia. Ltda. · Flor Mare
          </span>
        </div>
      </div>

      {/* Cards */}
      <div style={{
        maxWidth: 900, margin: '0 auto',
        padding: '0 20px 60px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 20,
      }}>
        {PROTOTYPES.map(p => (
          <ProtoCard key={p.id} proto={p} onOpen={onOpen} />
        ))}
      </div>

      {/* Footer */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,.1)',
        padding: '20px 24px',
        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16,
        flexWrap: 'wrap',
      }}>
        <span style={{ color: 'rgba(255,255,255,.4)', fontSize: 12, fontWeight: 600 }}>
          EXPOFLORES · Fase 2 · Diseño UX/UI mobile-first
        </span>
      </div>
    </div>
  )
}

// ─── Root App ─────────────────────────────────────────────────
export default function App() {
  const [activeId, setActiveId] = useState(null)
  const active = PROTOTYPES.find(p => p.id === activeId)

  if (active) {
    return <ProtoViewer proto={active} onBack={() => setActiveId(null)} />
  }

  return <Hub onOpen={setActiveId} />
}
