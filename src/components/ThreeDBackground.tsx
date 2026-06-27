import React, { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

// @ts-ignore
import elearningBgImg from "../assets/images/elearning_3d_bg_1782477596600.jpg";

export default function ThreeDBackground() {
  const [isMobile, setIsMobile] = useState(false);

  // Motion values for smooth 3D tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics for a premium responsive feel
  const springConfig = { damping: 30, stiffness: 100, mass: 1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax transformations for multiple depth layers
  // Layer 1 (Deep space stars/ambient glows) - very subtle
  const bgTranslateX = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const bgTranslateY = useTransform(smoothY, [-0.5, 0.5], [-15, 15]);
  
  // Layer 2 (Main E-Learning brain/concept graphics) - moderate 3D tilt
  const mainRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const mainRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const mainTranslateX = useTransform(smoothX, [-0.5, 0.5], [-25, 25]);
  const mainTranslateY = useTransform(smoothY, [-0.5, 0.5], [-25, 25]);

  // Layer 3 (Floating hex frames & neon particles) - active parallax
  const frontTranslateX = useTransform(smoothX, [-0.5, 0.5], [-45, 45]);
  const frontTranslateY = useTransform(smoothY, [-0.5, 0.5], [-45, 45]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      // Normalize values between -0.5 and 0.5
      const x = (e.clientX / window.innerWidth) - 0.5;
      const y = (e.clientY / window.innerHeight) - 0.5;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
      {/* Background Dimmer Overlay */}
      <div className="absolute inset-0 bg-[#030512]/60 z-10 mix-blend-multiply pointer-events-none" />

      {/* Cybernetic Dot Matrix Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.12] z-20 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #22d3ee 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Dynamic 3D Parallax Stage */}
      <div className="absolute inset-0 w-full h-full flex items-center justify-center scale-105">
        {/* Deep Space Ambient Glow Base */}
        <motion.div
          style={{
            x: isMobile ? 0 : bgTranslateX,
            y: isMobile ? 0 : bgTranslateY,
          }}
          className="absolute inset-0 w-full h-full bg-[#030512] flex items-center justify-center opacity-90"
        >
          {/* Shifting radial color fields to blend with the core image */}
          <div className="absolute top-1/4 left-1/4 w-[50vw] h-[50vw] rounded-full bg-cyan-500/10 blur-[150px] animate-pulse" style={{ animationDuration: "10s" }} />
          <div className="absolute bottom-1/4 right-1/4 w-[60vw] h-[60vw] rounded-full bg-indigo-600/10 blur-[180px] animate-pulse" style={{ animationDuration: "14s", animationDelay: "2s" }} />
        </motion.div>

        {/* The Central 3D Interactive E-Learning Graphic Canvas */}
        <motion.div
          style={{
            perspective: 1200,
            x: isMobile ? 0 : mainTranslateX,
            y: isMobile ? 0 : mainTranslateY,
            rotateX: isMobile ? 0 : mainRotateX,
            rotateY: isMobile ? 0 : mainRotateY,
          }}
          transition={{ type: "spring", stiffness: 80, damping: 25 }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {/* Real Generated High-Tech Image with Glow Drop-Shadows */}
          <img 
            src={elearningBgImg} 
            alt="3D Interactive E-Learning Universe" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80 md:opacity-75 md:scale-105 mix-blend-screen shadow-[0_0_80px_rgba(6,182,212,0.15)]"
          />

          {/* Glowing Center Ring Aura */}
          <div className="absolute w-[35vw] h-[35vw] rounded-full border border-cyan-500/10 bg-cyan-500/[0.01] blur-md animate-ping" style={{ animationDuration: "8s" }} />
        </motion.div>

        {/* Foreground Active Parallax Particles & Hex Grid Lines */}
        <motion.div
          style={{
            x: isMobile ? 0 : frontTranslateX,
            y: isMobile ? 0 : frontTranslateY,
          }}
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
        >
          {/* Subtle floating high-tech hexagons overlay */}
          <svg className="absolute top-10 left-12 w-28 h-28 text-yellow-500/15 animate-bounce" style={{ animationDuration: "6s" }} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
            <polygon points="50,5 90,25 90,75 50,95 10,75 10,25" />
          </svg>
          
          <svg className="absolute bottom-24 right-16 w-36 h-36 text-cyan-400/20 animate-pulse" style={{ animationDuration: "5s" }} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.8">
            <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" />
            <polygon points="50,15 85,30 85,70 50,85 15,70 15,30" strokeWidth="0.5" strokeDasharray="3,3" />
          </svg>

          {/* Floating particle elements */}
          <div className="absolute top-[15%] right-[25%] w-2 h-2 rounded-full bg-cyan-400/40 blur-[1px] animate-ping" style={{ animationDuration: "3s" }} />
          <div className="absolute bottom-[30%] left-[20%] w-2.5 h-2.5 rounded-full bg-yellow-400/30 blur-[1.5px] animate-pulse" style={{ animationDuration: "4s" }} />
          <div className="absolute top-[45%] left-[15%] w-1.5 h-1.5 rounded-full bg-indigo-400/40 blur-[1px] animate-pulse" style={{ animationDuration: "5s" }} />
        </motion.div>
      </div>

      {/* Modern Vignette to focus attention in the middle */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#030512] via-transparent to-[#030512] z-20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#030512] via-transparent to-[#030512] z-20 pointer-events-none" />
    </div>
  );
}
