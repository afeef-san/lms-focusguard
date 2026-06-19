/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Lecture, StudentFocusLog } from "../types";
import {
  Camera,
  CameraOff,
  Activity,
  Maximize2,
  Minimize2,
  Minus,
  X,
  FileText,
  MessageSquare,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Send,
  Eye,
  Settings,
  HelpCircle,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Users,
  Tv
} from "lucide-react";

interface StudentClassroomProps {
  lecture: Lecture;
  onExit: () => void;
  onSaveNotes: (courseId: string, notesSize: number) => void;
  onUpdateTelemetry?: (gaze: number, activity: number, overall: number, tabSwitches: number, afkCount: number) => void;
}

export default function StudentClassroom({ lecture, onExit, onSaveNotes, onUpdateTelemetry }: StudentClassroomProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Video Conference Instructor / Classmates States
  const [isInstructorActive, setIsInstructorActive] = useState(true);
  const [classmates, setClassmates] = useState([
    { id: "cm1", name: "Farah Anis", avatar: "FA", isCamOn: true, isSpeaking: false },
    { id: "cm2", name: "Ahmad Irfan", avatar: "AI", isCamOn: false, isSpeaking: false },
    { id: "cm3", name: "Siti Khadijah", avatar: "SK", isCamOn: true, isSpeaking: true },
    { id: "cm4", name: "Chong Wei", avatar: "CW", isCamOn: true, isSpeaking: false },
  ]);

  const handleToggleClassmateCamera = (id: string) => {
    setClassmates(prev =>
      prev.map(c => (c.id === id ? { ...c, isCamOn: !c.isCamOn } : c))
    );
  };

  // Focus Vector State Variables (Weighted: 40/30/30)
  const [gazeScore, setGazeScore] = useState(92);
  const [activityScore, setActivityScore] = useState(78);
  const [tabFocused, setTabFocused] = useState(true);
  const [overallScore, setOverallScore] = useState(84);

  // Background processed telemetry counts
  const [tabSwitchesCount, setTabSwitchesCount] = useState(0);
  const [afkCount, setAfkCount] = useState(0);

  // UI Interactive States
  const [activeTab, setActiveTab] = useState<"notes" | "chat" | "diagnose">("notes");
  const [notes, setNotes] = useState("");
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string; time: string; isUser?: boolean }[]>([
    { sender: "Lecturer", text: "Welcome class to today's active session. Remember that FocusGuard processes your eye alignments locally.", time: "10:04 AM" },
    { sender: "Suriati binti Zainuddin", text: "Can we review the local WebAssembly logic listed in Slide 2?", time: "10:06 AM" },
  ]);
  const [newMsg, setNewMsg] = useState("");
  const [anomalyLogs, setAnomalyLogs] = useState<StudentFocusLog[]>([]);
  const [fullScreenVideo, setFullScreenVideo] = useState<{ type: 'instructor' | 'self' | 'classmate'; id?: string; name: string; avatar?: string } | null>(null);
  const [isSlideFullScreen, setIsSlideFullScreen] = useState(false);
  const [isScreenShared, setIsScreenShared] = useState(false);
  const [shareConfig, setShareConfig] = useState<{ windowType: "entire" | "tab" | "window"; source: string } | null>(null);
  const [showShareMenu, setShowShareMenu] = useState(false);

  // Refs for camera video and canvas HUD drawing
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Track system inputs to elevate Activity Scores
  const lastActivityTime = useRef<number>(Date.now());
  const activityTicker = useRef<NodeJS.Timeout | null>(null);

  // Active Lecture slides count
  const currentSlide = lecture.slides[activeSlideIndex] || { title: "", content: "", id: 1 };

  // Listen for active keys & tab changes to trigger true real-time calculations
  useEffect(() => {
    // 1. Tab Focus state (Screen Focus 30%)
    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === "visible";
      setTabFocused(isVisible);

      if (!isVisible) {
        setTabSwitchesCount((prev) => prev + 1);
        addAnomalyLog("Tab Switched (Screen Focus Lost)", 0, 0, false);
      } else {
        addAnomalyLog("Tab Restored", gazeScore, activityScore, true);
      }
    };

    // 2. Activity state (Activity Tracking 30%)
    const handleUserInteraction = () => {
      lastActivityTime.current = Date.now();
      setActivityScore((prev) => {
        const next = Math.min(100, prev + 8);
        return next;
      });
    };

    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("keydown", handleUserInteraction);
    window.addEventListener("mousemove", handleUserInteraction);
    window.addEventListener("click", handleUserInteraction);

    // Keep decreasing Activity Score in background if inactive
    activityTicker.current = setInterval(() => {
      const elapsed = Date.now() - lastActivityTime.current;
      if (elapsed > 4000) {
        // user inactive for 4 seconds, slowly drop it
        setActivityScore((prev) => {
          const next = Math.max(10, prev - Math.floor(elapsed / 2500));
          if (next === 30) {
            setAfkCount((prev) => prev + 1);
            addAnomalyLog("Low Activity Vector detected (Potential AFK)", gazeScore, next, tabFocused);
          }
          return next;
        });
      }
    }, 1500);

    return () => {
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("keydown", handleUserInteraction);
      window.removeEventListener("mousemove", handleUserInteraction);
      window.removeEventListener("click", handleUserInteraction);
      if (activityTicker.current) clearInterval(activityTicker.current);
    };
  }, [gazeScore, activityScore, tabFocused]);

  // Generates organic minor gaze fluctuations in the background to represent live eye-tracking
  useEffect(() => {
    const timer = setInterval(() => {
      setGazeScore((prev) => {
        // Drift organically between 82% and 98%
        const drift = (Math.random() - 0.5) * 5;
        const next = Math.max(82, Math.min(98, Math.round(prev + drift)));
        return next;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  // Overall Score Calculation (40% Gaze, 30% Activity, 30% Tab)
  useEffect(() => {
    const tabWeight = tabFocused ? 100 : 0;
    const computedOverall = Math.round(gazeScore * 0.4 + activityScore * 0.3 + tabWeight * 0.3);
    setOverallScore(computedOverall);

    if (onUpdateTelemetry) {
      onUpdateTelemetry(gazeScore, activityScore, computedOverall, tabSwitchesCount, afkCount);
    }
  }, [gazeScore, activityScore, tabFocused, tabSwitchesCount, afkCount]);

  // Handle active webcam requests
  useEffect(() => {
    if (isCameraOn) {
      navigator.mediaDevices
        .getUserMedia({ video: { width: 320, height: 240 } })
        .then((stream) => {
          setCameraStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        })
        .catch((err) => {
          console.warn("Camera hardware blocked or unavailable:", err);
          setIsCameraOn(false);
          // Run safely under passive background simulation models without intrusive alert modals inside iframes
        });
    } else {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        setCameraStream(null);
      }
    }

    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCameraOn]);

  // Canvas HUD overlay render loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let localAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isCameraOn && videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        // Draw standard camera background feed with styling filters
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1); // mirror
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        // 1. Draw glowing HUD technical target lock overlay over the camera
        ctx.strokeStyle = "rgba(16, 185, 129, 0.5)"; // emerald outline
        ctx.lineWidth = 1.5;
        ctx.strokeRect(40, 30, canvas.width - 80, canvas.height - 60);

        // Grid lines
        ctx.strokeStyle = "rgba(16, 185, 129, 0.15)";
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        // Simulated Local Landmark coordinates mapped organically to the facial grid
        localAngle += 0.04;
        const centerX = canvas.width / 2 + Math.sin(localAngle * 1.5) * 8;
        const centerY = canvas.height / 2 + Math.cos(localAngle) * 5;

        // Eye coordinates (Left & Right lock target grids)
        const leftEyeX = centerX - 35;
        const rightEyeX = centerX + 35;
        const eyeY = centerY - 15;

        ctx.strokeStyle = "rgba(16, 185, 129, 0.85)"; // active eye-lock
        ctx.lineWidth = 1;

        // Draw left eye reticle
        ctx.beginPath();
        ctx.arc(leftEyeX, eyeY, 8, 0, Math.PI * 2);
        ctx.stroke();
        // Inner pupil scanning cross
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 12, eyeY); ctx.lineTo(leftEyeX + 12, eyeY);
        ctx.moveTo(leftEyeX, eyeY - 12); ctx.lineTo(leftEyeX, eyeY + 12);
        ctx.stroke();

        // Draw right eye reticle
        ctx.beginPath();
        ctx.arc(rightEyeX, eyeY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rightEyeX - 12, eyeY); ctx.lineTo(rightEyeX + 12, eyeY);
        ctx.moveTo(rightEyeX, eyeY - 12); ctx.lineTo(rightEyeX, eyeY + 12);
        ctx.stroke();

        // Draw Face Tracking Bounds box
        ctx.strokeStyle = "#a855f7"; // purple grid lock
        ctx.strokeRect(centerX - 60, centerY - 45, 120, 110);

        // Tech tag label
        ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
        ctx.fillRect(centerX - 60, centerY - 65, 120, 20);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText("ALIGNMENT: LOCKED", centerX, centerY - 52);

        // Wave tracking stability line at the bottom
        ctx.strokeStyle = "rgba(16, 185, 129, 0.9)";
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        for (let x = 0; x < canvas.width; x += 5) {
          const y = canvas.height - 25 + Math.sin(x * 0.08 + localAngle * 3) * 6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

      } else {
        // SIMULATION MODE: Draw an elegant vector abstract face radar representation
        ctx.fillStyle = "#0f172a"; // Deep midnight
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Technical radar concentric circular shapes
        localAngle += 0.03;
        ctx.strokeStyle = "rgba(168, 85, 247, 0.3)"; // purple circle rings
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 70, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 40, 0, Math.PI * 2);
        ctx.stroke();

        // Radar hand scanning
        const scanX = canvas.width / 2 + Math.cos(localAngle) * 70;
        const scanY = canvas.height / 2 + Math.sin(localAngle) * 70;
        ctx.strokeStyle = "rgba(168, 85, 247, 0.6)";
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, canvas.height / 2);
        ctx.lineTo(scanX, scanY);
        ctx.stroke();

        // Grid mesh
        ctx.strokeStyle = "rgba(15, 118, 110, 0.15)";
        for (let idx = 0; idx < canvas.width; idx += 20) {
          ctx.beginPath(); ctx.moveTo(idx, 0); ctx.lineTo(idx, canvas.height); ctx.stroke();
        }
        for (let idy = 0; idy < canvas.height; idy += 20) {
          ctx.beginPath(); ctx.moveTo(0, idy); ctx.lineTo(canvas.width, idy); ctx.stroke();
        }

        // Draw HUD simulated Pupil Nodes
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        ctx.fillStyle = "rgba(16, 185, 129, 0.3)";
        ctx.beginPath(); ctx.arc(cx - 30, cy - 10, 15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 30, cy - 10, 15, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "#10b981"; // Pupils
        const driftX = Math.sin(localAngle * 1.5) * 6;
        ctx.beginPath(); ctx.arc(cx - 30 + driftX, cy - 10, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 30 + driftX, cy - 10, 5, 0, Math.PI * 2); ctx.fill();

        // Outline bounds
        ctx.strokeStyle = "#10b981";
        ctx.strokeRect(cx - 50, cy - 25, 40, 30);
        ctx.strokeRect(cx + 10, cy - 25, 40, 30);

        ctx.fillStyle = "rgba(168, 85, 247, 0.15)";
        ctx.fillRect(10, 10, 120, 18);
        ctx.fillStyle = "#d8b4fe";
        ctx.font = "xxs monospace";
        ctx.font = "8px sans-serif";
        ctx.fillText("LOCAL EYE-GAZE PASSIVE SIMULATOR", 15, 22);
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isCameraOn]);

  // Adjust gaze index based on active slide triggers or manual actions
  const slideProgress = (action: "next" | "prev") => {
    let nextIndex = activeSlideIndex;
    if (action === "next" && activeSlideIndex < lecture.slides.length - 1) {
      nextIndex = activeSlideIndex + 1;
    } else if (action === "prev" && activeSlideIndex > 0) {
      nextIndex = activeSlideIndex - 1;
    }
    setActiveSlideIndex(nextIndex);

    // Gaze adjusts when shifting slide topics (brain adaptation)
    setGazeScore((prev) => {
      const next = Math.max(50, Math.round(92 - Math.random() * 15));
      if (next < 70) {
        addAnomalyLog("Focus Shift Drop on Topic change", next, activityScore, tabFocused);
      }
      return next;
    });
  };

  const addAnomalyLog = (flag: string, gaze: number, act: number, state: boolean) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const overall = Math.round(gaze * 0.4 + act * 0.3 + (state ? 100 : 0) * 0.3);
    const newLog: StudentFocusLog = {
      timestamp,
      gazeScore: gaze,
      activityScore: act,
      tabFocused: state,
      overallScore: overall,
      eventFlag: flag,
    };
    setAnomalyLogs((prev) => [newLog, ...prev.slice(0, 15)]);
  };

  const handleSendMessage = () => {
    if (!newMsg.trim()) return;
    const msg = {
      sender: "Me (Student)",
      text: newMsg.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isUser: true,
    };
    setChatMessages((prev) => [...prev, msg]);
    setNewMsg("");

    // Typing in chat raises Activity score substantially!
    setActivityScore((prev) => Math.min(100, prev + 15));
  };

  const triggerGazeDriftExperiment = () => {
    // Allows student to simulate look-away to watch HUD respond!
    const targetGaze = Math.round(30 + Math.random() * 20);
    setGazeScore(targetGaze);
    addAnomalyLog("Manual Eye-Gaze Drift Test triggered", targetGaze, activityScore, tabFocused);
  };

  const resetGazeAlignment = () => {
    setGazeScore(96);
    addAnomalyLog("Recalibrated & Gaze Lock Aligned", 96, activityScore, tabFocused);
  };

  const handleSaveWorkspaceNotes = () => {
    onSaveNotes(lecture.courseId, notes.length);
    alert("Lecture scratchpad notes compiled & synchronized to Instructor portfolio successfully.");
  };

  if (isMinimized) {
    return (
      <div 
        id="minimized-stream-hud"
        className="fixed bottom-6 right-6 w-96 bg-slate-950 border border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.55)] z-[9999] p-4 text-white overflow-hidden flex flex-col space-y-3.5 border-t-4 border-t-indigo-550 transition-all font-sans select-none"
      >
        {/* Minimized Header */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-400">
              Session Live (Minimized)
            </span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <button
              onClick={() => setIsMinimized(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              title="Maximize Stream"
              id="pip-maximize-btn"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onExit}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-md transition-colors cursor-pointer"
              title="Exit Stream & Go to Cabin"
              id="pip-close-btn"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Minimized Body / Current Slide Preview */}
        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
          <div className="flex justify-between items-center text-[10px] font-mono text-indigo-400 font-bold mb-1">
            <span>CURRENT SLIDE STATE {activeSlideIndex + 1}/{lecture.slides.length}</span>
            <span className="text-[9px] text-slate-500">{lecture.courseId.toUpperCase()}</span>
          </div>
          <h4 className="text-sm font-bold text-slate-100 truncate">
            {currentSlide.title || "No slide content active"}
          </h4>
          <p className="text-xxs text-slate-400 mt-1 line-clamp-2 italic leading-relaxed">
            {currentSlide.content || "Course interaction slides synced."}
          </p>

          {/* Quick Slide Navigation */}
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-800/40">
            <button
              disabled={activeSlideIndex === 0}
              onClick={() => setActiveSlideIndex(p => Math.max(0, p - 1))}
              className="px-2 py-1 bg-slate-850 hover:bg-slate-800 text-slate-300 disabled:opacity-40 rounded text-xxs font-mono flex items-center gap-0.5 cursor-pointer"
            >
              <ChevronLeft className="w-3 h-3" /> Prev
            </button>
            <span className="text-xxs font-mono text-slate-400">
              Slide {activeSlideIndex + 1}
            </span>
            <button
              disabled={activeSlideIndex === lecture.slides.length - 1}
              onClick={() => setActiveSlideIndex(p => Math.min(lecture.slides.length - 1, p + 1))}
              className="px-2 py-1 bg-slate-850 hover:bg-slate-800 text-slate-300 disabled:opacity-40 rounded text-xxs font-mono flex items-center gap-0.5 cursor-pointer"
            >
              Next <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Compliant telemetry trackers in miniature */}
        <div className="grid grid-cols-3 gap-2">
          <div className="px-2 py-1.5 bg-slate-900 border border-slate-800/60 rounded-md text-center">
            <span className="block text-[8px] font-mono text-slate-500 uppercase leading-none">Gaze Lock</span>
            <span className={`text-xs font-mono font-bold inline-block mt-1 ${gazeScore > 80 ? "text-emerald-400" : "text-rose-400"}`}>
              {gazeScore}%
            </span>
          </div>
          <div className="px-2 py-1.5 bg-slate-900 border border-slate-800/60 rounded-md text-center">
            <span className="block text-[8px] font-mono text-slate-500 uppercase leading-none">Activity</span>
            <span className={`text-xs font-mono font-bold inline-block mt-1 ${activityScore > 70 ? "text-emerald-400" : "text-amber-400"}`}>
              {activityScore}%
            </span>
          </div>
          <div className="px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-md text-center">
            <span className="block text-[8px] font-mono text-slate-450 uppercase leading-none text-indigo-400">Compliance</span>
            <span className="text-xs font-mono font-bold inline-block mt-1 text-slate-100">
              {overallScore}%
            </span>
          </div>
        </div>

        {/* Compact quick utilities row */}
        <div className="flex items-center justify-between text-xxs text-slate-400 font-sans px-1">
          <button
            onClick={resetGazeAlignment}
            className="text-indigo-455 hover:text-indigo-300 font-mono flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-indigo-500 flex-shrink-0" /> Recalibrate Gaze
          </button>
          <span className="text-slate-500">Workspace Active Below</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9998] flex items-center justify-center p-4">
      <div 
        id="lecture-floating-window"
        className="w-full max-w-7xl bg-slate-900 border-2 border-slate-700/60 rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden max-h-[92vh] transition-all text-slate-100"
      >
        {/* WINDOW CHROME / STREAM HEADER */}
        <div className="bg-slate-950 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 text-white select-none shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div>
              <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest block leading-tight">
                SECURE MQA SYNC INTERACTION CABIN
              </span>
              <h2 className="text-base font-bold text-slate-100 font-sans tracking-tight truncate max-w-sm md:max-w-xl">
                {lecture.title}
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800/80">
              <Sparkles className="w-3 h-3 text-indigo-400" /> FocusGuard On-Device Audit Loop Active
            </span>
            <button
              onClick={() => setIsMinimized(true)}
              className="px-3 py-1.5 bg-slate-850 text-slate-200 hover:bg-slate-800 text-xs font-mono font-bold rounded-lg border border-slate-700 hover:border-slate-650 transition-colors cursor-pointer flex items-center gap-1"
              title="Minimize to Picture-in-Picture"
              id="chrome-minimize-btn"
            >
              <Minus className="w-3.5 h-3.5 text-slate-400" /> Minimize Stream
            </button>
            <button
              onClick={onExit}
              className="px-3 py-1.5 bg-red-650 text-white hover:bg-red-700 text-xs font-mono font-bold rounded-lg border border-red-550 transition-colors cursor-pointer flex items-center gap-1"
              id="chrome-close-btn"
            >
              <X className="w-3.5 h-3.5" /> End & Return to Cabin
            </button>
          </div>
        </div>

        {/* SCROLLABLE INTERACTIVE PLAYGROUND BODY */}
        <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(92vh-75px)] text-slate-800 bg-slate-50 relative">
          <div className="space-y-6">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT COLUMN: ACTIVE LECTURE SLIDES (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl flex flex-col overflow-hidden border border-slate-800 shadow-xl relative min-h-[460px]" id="slide-presentation-screen">
            {/* Slide Header or Screen Share Header */}
            <div className="bg-slate-950/75 px-5 py-3 border-b border-white/[0.06] flex justify-between items-center text-xs font-mono">
              <div className="flex flex-col text-left">
                <span className={`font-bold uppercase ${isScreenShared ? 'text-purple-400' : 'text-slate-400'}`}>
                  {isScreenShared ? "STUDENT SCREEN SHARE" : "INSTRUCTOR SCREEN SHARE"}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-sans">
                  Current Presenter: <b className="text-white font-semibold">{isScreenShared ? "Mohammad Faizul (You)" : "Prof. Atiqah (Instructor)"}</b>
                </span>
              </div>
              <div className="flex items-center gap-2">
                {isScreenShared ? (
                  <span className="text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2.2 py-0.5 rounded text-xxs tracking-wider uppercase font-bold animate-pulse">
                    SHARING: {shareConfig?.source || "STUDENT VIEWPORT"}
                  </span>
                ) : (
                  <span className="text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.2 py-0.5 rounded text-xxs tracking-wider uppercase font-bold">
                    SHARING: LECTURE SLIDES
                  </span>
                )}
                <button
                  id="slide-fullscreen-btn"
                  type="button"
                  onClick={() => setIsSlideFullScreen(true)}
                  className="px-2 py-0.5 rounded bg-purple-650 hover:bg-purple-700 hover:text-white text-purple-200 border border-purple-500/20 transition-all font-mono text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" /> Full Screen
                </button>
              </div>
            </div>

            {/* Slide Body Content OR Screen Share Body Content */}
            {isScreenShared ? (
              <div className="p-8 flex-grow flex flex-col justify-center space-y-6 text-slate-200">
                <div className="space-y-2">
                  <span className="text-xxs font-mono text-purple-400 uppercase tracking-widest block font-bold">
                    Mohammad Faizul Afeef Chew &bull; Active Outbound Stream
                  </span>
                  <h1 className="text-xl sm:text-2xl font-sans font-extrabold tracking-tight text-white leading-tight">
                    Broadcasting Your {shareConfig?.source || "Workspace"} Screen
                  </h1>
                  <p className="text-slate-400 text-xs leading-relaxed max-w-xl mx-auto font-sans">
                    Other students and Prof. Atiqah are currently viewing this buffer block stream. Your camera tracker continues to record gaze signals locally.
                  </p>
                </div>

                {shareConfig?.windowType === "entire" && (
                  <div className="w-full max-w-xl mx-auto flex flex-col justify-start bg-slate-950 p-4.5 rounded-xl border border-purple-500/20 font-sans text-left space-y-3.5">
                    <div className="flex justify-between items-center bg-slate-900 px-3.5 py-1.5 rounded-lg border border-slate-850 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-rose-450 font-bold">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        <span>REC: Desktop Live Broadcast</span>
                      </div>
                      <span className="text-slate-500">RES: 1920x1080 @ 60FPS</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-2 bg-slate-900 border border-slate-850 rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-slate-300">
                          <Activity className="w-3 h-3 text-purple-400" />
                          <span>UiTM Local Performance Monitor</span>
                        </div>
                        <div className="h-20 flex items-end gap-1.5 border-b border-slate-850 pb-1.5 pt-2">
                          <div className="flex-1 bg-purple-600/30 border border-purple-500/30 rounded-t h-[45%]" />
                          <div className="flex-1 bg-purple-600/40 border border-purple-500/40 rounded-t h-[65%]" />
                          <div className="flex-1 bg-purple-600/50 border border-purple-500/50 rounded-t h-[80%]" />
                          <div className="flex-1 bg-emerald-600/40 border border-emerald-500/30 rounded-t h-[75%]" />
                        </div>
                        <div className="flex justify-between text-[8px] font-mono text-slate-500">
                          <span>09:00 AM</span>
                          <span>10:30 AM (Current)</span>
                          <span>12:00 PM</span>
                        </div>
                      </div>
                      
                      <div className="bg-slate-900 border border-slate-850 rounded-lg p-3 flex flex-col justify-between text-left">
                        <div className="space-y-0.5">
                          <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">FocusGuard Hub</span>
                          <h4 className="text-xs font-bold text-slate-150">Optimal (98%)</h4>
                          <p className="text-[8.5px] text-slate-450 leading-relaxed font-sans">Eye alignment constant with presenter.</p>
                        </div>
                        <div className="text-[8px] font-mono text-slate-500 border-t border-slate-850/60 pt-1.5 block">
                          UID: UITM-6483-M
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {shareConfig?.windowType === "window" && (
                  <div className="w-full max-w-xl mx-auto flex flex-col justify-start bg-[#1e1e1e] p-4.5 rounded-xl border border-purple-500/20 font-mono text-left space-y-3.5 shadow-md">
                    <div className="flex justify-between items-center bg-slate-900/60 px-3.5 py-1.5 rounded-lg border border-slate-800 text-[10px]">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        <span className="truncate">VS Code Terminal - main.tsx</span>
                      </div>
                      <span className="text-slate-500 shrink-0">Node JS Engine</span>
                    </div>
                    
                    <div className="bg-slate-950 p-4 rounded-lg font-mono text-slate-350 text-[10px] leading-relaxed relative">
                      <div className="absolute right-3 top-3 text-[8px] text-slate-650 font-bold">// READ ONLY STREAM</div>
                      <span className="text-purple-400">import</span> {"{"} <span className="text-amber-300">FocusGuard</span>, <span className="text-amber-300">TelemetryCollector</span> {"}"} <span className="text-purple-400">from</span> <span className="text-emerald-405">"@uitm/focusguard"</span>;
                      <br />
                      <span className="text-purple-400">import</span> React <span className="text-purple-400">from</span> <span className="text-emerald-405">"react"</span>;
                      <br /><br />
                      <span className="text-slate-500">// Initialize local telemetry stream for compliance guard</span>
                      <br />
                      <span className="text-purple-400">const</span> <span className="text-blue-400">collector</span> = <span className="text-purple-400">new</span> <span className="text-teal-400">TelemetryCollector</span>({"{"}
                      <br />
                      &nbsp;&nbsp;<span className="text-slate-400">studentId</span>: <span className="text-emerald-405">"2026493214"</span>,
                      <br />
                      &nbsp;&nbsp;<span className="text-slate-400">roomNode</span>: <span className="text-emerald-405">"FSKM-LAB-602"</span>
                      <br />
                      {"}"});
                    </div>
                  </div>
                )}

                {shareConfig?.windowType === "tab" && (
                  <div className="w-full max-w-xl mx-auto flex flex-col justify-start bg-slate-950 p-4.5 rounded-xl border border-purple-500/20 font-sans text-left space-y-3.5">
                    <div className="flex justify-between items-center bg-slate-900 px-3.5 py-1.5 rounded-lg border border-slate-850 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span>Secure URL: https://portal.uitm.edu.my/grade-hub</span>
                      </div>
                      <span className="text-slate-500">TLS 1.3 Certified</span>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-850 rounded-lg p-4 space-y-3.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-[10px] font-mono font-bold text-slate-400 leading-none">FACULTY OF COMPUTER AND MATHEMATICAL SCIENCES</h4>
                          <p className="text-sm font-bold text-slate-100 mt-1.5">Bachelor of Science (Hons.) Intelligent Systems</p>
                        </div>
                        <span className="text-[9px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-900/30 font-bold shrink-0">GPA: 3.92</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-[10px]">
                        <div className="p-2.5 bg-slate-950/65 rounded-lg border border-slate-850">
                          <span className="text-slate-500 block text-[8px] uppercase">Registered Credits</span>
                          <span className="text-slate-200 font-bold block mt-0.5">18 Academic Units</span>
                        </div>
                        <div className="p-2.5 bg-slate-950/65 rounded-lg border border-slate-850">
                          <span className="text-slate-500 block text-[8px] uppercase">Internship Status</span>
                          <span className="text-emerald-400 font-bold block mt-0.5">Eligible / Pre-Approved</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 flex-grow flex flex-col justify-center space-y-6 text-slate-200">
                <div className="space-y-4">
                  <span className="text-xxs font-mono text-purple-400 uppercase tracking-widest block font-bold">
                    Presenter: Prof. Atiqah (Instructor) &bull; Sharing Lecture Slides
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-white leading-tight">
                    {currentSlide.title}
                  </h1>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-sans font-normal pt-2">
                    {currentSlide.content}
                  </p>
                </div>

                {/* Aesthetic Mathematical or Architecture Vector Backdrop inside presentation */}
                <div className="bg-slate-950/40 border border-white/5 rounded-xl p-4 font-mono text-xxs text-slate-400 space-y-1 mt-4 relative overflow-hidden">
                  <div className="text-emerald-400 font-semibold mb-1">// FocusGuard Active Analytics Telemetry Module:</div>
                  <div className="flex justify-between">
                    <span>Current Active Frame Index: idx_00{currentSlide.id}</span>
                    <span className="text-purple-400">Class Focus Target: 0.85% MQA</span>
                  </div>
                  <div>Neural Matrix Coef: [G:0.40, A:0.30, F:0.30]</div>
                  <div className="absolute right-4 bottom-2 text-3xl font-bold text-white/[0.03] uppercase select-none font-sans">
                    FSKM UiTM
                  </div>
                </div>
              </div>
            )}

            {/* Slide Control Footer or Screen Share Control Footer */}
            <div className="bg-slate-950/75 p-4 border-t border-white/[0.06] flex items-center justify-between">
              {isScreenShared ? (
                <>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsScreenShared(false);
                        setShareConfig(null);
                        setAnomalyLogs((prev) => [
                          {
                            time: new Date().toLocaleTimeString(),
                            description: "Screen Share Session Closed",
                            gazeScore: gazeScore,
                            activityScore: activityScore,
                            passed: true
                          },
                          ...prev
                        ]);
                      }}
                      className="px-3.5 py-1.5 bg-red-650 hover:bg-red-700 text-white rounded-lg text-xxs font-mono font-bold transition-all cursor-pointer shadow-sm uppercase tracking-wider"
                    >
                      Stop Screen Broadcast
                    </button>
                    <span className="text-[10px] font-mono text-slate-400 italic">
                      Currently broadcasting...
                    </span>
                  </div>
                  <div className="text-xs font-mono text-purple-400 font-extrabold uppercase animate-pulse">
                    &bull; Outbound feed online
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-2">
                    <button
                      id="slide-prev"
                      onClick={() => slideProgress("prev")}
                      disabled={activeSlideIndex === 0}
                      className="p-2 border border-white/10 hover:border-white/35 bg-slate-900 rounded-lg disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      id="slide-next"
                      onClick={() => slideProgress("next")}
                      disabled={activeSlideIndex === lecture.slides.length - 1}
                      className="p-2 border border-white/10 hover:border-white/35 bg-slate-900 rounded-lg disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs font-mono text-slate-400">
                    Slide Key: <span className="text-purple-400 font-semibold">lec5_analytics_{currentSlide.id}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* LIVE CLASSROOM VIDEO CONFERENCE GALLERY GRID */}
          <div className="bg-white rounded-xl border border-slate-205 p-4 space-y-3" id="live-classroom-gallery">
            <div className="flex justify-between items-center">
              <div className="text-left">
                <h3 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-purple-600 animate-pulse animate-duration-1000" /> Interactive Video Conference Row
                </h3>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                  Live webcam feeds. Click a participant card to toggle cameras manually.
                </p>
              </div>
              
              {/* Overall Room controls */}
              <div className="flex items-center gap-2">
                <button
                  id="student-share-screen-btn"
                  type="button"
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  className={`px-2 py-1 border rounded-lg font-mono text-[9px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                    isScreenShared
                      ? "bg-purple-650 hover:bg-purple-700 border-purple-500 text-white animate-pulse"
                      : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700"
                  }`}
                  title="Share Screen Menu"
                >
                  <Tv className="w-3.5 h-3.5" />
                  {isScreenShared ? "Sharing Screen" : "Share Screen"}
                </button>

                <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded flex items-center gap-1">
                  <Users className="w-3 h-3" /> 5 Connected
                </span>
                <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-1 rounded">
                  HD
                </span>
              </div>
            </div>

            {/* SCREEN SHARE MENU SELECTOR OVERLAY PANEL */}
            {showShareMenu && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-3.5 animate-fade-in text-left text-slate-800" id="screen-share-ctrl-panel">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping" />
                    <span className="text-xxs font-mono text-purple-600 font-extrabold uppercase tracking-wider">Screen Sharing Source Controller</span>
                  </div>
                  <button onClick={() => setShowShareMenu(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {isScreenShared ? (
                  <div className="space-y-2.5">
                    <div className="p-3 bg-purple-50 border border-purple-100 text-purple-900 rounded-xl text-xs font-sans flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tv className="w-4 h-4 text-purple-600 animate-pulse" />
                        <span>Broadcasting <strong>{shareConfig?.source}</strong> ({shareConfig?.windowType})</span>
                      </div>
                      <span className="text-[9px] font-mono bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold">ACTIVE LOOP</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsScreenShared(false);
                        setShareConfig(null);
                        setAnomalyLogs((prev) => [
                          {
                            time: new Date().toLocaleTimeString(),
                            description: "Screen Share Session Closed",
                            gazeScore: gazeScore,
                            activityScore: activityScore,
                            passed: true
                          },
                          ...prev
                        ]);
                      }}
                      className="w-full py-2 bg-rose-650 hover:bg-rose-700 text-white text-xs font-mono font-bold rounded-xl cursor-pointer transition-all uppercase tracking-wider"
                    >
                      Stop Screen Broadcast
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 font-sans leading-relaxed">
                      Select one of the virtual video buffers below to present and share materials directly with your instructor and class feed:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsScreenShared(true);
                          setShowShareMenu(false);
                          setShareConfig({ windowType: "entire", source: "Primary Desktop Workspace" });
                          setAnomalyLogs((prev) => [
                            {
                              time: new Date().toLocaleTimeString(),
                              description: "Started sharing Entire Desktop Workspace",
                              gazeScore: gazeScore,
                              activityScore: activityScore,
                              passed: true
                            },
                            ...prev
                          ]);
                        }}
                        className="py-3 px-3 bg-white hover:bg-slate-100 border border-slate-200 hover:border-purple-400 rounded-xl text-xs font-mono text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer text-slate-700 transition-all font-semibold shadow-xs"
                      >
                        <Tv className="w-5 h-5 text-purple-500" />
                        <span>Entire Display</span>
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => {
                          setIsScreenShared(true);
                          setShowShareMenu(false);
                          setShareConfig({ windowType: "window", source: "Visual Studio Code Roster" });
                          setAnomalyLogs((prev) => [
                            {
                              time: new Date().toLocaleTimeString(),
                              description: "Started sharing Visual Studio Code window",
                              gazeScore: gazeScore,
                              activityScore: activityScore,
                              passed: true
                            },
                            ...prev
                          ]);
                        }}
                        className="py-3 px-3 bg-white hover:bg-slate-100 border border-slate-200 hover:border-purple-400 rounded-xl text-xs font-mono text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer text-slate-700 transition-all font-semibold shadow-xs"
                      >
                        <Video className="w-5 h-5 text-indigo-500" />
                        <span>App Container</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsScreenShared(true);
                          setShowShareMenu(false);
                          setShareConfig({ windowType: "tab", source: "UiTM Student Portal" });
                          setAnomalyLogs((prev) => [
                            {
                              time: new Date().toLocaleTimeString(),
                              description: "Started sharing Student Portal web tab",
                              gazeScore: gazeScore,
                              activityScore: activityScore,
                              passed: true
                            },
                            ...prev
                          ]);
                        }}
                        className="py-3 px-3 bg-white hover:bg-slate-100 border border-slate-200 hover:border-purple-400 rounded-xl text-xs font-mono text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer text-slate-700 transition-all font-semibold shadow-xs"
                      >
                        <FileText className="w-5 h-5 text-emerald-500" />
                        <span>Browser Tab Node</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Gallery Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 pt-1">
              
              {/* Instructor Webcam Card */}
              <div
                onClick={() => setIsInstructorActive(!isInstructorActive)}
                className={`relative aspect-square md:aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border flex flex-col justify-between p-2.5 transition-all text-white cursor-pointer group hover:scale-[1.02] ${
                  isInstructorActive ? "border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.2)]" : "border-slate-800"
                }`}
                title="Click to toggle Instructor webcam"
              >
                {isInstructorActive ? (
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-indigo-950/20 to-slate-950/70 p-2 flex flex-col justify-between h-full w-full">
                    <div className="flex justify-between items-start w-full">
                      <span className="text-[8px] font-mono bg-red-650 px-1 py-0.2 rounded font-bold uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                        LIVE
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFullScreenVideo({ type: 'instructor', name: 'Prof. Atiqah (Instructor)', avatar: 'PA' });
                        }}
                        className="p-1 bg-slate-900/80 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-700/50 rounded transition-colors cursor-pointer"
                        title="View Video Fullscreen"
                      >
                        <Maximize2 className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    {/* Speech waves representing live active loop */}
                    <div className="flex flex-col items-center justify-center py-1">
                      <div className="flex items-end gap-1 justify-center h-5">
                        <span className="h-3 w-0.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                        <span className="h-5 w-0.5 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                        <span className="h-4 w-0.5 bg-emerald-450 rounded-full animate-bounce" style={{ animationDelay: "0.5s" }} />
                        <span className="h-2 w-0.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                      </div>
                      <span className="text-[7.5px] font-mono text-emerald-400 mt-1 truncate">Prof. Atiqah (Instructor)</span>
                    </div>

                    <div className="flex justify-between items-center text-[9px]">
                      <span className="font-bold truncate text-slate-200">Prof Atiqah</span>
                      <Mic className="w-2.5 h-2.5 text-emerald-400 grow-0" />
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-2 text-center">
                    <VideoOff className="w-4 h-4 text-slate-500 mb-1" />
                    <span className="text-[8.5px] font-mono text-slate-400">Atiqah Cam Off</span>
                  </div>
                )}
              </div>

              {/* Student Webcam Card (Mohammad Faizul Afeef Chew - You) */}
              <div className={`relative aspect-square md:aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border flex flex-col justify-between p-2.5 transition-all text-white ${
                isCameraOn || isScreenShared ? "border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.3)]" : "border-slate-800"
              }`}>
                {isScreenShared ? (
                  <>
                    <div className="absolute inset-0 bg-purple-950/20 p-2 flex flex-col items-center justify-center text-center">
                      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] [background-size:100%_4px]" />
                      <Tv className="w-5 h-5 text-purple-400 animate-pulse mb-1" />
                      <span className="text-[8px] font-mono text-purple-300 uppercase font-bold">Sharing Screen</span>
                      <span className="text-[7.5px] text-slate-400 mt-0.5 truncate max-w-full font-mono">{shareConfig?.source}</span>
                    </div>
                    {/* Caption Overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-1.5 flex justify-between items-center text-[8.5px] z-10">
                      <span className="font-bold truncate text-purple-200">Me (Screen Share)</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-ping" />
                    </div>
                    <div className="absolute top-1.5 right-1.5 flex gap-1 z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsScreenShared(false);
                          setShareConfig(null);
                        }}
                        className="px-1.5 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[7.5px] font-mono font-bold cursor-pointer"
                      >
                        Stop
                      </button>
                    </div>
                  </>
                ) : isCameraOn ? (
                  <>
                    <div className="absolute inset-0">
                      <video
                        ref={(el) => {
                          if (el && cameraStream) {
                            el.srcObject = cameraStream;
                            el.play().catch((err) => console.log("WebCam play fail:", err));
                          }
                        }}
                        className="w-full h-full object-cover"
                        playsInline
                        muted
                      />
                    </div>
                    {/* Caption Overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-1.5 flex justify-between items-center text-[8.5px]">
                      <span className="font-bold truncate">You (Afeef)</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                    </div>
                    
                    <div className="absolute top-1.5 right-1.5 flex gap-1 z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFullScreenVideo({ type: 'self', name: 'Mohammad Faizul Afeef Chew (You)' });
                        }}
                        className="p-1 bg-slate-900/80 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-700/50 rounded transition-colors cursor-pointer"
                        title="View Video Fullscreen"
                      >
                        <Maximize2 className="w-2.5 h-2.5" />
                      </button>
                      <button
                        onClick={() => setIsCameraOn(false)}
                        className="p-1.5 bg-slate-900/80 hover:bg-slate-900 text-red-400 border border-red-500/10 rounded text-[7.5px] font-mono cursor-pointer"
                      >
                        Off
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="inset-0 absolute bg-slate-900 flex flex-col items-center justify-center p-2 text-center">
                    <div className="w-6 h-6 rounded-lg bg-purple-650 flex items-center justify-center font-bold text-[10px] text-white">
                      M
                    </div>
                    <span className="text-[8px] font-mono text-slate-400 mt-1 leading-none">Me (You) - Off</span>
                    <button
                      onClick={() => setIsCameraOn(true)}
                      className="mt-1.5 px-1.5 py-0.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-[7.5px] font-mono cursor-pointer leading-tight"
                    >
                      Camera On
                    </button>
                  </div>
                )}
              </div>

              {/* Classmates Cards */}
              {classmates.map((student) => (
                <div
                  key={student.id}
                  onClick={() => handleToggleClassmateCamera(student.id)}
                  className={`relative aspect-square md:aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border flex flex-col justify-between p-2 transition-all text-white cursor-pointer hover:scale-[1.02] ${
                    student.isCamOn ? "border-slate-700 hover:border-slate-650" : "border-slate-800"
                  }`}
                  title="Click to toggle camera feed"
                >
                  {student.isCamOn ? (
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/20 to-slate-950/70 p-2 flex flex-col justify-between h-full w-full">
                      <div className="flex justify-between items-start">
                        {student.isSpeaking ? (
                          <span className="text-[7.5px] font-mono bg-emerald-600 px-1 rounded font-bold uppercase tracking-wider animate-pulse">
                            Speaking
                          </span>
                        ) : (
                          <span className="text-[7.5px] font-mono text-slate-400 bg-slate-950/80 px-1 rounded">
                            Muted
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setFullScreenVideo({ type: 'classmate', id: student.id, name: student.name, avatar: student.avatar });
                          }}
                          className="p-1 bg-slate-900/80 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-700/50 rounded transition-colors cursor-pointer"
                          title="View Video Fullscreen"
                        >
                          <Maximize2 className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      {/* Display neat custom classroom avatar initials */}
                      <div className="flex-grow flex items-center justify-center">
                        <div className={`w-6 h-6 rounded-md ${student.isSpeaking ? "bg-emerald-600/30 text-emerald-300" : "bg-slate-800 text-slate-350"} flex items-center justify-center font-bold text-[10px]`}>
                          {student.avatar}
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[8.5px]">
                        <span className="font-semibold truncate max-w-[85%] text-slate-300">{student.name}</span>
                        {student.isSpeaking && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-450 animate-ping shrink-0" />
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="inset-0 absolute bg-slate-900 flex flex-col items-center justify-center p-2 text-center">
                      <div className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center font-bold text-[9px] text-slate-400 mb-0.5">
                        {student.avatar}
                      </div>
                      <span className="text-[8px] font-mono text-slate-500 truncate max-w-full leading-none">{student.name}</span>
                      <span className="text-[7px] font-mono text-slate-600 uppercase mt-1">Cam Off</span>
                    </div>
                  )}
                </div>
              ))}

            </div>
          </div>

          {/* ACTIVE TELEMETRY STATS GRID (REAL TIME ATTENTION FEEDBACK) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" /> FocusGuard Engagement Index Vectors
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Score HUD Item 1 */}
              <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 flex flex-col justify-between" id="activity-vector-card">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xxs font-mono text-slate-500 uppercase">System Activity</span>
                    <span className="text-xs font-mono font-bold text-slate-400">Weight: 30%</span>
                  </div>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">{activityScore}%</div>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      activityScore > 75 ? "bg-emerald-500" : activityScore > 50 ? "bg-amber-500" : "bg-red-500"
                    }`}
                    style={{ width: `${activityScore}%` }}
                  />
                </div>
              </div>

              {/* Score HUD Item 2 */}
              <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 flex flex-col justify-between" id="tab-vector-card">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xxs font-mono text-slate-500 uppercase">Tab Focus Status</span>
                    <span className="text-xs font-mono font-bold text-slate-400">Weight: 30%</span>
                  </div>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    {tabFocused ? "ACTIVE" : "BLURRED"}
                  </div>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${tabFocused ? "bg-emerald-500" : "bg-red-500"}`}
                    style={{ width: tabFocused ? "100%" : "15%" }}
                  />
                </div>
              </div>

              {/* Score HUD Item 3 */}
              <div className="p-3.5 rounded-lg border border-slate-900 bg-slate-950 text-white flex flex-col justify-between" id="overall-score-card">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xxs font-mono text-slate-400 uppercase">Unified Focus Score</span>
                    <span className="text-xxs font-mono text-purple-300 font-bold">LIVE METRIC</span>
                  </div>
                  <div className="text-3xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-purple-400 mt-1">
                    {overallScore}%
                  </div>
                </div>
                <div className="text-xxs font-mono text-slate-400 mt-2 truncate">
                  State: {overallScore > 75 ? "Excellent Focus" : overallScore > 50 ? "Moderate Shift" : "Action Suggested"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: FOCUSGUARD CORE HUD, WEBCAM & TELEMETRY NOTES (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Hide camera preview element & visual gaze-hud overlay details from participant */}
          <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
            <video
              ref={videoRef}
              playsInline
              muted
              width="320"
              height="240"
            />
            <canvas
              ref={canvasRef}
              width="320"
              height="240"
            />
          </div>

          {/* SIDE PANEL TABS (NOTES VS CHAT VS DIAGNOSTICS) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            {/* Tab Headers */}
            <div className="bg-slate-50 border-b border-slate-100 flex p-1">
              <button
                id="tab-btn-notes"
                onClick={() => setActiveTab("notes")}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg cursor-pointer ${
                  activeTab === "notes"
                    ? "bg-white text-slate-900 border-b border-slate-200 shadow-xxs font-semibold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Scratchpad
              </button>
              <button
                id="tab-btn-chat"
                onClick={() => setActiveTab("chat")}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-white text-slate-900 border-b border-slate-200 shadow-xxs font-semibold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Course Q&A
              </button>
              <button
                id="tab-btn-diagnose"
                onClick={() => setActiveTab("diagnose")}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg cursor-pointer ${
                  activeTab === "diagnose"
                    ? "bg-white text-slate-900 border-b border-slate-200 shadow-xxs font-semibold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Logs ({anomalyLogs.length})
              </button>
            </div>

            {/* Tab Panels */}
            <div className="p-4 min-h-[300px] max-h-[300px] overflow-y-auto flex flex-col justify-between">
              {activeTab === "notes" && (
                <div className="space-y-3 flex flex-col h-full justify-between flex-grow">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xxs font-mono uppercase text-slate-400 font-bold">Write Lesson Notes</label>
                      <span className="text-xxs font-mono text-slate-500">{notes.length} Chars</span>
                    </div>
                    <textarea
                      id="scratchpad-textarea"
                      placeholder="Type your study notes here. Actively writing notes boosts your FocusGuard System Activity metrics!"
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        setActivityScore((prev) => Math.min(100, prev + 5)); // typing notes boosts activity score!
                      }}
                      className="w-full h-40 p-2 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:outline-none resize-none font-sans leading-relaxed"
                    />
                  </div>
                  <button
                    id="save-notes-btn"
                    onClick={handleSaveWorkspaceNotes}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> Save Notes & Sync Stats
                  </button>
                </div>
              )}

              {activeTab === "chat" && (
                <div className="space-y-3 flex flex-col justify-between h-full flex-grow">
                  <div className="space-y-2.5 overflow-y-auto max-h-44 pr-1 scrollbar-thin">
                    {chatMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`p-2 rounded-lg text-xxs leading-relaxed ${
                          msg.isUser ? "bg-purple-50 border border-purple-100 text-purple-900 ml-6" : "bg-slate-50 border border-slate-100 text-slate-700 mr-6"
                        }`}
                      >
                        <div className="flex justify-between font-bold mb-0.5 font-mono">
                          <span>{msg.sender}</span>
                          <span className="text-slate-400 font-normal">{msg.time}</span>
                        </div>
                        <p>{msg.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-1.5 pt-2 border-t border-slate-100">
                    <input
                      id="chat-input"
                      type="text"
                      placeholder="Ask the lecture room..."
                      value={newMsg}
                      onChange={(e) => setNewMsg(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-grow min-w-0 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xxs focus:outline-none bg-white"
                    />
                    <button
                      id="chat-send-btn"
                      onClick={handleSendMessage}
                      className="p-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "diagnose" && (
                <div className="space-y-3 h-full overflow-y-auto flex-grow flex flex-col">
                  <div className="flex justify-between items-center">
                    <span className="text-xxs font-mono uppercase text-slate-400 font-bold">Local Anomaly Streams</span>
                    <span className="text-xxs font-mono text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                      Secured Loop
                    </span>
                  </div>

                  {anomalyLogs.length === 0 ? (
                    <div className="flex-grow flex flex-col items-center justify-center text-center text-slate-400 py-8">
                      <Eye className="w-5 h-5 text-slate-300 mb-1.5" />
                      <p className="text-xxs font-mono">No anomalies detected yet &nbsp;✓</p>
                      <p className="text-xxs font-sans text-slate-500 max-w-[180px] mt-0.5">Metrics are running stable and aligned on-device.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 flex-grow overflow-y-auto pr-1">
                      {anomalyLogs.map((log, index) => (
                        <div
                          key={index}
                          className="p-2 border border-slate-100 rounded-lg bg-slate-50/50 flex flex-col font-mono text-xxs"
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-amber-600 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-500" /> {log.eventFlag}
                            </span>
                            <span className="text-slate-400 text-xxs">{log.timestamp}</span>
                          </div>
                          <div className="flex gap-2 text-slate-500">
                            <span>Gaze: <b className="text-slate-700">{log.gazeScore}%</b></span>
                            <span>Act: <b className="text-slate-700">{log.activityScore}%</b></span>
                            <span>Tab: <b className="text-slate-700">{log.tabFocused ? "On" : "Off"}</b></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
          </div>
        </div>

        {/* FULLSCREEN VIDEO OVERLAY */}
        {fullScreenVideo && (
          <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-lg z-[99995] flex flex-col items-center justify-center p-4 md:p-8 animate-fade-in text-white font-sans">
            {/* Top Chrome Row */}
            <div className="w-full max-w-5xl flex justify-between items-center mb-4 border-b border-slate-800/80 pb-3 shrink-0 text-left">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping shrink-0" />
                <div>
                  <span className="text-[9px] font-mono text-indigo-400 uppercase font-extrabold tracking-widest block leading-none">
                    FOCUSGUARD REAL-TIME STREAM PIPELINE
                  </span>
                  <h3 className="text-base font-bold text-slate-100 mt-1">
                    {fullScreenVideo.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setFullScreenVideo(null)}
                className="px-3.5 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white rounded-lg text-xs font-mono font-bold border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                id="close-fullscreen-overlay-btn"
              >
                <Minimize2 className="w-3.5 h-3.5" /> Close Full Screen
              </button>
            </div>

            {/* Video Feed Workspace */}
            <div className="w-full max-w-5xl flex-grow bg-slate-950 rounded-2xl border-2 border-slate-800 overflow-hidden relative shadow-[0_25px_60px_rgba(0,0,0,0.85)] flex items-center justify-center min-h-[300px]">
              {fullScreenVideo.type === "self" && isCameraOn ? (
                <div className="absolute inset-0">
                  <video
                    ref={(el) => {
                      if (el && cameraStream) {
                        el.srcObject = cameraStream;
                        el.play().catch((err) => console.log("WebCam play fail:", err));
                      }
                    }}
                    className="w-full h-full object-cover filter brightness-110 contrast-105"
                    playsInline
                    muted
                  />
                  {/* High-tech scientific overlay mesh */}
                  <div className="absolute inset-0 pointer-events-none border-[3px] border-indigo-500/30 rounded-xl m-4">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-dashed border-purple-500/30 rounded-full animate-spin [animation-duration:15s]" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border border-indigo-400/4.5 rounded-full flex items-center justify-center">
                      <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
                    </div>
                    <div className="absolute inset-x-0 h-[1.5px] bg-indigo-550/20 top-1/2 -translate-y-1/2 animate-bounce" />
                    
                    <div className="absolute top-4 left-4 bg-slate-950/85 border border-slate-800 p-3 rounded-lg text-left text-xxs font-mono space-y-1">
                      <p className="text-indigo-400 font-bold">FPS: 60.00 / RAW SECURE</p>
                      <p>GAZE REAL-TIME: <span className="text-emerald-400 font-bold">{gazeScore}% LOCK</span></p>
                      <p>PDPA ENCLAVE: ACTIVE</p>
                    </div>
                    
                    <div className="absolute bottom-4 right-4 bg-slate-950/85 border border-slate-800 p-3 rounded-lg text-left text-xxs font-mono space-y-1">
                      <p className="text-purple-400 font-bold">LANDMARKS: SECURE FACE MESH</p>
                      <p>AFK THRESHOLD: <span className="text-amber-400 font-bold">{afkCount} DEVIATIONS</span></p>
                      <p>AUDIT TRANSCRIPT: SYNCHRONIZED</p>
                    </div>
                  </div>
                </div>
              ) : fullScreenVideo.type === "instructor" && isInstructorActive ? (
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] bg-opacity-20 relative">
                  <div className="w-24 h-24 rounded-full bg-slate-100/50 border-2 border-emerald-500 flex items-center justify-center shadow-lg relative overflow-hidden">
                    <span className="absolute inset-0 bg-emerald-500/10 animate-pulse" />
                    <span className="text-slate-950 font-extrabold text-2xl">PA</span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-100 mt-4">Prof. Atiqah binti Suriati</h4>
                  <p className="text-xs text-indigo-400 font-mono mt-1">FSKM Coordinator • Instructor Lead Cabin Stream</p>
                  
                  <div className="flex items-center gap-1.5 justify-center mt-6 h-8">
                    <span className="h-3.5 w-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                    <span className="h-7 w-1 bg-emerald-450 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                    <span className="h-5.5 w-1 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                    <span className="h-2.5 w-1 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="h-6.5 w-1 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0.25s" }} />
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase mt-2 block">Active Audio Transceivers Open</span>

                  {/* PRESENTER FLOATING WEBCAM PIP THUMBNAIL */}
                  <div className="absolute bottom-4 right-4 bg-slate-900/95 border border-indigo-500/40 p-3 rounded-2xl shadow-2xl flex items-center gap-3.5 backdrop-blur-md max-w-xs text-left animate-fade-in z-55 mr-4 mb-4 select-none">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-slate-950 to-indigo-950 border border-indigo-450/40 relative overflow-hidden flex items-center justify-center shrink-0">
                      <span className="absolute inset-0 bg-indigo-500/10 animate-pulse" />
                      {/* Stylized camera scanner HUD on the presenter thumbnail */}
                      <span className="text-white font-black text-sm relative z-10 font-serif">
                        {isScreenShared ? "MF" : "PA"}
                      </span>
                      <div className="absolute inset-0 border border-white/5 pointer-events-none rounded-lg" />
                      <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-indigo-400/70" />
                      <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-indigo-400/70" />
                      <span className="absolute bottom-1 left-1.5 flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                      </span>
                    </div>
                    <div>
                      <span className="text-[8px] font-mono text-emerald-400 uppercase font-extrabold tracking-widest block leading-none">
                        {isScreenShared ? "Presenter (Me - Sharing Screen)" : "Presenter Cam (PIP)"}
                      </span>
                      <h5 className="text-xs font-bold text-slate-100 mt-1">
                        {isScreenShared ? "Mohammad Faizul" : "Prof. Atiqah"}
                      </h5>
                      <p className="text-[9px] font-mono text-indigo-300 leading-tight mt-0.5">
                        {isScreenShared ? "Active Presenter • You" : "Faculty Lead • Active Roster"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : fullScreenVideo.type === "classmate" ? (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-20 h-20 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-2xl text-slate-100 shadow-md">
                    {fullScreenVideo.avatar || "S"}
                  </div>
                  <h4 className="text-lg font-bold text-slate-100 mt-4">{fullScreenVideo.name}</h4>
                  <p className="text-xs text-slate-400 font-mono mt-1">FSKM Cohort Student • Peer Connection</p>
                  <div className="flex items-center gap-1.5 justify-center mt-5 h-6">
                    <span className="h-2 w-1 bg-slate-650 rounded-full animate-pulse" />
                    <span className="h-4 w-1 bg-slate-650 rounded-full animate-pulse" style={{ animationDelay: "0.1s" }} />
                    <span className="h-3 w-1 bg-indigo-550 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                  </div>
                  <div className="mt-5 px-4 py-2 bg-slate-950 border border-slate-800/80 rounded-lg text-xxs font-mono text-slate-400 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-slate-650 shrink-0" /> Peer Telemetry Processing Secured locally
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-3 p-4">
                  <VideoOff className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-xs font-mono text-slate-400">This Participant's Video Stream is offline or muted.</p>
                </div>
              )}
            </div>

            {/* Bottom metrics row */}
            <div className="w-full max-w-5xl grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 font-mono text-xxs text-slate-400 text-left shrink-0">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Stream Connection</span>
                <span className="text-slate-100 font-bold block mt-1">UiTM-RTC-SERVER_L5</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Codec Config</span>
                <span className="text-slate-100 font-bold block mt-1">VP8 H.264 / 450kbps</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Estimated Latency</span>
                <span className="text-emerald-400 font-bold block mt-1">Excellent (12ms)</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Privacy Standard</span>
                <span className="text-indigo-400 font-bold block mt-1">PDPA Symmetrical Enclave</span>
              </div>
            </div>
          </div>
        )}

        {/* IMMERSIVE SLIDE FULL SCREEN OVERLAY WITH FLOATING RESIZABLE PRESENTER THUMBNAIL */}
        {isSlideFullScreen && (
          <div className="fixed inset-0 bg-slate-950 z-[99999] flex flex-col p-6 sm:p-10 text-white font-sans overflow-y-auto animate-fade-in" id="immersive-slide-overlay">
            
            {/* Top Bar Chrome */}
            <div className="w-full max-w-7xl mx-auto flex justify-between items-center mb-8 border-b border-white/[0.06] pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-purple-500 rounded-full animate-pulse shrink-0" />
                <div className="text-left font-mono">
                  <span className="text-[10px] text-purple-400 uppercase font-black tracking-widest block leading-none">
                    {isScreenShared ? "STUDENT SCREEN BROADCAST" : "INSTRUCTOR SCREEN BROADCAST"}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 block font-sans">
                    Presenter: <b className="text-white font-semibold">{isScreenShared ? "Mohammad Faizul Afeef Chew (You)" : "Prof. Atiqah (Instructor)"}</b>
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsSlideFullScreen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-xs font-mono font-bold border border-white/10 transition-colors cursor-pointer flex items-center gap-1.5"
                id="close-slide-fullscreen-btn"
              >
                <Minimize2 className="w-3.5 h-3.5" /> Minimize Slide
              </button>
            </div>

            {/* Slide Body Frame OR Screen Share Body Frame */}
            {isScreenShared ? (
              <div className="w-full max-w-4xl mx-auto flex-grow flex flex-col justify-center text-center space-y-8 py-8 px-4 rounded-3xl bg-slate-900/10 border border-white/[0.02] shadow-inner relative overflow-hidden backdrop-blur-xs min-h-[350px]">
                <div className="space-y-4">
                  <span className="text-xs font-mono text-purple-400 uppercase tracking-widest block font-bold">
                    Active Outbound Full Screen Projection
                  </span>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-black tracking-tight text-white leading-tight">
                    Broadcasting Your {shareConfig?.source || "Workspace"} Screen
                  </h1>
                  <p className="text-slate-350 text-sm sm:text-base md:text-lg leading-relaxed font-sans font-normal pt-2 max-w-3xl mx-auto">
                    You are projecting your live {shareConfig?.windowType || "session"} buffer in high-definition to Professor Atiqah and the class.
                  </p>
                </div>

                {shareConfig?.windowType === "entire" && (
                  <div className="w-full max-w-2xl mx-auto flex flex-col justify-start bg-slate-950 p-6 rounded-2xl border border-purple-500/30 font-sans text-left space-y-4">
                    <div className="flex justify-between items-center bg-slate-900 px-4 py-2 rounded-lg border border-slate-850 text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-rose-450 font-bold animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>RECEIVER METRICS: Desktop Live System</span>
                      </div>
                      <span className="text-slate-505 font-medium">RES: 1920x1080 @ 60FPS</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 bg-slate-900 border border-slate-850 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-300">
                          <Activity className="w-3.5 h-3.5 text-purple-400" />
                          <span>UiTM Local Performance Monitor (Active)</span>
                        </div>
                        <div className="h-28 flex items-end gap-2 border-b border-slate-850 pb-2 pt-4">
                          <div className="flex-1 bg-purple-600/30 border border-purple-500/30 rounded-t h-[60%]" />
                          <div className="flex-1 bg-purple-600/40 border border-purple-500/40 rounded-t h-[75%]" />
                          <div className="flex-1 bg-purple-600/50 border border-purple-500/50 rounded-t h-[90%]" />
                          <div className="flex-1 bg-emerald-600/40 border border-emerald-500/30 rounded-t h-[80%]" />
                        </div>
                        <div className="flex justify-between text-[9px] font-mono text-slate-500">
                          <span>09:00 AM</span>
                          <span>10:30 AM (Current)</span>
                          <span>12:00 PM</span>
                        </div>
                      </div>
                      
                      <div className="bg-slate-900 border border-slate-850 rounded-xl p-4 flex flex-col justify-between text-left">
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-slate-500 uppercase font-bold block">FocusGuard Engine</span>
                          <h4 className="text-base font-bold text-slate-100">Optimal (98%)</h4>
                          <p className="text-[10px] text-slate-455 leading-relaxed font-sans mt-1">Camera tracking remains active alongside outbound broadcast feeds.</p>
                        </div>
                        <div className="text-[9px] font-mono text-slate-500 border-t border-slate-850 pt-2 block">
                          UID: UITM-6483-M
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {shareConfig?.windowType === "window" && (
                  <div className="w-full max-w-2xl mx-auto flex flex-col justify-start bg-[#1e1e1e] p-6 rounded-2xl border border-purple-500/30 font-mono text-left space-y-4 shadow-xl">
                    <div className="flex justify-between items-center bg-slate-900/60 px-4 py-2.5 rounded-lg border border-slate-800 text-xs">
                      <div className="flex items-center gap-2 text-indigo-400 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        <span className="truncate">VS Code Workspace - main.tsx</span>
                      </div>
                      <span className="text-slate-500 shrink-0 font-medium">Node JS Compiler</span>
                    </div>
                    
                    <div className="bg-slate-950 p-5 rounded-xl font-mono text-slate-350 text-xs leading-relaxed relative">
                      <div className="absolute right-4 top-4 text-xxs text-slate-650 font-black tracking-widest">// BROADCAST FEED</div>
                      <span className="text-purple-400">import</span> {"{"} <span className="text-amber-300">FocusGuard</span>, <span className="text-amber-300">TelemetryCollector</span> {"}"} <span className="text-purple-400">from</span> <span className="text-emerald-405">"@uitm/focusguard"</span>;
                      <br />
                      <span className="text-purple-400">import</span> React <span className="text-purple-400">from</span> <span className="text-emerald-405">"react"</span>;
                      <br /><br />
                      <span className="text-slate-505">// Initialize local telemetry stream for compliance guard</span>
                      <br />
                      <span className="text-purple-400">const</span> <span className="text-blue-400">collector</span> = <span className="text-purple-400">new</span> <span className="text-teal-400">TelemetryCollector</span>({"{"}
                      <br />
                      &nbsp;&nbsp;<span className="text-slate-400">studentId</span>: <span className="text-emerald-405">"2026493214"</span>,
                      <br />
                      &nbsp;&nbsp;<span className="text-slate-400">roomNode</span>: <span className="text-emerald-405">"FSKM-LAB-602"</span>
                      <br />
                      {"}"});
                    </div>
                  </div>
                )}

                {shareConfig?.windowType === "tab" && (
                  <div className="w-full max-w-2xl mx-auto flex flex-col justify-start bg-slate-950 p-6 rounded-2xl border border-purple-500/30 font-sans text-left space-y-4">
                    <div className="flex justify-between items-center bg-slate-900 px-4 py-2.5 rounded-lg border border-slate-850 text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-emerald-405 font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-555 animate-pulse" />
                        <span>Secure URL Node: https://portal.uitm.edu.my/grade-hub</span>
                      </div>
                      <span className="text-slate-500">TLS 1.3 Certified</span>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-850 rounded-xl p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xxs font-mono font-bold text-slate-455 leading-none">FACULTY OF COMPUTER AND MATHEMATICAL SCIENCES</h4>
                          <p className="text-base font-bold text-slate-100 mt-2">Bachelor of Science (Hons.) Intelligent Systems</p>
                        </div>
                        <span className="text-xs font-mono text-purple-400 bg-purple-950/40 px-3 py-1 rounded border border-purple-900/30 font-bold shrink-0">GPA: 3.92</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                        <div className="p-3.5 bg-slate-950/65 rounded-lg border border-slate-850">
                          <span className="text-slate-505 block text-xxs uppercase">Registered Credits</span>
                          <span className="text-slate-200 font-bold block mt-1">18 Academic Units</span>
                        </div>
                        <div className="p-3.5 bg-slate-950/65 rounded-lg border border-slate-850">
                          <span className="text-slate-505 block text-xxs uppercase">Internship Status</span>
                          <span className="text-emerald-400 font-bold block mt-1">Eligible / Pre-Approved</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-center gap-3 pt-2 shrink-0 select-none">
                  <button
                    type="button"
                    onClick={() => {
                      setIsScreenShared(false);
                      setShareConfig(null);
                      setIsSlideFullScreen(false);
                      setAnomalyLogs((prev) => [
                        {
                          time: new Date().toLocaleTimeString(),
                          description: "Screen Share Closed in Full Screen Session",
                          gazeScore: gazeScore,
                          activityScore: activityScore,
                          passed: true
                        },
                        ...prev
                      ]);
                    }}
                    className="px-6 py-3 bg-red-650 hover:bg-red-700 text-white rounded-xl text-xs font-mono font-bold transition-all cursor-pointer uppercase tracking-wider"
                  >
                    Stop Screen Broadcast
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-4xl mx-auto flex-grow flex flex-col justify-center text-center space-y-8 py-8 px-4 rounded-3xl bg-slate-900/10 border border-white/[0.02] shadow-inner relative overflow-hidden backdrop-blur-xs min-h-[350px]">
                <div className="space-y-4">
                  <span className="text-xs font-mono text-purple-400 uppercase tracking-widest block">
                    FSKM Curriculum Framework - Slide {activeSlideIndex + 1} of {lecture.slides.length}
                  </span>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-black tracking-tight text-white leading-tight">
                    {currentSlide.title}
                  </h1>
                  <p className="text-slate-300 text-sm sm:text-base md:text-lg leading-relaxed font-sans font-normal pt-2 max-w-3xl mx-auto">
                    {currentSlide.content}
                  </p>
                </div>

                {/* Vector Stats Card representation in full screen */}
                <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-5 max-w-xl mx-auto font-mono text-xxs text-slate-400 space-y-2 relative text-left">
                  <div className="text-purple-400 font-extrabold flex items-center gap-1.5">// Interactive Peer Slide Synchronization Cluster:</div>
                  <div className="sm:flex sm:justify-between grid grid-cols-1 gap-1">
                    <span>Resource Frame Unique Reference: ref_uitm_lec{currentSlide.id}</span>
                    <span className="text-emerald-400">Roster Live Count: 100% compliance</span>
                  </div>
                  <div>Node Integrity Hash verification pass. Client-side FocusGuard active.</div>
                </div>

                {/* Navigation Arrows for slide in full screen */}
                <div className="flex items-center justify-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => slideProgress("prev")}
                    disabled={activeSlideIndex === 0}
                    className="px-4 py-2 border border-white/10 hover:border-purple-500 bg-slate-900 rounded-xl disabled:opacity-30 text-slate-300 hover:text-white font-mono text-xs cursor-pointer transition-all flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3.5 py-2 rounded-xl border border-white/5 font-bold">
                    PAGE {activeSlideIndex + 1} / {lecture.slides.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => slideProgress("next")}
                    disabled={activeSlideIndex === lecture.slides.length - 1}
                    className="px-4 py-2 border border-white/10 hover:border-purple-500 bg-slate-900 rounded-xl disabled:opacity-30 text-slate-300 hover:text-white font-mono text-xs cursor-pointer transition-all flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* PRESENTER FLOATING WEBCAM PIP THUMBNAIL */}
            <div className="fixed bottom-6 right-6 bg-slate-900/95 border border-indigo-500/40 p-3 rounded-2xl shadow-2xl flex items-center gap-3.5 backdrop-blur-md max-w-xs text-left animate-fade-in z-[99999] mr-6 mb-6 select-none">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-slate-950 to-indigo-950 border border-indigo-450/40 relative overflow-hidden flex items-center justify-center shrink-0">
                <span className="absolute inset-0 bg-indigo-500/10 animate-pulse" />
                <span className="text-white font-black text-sm relative z-10 font-serif">
                  {isScreenShared ? "MF" : "PA"}
                </span>
                <div className="absolute inset-0 border border-white/5 pointer-events-none rounded-lg" />
                <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-indigo-400/70" />
                <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-indigo-400/70" />
                <span className="absolute bottom-1 left-1.5 flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                </span>
              </div>
              <div>
                <span className="text-[8px] font-mono text-emerald-400 uppercase font-extrabold tracking-widest block leading-none">
                  {isScreenShared ? "Presenter (Me - Sharing Screen)" : "Presenter Cam (PIP)"}
                </span>
                <h5 className="text-xs font-bold text-slate-100 mt-1">
                  {isScreenShared ? "Mohammad Faizul" : "Prof. Atiqah"}
                </h5>
                <p className="text-[9px] font-mono text-indigo-300 leading-tight mt-0.5">
                  {isScreenShared ? "Active Presenter • You" : "Faculty Lead • Active Roster"}
                </p>
              </div>
            </div>

            {/* Immersive Footer HUD */}
            <div className="w-full max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 font-mono text-[9px] text-slate-500 text-left shrink-0 border-t border-white/[0.04] pt-4">
              <span>ACTIVE STUDENT NODE: Mohammad Faizul Afeef Chew (You)</span>
              <span className="sm:text-center">SECURE PROTOCOL LOCK: VP8 H.264 INTEGRATED CHROMECAST</span>
              <span className="sm:text-right">MQA SYNC VALUE: 0.85 TARGET RATING PRESENT</span>
            </div>
          </div>
        )}
      </div>
  );
}
