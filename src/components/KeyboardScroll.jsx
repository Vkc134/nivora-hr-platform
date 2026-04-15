import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";

// Vite glob import for the user's images
const imageGlob = import.meta.glob('../assets/test image/*.jpg', { eager: true });
const sequenceUrls = Object.keys(imageGlob)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map(key => imageGlob[key].default || imageGlob[key]);

export default function KeyboardScroll() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [progress, setProgress] = useState(0);

  // Use Framer Motion for scroll mapping
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    // Preload sequence
    let loadedCount = 0;
    const loadedImgs = new Array(sequenceUrls.length);
    let isCancelled = false;

    sequenceUrls.forEach((url, i) => {
      const img = new window.Image();
      img.src = url;
      
      const onLoadOrError = () => {
        if (isCancelled) return;
        loadedCount++;
        loadedImgs[i] = img;
        setProgress(loadedCount / sequenceUrls.length);
        
        if (loadedCount === sequenceUrls.length) {
          setImages(loadedImgs.filter(Boolean));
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
    const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no alpha since bg is solid
    
    let animationFrameId;

    const renderFrame = (progressValue) => {
      // Clamp index carefully
      const frameIndex = Math.min(
        images.length - 1,
        Math.max(0, Math.floor(progressValue * images.length))
      );
      
      const img = images[frameIndex];
      if (!img) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      
      // Update canvas resolution only if it doesn't match
      const targetWidth = rect.width * dpr;
      const targetHeight = rect.height * dpr;
      
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.scale(dpr, dpr);
      }
      
      const cw = rect.width;
      const ch = rect.height;

      // Fog background fill
      ctx.fillStyle = "#ECECEC";
      ctx.fillRect(0, 0, cw, ch);

      // "contain" fit behavior
      const ratio = Math.min(cw / img.width, ch / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      const cx = (cw - w) / 2;
      const cy = (ch - h) / 2;
      
      // Rendering properties for crispness
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      
      ctx.drawImage(img, cx, cy, w, h);
    };

    // Listen to Framer Motion scroll changes
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      // Use requestAnimationFrame for smooth drawing
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => renderFrame(latest));
    });

    // Initial draw & Handle Resize
    renderFrame(scrollYProgress.get());
    
    const handleResize = () => renderFrame(scrollYProgress.get());
    window.addEventListener('resize', handleResize);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [images, scrollYProgress]);

  // Framer Motion transforms for text overlay beats
  
  // 0% -> Fade Out around 15%
  const beat0Opacity = useTransform(scrollYProgress, [0, 0.1, 0.15], [1, 1, 0]);
  const beat0Y = useTransform(scrollYProgress, [0, 0.15], [0, -20]);

  // 25% -> In at 20%, Out at 40%
  const beat25Opacity = useTransform(scrollYProgress, [0.15, 0.25, 0.35, 0.45], [0, 1, 1, 0]);
  const beat25Y = useTransform(scrollYProgress, [0.15, 0.25], [20, 0]);

  // 60% -> In at 50%, Out at 75%
  const beat60Opacity = useTransform(scrollYProgress, [0.45, 0.6, 0.7, 0.8], [0, 1, 1, 0]);
  const beat60Y = useTransform(scrollYProgress, [0.45, 0.6], [20, 0]);

  // 90% -> In at 85%, stays until end
  const beat90Opacity = useTransform(scrollYProgress, [0.8, 0.9, 1], [0, 1, 1]);
  const beat90Y = useTransform(scrollYProgress, [0.8, 0.9], [20, 0]);

  return (
    <div style={{ background: "#ECECEC", minHeight: "100vh", fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <main ref={containerRef} className="relative w-full h-[400vh]">
        
        {/* Sticky Canvas Container */}
        <div className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center">
          
          {/* Loading State */}
          {images.length < sequenceUrls.length && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#ECECEC]">
              <div className="w-10 h-10 border-2 border-[#ECECEC] border-t-black/80 rounded-full animate-spin mb-4" />
              <p className="text-black/60 text-sm tracking-widest uppercase font-medium">
                Loading WpDev Sequence... {Math.round(progress * 100)}%
              </p>
            </div>
          )}

          <canvas 
            ref={canvasRef} 
            className="w-full h-full block"
            style={{ 
              objectFit: "contain",
            }}
          />

          {/* Text Overlays Layer */}
          <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-center px-8 md:px-16">
            
            {/* 0% Beat: Centered */}
            <motion.div 
              style={{ opacity: beat0Opacity, y: beat0Y }}
              className="absolute inset-x-0 top-[15%] md:top-[20%] text-center"
            >
              <h1 className="text-4xl md:text-6xl font-normal tracking-tight text-black/90 mb-2">
                WpDev Keyboard.
              </h1>
              <p className="text-lg md:text-xl text-black/60 tracking-tight">
                Engineered clarity.
              </p>
            </motion.div>

            {/* 25% Beat: Left Aligned */}
            <motion.div 
              style={{ opacity: beat25Opacity, y: beat25Y }}
              className="absolute left-8 md:left-24 top-[35%] max-w-sm text-left"
            >
              <h2 className="text-3xl md:text-5xl font-normal tracking-tight text-black/90 mb-2">
                Built for Precision.
              </h2>
              <p className="text-lg text-black/60 tracking-tight">
                Every detail, measured.
              </p>
            </motion.div>

            {/* 60% Beat: Right Aligned */}
            <motion.div 
              style={{ opacity: beat60Opacity, y: beat60Y }}
              className="absolute right-8 md:right-24 top-[50%] max-w-sm text-right"
            >
              <h2 className="text-3xl md:text-5xl font-normal tracking-tight text-black/90 mb-2">
                Layered Engineering.
              </h2>
              <p className="text-lg text-black/60 tracking-tight">
                See what's inside.
              </p>
            </motion.div>

            {/* 90% Beat: Centered Bottom CTA */}
            <motion.div 
              style={{ opacity: beat90Opacity, y: beat90Y }}
              className="absolute inset-x-0 bottom-[15%] md:bottom-[20%] text-center"
            >
              <h2 className="text-3xl md:text-5xl font-normal tracking-tight text-black/90 mb-2">
                Assembled. Ready.
              </h2>
              <p className="text-lg text-black/60 tracking-tight mb-8">
                Scroll back to replay.
              </p>
              <button className="pointer-events-auto px-6 py-3 bg-black text-white text-sm font-medium rounded-full hover:bg-black/80 transition-colors">
                Pre-order Now
              </button>
            </motion.div>

          </div>
        </div>
      </main>
    </div>
  );
}
