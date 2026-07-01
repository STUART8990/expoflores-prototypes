import { useState, useEffect } from "react";

const STAGES = [
  { id: "pinch", label: "Pinch", icon: "✂️", color: "#7c6f5c", short: "P" },
  { id: "brotacion", label: "Brotación", icon: "🌱", color: "#4a7c59", short: "B" },
  { id: "desarrollo", label: "Desarrollo", icon: "🌿", color: "#3a6b48", short: "D" },
  { id: "boton", label: "Botón", icon: "🌹", color: "#c2607a", short: "Bt" },
  { id: "apertura", label: "Apertura", icon: "🌸", color: "#d4486a", short: "A" },
  { id: "cosecha", label: "Cosecha", icon: "⭐", color: "#1a6b3a", short: "C" },
];

const BAJA_REASONS = [
  { id: "ciego", label: "Ciego", desc: "Sin desarrollo de botón floral", icon: "👁️" },
  { id: "torcido", label: "Torcido", desc: "Tallo doblado o mal formado", icon: "〰️" },
  { id: "mecanico", label: "Daño mecánico", desc: "Rotura física del tallo", icon: "⚠️" },
  { id: "plaga", label: "Plaga / Enfermedad", desc: "Afectación fitosanitaria", icon: "🦠" },
];

export default function RosaTracker() {
  const [screen, setScreen] = useState("registro"); // registro | confirmar | exito
  const [selectedStage, setSelectedStage] = useState(null);
  const [darDeBaja, setDarDeBaja] = useState(false);
  const [bajaReason, setBajaReason] = useState(null);
  const [showBajaPanel, setShowBajaPanel] = useState(false);
  const [animStage, setAnimStage] = useState(false);
  const [plantCode] = useState("R-2024-B07-L3-042");
  const [camaBed] = useState("Cama 07 · Lote 3");

  const isCosecha = selectedStage?.id === "cosecha";

  useEffect(() => {
    if (selectedStage) {
      setAnimStage(true);
      const t = setTimeout(() => setAnimStage(false), 600);
      return () => clearTimeout(t);
    }
  }, [selectedStage]);

  // When cosecha is selected, reset baja
  useEffect(() => {
    if (isCosecha) {
      setDarDeBaja(false);
      setBajaReason(null);
      setShowBajaPanel(false);
    }
  }, [isCosecha]);

  const canSave = selectedStage && (!darDeBaja || bajaReason);

  const stageIndex = selectedStage ? STAGES.findIndex(s => s.id === selectedStage.id) : -1;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f0eb 0%, #ede8e0 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif",
      padding: "24px 16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

        * { box-sizing: border-box; }

        .phone-frame {
          width: 390px;
          min-height: 844px;
          background: #fff;
          border-radius: 44px;
          box-shadow: 0 32px 80px rgba(0,0,0,0.18), 0 8px 24px rgba(0,0,0,0.1);
          overflow: hidden;
          position: relative;
        }

        .status-bar {
          height: 44px;
          background: #1c3d2b;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
        }

        .stage-pill {
          cursor: pointer;
          border-radius: 12px;
          border: 2px solid transparent;
          transition: all 0.2s ease;
          padding: 10px 8px;
          text-align: center;
          background: #f8f5f0;
        }
        .stage-pill:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .stage-pill.active { border-color: #1c3d2b; background: #edf7f0; }
        .stage-pill.cosecha-active { border-color: #2a8a4a; background: #e8f5ed; }
        .stage-pill.past { opacity: 0.6; }

        .baja-toggle {
          border: 2px solid #e0d8ce;
          border-radius: 16px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.25s ease;
          background: #faf8f5;
        }
        .baja-toggle:hover { border-color: #e05a6a; background: #fff5f6; }
        .baja-toggle.active { border-color: #e05a6a; background: #fff1f2; }

        .reason-card {
          border: 2px solid #e0d8ce;
          border-radius: 14px;
          padding: 14px 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: #faf8f5;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .reason-card:hover { border-color: #e05a6a; transform: translateX(4px); }
        .reason-card.selected { border-color: #e05a6a; background: #fff1f2; }

        .btn-primary {
          width: 100%;
          padding: 16px;
          border-radius: 16px;
          border: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          letter-spacing: 0.01em;
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.15); }
        .btn-primary:active { transform: translateY(0); }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }

        .cosecha-banner {
          background: linear-gradient(135deg, #1c3d2b, #2a6b42);
          border-radius: 16px;
          padding: 16px;
          color: white;
          animation: slideIn 0.4s ease;
        }

        .slide-panel {
          overflow: hidden;
          transition: max-height 0.4s ease, opacity 0.3s ease;
        }
        .slide-panel.open { max-height: 500px; opacity: 1; }
        .slide-panel.closed { max-height: 0; opacity: 0; }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pop {
          0% { transform: scale(1); }
          50% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }
        @keyframes checkmark {
          0% { stroke-dashoffset: 60; }
          100% { stroke-dashoffset: 0; }
        }
        .anim-pop { animation: pop 0.5s ease; }

        .progress-track {
          display: flex;
          align-items: center;
          gap: 0;
          padding: 0 20px;
        }
        .progress-dot {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 2px solid #d0c8be;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          background: #fff;
          color: #9a9085;
          transition: all 0.3s ease;
          flex-shrink: 0;
          z-index: 1;
          position: relative;
        }
        .progress-dot.filled {
          background: #1c3d2b;
          border-color: #1c3d2b;
          color: white;
        }
        .progress-dot.current {
          background: #2a8a4a;
          border-color: #2a8a4a;
          color: white;
          box-shadow: 0 0 0 4px rgba(42,138,74,0.2);
        }
        .progress-dot.cosecha-dot {
          background: linear-gradient(135deg, #1c3d2b, #2a8a4a);
          border-color: #2a8a4a;
          box-shadow: 0 0 0 4px rgba(42,138,74,0.25);
        }
        .progress-line {
          flex: 1;
          height: 3px;
          background: #e0d8ce;
          transition: background 0.4s ease;
        }
        .progress-line.filled { background: #1c3d2b; }

        .tag-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 500;
        }

        .screen-success {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 700px;
          padding: 40px 32px;
          text-align: center;
          animation: slideIn 0.5s ease;
        }
      `}</style>

      {/* Mobile Frame */}
      <div className="phone-frame">

        {/* Status Bar */}
        <div className="status-bar">
          <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, fontWeight: 600 }}>9:41</span>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="rgba(255,255,255,0.8)">
              <rect x="0" y="4" width="3" height="8" rx="1"/>
              <rect x="4" y="2" width="3" height="10" rx="1"/>
              <rect x="8" y="0" width="3" height="12" rx="1"/>
              <rect x="12" y="0" width="3" height="12" rx="1" opacity="0.3"/>
            </svg>
            <svg width="15" height="12" viewBox="0 0 15 12" fill="rgba(255,255,255,0.8)">
              <path d="M7.5 2C9.5 2 11.3 2.8 12.6 4.1L14 2.7C12.3 1 10 0 7.5 0S2.7 1 1 2.7L2.4 4.1C3.7 2.8 5.5 2 7.5 2z"/>
              <path d="M7.5 5C8.8 5 10 5.5 10.9 6.4L12.3 5C11 3.8 9.4 3 7.5 3S4 3.8 2.7 5L4.1 6.4C5 5.5 6.2 5 7.5 5z"/>
              <circle cx="7.5" cy="10" r="2"/>
            </svg>
            <svg width="25" height="12" viewBox="0 0 25 12">
              <rect x="0" y="1" width="22" height="10" rx="3" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5"/>
              <rect x="22.5" y="3.5" width="2" height="5" rx="1" fill="rgba(255,255,255,0.8)"/>
              <rect x="1.5" y="2.5" width="16" height="7" rx="2" fill="rgba(255,255,255,0.9)"/>
            </svg>
          </div>
        </div>

        {/* NAV BAR */}
        <div style={{
          background: "#1c3d2b",
          padding: "12px 20px 16px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer"
          }}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
              <path d="M1 7h16M1 1h16M1 13h10" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Registro de avance
            </p>
            <p style={{ color: "white", fontSize: 16, margin: 0, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>
              🌹 Flora Track
            </p>
          </div>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer"
          }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7.5" stroke="white" strokeWidth="1.5"/>
              <path d="M9 8v5M9 6h.01" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
        </div>

        {/* CONTENT */}
        {screen === "registro" && (
          <div style={{ overflowY: "auto", maxHeight: "calc(844px - 104px)", paddingBottom: 32 }}>

            {/* Plant Card */}
            <div style={{ padding: "20px 20px 0" }}>
              <div style={{
                background: "linear-gradient(135deg, #f5f0ea, #ede8df)",
                borderRadius: 20,
                padding: "18px",
                border: "1px solid #e0d8ce",
                display: "flex",
                gap: 16,
                alignItems: "center",
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: "#1c3d2b",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 26,
                  flexShrink: 0,
                }}>
                  🌹
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 12, color: "#9a9085", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    Variedad · Red Naomi
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: "#1c2b20", letterSpacing: "-0.01em" }}>
                    {plantCode}
                  </p>
                  <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                    <span className="tag-chip" style={{ background: "#e8f0eb", color: "#2a5a3b" }}>
                      📍 {camaBed}
                    </span>
                    <span className="tag-chip" style={{ background: "#f0e8dd", color: "#6b4a2a" }}>
                      📅 Ciclo 3
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Timeline */}
            <div style={{ padding: "20px 20px 0" }}>
              <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 600, color: "#9a9085", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Progreso fenológico
              </p>
              <div className="progress-track">
                {STAGES.map((s, i) => {
                  const isPast = stageIndex > i;
                  const isCurrent = stageIndex === i;
                  const isCos = s.id === "cosecha" && isCurrent;
                  return (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", flex: i < STAGES.length - 1 ? "1" : "none" }}>
                      <div
                        className={`progress-dot ${isPast ? "filled" : ""} ${isCurrent && !isCos ? "current" : ""} ${isCos ? "cosecha-dot" : ""}`}
                        title={s.label}
                      >
                        {isPast ? "✓" : isCos ? "⭐" : s.short}
                      </div>
                      {i < STAGES.length - 1 && (
                        <div className={`progress-line ${isPast || isCurrent ? "filled" : ""}`} />
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 4px 0" }}>
                <span style={{ fontSize: 10, color: "#b0a89e" }}>Pinch</span>
                <span style={{ fontSize: 10, color: "#2a8a4a", fontWeight: 700 }}>Cosecha ⭐</span>
              </div>
            </div>

            {/* Estado Fenológico */}
            <div style={{ padding: "20px 20px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#9a9085", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Estado fenológico
                </p>
                <span style={{ fontSize: 11, color: "#b0a89e", fontStyle: "italic" }}>Requerido</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {STAGES.map((stage) => (
                  <div
                    key={stage.id}
                    className={`stage-pill ${selectedStage?.id === stage.id ? (stage.id === "cosecha" ? "cosecha-active" : "active") : ""} ${animStage && selectedStage?.id === stage.id ? "anim-pop" : ""}`}
                    onClick={() => setSelectedStage(stage)}
                  >
                    <div style={{ fontSize: 22, marginBottom: 4 }}>{stage.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: selectedStage?.id === stage.id ? "#1c3d2b" : "#6b6158", lineHeight: 1.2 }}>
                      {stage.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cosecha Banner */}
            {isCosecha && (
              <div style={{ padding: "16px 20px 0" }}>
                <div className="cosecha-banner">
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ fontSize: 32 }}>🏆</div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em" }}>
                        ¡Lista para cosechar!
                      </p>
                      <p style={{ margin: "4px 0 0", fontSize: 12, opacity: 0.85, lineHeight: 1.4 }}>
                        Esta planta llegó a su etapa final con éxito. Se registrará como cosecha.
                      </p>
                    </div>
                  </div>
                  <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(255,255,255,0.1)", borderRadius: 10, display: "flex", gap: 16 }}>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>72</p>
                      <p style={{ margin: 0, fontSize: 10, opacity: 0.75 }}>días ciclo</p>
                    </div>
                    <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
                    <div style={{ textAlign: "center" }}>
                      <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>60cm</p>
                      <p style={{ margin: 0, fontSize: 10, opacity: 0.75 }}>tallo est.</p>
                    </div>
                    <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
                    <div style={{ textAlign: "center" }}>
                      <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>A</p>
                      <p style={{ margin: 0, fontSize: 10, opacity: 0.75 }}>calidad</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DAR DE BAJA — Solo si NO es cosecha */}
            {!isCosecha && (
              <div style={{ padding: "20px 20px 0" }}>
                {/* Toggle */}
                <div
                  className={`baja-toggle ${darDeBaja ? "active" : ""}`}
                  onClick={() => {
                    if (!darDeBaja) {
                      setDarDeBaja(true);
                      setShowBajaPanel(true);
                    } else {
                      setDarDeBaja(false);
                      setBajaReason(null);
                      setShowBajaPanel(false);
                    }
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: darDeBaja ? "#ffe4e6" : "#f0ece6",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 18, transition: "all 0.3s ease",
                      }}>
                        {darDeBaja ? "🚫" : "⚪"}
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: darDeBaja ? "#c0253a" : "#3a3028" }}>
                          Dar de baja
                        </p>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: "#9a9085", lineHeight: 1.3 }}>
                          La planta no alcanzó cosecha
                        </p>
                      </div>
                    </div>
                    {/* Toggle Switch */}
                    <div style={{
                      width: 48, height: 28, borderRadius: 14,
                      background: darDeBaja ? "#e05a6a" : "#d0c8be",
                      position: "relative",
                      transition: "background 0.3s ease",
                      flexShrink: 0,
                    }}>
                      <div style={{
                        width: 22, height: 22,
                        borderRadius: "50%",
                        background: "white",
                        position: "absolute",
                        top: 3,
                        left: darDeBaja ? 23 : 3,
                        transition: "left 0.3s ease",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                      }} />
                    </div>
                  </div>
                </div>

                {/* Razón de baja — panel deslizable */}
                <div className={`slide-panel ${showBajaPanel ? "open" : "closed"}`}>
                  <div style={{ paddingTop: 12 }}>
                    {/* Aviso contextual */}
                    <div style={{
                      background: "#fff8e7",
                      border: "1px solid #f5d97a",
                      borderRadius: 12,
                      padding: "12px 14px",
                      display: "flex",
                      gap: 10,
                      alignItems: "flex-start",
                      marginBottom: 12,
                    }}>
                      <span style={{ fontSize: 16, flexShrink: 0 }}>ℹ️</span>
                      <p style={{ margin: 0, fontSize: 12, color: "#7a5c10", lineHeight: 1.45 }}>
                        Al dar de baja, la planta queda registrada como <strong>pérdida del ciclo</strong> y no se contabilizará en producción.
                      </p>
                    </div>

                    <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 600, color: "#9a9085", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                      Motivo de baja *
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {BAJA_REASONS.map((reason) => (
                        <div
                          key={reason.id}
                          className={`reason-card ${bajaReason?.id === reason.id ? "selected" : ""}`}
                          onClick={() => setBajaReason(reason)}
                        >
                          <div style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: bajaReason?.id === reason.id ? "#ffe4e6" : "#f0ece6",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 18, flexShrink: 0,
                            transition: "background 0.2s ease",
                          }}>
                            {reason.icon}
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{
                              margin: 0, fontWeight: 700, fontSize: 14,
                              color: bajaReason?.id === reason.id ? "#c0253a" : "#2c2420",
                            }}>
                              {reason.label}
                            </p>
                            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#9a9085" }}>
                              {reason.desc}
                            </p>
                          </div>
                          <div style={{
                            width: 22, height: 22, borderRadius: "50%",
                            border: `2px solid ${bajaReason?.id === reason.id ? "#e05a6a" : "#d0c8be"}`,
                            background: bajaReason?.id === reason.id ? "#e05a6a" : "transparent",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all 0.2s ease",
                            flexShrink: 0,
                          }}>
                            {bajaReason?.id === reason.id && (
                              <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                                <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Observaciones */}
            <div style={{ padding: "20px 20px 0" }}>
              <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 600, color: "#9a9085", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Observaciones <span style={{ fontStyle: "italic", fontWeight: 400 }}>(opcional)</span>
              </p>
              <textarea
                placeholder="Agrega notas sobre el estado de la planta..."
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: "2px solid #e0d8ce",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  color: "#2c2420",
                  background: "#faf8f5",
                  resize: "none",
                  outline: "none",
                  height: 88,
                  lineHeight: 1.5,
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "#1c3d2b"}
                onBlur={e => e.target.style.borderColor = "#e0d8ce"}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ padding: "20px 20px 0" }}>
              {darDeBaja ? (
                // Dar de baja — botón rojo/destructivo
                <button
                  className="btn-primary"
                  disabled={!canSave}
                  onClick={() => setScreen("confirmar")}
                  style={{
                    background: canSave
                      ? "linear-gradient(135deg, #c0253a, #e05a6a)"
                      : "#e0d8ce",
                    color: canSave ? "white" : "#b0a89e",
                    marginBottom: 10,
                  }}
                >
                  🚫 Registrar baja · {bajaReason?.label || "selecciona motivo"}
                </button>
              ) : (
                <button
                  className="btn-primary"
                  disabled={!canSave}
                  onClick={() => setScreen("exito")}
                  style={{
                    background: canSave
                      ? isCosecha
                        ? "linear-gradient(135deg, #1c3d2b, #2a8a4a)"
                        : "linear-gradient(135deg, #2a4a3a, #3a7a52)"
                      : "#e0d8ce",
                    color: canSave ? "white" : "#b0a89e",
                    marginBottom: 10,
                  }}
                >
                  {isCosecha ? "⭐ Confirmar cosecha" : "✅ Guardar avance"}
                </button>
              )}

              <button
                className="btn-primary"
                style={{ background: "transparent", border: "2px solid #e0d8ce", color: "#6b6158" }}
              >
                Cancelar
              </button>
            </div>

          </div>
        )}

        {/* CONFIRM SCREEN — dar de baja */}
        {screen === "confirmar" && (
          <div style={{ padding: "40px 24px", animation: "slideIn 0.3s ease" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>⚠️</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#1c2b20", margin: "0 0 8px" }}>
                Confirmar baja
              </h2>
              <p style={{ color: "#6b6158", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                Estás registrando esta planta como pérdida del ciclo. Esta acción quedará en el historial.
              </p>
            </div>

            <div style={{
              background: "#fff1f2", border: "2px solid #f0c0c5",
              borderRadius: 16, padding: "18px",
              marginBottom: 24,
            }}>
              <div style={{ display: "flex", gap: 12, marginBottom: 10, alignItems: "center" }}>
                <span style={{ fontSize: 24 }}>🌹</span>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#1c2b20" }}>{plantCode}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#9a9085" }}>{camaBed}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="tag-chip" style={{ background: "#ffe4e6", color: "#c0253a" }}>
                  🚫 Dar de baja
                </span>
                <span className="tag-chip" style={{ background: "#ffe4e6", color: "#c0253a" }}>
                  {bajaReason?.icon} {bajaReason?.label}
                </span>
                {selectedStage && (
                  <span className="tag-chip" style={{ background: "#f0ece6", color: "#6b4a2a" }}>
                    {selectedStage.icon} {selectedStage.label}
                  </span>
                )}
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => setScreen("exito")}
              style={{
                background: "linear-gradient(135deg, #c0253a, #e05a6a)",
                color: "white",
                marginBottom: 10,
              }}
            >
              Sí, dar de baja
            </button>
            <button
              className="btn-primary"
              onClick={() => setScreen("registro")}
              style={{ background: "transparent", border: "2px solid #e0d8ce", color: "#6b6158" }}
            >
              Volver
            </button>
          </div>
        )}

        {/* SUCCESS SCREEN */}
        {screen === "exito" && (
          <div className="screen-success">
            <div style={{
              width: 88, height: 88, borderRadius: "50%",
              background: darDeBaja
                ? "linear-gradient(135deg, #c0253a, #e05a6a)"
                : "linear-gradient(135deg, #1c3d2b, #2a8a4a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 24,
              boxShadow: `0 16px 40px ${darDeBaja ? "rgba(192,37,58,0.3)" : "rgba(28,61,43,0.3)"}`,
            }}>
              <svg width="40" height="30" viewBox="0 0 40 30" fill="none">
                <path
                  d="M3 15L15 27L37 3"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: 60,
                    strokeDashoffset: 0,
                    animation: "checkmark 0.5s ease 0.2s both",
                  }}
                />
              </svg>
            </div>

            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 26, margin: "0 0 10px",
              color: "#1c2b20",
            }}>
              {darDeBaja ? "Baja registrada" : isCosecha ? "¡Cosecha registrada!" : "¡Avance guardado!"}
            </h2>
            <p style={{ fontSize: 14, color: "#6b6158", lineHeight: 1.6, margin: "0 0 32px" }}>
              {darDeBaja
                ? `La planta ${plantCode} fue dada de baja por: ${bajaReason?.label}.`
                : isCosecha
                  ? `¡Excelente! La planta ${plantCode} completó su ciclo exitosamente.`
                  : `El avance de ${plantCode} fue guardado en estado ${selectedStage?.label}.`
              }
            </p>

            <div style={{
              background: "#f5f0ea", borderRadius: 16, padding: "16px 20px",
              width: "100%", marginBottom: 28, textAlign: "left",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#9a9085" }}>Planta</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#1c2b20" }}>{plantCode}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#9a9085" }}>Estado</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#1c2b20" }}>{selectedStage?.label}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "#9a9085" }}>Acción</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: darDeBaja ? "#c0253a" : "#1c3d2b" }}>
                  {darDeBaja ? `Baja · ${bajaReason?.label}` : isCosecha ? "Cosecha ⭐" : "Avance ✅"}
                </span>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => {
                setScreen("registro");
                setSelectedStage(null);
                setDarDeBaja(false);
                setBajaReason(null);
                setShowBajaPanel(false);
              }}
              style={{
                background: "linear-gradient(135deg, #1c3d2b, #2a8a4a)",
                color: "white",
                marginBottom: 10,
                width: "100%",
              }}
            >
              Registrar otra planta
            </button>
            <button
              className="btn-primary"
              style={{ background: "transparent", border: "2px solid #e0d8ce", color: "#6b6158", width: "100%" }}
            >
              Ir al dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
