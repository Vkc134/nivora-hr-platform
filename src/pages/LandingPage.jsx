import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { HeroVisual, UploadAnim, NeuralAnim, PipelineAnim, MatchScoreAnim, ResumeAnim, TrackerAnim } from "@/components/LandingAnimations";

/* ── THEME DEFINITIONS ── */
const DARK = {
  bg:       "#0D1B2A",
  bg2:      "#112236",
  bg3:      "#162B42",
  nav:      "rgba(13,27,42,.92)",
  navBorder:"rgba(245,166,35,.1)",
  card:     "#112236",
  card2:    "#162B42",
  border:   "rgba(255,255,255,.08)",
  text:     "#E2E8F0",
  muted:    "#64748B",
  amber:    "#F5A623",
  amber2:   "#FFCA6A",
  teal:     "#14B8A6",
  grid:     "rgba(255,255,255,.025)",
  glowA:    "rgba(245,166,35,.1)",
  glowT:    "rgba(20,184,166,.08)",
  statNum:  "#ffffff",
  btnAlt:   "rgba(255,255,255,.07)",
  btnAltBorder: "rgba(255,255,255,.13)",
  btnAltText: "#E2E8F0",
  footer:   "#0A1520",
};

const LIGHT = {
  bg:       "#FFFFFF",
  bg2:      "#F8F9FA",
  bg3:      "#F1F3F5",
  nav:      "rgba(255,255,255,.92)",
  navBorder:"rgba(245,166,35,.2)",
  card:     "#FFFFFF",
  card2:    "#F8F9FA",
  border:   "rgba(0,0,0,.07)",
  text:     "#0D1B2A",
  muted:    "#64748B",
  amber:    "#F5A623",
  amber2:   "#FFCA6A",
  teal:     "#0D9488",
  grid:     "rgba(0,0,0,.028)",
  glowA:    "rgba(245,166,35,.08)",
  glowT:    "rgba(20,184,166,.06)",
  statNum:  "#0D1B2A",
  btnAlt:   "rgba(13,27,42,.07)",
  btnAltBorder: "rgba(13,27,42,.14)",
  btnAltText: "#0D1B2A",
  footer:   "#F1F3F5",
};

/* ── useInView ── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* ── Counter ── */
function Counter({ end, suffix = "", duration = 1800 }) {
  const [val, setVal] = useState(0);
  const [ref, inView] = useInView(0.3);
  useEffect(() => {
    if (!inView) return;
    const isFloat = String(end).includes(".");
    const target = parseFloat(end);
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ea = 1 - Math.pow(1 - p, 3);
      setVal(isFloat ? (ea * target).toFixed(1) : Math.floor(ea * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, end, duration]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ── Global keyframes ── */
const G = `
  @keyframes glowPulse { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:.85;transform:scale(1.08)} }
  @keyframes marquee   { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  @keyframes scrollDot { 0%,100%{transform:translateY(0);opacity:1} 50%{transform:translateY(10px);opacity:.3} }
  @keyframes spin      { to{transform:rotate(360deg)} }
  @keyframes fadeIn    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  .marquee-track { animation: marquee 30s linear infinite; }
`;

/* ── Grid Bg ── */
function GridBg({ T }) {
  return <div style={{ position:"absolute", inset:0, pointerEvents:"none", backgroundImage:`linear-gradient(${T.grid} 1px,transparent 1px),linear-gradient(90deg,${T.grid} 1px,transparent 1px)`, backgroundSize:"40px 40px" }} />;
}

/* ── Theme Toggle Button ── */
function ThemeToggle({ dark, toggle }) {
  return (
    <button onClick={toggle} style={{
      width: 42, height: 24, borderRadius: 12, position: "relative", cursor: "pointer",
      background: dark ? "rgba(245,166,35,.3)" : "rgba(13,27,42,.15)",
      border: dark ? "1px solid rgba(245,166,35,.4)" : "1px solid rgba(13,27,42,.2)",
      transition: "all .35s", flexShrink: 0,
    }}>
      <div style={{
        position:"absolute", top:3, width:18, height:18, borderRadius:"50%",
        background: dark ? DARK.amber : LIGHT.text,
        transition: "all .35s cubic-bezier(.34,1.56,.64,1)",
        left: dark ? "calc(100% - 21px)" : 3,
        boxShadow: dark ? `0 0 8px ${DARK.amber}60` : "0 1px 4px rgba(0,0,0,.2)",
        display:"flex", alignItems:"center", justifyContent:"center", fontSize:10,
      }}>
        {dark ? "🌙" : "☀️"}
      </div>
    </button>
  );
}

/* ── NAVBAR ── */
function Navbar({ T, dark, toggleTheme }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <nav style={{
      position:"fixed", top:0, left:0, right:0, zIndex:50,
      background: scrolled ? T.nav : "transparent",
      backdropFilter: scrolled ? "blur(18px)" : "none",
      borderBottom: scrolled ? `1px solid ${T.navBorder}` : "none",
      transition:"all .4s",
    }}>
      <div style={{ maxWidth:1240, margin:"0 auto", padding:"0 28px", height:68, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={() => window.scrollTo(0,0)}>
          <img src={logo} alt="Nexzibyte" style={{ width:30, height:30, objectFit:"contain" }} />
          <span style={{ fontWeight:700, fontSize:16, color:T.text, fontFamily:"'Space Grotesk',sans-serif", letterSpacing:"-.02em" }}>Nexzibyte</span>
        </div>

        <div className="nav-links" style={{ display:"flex", gap:36, alignItems:"center" }}>
          {["Solutions","How It Works","Pricing"].map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g,"-")}`}
              style={{ color:T.muted, fontSize:14, fontWeight:500, textDecoration:"none", transition:"color .2s" }}
              onMouseEnter={e => e.target.style.color = T.amber}
              onMouseLeave={e => e.target.style.color = T.muted}>{l}</a>
          ))}
        </div>

        <div className="nav-cta" style={{ display:"flex", alignItems:"center", gap:14 }}>
          <ThemeToggle dark={dark} toggle={toggleTheme} />
          <button onClick={() => navigate("/login")} style={{ background:"none", border:"none", cursor:"pointer", color:T.muted, fontSize:14, fontWeight:500, transition:"color .2s" }}
            onMouseEnter={e => e.target.style.color = T.amber} onMouseLeave={e => e.target.style.color = T.muted}>Sign In</button>
          <button onClick={() => navigate("/signup")} style={{
            background:T.amber, color:"#0D1B2A", border:"none", cursor:"pointer",
            padding:"10px 22px", borderRadius:8, fontSize:14, fontWeight:700,
            boxShadow:`0 4px 18px ${T.amber}45`, transition:"all .3s",
          }}
            onMouseEnter={e => { e.target.style.background = T.amber2; e.target.style.boxShadow = `0 8px 28px ${T.amber}65`; }}
            onMouseLeave={e => { e.target.style.background = T.amber; e.target.style.boxShadow = `0 4px 18px ${T.amber}45`; }}>
            ▶ Start Free Trial
          </button>
        </div>

        {/* Hamburger */}
        <div className="nav-ham" style={{ display:"none", alignItems:"center", gap:10 }}>
          <ThemeToggle dark={dark} toggle={toggleTheme} />
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background:"none", border:"none", cursor:"pointer", color:T.text }}>
            <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" /> : <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div style={{ background:T.bg2, padding:"12px 28px 24px", borderTop:`1px solid ${T.border}` }}>
          {["Solutions","How It Works","Pricing"].map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g,"-")}`} onClick={() => setMenuOpen(false)}
              style={{ display:"block", padding:"13px 0", color:T.muted, fontSize:15, fontWeight:500, textDecoration:"none", borderBottom:`1px solid ${T.border}` }}>{l}</a>
          ))}
          <div style={{ display:"flex", gap:12, marginTop:16 }}>
            <button onClick={() => navigate("/login")}  style={{ flex:1, padding:12, border:`1px solid ${T.border}`, borderRadius:8, color:T.text, background:"transparent", cursor:"pointer", fontWeight:600, fontSize:14 }}>Sign In</button>
            <button onClick={() => navigate("/signup")} style={{ flex:1, padding:12, background:T.amber, border:"none", borderRadius:8, color:"#0D1B2A", cursor:"pointer", fontWeight:700, fontSize:14 }}>▶ Start Free Trial</button>
          </div>
        </div>
      )}
      <style>{`@media(max-width:768px){.nav-links,.nav-cta{display:none!important}.nav-ham{display:flex!important}}`}</style>
    </nav>
  );
}

/* ── HERO ── */
function Hero({ T }) {
  const navigate = useNavigate();
  const [vis, setVis] = useState(false);
  useEffect(() => { setTimeout(() => setVis(true), 80); }, []);
  const fade = d => ({ opacity:vis?1:0, transform:vis?"translateY(0)":"translateY(22px)", transition:`all .85s ${d}s cubic-bezier(.22,1,.36,1)` });

  return (
    <section style={{ minHeight:"100vh", display:"flex", alignItems:"center", position:"relative", overflow:"hidden", background:T.bg, paddingTop:68 }}>
      <GridBg T={T} />
      <div style={{ position:"absolute", top:"10%", right:"5%", width:500, height:500, background:`radial-gradient(ellipse,${T.glowA} 0%,transparent 65%)`, pointerEvents:"none", animation:"glowPulse 7s ease-in-out infinite" }} />
      <div style={{ position:"absolute", bottom:"15%", left:"3%", width:380, height:380, background:`radial-gradient(ellipse,${T.glowT} 0%,transparent 65%)`, pointerEvents:"none", animation:"glowPulse 10s 2s ease-in-out infinite" }} />

      <div style={{ maxWidth:1180, margin:"0 auto", padding:"80px 28px 60px", position:"relative", zIndex:2, display:"grid", gridTemplateColumns:"1fr 1fr", gap:60, alignItems:"center", width:"100%" }} className="hero-grid">

        {/* ── LEFT: all text content ── */}
        <div>
          <div style={{ ...fade(0.05), marginBottom:24 }}>
            <span style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"7px 18px", borderRadius:100, border:`1px solid ${T.amber}35`, background:`${T.amber}0E`, color:T.amber, fontSize:13, fontWeight:700 }}>
              <span style={{ width:7, height:7, borderRadius:"50%", background:T.amber, animation:"glowPulse 2.5s ease-in-out infinite", display:"inline-block" }} />
              AI-Powered Career Platform — Now Live
            </span>
          </div>

          <h1 style={{ ...fade(0.18), fontSize:"clamp(2.4rem,5vw,4.2rem)", fontWeight:800, lineHeight:1.08, letterSpacing:"-.04em", marginBottom:20, fontFamily:"'Space Grotesk',sans-serif", color:T.text }}>
            Find Smarter.<br />
            <span style={{ color:T.amber, fontStyle:"italic" }}>Match Better.</span><br />
            Grow <span style={{ color:T.teal }}>Faster.</span>
          </h1>

          <p style={{ ...fade(0.32), fontSize:"clamp(.95rem,1.5vw,1.1rem)", color:T.muted, lineHeight:1.85, marginBottom:36 }}>
            The all-in-one AI career platform that connects students, professionals, and recruiters — so you can focus on building the career you deserve.
          </p>

          <div style={{ ...fade(0.46), display:"flex", gap:14, flexWrap:"wrap", alignItems:"center", marginBottom:48 }}>
            <button onClick={() => navigate("/signup")} style={{
              padding:"14px 32px", borderRadius:8, fontSize:15, fontWeight:700, cursor:"pointer",
              background:T.amber, color:"#0D1B2A", border:"none",
              boxShadow:`0 4px 24px ${T.amber}50`, transition:"all .3s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = T.amber2; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 36px ${T.amber}70`; }}
              onMouseLeave={e => { e.currentTarget.style.background = T.amber; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = `0 4px 24px ${T.amber}50`; }}>
              ▶ Start Free Trial
            </button>
            <button onClick={() => navigate("/login")} style={{
              padding:"14px 28px", borderRadius:8, fontSize:15, fontWeight:600, cursor:"pointer",
              background:T.btnAlt, color:T.btnAltText,
              border:`1px solid ${T.btnAltBorder}`, transition:"all .3s",
            }}
              onMouseEnter={e => { e.currentTarget.style.opacity = ".75"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}>
              Watch Demo
            </button>
          </div>

          <div style={{ ...fade(0.6), display:"flex", gap:36, flexWrap:"wrap", paddingTop:28, borderTop:`1px solid ${T.border}` }}>
            {[["50","K+","Companies"],["94","%","Accuracy"],["3","x","Faster Hiring"],["2.4","M","Candidates"]].map(([v,s,l]) => (
              <div key={l}>
                <div style={{ fontSize:"clamp(1.6rem,3vw,2rem)", fontWeight:800, color:T.amber, fontFamily:"'Space Grotesk',sans-serif", lineHeight:1 }}>
                  <Counter end={v} suffix={s} />
                </div>
                <div style={{ fontSize:11, color:T.muted, marginTop:4, fontWeight:500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: animated visuals ── */}
        <div className="hero-right" style={{ display:"flex", alignItems:"center", justifyContent:"center" }}>
          <HeroVisual T={T} />
        </div>

      </div>

      <style>{`@media(max-width:900px){.hero-grid{grid-template-columns:1fr!important}.hero-right{display:none!important}}`}</style>
    </section>
  );
}

/* ── TRUST BAR ── */
function TrustBar({ T }) {
  const logos = ["Google","Microsoft","Amazon","Infosys","TCS","Wipro","Accenture","Flipkart","PhonePe","Zepto"];
  return (
    <div style={{ background:T.bg2, padding:"32px 0", overflow:"hidden", borderTop:`1px solid ${T.border}`, borderBottom:`1px solid ${T.border}` }}>
      <p style={{ textAlign:"center", fontSize:11, letterSpacing:".18em", textTransform:"uppercase", color:T.muted, marginBottom:20, fontWeight:600 }}>Trusted by talent at</p>
      <div style={{ overflow:"hidden" }}>
        <div className="marquee-track" style={{ display:"flex", gap:60, whiteSpace:"nowrap", width:"max-content" }}>
          {[...logos,...logos].map((n,i) => <span key={i} style={{ fontSize:15, fontWeight:700, color:T.muted, opacity:.5, fontFamily:"'Space Grotesk',sans-serif", letterSpacing:"-.02em" }}>{n}</span>)}
        </div>
      </div>
    </div>
  );
}

/* ── HOW IT WORKS ── */
function HowItWorks({ T }) {
  const steps = [
    { n:"01", icon:"⬆️", accent:T.amber, title:"Upload Your Profile",  desc:"Drop your resume or build one with AI. We extract every signal — skills, experience, culture fit, and growth potential." },
    { n:"02", icon:"⚡", accent:T.teal,  title:"Neural Matching",        desc:"Our engine analyzes 200+ data points across thousands of live roles. Real intelligence, not keyword stuffing." },
    { n:"03", icon:"🏆", accent:T.amber, title:"Get Hired Faster",      desc:"Track every application in real time. Get noticed by recruiters before they even post." },
  ];
  return (
    <section id="how-it-works" style={{ padding:"100px 28px", background:T.bg, position:"relative", overflow:"hidden" }}>
      <GridBg T={T} />
      <div style={{ maxWidth:1100, margin:"0 auto", position:"relative", zIndex:1 }}>
        <Pill accent={T.amber}>How It Works</Pill>
        <h2 style={{ fontSize:"clamp(1.8rem,4vw,3rem)", fontWeight:800, color:T.text, letterSpacing:"-.04em", margin:"16px 0 10px", fontFamily:"'Space Grotesk',sans-serif" }}>
          Three steps. <span style={{ color:T.amber }}>One career breakthrough.</span>
        </h2>
        <p style={{ fontSize:16, color:T.muted, marginBottom:56 }}>From profile to placement, every step is AI-powered.</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:24 }}>
          {steps.map((s,i) => <StepCard key={i} {...s} T={T} delay={i*120} />)}
        </div>
        {/* Step animations below cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:24, marginTop:24 }} className="step-anim-grid">
          <UploadAnim T={T} />
          <NeuralAnim T={T} />
          <PipelineAnim T={T} />
        </div>
        <style>{`@media(max-width:768px){.step-anim-grid{grid-template-columns:1fr!important}}`}</style>
      </div>
    </section>
  );
}

function StepCard({ n, icon, accent, title, desc, T, delay }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{
      padding:36, borderRadius:16, background:T.card,
      border:`1px solid ${T.border}`,
      boxShadow: T.bg === "#FFFFFF" ? "0 2px 16px rgba(0,0,0,.06)" : "none",
      transition:`all .7s ${delay}ms cubic-bezier(.22,1,.36,1)`,
      opacity:inView?1:0, transform:inView?"translateY(0)":"translateY(28px)",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor=`${accent}35`; e.currentTarget.style.boxShadow=`0 12px 40px ${accent}15`; e.currentTarget.style.transform="translateY(-4px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor=T.border; e.currentTarget.style.boxShadow=T.bg==="#FFFFFF"?"0 2px 16px rgba(0,0,0,.06)":"none"; e.currentTarget.style.transform="translateY(0)"; }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 }}>
        <div style={{ width:50, height:50, borderRadius:14, background:`${accent}15`, border:`1px solid ${accent}25`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{icon}</div>
        <span style={{ fontSize:48, fontWeight:900, color:T.border, fontFamily:"'Space Grotesk',sans-serif", lineHeight:1 }}>{n}</span>
      </div>
      <h3 style={{ fontSize:20, fontWeight:700, color:T.text, marginBottom:10, fontFamily:"'Space Grotesk',sans-serif" }}>{title}</h3>
      <p style={{ fontSize:14, color:T.muted, lineHeight:1.75 }}>{desc}</p>
    </div>
  );
}

/* ── FEATURES ── */
function Features({ T }) {
  const features = [
    { badge:"Matching Engine",     accent:T.amber, title:"AI that actually understands you",       desc:"Our neural network reads context, culture fit, career trajectory, and growth signals to connect you with roles built for your unique profile.", points:["200+ data points analyzed per match","Real-time job relevance scoring","Personalized role recommendations"] },
    { badge:"Resume Intelligence", accent:T.teal,  title:"Your resume, optimized for every role",  desc:"Upload once. Our AI detects ATS gaps, rewrites weak bullet points, and tailors your resume to what each employer wants.", points:["Instant ATS compatibility score","AI-powered rewrite suggestions","Role-specific keyword highlights"] },
    { badge:"Application Tracker", accent:T.amber, title:"Full pipeline visibility, zero anxiety", desc:"Know exactly where you stand. Get real-time alerts when recruiters view your profile. Track every stage from application to offer.", points:["Live status updates","Recruiter view notifications","Interview stage coaching"] },
  ];
  return (
    <section id="solutions" style={{ padding:"100px 28px", background:T.bg2, position:"relative" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <Pill accent={T.teal}>Features</Pill>
        <h2 style={{ fontSize:"clamp(1.8rem,4vw,3rem)", fontWeight:800, color:T.text, letterSpacing:"-.04em", margin:"16px 0 60px", fontFamily:"'Space Grotesk',sans-serif" }}>
          Everything you need <span style={{ color:T.teal }}>to get hired.</span>
        </h2>
        <div style={{ display:"flex", flexDirection:"column", gap:40 }}>
          {features.map((f,i) => <FeatureRow key={i} {...f} T={T} reversed={i%2!==0} />)}
        </div>
      </div>
    </section>
  );
}

function FeatureRow({ badge, accent, title, desc, points, T, reversed }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className="feat-grid" style={{
      display:"grid", gridTemplateColumns:"1fr 1fr", gap:52, alignItems:"center",
      opacity:inView?1:0, transform:inView?"none":"translateY(28px)",
      transition:"all .8s cubic-bezier(.22,1,.36,1)",
    }}>
      <div style={{ order:reversed?2:1 }}>
        <span style={{ display:"inline-block", padding:"4px 14px", borderRadius:100, fontSize:11, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:accent, background:`${accent}10`, border:`1px solid ${accent}25`, marginBottom:18 }}>{badge}</span>
        <h3 style={{ fontSize:"clamp(1.4rem,2.5vw,2rem)", fontWeight:800, color:T.text, marginBottom:14, fontFamily:"'Space Grotesk',sans-serif", letterSpacing:"-.03em" }}>{title}</h3>
        <p style={{ fontSize:15, color:T.muted, lineHeight:1.8, marginBottom:24 }}>{desc}</p>
        <ul style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {points.map((p,i) => (
            <li key={i} style={{ display:"flex", alignItems:"center", gap:10, fontSize:14, color:T.text }}>
              <span style={{ width:20, height:20, borderRadius:"50%", background:`${accent}10`, border:`1px solid ${accent}25`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, color:accent, flexShrink:0 }}>✓</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div style={{ order:reversed?1:2, display:"flex", alignItems:"center", justifyContent:"center" }}>
        {badge==="Matching Engine"   && <MatchScoreAnim T={T} />}
        {badge==="Resume Intelligence" && <ResumeAnim T={T} />}
        {badge==="Application Tracker" && <TrackerAnim T={T} />}
      </div>
      <style>{`@media(max-width:720px){.feat-grid{grid-template-columns:1fr!important}.feat-grid>div{order:unset!important}}`}</style>
    </div>
  );
}

/* ── PRICING ── */
function Pricing({ T }) {
  const navigate = useNavigate();
  const plans = [
    { name:"Starter",    price:"Free",  desc:"For jobseekers just starting out", features:["AI Profile Builder","5 Applications/month","Basic Matching","Resume Upload"], cta:"Get Started Free", hot:false },
    { name:"Pro",        price:"₹999", period:"/mo", desc:"For serious job hunters", features:["Unlimited Applications","Priority AI Matching","Resume Intelligence AI","Interview Prep Coach","Real-time Alerts","Recruiter Analytics"], cta:"Start Pro Trial", hot:true },
    { name:"Enterprise", price:"Custom", desc:"For HR teams & companies", features:["Team Dashboard","Bulk Hiring Tools","Full API Access","Dedicated Manager","Custom Integrations","SLA Support"], cta:"Contact Sales", hot:false },
  ];
  return (
    <section id="pricing" style={{ padding:"100px 28px", background:T.bg, position:"relative", overflow:"hidden" }}>
      <GridBg T={T} />
      <div style={{ maxWidth:1100, margin:"0 auto", position:"relative", zIndex:1 }}>
        <Pill accent={T.amber}>Pricing</Pill>
        <h2 style={{ fontSize:"clamp(1.8rem,4vw,3rem)", fontWeight:800, color:T.text, letterSpacing:"-.04em", margin:"16px 0 10px", fontFamily:"'Space Grotesk',sans-serif" }}>Simple, transparent pricing.</h2>
        <p style={{ fontSize:16, color:T.muted, marginBottom:56 }}>No hidden fees. Cancel anytime.</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:24, alignItems:"start" }}>
          {plans.map((p,i) => <PricingCard key={i} {...p} T={T} navigate={navigate} delay={i*100} />)}
        </div>
      </div>
    </section>
  );
}

function PricingCard({ name, price, period, desc, features, cta, hot, T, navigate, delay }) {
  const [ref, inView] = useInView(0.1);
  const isLight = T.bg === "#FFFFFF";
  return (
    <div ref={ref} style={{
      padding:32, borderRadius:16, position:"relative",
      background: hot ? (isLight ? "#FFF8EE" : T.bg3) : T.card,
      border: hot ? `1px solid ${T.amber}40` : `1px solid ${T.border}`,
      boxShadow: hot ? `0 8px 48px ${T.amber}18` : isLight ? "0 2px 12px rgba(0,0,0,.05)" : "none",
      marginTop: hot ? -10 : 0,
      opacity:inView?1:0, transform:inView?"translateY(0)":"translateY(24px)",
      transition:`all .7s ${delay}ms cubic-bezier(.22,1,.36,1)`,
    }}>
      {hot && <div style={{ position:"absolute", top:-14, left:"50%", transform:"translateX(-50%)", padding:"4px 18px", borderRadius:100, background:T.amber, fontSize:11, fontWeight:700, color:"#0D1B2A", whiteSpace:"nowrap", boxShadow:`0 4px 18px ${T.amber}50` }}>Most Popular</div>}
      <p style={{ fontSize:11, fontWeight:700, letterSpacing:".12em", textTransform:"uppercase", color:hot?T.amber:T.muted, marginBottom:8 }}>{name}</p>
      <div style={{ display:"flex", alignItems:"flex-end", gap:4, marginBottom:6 }}>
        <span style={{ fontSize:40, fontWeight:800, color:T.text, fontFamily:"'Space Grotesk',sans-serif", lineHeight:1 }}>{price}</span>
        {period && <span style={{ fontSize:13, color:T.muted, marginBottom:6 }}>{period}</span>}
      </div>
      <p style={{ fontSize:13, color:T.muted, marginBottom:28 }}>{desc}</p>
      <ul style={{ display:"flex", flexDirection:"column", gap:11, marginBottom:28 }}>
        {features.map((f,i) => (
          <li key={i} style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:T.text }}>
            <span style={{ width:18, height:18, borderRadius:"50%", background:hot?`${T.amber}10`:T.bg2, border:`1px solid ${hot?T.amber:T.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:hot?T.amber:T.muted, flexShrink:0 }}>✓</span>
            {f}
          </li>
        ))}
      </ul>
      <button onClick={() => navigate(name==="Enterprise"?"/contact":"/signup")} style={{
        width:"100%", padding:"13px", borderRadius:10, fontSize:14, fontWeight:700, cursor:"pointer", border:"none", transition:"all .3s",
        background: hot ? T.amber : T.bg2,
        color: hot ? "#0D1B2A" : T.muted,
        boxShadow: hot ? `0 4px 20px ${T.amber}35` : "none",
      }}
        onMouseEnter={e => { e.target.style.transform="scale(1.02)"; if(hot) e.target.style.background=T.amber2; }}
        onMouseLeave={e => { e.target.style.transform="scale(1)"; if(hot) e.target.style.background=T.amber; }}>
        {cta}
      </button>
    </div>
  );
}

/* ── FINAL CTA ── */
function FinalCTA({ T }) {
  const navigate = useNavigate();
  const [ref, inView] = useInView();
  return (
    <section style={{ padding:"100px 28px", background:T.bg2, position:"relative", overflow:"hidden" }}>
      <GridBg T={T} />
      <div style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 60% 55% at 50% 50%,${T.amber}07,transparent)`, pointerEvents:"none" }} />
      <div ref={ref} style={{ maxWidth:680, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1, opacity:inView?1:0, transform:inView?"translateY(0)":"translateY(28px)", transition:"all .8s cubic-bezier(.22,1,.36,1)" }}>
        <h2 style={{ fontSize:"clamp(2rem,5vw,3.4rem)", fontWeight:800, color:T.text, letterSpacing:"-.04em", marginBottom:16, fontFamily:"'Space Grotesk',sans-serif", lineHeight:1.1 }}>
          Ready to find your <span style={{ color:T.amber }}>perfect match?</span>
        </h2>
        <p style={{ fontSize:16, color:T.muted, marginBottom:40 }}>Join 50,000+ professionals already using Nexzibyte. It's free to start.</p>
        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <button onClick={() => navigate("/signup")} style={{
            padding:"16px 44px", borderRadius:8, fontSize:16, fontWeight:700, cursor:"pointer",
            background:T.amber, color:"#0D1B2A", border:"none",
            boxShadow:`0 8px 40px ${T.amber}45`, transition:"all .3s",
          }}
            onMouseEnter={e => { e.target.style.background=T.amber2; e.target.style.transform="translateY(-2px)"; }}
            onMouseLeave={e => { e.target.style.background=T.amber; e.target.style.transform="translateY(0)"; }}>
            ▶ Start Free Trial
          </button>
          <button onClick={() => navigate("/login")} style={{
            padding:"16px 36px", borderRadius:8, fontSize:16, fontWeight:600, cursor:"pointer",
            background:T.btnAlt, color:T.btnAltText, border:`1px solid ${T.btnAltBorder}`, transition:"all .3s",
          }}
            onMouseEnter={e => { e.currentTarget.style.opacity=".75"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity="1"; }}>
            Sign In
          </button>
        </div>
      </div>
    </section>
  );
}

/* ── FOOTER ── */
function Footer({ T }) {
  const cols = [
    { title:"Product",   links:["AI Matching","Resume Builder","Interview Prep","Job Tracker"] },
    { title:"Company",   links:["About","Careers","Blog","Contact"] },
    { title:"Resources", links:["Docs","API","Community","Status"] },
    { title:"Legal",     links:["Privacy","Terms","Cookies","Security"] },
  ];
  return (
    <footer style={{ background:T.footer, borderTop:`1px solid ${T.border}`, padding:"56px 28px 28px" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <div className="footer-grid" style={{ display:"grid", gridTemplateColumns:"1.5fr repeat(4,1fr)", gap:40, marginBottom:48 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14, cursor:"pointer" }} onClick={() => window.scrollTo(0,0)}>
              <img src={logo} alt="Nexzibyte" style={{ width:26, height:26, objectFit:"contain" }} />
              <span style={{ fontWeight:700, fontSize:15, color:T.text, fontFamily:"'Space Grotesk',sans-serif" }}>Nexzibyte</span>
            </div>
            <p style={{ fontSize:13, color:T.muted, lineHeight:1.7, marginBottom:18 }}>Bridging talent and opportunity through neural intelligence.</p>
          </div>
          {cols.map(col => (
            <div key={col.title}>
              <p style={{ fontSize:10, fontWeight:700, letterSpacing:".16em", textTransform:"uppercase", color:T.amber, marginBottom:16 }}>{col.title}</p>
              <ul style={{ listStyle:"none", padding:0, margin:0, display:"flex", flexDirection:"column", gap:10 }}>
                {col.links.map(l => <li key={l}><a href="#" style={{ fontSize:13, color:T.muted, textDecoration:"none", transition:"color .2s" }} onMouseEnter={e => e.target.style.color=T.amber} onMouseLeave={e => e.target.style.color=T.muted}>{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ borderTop:`1px solid ${T.border}`, paddingTop:20, display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
          <p style={{ fontSize:12, color:T.muted }}>© 2025 Nexzibyte. All rights reserved.</p>
          <p style={{ fontSize:12, color:T.muted }}>Made with ♥ in India</p>
        </div>
      </div>
      <style>{`@media(max-width:768px){.footer-grid{grid-template-columns:1fr 1fr!important}}`}</style>
    </footer>
  );
}

/* ── Section Pill ── */
function Pill({ accent, children }) {
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:10, fontSize:11, fontWeight:700, letterSpacing:".16em", textTransform:"uppercase", color:accent }}>
      <span style={{ width:28, height:2, background:`linear-gradient(90deg,${accent},transparent)`, borderRadius:2 }} />
      {children}
    </span>
  );
}

/* ── MAIN ── */
export default function LandingPage() {
  const [dark, setDark] = useState(false);
  const T = dark ? DARK : LIGHT;

  useEffect(() => {
    const saved = localStorage.getItem("nxz-theme");
    if (saved) setDark(saved === "dark");
  }, []);

  useEffect(() => {
    document.body.style.background = T.bg;
    localStorage.setItem("nxz-theme", dark ? "dark" : "light");
  }, [dark, T.bg]);

  useEffect(() => {
    const s = document.createElement("style");
    s.id = "lp-keyframes";
    s.textContent = G;
    document.head.appendChild(s);
    return () => { const el = document.getElementById("lp-keyframes"); if (el) el.remove(); };
  }, []);

  const toggleTheme = () => setDark(d => !d);

  return (
    <div style={{ fontFamily:"'Sora','Space Grotesk',system-ui,sans-serif", background:T.bg, minHeight:"100vh", transition:"background .35s" }}>
      <Navbar T={T} dark={dark} toggleTheme={toggleTheme} />
      <Hero T={T} />
      <TrustBar T={T} />
      <HowItWorks T={T} />
      <Features T={T} />
      <Pricing T={T} />
      <FinalCTA T={T} />
      <Footer T={T} />
    </div>
  );
}