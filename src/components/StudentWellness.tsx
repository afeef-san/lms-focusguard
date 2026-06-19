/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { DailyGoal } from "../types";
import { STUDY_WELLNESS_TIPS } from "../data";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  TrendingUp,
  Award,
  CheckCircle,
  Lightbulb,
  BookOpen
} from "lucide-react";

interface StudentWellnessProps {
  dailyGoals: DailyGoal[];
  onCompletePomodoro: () => void;
}

export default function StudentWellness({ dailyGoals, onCompletePomodoro }: StudentWellnessProps) {
  // Pomodoro states
  const [sessionType, setSessionType] = useState<"focus" | "break">("focus");
  const [duration, setDuration] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isPlaying, setIsPlaying] = useState(false);

  // Audio oscillator synth states
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Breathing state
  const [breathCycle, setBreathCycle] = useState<"in" | "hold" | "out">("in");
  const breathStateTimer = useRef<number>(0);

  // Daily Tasks state
  const [tasks, setTasks] = useState<{ id: string; text: string; done: boolean }[]>([
    { id: "t1", text: "Read Lecture 5 Material Slide Deck", done: true },
    { id: "t2", text: "Complete CSC413 Wrangling Worksheet", done: false },
    { id: "t3", text: "Review Discrete Maths boolean logical circuits", done: false },
  ]);
  const [newTaskText, setNewTaskText] = useState("");

  // Update Pomodoro timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isPlaying && timeLeft === 0) {
      // Completed!
      onCompletePomodoro();
      handleSoundStop();
      setSoundEnabled(false);
      setIsPlaying(false);
      if (sessionType === "focus") {
        alert("Pomodoro completion tracked! 25 minutes logged. Great effort on digital focus.");
        setSessionType("break");
        setTimeLeft(5 * 60);
      } else {
        alert("Break ended. Prepare your gaze for the next learning session.");
        setSessionType("focus");
        setTimeLeft(25 * 60);
      }
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, timeLeft, sessionType]);

  // Breathing circle guide loop (every 4s cycle)
  useEffect(() => {
    let breathInterval: NodeJS.Timeout | null = null;
    if (isPlaying && sessionType === "focus") {
      breathInterval = setInterval(() => {
        breathStateTimer.current = (breathStateTimer.current + 1) % 3;
        if (breathStateTimer.current === 0) {
          setBreathCycle("in");
        } else if (breathStateTimer.current === 1) {
          setBreathCycle("hold");
        } else {
          setBreathCycle("out");
        }
      }, 4000);
    }
    return () => {
      if (breathInterval) clearInterval(breathInterval);
    };
  }, [isPlaying, sessionType]);

  // Web Audio synth triggers
  const handleSoundStop = () => {
    try {
      if (osc1Ref.current) { osc1Ref.current.stop(); osc1Ref.current.disconnect(); osc1Ref.current = null; }
      if (osc2Ref.current) { osc2Ref.current.stop(); osc2Ref.current.disconnect(); osc2Ref.current = null; }
      if (gainNodeRef.current) { gainNodeRef.current.disconnect(); gainNodeRef.current = null; }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch (e) {
      console.warn("Synth cleanup err:", e);
    }
  };

  const handleSoundStart = () => {
    try {
      handleSoundStop(); // reset first

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const actx = new AudioContextClass();
      audioCtxRef.current = actx;

      const gainNode = actx.createGain();
      gainNode.gain.setValueAtTime(0.015, actx.currentTime); // very low ambient volume (pleasant background drone)
      gainNodeRef.current = gainNode;

      // Deep relaxing 110Hz drone (A2 note)
      const osc1 = actx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(110, actx.currentTime);

      // Slightly detuned oscillator for cosmic phase beating
      const osc2 = actx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(110.5, actx.currentTime);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(actx.destination);

      osc1.start();
      osc2.start();

      osc1Ref.current = osc1;
      osc2Ref.current = osc2;
    } catch (e) {
      console.warn("Audio Context init blocked:", e);
    }
  };

  const toggleAmbientSound = () => {
    if (soundEnabled) {
      handleSoundStop();
      setSoundEnabled(false);
    } else {
      handleSoundStart();
      setSoundEnabled(true);
    }
  };

  // Cleanup synthesizer sound when unmounting
  useEffect(() => {
    return () => {
      handleSoundStop();
    };
  }, []);

  const changeTimerSettings = (mins: number, type: "focus" | "break") => {
    setIsPlaying(false);
    setSessionType(type);
    setDuration(mins);
    setTimeLeft(mins * 60);
  };

  const formattedTime = () => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const addTask = () => {
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), text: newTaskText.trim(), done: false }]);
    setNewTaskText("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const totalCompletedMinutes = dailyGoals.reduce((acc, curr) => acc + curr.focusMinutesCompleted, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="wellness-dashboard">
      {/* LEFT COLUMN: INTERACTIVE POMODORO TIMER WORKSPACE (5 cols) */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col items-center text-center shadow-sm relative overflow-hidden" id="pomodoro-timer-box">
          {/* Header */}
          <div className="space-y-1 w-full text-center">
            <span className="text-xxs font-mono font-bold tracking-wider text-purple-600 uppercase">
              FocusGuard Wellness Core
            </span>
            <h3 className="text-lg font-sans font-semibold text-slate-900">Digital Productivity Timer</h3>
            <p className="text-xxs font-mono text-slate-500">MQA cognitive reset interval standard</p>
          </div>

          {/* Quick preset configurations */}
          <div className="flex gap-2.5 mt-4">
            <button
              id="set-pomodoro-25"
              onClick={() => changeTimerSettings(25, "focus")}
              className={`px-3 py-1 text-xxs font-mono rounded-md border cursor-pointer transition-all ${
                sessionType === "focus" && duration === 25
                  ? "bg-slate-900 text-white border-slate-900 font-semibold"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              25M Focus
            </button>
            <button
              id="set-pomodoro-50"
              onClick={() => changeTimerSettings(50, "focus")}
              className={`px-3 py-1 text-xxs font-mono rounded-md border cursor-pointer transition-all ${
                sessionType === "focus" && duration === 50
                  ? "bg-slate-900 text-white border-slate-900 font-semibold"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              50M Intensive
            </button>
            <button
              id="set-break-5"
              onClick={() => changeTimerSettings(5, "break")}
              className={`px-3 py-1 text-xxs font-mono rounded-md border cursor-pointer transition-all ${
                sessionType === "break"
                  ? "bg-emerald-600 text-white border-emerald-600 font-semibold"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              5M Rest
            </button>
          </div>

          {/* Glowing Animated Breath Circle ring matching countdown */}
          <div className="relative my-7 w-48 h-48 flex items-center justify-center">
            {/* Pulsing Breathing Background Circle inside SVG */}
            <div
              className={`absolute rounded-full border bg-slate-50/40 transition-all duration-3000 ${
                isPlaying && sessionType === "focus"
                  ? breathCycle === "in"
                    ? "w-44 h-44 border-purple-300/60 scale-105"
                    : breathCycle === "hold"
                    ? "w-40 h-40 border-purple-200 bg-purple-50/10 scale-100"
                    : "w-32 h-32 border-slate-200 scale-95"
                  : "w-36 h-36 border-slate-100"
              }`}
            />

            {/* Numeric display overlay */}
            <div className="relative z-10 flex flex-col items-center">
              <span className="text-4xl font-mono font-extrabold text-slate-900 tracking-tight select-none">
                {formattedTime()}
              </span>
              <span className="text-xxs font-mono uppercase text-slate-400 font-semibold mt-1">
                {sessionType === "focus" ? (isPlaying ? `Breathe: ${breathCycle}` : "Focus Block") : "Refueling"}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex w-full gap-3 pt-2">
            <button
              id="pomodoro-play"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex-1 py-2.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-1.5 cursor-pointer text-white transition-all ${
                isPlaying
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-slate-900 hover:bg-slate-800"
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? "Pause Session" : "Start Session"}
            </button>
            <button
              id="pomodoro-reset"
              onClick={() => {
                setIsPlaying(false);
                setTimeLeft(duration * 60);
              }}
              className="py-2.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              id="toggle-ambient"
              onClick={toggleAmbientSound}
              className={`py-2.5 px-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                soundEnabled
                  ? "border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100"
                  : "border-slate-200 hover:bg-slate-50 text-slate-400"
              }`}
              title="Toggle Audio Ambient Drone"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          <div className="text-xxs font-mono text-slate-400 mt-4 leading-relaxed max-w-xs">
            {soundEnabled ? (
              <span className="text-purple-600 font-bold">110Hz Healing Resonance Sound Wave Playing Block</span>
            ) : (
              "Enable passive ambient sound to calm focus neural triggers"
            )}
          </div>
        </div>

        {/* WORKSPACE TASKS LIST (Aiding focus action) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4" id="wellness-tasks-box">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-mono font-bold text-slate-900 uppercase">Focus Tasks</h4>
              <p className="text-xxs text-slate-500 font-sans mt-0.5">Increment study completed hours</p>
            </div>
            <span className="text-xxs font-mono bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.5 rounded">
              {tasks.filter((t) => t.done).length}/{tasks.length} Completed
            </span>
          </div>

          {/* Add mini inputs */}
          <div className="flex gap-1.5">
            <input
              id="task-input"
              type="text"
              placeholder="Inject new custom study goal..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              className="flex-grow min-w-0 px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:outline-none"
            />
            <button
              id="add-task-btn"
              onClick={addTask}
              className="px-3 bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs rounded-lg transition-colors cursor-pointer font-bold"
            >
              +
            </button>
          </div>

          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`p-2.5 rounded-lg border flex items-center gap-2.5 cursor-pointer text-xs transition-all ${
                  task.done
                    ? "bg-slate-50/50 border-slate-100 text-slate-400 line-through"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50/30"
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  readOnly
                  className="w-3.5 h-3.5 text-purple-600 rounded cursor-pointer pointer-events-none"
                />
                <span className="truncate">{task.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: HIGH-TECH WEEKLY STATS GRAPHS (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6" id="gaze-trends-box">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xxs font-mono font-bold text-slate-500 uppercase tracking-widest block">
                Historical Calibration Analytics
              </span>
              <h3 className="text-base font-sans font-semibold text-slate-900 mt-1">Study Duration & Goal Trends</h3>
            </div>
            <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg text-xxs font-mono">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> {totalCompletedMinutes} Total focused minutes
            </div>
          </div>

          {/* HIGH-FIDELITY CUSTOM SVG BAR GRAPH CHASSIS */}
          <div className="space-y-2">
            <div className="text-xxs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Focus minutes completed per day
            </div>

            {/* SVG Plot Wrapper */}
            <div className="w-full h-44 bg-slate-50/50 rounded-xl p-4 flex flex-col justify-between border border-slate-100">
              <div className="flex-grow flex items-end justify-between px-2 pt-2 relative">
                {/* Horizontal reference grid bounds */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                  <div className="w-full border-t border-slate-200 border-dashed" />
                  <div className="w-full border-t border-slate-200 border-dashed" />
                  <div className="w-full border-t border-slate-200 border-dashed" />
                </div>

                {dailyGoals.map((g, idx) => {
                  const maxVal = 220; // scale standard
                  const barHeight = Math.round((g.focusMinutesCompleted / maxVal) * 100);
                  const goalHeight = Math.round((g.focusMinutesGoal / maxVal) * 100);

                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 group relative z-10">
                      {/* Tooltip */}
                      <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white font-mono text-[9px] px-2 py-1 rounded shadow-md pointer-events-none text-center">
                        <div>{g.focusMinutesCompleted} Min</div>
                        <div className="text-slate-400 font-normal">Goal: {g.focusMinutesGoal}m</div>
                      </div>

                      {/* Bar Plot */}
                      <div className="w-6 sm:w-10 relative flex justify-center items-end" style={{ height: "100px" }}>
                        {/* Goal line tick marker */}
                        <div
                          className="absolute w-full border-b border-purple-500/80 z-20"
                          style={{ bottom: `${goalHeight}%` }}
                        />

                        {/* Completed Bar */}
                        <div
                          className={`w-full rounded-t-sm transition-all duration-1000 ${
                            g.focusMinutesCompleted >= g.focusMinutesGoal
                              ? "bg-slate-900 hover:bg-slate-800"
                              : "bg-purple-400/80 hover:bg-purple-500/80"
                          }`}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>

                      {/* Date details label */}
                      <span className="text-[10px] font-mono text-slate-500 mt-2 truncate max-w-[45px] sm:max-w-none text-center">
                        {g.date.split(" ").slice(0, 2).join(" ")}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Legend Indicator footer */}
              <div className="flex gap-4 items-center justify-center pt-2.5 border-t border-slate-100 text-[10px] font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-1.5 bg-slate-900 rounded-sm" /> Goal Completed
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-1.5 bg-purple-400/80 rounded-sm" /> Ongoing Progress
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-0 border-b border-purple-500/80" /> Daily Target Guideline
                </span>
              </div>
            </div>
          </div>

          {/* WELLNESS METRIC HIGHLIGHTS CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="wellness-stats-cards">
            {/* Stat Item 1 */}
            <div className="p-3 border border-slate-100 bg-slate-50/20 rounded-xl flex items-start gap-2.5">
              <div className="p-2 bg-slate-900 text-white rounded-lg">
                <Clock className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xxs font-mono text-slate-400 uppercase">Average Daily Focus</div>
                <div className="text-base font-semibold font-mono text-slate-900">165.2 Minutes</div>
              </div>
            </div>

            {/* Stat Item 2 */}
            <div className="p-3 border border-slate-100 bg-slate-50/20 rounded-xl flex items-start gap-2.5">
              <div className="p-2 bg-purple-600 text-white rounded-lg">
                <Award className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xxs font-mono text-slate-400 uppercase">Weekly Goal Rates</div>
                <div className="text-base font-semibold font-mono text-slate-900">82% Success</div>
              </div>
            </div>

            {/* Stat Item 3 */}
            <div className="p-3 border border-slate-100 bg-slate-50/20 rounded-xl flex items-start gap-2.5">
              <div className="p-2 bg-emerald-600 text-white rounded-lg">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xxs font-mono text-slate-400 uppercase">Activity Indexes</div>
                <div className="text-base font-semibold font-mono text-slate-900">92% Stable</div>
              </div>
            </div>
          </div>
        </div>

        {/* STUDY TIP CARDS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4" id="wellness-tips-box">
          <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-purple-600" /> FocusGuard Digital Health & Wellness Guidance
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STUDY_WELLNESS_TIPS.map((tip, index) => (
              <div
                key={index}
                className="p-3.5 border border-slate-100 rounded-xl space-y-1 bg-slate-50/10 hover:bg-slate-50/50 transition-colors"
              >
                <div className="text-xs font-sans font-semibold text-slate-900 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" /> {tip.title}
                </div>
                <p className="text-xxs text-slate-500 font-sans leading-relaxed">{tip.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
