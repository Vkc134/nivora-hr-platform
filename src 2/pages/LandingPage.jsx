import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useScroll, useTransform, motion } from "framer-motion";
import logo from "../assets/logo.png";

// ─── Utility: useInView ───────────────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ─── Utility: AnimatedCounter ─────────────────────────────────────────
function AnimatedCounter({ target, suffix = "", duration = 1800 }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView(0.3);
  useEffect(() => {
    if (!inView) return;
    const isFloat = String(target).includes(".");
    const end = parseFloat(target);
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = eased * end;
      setCount(isFloat ? val.toFixed(1) : Math.floor(val));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target, duration]);
  return <span ref={ref}>{count}{suffix}</span>;
}

// ─── Neural Network SVG Background ───────────────────────────────────
function NeuralBg() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00D4B4" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#00D4B4" stopOpacity="0" />
        </radialGradient>
        <filter id="blur">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>
      {/* Animated lines */}
      {[
        [100,150,400,300],[400,300,700,180],[700,180,950,320],
        [400,300,350,500],[700,180,750,420],[950,320,1100,250],
        [350,500,600,600],[750,420,600,600],[600,600,850,680],
        [100,150,200,400],[200,400,350,500],[1100,250,1050,500],
        [1050,500,850,680],[200,400,500,650],[500,650,600,600],
      ].map(([x1,y1,x2,y2], i) => (
        <line
          key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke="#00D4B4" strokeWidth="0.8" strokeOpacity="0.4"
          strokeDasharray="4 8"
          style={{
            animation: `dash ${3 + (i % 4)}s linear infinite`,
            animationDelay: `${i * 0.3}s`
          }}
        />
      ))}
      {/* Nodes */}
      {[
        [100,150],[400,300],[700,180],[950,320],[350,500],
        [750,420],[1100,250],[600,600],[850,680],[200,400],
        [1050,500],[500,650],
      ].map(([cx,cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="18" fill="url(#nodeGlow)" filter="url(#blur)"
            style={{ animation: `pulse ${2 + (i%3)}s ease-in-out infinite`, animationDelay: `${i*0.4}s` }}
          />
          <circle cx={cx} cy={cy} r="4" fill="#00D4B4" fillOpacity="0.9" />
          <circle cx={cx} cy={cy} r="8" fill="none" stroke="#00D4B4" strokeWidth="1" strokeOpacity="0.5"
            style={{ animation: `ripple ${2.5 + (i%2)}s ease-out infinite`, animationDelay: `${i*0.5}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

// ─── Floating Orb ─────────────────────────────────────────────────────
function FloatingOrb({ size, color, top, left, delay = 0 }) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size, height: size,
        top, left,
        background: `radial-gradient(circle at 30% 30%, ${color}40, ${color}08)`,
        border: `1px solid ${color}20`,
        animation: `float 8s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        filter: "blur(1px)",
      }}
    />
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────
function Navbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(10,10,15,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(245,166,35,0.08)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
          <img src={logo} alt="Nexzibyte" className="w-9 h-9 object-contain" />
          <span className="font-bold text-lg text-white tracking-tight">Nexzibyte</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {["Solutions","Methodology","Insights","Pricing"].map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`}
              className="text-sm font-medium transition-colors duration-200 hover:text-cyan-400"
              style={{ color: "rgba(255,255,255,0.65)", textDecoration: "none" }}>
              {link}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-4">
          <button onClick={() => navigate("/login")}
            className="text-sm font-medium transition-colors duration-200 hover:text-white"
            style={{ color: "rgba(255,255,255,0.65)", background: "none", border: "none", cursor: "pointer" }}>
            Sign In
          </button>
          <button onClick={() => navigate("/signup")}
            className="text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg"
            style={{
              background: "linear-gradient(135deg, #F5A623, #00D4B4)",
              color: "#0A1628",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(245,166,35,0.3)",
            }}>
            Get Started
          </button>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: "none", border: "none", cursor: "pointer" }}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen
              ? <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" />
              : <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-6 pb-6" style={{ background: "rgba(10,10,15,0.95)" }}>
          {["Solutions","Methodology","Insights","Pricing"].map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`}
              className="block py-3 text-sm border-b"
              style={{ color: "rgba(255,255,255,0.7)", borderColor: "rgba(255,255,255,0.08)", textDecoration: "none" }}
              onClick={() => setMenuOpen(false)}>
              {link}
            </a>
          ))}
          <div className="flex gap-4 mt-4">
            <button onClick={() => navigate("/login")}
              className="flex-1 py-2.5 rounded-full text-sm font-medium"
              style={{ border: "1px solid rgba(255,255,255,0.2)", color: "white", background: "none", cursor: "pointer" }}>
              Sign In
            </button>
            <button onClick={() => navigate("/signup")}
              className="flex-1 py-2.5 rounded-full text-sm font-semibold"
              style={{ background: "linear-gradient(135deg, #F5A623, #00D4B4)", color: "#0A1628", border: "none", cursor: "pointer" }}>
              Get Started
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

// ─── Hero & Sequence Unified Section ────────────────────────────────────
const imageGlob = import.meta.glob('../assets/test_image/*.jpg', { eager: true });
const sequenceUrls = Object.keys(imageGlob)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map(key => imageGlob[key].default || imageGlob[key]);

function HeroSequenceSection() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);

  // Hero animations
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!visible) return;
    let val = 0;
    const interval = setInterval(() => {
      val += 0.1;
      setCount(Math.min(val, 98.4).toFixed(1));
      if (val >= 98.4) clearInterval(interval);
    }, 16);
    return () => clearInterval(interval);
  }, [visible]);

  // Sequence animations & state
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    let loadedCount = 0;
    const loadedImgs = new Array(sequenceUrls.length);
    let isCancelled = false;

    // Load first image immediately to show something
    if (sequenceUrls.length > 0) {
      const firstImg = new window.Image();
      firstImg.src = sequenceUrls[0];
      firstImg.onload = () => {
        if (isCancelled) return;
        loadedImgs[0] = firstImg;
        setImages([firstImg]);
      };
    }

    sequenceUrls.forEach((url, i) => {
      // Skip handled first image if needed, but for simplicity we reload or handle it
      const img = new window.Image();
      img.src = url;
      const onLoadOrError = () => {
        if (isCancelled) return;
        loadedCount++;
        loadedImgs[i] = img;
        setProgress(loadedCount / sequenceUrls.length);
        
        // Progressively update images state every 20 frames or at the end
        if (loadedCount % 20 === 0 || loadedCount === sequenceUrls.length) {
          setImages([...loadedImgs.filter(Boolean)]);
        }
      };
      img.onload = onLoadOrError;
      img.onerror = onLoadOrError;
    });
    return () => { isCancelled = true; };
  }, []);

  useEffect(() => {
    if (!canvasRef.current || images.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    let animationFrameId;
    
    const renderFrame = (progressValue) => {
      const frameIndex = Math.min(images.length - 1, Math.max(0, Math.floor(progressValue * images.length)));
      const img = images[frameIndex];
      if (!img) return;
      
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetWidth = rect.width * dpr;
      const targetHeight = rect.height * dpr;
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.scale(dpr, dpr);
      }
      const cw = rect.width;
      const ch = rect.height;
      ctx.fillStyle = "#0A1628";
      ctx.fillRect(0, 0, cw, ch);
      
      const ratio = Math.max(cw / img.width, ch / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      const cx = (cw - w) / 2;
      const cy = (ch - h) / 2;
      
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, cx, cy, w, h);
    };

    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => renderFrame(latest));
    });
    renderFrame(scrollYProgress.get());
    
    const onResize = () => renderFrame(scrollYProgress.get());
    window.addEventListener('resize', onResize);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', onResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [images, scrollYProgress]);

  // Scroll mapping
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -60]);

  return (
    <section ref={containerRef} className="relative w-full" style={{ height: "250vh", background: "#0A1628" }}>
      <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#0A1628]">
        
        {/* Sequence Background */}
        <div className="absolute inset-0 z-0">
          {images.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-2 border-[#0A1628] border-t-[#00D4B4] rounded-full animate-spin mb-4" />
              <p className="text-white/60 text-sm tracking-widest uppercase font-medium">
                Initializing Synthesis...
              </p>
            </div>
          )}
          {images.length > 0 && images.length < sequenceUrls.length && (
            <div className="absolute bottom-10 right-10 z-20 flex flex-col items-end">
               <div className="text-white/40 text-[10px] tracking-widest uppercase font-medium mb-1">
                Streaming Assets: {Math.round(progress * 100)}%
              </div>
              <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>
          )}
          <canvas ref={canvasRef} className="w-full h-full block" style={{ objectFit: "contain" }} />
          {/* Intense gradient to completely swallow the hard edges of the image sequence into the actual dark background */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at center, transparent 30%, #0A1628 85%, #0A1628 100%)" }} />
          
          {/* Bottom fade so the end of the sequence merges flawlessly into the next section as it scrolls up */}
          <div className="absolute bottom-0 w-full h-64 pointer-events-none" style={{ background: "linear-gradient(to top, #0A1628 0%, transparent 100%)" }} />
        </div>

        {/* ─── Hero Content (Scrolls out smoothly first) ─── */}
        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="absolute inset-0 z-10 flex items-center pt-[80px]">
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              {/* Left: Text */}
              <div>
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-8 uppercase tracking-widest"
                  style={{
                    background: "rgba(245,166,35,0.08)",
                    border: "1px solid rgba(245,166,35,0.25)",
                    color: "#00D4B4",
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateY(0)" : "translateY(20px)",
                    transition: "all 0.7s cubic-bezier(0.25,0.1,0.25,1)",
                  }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Neural AI · Now Live
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] mb-6" style={{ letterSpacing: "-0.03em" }}>
                  <span className="text-white block" style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s 0.1s cubic-bezier(0.25,0.1,0.25,1)" }}>
                    Your Career,
                  </span>
                  <span className="block" style={{ background: "linear-gradient(90deg, #F5A623, #FFB84D)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s 0.25s cubic-bezier(0.25,0.1,0.25,1)" }}>
                    Powered by Neural
                  </span>
                  <span className="block" style={{ background: "linear-gradient(90deg, #F5A623, #FF8C42)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s 0.4s cubic-bezier(0.25,0.1,0.25,1)" }}>
                    Intelligence.
                  </span>
                </h1>
                <p className="text-lg leading-relaxed mb-10 max-w-lg" style={{ color: "rgba(255,255,255,0.7)", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "all 0.8s 0.55s cubic-bezier(0.25,0.1,0.25,1)" }}>
                  Bridging the gap between hidden talent and top-tier companies with <span style={{ color: "#00D4B4" }}>98% matching accuracy</span>. Skip the black hole of applications.
                </p>
                <div className="flex flex-wrap gap-4" style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "all 0.8s 0.7s cubic-bezier(0.25,0.1,0.25,1)" }}>
                  <button onClick={() => navigate("/signup")} className="pointer-events-auto px-8 py-4 rounded-full text-base font-bold transition-all duration-300 hover:scale-105" style={{ background: "linear-gradient(135deg, #F5A623, #00D4B4)", color: "#0A1628", border: "none", cursor: "pointer", boxShadow: "0 0 40px rgba(245,166,35,0.4)" }}>
                    Start Your AI Journey
                  </button>
                  <button className="pointer-events-auto px-8 py-4 rounded-full text-base font-semibold transition-all duration-300 hover:border-cyan-400" style={{ background: "transparent", color: "white", cursor: "pointer", border: "1px solid rgba(255,255,255,0.25)" }}>
                    Watch Demo ↗
                  </button>
                </div>
              </div>

              {/* Right: Floating Stats Over Sequence Background */}
              <div className="relative flex items-center justify-center p-8 lg:p-12" style={{ opacity: visible ? 1 : 0, transform: visible ? "scale(1)" : "scale(0.9)", transition: "all 1s 0.3s cubic-bezier(0.25,0.1,0.25,1)" }}>
                {/* Stat card */}
                <div className="p-4 rounded-2xl w-full max-w-[260px] transform rotate-3" style={{ background: "rgba(10,10,15,0.7)", border: "1px solid rgba(0,212,180,0.4)", backdropFilter: "blur(20px)", boxShadow: "0 0 30px rgba(0,212,180,0.2)", animation: "float 4s ease-in-out infinite" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: "rgba(0,212,180,0.2)" }}>
                      <svg viewBox="0 0 16 16" className="w-3 h-3">
                        <path d="M8 1L10 6H15L11 9L13 14L8 11L3 14L5 9L1 6H6Z" fill="#F5A623" />
                      </svg>
                    </div>
                    <span className="text-xs font-semibold tracking-widest uppercase text-white/60">Real-Time Insight</span>
                  </div>
                  <p className="text-white font-bold text-xl">{count}% Match Probability</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" style={{ opacity: visible ? 1 : 0, transition: "opacity 1s 1.5s" }}>
            <span className="text-xs tracking-widest uppercase text-white/40">Scroll to Explore</span>
            <div className="w-px h-12 relative overflow-hidden bg-white/10">
              <div className="w-full h-1/2 absolute" style={{ background: "linear-gradient(to bottom, #00D4B4, transparent)", animation: "scrollLine 1.5s ease-in-out infinite" }} />
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}


// ─── How It Works ─────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
          <path d="M16 4L16 20M16 4L10 10M16 4L22 10" stroke="#00D4B4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 22V26C6 27.1 6.9 28 8 28H24C25.1 28 26 27.1 26 26V22" stroke="#00D4B4" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      step: "01", title: "Upload Your Profile",
      desc: "Drop your resume or build one with our AI. We extract every signal — skills, projects, culture fit.",
    },
    {
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
          <circle cx="16" cy="16" r="4" stroke="#F5A623" strokeWidth="2" />
          <path d="M16 6L16 10M16 22L16 26M6 16L10 16M22 16L26 16" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="16" r="11" stroke="#F5A623" strokeWidth="1" strokeDasharray="3 4" />
        </svg>
      ),
      step: "02", title: "AI Matches You",
      desc: "Our neural engine analyzes 200+ data points across thousands of live roles. Real intelligence, not keyword search.",
    },
    {
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
          <path d="M16 4L18.5 10.5L26 12L20.5 17L22.5 24L16 20.5L9.5 24L11.5 17L6 12L13.5 10.5L16 4Z" stroke="#00D4B4" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      ),
      step: "03", title: "Get Hired Faster",
      desc: "Track applications in real time. Get noticed by recruiters before they post. Land the role, not just the application.",
    },
  ];

  return (
    <section id="methodology" className="py-32 px-6" style={{ background: "#0A1628" }}>
      <div className="max-w-6xl mx-auto">
        <SectionLabel>How It Works</SectionLabel>
        <h2 className="text-4xl md:text-5xl font-black text-white mb-4 mt-4" style={{ letterSpacing: "-0.03em" }}>
          Three steps.<br /><span style={{ color: "rgba(255,255,255,0.4)" }}>One career breakthrough.</span>
        </h2>
        <p className="text-lg mb-16" style={{ color: "rgba(255,255,255,0.5)" }}>
          From profile to placement, every step is powered by AI.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <StepCard key={i} {...step} delay={i * 150} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({ icon, step, title, desc, delay }) {
  const [ref, inView] = useInView(0.2);
  return (
    <div ref={ref} className="p-8 rounded-2xl relative group transition-all duration-500"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(10px)",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(30px)",
        transition: `all 0.7s ${delay}ms cubic-bezier(0.25,0.1,0.25,1)`,
      }}>
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ boxShadow: "inset 0 0 0 1px rgba(245,166,35,0.3), 0 0 30px rgba(245,166,35,0.08)" }} />
      <div className="flex items-start justify-between mb-6">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(245,166,35,0.06)", border: "1px solid rgba(245,166,35,0.15)" }}>
          {icon}
        </div>
        <span className="text-4xl font-black" style={{ color: "rgba(255,255,255,0.06)", fontVariantNumeric: "tabular-nums" }}>
          {step}
        </span>
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{desc}</p>
    </div>
  );
}


// ─── Features Section ─────────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      title: "AI-Powered Matching Engine",
      desc: "Our neural network analyzes 200+ data points to connect you with roles you'll actually love — not just keyword matches. Every recommendation is contextual, ranked, and personalized.",
      visual: <RadarVisual />,
      align: "left",
    },
    {
      title: "Resume Intelligence",
      desc: "Upload once. Our AI optimizes your resume for each application, highlighting exactly what each employer cares about. Instant ATS scoring and targeted rewrite suggestions.",
      visual: <DocumentVisual />,
      align: "right",
    },
    {
      title: "Real-Time Application Tracking",
      desc: "See exactly where you stand. Get notified instantly when recruiters view your profile or advance your application. Full visibility into every stage of your pipeline.",
      visual: <PipelineVisual />,
      align: "left",
    },
  ];

  return (
    <section id="solutions" className="py-32 px-6" style={{ background: "#0A1628" }}>
      <div className="max-w-6xl mx-auto">
        <SectionLabel>Features</SectionLabel>
        <h2 className="text-4xl md:text-5xl font-black text-white mt-4 mb-4" style={{ letterSpacing: "-0.03em" }}>
          Everything you need<br /><span style={{ color: "rgba(255,255,255,0.4)" }}>to get hired.</span>
        </h2>
        <p className="text-lg mb-24" style={{ color: "rgba(255,255,255,0.5)" }}>
          Not a job board. A career operating system.
        </p>
        <div className="flex flex-col gap-32">
          {features.map((feat, i) => (
            <FeatureRow key={i} {...feat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureRow({ title, desc, visual, align, index }) {
  const [ref, inView] = useInView(0.15);
  const isLeft = align === "left";
  return (
    <div ref={ref} className={`grid md:grid-cols-2 gap-16 items-center ${!isLeft ? "md:[&>*:first-child]:order-2" : ""}`}
      style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(40px)", transition: "all 0.8s cubic-bezier(0.25,0.1,0.25,1)" }}>
      <div className={isLeft ? "pr-8" : "pl-8"}>
        <h3 className="text-3xl font-black text-white mb-4" style={{ letterSpacing: "-0.02em" }}>{title}</h3>
        <p className="text-base leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>{desc}</p>
        <button className="text-sm font-semibold flex items-center gap-2 transition-all duration-200 hover:gap-3"
          style={{ color: "#00D4B4", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          Learn more <span>→</span>
        </button>
      </div>
      <div className="flex items-center justify-center">
        <div className="w-full max-w-sm aspect-square rounded-3xl flex items-center justify-center relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}>
          {visual}
        </div>
      </div>
    </div>
  );
}

function RadarVisual() {
  return (
    <svg viewBox="0 0 200 200" className="w-48 h-48">
      {[1,2,3,4].map((ring) => (
        <circle key={ring} cx="100" cy="100" r={ring * 22} fill="none" stroke="rgba(245,166,35,0.15)" strokeWidth="1" />
      ))}
      {[0,60,120,180,240,300].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        return <line key={i} x1="100" y1="100" x2={100 + 88 * Math.cos(rad)} y2={100 + 88 * Math.sin(rad)} stroke="rgba(245,166,35,0.1)" strokeWidth="1" />;
      })}
      <polygon points="100,28 143,65 128,115 72,115 57,65"
        fill="rgba(245,166,35,0.1)" stroke="#00D4B4" strokeWidth="1.5"
        style={{ animation: "pulse 3s ease-in-out infinite" }} />
      <circle cx="100" cy="100" r="4" fill="#00D4B4" />
      {[["Skills", 100, 25],["Culture", 165, 75],["Role Fit", 140, 145],["Location", 60, 145],["Growth", 35, 75]].map(([label, x, y]) => (
        <text key={label} x={x} y={y} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.4)">{label}</text>
      ))}
      <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(245,166,35,0.05)" strokeWidth="1"
        strokeDasharray="4 4" style={{ animation: "spin-slow 20s linear infinite" }} />
    </svg>
  );
}

function DocumentVisual() {
  return (
    <svg viewBox="0 0 160 200" className="w-36 h-44">
      <rect x="20" y="10" width="120" height="155" rx="8" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
      {[30,50,65,80,110,125].map((y, i) => (
        <rect key={i} x="35" y={y} width={i === 0 ? 70 : i % 2 === 0 ? 60 : 80} height="5" rx="2.5"
          fill={i < 2 ? "rgba(245,166,35,0.6)" : "rgba(255,255,255,0.15)"}
          style={{ animation: `fadeIn 0.5s ${i * 0.2}s both ease-out` }} />
      ))}
      <rect x="35" y="92" width="90" height="8" rx="4" fill="rgba(0,212,180,0.3)" stroke="rgba(0,212,180,0.5)" strokeWidth="1" />
      <text x="80" y="99" textAnchor="middle" fontSize="5" fill="#F5A623">AI Enhanced ✓</text>
      <circle cx="130" cy="155" r="18" fill="rgba(245,166,35,0.1)" stroke="rgba(245,166,35,0.4)" strokeWidth="1.5" />
      <text x="130" y="158" textAnchor="middle" fontSize="9" fill="#00D4B4" fontWeight="bold">94</text>
      <text x="130" y="166" textAnchor="middle" fontSize="4" fill="rgba(255,255,255,0.4)">ATS</text>
    </svg>
  );
}

function PipelineVisual() {
  const stages = ["Applied","Screening","Interview","Offer"];
  return (
    <svg viewBox="0 0 200 160" className="w-48 h-36">
      {stages.map((stage, i) => {
        const x = 20 + i * 46;
        const active = i <= 2;
        return (
          <g key={stage}>
            <rect x={x} y="50" width="38" height="50" rx="6"
              fill={active ? "rgba(245,166,35,0.12)" : "rgba(255,255,255,0.03)"}
              stroke={active ? "rgba(245,166,35,0.4)" : "rgba(255,255,255,0.1)"} strokeWidth="1" />
            <text x={x + 19} y="72" textAnchor="middle" fontSize="7" fill={active ? "#00D4B4" : "rgba(255,255,255,0.3)"}>{stage}</text>
            {i === 2 && (
              <circle cx={x + 19} cy="88" r="6" fill="rgba(245,166,35,0.2)" stroke="#00D4B4" strokeWidth="1"
                style={{ animation: "pulse 1.5s ease-in-out infinite" }} />
            )}
            {i < 3 && (
              <path d={`M${x + 38} 75 L${x + 46} 75`} stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="2 2" />
            )}
          </g>
        );
      })}
      <text x="100" y="130" textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.35)">Interview stage · 3 days ago</text>
    </svg>
  );
}


// ─── Pricing Section ──────────────────────────────────────────────────
function PricingSection() {
  const navigate = useNavigate();
  const plans = [
    {
      name: "Starter", price: "Free", desc: "For jobseekers getting started",
      features: ["AI Profile Builder", "5 Applications/month", "Basic AI Matching", "Resume Upload", "Email Support"],
      cta: "Get Started Free", highlight: false,
    },
    {
      name: "Pro", price: "₹999", period: "/month", desc: "For serious job hunters",
      features: ["Unlimited Applications", "Priority AI Matching", "Resume Intelligence AI", "Interview Prep Coach", "Real-time Alerts", "Application Analytics", "Direct Recruiter Messaging"],
      cta: "Start Pro Trial", highlight: true,
    },
    {
      name: "Enterprise", price: "Custom", desc: "For HR teams & companies",
      features: ["Team Dashboard", "Bulk Hiring Tools", "Full API Access", "Dedicated Account Manager", "Advanced Analytics", "Custom Integrations", "SLA Support"],
      cta: "Contact Sales", highlight: false,
    },
  ];
  return (
    <section id="pricing" className="py-32 px-6" style={{ background: "#0A1628" }}>
      <div className="max-w-6xl mx-auto">
        <SectionLabel>Pricing</SectionLabel>
        <h2 className="text-4xl md:text-5xl font-black text-white mt-4 mb-4" style={{ letterSpacing: "-0.03em" }}>
          Simple, transparent pricing.
        </h2>
        <p className="text-lg mb-16" style={{ color: "rgba(255,255,255,0.5)" }}>No hidden fees. No surprises. Cancel anytime.</p>
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {plans.map((plan, i) => (
            <PricingCard key={i} {...plan} navigate={navigate} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingCard({ name, price, period, desc, features, cta, highlight, navigate, delay }) {
  const [ref, inView] = useInView(0.1);
  return (
    <div ref={ref} className={`p-8 rounded-2xl relative transition-all duration-500 hover:scale-[1.02] ${highlight ? "md:-mt-4 md:mb-4" : ""}`}
      style={{
        background: highlight ? "rgba(245,166,35,0.05)" : "rgba(255,255,255,0.03)",
        border: highlight ? "1px solid rgba(245,166,35,0.4)" : "1px solid rgba(255,255,255,0.08)",
        boxShadow: highlight ? "0 0 40px rgba(245,166,35,0.1)" : "none",
        opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(30px)",
        transition: `all 0.7s ${delay}ms cubic-bezier(0.25,0.1,0.25,1)`,
      }}>
      {highlight && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold"
          style={{ background: "linear-gradient(135deg, #F5A623, #00D4B4)", color: "#0A1628" }}>
          Most Popular
        </div>
      )}
      <div className="mb-6">
        <p className="text-sm font-semibold mb-1" style={{ color: highlight ? "#00D4B4" : "rgba(255,255,255,0.5)" }}>{name}</p>
        <div className="flex items-end gap-1 mb-2">
          <span className="text-4xl font-black text-white">{price}</span>
          {period && <span className="text-sm mb-1" style={{ color: "rgba(255,255,255,0.4)" }}>{period}</span>}
        </div>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>{desc}</p>
      </div>
      <ul className="flex flex-col gap-3 mb-8">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
            <svg viewBox="0 0 16 16" className="w-4 h-4 flex-shrink-0 mt-0.5">
              <circle cx="8" cy="8" r="7" fill={highlight ? "rgba(245,166,35,0.15)" : "rgba(255,255,255,0.08)"} />
              <path d="M5 8L7 10L11 6" stroke={highlight ? "#00D4B4" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {f}
          </li>
        ))}
      </ul>
      <button onClick={() => navigate(name === "Enterprise" ? "/contact" : "/signup")}
        className="w-full py-3.5 rounded-xl text-sm font-bold transition-all duration-300 hover:scale-105"
        style={{
          background: highlight ? "linear-gradient(135deg, #F5A623, #00D4B4)" : "rgba(255,255,255,0.06)",
          color: highlight ? "#0A1628" : "white",
          border: highlight ? "none" : "1px solid rgba(255,255,255,0.12)",
          cursor: "pointer",
          boxShadow: highlight ? "0 0 20px rgba(245,166,35,0.3)" : "none",
        }}>
        {cta}
      </button>
    </div>
  );
}

// ─── Final CTA Section ────────────────────────────────────────────────
function FinalCTASection() {
  const navigate = useNavigate();
  const [ref, inView] = useInView(0.2);
  return (
    <section className="py-32 px-6 relative overflow-hidden" style={{ background: "#0D0D14" }}>
      <div className="absolute inset-0">
        <div className="absolute inset-0 opacity-40" style={{
          background: "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(245,166,35,0.12), rgba(0,212,180,0.08), transparent)",
        }} />
        <div className="absolute inset-0 opacity-15" style={{
          backgroundImage: "radial-gradient(circle, rgba(245,166,35,0.4) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }} />
      </div>
      <div ref={ref} className="max-w-4xl mx-auto text-center relative z-10"
        style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.25,0.1,0.25,1)" }}>
        <h2 className="text-5xl md:text-6xl font-black text-white mb-6" style={{ letterSpacing: "-0.03em" }}>
          Ready to find your<br />
          <span style={{ background: "linear-gradient(90deg, #F5A623, #00D4B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            perfect match?
          </span>
        </h2>
        <p className="text-lg mb-10" style={{ color: "rgba(255,255,255,0.55)" }}>
          Join 10,000+ professionals already using Nexzibyte.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button onClick={() => navigate("/signup")}
            className="px-10 py-4 rounded-full text-base font-bold transition-all duration-300 hover:scale-105"
            style={{ background: "linear-gradient(135deg, #F5A623, #00D4B4)", color: "#0A1628", border: "none", cursor: "pointer", boxShadow: "0 0 40px rgba(245,166,35,0.35)" }}>
            Start Free Today
          </button>
          <button className="px-10 py-4 rounded-full text-base font-semibold transition-all duration-300 hover:border-cyan-400"
            style={{ background: "transparent", color: "white", cursor: "pointer", border: "1px solid rgba(255,255,255,0.2)" }}>
            Watch Demo ↗
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────
function Footer() {
  const navigate = useNavigate();
  const cols = [
    { title: "Product", links: ["AI Matching","Resume Builder","Interview Prep","Job Tracker","Career Insights"] },
    { title: "Company", links: ["About Us","Careers","Blog","Press","Contact"] },
    { title: "Resources", links: ["Documentation","API Reference","Community","Status","Changelog"] },
    { title: "Legal", links: ["Privacy Policy","Terms of Service","Cookie Policy","Security","GDPR"] },
  ];
  return (
    <footer className="px-6 pt-20 pb-10" style={{ background: "#0A1628", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-5 gap-12 mb-16">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
              <img src={logo} alt="Nexzibyte" className="w-8 h-8 object-contain" />
              <span className="font-bold text-white">Nexzibyte</span>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.4)" }}>
              Bridging talent and opportunity through neural intelligence.
            </p>
            <div className="flex gap-3">
              {["linkedin","twitter","github"].map((s) => (
                <a key={s} href="#" className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-200 hover:border-cyan-400"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>{s[0].toUpperCase()}</span>
                </a>
              ))}
            </div>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>{col.title}</p>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm transition-colors duration-200 hover:text-white"
                      style={{ color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
            © 2025 Nexzibyte. All rights reserved.
          </p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>Made with ♥ in India</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Helper: Section Label ────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase"
      style={{ color: "#00D4B4" }}>
      <span className="w-8 h-px" style={{ background: "#00D4B4" }} />
      {children}
    </span>
  );
}

// ─── Global Styles (injected via JS) ─────────────────────────────────
const GLOBAL_CSS = `
  @keyframes dash { to { stroke-dashoffset: -100; } }
  @keyframes pulse { 0%,100% { opacity:0.6; transform:scale(1); } 50% { opacity:1; transform:scale(1.15); } }
  @keyframes ripple { 0% { r:8; opacity:0.6; } 100% { r:20; opacity:0; } }
  @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-12px); } }
  @keyframes spin-slow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  @keyframes scrollLine { 0% { top:-50%; } 100% { top:150%; } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes marquee { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
  .animate-marquee { animation: marquee 24s linear infinite; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { background: #0A1628; }
`;

// ─── Main Export ──────────────────────────────────────────────────────
export default function LandingPage() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div style={{ background: "#0A1628", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Navbar />
      <HeroSequenceSection />
      <HowItWorks />
      <FeaturesSection />
      <PricingSection />
      <FinalCTASection />
      <Footer />
    </div>
  );
}