import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, RotateCcw, Cpu, ShieldCheck, Play, Pause, 
  HelpCircle, Compass, RefreshCw, Layers, Award,
  Volume2, VolumeX
} from "lucide-react";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export default function ThreeDRobot() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Custom interactive state triggers
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.012); // Speed of continuous 360 degree spin
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentMood, setCurrentMood] = useState<"engaged" | "curious" | "spark" | "analyzing" | "wave">("engaged");
  const [activeDiagnostic, setActiveDiagnostic] = useState<string>("Intel Core v4.1");
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [edubotTip, setEdubotTip] = useState<string>("Hi! I am EduBot. Touch any part of my body or click 'WAVE & SAY HI' to learn together!");

  // New states for interactive waving and smart educational speech
  const [isWaving, setIsWaving] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceMuted, setVoiceMuted] = useState<boolean>(false);
  const [spinActive, setSpinActive] = useState<boolean>(false);

  // Advanced Web Audio API robotic synthesizer configuration states
  const [vocalProfile, setVocalProfile] = useState<"lecturer" | "cyborg" | "buddy" | "assistant">("lecturer");
  const [vocalPitch, setVocalPitch] = useState<number>(1.2);
  const [vocalRate, setVocalRate] = useState<number>(1.02);
  const [synthFrequencyMultiplier, setSynthFrequencyMultiplier] = useState<number>(1.0);
  const [isSynthEnabled, setIsSynthEnabled] = useState<boolean>(true);

  // Manual rotation override coordinates (mouse drag relative coords)
  const [yaw, setYaw] = useState<number>(0);
  const [pitch, setPitch] = useState<number>(-0.12);
  const isDragging = useRef<boolean>(false);
  const previousMousePosition = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Rotating tips list
  const edubotTips = [
    "I'm rotating in 3D! Customize my rotation speed with the controls below.",
    "Click and drag across my frame to manually inspect me in 360 degrees!",
    "Switch my diagnostic mood to 'Analyzing' to run live AI model benchmarks.",
    "My academic clipboard contains real-time stats of your certificate progress!",
    "My front tummy screen renders running code streams and data analytics."
  ];

  // List of professional, highly engaging educational facts and tips
  const educationMessages = [
    "Hi there! Welcome to the Interactive E-Learning Portal! Click around to explore futuristic 3D learning.",
    "Did you know? Machine learning models are inspired by the biological neural networks in your own brain!",
    "Neuroplasticity means your brain grows stronger and adapts every time you practice coding or solve a puzzle!",
    "Just 15 minutes of dedicated learning every single day can compound into mastering any complex technology in under a year.",
    "Education is not the learning of facts, but the training of the mind to think. Keep exploring and stay curious!",
    "We are building the future with AI and beautiful human creativity. Never stop experimenting with your ideas!",
    "The best way to predict your future is to write code and build it yourself! Keep scaling your skills step-by-step.",
    "Consistency beats talent. When you practice every day, complex engineering algorithms become second nature.",
    "Errors and bugs are not failures—they are the blueprints for deep understanding. Debug with pleasure!",
    "The beautiful thing about learning is that nobody can take it away from you. Let's make something amazing today!",
    "Welcome directly to the classroom of the future. You have full control over the 3D world—keep building!"
  ];

  // Synchronized cybernetic beep generator (Web Audio API voice synthesis effect overlay)
  const playRobotBeep = (pitchFactor: number = 1.0) => {
    if (voiceMuted || !isSynthEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator(); // second harmonic
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      // Cyber bandpass resonant filter to create a metallic sound representation
      filter.type = "bandpass";
      filter.frequency.value = (600 + Math.random() * 800) * pitchFactor;
      filter.Q.value = 8.0; 
      
      osc.type = Math.random() > 0.4 ? "sine" : "triangle";
      osc2.type = "sawtooth";
      
      const baseFreq = (350 + Math.random() * 500) * pitchFactor;
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, ctx.currentTime + 0.08);
      
      osc2.frequency.setValueAtTime(baseFreq * 2.1, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, ctx.currentTime + 0.08);
      
      // Very fast decay for crisp computer chatter sound
      gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc2.start();
      
      osc.stop(ctx.currentTime + 0.1);
      osc2.stop(ctx.currentTime + 0.1);
    } catch (e) {
      // safe fallback if audio context is blocked
    }
  };

  // Uplifting multi-tonal futuristic chime on wave/say-hi launch!
  const playSystemStartupChime = (pitchFactor: number = 1.0) => {
    if (voiceMuted || !isSynthEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const playTone = (freq: number, start: number, duration: number, type: "sine"|"triangle" = "sine") => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq * pitchFactor, ctx.currentTime + start);
        gain.gain.setValueAtTime(0, ctx.currentTime + start);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      // Play an elegant ascending holographic major chord sweep!
      playTone(523.25, 0.0, 0.25, "sine");    // C5
      playTone(659.25, 0.08, 0.25, "triangle"); // E5
      playTone(783.99, 0.16, 0.35, "sine");    // G5
      playTone(1046.50, 0.24, 0.45, "triangle"); // C6
    } catch (e) {}
  };

  // Profile-based automated variables synchronization
  useEffect(() => {
    if (vocalProfile === "lecturer") {
      setVocalPitch(1.15);
      setVocalRate(1.0);
      setSynthFrequencyMultiplier(1.0);
    } else if (vocalProfile === "cyborg") {
      setVocalPitch(0.55);
      setVocalRate(0.85);
      setSynthFrequencyMultiplier(0.55);
    } else if (vocalProfile === "buddy") {
      setVocalPitch(1.55);
      setVocalRate(1.22);
      setSynthFrequencyMultiplier(1.6);
    } else if (vocalProfile === "assistant") {
      setVocalPitch(0.85);
      setVocalRate(1.08);
      setSynthFrequencyMultiplier(0.82);
    }
  }, [vocalProfile]);

  // Helper function to synthesize speech
  const speakMessage = (text: string) => {
    if (!("speechSynthesis" in window) || voiceMuted) return;
    
    try {
      window.speechSynthesis.cancel();
      
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = window.speechSynthesis.getVoices();
      // Look for a high-quality native English voice with Google or natural characteristics
      const preferredVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) || 
                             voices.find(v => v.lang.startsWith("en-") && v.name.includes("Natural")) || 
                             voices.find(v => v.lang.startsWith("en-")) || 
                             voices[0];
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      utterance.rate = vocalRate;
      utterance.pitch = vocalPitch; 
      
      // Hook words boundaries to synthesize the real-time robotic metallic digital buzz overlays!
      utterance.onboundary = (event) => {
        if (event.name === "word") {
          playRobotBeep(synthFrequencyMultiplier);
        }
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
      };
      
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("Speech synthesis error:", err);
      setIsSpeaking(false);
    }
  };

  // Wave hand and run a full smooth 360-degree rotation & speak message out loud
  const handleWaveAndSayHi = () => {
    setIsWaving(true);
    setSpinActive(true);
    setIsPlaying(true);
    setCurrentMood("wave");
    setActiveDiagnostic("Wave Protocol Engaged | 360° Spin Initiated");

    const randomIndex = Math.floor(Math.random() * educationMessages.length);
    const selectedMessage = educationMessages[randomIndex];
    setEdubotTip(selectedMessage);
    
    // Play a delightful futuristic ascending holographic synth chime
    playSystemStartupChime(synthFrequencyMultiplier);
    
    // Speak out loud
    speakMessage(selectedMessage);

    // Turn off special rapid 360 spin after 1.8 seconds
    setTimeout(() => {
      setSpinActive(false);
    }, 1800);

    // Reset arm and mood after 5.5 seconds
    setTimeout(() => {
      setIsWaving(false);
      setCurrentMood("engaged");
      setActiveDiagnostic("Academic Assist module fully operational");
    }, 5500);
  };

  useEffect(() => {
    // Initial welcoming wave on load
    const welcomeTimer = setTimeout(() => {
      setIsWaving(true);
      setTimeout(() => {
        setIsWaving(false);
      }, 5500);
    }, 1200);

    let interval = setInterval(() => {
      // Rotate tips occasionally if not speaking
      if (!isSpeaking) {
        const idx = Math.floor(Math.random() * edubotTips.length);
        setEdubotTip(edubotTips[idx]);
      }
    }, 12000);

    return () => {
      clearTimeout(welcomeTimer);
      clearInterval(interval);
    };
  }, [isSpeaking]);

  // 3D Matrix and projection mathematics
  const rotatePointY = (p: Point3D, angle: number): Point3D => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: p.x * cos - p.z * sin,
      y: p.y,
      z: p.x * sin + p.z * cos
    };
  };

  const rotatePointX = (p: Point3D, angle: number): Point3D => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: p.x,
      y: p.y * cos - p.z * sin,
      z: p.y * sin + p.z * cos
    };
  };

  const rotatePointZ = (p: Point3D, angle: number): Point3D => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: p.x * cos - p.y * sin,
      y: p.x * sin + p.y * cos,
      z: p.z
    };
  };

  // Main canvas animation logic loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 380);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 420);

    let animationId: number;
    let autoAngle = 0;
    let clockTime = 0;

    const fov = 350;

    // Projection utility helper
    const project = (p: Point3D) => {
      let r = rotatePointY(p, autoAngle + yaw);
      r = rotatePointX(r, pitch);
      
      const dist = 330;
      const scale = fov / (fov + r.z + dist);
      return {
        x: r.x * scale + (width / 2),
        y: r.y * scale + (height / 2 - 15),
        scale,
        zDepth: r.z
      };
    };

    // Fast vector normalizer
    const normalizeVec = (v: Point3D) => {
      const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
      if (len === 0) return { x: 0, y: 0, z: 0 };
      return { x: v.x / len, y: v.y / len, z: v.z / len };
    };

    // Calculate face normal from rotated vertices
    const getFaceNormal = (p0: Point3D, p1: Point3D, p2: Point3D) => {
      const v1 = { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z };
      const v2 = { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z };
      const nx = v1.y * v2.z - v1.z * v2.y;
      const ny = v1.z * v2.x - v1.x * v2.z;
      const nz = v1.x * v2.y - v1.y * v2.x;
      return normalizeVec({ x: nx, y: ny, z: nz });
    };

    // Superellipsoid 3D Mesh builder
    const makeSuperellipsoidMesh = (
      cx: number, cy: number, cz: number,
      rx: number, ry: number, rz: number,
      e1: number, e2: number,
      latSegs: number, longSegs: number
    ) => {
      const faces: Point3D[][] = [];
      const vertices: Point3D[][] = [];

      for (let i = 0; i <= latSegs; i++) {
        const eta = -Math.PI / 2 + (i / latSegs) * Math.PI;
        const row: Point3D[] = [];
        for (let j = 0; j <= longSegs; j++) {
          const omega = -Math.PI + (j / longSegs) * 2 * Math.PI;
          
          const cosEta = Math.cos(eta);
          const sinEta = Math.sin(eta);
          const cosOmega = Math.cos(omega);
          const sinOmega = Math.sin(omega);

          const xVal = rx * Math.sign(cosEta) * Math.pow(Math.abs(cosEta), e1) * Math.sign(cosOmega) * Math.pow(Math.abs(cosOmega), e2);
          const yVal = ry * Math.sign(cosEta) * Math.pow(Math.abs(cosEta), e1) * Math.sign(sinOmega) * Math.pow(Math.abs(sinOmega), e2);
          const zVal = rz * Math.sign(sinEta) * Math.pow(Math.abs(sinEta), e1);

          row.push({
            x: cx + xVal,
            y: cy + yVal,
            z: cz + zVal
          });
        }
        vertices.push(row);
      }

      for (let i = 0; i < latSegs; i++) {
        for (let j = 0; j < longSegs; j++) {
          faces.push([
            vertices[i][j],
            vertices[i + 1][j],
            vertices[i + 1][j + 1],
            vertices[i][j + 1]
          ]);
        }
      }
      return faces;
    };

    // Prepopulate Head and Torso Meshes
    const headFaces = makeSuperellipsoidMesh(0, -50, 0, 52, 48, 48, 0.32, 0.32, 10, 14);
    const chestFaces = makeSuperellipsoidMesh(0, 16, 0, 38, 24, 30, 0.42, 0.48, 10, 14);

    // Render loop core
    const draw3DRobotModel = () => {
      ctx.clearRect(0, 0, width, height);
      clockTime += 0.8;
      const walkPhase = isPlaying ? clockTime * 0.08 : 0;

      // Define standard light sources in Camera Space
      const keyLight = normalizeVec({ x: -0.5, y: -1.0, z: -0.6 }); 
      const fillLight = normalizeVec({ x: 0.8, y: 0.3, z: -0.4 });  
      const rawHighlight = normalizeVec({ x: -0.3, y: -0.6, z: -0.8 }); 

      // Define standard tasks collection
      interface RenderTask {
        depth: number;
        draw: () => void;
      }
      const tasks: RenderTask[] = [];

      // 1. Shadow beneath robot
      const baseShadowProj = project({ x: 0, y: 110, z: 0 });
      if (baseShadowProj) {
        tasks.push({
          depth: 1000, 
          draw: () => {
            const rad = 46 * baseShadowProj.scale * (1 + 0.03 * Math.sin(clockTime * 0.06));
            ctx.beginPath();
            const shadowGrad = ctx.createRadialGradient(
              baseShadowProj.x, baseShadowProj.y, 2,
              baseShadowProj.x, baseShadowProj.y, rad
            );
            shadowGrad.addColorStop(0, "rgba(4, 12, 28, 0.4)");
            shadowGrad.addColorStop(0.4, "rgba(6, 182, 212, 0.15)");
            shadowGrad.addColorStop(1, "transparent");
            ctx.fillStyle = shadowGrad;
            ctx.ellipse(baseShadowProj.x, baseShadowProj.y, rad, rad * 0.38, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      // Helper for white enamel glossy phong shading
      const addGlossyMeshTasks = (faces: Point3D[][]) => {
        faces.forEach(faceVertices => {
          const r0 = rotatePointX(rotatePointY(faceVertices[0], autoAngle + yaw), pitch);
          const r1 = rotatePointX(rotatePointY(faceVertices[1], autoAngle + yaw), pitch);
          const r2 = rotatePointX(rotatePointY(faceVertices[2], autoAngle + yaw), pitch);
          const r3 = rotatePointX(rotatePointY(faceVertices[3], autoAngle + yaw), pitch);

          const normal = getFaceNormal(r0, r1, r2);

          if (normal.z > 0.05) return;

          const avgZ = (r0.z + r1.z + r2.z + r3.z) / 4;

          const p0 = project(faceVertices[0]);
          const p1 = project(faceVertices[1]);
          const p2 = project(faceVertices[2]);
          const p3 = project(faceVertices[3]);

          tasks.push({
            depth: avgZ,
            draw: () => {
              const diffTerm = Math.max(0, -(normal.x * keyLight.x + normal.y * keyLight.y + normal.z * keyLight.z));
              const fillTerm = Math.max(0, -(normal.x * fillLight.x + normal.y * fillLight.y + normal.z * fillLight.z));
              const specTerm = Math.pow(Math.max(0, -(normal.x * rawHighlight.x + normal.y * rawHighlight.y + normal.z * rawHighlight.z)), 18);

              const brightness = 0.38 + 0.45 * diffTerm + 0.12 * fillTerm;
              const r = Math.min(255, Math.floor(242 * brightness + 255 * specTerm * 0.35));
              const g = Math.min(255, Math.floor(244 * brightness + 255 * specTerm * 0.35));
              const b = Math.min(255, Math.floor(248 * brightness + 255 * specTerm * 0.35));

              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.lineTo(p3.x, p3.y);
              ctx.closePath();
              ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
              ctx.fill();

              ctx.lineWidth = 0.4;
              ctx.strokeStyle = `rgba(${r + 10}, ${g + 10}, ${b + 10}, 0.5)`;
              ctx.stroke();
            }
          });
        });
      };

      addGlossyMeshTasks(headFaces);
      addGlossyMeshTasks(chestFaces);

      // 2. Head Face Plate Screen Overlay
      let faceplateNormRot = rotatePointX(rotatePointY({ x: 0, y: 0, z: -1 }, autoAngle + yaw), pitch);
      if (faceplateNormRot.z < 0) {
        const screenPath3D = getRoundedRectPath3D(0, -50, -47.2, 72, 64, 14);
        const projectedScreen = screenPath3D.map(p => project(p));
        const centerScreen = rotatePointX(rotatePointY({ x: 0, y: -50, z: -47.2 }, autoAngle + yaw), pitch);

        tasks.push({
          depth: centerScreen.z - 2, 
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(projectedScreen[0].x, projectedScreen[0].y);
            for (let i = 1; i < projectedScreen.length; i++) {
              ctx.lineTo(projectedScreen[i].x, projectedScreen[i].y);
            }
            ctx.closePath();

            const minX = Math.min(...projectedScreen.map(p => p.x));
            const maxX = Math.max(...projectedScreen.map(p => p.x));
            const minY = Math.min(...projectedScreen.map(p => p.y));
            const maxY = Math.max(...projectedScreen.map(p => p.y));

            const sGrad = ctx.createLinearGradient(minX, minY, maxX, maxY);
            sGrad.addColorStop(0, "#080c14");
            sGrad.addColorStop(0.4, "#0f1c2d");
            sGrad.addColorStop(1, "#02050a");
            
            ctx.fillStyle = sGrad;
            ctx.shadowColor = "rgba(6, 182, 212, 0.4)";
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0; 

            ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(projectedScreen[projectedScreen.length - 8].x, projectedScreen[projectedScreen.length - 8].y);
            ctx.quadraticCurveTo(
              projectedScreen[0].x, projectedScreen[0].y,
              projectedScreen[8].x, projectedScreen[8].y
            );
            ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            const eLCenterProj = project({ x: -16, y: -48, z: -47.8 });
            const eRCenterProj = project({ x: 16, y: -48, z: -47.8 });

            const drawLEDGridEye = (proj: any, side: "L" | "R") => {
              if (!proj) return;
              const eyeWidth = 14 * proj.scale;
              const eyeHeight = 20 * proj.scale * (1 + 0.05 * Math.sin(clockTime * 0.1));

              ctx.save();
              ctx.beginPath();
              ctx.ellipse(proj.x, proj.y, eyeWidth, eyeHeight, 0, 0, Math.PI * 2);
              ctx.clip();

              ctx.fillStyle = "rgba(14, 11, 5, 0.85)";
              ctx.fill();

              ctx.fillStyle = "#fbbf24";
              ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
              
              const dotSpacing = 2.6 * proj.scale;
              const dotRadius = 1.15 * proj.scale;
              
              for (let gx = proj.x - eyeWidth; gx <= proj.x + eyeWidth; gx += dotSpacing) {
                for (let gy = proj.y - eyeHeight; gy <= proj.y + eyeHeight; gy += dotSpacing) {
                  const dx = (gx - proj.x) / eyeWidth;
                  const dy = (gy - proj.y) / eyeHeight;
                  if (dx * dx + dy * dy <= 0.82) {
                    ctx.beginPath();
                    ctx.arc(gx, gy, dotRadius, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }
              ctx.restore();

              ctx.beginPath();
              ctx.arc(proj.x, proj.y - eyeHeight - 5 * proj.scale, eyeWidth * 0.9, Math.PI + 0.35, Math.PI * 2 - 0.35);
              ctx.strokeStyle = "rgba(34, 211, 238, 0.95)";
              ctx.lineWidth = 1.8 * proj.scale;
              ctx.stroke();

              if (currentMood === "spark") {
                ctx.font = `${8 * proj.scale}px sans-serif`;
                ctx.fillStyle = "#f59e0b";
                ctx.fillText("✨", proj.x + eyeWidth * 0.3, proj.y - eyeHeight * 0.3);
              }
            };

            drawLEDGridEye(eLCenterProj, "L");
            drawLEDGridEye(eRCenterProj, "R");
          }
        });
      }

      // 3. Ear and Antenna assemblies
      const earLeftRot = rotatePointX(rotatePointY({ x: -52, y: -50, z: 0 }, autoAngle + yaw), pitch);
      const earRightRot = rotatePointX(rotatePointY({ x: 52, y: -50, z: 0 }, autoAngle + yaw), pitch);

      const drawEarAssembly = (earRot: Point3D) => {
        const earProj = project(rotatePointY(rotatePointX(earRot, -pitch), -(autoAngle + yaw)));

        tasks.push({
          depth: earRot.z,
          draw: () => {
            ctx.beginPath();
            ctx.arc(earProj.x, earProj.y, 11 * earProj.scale, 0, Math.PI * 2);
            
            const grad = ctx.createRadialGradient(
              earProj.x - 3 * earProj.scale, earProj.y - 3 * earProj.scale, 1,
              earProj.x, earProj.y, 11 * earProj.scale
            );
            grad.addColorStop(0, "#ffffff");
            grad.addColorStop(0.6, "#ced4da");
            grad.addColorStop(1, "#343a40");
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = "rgba(100, 116, 139, 0.4)";
            ctx.lineWidth = 0.8;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(earProj.x, earProj.y, 6 * earProj.scale, 0, Math.PI * 2);
            ctx.fillStyle = "#1e293b";
            ctx.fill();
          }
        });
      };

      drawEarAssembly(earLeftRot);
      drawEarAssembly(earRightRot);

      const antBaseNode = { x: 52, y: -54, z: 0 };
      const antTipNode = { x: 74, y: -94, z: -14 }; 
      const antBaseP = project(antBaseNode);
      const antTipP = project(antTipNode);

      tasks.push({
        depth: (antBaseP.zDepth + antTipP.zDepth) / 2 - 1,
        draw: () => {
          ctx.beginPath();
          ctx.moveTo(antBaseP.x, antBaseP.y);
          ctx.lineTo(antTipP.x, antTipP.y);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.95)";
          ctx.lineWidth = 2 * antTipP.scale;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(antBaseP.x, antBaseP.y, 3 * antBaseP.scale, 0, Math.PI * 2);
          ctx.fillStyle = "#64748b";
          ctx.fill();

          ctx.beginPath();
          const pRadius = 6.4 * antTipP.scale * (1 + 0.05 * Math.sin(clockTime * 0.15));
          ctx.arc(antTipP.x, antTipP.y, pRadius, 0, Math.PI * 2);
          
          const grad = ctx.createRadialGradient(
            antTipP.x - pRadius * 0.2, antTipP.y - pRadius * 0.2, 1,
            antTipP.x, antTipP.y, pRadius
          );
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.3, "#fbbf24");
          grad.addColorStop(0.9, "#ca8a04");
          grad.addColorStop(1, "transparent");

          ctx.fillStyle = grad;
          ctx.shadowBlur = 12;
          ctx.shadowColor = "rgba(251, 191, 36, 0.9)";
          ctx.fill();
          ctx.shadowBlur = 0; 
        }
      });

      // 4. NeckJoint Cylinders
      const neckP1 = { x: 0, y: -14, z: 0 };
      const neckP2 = { x: 0, y: -3, z: 0 };
      const neckProj1 = project(neckP1);
      const neckProj2 = project(neckP2);

      tasks.push({
        depth: (neckProj1.zDepth + neckProj2.zDepth) / 2,
        draw: () => {
          ctx.beginPath();
          ctx.moveTo(neckProj1.x, neckProj1.y);
          ctx.lineTo(neckProj2.x, neckProj2.y);
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 14 * neckProj2.scale;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(neckProj1.x, neckProj1.y);
          ctx.lineTo(neckProj2.x, neckProj2.y);
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 10 * neckProj2.scale;
          ctx.stroke();
        }
      });

      // Red Pulsing Power Dot on the Chest Plate
      const chestPulseCenter = { x: 0, y: 16, z: -31 };
      const chestPulseProj = project(chestPulseCenter);
      let chestPulseNorm = rotatePointX(rotatePointY({ x: 0, y: 0, z: -1 }, autoAngle + yaw), pitch);

      if (chestPulseProj && chestPulseNorm.z < 0) {
        tasks.push({
          depth: chestPulseProj.zDepth - 3,
          draw: () => {
            const glowScalar = 1 + 0.12 * Math.sin(clockTime * 0.12);
            ctx.beginPath();
            ctx.arc(chestPulseProj.x, chestPulseProj.y, 4.2 * chestPulseProj.scale * glowScalar, 0, Math.PI * 2);
            
            const redGrad = ctx.createRadialGradient(
              chestPulseProj.x, chestPulseProj.y, 0.5,
              chestPulseProj.x, chestPulseProj.y, 4 * chestPulseProj.scale * glowScalar
            );
            redGrad.addColorStop(0, "#ffffff");
            redGrad.addColorStop(0.3, "#ef4444"); 
            redGrad.addColorStop(1, "transparent");
            
            ctx.fillStyle = redGrad;
            ctx.shadowBlur = 9;
            ctx.shadowColor = "#ef4444";
            ctx.fill();
            ctx.shadowBlur = 0; 
          }
        });
      }

      // 5. Hip capsule bottom base
      const hipP = { x: 0, y: 38, z: 0 };
      const hipProj = project(hipP);

      tasks.push({
        depth: hipProj.zDepth,
        draw: () => {
          ctx.beginPath();
          const r = 13 * hipProj.scale;
          ctx.arc(hipProj.x, hipProj.y, r, 0, Math.PI * 2);
          
          const grad = ctx.createRadialGradient(
            hipProj.x - r * 0.3, hipProj.y - r * 0.3, r * 0.1,
            hipProj.x, hipProj.y, r
          );
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.5, "#cbd5e1");
          grad.addColorStop(1, "#334155");
          ctx.fillStyle = grad;
          ctx.fill();
        }
      });

      // 6. Walking Stride dynamic layout
      const leftHipJoint = { x: -16, y: 38, z: 0 };
      const rightHipJoint = { x: 16, y: 38, z: 0 };

      const lWalkZ = 24 * Math.sin(walkPhase);
      const lWalkY = 12 * Math.max(0, Math.cos(walkPhase)); 
      const rWalkZ = 24 * Math.sin(walkPhase + Math.PI);
      const rWalkY = 12 * Math.max(0, Math.cos(walkPhase + Math.PI)); 

      const lKnee = {
        x: -18,
        y: 69 - lWalkY * 0.4,
        z: lWalkZ * 0.4
      };
      const lFoot = {
        x: -19,
        y: 98 - lWalkY,
        z: lWalkZ
      };

      const rKnee = {
        x: 18,
        y: 69 - rWalkY * 0.4,
        z: rWalkZ * 0.4
      };
      const rFoot = {
        x: 19,
        y: 98 - rWalkY,
        z: rWalkZ
      };

      draw3DSpring(leftHipJoint, lKnee, 8, 3.2, 3);
      draw3DSpring(lKnee, lFoot, 7.5, 2.8, 3);

      draw3DSpring(rightHipJoint, rKnee, 8, 3.2, 3);
      draw3DSpring(rKnee, rFoot, 7.5, 2.8, 3);

      const draw3DShoe = (footPos: Point3D, side: "L" | "R") => {
        const ankleProj = project(footPos);
        const heelCenter = { x: footPos.x, y: footPos.y, z: footPos.z + 10 };
        const toeCenter = { x: footPos.x, y: footPos.y + 6, z: footPos.z - 16 }; 

        tasks.push({
          depth: ankleProj.zDepth - 2,
          draw: () => {
            ctx.beginPath();
            ctx.arc(ankleProj.x, ankleProj.y, 8.5 * ankleProj.scale, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(100, 116, 139, 0.9)";
            ctx.fill();

            const pHeel = project(heelCenter);
            const pToe = project(toeCenter);

            ctx.beginPath();
            ctx.moveTo(pHeel.x - 6 * pHeel.scale, pHeel.y);
            ctx.lineTo(pHeel.x + 6 * pHeel.scale, pHeel.y);
            ctx.lineTo(pToe.x + 6 * pToe.scale, pToe.y);
            ctx.lineTo(pToe.x - 6 * pToe.scale, pToe.y);
            ctx.closePath();

            const shoeGrad = ctx.createLinearGradient(pHeel.x, pHeel.y, pToe.x, pToe.y);
            shoeGrad.addColorStop(0, "#ffffff");
            shoeGrad.addColorStop(0.5, "#cbd5e1");
            shoeGrad.addColorStop(1, "#64748b");
            ctx.fillStyle = shoeGrad;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(pHeel.x - 6.5 * pHeel.scale, pHeel.y + 2);
            ctx.lineTo(pHeel.x + 6.5 * pHeel.scale, pHeel.y + 2);
            ctx.lineTo(pToe.x + 6.5 * pToe.scale, pToe.y + 3);
            ctx.lineTo(pToe.x - 6.5 * pToe.scale, pToe.y + 3);
            ctx.closePath();
            ctx.fillStyle = "#1e293b";
            ctx.fill();
            ctx.strokeStyle = "rgba(100, 116, 139, 0.4)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        });
      };

      draw3DShoe(lFoot, "L");
      draw3DShoe(rFoot, "R");

      // 7. Dynamic Arm swings
      const leftShoulder = { x: -34, y: 16, z: 0 };
      const rightShoulder = { x: 34, y: 16, z: 0 };

      const lArmZ = 18 * Math.sin(walkPhase + Math.PI); 
      const rArmZ = 18 * Math.sin(walkPhase);

      const lElbow = { x: -44, y: 38, z: lArmZ * 0.6 };
      const lHand = { x: -48, y: 58, z: lArmZ };

      let rElbow = { x: 44, y: 38, z: rArmZ * 0.6 };
      let rHand = { x: 48, y: 58, z: rArmZ };

      if (isWaving) {
        // High waving hand animation! Raise shoulder level, elbow lifted outwards, hand waving dynamically in X and Z
        rElbow = { x: 48, y: -2, z: 4 };
        rHand = { 
          x: 54 + 14 * Math.sin(clockTime * 0.22), 
          y: -24, 
          z: 8 * Math.cos(clockTime * 0.22) 
        };
      }

      draw3DCylinder(leftShoulder, lElbow, 6.2, 5.0, "#e2e8f0", "#ffffff");
      draw3DCylinder(lElbow, lHand, 5.0, 4.2, "#cbd5e1", "#ffffff");

      draw3DCylinder(rightShoulder, rElbow, 6.2, 5.0, "#e2e8f0", "#ffffff");
      draw3DCylinder(rElbow, rHand, 5.0, 4.2, "#cbd5e1", "#ffffff");

      const draw3DClaw = (handPos: Point3D) => {
        const hProj = project(handPos);
        tasks.push({
          depth: hProj.zDepth - 1,
          draw: () => {
            ctx.beginPath();
            ctx.arc(hProj.x, hProj.y, 4.5 * hProj.scale, 0, Math.PI * 2);
            ctx.fillStyle = "#334155";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(hProj.x - 2 * hProj.scale, hProj.y + 2 * hProj.scale, 2 * hProj.scale, 0, Math.PI * 2);
            ctx.arc(hProj.x + 2 * hProj.scale, hProj.y + 2 * hProj.scale, 2 * hProj.scale, 0, Math.PI * 2);
            ctx.fillStyle = "#cbd5e1";
            ctx.fill();
          }
        });
      };

      draw3DClaw(lHand);
      draw3DClaw(rHand);

      // Sort and Draw all Painters Algorithm Tasks Back-To-Front!
      tasks.sort((a, b) => b.depth - a.depth);
      tasks.forEach(t => t.draw());
    };

    // Helper rounded rect path builder
    const getRoundedRectPath3D = (cx: number, cy: number, cz: number, width: number, height: number, radius: number) => {
      const path: Point3D[] = [];
      const steps = 5;
      
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * (Math.PI / 2) - Math.PI / 2;
        path.push({
          x: cx + width / 2 - radius + radius * Math.cos(angle),
          y: cy - height / 2 + radius + radius * Math.sin(angle),
          z: cz
        });
      }
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * (Math.PI / 2);
        path.push({
          x: cx + width / 2 - radius + radius * Math.cos(angle),
          y: cy + height / 2 - radius + radius * Math.sin(angle),
          z: cz
        });
      }
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * (Math.PI / 2) + Math.PI / 2;
        path.push({
          x: cx - width / 2 + radius + radius * Math.cos(angle),
          y: cy + height / 2 - radius + radius * Math.sin(angle),
          z: cz
        });
      }
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * (Math.PI / 2) + Math.PI;
        path.push({
          x: cx - width / 2 + radius + radius * Math.cos(angle),
          y: cy - height / 2 + radius + radius * Math.sin(angle),
          z: cz
        });
      }
      return path;
    };

    // Helper cylinders drawer
    const draw3DCylinder = (A: Point3D, B: Point3D, rA: number, rB: number, baseColor: string, highlightColor: string) => {
      const steps = 16;
      const points: { proj: any; radius: number; zDepth: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const p3d = {
          x: A.x * (1 - t) + B.x * t,
          y: A.y * (1 - t) + B.y * t,
          z: A.z * (1 - t) + B.z * t
        };
        const proj = project(p3d);
        const radius = (rA * (1 - t) + rB * t) * proj.scale;
        points.push({ proj, radius, zDepth: proj.zDepth });
      }

      points.sort((a, b) => b.zDepth - a.zDepth);

      points.forEach(({ proj, radius }) => {
        const grad = ctx.createRadialGradient(
          proj.x - radius * 0.35, proj.y - radius * 0.35, radius * 0.05,
          proj.x, proj.y, radius
        );
        grad.addColorStop(0, highlightColor); 
        grad.addColorStop(0.35, baseColor); 
        grad.addColorStop(1, "rgba(10, 15, 26, 0.9)"); 
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });
    };

    // Helper leg spring coils drawer
    const draw3DSpring = (A: Point3D, B: Point3D, radius: number, wireRadius: number, loops: number) => {
      const steps = 70;
      const points: { proj: any; r: number; zDepth: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const w = loops * 2 * Math.PI * t;
        
        const base = {
          x: A.x * (1 - t) + B.x * t,
          y: A.y * (1 - t) + B.y * t,
          z: A.z * (1 - t) + B.z * t
        };

        const coiled = {
          x: base.x + radius * Math.cos(w),
          y: base.y,
          z: base.z + radius * Math.sin(w)
        };

        const proj = project(coiled);
        points.push({ proj, r: wireRadius * proj.scale, zDepth: proj.zDepth });
      }

      points.sort((a, b) => b.zDepth - a.zDepth);

      points.forEach(({ proj, r }) => {
        const grad = ctx.createRadialGradient(
          proj.x - r * 0.3, proj.y - r * 0.3, r * 0.1,
          proj.x, proj.y, r
        );
        grad.addColorStop(0, "#cbd5e1"); 
        grad.addColorStop(0.4, "#1e293b"); 
        grad.addColorStop(1, "#020617"); 
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });
    };

    const runFrame = () => {
      if (isPlaying) {
        // Smoothly accelerate rotation temporarily during the wave sequence to complete a full 360° spin!
        autoAngle += spinActive ? 0.058 : rotationSpeed;
      }
      draw3DRobotModel();
      animationId = requestAnimationFrame(runFrame);
    };

    runFrame();

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || 380;
      height = canvas.height = canvas.parentElement?.clientHeight || 420;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isPlaying, rotationSpeed, yaw, pitch, currentMood, isWaving, spinActive]);

  // Handle manual drag rotation over the 3D EduBot model!
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;
    
    // Rotate in yaw & pitch based on drag trajectory
    setYaw(prev => prev + deltaX * 0.015);
    setPitch(prev => Math.max(-0.6, Math.min(0.6, prev + deltaY * 0.012)));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  const resetManualRotation = () => {
    setYaw(0);
    setPitch(-0.12);
  };

  return (
    <div 
      id="three-d-robot-container"
      className="relative w-full max-w-sm bg-slate-950/90 border border-indigo-500/15 backdrop-blur-md rounded-2xl p-4 flex flex-col justify-between shadow-2xl z-10 transition-transform duration-300 hover:scale-[1.01]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        handleMouseUpOrLeave();
      }}
    >
      {/* Upper info telemetry label banner */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50 animate-ping"></span>
          <span className="text-cyan-400 font-bold">EduBot_V4.1_Core</span>
        </div>
        <span className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 px-2 py-0.5 rounded-md font-mono font-black tracking-wider uppercase">
          Interactive 3D Render
        </span>
      </div>

      {/* Robot Speech Bubble */}
      <div className="mt-3.5 bg-slate-900/95 border border-indigo-500/10 p-3 rounded-xl text-[11px] text-slate-300 leading-normal relative min-h-[54px] flex flex-col gap-1.5 shadow-lg group transition-colors hover:border-cyan-500/20">
        {/* Floating Wave & Say Hi button overlay */}
        <button 
          onClick={handleWaveAndSayHi}
          className="absolute -top-3.5 right-3 bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 text-[9px] font-black tracking-widest uppercase px-3 py-1 rounded-full shadow-lg transition-all active:scale-95 flex items-center gap-1 cursor-pointer hover:shadow-cyan-500/20 hover:-translate-y-0.5"
          title="Trigger robot wave, friendly education tip, and 360° spin"
        >
          <Sparkles className="w-2.5 h-2.5 shrink-0 animate-bounce" />
          <span>WAVE & SAY HI 👋</span>
        </button>

        <div className="flex items-start gap-2.5 mt-1.5">
          <Sparkles className="text-cyan-400 w-3.5 h-3.5 shrink-0 mt-0.5 animate-pulse" />
          <p className="flex-1 font-sans text-slate-200 font-medium">{edubotTip}</p>
        </div>

        {/* Dynamic Voice Equilizer visual representation */}
        {isSpeaking && (
          <div className="flex items-end justify-center gap-0.5 h-4 my-1 bg-slate-950/40 py-1 rounded border border-slate-800/40">
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.4s_infinite_alternate]" style={{ height: "4px" }}></span>
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.31s_infinite_alternate]" style={{ height: "12px" }}></span>
            <span className="w-1 bg-sky-500 rounded-full animate-[pulse_0.47s_infinite_alternate]" style={{ height: "8px" }}></span>
            <span className="w-1 bg-sky-500 rounded-full animate-[pulse_0.22s_infinite_alternate]" style={{ height: "14px" }}></span>
            <span className="w-1 bg-indigo-500 rounded-full animate-[pulse_0.38s_infinite_alternate]" style={{ height: "6px" }}></span>
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.42s_infinite_alternate]" style={{ height: "10px" }}></span>
            <span className="w-1 bg-sky-400 rounded-full animate-[pulse_0.29s_infinite_alternate]" style={{ height: "13px" }}></span>
            <span className="w-1 bg-indigo-400 rounded-full animate-[pulse_0.35s_infinite_alternate]" style={{ height: "5px" }}></span>
          </div>
        )}

        {/* Futuristic Voice Customization Panel */}
        <div className="border-t border-slate-800/50 pt-2 pb-0.5 mt-1 flex flex-col gap-2">
          {/* Voice select grid */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[8px] uppercase tracking-widest font-mono text-slate-400">Voice Persona</span>
            <div className="flex bg-slate-950/80 rounded border border-slate-800 p-0.5 gap-0.5 max-w-[210px] w-full justify-between">
              {(["lecturer", "cyborg", "buddy", "assistant"] as const).map((profile) => (
                <button
                  key={profile}
                  onClick={() => setVocalProfile(profile)}
                  className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold transition-all cursor-pointer flex-1 text-center ${
                    vocalProfile === profile
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                  title={`Switch voice to ${profile}`}
                >
                  {profile.substring(0, 4)}
                </button>
              ))}
            </div>
          </div>

          {/* Voice fine-tuning sliders */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950/40 p-1.5 rounded border border-slate-800/40">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                <span>Vocal Pitch</span>
                <span className="text-cyan-400 font-bold">{vocalPitch.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={vocalPitch}
                onChange={(e) => setVocalPitch(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                <span>Vocal Speed</span>
                <span className="text-cyan-400 font-bold">{vocalRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.7"
                step="0.05"
                value={vocalRate}
                onChange={(e) => setVocalRate(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[8px] font-mono text-slate-450">
            <span className="flex items-center gap-1 leading-none">
              <input
                type="checkbox"
                id="isSynthEnabled"
                checked={isSynthEnabled}
                onChange={(e) => setIsSynthEnabled(e.target.checked)}
                className="accent-cyan-500 cursor-pointer"
              />
              <label htmlFor="isSynthEnabled" className="cursor-pointer select-none">Sync cyber-beeps overlay</label>
            </span>
            <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wider">Dual Osc Synthesis</span>
          </div>
        </div>

        {/* Audio control status and micro synthesizers controls */}
        <div className="flex items-center justify-between border-t border-slate-800/60 pt-1.5 mt-0.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[8px] uppercase tracking-widest font-mono text-slate-400">Vocalizer State</span>
            {isSpeaking ? (
              <div className="flex items-center gap-0.5 h-3 px-1 ml-1" title="Speaking message aloud">
                <span className="w-0.5 h-2.5 bg-cyan-400 rounded-full animate-[pulse_0.7s_infinite_alternate]"></span>
                <span className="w-0.5 h-3.5 bg-cyan-400 rounded-full animate-[pulse_0.5s_infinite_alternate_0.1s]"></span>
                <span className="w-0.5 h-1.5 bg-cyan-400 rounded-full animate-[pulse_0.6s_infinite_alternate_0.2s]"></span>
              </div>
            ) : (
              <span className="text-[8px] text-emerald-400 font-mono font-bold tracking-wide">● TRANSMISSION ONLINE</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (isSpeaking) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                } else {
                  speakMessage(edubotTip);
                }
              }}
              className="px-2 py-0.5 rounded bg-slate-950/60 hover:bg-slate-950 text-[9px] font-mono text-cyan-400 flex items-center gap-1 border border-slate-800/80 cursor-pointer transition-colors"
              title={isSpeaking ? "Pause speak out loud" : "Speak message out loud"}
            >
              <Volume2 className="w-2.5 h-2.5 shrink-0" />
              <span>{isSpeaking ? "STOP" : "SPEAK"}</span>
            </button>

            <button
              onClick={() => {
                const currentMute = !voiceMuted;
                setVoiceMuted(currentMute);
                if (currentMute) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
              }}
              className="p-1 rounded bg-slate-950/60 hover:bg-slate-950 text-slate-400 border border-slate-800/80 cursor-pointer transition-colors"
              title={voiceMuted ? "Unmute vocalizer" : "Mute vocalizer"}
            >
              {voiceMuted ? <VolumeX className="w-2.5 h-2.5 text-rose-400" /> : <Volume2 className="w-2.5 h-2.5 text-emerald-400" />}
            </button>
          </div>
        </div>

        <div className="absolute -bottom-1.5 left-8 w-2.5 h-2.5 bg-slate-900 border-r border-b border-indigo-500/10 rotate-45"></div>
      </div>

      {/* Main 3D Canvas stage */}
      <div className="relative h-[240px] md:h-[260px] w-full mt-2 cursor-grab active:cursor-grabbing">
        <canvas 
          ref={canvasRef} 
          className="w-full h-full block" 
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
        />
        
        {/* Helper overlay instructions */}
        <div className="absolute right-2 bottom-2 bg-slate-900/80 border border-slate-800/60 text-[9px] text-slate-400 tracking-wider font-mono uppercase px-2 py-1 rounded select-none pointer-events-none">
          Drag to spin 3D
        </div>
      </div>

      {/* Interface Mood buttons & continuous spin toggle */}
      <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-900 space-y-3 mt-1 shadow-inner">
        
        {/* Mood select and telemetry switcher */}
        <div className="grid grid-cols-5 gap-1">
          {(["engaged", "curious", "spark", "analyzing", "wave"] as const).map((mood) => (
            <button
              key={mood}
              onClick={() => {
                setCurrentMood(mood);
                if (mood === "wave") {
                  handleWaveAndSayHi();
                } else if (mood === "analyzing") {
                  setActiveDiagnostic("Latency: 4ms | Accuracy: 99.8%");
                } else if (mood === "spark") {
                  setActiveDiagnostic("Engine State: Active Sparkles Mode");
                } else {
                  setActiveDiagnostic("Academic Assist module fully operational");
                }
              }}
              className={`py-1 rounded text-[9px] font-semibold text-center transition-all cursor-pointer truncate uppercase ${
                currentMood === mood
                  ? "bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 shadow shadow-cyan-550/20"
                  : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {mood}
            </button>
          ))}
        </div>

        {/* 3D Action controllers */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-800/60 pt-2.5">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1 px-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded font-bold text-[10px] text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
              title={isPlaying ? "Pause Automatic Rotation" : "Play Automatic Rotation"}
            >
              {isPlaying ? <Pause size={10} className="text-cyan-400" /> : <Play size={10} className="text-emerald-400" />}
              <span>{isPlaying ? "Pause" : "Spin"}</span>
            </button>

            <button
              onClick={resetManualRotation}
              className="p-1 px-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-400 hover:text-slate-250 transition-colors cursor-pointer"
              title="Reset 3D camera angles"
            >
              <RotateCcw size={10} />
            </button>
          </div>

          {/* Rotation speed slider */}
          <div className="flex items-center gap-1.5 flex-1 max-w-[130px]">
            <span className="text-[9px] text-slate-400 uppercase font-mono tracking-widest shrink-0">Speed</span>
            <input
              type="range"
              min="0"
              max="0.04"
              step="0.004"
              value={rotationSpeed}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setRotationSpeed(val);
                if (val > 0) setIsPlaying(true);
              }}
              className="w-full accent-cyan-500 h-1 bg-slate-850 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Diagnostic system info metrics footer */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-slate-800/50">
          <div className="truncate shrink">
            <span className="text-[9px] text-slate-450 uppercase tracking-wider block font-bold leading-none">Diagnostic Metrics</span>
            <span className="text-slate-200 mt-1 block truncate font-semibold leading-none">{activeDiagnostic}</span>
          </div>
          <Compass className="text-cyan-400 w-4 h-4 shrink-0 animate-spin-slow ml-2" style={{ animationDuration: "12s" }} />
        </div>
      </div>
    </div>
  );
}
