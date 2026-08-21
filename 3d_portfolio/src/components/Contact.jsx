import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import emailjs from "@emailjs/browser";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FiSend, FiUser, FiMail, FiMessageSquare, FiActivity, FiShield } from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

const Contact = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const formRef = useRef();
  
  const [loaded, setLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const frameCount = 160;
  const imagesRef = useRef([]);
  const seqRef = useRef({ frame: 0 });

  const currentFrame = (index) => `/image3/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;

  // 1. Preload Sequence
  useEffect(() => {
    let loadedCount = 0;
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = () => {
            loadedCount++;
            setLoadingProgress(Math.floor((loadedCount / frameCount) * 100));
            if (loadedCount === frameCount) setLoaded(true);
        };
        img.onerror = () => {
            loadedCount++;
            if (loadedCount === frameCount) setLoaded(true);
        };
        imagesRef.current.push(img);
    }
  }, []);

  // 2. GSAP Scroll and Render Logic (Hero Sync)
  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Responsive Canvas Size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      render();
    };

    const render = () => {
      if (!canvas || !imagesRef.current.length) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let frameIdx = Math.round(seqRef.current.frame);
      if (frameIdx >= frameCount) frameIdx = frameCount - 1;

      const img = imagesRef.current[frameIdx];
      if (img && img.complete && img.naturalWidth !== 0) {
        const scale = Math.max(
          canvas.width / img.width,
          canvas.height / img.height
        );
        const x = (canvas.width - img.width * scale) / 2;
        const y = (canvas.height - img.height * scale) / 2;
        
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      }
      setCurrentFrameIdx(frameIdx);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Scroll Animation - Sync with Hero logic
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=4000",
        scrub: 1.2, // Smoother scrub
        pin: true,
        anticipatePin: 1
      }
    });

    tl.to(seqRef.current, {
      frame: frameCount - 1,
      snap: "frame",
      ease: "none",
      onUpdate: render
    });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      ScrollTrigger.getAll().filter(t => t.trigger === containerRef.current).forEach(t => t.kill());
    };
  }, [loaded]);

  const sendEmail = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(formRef.current);
    const name = formData.get("from_name") || formData.get("name") || "";
    const email = formData.get("from_email") || formData.get("email") || "";
    const message = formData.get("message") || "";

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    // Check if EmailJS keys are configured in .env
    const isConfigured =
      serviceId &&
      templateId &&
      publicKey &&
      serviceId !== "YOUR_SERVICE_ID" &&
      templateId !== "YOUR_TEMPLATE_ID" &&
      publicKey !== "YOUR_PUBLIC_KEY";

    if (!isConfigured) {
      toast.info("Opening mail client... (Add EmailJS keys to .env for direct background sending)");
      const mailtoUrl = `mailto:pranshupatel3222@gmail.com?subject=${encodeURIComponent(
        `Portfolio Contact from ${name}`
      )}&body=${encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      )}`;
      window.open(mailtoUrl, "_blank");
      toast.success("TRANSMISSION_COMPLETE 🚀");
      formRef.current.reset();
      return;
    }

    setIsSubmitting(true);

    try {
      // Send parameters matching standard EmailJS template fields
      await emailjs.send(
        serviceId,
        templateId,
        {
          name: name,
          from_name: name,
          email: email,
          from_email: email,
          reply_to: email,
          message: message,
          to_name: "Pranshu Patel",
        },
        publicKey
      );

      toast.success("TRANSMISSION_SUCCESS! Email dispatched directly 🚀");
      formRef.current.reset();
    } catch (error) {
      console.error("EmailJS Transmission Error:", error);
      toast.error(
        "TRANSMISSION_FAILED: " +
          (error?.text || error?.message || "Check EmailJS credentials in .env")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={containerRef}
      id="contact"
      className="relative w-full min-h-screen bg-[#020202] overflow-hidden flex flex-col items-center justify-center font-mono select-none pt-24 pb-8 md:pt-28 md:pb-12 scroll-mt-20"
    >
      {/* 1. Loading Module (Ultra-high Z) */}
      <AnimatePresence>
        {!loaded && (
          <motion.div 
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center z-[100] bg-[#020202]"
          >
            <div className="text-cyan-400 font-mono text-[10px] uppercase tracking-[0.5em] mb-4 animate-pulse">
              SYNCING_COMM_STREAM {loadingProgress}%
            </div>
            <div className="w-64 h-[2px] bg-cyan-950/30 overflow-hidden">
               <motion.div 
                 className="h-full bg-cyan-500" 
                 style={{ width: `${loadingProgress}%` }}
               />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Cinematic Canvas Layer (Z-0) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* 3. Aesthetic Overlays (Z-10) */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-radial-vignette opacity-40" />
      <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.3)_100%)]" />

      {/* 4. Peripheral HUD Elements (Z-20) */}
      <AnimatePresence>
        {loaded && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 pointer-events-none p-6 md:p-10"
          >
            {/* Top HUD elements positioned below fixed navbar */}
            <div className="absolute top-20 left-10 md:top-24 md:left-12 flex items-center space-x-3">
               <FiActivity className="text-cyan-400 text-xs animate-pulse" />
               <span className="text-cyan-400/70 text-[9px] tracking-[0.4em] uppercase font-bold">Signal_Stable</span>
            </div>

            {/* Brackets */}
            <div className="absolute top-20 left-6 w-16 h-16 md:w-24 md:h-24 border-t border-l border-cyan-500/20" />
            <div className="absolute top-20 right-6 w-16 h-16 md:w-24 md:h-24 border-t border-r border-cyan-500/20" />
            <div className="absolute bottom-6 left-6 w-16 h-16 md:w-24 md:h-24 border-b border-l border-cyan-500/20" />
            <div className="absolute bottom-6 right-6 w-16 h-16 md:w-24 md:h-24 border-b border-r border-cyan-500/20" />
            
            <div className="absolute bottom-8 right-10 text-right hidden lg:block">
               <span className="text-white/10 text-[9px] tracking-[0.6em] uppercase block mb-1">Archive_003</span>
               <span className="text-cyan-500/30 text-[9px] tracking-[0.4em] uppercase">&gt; System_Ready</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Central Contact UI (Z-50) */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-50 w-full max-w-3xl md:max-w-4xl px-4 md:px-6 pointer-events-auto"
          >
            <div className="text-center mb-4 md:mb-6">
              <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none">
                COMM<span className="text-cyan-500 block sm:inline">.LINK</span>
              </h2>
              <div className="flex items-center justify-center space-x-2 text-cyan-400 font-mono text-xs md:text-sm tracking-[0.3em] uppercase font-bold mt-1.5">
                <FiShield />
                <span>Direct Contact: pranshupatel3222@gmail.com</span>
              </div>
            </div>

            <form
              ref={formRef}
              onSubmit={sendEmail}
              className="bg-white/[0.03] backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-none shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-5 md:space-y-6 group"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 block ml-1">IDENT_SIGNATURE</label>
                  <input
                    name="from_name"
                    type="text"
                    placeholder="ENTER_NAME"
                    required
                    className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white text-sm font-mono outline-none focus:border-cyan-500 transition-all placeholder:text-cyan-950/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 block ml-1">COMM_PATH_ADDR</label>
                  <input
                    name="from_email"
                    type="email"
                    placeholder="ENTER_EMAIL"
                    required
                    className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white text-sm font-mono outline-none focus:border-cyan-500 transition-all placeholder:text-cyan-950/40"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 block ml-1">DATA_PAYLOAD</label>
                <textarea
                  name="message"
                  placeholder="INPUT_TRANSMISSION..."
                  required
                  className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white text-sm font-mono outline-none focus:border-cyan-500 transition-all min-h-[90px] md:min-h-[110px] resize-none placeholder:text-cyan-950/40"
                />
              </div>

              <div className="flex justify-center md:justify-end">
                <motion.button
                  whileHover={!isSubmitting ? { scale: 1.03, boxShadow: "0 0 40px rgba(6, 182, 212, 0.3)" } : {}}
                  whileTap={!isSubmitting ? { scale: 0.97 } : {}}
                  type="submit"
                  disabled={isSubmitting}
                  className={`group flex items-center space-x-4 bg-cyan-600 text-black font-black text-xs uppercase tracking-[0.5em] px-12 md:px-16 py-4 shadow-xl transition-all ${
                    isSubmitting ? "opacity-50 cursor-not-allowed" : "hover:bg-cyan-500"
                  }`}
                >
                  <span>{isSubmitting ? "TRANSMITTING..." : "TRANSMIT"}</span>
                  <FiSend className={`text-base transition-transform ${isSubmitting ? "animate-pulse" : "group-hover:translate-x-1"}`} />
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer
        position="bottom-right"
        toastClassName="bg-black border border-cyan-500/30 text-white font-mono text-[9px] rounded-none backdrop-blur-xl"
        progressClassName="bg-cyan-600"
      />
    </div>
  );
};

export default Contact;
