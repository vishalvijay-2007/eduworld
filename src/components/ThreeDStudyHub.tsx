import React, { useState, useEffect, useRef } from "react";
import { 
  Music, Volume2, Coffee, Flame, Telescope, Workflow, Zap, Compass,
  Hourglass, Orbit, CheckCircle2, Play, Pause, Sparkles, RotateCcw,
  Library, ChevronRight, HelpCircle, BookOpen, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// --- WEB AUDIO SYNTHESIZER ENGINE ---
// Generates persistent high-fidelity spatial ambient relaxing lounge audio streams directly in-browser
class LoungeSynth {
  private ctx: AudioContext | null = null;
  private rainNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private fireplaceNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private synthPadGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private analizer: AnalyserNode | null = null;

  private isRainActive = false;
  private isFireActive = false;
  private isDroneActive = false;
  private isPadActive = false;

  private activePadOscs: OscillatorNode[] = [];
  private activePadGains: GainNode[] = [];

  constructor() {}

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

    this.analizer = this.ctx.createAnalyser();
    this.analizer.fftSize = 128;

    this.masterGain.connect(this.analizer);
    this.analizer.connect(this.ctx.destination);
  }

  getAnalyser() {
    return this.analizer;
  }

  setMasterVolume(val: number) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setValueAtTime(val, this.ctx.currentTime);
  }

  // Generate real rain sound using white noise filtering
  toggleRain(active: boolean) {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    this.isRainActive = active;

    if (active) {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = "bandpass";
      rainFilter.frequency.setValueAtTime(800, ctx.currentTime);
      rainFilter.Q.setValueAtTime(0.5, ctx.currentTime);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.12, ctx.currentTime);

      whiteNoise.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(this.masterGain!);

      whiteNoise.start();

      (this as any).rainSource = whiteNoise;
      (this as any).rainGainNode = rainGain;
    } else {
      try {
        if ((this as any).rainSource) {
          (this as any).rainSource.stop();
        }
      } catch (e) {}
    }
  }

  // Generate cracking fire sound with white noise and random sharp ticks
  toggleFireplace(active: boolean) {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    this.isFireActive = active;

    if (active) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.05; 
      }

      const rumbleSource = ctx.createBufferSource();
      rumbleSource.buffer = noiseBuffer;
      rumbleSource.loop = true;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = "lowpass";
      rumbleFilter.frequency.setValueAtTime(100, ctx.currentTime);

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.6, ctx.currentTime);

      rumbleSource.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(this.masterGain!);
      rumbleSource.start();

      // Implement snapping logs using a ticking sound impulse loop
      const tickInterval = setInterval(() => {
        if (!this.isFireActive) {
          clearInterval(tickInterval);
          return;
        }
        if (Math.random() > 0.45) {
          const osc = ctx.createOscillator();
          const pGain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(150 + Math.random() * 800, ctx.currentTime);

          pGain.gain.setValueAtTime(0.08, ctx.currentTime);
          pGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

          osc.connect(pGain);
          pGain.connect(this.masterGain!);
          osc.start();
          osc.stop(ctx.currentTime + 0.05);
        }
      }, 180);

      (this as any).rumbleSource = rumbleSource;
    } else {
      try {
        if ((this as any).rumbleSource) {
          (this as any).rumbleSource.stop();
        }
      } catch (e) {}
    }
  }

  // Sub-bass drone frequency loop
  toggleCosmicDrone(active: boolean) {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    this.isDroneActive = active;

    if (active) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(65.41, ctx.currentTime); // C2

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(65.7, ctx.currentTime); // C2 slightly detuned

      gainNode.gain.setValueAtTime(0.18, ctx.currentTime);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(130, ctx.currentTime);

      osc1.connect(lowpass);
      osc2.connect(lowpass);
      lowpass.connect(gainNode);
      gainNode.connect(this.masterGain!);

      osc1.start();
      osc2.start();

      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;
      (this as any).droneGain = gainNode;
    } else {
      try {
        if (this.droneOsc1) this.droneOsc1.stop();
        if (this.droneOsc2) this.droneOsc2.stop();
      } catch (e) {}
    }
  }

  // Play custom synthesized futuristic lofi melody notes directly
  playLofiNote() {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    const chords = [130.81, 164.81, 196.00, 246.94, 293.66, 329.63, 392.00]; // Beautiful Cmaj7 / Cmaj9 chord notes
    const freq = chords[Math.floor(Math.random() * chords.length)];

    const osc = ctx.createOscillator();
    const oscG = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    oscG.gain.setValueAtTime(0.001, ctx.currentTime);
    oscG.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.15);
    oscG.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

    osc.connect(filter);
    filter.connect(oscG);
    oscG.connect(this.masterGain!);

    osc.start();
    osc.stop(ctx.currentTime + 2.6);
  }

  stopAll() {
    this.toggleRain(false);
    this.toggleFireplace(false);
    this.toggleCosmicDrone(false);
    this.isRainActive = false;
    this.isFireActive = false;
    this.isDroneActive = false;
  }
}

const synthInstance = new LoungeSynth();

export default function ThreeDStudyHub() {
  const [activeSpot, setActiveSpot] = useState<"chair" | "telescope" | "pomodoro" | "journal">("chair");
  
  // Audio state parameters
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [rainOn, setRainOn] = useState<boolean>(false);
  const [fireOn, setFireOn] = useState<boolean>(false);
  const [droneOn, setDroneOn] = useState<boolean>(false);
  const [masterVol, setMasterVol] = useState<number>(0.35);

  // Soundwave visualizer canvas hook
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // 3D Matrix Background constellation particles
  const backgroundCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Pomodoro timer states
  const [pomoMinutes, setPomoMinutes] = useState<number>(25);
  const [pomoSeconds, setPomoSeconds] = useState<number>(0);
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);
  const pomoTimerRef = useRef<any>(null);

  // AI Constellation Oracle states
  const [oracleQuery, setOracleQuery] = useState<string>("");
  const [isOracleSearching, setIsOracleSearching] = useState<boolean>(false);
  const [oracleResult, setOracleResult] = useState<any | null>(null);
  const [selectedTopicDetail, setSelectedTopicDetail] = useState<string | null>(null);

  // Cosmic Quest achievements states
  const [quests, setQuests] = useState([
    { id: 1, title: "Tune in Tokyo Rain ambient soundtrack", done: false, xp: 50 },
    { id: 2, title: "Initialize Cosmic Space Synth engine", done: false, xp: 60 },
    { id: 3, title: "Start a 3D Orbital Pomodoro focus session", done: false, xp: 75 },
    { id: 4, title: "Explore a topic with the AI Learning Constellation Oracle", done: false, xp: 120 },
  ]);
  const [scholarXP, setScholarXP] = useState<number>(120);

  // Lofi ambient background score trigger
  useEffect(() => {
    let playNoteTimer: any;
    if (isSynthesizing && droneOn) {
      playNoteTimer = setInterval(() => {
        if (Math.random() > 0.3) {
          synthInstance.playLofiNote();
        }
      }, 3500);
    }
    return () => clearInterval(playNoteTimer);
  }, [isSynthesizing, droneOn]);

  // Audio stream visualizer animation loop
  useEffect(() => {
    if (!visualizerCanvasRef.current) return;
    const canvas = visualizerCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      const analyser = synthInstance.getAnalyser();
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (analyser && isSynthesizing) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        // Render responsive glowing visualizer waves
        const barWidth = (canvas.width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        ctx.beginPath();
        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * canvas.height * 0.9;
          
          const grad = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
          grad.addColorStop(0, "rgba(234, 179, 8, 0.15)");
          grad.addColorStop(0.5, "rgba(245, 158, 11, 0.7)");
          grad.addColorStop(1, "rgba(251, 191, 36, 0.95)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
          x += barWidth;
        }
      } else {
        // Flat idle visualizer wave line
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        for (let i = 0; i < canvas.width; i++) {
          const y = (canvas.height / 2) + Math.sin(i * 0.05 + Date.now() * 0.003) * 2;
          ctx.lineTo(i, y);
        }
        ctx.strokeStyle = "rgba(234, 179, 8, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    render();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isSynthesizing]);

  // Render high-performance 3D Matrix Constellation starfield background
  useEffect(() => {
    if (!backgroundCanvasRef.current) return;
    const canvas = backgroundCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const particles: any[] = [];
    const particleCount = 45;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * width, // 3D depth layer
        size: 0.5 + Math.random() * 2,
        color: i % 3 === 0 ? "rgba(234, 179, 8, 0.7)" : i % 3 === 1 ? "rgba(245, 158, 11, 0.6)" : "rgba(251, 191, 36, 0.55)",
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.4,
      });
    }

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left - width / 2;
      mouseY = e.clientY - rect.top - height / 2;
    };

    canvas.addEventListener("mousemove", handleMouseMove);

    let animationFrameId: number;

    const draw = () => {
      animationFrameId = requestAnimationFrame(draw);
      ctx.fillStyle = "rgba(6, 5, 2, 0.25)"; // Soft feedback trails for space glow
      ctx.fillRect(0, 0, width, height);

      // Render star clusters with stereoscopic mouse depth skewing
      particles.forEach((p) => {
        p.x += p.speedX + (mouseX * 0.005);
        p.y += p.speedY + (mouseY * 0.005);

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Perspective formulas
        const focalLength = 300;
        const scale = focalLength / (focalLength + p.z);
        const drawX = (p.x - width / 2) * scale + width / 2;
        const drawY = (p.y - height / 2) * scale + height / 2;
        const drawR = p.size * scale * 2.2;

        ctx.beginPath();
        ctx.arc(drawX, drawY, drawR, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Render connected lines (3D neural mesh architecture)
      ctx.strokeStyle = "rgba(99, 102, 241, 0.045)";
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    draw();

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 450;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Spatial sound loop controllers
  const toggleSound = (type: "rain" | "fire" | "drone") => {
    if (!isSynthesizing) {
      synthInstance.init();
      setIsSynthesizing(true);
      completeQuest(2);
    }

    if (type === "rain") {
      const next = !rainOn;
      setRainOn(next);
      synthInstance.toggleRain(next);
      if (next) completeQuest(1);
    } else if (type === "fire") {
      const next = !fireOn;
      setFireOn(next);
      synthInstance.toggleFireplace(next);
    } else if (type === "drone") {
      const next = !droneOn;
      setDroneOn(next);
      synthInstance.toggleCosmicDrone(next);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMasterVol(val);
    synthInstance.setMasterVolume(val);
  };

  // Gamified Study Quests completor
  const completeQuest = (id: number) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === id && !q.done) {
          setScholarXP((xp) => xp + q.xp);
          return { ...q, done: true };
        }
        return q;
      })
    );
  };

  // 3D Orbital Pomodoro timer ticker
  useEffect(() => {
    if (pomoRunning) {
      pomoTimerRef.current = setInterval(() => {
        if (pomoSeconds === 0) {
          if (pomoMinutes === 0) {
            // Timer complete!
            setPomoRunning(false);
            clearInterval(pomoTimerRef.current);
            alert("⏰ Study Focus block completed! Reward granted: Academic Scholar Kudos.");
            setScholarXP((prev) => prev + 100);
            return;
          }
          setPomoMinutes((m) => m - 1);
          setPomoSeconds(59);
        } else {
          setPomoSeconds((s) => s - 1);
        }
      }, 1000);
    } else {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    }
    return () => {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    };
  }, [pomoRunning, pomoMinutes, pomoSeconds]);

  const togglePomo = () => {
    const next = !pomoRunning;
    setPomoRunning(next);
    if (next) {
      completeQuest(3);
    }
  };

  const resetPomo = () => {
    setPomoRunning(false);
    setPomoMinutes(25);
    setPomoSeconds(0);
  };

  // AI Constellation Topic Oracle Generator
  const runOracleSearch = async () => {
    if (!oracleQuery.trim()) return;
    setIsOracleSearching(true);
    setOracleResult(null);
    setSelectedTopicDetail(null);
    completeQuest(4);

    try {
      // Direct integration with server-side AI or comprehensive structured prompt
      const res = await fetch("/api/courses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: oracleQuery })
      });
      const data = await res.json();
      
      if (data.course) {
        // Extract curriculum headers and sub-elements as constellation nodes!
        const generatedNodes = data.course.lessons.map((l: any, i: number) => ({
          id: i + 1,
          title: l.title,
          summary: l.description || l.summary || "Full comprehensive concept coverage on advanced code structure, definitions, and operational syntax modules.",
          duration: l.duration || "1h 45m"
        }));

        setOracleResult({
          subject: data.course.title,
          category: data.course.category,
          nodes: generatedNodes
        });
      } else {
        // Fallback robust custom-generated nodes
        setOracleResult({
          subject: oracleQuery.toUpperCase(),
          category: "System Science",
          nodes: [
            { id: 1, title: `${oracleQuery} Primal Theory`, summary: `Fundamental baseline and conceptual origins of ${oracleQuery} operations.` },
            { id: 2, title: `Architectural Pillars`, summary: `Detailed structural layout parameters, dependencies, and schematic variables.` },
            { id: 3, title: `Enterprise Operations`, summary: `Real world deployment, continuous workflows, error handling limits, and safety measures.` },
            { id: 4, title: `Advanced Optimization`, summary: `High performance algorithms, profiling tools, data compression, and scale indices.` }
          ]
        });
      }
    } catch (e) {
      // Fallback nodes array
      setOracleResult({
        subject: oracleQuery.toUpperCase(),
        category: "Learning Domain",
        nodes: [
          { id: 1, title: `${oracleQuery} Architecture`, summary: "Pioneer concept outlines, historical context and foundational properties." },
          { id: 2, title: `${oracleQuery} Core Operations`, summary: "Standard implementations, runtime environments and functional methods." },
          { id: 3, title: `${oracleQuery} Advanced Tuning`, summary: "Performance metrics, testing suites and edgecase protection models." }
        ]
      });
    } finally {
      setIsOracleSearching(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Visual Hub Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider font-mono inline-flex items-center gap-1.5 mb-2">
            <Sparkles size={12} className="text-indigo-400 animate-pulse" />
            VIRTUAL REALITY SPATIAL CLASSROOM
          </span>
          <h2 className="text-3xl font-black font-display text-white tracking-tight leading-tight">
            Eduworld 3D Study Hub
          </h2>
          <p className="text-xs text-slate-400">
            A fully immersive, responsive environment equipped with spatial sound generators, custom focus orbits, and 3D constellation topic mapping.
          </p>
        </div>

        {/* Gamified Academic Rank Tracker */}
        <div className="bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/15 p-4 rounded-2xl flex items-center gap-4 shadow-xl shrink-0">
          <div className="w-12 h-12 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg relative">
            <Zap size={22} className="text-yellow-300 animate-pulse" />
            <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-[10px] px-1.5 py-0.5 rounded-full font-black text-slate-950 animate-bounce">LVL 4</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-450 uppercase font-mono font-bold block tracking-wider">ASTRONAUT SCHOLAR XP</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-white">{scholarXP}</span>
              <span className="text-xs text-slate-500">/ 500 XP</span>
            </div>
            {/* XP progress bars */}
            <div className="w-32 h-1.5 bg-slate-950 rounded-full overflow-hidden mt-1 mt-1 border border-slate-800/50">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 rounded-full transition-all duration-300"
                style={{ width: `${(scholarXP / 500) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* THREE-DIMENSIONAL ISOMETRIC CLASSROOM LAYOUT */}
      <section className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl min-h-[460px] flex flex-col justify-between">
        
        {/* Render the background interactive 3D particle canvas */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <canvas ref={backgroundCanvasRef} />
        </div>

        <div className="absolute inset-0 bg-radial-gradient(ellipse_at_center,rgba(59,130,246,0.03),transparent) pointer-events-none" />

        {/* Layout overlay instructions */}
        <div className="z-10 bg-slate-900/60 backdrop-blur-md border border-slate-800/80 px-4 py-2.5 rounded-xl w-fit max-w-sm">
          <p className="text-[11px] text-slate-300 font-medium flex items-center gap-1.5">
            <Compass size={12} className="text-indigo-400 animate-spin" style={{ animationDuration: "12s" }} />
            <span>Select any spatial study point in the 3D room to boot custom equipment:</span>
          </p>
        </div>

        {/* IMAGINATIVE ISOMETRIC/PERSPECTIVE 3D ROOM AREA MAP */}
        <div className="flex-1 w-full flex items-center justify-center py-10 z-10 select-none">
          
          <div className="relative w-full max-w-md aspect-video max-h-[220px]">
            
            {/* The Isometric floating grid tile floor */}
            <div 
              className="absolute inset-0 bg-slate-900/10 border-2 border-indigo-500/20 rounded-ful outline-dashed outline-1 outline-indigo-500/25 flex items-center justify-center"
              style={{
                transform: "perspective(800px) rotateX(55deg) rotateZ(-30deg) scale(1.1)",
                transformStyle: "preserve-3d",
                boxShadow: "0 35px 65px -15px rgba(0,0,0,0.6)"
              }}
            >
              
              {/* Tile grid lines styling */}
              <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 gap-0.5 p-0.5 opacity-25">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div key={i} className="border border-indigo-500/30 rounded-xs"></div>
                ))}
              </div>

              {/* SPATIAL ELEMENT 1: COZY STUDY CHAIR (The Central Lofi Audio Equipment) */}
              <button 
                onClick={() => setActiveSpot("chair")}
                className={`absolute left-1/3 top-1/4 -translate-y-1/2 -translate-x-1/2 w-14 h-14 cursor-pointer outline-none group`}
                style={{ transform: "translateZ(30px)" }}
              >
                {/* Glowing neon halo ring below object */}
                <div className={`absolute inset-0 rounded-full blur-[8px] opacity-75 group-hover:scale-125 transition-all duration-300 ${
                  activeSpot === "chair" ? "bg-violet-500/40" : "bg-teal-500/15"
                }`}></div>
                
                {/* Isometric geometric representation of an organic armchair */}
                <div className={`w-10 h-10 mx-auto rounded-xl border flex flex-col justify-center items-center transition-all duration-300 group-hover:-translate-y-1 ${
                  activeSpot === "chair" 
                    ? "bg-violet-650 border-violet-400 text-white shadow-xl shadow-violet-600/30" 
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}>
                  <Music size={16} className={isSynthesizing ? "animate-bounce" : ""} />
                  <span className="text-[7px] uppercase font-mono mt-0.5 font-bold tracking-tight">Sounds</span>
                </div>
              </button>

              {/* SPATIAL ELEMENT 2: CHOREOGRAPHED ORBITAL TELESCOPE (The AI Exploration Oracle) */}
              <button 
                onClick={() => setActiveSpot("telescope")}
                className={`absolute right-1/4 top-1/5 -translate-y-1/2 w-14 h-14 cursor-pointer outline-none group`}
                style={{ transform: "translateZ(35px)" }}
              >
                <div className={`absolute inset-0 rounded-full blur-[8px] opacity-75 group-hover:scale-125 transition-all duration-300 ${
                  activeSpot === "telescope" ? "bg-sky-500/40" : "bg-teal-500/15"
                }`}></div>

                <div className={`w-10 h-10 mx-auto rounded-xl border flex flex-col justify-center items-center transition-all duration-300 group-hover:-translate-y-1 ${
                  activeSpot === "telescope" 
                    ? "bg-sky-600 border-sky-400 text-white shadow-xl shadow-sky-600/30" 
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}>
                  <Telescope size={16} className={isOracleSearching ? "animate-pulse" : ""} />
                  <span className="text-[7px] uppercase font-mono mt-0.5 font-bold tracking-tight">Oracle</span>
                </div>
              </button>

              {/* SPATIAL ELEMENT 3: THE HIGH-TECH DESK SPHERE (The 3D Orbital Pomodoro) */}
              <button 
                onClick={() => setActiveSpot("pomodoro")}
                className={`absolute left-1/4 bottom-1/4 -translate-x-1/2 w-14 h-14 cursor-pointer outline-none group`}
                style={{ transform: "translateZ(25px)" }}
              >
                <div className={`absolute inset-0 rounded-full blur-[8px] opacity-75 group-hover:scale-125 transition-all duration-300 ${
                  activeSpot === "pomodoro" ? "bg-emerald-500/40" : "bg-teal-500/15"
                }`}></div>

                <div className={`w-10 h-10 mx-auto rounded-xl border flex flex-col justify-center items-center transition-all duration-300 group-hover:-translate-y-1 ${
                  activeSpot === "pomodoro" 
                    ? "bg-emerald-600 border-emerald-400 text-white shadow-xl shadow-emerald-600/30" 
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}>
                  <Hourglass size={16} className={pomoRunning ? "rotate-180 transition-transform duration-700" : ""} />
                  <span className="text-[7px] uppercase font-mono mt-0.5 font-bold tracking-tight">Clock</span>
                </div>
              </button>

              {/* SPATIAL ELEMENT 4: STUDENT QUEST COGNITIVE LEDGER */}
              <button 
                onClick={() => setActiveSpot("journal")}
                className={`absolute right-1/3 bottom-1.5/4 w-14 h-14 cursor-pointer outline-none group`}
                style={{ transform: "translateZ(28px)" }}
              >
                <div className={`absolute inset-0 rounded-full blur-[8px] opacity-75 group-hover:scale-125 transition-all duration-300 ${
                  activeSpot === "journal" ? "bg-amber-500/40" : "bg-teal-500/15"
                }`}></div>

                <div className={`w-10 h-10 mx-auto rounded-xl border flex flex-col justify-center items-center transition-all duration-300 group-hover:-translate-y-1 ${
                  activeSpot === "journal" 
                    ? "bg-amber-600 border-amber-400 text-slate-950 shadow-xl shadow-amber-600/30 font-black" 
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}>
                  <Zap size={16} />
                  <span className="text-[7px] uppercase font-mono mt-0.5 font-bold tracking-tight">Quest</span>
                </div>
              </button>

            </div>
          </div>
        </div>

        {/* BOTTOM REAL-TIME SYNTH SOUNDBAR */}
        <div className="z-10 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className={`p-2.5 rounded-xl ${isSynthesizing ? "bg-violet-500/10 text-violet-400 border border-violet-500/20" : "bg-slate-950 text-slate-500"} shrink-0`}>
              <Volume2 size={18} className={isSynthesizing ? "animate-pulse" : ""} />
            </div>
            
            <div className="flex-1 md:flex-initial">
              <span className="text-[9px] text-slate-450 uppercase font-mono font-bold tracking-wider block">Live Spatial Oscilloscope</span>
              <canvas ref={visualizerCanvasRef} className="w-32 h-6 rounded bg-slate-950 border border-slate-800" />
            </div>
          </div>

          {/* Core synthetic sliders */}
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono text-slate-400 font-semibold">Master Volume:</span>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={masterVol}
                onChange={handleVolumeChange}
                className="w-20 md:w-24 accent-violet-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer" 
              />
            </div>
            
            <div className="flex items-center gap-1">
              <button 
                onClick={() => toggleSound("rain")} 
                className={`px-3 py-1.5 rounded-xl font-mono text-[9px] font-bold border transition-all cursor-pointer ${
                  rainOn ? "bg-violet-950/70 border-violet-500 text-violet-300" : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-350"
                }`}
              >
                Tokyo Rain
              </button>
              <button 
                onClick={() => toggleSound("fire")} 
                className={`px-3 py-1.5 rounded-xl font-mono text-[9px] font-bold border transition-all cursor-pointer ${
                  fireOn ? "bg-violet-950/70 border-amber-500 text-amber-300" : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-350"
                }`}
              >
                Autumn Fire
              </button>
              <button 
                onClick={() => toggleSound("drone")} 
                className={`px-3 py-1.5 rounded-xl font-mono text-[9px] font-bold border transition-all cursor-pointer ${
                  droneOn ? "bg-violet-950/70 border-emerald-500 text-emerald-300" : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-350"
                }`}
              >
                Cosmic Synth Pad
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* DETAILED ACTIVE SPOT INTERACTION PANELS */}
      <AnimatePresence mode="wait">
        
        {/* PANEL SPOT 1: DETAILED AUDIO LOUNGE SYNTHESIZER PANEL */}
        {activeSpot === "chair" && (
          <motion.div 
            key="chair-panel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="bg-[#111827] border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-1 space-y-4">
                <span className="text-[10px] bg-violet-500/10 border border-violet-500/20 text-violet-400 font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-widest w-fit block">
                  Studio Soundboard
                </span>
                <h3 className="font-display font-bold text-xl text-white">Spatial Ambient Generator</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Relaxing and meditative sounds improve focus intervals. Eduworld utilizes browser <strong>Web Audio API synthesis</strong> to compose organic lofi white-noise rain waves, warm woodfire pops, and soft sub-bass frequencies right inside your client-engine offline! No network buffering.
                </p>
                <div className="p-3.5 bg-slate-950 border border-slate-855 rounded-2xl flex items-center gap-3">
                  <Library className="text-violet-400 shrink-0 w-5 h-5 animate-pulse" />
                  <p className="text-[11px] text-slate-350 leading-snug">
                    Soundboards are synchronized to local user parameters. Customize your ultimate focus atmosphere.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* rain card */}
                <div className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  rainOn ? "bg-violet-950/20 border-violet-500/40 shadow-lg shadow-violet-950/20" : "bg-slate-900/60 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                      <Music size={16} />
                    </span>
                    <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded-full ${
                      rainOn ? "bg-sky-500/10 text-sky-300" : "bg-slate-950 text-slate-600"
                    }`}>
                      {rainOn ? "Active" : "Idle"}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-xs">Tokyo Rain Whispers</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Realistic white-noise filter sweeping simulating falling droplets on pavement.</p>
                  </div>
                  <button 
                    onClick={() => toggleSound("rain")} 
                    className="w-full py-2 bg-slate-950 hover:bg-slate-855 border border-slate-800 hover:border-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer select-none"
                  >
                    {rainOn ? "Mute Stream" : "Connect Stream"}
                  </button>
                </div>

                {/* fire card */}
                <div className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  fireOn ? "bg-violet-950/20 border-amber-500/40 shadow-lg shadow-violet-950/20" : "bg-slate-900/60 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Flame size={16} />
                    </span>
                    <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded-full ${
                      fireOn ? "bg-amber-500/10 text-amber-300" : "bg-slate-950 text-slate-600"
                    }`}>
                      {fireOn ? "Active" : "Idle"}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-xs">Acoustic Fire crackles</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Low frequency hum matched with real-time randomly triggered transient audio snaps.</p>
                  </div>
                  <button 
                    onClick={() => toggleSound("fire")} 
                    className="w-full py-2 bg-slate-950 hover:bg-slate-855 border border-slate-800 hover:border-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer select-none"
                  >
                    {fireOn ? "Mute Stream" : "Connect Stream"}
                  </button>
                </div>

                {/* drone card */}
                <div className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  droneOn ? "bg-violet-950/20 border-emerald-500/40 shadow-lg shadow-violet-950/20" : "bg-slate-900/60 border-slate-800"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <Orbit size={16} />
                    </span>
                    <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded-full ${
                      droneOn ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-950 text-slate-600"
                    }`}>
                      {droneOn ? "Active" : "Idle"}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-xs">Cosmic Pad Waves</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Detuned sub-frequencies with a customized lowpass filter sweeping for maximum mental tranquility.</p>
                  </div>
                  <button 
                    onClick={() => toggleSound("drone")} 
                    className="w-full py-2 bg-slate-950 hover:bg-slate-855 border border-slate-800 hover:border-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer select-none"
                  >
                    {droneOn ? "Mute Stream" : "Connect Stream"}
                  </button>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* PANEL SPOT 2: AI LEARNING CONSTELLATION ORACLE EXPLORER */}
        {activeSpot === "telescope" && (
          <motion.div 
            key="telescope-panel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="bg-[#111827] border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl space-y-6"
          >
            <div className="flex flex-col lg:flex-row items-stretch gap-6">
              
              <div className="w-full lg:w-1/3 space-y-4">
                <span className="text-[10px] bg-sky-500/10 border border-sky-500/20 text-sky-450 font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-widest w-fit block animate-pulse">
                  AI Syllabus Oracle
                </span>
                <h3 className="font-display font-bold text-xl text-white">Constellation Map Explorer</h3>
                <p className="text-xs text-slate-450 leading-relaxed">
                  Enter any concept or computer science topic. Our academic AI will output a dynamic multi-node structural learning constellation instantly! Hover or click a constellation node to display detailed study summaries.
                </p>
                
                <div className="space-y-2">
                  <input 
                    type="text" 
                    value={oracleQuery}
                    onChange={(e) => setOracleQuery(e.target.value)}
                    placeholder="e.g. Neural Networks, Docker, React Native..." 
                    className="w-full bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                  />
                  <button 
                    onClick={runOracleSearch}
                    disabled={isOracleSearching || !oracleQuery.trim()}
                    className="w-full py-2.5 bg-sky-650 hover:bg-sky-550 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-sky-600/10 flex items-center justify-center gap-2"
                  >
                    {isOracleSearching ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        Scanning Universe...
                      </>
                    ) : "Generate Constellation"}
                  </button>
                </div>
              </div>

              {/* CONSTELLATION VISUALIZATION FIELD */}
              <div className="flex-1 bg-slate-950 border border-slate-800/80 rounded-2xl p-6 relative min-h-[300px] flex items-center justify-center">
                
                {isOracleSearching ? (
                  <div className="text-center space-y-2 animate-pulse">
                    <Orbit className="w-12 h-12 text-sky-400 mx-auto animate-spin" style={{ animationDuration: "3s" }} />
                    <p className="text-xs text-sky-300 font-mono font-medium">Assembling mathematical matrix nodes...</p>
                  </div>
                ) : oracleResult ? (
                  <div className="w-full h-full flex flex-col justify-between gap-6 relative">
                    
                    {/* Header elements of oracle generated graph */}
                    <div className="flex items-center justify-between border-b border-indigo-900/40 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide uppercase font-sans">{oracleResult.subject} Constellation</h4>
                        <span className="text-[9px] font-mono font-bold text-sky-300">{oracleResult.category} Ecosystem</span>
                      </div>
                      <span className="text-[10px] bg-sky-500/10 border border-sky-500/20 text-sky-400 px-2 py-0.5 rounded-md font-mono">{oracleResult.nodes.length} Nodes</span>
                    </div>

                    {/* CONSTELLATION MAP PRETTY SVG WITH CLICKABLE SPOTS */}
                    <div className="flex-1 relative flex items-center justify-center p-4">
                      
                      {/* Responsive Grid Nodes Container */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full relative">
                        {oracleResult.nodes.map((node: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedTopicDetail(selectedTopicDetail === node.title ? null : node.title)}
                            className={`p-4 rounded-xl border text-left transition-all relative group cursor-pointer ${
                              selectedTopicDetail === node.title 
                                ? "bg-sky-950/40 border-sky-400 shadow-md shadow-sky-950/40" 
                                : "bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-6 h-6 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center ${
                                selectedTopicDetail === node.title ? "bg-sky-400 text-slate-950" : "bg-slate-950 text-sky-400 border border-slate-800"
                              }`}>
                                0{node.id}
                              </span>
                              <span className="text-[11px] font-bold text-slate-200 line-clamp-1">{node.title}</span>
                            </div>
                            
                            {/* Hover halo glow lines */}
                            <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono text-slate-500 group-hover:text-sky-300 transition-colors">
                              Click to zoom
                            </span>
                          </button>
                        ))}
                      </div>

                    </div>

                    {/* SLIDE DOWN MODAL FOR FOCUS NODE METADATA SUMMARY */}
                    <AnimatePresence>
                      {selectedTopicDetail && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="p-4 bg-sky-950/20 border border-sky-500/20 rounded-xl space-y-1"
                        >
                          <span className="text-[9px] block uppercase tracking-wider font-mono font-bold text-sky-400">Node Study Summary Detail:</span>
                          <h4 className="text-xs font-bold text-white">{selectedTopicDetail}</h4>
                          <p className="text-xs text-slate-350 leading-relaxed">
                            {oracleResult.nodes.find((n: any) => n.title === selectedTopicDetail)?.summary || "Detailed comprehensive lecture and training modules constructed by our academic framework to secure proper professional context and syntactical understanding."}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                ) : (
                  <div className="text-center p-6 space-y-2">
                    <Telescope className="w-10 h-10 text-slate-650 mx-auto" />
                    <h4 className="text-xs font-bold text-slate-350">Search Node Oracle Idle</h4>
                    <p className="text-[11px] text-slate-500 max-w-sm mx-auto">Enter any target syllabus theme on the left. The compiler or study platform will compute deep constellations automatically.</p>
                  </div>
                )}

              </div>

            </div>
          </motion.div>
        )}

        {/* PANEL SPOT 3: FUTURISTIC 3D ORBITAL TIMER */}
        {activeSpot === "pomodoro" && (
          <motion.div 
            key="pomodoro-panel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-[#111827] border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl"
          >
            
            <div className="space-y-4">
              <span className="text-[10px] bg-emerald-500/10 border border-emerald-505/20 text-emerald-400 font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-widest w-fit block">
                Timekeeper Cube
              </span>
              <h3 className="font-display font-black text-2xl text-white">Orbital focus clock</h3>
              <p className="text-xs text-slate-405 leading-relaxed">
                The Pomodoro technique splits intense coding intervals with active recovery rests. Establish focused attention spaces without distractions. Starting an orbital interval registers active credits to your academic scholar index.
              </p>

              {/* customizable duration selectors */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] text-slate-500 uppercase font-mono font-bold tracking-wider">Configure Focus Duration:</span>
                <div className="flex items-center gap-2">
                  {[15, 25, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => {
                        setPomoMinutes(mins);
                        setPomoSeconds(0);
                        setPomoRunning(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
                        pomoMinutes === mins
                          ? "bg-emerald-650 border-emerald-500 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Cozy sound recommendations */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-2.5 text-xs text-slate-400 leading-normal">
                <AlertCircle className="text-emerald-400 w-4 h-4 shrink-0 mt-0.5" />
                <p>We recommend starting a <strong>Tokyo Rain Whispers</strong> synthesizer loop alongside the clock below to isolate audio channels from surrounding room distraction.</p>
              </div>
            </div>

            {/* NEON GLOWING 3D PERSPECTIVE TIMER INTERFACE */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[250px]">
              
              {/* Outer ticking orbit satellite representation */}
              <div 
                className={`w-40 h-40 rounded-full border-2 border-slate-800 border-dashed absolute flex items-center justify-center z-0 transition-transform ${
                  pomoRunning ? "animate-spin" : ""
                }`}
                style={{ animationDuration: "12s" }}
              >
                <span className="w-3.5 h-3.5 bg-emerald-400 rounded-full blur-[2px] absolute -top-1.5 shadow-lg shadow-emerald-400/40"></span>
              </div>

              {/* Inner focus gradient rings */}
              <div className="w-32 h-32 rounded-full bg-slate-900/60 border border-slate-800 flex flex-col items-center justify-center shadow-inner relative z-10">
                <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-black leading-none mb-1.5">
                  {pomoRunning ? "FOCUS ACTIVE" : "STANDBY"}
                </span>
                
                <h4 className="text-3xl font-black font-mono text-white tracking-widest leading-none">
                  {String(pomoMinutes).padStart(2, "0")}:{String(pomoSeconds).padStart(2, "0")}
                </h4>
                
                <span className="text-[8px] text-slate-500 font-mono font-semibold mt-1">
                  100% DISTRACTION FREE
                </span>
              </div>

              {/* Control triggers */}
              <div className="flex items-center gap-2 mt-6 relative z-10">
                <button
                  onClick={togglePomo}
                  className={`px-5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer select-none ${
                    pomoRunning 
                      ? "bg-rose-950/40 text-rose-350 border border-rose-500/20 hover:bg-rose-950/60" 
                      : "bg-emerald-650 hover:bg-emerald-555 text-white shadow-md shadow-emerald-600/10"
                  }`}
                >
                  {pomoRunning ? (
                    <>
                      <Pause size={12} fill="currentColor" />
                      <span>Pause Focus</span>
                    </>
                  ) : (
                    <>
                      <Play size={12} fill="currentColor" />
                      <span>Start Interval</span>
                    </>
                  )}
                </button>

                <button
                  onClick={resetPomo}
                  className="p-1.5 bg-slate-900 hover:bg-slate-855 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-all cursor-pointer select-none"
                  title="Reset clock configuration"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

            </div>

          </motion.div>
        )}

        {/* PANEL SPOT 4: COSMIC STUDENT QUEST HUB */}
        {activeSpot === "journal" && (
          <motion.div 
            key="journal-panel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="bg-[#111827] border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl"
          >
            <div className="flex flex-col lg:flex-row gap-8 items-stretch">
              
              <div className="w-full lg:w-1/3 space-y-4">
                <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-widest block w-fit">
                  Academic Achievements
                </span>
                <h3 className="font-display font-black text-2xl text-white">Daily Space Quests</h3>
                <p className="text-xs text-slate-450 leading-relaxed">
                  Level up your learning rank! Completing these functional tasks grants instant academic scholar XP bonuses that fast-track your visual credentials status.
                </p>

                <div className="p-4 bg-slate-950/70 border border-amber-500/15 rounded-2xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                    <Zap size={15} />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block font-bold font-mono uppercase tracking-wider">Next Rank Unlock</span>
                    <p className="text-xs font-semibold text-amber-300">Constellation Commander Certificate</p>
                  </div>
                </div>
              </div>

              {/* QUEST LIST RENDER */}
              <div className="flex-1 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 space-y-3.5 flex flex-col justify-between">
                
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase font-mono font-bold text-slate-500 tracking-wider">Quest Roadmap checklist:</span>
                  
                  {quests.map((q) => (
                    <div 
                      key={q.id} 
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        q.done 
                          ? "bg-slate-900/40 border-slate-800/60" 
                          : "bg-slate-900 border-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          q.done ? "bg-emerald-500 border-emerald-400 text-slate-950" : "border-slate-700"
                        }`}>
                          {q.done && <CheckCircle2 size={12} className="text-slate-950" />}
                        </span>
                        <p className={`text-xs font-semibold ${q.done ? "text-slate-500 line-through" : "text-slate-200"}`}>{q.title}</p>
                      </div>

                      <span className={`px-2 py-0.5 rounded-md font-mono text-[9px] font-bold ${
                        q.done ? "bg-slate-950 text-slate-650" : "bg-amber-500/15 text-amber-300 border border-amber-500/15"
                      }`}>
                        +{q.xp} XP
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-450 font-mono mt-4">
                  <span>QUESTS COMPLETED: {quests.filter(q => q.done).length} / {quests.length}</span>
                  <span className="text-emerald-400 uppercase font-bold tracking-wider">Rank Status: ACTIVE ADVANCING</span>
                </div>

              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
