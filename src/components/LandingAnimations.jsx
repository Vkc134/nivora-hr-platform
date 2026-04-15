/* ── Explainer Animations Component ── */

const AMBER = "#F5A623";
const TEAL  = "#14B8A6";

/* ══════════════════════════════════════
   1. HERO VISUAL — Floating match cards
   ══════════════════════════════════════ */
export function HeroVisual({ T }) {
  const jobs = [
    { title: "Senior React Dev",   company: "Google",    match: 96, color: TEAL },
    { title: "ML Engineer",        company: "OpenAI",    match: 91, color: AMBER },
    { title: "Product Designer",   company: "Figma",     match: 88, color: TEAL },
  ];

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 380, margin: "0 auto" }}>
      <style>{`
        @keyframes card0  { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-10px) rotate(-2deg)} }
        @keyframes card1  { 0%,100%{transform:translateY(0) rotate(1deg)}  50%{transform:translateY(-14px) rotate(1deg)} }
        @keyframes card2  { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-8px) rotate(-1deg)} }
        @keyframes scanLine { 0%{top:0%;opacity:1} 90%{top:100%;opacity:1} 100%{top:100%;opacity:0} }
        @keyframes fillBar  { from{width:0%} to{width:var(--w)} }
        @keyframes pulseDot { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.4);opacity:.6} }
        @keyframes fadeSlide{ from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      {/* Resume card — behind */}
      <div style={{
        position: "absolute", top: 30, left: -10, width: 160, padding: "14px 16px",
        borderRadius: 14, background: T.card, border: `1px solid ${T.border}`,
        boxShadow: `0 8px 32px rgba(0,0,0,.18)`,
        animation: "card2 6s 1s ease-in-out infinite", zIndex: 1,
      }}>
        {/* Scan line */}
        <div style={{ position: "relative", overflow: "hidden", marginBottom: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: AMBER, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>📄 Resume</div>
          {[70, 90, 55, 80].map((w, i) => (
            <div key={i} style={{ height: 5, borderRadius: 4, background: T.bg2, marginBottom: 5, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 4,
                background: i % 2 === 0 ? `${AMBER}60` : `${TEAL}60`,
                "--w": `${w}%`, width: `${w}%`,
                animation: `fillBar .8s ${i * 0.15}s ease-out both`,
              }} />
            </div>
          ))}
          {/* Green scan line */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${TEAL},transparent)`, animation: "scanLine 2.5s ease-in-out infinite" }} />
        </div>
        <div style={{ fontSize: 9, color: T.muted, fontWeight: 600 }}>AI Parsing...</div>
      </div>

      {/* Main match cards */}
      {jobs.map((j, i) => (
        <div key={i} style={{
          padding: "16px 18px", borderRadius: 16,
          background: T.card, border: `1px solid ${j.color}30`,
          boxShadow: `0 12px 40px rgba(0,0,0,.15), 0 0 0 1px ${j.color}15`,
          marginBottom: i < 2 ? -10 : 0,
          marginLeft: i === 1 ? 24 : i === 2 ? 8 : 0,
          zIndex: 3 - i, position: "relative",
          animation: `card${i} ${5 + i}s ${i * 0.6}s ease-in-out infinite`,
          transition: "all .3s",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 2 }}>{j.title}</div>
              <div style={{ fontSize: 11, color: T.muted }}>{j.company}</div>
            </div>
            {/* Match ring */}
            <div style={{ width: 40, height: 40, position: "relative" }}>
              <svg viewBox="0 0 40 40" width={40} height={40}>
                <circle cx={20} cy={20} r={16} fill="none" stroke={T.border} strokeWidth={3} />
                <circle cx={20} cy={20} r={16} fill="none" stroke={j.color} strokeWidth={3}
                  strokeDasharray={`${j.match} 100`} strokeLinecap="round"
                  transform="rotate(-90 20 20)" style={{ transition: "stroke-dasharray 1s ease" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: j.color }}>{j.match}%</div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: T.muted, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: j.color, display: "inline-block", animation: "pulseDot 2s ease-in-out infinite" }} />
            AI Match Score
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════
   2. STEP ANIMATIONS
   ══════════════════════════════════════ */

/* Step 1 — Resume Upload with scan */
export function UploadAnim({ T }) {
  return (
    <div style={{ width: "100%", maxWidth: 300, margin: "0 auto", padding: 24, borderRadius: 20, background: T.card, border: `1px solid ${T.border}`, boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none" }}>
      <style>{`
        @keyframes uploadBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes lineAppear { from{width:0;opacity:0} to{opacity:1} }
        @keyframes checkPop   { 0%{transform:scale(0)} 80%{transform:scale(1.2)} 100%{transform:scale(1)} }
      `}</style>
      {/* File icon */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: `${AMBER}15`, border: `2px dashed ${AMBER}50`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 26, animation: "uploadBounce 2s ease-in-out infinite" }}>📄</div>
      </div>
      {/* Scanning lines */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: AMBER, fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: AMBER, display: "inline-block", animation: "pulseDot 1s ease-in-out infinite" }} />
          Extracting Skills...
        </div>
        {["React · Node.js · TypeScript","3 yrs Experience · B.Tech CS","Leadership · Agile · Git"].map((txt, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: TEAL, flexShrink: 0 }} />
            <div style={{ fontSize: 11, color: T.muted, overflow: "hidden", whiteSpace: "nowrap", animation: `lineAppear .5s ${i * .5}s ease-out both`, borderBottom: `1px solid ${T.border}`, paddingBottom: 3, flex: 1 }}>{txt}</div>
            <span style={{ fontSize: 13, animation: `checkPop .3s ${i * .5 + .4}s ease-out both`, opacity: 0, animationFillMode: "forwards" }}>✅</span>
          </div>
        ))}
      </div>
      <div style={{ height: 4, borderRadius: 4, background: T.bg2, overflow: "hidden" }}>
        <div style={{ height: "100%", background: `linear-gradient(90deg,${AMBER},${TEAL})`, borderRadius: 4, animation: "fillBar 2s ease-out infinite", "--w": "85%", width: "85%" }} />
      </div>
      <div style={{ fontSize: 10, color: T.muted, marginTop: 6, textAlign: "right" }}>85% parsed</div>
    </div>
  );
}

/* Step 2 — Neural network matching */
export function NeuralAnim({ T }) {
  const nodes = [
    { x: 15, y: 20 }, { x: 15, y: 50 }, { x: 15, y: 80 },   // left (resume)
    { x: 50, y: 20 }, { x: 50, y: 50 }, { x: 50, y: 80 },   // mid (AI)
    { x: 85, y: 30 }, { x: 85, y: 65 },                       // right (jobs)
  ];
  const edges = [
    [0,3],[0,4],[1,3],[1,4],[1,5],[2,4],[2,5],
    [3,6],[3,7],[4,6],[4,7],[5,7],
  ];
  return (
    <div style={{ width: "100%", maxWidth: 300, margin: "0 auto", padding: 16, borderRadius: 20, background: T.card, border: `1px solid ${T.border}`, height: 180, position: "relative", boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none" }}>
      <style>{`
        @keyframes edgePulse { 0%,100%{opacity:.15} 50%{opacity:.8} }
        @keyframes nodeGlow  { 0%,100%{r:4;opacity:.7} 50%{r:6;opacity:1} }
      `}</style>
      <div style={{ fontSize: 10, fontWeight: 700, color: AMBER, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8, textAlign: "center" }}>Neural Matching Engine</div>
      <svg viewBox="0 0 100 120" width="100%" height={130} style={{ overflow: "visible" }}>
        {/* Edges */}
        {edges.map(([a, b], i) => (
          <line key={i}
            x1={nodes[a].x} y1={nodes[a].y}
            x2={nodes[b].x} y2={nodes[b].y}
            stroke={i % 2 === 0 ? AMBER : TEAL} strokeWidth={0.6}
            style={{ animation: `edgePulse ${1.5 + (i % 3) * 0.4}s ${i * 0.18}s ease-in-out infinite` }}
          />
        ))}
        {/* Nodes */}
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={4} fill={i < 3 ? AMBER : i < 6 ? TEAL : "#8B5CF6"}
            style={{ animation: `pulseDot ${2 + i * 0.2}s ${i * 0.15}s ease-in-out infinite` }}
          />
        ))}
        {/* Labels */}
        <text x={8}  y={100} fontSize={5} fill={AMBER} fontWeight="bold">Resume</text>
        <text x={42} y={100} fontSize={5} fill={TEAL}  fontWeight="bold">AI Core</text>
        <text x={76} y={100} fontSize={5} fill="#8B5CF6" fontWeight="bold">Jobs</text>
      </svg>
    </div>
  );
}

/* Step 3 — Application pipeline tracker */
export function PipelineAnim({ T }) {
  const stages = ["Applied", "Screening", "Interview", "Offer 🎉"];
  return (
    <div style={{ width: "100%", maxWidth: 300, margin: "0 auto", padding: 20, borderRadius: 20, background: T.card, border: `1px solid ${T.border}`, boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none" }}>
      <style>{`
        @keyframes stageAppear { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
        @keyframes connectorFill { from{height:0} to{height:100%} }
      `}</style>
      <div style={{ fontSize: 10, fontWeight: 700, color: TEAL, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 16, textAlign: "center" }}>📊 Application Pipeline</div>
      {stages.map((s, i) => {
        const done = i < 3;
        const active = i === 2;
        return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, animation: `stageAppear .4s ${i * .3}s ease-out both` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                background: done ? (active ? AMBER : TEAL) : T.bg2,
                border: `2px solid ${done ? (active ? AMBER : TEAL) : T.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, color: done ? "#fff" : T.muted, fontWeight: 700,
                boxShadow: active ? `0 0 12px ${AMBER}60` : "none",
              }}>{done ? (i === 3 ? "🎉" : "✓") : i + 1}</div>
              {i < stages.length - 1 && (
                <div style={{ width: 2, height: 24, background: T.bg2, margin: "2px 0", position: "relative", overflow: "hidden" }}>
                  {done && <div style={{ position: "absolute", top: 0, left: 0, right: 0, background: TEAL, animation: `connectorFill .4s ${i * .3 + .3}s ease-out both`, height: 0, animationFillMode: "forwards" }} />}
                </div>
              )}
            </div>
            <div style={{ paddingTop: 4, paddingBottom: i < stages.length - 1 ? 16 : 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: active ? AMBER : done ? T.text : T.muted }}>{s}</div>
              {active && <div style={{ fontSize: 10, color: AMBER, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: AMBER, display: "inline-block", animation: "pulseDot 1s ease-in-out infinite" }} />Recruiter viewed your profile</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════
   3. FEATURE ANIMATIONS
   ══════════════════════════════════════ */

/* Feature 1 — Match Score Meter */
export function MatchScoreAnim({ T }) {
  return (
    <div style={{ width: "100%", maxWidth: 320, aspectRatio: "1", borderRadius: 24, background: T.card, border: `1px solid ${T.border}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none" }}>
      <style>{`
        @keyframes arcFill { from{stroke-dasharray:0 251} to{stroke-dasharray:237 251} }
      `}</style>
      {/* Donut */}
      <div style={{ position: "relative", width: 110, height: 110 }}>
        <svg viewBox="0 0 110 110" width={110} height={110}>
          <circle cx={55} cy={55} r={40} fill="none" stroke={T.bg2} strokeWidth={10} />
          <circle cx={55} cy={55} r={40} fill="none" stroke={`url(#amberGrad)`} strokeWidth={10}
            strokeLinecap="round" strokeDasharray="0 251"
            transform="rotate(-90 55 55)"
            style={{ animation: "arcFill 1.8s ease-out forwards" }} />
          <defs>
            <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={AMBER} />
              <stop offset="100%" stopColor={TEAL} />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: AMBER, fontFamily: "'Space Grotesk',sans-serif" }}>94%</div>
          <div style={{ fontSize: 9, color: T.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".08em" }}>Match</div>
        </div>
      </div>
      {/* Skill bars */}
      {[["React", 96, AMBER], ["ML Skills", 88, TEAL], ["Leadership", 82, AMBER]].map(([label, pct, col]) => (
        <div key={label} style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
            <span style={{ color: T.text, fontWeight: 600 }}>{label}</span>
            <span style={{ color: col, fontWeight: 700 }}>{pct}%</span>
          </div>
          <div style={{ height: 5, borderRadius: 4, background: T.bg2, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 4, background: col, "--w": `${pct}%`, width: `${pct}%`, animation: "fillBar 1.2s ease-out both" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* Feature 2 — Resume AI scan */
export function ResumeAnim({ T }) {
  const suggestions = [
    { icon: "⚠️", text: 'Add "TypeScript" to Skills', col: AMBER },
    { icon: "✨", text: "Quantify achievements with %", col: TEAL },
    { icon: "🎯", text: "Match keywords: \"Agile, CI/CD\"", col: AMBER },
  ];
  return (
    <div style={{ width: "100%", maxWidth: 320, aspectRatio: "1", borderRadius: 24, background: T.card, border: `1px solid ${T.border}`, padding: 24, overflow: "hidden", boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none", position: "relative" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: T.muted, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 14 }}>📄 Resume Analysis</div>
      {/* Doc lines */}
      <div style={{ marginBottom: 14 }}>
        {[90, 70, 85, 55, 78].map((w, i) => (
          <div key={i} style={{ height: 6, borderRadius: 3, background: T.bg2, marginBottom: 6, overflow: "hidden" }}>
            <div style={{ "--w": `${w}%`, width: `${w}%`, height: "100%", borderRadius: 3, background: `${AMBER}30`, animation: `fillBar .6s ${i * .1}s ease-out both` }} />
          </div>
        ))}
      </div>
      {/* AI Scan line */}
      <div style={{ position: "absolute", top: 60, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent 0%,${TEAL}80 40%,${TEAL} 50%,${TEAL}80 60%,transparent 100%)`, animation: "scanLine 2s ease-in-out infinite", zIndex: 2 }} />
      {/* Suggestions */}
      <div style={{ fontSize: 10, fontWeight: 700, color: T.muted, marginBottom: 8, textTransform: "uppercase", letterSpacing: ".1em" }}>AI Suggestions</div>
      {suggestions.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, background: `${s.col}0A`, border: `1px solid ${s.col}22`, marginBottom: 6, fontSize: 11, color: T.text, animation: `fadeSlide .4s ${i * .35}s ease-out both` }}>
          <span>{s.icon}</span>{s.text}
        </div>
      ))}
    </div>
  );
}

/* Feature 3 — Live application tracker */
export function TrackerAnim({ T }) {
  const cols = [
    { label: "Applied",   count: 12, col: T.muted,  cards: ["Google · SDE II", "Amazon · PM"] },
    { label: "Interview", count: 4,  col: AMBER,     cards: ["Figma · Designer"] },
    { label: "Offer",     count: 1,  col: TEAL,      cards: ["OpenAI · MLE 🎉"] },
  ];
  return (
    <div style={{ width: "100%", maxWidth: 320, aspectRatio: "1", borderRadius: 24, background: T.card, border: `1px solid ${T.border}`, padding: 18, overflow: "hidden", boxShadow: T.bg === "#FFFFFF" ? "0 4px 24px rgba(0,0,0,.08)" : "none" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: T.muted, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 14 }}>📋 Live Tracker</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        {cols.map((c, ci) => (
          <div key={ci}>
            <div style={{ fontSize: 10, fontWeight: 700, color: c.col, marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>{c.label}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: T.text, marginBottom: 8, fontFamily: "'Space Grotesk',sans-serif" }}>{c.count}</div>
            {c.cards.map((card, ki) => (
              <div key={ki} style={{ padding: "6px 8px", borderRadius: 8, background: `${c.col}10`, border: `1px solid ${c.col}25`, fontSize: 10, color: T.text, marginBottom: 5, animation: `stageAppear .4s ${ci * .2 + ki * .15}s ease-out both` }}>{card}</div>
            ))}
          </div>
        ))}
      </div>
      {/* Notification */}
      <div style={{ marginTop: 12, padding: "8px 10px", borderRadius: 10, background: `${TEAL}10`, border: `1px solid ${TEAL}30`, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: TEAL, display: "inline-block", animation: "pulseDot 1.5s ease-in-out infinite", flexShrink: 0 }} />
        <span style={{ fontSize: 10, color: TEAL, fontWeight: 600 }}>Recruiter just viewed your profile!</span>
      </div>
    </div>
  );
}
