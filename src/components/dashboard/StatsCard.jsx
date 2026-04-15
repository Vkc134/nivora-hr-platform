import { TrendingUp, TrendingDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const AMBER = "#F5A623";
const TEAL  = "#14B8A6";
const NAVY2 = "#FFFFFF";

/* Animated count-up */
function AnimCount({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const numTarget = parseFloat(String(target).replace(/[^0-9.]/g, ""));
    if (isNaN(numTarget)) return;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(eased * numTarget));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [started, target, duration]);

  const raw = String(target);
  const prefix = raw.match(/^[^0-9]*/)?.[0] || "";
  const suffix = raw.match(/[^0-9.]+$/)?.[0] || "";

  return <span ref={ref}>{prefix}{val}{suffix}</span>;
}

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  accentColor = AMBER,
  animationDelay = 0,
  subtitle,
}) {
  const isPositive = change && change.value > 0;

  return (
    <div
      style={{
        padding: "20px 22px",
        borderRadius: 16,
        background: NAVY2,
        border: "1px solid rgba(15,23,42,.07)",
        position: "relative",
        overflow: "hidden",
        transition: "all .3s",
        cursor: "default",
        animationDelay: `${animationDelay}ms`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = `${accentColor}30`;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = `0 8px 32px ${accentColor}12`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "rgba(15,23,42,.07)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Background glow */}
      <div style={{ position:"absolute", top:"-40%", right:"-20%", width:120, height:120, background:`radial-gradient(circle,${accentColor}0A,transparent 65%)`, pointerEvents:"none" }} />

      {/* Top row: icon + change badge */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
        <div style={{ width:42, height:42, borderRadius:12, background:`${accentColor}15`, border:`1px solid ${accentColor}25`, display:"flex", alignItems:"center", justifyContent:"center" }}>
          {Icon && <Icon style={{ width:18, height:18, color:accentColor }} />}
        </div>

        {change && (
          <div style={{
            display:"flex", alignItems:"center", gap:4,
            padding:"4px 10px", borderRadius:100, fontSize:11, fontWeight:700,
            background: isPositive ? "rgba(20,184,166,.12)" : "rgba(248,113,113,.1)",
            color: isPositive ? TEAL : "#F87171",
            border: `1px solid ${isPositive ? "rgba(20,184,166,.25)" : "rgba(248,113,113,.2)"}`,
          }}>
            {isPositive
              ? <TrendingUp style={{ width:11, height:11 }} />
              : <TrendingDown style={{ width:11, height:11 }} />
            }
            {Math.abs(change.value)}{typeof change.value === "number" && !String(change.value).includes("%") ? "%" : ""}
          </div>
        )}
      </div>

      {/* Value */}
      <p style={{ fontSize: 28, fontWeight:800, color:"#0f172a", fontFamily:"'Space Grotesk',sans-serif", lineHeight:1, marginBottom:4 }}>
        <AnimCount target={value} />
      </p>

      {/* Title */}
      <p style={{ fontSize:12, fontWeight:600, color:"rgba(15,23,42,.4)", textTransform:"uppercase", letterSpacing:".06em" }}>{title}</p>

      {/* Subtitle / change label */}
      {(subtitle || change?.label) && (
        <p style={{ fontSize:11, color:"rgba(15,23,42,.25)", marginTop:4 }}>{subtitle || change?.label}</p>
      )}

      {/* Bottom accent line */}
      <div style={{ position:"absolute", bottom:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${accentColor}60,transparent)`, borderRadius:"0 0 16px 16px" }} />
    </div>
  );
}
