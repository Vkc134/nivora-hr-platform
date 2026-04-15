import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Compass, School, Search as SearchIcon, Building2, Zap, BarChart, ArrowRight, Shield, Globe } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Force dark mode on body for the landing page
  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => {
      // Optional: don't strictly remove if the rest of app also supports dark
      // document.documentElement.classList.remove("dark");
    };
  }, []);

  return (
    <div className="bg-[#0e0e0e] text-white min-h-screen font-['Manrope',sans-serif] selection:bg-[#8ff5ff]/30">
      {/* Background Orbs & Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[50vw] h-full bg-[radial-gradient(circle_at_center,rgba(143,245,255,0.08)_0%,transparent_70%)]" />
      </div>

      {/* TopNavBar */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled ? "bg-[#262626]/40 backdrop-blur-xl shadow-[0_0_40px_rgba(143,245,255,0.05)] border-b border-[#494847]/20" : "bg-transparent"
      )}>
        <div className="flex justify-between items-center px-6 md:px-12 py-5 max-w-[1440px] mx-auto">
          <div 
            onClick={() => window.scrollTo(0,0)}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <img src={logo} alt="Nexzibyte" className="w-10 h-10 object-contain" />
            <span className="text-2xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-[#8ff5ff] to-[#d277ff] font-['Space_Grotesk']">
              Nexzibyte
            </span>
          </div>

          <div className="hidden lg:flex gap-10">
            <a className="font-['Space_Grotesk'] tracking-tight text-sm font-bold uppercase text-[#8ff5ff] border-b-2 border-[#8ff5ff] pb-1 cursor-pointer">Solutions</a>
            <a className="font-['Space_Grotesk'] tracking-tight text-sm font-bold uppercase text-[#adaaaa] hover:text-white transition-colors duration-300 cursor-pointer">Methodology</a>
            <a className="font-['Space_Grotesk'] tracking-tight text-sm font-bold uppercase text-[#adaaaa] hover:text-white transition-colors duration-300 cursor-pointer">Insights</a>
            <a className="font-['Space_Grotesk'] tracking-tight text-sm font-bold uppercase text-[#adaaaa] hover:text-white transition-colors duration-300 cursor-pointer">Pricing</a>
          </div>

          <div className="flex items-center gap-4 lg:gap-6 font-['Space_Grotesk'] tracking-tight text-sm font-bold uppercase">
            <button 
              onClick={() => navigate("/login")}
              className="text-[#adaaaa] hover:text-white transition-all duration-300 hidden sm:block delay-75 active:scale-95"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate("/signup")}
              className="bg-gradient-to-r from-[#8ff5ff] to-[#d277ff] text-[#005d63] px-6 lg:px-8 py-2.5 lg:py-3 rounded-full hover:opacity-80 transition-all active:scale-95 shadow-[0_0_20px_rgba(143,245,255,0.2)]"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative min-h-[100vh] flex items-center pt-32 pb-20 overflow-hidden">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7 z-10">
              <h1 className="font-['Space_Grotesk'] text-[3rem] sm:text-[4rem] lg:text-[4.5rem] leading-[1.1] font-bold tracking-tighter mb-8 shadow-sm">
                Your Career, <br/>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#8ff5ff] to-[#d277ff]">Powered by Neural Intelligence.</span>
              </h1>
              <p className="text-[#adaaaa] text-lg sm:text-xl max-w-xl mb-12 font-medium leading-relaxed">
                Bridging the gap between hidden talent and top-tier companies with 98% matching accuracy. Skip the black hole of applications.
              </p>
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => navigate("/signup")}
                  className="bg-gradient-to-r from-[#8ff5ff] to-[#d277ff] text-[#005d63] px-8 sm:px-10 py-4 sm:py-5 rounded-full font-['Space_Grotesk'] font-bold text-lg shadow-[0_0_30px_rgba(143,245,255,0.3)] hover:scale-105 transition-transform"
                >
                  Start Your AI Journey
                </button>
              </div>
            </div>
            
            <div className="lg:col-span-5 relative mt-10 lg:mt-0">
              <div className="relative w-full aspect-square bg-[#262626]/40 backdrop-blur-xl border border-[#494847]/10 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(210,119,255,0.1)] group">
                <img 
                  className="w-full h-full object-cover mix-blend-lighten opacity-60 group-hover:opacity-80 transition-opacity duration-700" 
                  alt="AI Core" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbQ_PIolYxb2qpHWksTnHStBs1pkcBMljjeoKeRbEubG3LGBBEhCow4y6m_Jan7EvR3e_FesTzKTLqiuSksxUf6E7yjlroe-NsvJnp8aBZmMDHiX5WkZlXhKHVTcjZIDJMu-qbYzXSzHT2TMTHpGk-VFr9rk0OfotUS9y6B3Hj2_U5kNo2dPr3r_aYx3NcU_AZ49cqwLI1Qm-DlyYdZO19KE_S2kB6_TmQ9SQW5S-op1LduQAyqFW_u1556X4PFBCp-x17v5lH1G8" 
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#0e0e0e] via-transparent to-transparent"></div>
                
                {/* Floating Data Snippet */}
                <div className="absolute bottom-6 sm:bottom-8 left-6 sm:left-8 p-6 bg-[#262626]/60 backdrop-blur-2xl rounded-xl border-l-2 border-[#d277ff] shadow-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <Zap className="text-[#d277ff]" size={18} />
                    <span className="font-['Space_Grotesk'] text-xs font-bold tracking-widest uppercase text-[#adaaaa]">Real-time Insight</span>
                  </div>
                  <div className="text-sm font-bold text-white">98.4% Match Probability Found</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Roles Overview */}
        <section className="py-32 bg-[#131313]">
          <div className="container mx-auto px-6 md:px-12">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <h2 className="font-['Space_Grotesk'] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">Tailored Pathfinding.</h2>
              <p className="text-[#adaaaa] max-w-xs text-sm uppercase tracking-widest font-bold">Select your current operational status</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Student Card */}
              <div onClick={() => navigate("/signup?role=student")} className="bg-[#262626]/20 backdrop-blur-md border border-[#494847]/10 p-10 group hover:bg-[#201f1f] transition-all duration-500 rounded-[2rem] cursor-pointer shadow-lg hover:shadow-[#8ff5ff]/5">
                <div className="w-16 h-16 rounded-full bg-[#8ff5ff]/10 flex items-center justify-center mb-8 group-hover:bg-[#8ff5ff]/20 transition-colors">
                  <School className="text-[#8ff5ff]" size={28} />
                </div>
                <h3 className="font-['Space_Grotesk'] text-2xl font-bold mb-4">Student</h3>
                <p className="text-[#adaaaa] mb-12 leading-relaxed h-[80px]">Early-stage trajectory mapping for undergraduates and fresh alumni seeking high-impact entry roles.</p>
                <div className="flex items-center gap-2 text-[#8ff5ff] font-bold uppercase text-xs tracking-widest group-hover:gap-4 transition-all w-fit">
                  Initialize Protocol <ArrowRight size={16} />
                </div>
              </div>

              {/* Job Seeker Card */}
              <div onClick={() => navigate("/signup?role=jobseeker")} className="bg-[#262626]/20 backdrop-blur-md border border-[#d277ff]/20 p-10 group hover:bg-[#201f1f] transition-all duration-500 rounded-[2rem] cursor-pointer shadow-xl shadow-[#d277ff]/5 hover:shadow-[#d277ff]/10">
                <div className="w-16 h-16 rounded-full bg-[#d277ff]/10 flex items-center justify-center mb-8 group-hover:bg-[#d277ff]/20 transition-colors">
                  <SearchIcon className="text-[#d277ff]" size={28} />
                </div>
                <h3 className="font-['Space_Grotesk'] text-2xl font-bold mb-4">Job Seeker</h3>
                <p className="text-[#adaaaa] mb-12 leading-relaxed h-[80px]">Mid-to-senior level transitions powered by deep semantic matching and industry gap analysis.</p>
                <div className="flex items-center gap-2 text-[#d277ff] font-bold uppercase text-xs tracking-widest group-hover:gap-4 transition-all w-fit">
                  Initialize Protocol <ArrowRight size={16} />
                </div>
              </div>

              {/* HR Card */}
              <div onClick={() => navigate("/signup?role=hr")} className="bg-[#262626]/20 backdrop-blur-md border border-[#494847]/10 p-10 group hover:bg-[#201f1f] transition-all duration-500 rounded-[2rem] cursor-pointer shadow-lg hover:shadow-white/5">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-8 group-hover:bg-white/10 transition-colors">
                  <Building2 className="text-white" size={28} />
                </div>
                <h3 className="font-['Space_Grotesk'] text-2xl font-bold mb-4">HR & Talent</h3>
                <p className="text-[#adaaaa] mb-12 leading-relaxed h-[80px]">Predictive workforce planning and automated screening for high-volume enterprise pipelines.</p>
                <div className="flex items-center gap-2 text-white font-bold uppercase text-xs tracking-widest group-hover:gap-4 transition-all w-fit">
                  Initialize Protocol <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento How It Works */}
        <section className="py-32 bg-[#0e0e0e]">
          <div className="container mx-auto px-6 md:px-12">
            <div className="text-center mb-20">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#d277ff] mb-4 block font-bold">Process Architecture</span>
              <h2 className="font-['Space_Grotesk'] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tighter">The Oracle Methodology</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:auto-rows-[300px]">
              
              {/* Large Box: AI Resume Analysis */}
              <div className="lg:col-span-8 lg:row-span-2 bg-[#262626]/30 backdrop-blur-xl rounded-[2rem] border border-[#494847]/10 overflow-hidden relative group min-h-[400px]">
                <div className="absolute inset-0 z-0">
                  <img 
                    className="w-full h-full object-cover opacity-20 grayscale group-hover:grayscale-0 group-hover:opacity-40 transition-all duration-700 mix-blend-screen" 
                    alt="AI Matrix" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCzKpzsPBSaAtC6TE6-aqp44dUrgcBKk_aeelrSQ9B8Wy_WKloQ5tJVrYtUcJ0olZIQJ4YilFEdRbU6hGXznysPDa85-Z7WRRQtZZC-Y4glpLvK7hnZRcBiphYASsQEHonufs53QCPr3xJOVMm_6i-iG7kFL1MnSD942Cns0grYk2uGeAqVpzHbi6yLXHP6ymvuoQw8bbP-9Ly4gZ9q7TzYwjrhuixAqvMn5SiLNoJMdUKugqNApnb4byW1-gJ_NmGykUqLBeXV9VM"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] via-transparent to-transparent"></div>
                </div>
                <div className="relative z-10 p-10 md:p-14 flex flex-col justify-end h-full">
                  <div className="mb-6 inline-block px-4 py-1.5 rounded-full border border-[#8ff5ff]/30 bg-[#8ff5ff]/10 text-[#8ff5ff] text-[10px] font-bold uppercase tracking-widest w-fit">Module 01</div>
                  <h3 className="font-['Space_Grotesk'] text-4xl sm:text-5xl font-bold mb-6">AI Resume Analysis</h3>
                  <p className="text-[#adaaaa] max-w-xl text-lg sm:text-xl font-medium leading-relaxed">Our neural engine deconstructs your history beyond keywords, identifying latent skills and projecting your professional growth curve in real-time.</p>
                </div>
              </div>

              {/* Small Box 1: Instant Talent */}
              <div className="lg:col-span-4 lg:row-span-1 bg-[#262626]/30 backdrop-blur-xl rounded-[2rem] p-10 flex flex-col justify-between border-l-4 border-l-[#8ff5ff] min-h-[250px] shadow-lg">
                <Zap className="text-[#8ff5ff]" size={40} />
                <div className="mt-8">
                  <h4 className="font-['Space_Grotesk'] text-2xl font-bold mb-3">Instant Discovery</h4>
                  <p className="text-[#adaaaa] text-sm font-medium">Zero-latency talent matching bridging the gap for immediate enterprise requirements.</p>
                </div>
              </div>

              {/* Medium Box: Predictive Matching */}
              <div className="lg:col-span-4 lg:row-span-2 bg-[#262626]/30 backdrop-blur-xl rounded-[2rem] border border-[#494847]/10 overflow-hidden relative group min-h-[300px] flex flex-col">
                <div className="absolute inset-0 bg-gradient-to-b from-[#d277ff]/10 to-transparent"></div>
                <div className="p-10 h-full flex flex-col relative z-10">
                  <div className="mb-10 p-6 bg-[#1a1919]/80 backdrop-blur-sm rounded-xl border border-[#d277ff]/20 shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#adaaaa]">Compatibility Matrix</span>
                      <span className="text-[#d277ff] font-bold text-xl">98%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#d277ff] to-[#8ff5ff] w-[98%] shadow-[0_0_10px_#d277ff]"></div>
                    </div>
                  </div>
                  <h3 className="font-['Space_Grotesk'] text-3xl font-bold mb-4 mt-auto">Predictive Job Matching</h3>
                  <p className="text-[#adaaaa] text-sm leading-relaxed font-medium">Mapping future market shifts to ensure your career remains resilient in a shifting economic landscape.</p>
                </div>
              </div>

              {/* Wide Box: Market Insights */}
              <div className="lg:col-span-4 lg:row-span-1 bg-[#262626]/30 backdrop-blur-xl rounded-[2rem] border border-[#494847]/10 p-10 flex items-center gap-6 min-h-[250px] lg:-mt-6">
                <div className="w-16 h-16 rounded-2xl bg-[#4aa2f9]/10 flex-shrink-0 flex items-center justify-center border border-[#4aa2f9]/20">
                  <BarChart className="text-[#4aa2f9]" size={28} />
                </div>
                <div>
                  <h4 className="font-['Space_Grotesk'] text-xl font-bold mb-2">Market Intelligence</h4>
                  <p className="text-[#adaaaa] text-xs font-medium leading-relaxed">Global salary analytics and real-time demand benchmarks updated continuously.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#7d01b1]/10 to-[#00eefc]/10"></div>
          <div className="container mx-auto px-6 text-center relative z-10">
            <h2 className="font-['Space_Grotesk'] text-4xl md:text-6xl lg:text-[5rem] font-bold mb-12 tracking-tighter">Ready to Interface?</h2>
            <div className="flex justify-center">
              <button 
                onClick={() => navigate("/signup")}
                className="bg-white text-[#0e0e0e] px-12 py-5 rounded-full font-['Space_Grotesk'] font-bold text-xl hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.15)] active:scale-95"
              >
                Initialize Onboarding
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-16 px-6 md:px-12 bg-[#0a0a0a] border-t border-[#d277ff]/20 shadow-[0_-10px_30px_rgba(210,119,255,0.03)] relative z-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10 w-full max-w-[1440px] mx-auto">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
              <Compass size={16} className="text-[#8ff5ff]" />
            </div>
            <div className="font-['Space_Grotesk'] text-xs font-bold tracking-widest uppercase text-[#adaaaa]">
              © 2026 Nexzibyte. The Neon Oracle Precision.
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8">
            <a className="font-bold text-[10px] tracking-widest uppercase text-[#adaaaa] hover:text-[#8ff5ff] transition-colors duration-300 cursor-pointer">Privacy Protocol</a>
            <a className="font-bold text-[10px] tracking-widest uppercase text-[#adaaaa] hover:text-[#8ff5ff] transition-colors duration-300 cursor-pointer">System Status</a>
            <a className="font-bold text-[10px] tracking-widest uppercase text-[#adaaaa] hover:text-[#8ff5ff] transition-colors duration-300 cursor-pointer">Terms of Intelligence</a>
          </div>

          <div className="flex gap-6">
            <Globe className="text-[#d277ff] opacity-80 hover:opacity-100 transition-opacity cursor-pointer" size={20} />
            <Shield className="text-[#d277ff] opacity-80 hover:opacity-100 transition-opacity cursor-pointer" size={20} />
          </div>
        </div>
      </footer>
    </div>
  );
}

