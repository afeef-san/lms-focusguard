/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Course, DailyGoal, SystemUser, LectureAnalytics } from "../types";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Users, 
  GraduationCap, 
  Mail, 
  MessageSquare, 
  Bell, 
  BookOpen, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Video,
  FileText,
  Bookmark,
  Sparkles,
  ChevronRight,
  Tv,
  HelpCircle,
  X,
  Shield,
  VideoOff,
  Lock
} from "lucide-react";
import StudentWellness from "./StudentWellness";

interface CourseIndividualInterfaceProps {
  course: Course;
  onBack: () => void;
  onJoinActiveLecture: (courseId: string) => void;
  activeLectureCourseId: string | null;
  dailyGoals: DailyGoal[];
  onCompletePomodoro: () => void;
  currentUser?: SystemUser | null;
  analytics?: LectureAnalytics[];
  currentSemesterWeek?: number;
}

export default function CourseIndividualInterface({
  course,
  onBack,
  onJoinActiveLecture,
  activeLectureCourseId,
  dailyGoals,
  onCompletePomodoro,
  currentUser = null,
  analytics = [],
  currentSemesterWeek = 10,
}: CourseIndividualInterfaceProps) {
  const isLectureActive = activeLectureCourseId === course.id;
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentGaze, setConsentGaze] = useState(false);
  const [consentRecording, setConsentRecording] = useState(false);
  const [consentError, setConsentError] = useState("");

  // Get course-specific upcoming schedule
  const getComingUpScheduleForCourse = (code: string, scheduleDays: string) => {
    switch (code) {
      case "CSC413":
        return [
          {
            type: "Lecture",
            title: "Lecture 5: Core Engine Engagement Mapping",
            date: `Every Thursday (${scheduleDays})`,
            time: "10:00 AM - 12:00 PM",
            location: "FSKM Hall 3 & Hybrid Classroom",
            description: "Required sync lesson for MQA hybrid compliance and local telemetry collection."
          },
          {
            type: "Test",
            title: "Test 1: Neural Matrix Math & Evaluation",
            date: "Thursday, June 25, 2026",
            time: "11:05 AM - 12:00 PM",
            location: "Online (FocusGuard Monitor Active)",
            description: "Focuses on Advanced Algorithms, weights, and tensor shapes."
          },
          {
            type: "Project Milestone",
            title: "Milestone: Focus telemetry prototype demo",
            date: "Thursday, July 2, 2026",
            time: "Before 11:59 PM",
            location: "FocusGuard Portal Submission",
            description: "Submit video and repository of your client-side model orchestration."
          },
          {
            type: "Exam",
            title: "Final Examination Paper",
            date: "Friday, July 24, 2026",
            time: "9:00 AM - 12:00 PM",
            location: "Dewan Agung Tuanku Canselor (DATC)",
            description: "Closed book comprehensive examination. Brings standard scientific calculator."
          }
        ];
      case "ICT501":
        return [
          {
            type: "Lecture",
            title: "Practical Lab Focus: Drizzle & Realtime Websockets",
            date: `Every Wednesday (${scheduleDays})`,
            time: "2:00 PM - 5:00 PM",
            location: "FSKM Lab 4 & Remote Sync",
            description: "Constructing scalable database routes and local performance testing."
          },
          {
            type: "Test",
            title: "Quiz 2: Relational Schema Normalization",
            date: "Wednesday, June 24, 2026",
            time: "2:30 PM - 3:15 PM",
            location: "FSKM Lab 4",
            description: "Hands-on database structure and indexing test using real-world enterprise parameters."
          },
          {
            type: "Project Milestone",
            title: "Database System Prototype Submission",
            date: "Wednesday, July 8, 2026",
            time: "2:00 PM",
            location: "Git Classroom Pull Request",
            description: "Live demonstration with peer testing and review metrics."
          },
          {
            type: "Exam",
            title: "Final Examination (Practical Lab)",
            date: "Tuesday, July 28, 2026",
            time: "2:00 PM - 5:00 PM",
            location: "FSKM Computer Center Lab 2",
            description: "Comprehensive practical database programming test."
          }
        ];
      default:
        return [
          {
            type: "Lecture",
            title: "Dynamic Business Systems Overview",
            date: `Every Tuesday (${scheduleDays})`,
            time: "8:00 AM - 10:00 AM",
            location: "FSKM Seminar Room 2",
            description: "Weekly lecture covering lean startup model and business digital deployment."
          },
          {
            type: "Project Milestone",
            title: "Milestone 1: Elevator Pitch Presentation",
            date: "Tuesday, June 30, 2026",
            time: "8:15 AM - 10:00 AM",
            location: "FSKM Auditorium",
            description: "Pitching startup details face-to-face with invited industry panel."
          },
          {
            type: "Test",
            title: "Test 1: Digital Marketing Strategy Audit",
            date: "Tuesday, July 7, 2026",
            time: "9:00 AM - 10:00 AM",
            location: "LMS Canvas portal",
            description: "Covering SEO, analytics, funnel mapping, and cohort acquisition formulas."
          },
          {
            type: "Exam",
            title: "Final Project Business Pitch Submission",
            date: "Wednesday, July 15, 2026",
            time: "Before 11:59 PM",
            location: "National LMS Workspace Portal",
            description: "Comprehensive portfolio submission with financial sheets."
          }
        ];
    }
  };

  const scheduleItems = getComingUpScheduleForCourse(course.code, course.schedule);

  // Filter study tip
  const mockStudyTips = [
    "Prioritize deep focus cycles during high-cognitive neural computation blocks.",
    "Place your camera front-center to stabilize your gaze tracking vector and reduce calibration adjustments.",
    "Rest eyes every 20 minutes under standard 20-20-20 visual hygiene protocol.",
    "Calibrate your local space lighting to minimize focusguard telemetry jitter."
  ];
  const activeTip = mockStudyTips[Math.floor((course.title.charCodeAt(0) || 0) % mockStudyTips.length)];

  return (
    <div className="space-y-8 animate-in fade-in duration-300" id={`course-space-${course.id}`}>
      
      {/* 1. NAVIGATION BACK HEADER */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <button
          onClick={onBack}
          id="btn-back-to-courses"
          className="flex items-center gap-2 text-xs font-mono font-bold text-slate-600 hover:text-slate-900 transition-colors uppercase border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-lg w-fit cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> ← Back to Semester Courses Dashboard
        </button>
        
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono text-slate-500">Connected to UiTM Academic Cloud Node</span>
        </div>
      </div>

      {/* 2. COURSE SHIELD HERO HEADER */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden" id="course-hero-card">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full font-bold">
                {course.code}
              </span>
              <span className="text-xs font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                Semester 5 Space
              </span>
              <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-550/30 px-3 py-0.5 rounded-full font-bold">
                Active Enrolled
              </span>
              {(() => {
                const activeCourseAnalytics = analytics.find(
                  (a) => a.courseCode.toLowerCase() === course.code.toLowerCase()
                );
                const studentSummary = activeCourseAnalytics?.studentSummaries.find(
                  (st) => st.studentIdNum === currentUser?.idNumber
                );
                const weeks = studentSummary?.attendedWeeks || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
                const attendedCount = weeks.filter((w) => w <= currentSemesterWeek).length;
                const rate = parseFloat(((attendedCount / currentSemesterWeek) * 100).toFixed(1));
                const complies = rate >= 80;
                return (
                  <span className={`text-xs font-mono px-3 py-1 rounded-full font-bold border ${
                    complies 
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-550/35" 
                      : "bg-rose-500/15 text-rose-300 border-rose-500/25 animate-pulse"
                  }`}>
                    Term Attendance: {rate}% ({complies ? "MQA Safe" : "⚠️ Barred Alert"})
                  </span>
                );
              })()}
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-sans font-bold text-white tracking-tight">
              {course.title}
            </h1>
            
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl font-sans leading-relaxed">
              This space handles your personalized digital workspace for <span className="font-semibold text-white">{course.code}</span>. Execute your local study runs, track upcoming lectures/exams, and utilize the FocusGuard wellness engine below to regulate attention parameters safely while studying.
            </p>

            {/* Micro Details list card */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xxs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> {course.schedule}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-400" /> {course.enrollmentCount} Peers Enrolled
              </span>
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-purple-400" /> FSKM Department
              </span>
            </div>
          </div>

          {/* Right Column: Instructor Profile Card + Action */}
          <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800/80 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600/35 border border-indigo-500 flex items-center justify-center font-sans font-bold text-white text-sm">
                {course.lecturer.split(" ").slice(-1)[0][0] || "L"}
              </div>
              <div className="text-left font-sans">
                <span className="text-[10px] text-slate-500 font-mono block uppercase">Assigned Instructor</span>
                <h4 className="text-xs font-bold text-slate-200 truncate max-w-[170px]">{course.lecturer}</h4>
                <p className="text-[10px] text-slate-400">fskm@uitm.edu.my</p>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3">
              <div className="flex justify-between items-center text-xxs font-mono text-slate-400 mb-1.5">
                <span>Completed Tasks Progress</span>
                <span className="font-bold text-white">{course.progress}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-1 rounded-full transition-all duration-500"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>

            {/* Semester Attendance displays */}
            {(() => {
              const activeCourseAnalytics = analytics.find(
                (a) => a.courseCode.toLowerCase() === course.code.toLowerCase()
              );
              const studentSummary = activeCourseAnalytics?.studentSummaries.find(
                (st) => st.studentIdNum === currentUser?.idNumber
              );

              const weeks = studentSummary?.attendedWeeks || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
              const attendedCount = weeks.filter((w) => w <= currentSemesterWeek).length;
              const rate = parseFloat(((attendedCount / currentSemesterWeek) * 100).toFixed(1));
              const complies = rate >= 80;

              return (
                <div className="border-t border-slate-800/80 pt-3.5 space-y-2 text-left">
                  <div className="flex justify-between items-center text-xxs font-mono text-slate-400">
                    <span>Semester Attendance Rate (80% Limit)</span>
                    <span className={`font-black text-xs ${complies ? "text-emerald-400" : "text-rose-400 animate-pulse font-extrabold"}`}>
                      {rate}%
                    </span>
                  </div>
                  
                  {/* Attendance visual bar indicator */}
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-500 ${complies ? "bg-emerald-500" : "bg-rose-550 animate-pulse"}`}
                      style={{ width: `${rate}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">
                      Attended {attendedCount} of {currentSemesterWeek} classes
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold ${
                      complies 
                        ? "text-emerald-400 bg-emerald-950/40 border border-emerald-900/30" 
                        : "text-rose-400 bg-rose-950/40 border border-rose-900/30 animate-pulse font-extrabold"
                    }`}>
                      {complies ? "● MQA Safe" : "⚠️ Barred Limit"}
                    </span>
                  </div>

                  {/* Visual 1 to 14 weeks block strip */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] uppercase font-mono text-slate-505 block">Weekly Term Attendance Ledger:</span>
                    <div className="flex flex-wrap items-center gap-1.5 justify-start">
                      {Array.from({ length: 14 }, (_, i) => i + 1).map((wNum) => {
                        const isFuture = wNum > currentSemesterWeek;
                        const isAttended = weeks.includes(wNum);
                        
                        let circleClass = "";
                        let tooltip = "";
                        if (isFuture) {
                          circleClass = "bg-slate-900 text-slate-600 border-slate-850 cursor-not-allowed";
                          tooltip = `Week ${wNum} (Future class)`;
                        } else if (isAttended) {
                          circleClass = "bg-emerald-500/20 text-emerald-400 border-emerald-500/35";
                          tooltip = `Week ${wNum}: Attended`;
                        } else {
                          circleClass = "bg-rose-550/15 text-rose-450 border-rose-550/25 font-black";
                          tooltip = `Week ${wNum}: Missed`;
                        }

                        return (
                          <div
                            key={wNum}
                            title={tooltip}
                            className={`w-[18px] h-[18px] rounded text-[8.5px] font-bold font-mono flex items-center justify-center border transition-all ${circleClass}`}
                          >
                            {wNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Active Class Live Action */}
            {isLectureActive ? (
              <button
                id={`course-space-join-active-${course.id}`}
                onClick={() => {
                  setConsentGaze(false);
                  setConsentRecording(false);
                  setConsentError("");
                  setShowConsentModal(true);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xxs py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors animate-pulse cursor-pointer shadow-sm"
              >
                <Video className="w-3.5 h-3.5" /> LIVE CLASS ACTIVE - JOIN NOW
              </button>
            ) : (
              <div className="bg-slate-900 border border-slate-800/85 rounded-lg p-2.5 text-center text-[10px] font-mono text-slate-400 flex items-center justify-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> Physical Class Scheduled On {course.schedule.split(" ")[0]}s
              </div>
            )}
          </div>

        </div>

        {/* Absolute Background Accent Line */}
        <div className="absolute right-0 bottom-0 top-0 w-24 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
      </div>

      {/* 3. DOUBLE VIEW: COMING UP SCHEDULE AND STUDENT ADVISORY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="course-detailed-schedule-container">
        
        {/* Left 2 Cols: Upcoming lessons, assignments, test schedules */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-sans font-extrabold text-slate-950 uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" /> Coming Up Schedule (Tests, Exams & Milestones)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheduleItems.map((item, idx) => {
              const isExam = item.type === "Exam";
              const isTest = item.type === "Test";
              const isLecture = item.type === "Lecture";
              
              let themeBg = "bg-blue-50/30 border-blue-100 text-blue-900";
              let badgeClass = "bg-blue-600 text-white";
              let typeIcon = <BookOpen className="w-3.5 h-3.5 shrink-0" />;

              if (isExam) {
                themeBg = "bg-rose-50/30 border-rose-105 text-rose-950";
                badgeClass = "bg-rose-600 text-white";
                typeIcon = <GraduationCap className="w-3.5 h-3.5 shrink-0" />;
              } else if (isTest) {
                themeBg = "bg-amber-50/30 border-amber-105 text-amber-950";
                badgeClass = "bg-amber-600 text-white font-semibold";
                typeIcon = <AlertTriangle className="w-3.5 h-3.5 shrink-0" />;
              } else if (item.type === "Project Milestone") {
                themeBg = "bg-purple-50/30 border-purple-105 text-purple-950";
                badgeClass = "bg-purple-600 text-white";
                typeIcon = <CheckCircle className="w-3.5 h-3.5 shrink-0" />;
              }

              return (
                <div
                  key={idx}
                  className={`flex gap-3.5 p-4 rounded-xl border ${themeBg} hover:shadow-xs transition-smooth`}
                >
                  <div className="flex flex-col items-center justify-center shrink-0">
                    <div className={`p-2 rounded-xl bg-white text-slate-900 ${badgeClass} shadow-xs`}>
                      {typeIcon}
                    </div>
                    <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 font-bold block mt-1.5">
                      {item.type}
                    </span>
                  </div>

                  <div className="space-y-1.5 flex-grow min-w-0">
                    <h4 className="text-xs font-sans font-bold text-slate-900 leading-tight">
                      {item.title}
                    </h4>
                    <p className="text-[10.5px] text-slate-500 leading-relaxed font-sans line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex flex-col gap-y-0.5 text-[9.5px] font-mono text-slate-500 pt-0.5">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-slate-400" /> {item.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-400" /> {item.time}
                      </span>
                      <span className="mt-1 font-sans text-[9px] text-indigo-700 bg-indigo-50/80 px-1.5 py-0.5 rounded font-bold w-fit">
                        🏢 {item.location}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* LECTURER BROADCASTED SYLLABUS ACTIVITIES */}
          <div className="space-y-4 pt-6 mt-6 border-t border-slate-100 text-left">
            <h3 className="text-xs font-mono bg-indigo-50 text-indigo-700 border border-indigo-150 px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wider w-fit flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 animate-pulse" /> Live Teaching Cabin Interactive Broadcasts
            </h3>
            
            {(!course.activities || course.activities.length === 0) ? (
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-205 border-dashed text-center text-xs font-mono text-slate-400">
                No custom live session activities (lectures, tests, examinations) broadcasted yet for this subject cabin. Use the Lecturer Console to broadcast live academic interactions!
              </div>
            ) : (
              <div className="space-y-3">
                {course.activities.map((act) => {
                  let actBadgeColor = "text-blue-700 bg-blue-50 border-blue-150";
                  if (act.type === 'test') actBadgeColor = "text-amber-700 bg-amber-50 border-amber-150";
                  if (act.type === 'examination') actBadgeColor = "text-red-700 bg-red-50 border-red-150";
                  if (act.type === 'assignment') actBadgeColor = "text-purple-700 bg-purple-50 border-purple-150";

                  return (
                    <div key={act.id} className="flex gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors shadow-xxs">
                      <div className="flex flex-col items-center justify-center shrink-0 min-w-[90px]">
                        <span className={`text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 rounded border ${actBadgeColor} text-center block w-full`}>
                          {act.type}
                        </span>
                        <span className="text-[10px] uppercase font-mono text-slate-450 font-bold mt-1.5">
                          ● {act.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-left flex-grow">
                        <h4 className="text-xs font-sans font-extrabold text-slate-900 leading-tight">
                          {act.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-sans leading-snug">
                          {act.description}
                        </p>
                        <p className="text-[10px] font-mono text-indigo-600 font-semibold mt-1">
                          📢 Broadcast Date: {act.date}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Dynamic Local Study Advisory Cards */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-sans font-extrabold text-slate-950 uppercase tracking-wider">
              Subject Guide Notes
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg flex gap-2 text-indigo-950">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-xxs space-y-1">
                <span className="font-bold text-slate-900 font-mono block">Recommended Study Method:</span>
                <p className="font-sans text-slate-600 leading-normal">
                  {activeTip} Use the Pomodoro control below to sustain focused cognitive chunks during slide revision.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xxs font-mono text-slate-450 uppercase font-bold">Course Learning Outcomes</h4>
              <ul className="text-xxs font-sans text-slate-600 space-y-2 pl-1">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span>Formulate computational solutions conforming to MQA standards structure.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span>Implement secure algorithmic flows while optimizing local frame complexity.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span>Verify accuracy indices using gaze calibration tools.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* 4. INTEGRATED WELLNESS & PROCTORING COCKPIT */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <span className="text-xxs font-mono bg-purple-50 text-purple-705 border border-purple-150 px-2.5 py-0.5 rounded font-extrabold uppercase">
            Focus & Wellness Proctor Companion
          </span>
          <h2 className="text-lg font-sans font-bold text-slate-950 mt-1">
            FocusGuard Digital Study Buddy & Analytics HUD
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-1">
            Activate training cycles, engage Pleasant sound wave oscillators, and complete your tasks dedicated for <span className="font-bold text-slate-805">{course.code}</span> right here.
          </p>
        </div>

        <StudentWellness
          dailyGoals={dailyGoals}
          onCompletePomodoro={onCompletePomodoro}
        />
      </div>

      {/* SECURE CONSENT MODAL FOR ENTERING ACTIVE CLASSROOM */}
      {showConsentModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-left">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-450 shrink-0" />
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
                    LMS Secure Analytics & Digital Consent
                  </h3>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5 text-left">
                    Course Connection: <span className="font-bold text-white">{course.code} - {course.title}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowConsentModal(false);
                }}
                className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-xl flex gap-3 text-indigo-950">
                <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1 text-left">
                  <span className="font-sans font-bold block">Why is this consent requested?</span>
                  <p className="font-sans text-slate-600 font-medium leading-relaxed">
                    Under standard academic policies and hybrid assessment directives, attending this active, live session entails engagement insights verification. All telemetry analytics are fully non-invasive and processed instantly here in your local sandbox.
                  </p>
                </div>
              </div>

              {consentError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-650 rounded-lg text-xs font-medium font-sans flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {consentError}
                </div>
              )}

              <div className="space-y-4 py-1">
                <label className="flex items-start gap-3 p-3.5 hover:bg-slate-50 border border-slate-200 rounded-xl cursor-pointer transition-colors text-left">
                  <input
                    type="checkbox"
                    checked={consentGaze}
                    onChange={(e) => {
                      setConsentGaze(e.target.checked);
                      if (e.target.checked && consentRecording) setConsentError("");
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                  />
                  <div className="text-xs space-y-1">
                    <span className="font-bold text-slate-900 font-sans uppercase tracking-wider text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-left block w-fit">
                      Required Telemetry & Video Processing Consent
                    </span>
                    <p className="font-sans text-slate-700 font-medium leading-relaxed">
                      I consent to local gaze and video tracking. I explicitly acknowledge that gaze and video tracking will be processed <b className="text-indigo-900 font-bold">locally in my browser sandbox</b> and <b className="text-indigo-900 font-bold">shall not be uploaded to any server</b>. This processed intelligence supports local interface responsiveness, attention calibration guides, and quality evaluation insights for this course.
                    </p>
                    <span className="text-[10px] font-mono text-emerald-600 font-semibold block mt-1 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Fully processes locally in private runtime environment
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 hover:bg-slate-50 border border-slate-200 rounded-xl cursor-pointer transition-colors text-left">
                  <input
                    type="checkbox"
                    checked={consentRecording}
                    onChange={(e) => {
                      setConsentRecording(e.target.checked);
                      if (consentGaze && e.target.checked) setConsentError("");
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                  />
                  <div className="text-xs space-y-1">
                    <span className="font-bold text-slate-900 font-sans uppercase tracking-wider text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-left block w-fit">
                      Separate Synchronous Class Recording Consent
                    </span>
                    <p className="font-sans text-slate-700 font-medium leading-relaxed">
                      I consent to standard live academic class recording. I acknowledge that separate from any telemetry or engagement analytics, this live lecture is recorded by the host for standard revision replays, study archives, and institutional reporting.
                    </p>
                    <span className="text-[10px] font-mono text-slate-400 block mt-1 flex items-center gap-1">
                      <Video className="w-3 h-3 text-slate-400" /> Academic archive video session recording consent
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-end items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowConsentModal(false);
                }}
                className="w-full sm:w-auto px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-mono font-medium rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!consentGaze) {
                    setConsentError("You must agree that gaze and video tracking are processed locally to enter the lecture room.");
                    return;
                  }
                  if (!consentRecording) {
                    setConsentError("You must consent to class recording of this lecture to proceed.");
                    return;
                  }
                  
                  setShowConsentModal(false);
                  onJoinActiveLecture(course.id);
                }}
                className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" /> Agree & Proceed to Lecture Room
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
