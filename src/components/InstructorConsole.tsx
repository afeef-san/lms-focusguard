/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { LectureAnalytics, Course, SystemUser, RegistrationRequest, CourseActivity } from "../types";
import {
  Users,
  Clock,
  TrendingDown,
  TrendingUp,
  Award,
  AlertTriangle,
  Download,
  Search,
  CheckCircle,
  FileSpreadsheet,
  ChevronRight,
  BookOpen,
  Maximize2,
  Printer,
  Calendar,
  Layers,
  Sparkles,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  ExternalLink,
  Activity,
  Info,
  Tv,
  Power,
  Minimize2
} from "lucide-react";

interface InstructorConsoleProps {
  analytics: LectureAnalytics[];
  courses: Course[];
  currentUser?: SystemUser | null;
  registrationRequests: RegistrationRequest[];
  onRespondToRegistration: (requestId: string, approve: boolean) => void;
  onCreateCourseActivity: (courseId: string, activity: Omit<CourseActivity, 'id'>) => void;
  currentSemesterWeek?: number;
  onSetCurrentSemesterWeek?: (week: number) => void;
  onToggleSemesterAttendanceWeek?: (courseCode: string, studentIdNum: string, week: number) => void;
}

export default function InstructorConsole({
  analytics,
  courses,
  currentUser,
  registrationRequests,
  onRespondToRegistration,
  onCreateCourseActivity,
  currentSemesterWeek = 10,
  onSetCurrentSemesterWeek,
  onToggleSemesterAttendanceWeek,
}: InstructorConsoleProps) {
  const [selectedLectureIndex, setSelectedLectureIndex] = useState(0);
  const [selectedSlideId, setSelectedSlideId] = useState<number | null>(3); // slide 3 default (Matrix math dip)
  const [rosterSearch, setRosterSearch] = useState("");
  const [isCompilingMQA, setIsCompilingMQA] = useState(false);
  const [mqaReport, setMqaReport] = useState<string | null>(null);

  // Integrated Live Teaching & Meeting Platform states
  const [activeMeetingCourse, setActiveMeetingCourse] = useState<Course | null>(null);
  const [meetingActive, setMeetingActive] = useState(false);
  const [meetingRecording, setMeetingRecording] = useState(false);
  const [meetingRecordDuration, setMeetingRecordDuration] = useState(0);
  const [meetingMic, setMeetingMic] = useState(true);
  const [meetingCamera, setMeetingCamera] = useState(true);
  const [meetingScreenShare, setMeetingScreenShare] = useState(false);
  const [showInstructorShareMenu, setShowInstructorShareMenu] = useState(false);
  const [instructorShareConfig, setInstructorShareConfig] = useState<{ windowType: string; source: string } | null>(null);
  const [meetingFocusGuard, setMeetingFocusGuard] = useState(false);
  const [simulatedAttention, setSimulatedAttention] = useState(82);
  const [meetingLogs, setMeetingLogs] = useState<string[]>([
    "System: Session successfully connected.",
    "System: Peer pipeline active - 42 candidates connected.",
    "FocusGuard: Engine loaded successfully (WebAssembly backend)."
  ]);

  const [fullScreenLecturerVideo, setFullScreenLecturerVideo] = useState(false);
  const [fullScreenStudentFeed, setFullScreenStudentFeed] = useState<any | null>(null);
  const [broadcastingWarning, setBroadcastingWarning] = useState<string | null>(null);
  const [pendingToggle, setPendingToggle] = useState<{
    courseCode: string;
    studentIdNum: string;
    studentName: string;
    week: number;
    currentStatus: boolean;
  } | null>(null);

  // Dynamic Course Activity construction state hooks
  const [activityType, setActivityType] = useState<"lecture" | "test" | "examination" | "assignment">("lecture");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [activityDescription, setActivityDescription] = useState("");
  const [activitySuccessMessage, setActivitySuccessMessage] = useState("");

  const handleAddNewActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMeetingCourse) return;
    if (!activityTitle.trim()) return;

    let formattedDate = activityDate.trim();
    if (formattedDate) {
      const parsedDate = new Date(formattedDate);
      if (!isNaN(parsedDate.getTime())) {
        formattedDate = parsedDate.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
      }
    } else {
      formattedDate = new Date().toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
    }
    
    onCreateCourseActivity(activeMeetingCourse.id, {
      type: activityType,
      title: activityTitle.trim(),
      date: formattedDate,
      description: activityDescription.trim() || "Course activity published inside Live Cabin.",
      status: "ongoing"
    });

    setActivityTitle("");
    setActivityDate("");
    setActivityDescription("");
    setActivitySuccessMessage("✓ Subject cabin activity successfully broadcasted!");
    setTimeout(() => {
      setActivitySuccessMessage("");
    }, 3000);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  React.useEffect(() => {
    let interval: any = null;
    if (meetingRecording && meetingActive) {
      interval = setInterval(() => {
        setMeetingRecordDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setMeetingRecordDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [meetingRecording, meetingActive]);

  // Filter courses based on logged-in instructor's name if currentUser is an instructor
  const instructorAssignedCourses = React.useMemo(() => {
    if (!currentUser) return courses;
    
    // Normalize and strip punctuation, lowercasing all words
    const cleanWords = (nameStr: string) => {
      return nameStr
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") // remove punctuation like periods inside ts. and dr.
        .split(/\s+/)
        .filter(w => {
          const word = w.trim();
          return (
            word.length > 2 &&
            word !== "profesor" &&
            word !== "madya" &&
            word !== "puan" &&
            word !== "encik" &&
            word !== "dr" &&
            word !== "ts" &&
            word !== "cik" &&
            word !== "sir"
          );
        });
    };

    const userWords = cleanWords(currentUser.name);

    const matched = courses.filter((course) => {
      const lecturerWords = cleanWords(course.lecturer);
      
      // Check if any of the meaningful words in currentUser's name match any of the lecturer's name
      return userWords.some(userWord => lecturerWords.includes(userWord));
    });

    // Return only matched courses representing assigned classes
    return matched;
  }, [courses, currentUser]);

  // Simulate metrics and logs when FocusGuard is analyzing in the meeting room
  React.useEffect(() => {
    if (!meetingFocusGuard || !activeMeetingCourse || !meetingActive) return;

    const interval = setInterval(() => {
      // Fluctuate attention code
      setSimulatedAttention((prev) => {
        const diff = Math.floor(Math.random() * 7) - 3; // -3 to +3
        const next = prev + diff;
        return Math.max(65, Math.min(95, next));
      });

      // Append random mock telemetry events
      const eventCandidates = [
        "FocusGuard [Telemetry]: Mohammad Faizul Afeef Chew - Gaze direction stabilized (+0.82 accuracy)",
        "FocusGuard [TabWatcher]: Siti Aminah - document blur logged (Tab Switched)",
        "FocusGuard [Engagement]: Ahmad Rusli - active notes input packet received",
        "FocusGuard [Presence]: Ibrahim - facial orientation vector within compliance margins",
        "FocusGuard [Log]: Calibration frame updated for Student Endpoint #15",
        "FocusGuard [Metrics]: Class average attention index refreshed",
        "FocusGuard [Privacy]: Zero image cache verified, numerical coordinates decrypted"
      ];

      const rIdx = Math.floor(Math.random() * eventCandidates.length);
      const newLog = `[${new Date().toLocaleTimeString()}] ${eventCandidates[rIdx]}`;
      
      setMeetingLogs((prev) => [newLog, ...prev.slice(0, 8)]);
    }, 2800);

    return () => clearInterval(interval);
  }, [meetingFocusGuard, activeMeetingCourse]);

  // Mapping of all student matric IDs to names for high fidelity listing
  const KNOWN_STUDENTS_MAP = React.useMemo(() => ({
    "2026170063": { name: "Mohammad Faizul Afeef Chew", id: "s2" },
    "2026131499": { name: "Siti Khadijah", id: "u-4" },
    "2026120455": { name: "Farah Anis", id: "u-5" },
    "2018829144": { name: "Ahmad Irfan", id: "u-6" },
    "2026942235": { name: "Muhammad Hakam Musawi bin Mohd Hamdi", id: "s1" },
    "2026165241": { name: "Suriati binti Zainuddin", id: "s3" },
    "2026503881": { name: "Farrah Najwa binti Azali", id: "s4" },
    "2026887112": { name: "Ahmad Danish bin Kamal", id: "s5" },
    "2026411204": { name: "Nurul Izzah binti Rosli", id: "s6" },
    "2026211995": { name: "Zulfadhli bin Harun", id: "s7" }
  } as Record<string, { name: string; id: string }>), []);

  // Dynamically select analytics that matches the active meeting course, else default to index 0
  const activeAnalytics = React.useMemo(() => {
    let baseAnalytics;
    if (activeMeetingCourse) {
      const found = analytics.find(
        (a) => a.courseCode.toLowerCase() === activeMeetingCourse.code.toLowerCase()
      );
      baseAnalytics = found ? { ...found } : { ...analytics[0], courseCode: activeMeetingCourse.code };
    } else {
      baseAnalytics = { ...(analytics[selectedLectureIndex] || analytics[0]) };
    }

    // Now, let's enrich baseAnalytics with the enrolled student list if available
    if (activeMeetingCourse && activeMeetingCourse.enrolledStudentIds) {
      const enrolledIds = activeMeetingCourse.enrolledStudentIds;
      const enrichedSummaries = enrolledIds.map((idNum) => {
        // Look if it's already in baseAnalytics
        const existing = baseAnalytics.studentSummaries.find((s) => s.studentIdNum === idNum);
        if (existing) return existing;

        // Otherwise generate a custom one matching KNOWN_STUDENTS_MAP
        const known = KNOWN_STUDENTS_MAP[idNum] || { name: `Student (${idNum})`, id: `s-gen-${idNum}` };
        return {
          studentId: known.id,
          studentName: known.name,
          studentIdNum: idNum,
          avgFocus: 75 + Math.floor(Math.sin(parseInt(idNum || "0")) * 10 + 5), // semi-stable focus score
          tabSwitches: Math.abs(parseInt(idNum || "0")) % 3,
          afkCount: Math.abs(parseInt(idNum || "0")) % 2,
          notesTakenSize: 300 + (Math.abs(parseInt(idNum || "0")) % 600),
          attendanceRate: 90 + (Math.abs(parseInt(idNum || "0")) % 11),
          attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        };
      });
      baseAnalytics.studentSummaries = enrichedSummaries;
      baseAnalytics.totalStudents = enrolledIds.length;
    }

    return baseAnalytics;
  }, [analytics, activeMeetingCourse, selectedLectureIndex, KNOWN_STUDENTS_MAP]);

  const filteredStudents = React.useMemo(() => {
    let list = activeAnalytics.studentSummaries;
    if (activeMeetingCourse) {
      const enrolledIds = activeMeetingCourse.enrolledStudentIds || [];
      list = list.filter((st) => enrolledIds.includes(st.studentIdNum));
    }
    return list.filter(
      (student) =>
        student.studentName.toLowerCase().includes(rosterSearch.toLowerCase()) ||
        student.studentIdNum.includes(rosterSearch)
    );
  }, [activeAnalytics, activeMeetingCourse, rosterSearch]);

  const selectedSlideData = activeAnalytics.slideDropoffs.find((s) => s.slideId === selectedSlideId);

  const handleCompileMQAReport = () => {
    setIsCompilingMQA(true);
    setTimeout(() => {
      setIsCompilingMQA(false);
      // Generate standard Malaysia Qualification Agency (MQA) hybrid learning report structure
      const reportHtml = `
========================================================================
MALAYSIAN QUALIFICATIONS AGENCY (MQA) VERIFIABLE ACTIVITY REPORT
========================================================================
Institution  : Universiti Teknologi MARA (UiTM), Shah Alam
Faculty      : Faculty of Computer and Mathematical Sciences (FSKM)
Academic Unit: ${activeAnalytics.courseCode} - Core Analytics Program
Lecture Ref  : ${activeAnalytics.lectureTitle} (Active Session)
Auditor ID   : FSKM-MQA-2026-64903

ENGAGEMENT OUTCOME PROFILE STATISTICAL INDEXES:
------------------------------------------------------------------------
• Total Registered Candidates  : ${activeAnalytics.totalStudents} Students
• Class Average Attendance Rate : 97.4%
• Verifiable Focus Score Baseline: ${activeAnalytics.avgFocusScore}%
• Pupil Symmetry Gaze Lock Ratio: 81.2%
• Active Note Interaction Ratio : 79.4%
• Document Hidden Interruptions: Avg 2.4 Tab Switches/Student

VERIFICATION OF VERIFIABLE INDEPENDENT STUDY COMPLIANCE:
FocusGuard hereby confirms that all pupil landmarks, mouse engagement bounds, 
and browser tab active frames are derived and computed 100% locally on candidate 
client nodes under PDPA privacy provisions. Image data remains unrecorded.

Certified with Digital Signature Stamp:
[AIVORA SIGNATURE CALIBRATOR SHA-256: 4e9f7329b3af8c86d115fdca287950c]
Date Verified: ${new Date().toLocaleDateString("en-MY", { year: 'numeric', month: 'long', day: 'numeric' })}
========================================================================
      `;
      setMqaReport(reportHtml);
    }, 1200);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-8" id="instructor-portal">

      {/* MAIN INSTRUCTOR VIEW: ONLY DISPLAYS ASSIGNED CLASSES SELECTION PORTAL */}
      {!activeMeetingCourse && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 animate-fade-in" id="classes-supervision-panel">
          <div>
            <span className="text-xxs font-mono bg-indigo-50 text-indigo-700 border border-indigo-150 px-2.5 py-0.5 rounded font-bold uppercase">
              Assigned Classes & Live Cabin Portal
            </span>
            <h2 className="text-lg font-sans font-semibold text-slate-900 mt-1">
              FSKM Assigned Classes Dashboard Leadership
            </h2>
            <p className="text-xs text-slate-500 font-sans mt-1">
              Welcome, <span className="font-semibold text-slate-800">{currentUser?.name || "Lecturer"}</span>. Select one of your assigned active courses below to open the dedicated classroom flight center, manage media devices, and view telemetry metrics.
            </p>
          </div>

          {instructorAssignedCourses.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center max-w-lg mx-auto space-y-3 my-4">
              <div className="text-slate-400">
                <Users className="w-10 h-10 mx-auto" strokeWidth={1.5} />
              </div>
              <h3 className="font-sans font-bold text-slate-900 text-sm">No Assigned Classes Found</h3>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                We did not find any active courses in the FSKM roster database matching your instructor profile name (<span className="font-semibold text-slate-700">{currentUser?.name || "unidentified"}</span>). Please contact the academic administration to get assigned classes registered.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1" id="instructor-courses-grid">
              {instructorAssignedCourses.map((course) => {
                return (
                  <div
                    key={course.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-slate-450 hover:shadow-sm transition-all flex flex-col justify-between space-y-4 text-left"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-xxs font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-bold">
                          {course.code}
                        </span>
                        <span className="text-[10px] text-slate-400 font-sans flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {course.enrollmentCount} Enrolled
                        </span>
                      </div>
                      <h3 className="text-xs font-sans font-bold text-slate-900 mt-2 line-clamp-1">
                        {course.title}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-mono mt-2 space-y-1">
                        <p className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.schedule}
                        </p>
                        <p className="text-[10px] text-slate-400 italic">
                          Lecturer: {course.lecturer}
                        </p>
                      </div>
                    </div>

                    <button
                      id={`launch-meeting-${course.id}`}
                      onClick={() => {
                        setActiveMeetingCourse(course);
                        setMeetingActive(false);
                        setMeetingRecording(false);
                        setMeetingRecordDuration(0);
                        setMeetingMic(true);
                        setMeetingCamera(false); // don't auto start camera stream
                        setMeetingScreenShare(false);
                        setMeetingFocusGuard(false);
                        setSelectedSlideId(3); // math equation slide dip default
                        setMqaReport(null);
                        setMeetingLogs([
                          `[${new Date().toLocaleTimeString()}] System: Teaching Cabin loaded for ${course.code}. Video stream is OFFLINE.`,
                          `[${new Date().toLocaleTimeString()}] System: Click 'Launch Live Video Meeting' to start the interactive session.`,
                          `[${new Date().toLocaleTimeString()}] FocusGuard: Engine standby.`
                        ]);
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-950 text-white font-mono text-xs py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-xxs cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" /> Launch Teaching Cabin & Meet
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. REGISTRATION APPROVAL REQUESTS INBOX (MAIN INSTRUCTOR HOME) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 text-left mt-8" id="registration-approvals-inbox">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xxs font-mono font-bold uppercase shrink-0">
                <Users className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Student Enrollment Request Center
              </div>
              <h2 className="text-base font-sans font-extrabold text-slate-900 mt-2">
                FSKM Course Enrolment Request Approvals
              </h2>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                The following students have submitted requests to enroll in one of your assigned courses. Approving a student instantly adds them to your class cabin roster below.
              </p>
            </div>

            {(() => {
              // Filter registration requests relevant to the instructor's courses
              const relevantRequests = (registrationRequests || []).filter(r =>
                instructorAssignedCourses.some(course => course.id === r.courseId)
              );

              const pendingRequests = relevantRequests.filter(r => r.status === 'pending');

              if (relevantRequests.length === 0) {
                return (
                  <div className="bg-slate-50 rounded-xl p-6 text-center text-xs font-mono text-slate-400 border border-slate-150">
                    No subject registration requests filed or pending for your assigned classes.
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  <div className="text-[10px] uppercase font-mono text-slate-400 font-bold">
                    Active Requests Log: {pendingRequests.length} pending, {relevantRequests.length - pendingRequests.length} history
                  </div>
                  
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-sans text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900 text-white font-mono uppercase text-[9.5px] border-b border-slate-800">
                            <th className="px-4 py-3">Student Particulars</th>
                            <th className="px-4 py-3">Subject Requested</th>
                            <th className="px-4 py-3">Faculty / Email</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {relevantRequests.map((req) => {
                            return (
                              <tr key={req.id} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3.5">
                                  <p className="font-bold text-slate-900">{req.studentName}</p>
                                  <p className="text-[10px] font-mono text-slate-400">ID: {req.studentIdNum}</p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="text-[10.5px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded mr-1.5">
                                    {req.courseCode}
                                  </span>
                                  <span className="text-slate-700 font-semibold">{req.courseTitle}</span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="text-slate-600 font-mono">{req.studentEmail}</p>
                                  <p className="text-[10px] text-slate-400 uppercase font-mono">UiTM Active Matric</p>
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  {req.status === 'pending' ? (
                                    <div className="flex gap-2 justify-end">
                                      <button
                                        onClick={() => onRespondToRegistration(req.id, false)}
                                        className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-650 rounded border border-red-200 text-xxs font-mono font-bold cursor-pointer transition-colors"
                                      >
                                        Reject
                                      </button>
                                      <button
                                        onClick={() => onRespondToRegistration(req.id, true)}
                                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded border border-emerald-500 text-xxs font-mono font-extrabold cursor-pointer transition-colors shadow-xs"
                                        id={`btn-approve-${req.id}`}
                                      >
                                        Approve & Enroll
                                      </button>
                                    </div>
                                  ) : (
                                    <span className={`inline-block px-2.5 py-1 rounded text-xxs font-mono font-bold uppercase border ${
                                      req.status === 'approved' 
                                        ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                                        : "bg-red-50 text-red-800 border-red-200"
                                    }`}>
                                      {req.status === 'approved' ? "✓ Approved" : "✗ Rejected"}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* IMMERSIVE LIVE TEACHING CABIN & REAL-TIME FOCUSGUARD ANALYTICS PANEL */}
      {activeMeetingCourse && (
        <div className="fixed inset-0 bg-slate-950 z-[9999] overflow-y-auto p-4 md:p-8" id="live-teaching-cabin-overlay">
          <div className="max-w-7xl mx-auto space-y-8" id="live-teaching-cabin">
            
            {/* STUNNING CLASS HEADER BLOCK */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-lg">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-red-650 animate-pulse text-white px-2.5 py-0.5 rounded font-extrabold uppercase tracking-widest">
                    🔴 LIVE TEACHING PLATFORM ACTIVE
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded">
                    UiTM Room: FSKM-{activeMeetingCourse.code}
                  </span>
                </div>
                <h2 className="text-xl font-sans font-black text-white mt-1">
                  {activeMeetingCourse.code} — {activeMeetingCourse.title}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-400 font-sans">
                  <span>Semester: {activeMeetingCourse.semester}</span>
                  <span>•</span>
                  <span>Lecturer: {activeMeetingCourse.lecturer}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {meetingActive && (
                  <div className="text-right mr-2 hidden sm:block">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Session Elapsed</p>
                    <p className="text-sm font-mono font-extrabold text-emerald-400">00:14:38</p>
                  </div>
                )}

                <button
                  id="exit-dashboard-btn"
                  type="button"
                  onClick={() => {
                    setActiveMeetingCourse(null);
                    setMeetingFocusGuard(false);
                    setMeetingActive(false);
                    setMeetingRecording(false);
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-707 text-slate-100 border border-slate-700 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md uppercase tracking-wider"
                >
                  <ExternalLink className="w-4 h-4" /> Exit
                </button>
              </div>
            </div>

            {/* MAIN VIDEO & CONTROL CONSOLE STREAM */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* LENS 1: VIDEOSTREAM FEED CANVAS */}
              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between min-h-[420px] relative overflow-hidden shadow-lg">
                <div className="flex justify-between items-center relative z-10 border-b border-slate-800/60 pb-3">
                  <span className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                    🖥️ Live Stream Feed Pipeline
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono bg-slate-950 px-2.5 py-1 rounded-md border border-slate-850">
                      <span>1080p @ 60 FPS</span>
                      <span>•</span>
                      <span>H.264 WebRTC</span>
                    </div>
                    {meetingActive && (
                      <button
                        type="button"
                        onClick={() => setFullScreenLecturerVideo(true)}
                        className="p-1 px-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                        title="View Full Screen Video Feed"
                      >
                        <Maximize2 className="w-3 h-3" /> Full Screen
                      </button>
                    )}
                  </div>
                </div>

                <div className="my-6 flex-1 min-h-[260px] rounded-2xl relative overflow-hidden bg-slate-950 border border-slate-850 flex items-center justify-center">
                  <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />
                  
                  {!meetingActive ? (
                    <div className="text-center space-y-4 animate-fade-in relative z-10 px-6 py-6 md:py-8">
                      <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto shadow-md relative overflow-hidden">
                        <VideoOff className="w-7 h-7 text-indigo-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-mono font-bold text-slate-200">Video Broadcast is Standby / Offline</p>
                        <p className="text-[10px] text-slate-400 max-w-sm mx-auto font-sans">
                          Click below or in the footer to initialize peer WebRTC pipelines and start streaming to enrolled candidates.
                        </p>
                      </div>
                      <button
                        id="start-inner-meeting-btn"
                        type="button"
                        onClick={() => {
                          setMeetingActive(true);
                          setMeetingCamera(true);
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] System: Live video meeting broadcast successfully established.`,
                            `[${new Date().toLocaleTimeString()}] System: 42 student endpoints synced.`,
                            ...prev
                          ]);
                        }}
                        className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-600 hover:to-indigo-700 text-white font-mono text-[11px] rounded-lg font-bold transition-all shadow-md flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" /> Start Live Video Meeting Now
                      </button>
                    </div>
                  ) : (showInstructorShareMenu && !meetingScreenShare) ? (
                    <div className="absolute inset-x-4 inset-y-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/95 p-5 flex flex-col justify-between relative overflow-hidden animate-fade-in text-center z-20">
                      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] [background-size:100%_4px]" />
                      <div className="flex justify-between items-center border-b border-slate-800 pb-2 relative z-10">
                        <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Select Broadcast Screen Source</span>
                        <button 
                          onClick={() => setShowInstructorShareMenu(false)}
                          className="text-slate-400 hover:text-white cursor-pointer font-mono text-[9px] bg-slate-800 px-2 py-0.5 rounded"
                        >
                          Cancel [X]
                        </button>
                      </div>

                      <div className="py-2 relative z-10">
                        <p className="text-[10.5px] text-slate-400 font-sans max-w-md mx-auto mb-3.5">
                          Select one of your virtual video buffers to broadcast high-definition desktop pipelines directly to all student classrooms:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-md mx-auto">
                          <button
                            type="button"
                            onClick={() => {
                              setMeetingScreenShare(true);
                              setShowInstructorShareMenu(false);
                              setInstructorShareConfig({ windowType: "entire", source: "Primary Desktop Workspace" });
                              setMeetingLogs((prev) => [
                                `[${new Date().toLocaleTimeString()}] System: Started sharing Entire Desktop Workspace`,
                                ...prev
                              ]);
                            }}
                            className="py-2.5 px-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-purple-500 rounded-lg text-[10px] font-mono text-center flex flex-col items-center justify-center gap-1 cursor-pointer text-slate-300 transition-all font-semibold"
                          >
                            <Tv className="w-4.5 h-4.5 text-purple-400" />
                            <span>Entire Display</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setMeetingScreenShare(true);
                              setShowInstructorShareMenu(false);
                              setInstructorShareConfig({ windowType: "window", source: "Visual Studio Code Roster" });
                              setMeetingLogs((prev) => [
                                `[${new Date().toLocaleTimeString()}] System: Started sharing Visual Studio Code window`,
                                ...prev
                              ]);
                            }}
                            className="py-2.5 px-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-purple-500 rounded-lg text-[10px] font-mono text-center flex flex-col items-center justify-center gap-1 cursor-pointer text-slate-300 transition-all font-semibold"
                          >
                            <Video className="w-4.5 h-4.5 text-indigo-400" />
                            <span>App Window</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setMeetingScreenShare(true);
                              setShowInstructorShareMenu(false);
                              setInstructorShareConfig({ windowType: "tab", source: "UiTM Instructor Portal" });
                              setMeetingLogs((prev) => [
                                `[${new Date().toLocaleTimeString()}] System: Started sharing Instructor Portal web tab`,
                                ...prev
                              ]);
                            }}
                            className="py-2.5 px-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-purple-500 rounded-lg text-[10px] font-mono text-center flex flex-col items-center justify-center gap-1 cursor-pointer text-slate-300 transition-all font-semibold"
                          >
                            <Tv className="w-4.5 h-4.5 text-emerald-400" />
                            <span>Chrome Tab</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[9px] font-mono text-slate-500 relative z-10">
                        * High-fidelity WebRTC codec stream with 60ms latency threshold bounds
                      </div>
                    </div>
                  ) : meetingScreenShare ? (
                    <div className="absolute inset-x-4 inset-y-4 rounded-xl border border-dashed border-purple-500/50 bg-purple-950/25 p-6 flex flex-col justify-between relative overflow-hidden animate-fade-in text-center">
                      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] [background-size:100%_4px]" />
                      <div className="flex justify-between items-center text-left">
                        <span className="text-[10.5px] font-mono text-purple-400 font-bold bg-purple-500/20 px-2 py-1 rounded">
                          🖥️ Screen Broadcast Feed (Active)
                        </span>
                        <span className="text-[9px] font-mono text-purple-300 font-semibold bg-slate-900 border border-purple-950 px-2 py-0.5 rounded">
                          Source: {instructorShareConfig?.source || "Primary Desktop Display"} ({instructorShareConfig?.windowType || "entire"})
                        </span>
                      </div>

                      <div className="py-2 space-y-2">
                        <Tv className="w-12 h-12 text-purple-400 mx-auto animate-pulse" />
                        <h4 className="text-xs font-mono font-bold text-slate-300">
                          Broadcasting {instructorShareConfig?.source || "Lecture Slide deck"}
                        </h4>
                        <p className="text-[10px] text-slate-400 max-w-sm mx-auto font-sans leading-relaxed">
                          Students are currently viewing your real-time {instructorShareConfig?.windowType || "workspace"} feed. FocusGuard maps attention overlay metrics in dynamic latency bounds.
                        </p>
                      </div>

                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMeetingScreenShare(false);
                            setInstructorShareConfig(null);
                            setMeetingLogs((prev) => [
                              `[${new Date().toLocaleTimeString()}] System: Desktop screen share HALTED`,
                              ...prev
                            ]);
                          }}
                          className="px-3 py-1 bg-red-650 hover:bg-red-750 text-white font-mono text-[9px] rounded-md font-bold transition-all uppercase cursor-pointer"
                        >
                          Stop Share Broadcast
                        </button>
                      </div>
                    </div>
                  ) : meetingCamera ? (
                    <div className="text-center space-y-4 animate-fade-in relative z-10">
                      <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto shadow-lg relative overflow-hidden">
                        <span className="absolute inset-0 bg-emerald-500/10 animate-pulse" />
                        <Video className="w-8 h-8 text-emerald-400 animate-pulse" />
                      </div>
                      <div>
                        <p className="text-xs font-mono font-bold text-slate-200">Instructor Video Feed Active</p>
                        <p className="text-[10px] text-slate-400 mt-1 font-sans">{currentUser?.name || "Lecturer"}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-3 animate-fade-in relative z-10">
                      <div className="w-16 h-16 rounded-full bg-slate-850 border border-slate-700 flex items-center justify-center mx-auto">
                        <VideoOff className="w-6 h-6 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-xs font-mono text-slate-400">All Video Outputs Muted</p>
                        <p className="text-[9px] text-amber-500 font-mono">No video frames broadcasting to room session</p>
                      </div>
                    </div>
                  )}

                  {meetingActive && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-slate-900/90 border border-slate-850 px-3 py-1 rounded-full text-[10px] font-mono">
                      {meetingMic ? (
                        <>
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block shrink-0" />
                          <span className="text-emerald-400 font-bold uppercase text-[9px]">Mic Open</span>
                        </>
                      ) : (
                        <>
                          <span className="h-2 w-2 rounded-full bg-red-655 inline-block shrink-0" />
                          <span className="text-red-550 font-bold uppercase text-[9px]">Mic Muted</span>
                        </>
                      )}
                    </div>
                  )}

                  {meetingActive && meetingRecording && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-950/95 border border-red-500/50 px-3 py-1.5 rounded-full text-[10px] font-mono text-red-400 font-extrabold uppercase animate-pulse">
                      <span className="h-2 w-2 rounded-full bg-red-500 animate-ping inline-block shrink-0" />
                      <span>REC {formatDuration(meetingRecordDuration)}</span>
                    </div>
                  )}

                  {meetingActive && meetingFocusGuard && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-emerald-950/95 border border-emerald-500/50 px-3 py-1.5 rounded-full text-[10px] font-mono text-emerald-400 font-extrabold uppercase animate-pulse">
                      <Activity className="w-3.5 h-3.5" /> FG PROCTOR ACTIVE
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-slate-800/60 pt-4 mt-auto">
                  {!meetingActive ? (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <button disabled className="p-3 rounded-xl border bg-slate-900/40 border-slate-850 text-slate-600 cursor-not-allowed">
                          <Mic className="w-4.5 h-4.5" />
                        </button>
                        <button disabled className="p-3 rounded-xl border bg-slate-900/40 border-slate-850 text-slate-600 cursor-not-allowed">
                          <Video className="w-4.5 h-4.5" />
                        </button>
                      </div>
                      <button
                        id="meeting-start-footer-btn"
                        type="button"
                        onClick={() => {
                          setMeetingActive(true);
                          setMeetingCamera(true);
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] System: Live video meeting broadcast successfully established.`,
                            `[${new Date().toLocaleTimeString()}] System: 42 student endpoints synced.`,
                            ...prev
                          ]);
                        }}
                        className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 text-white font-mono text-xs rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md"
                      >
                        <Video className="w-4 h-4" /> Start Live Video Meeting
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        id="meeting-mic-toggle"
                        type="button"
                        onClick={() => {
                          setMeetingMic(!meetingMic);
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] System: Microphone ${!meetingMic ? "ENABLED" : "MUTED"}`,
                            ...prev
                          ]);
                        }}
                        className={`p-3 rounded-xl transition-all cursor-pointer border ${
                          meetingMic
                            ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-400 hover:bg-emerald-900"
                            : "bg-red-950/70 border-red-500/40 text-red-500 hover:bg-red-900"
                        }`}
                      >
                        {meetingMic ? <Mic className="w-4.5 h-4.5" /> : <MicOff className="w-4.5 h-4.5" />}
                      </button>

                      <button
                        id="meeting-cam-toggle"
                        type="button"
                        onClick={() => {
                          setMeetingCamera(!meetingCamera);
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] System: Video broadcast frame ${!meetingCamera ? "ACTIVATED" : "DEACTIVATED"}`,
                            ...prev
                          ]);
                        }}
                        className={`p-3 rounded-xl transition-all cursor-pointer border ${
                          meetingCamera
                            ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-400 hover:bg-emerald-900"
                            : "bg-red-950/70 border-red-500/40 text-red-500 hover:bg-red-900"
                        }`}
                      >
                        {meetingCamera ? <Video className="w-4.5 h-4.5" /> : <VideoOff className="w-4.5 h-4.5" />}
                      </button>

                      <button
                        id="meeting-share-toggle"
                        type="button"
                        onClick={() => {
                          if (meetingScreenShare) {
                            setMeetingScreenShare(false);
                            setInstructorShareConfig(null);
                            setMeetingLogs((prev) => [
                              `[${new Date().toLocaleTimeString()}] System: Desktop screen share HALTED`,
                              ...prev
                            ]);
                          } else {
                            setShowInstructorShareMenu(!showInstructorShareMenu);
                          }
                        }}
                        className={`p-3 rounded-xl transition-all cursor-pointer border ${
                          meetingScreenShare
                            ? "bg-purple-950/70 border-purple-500/40 text-purple-400 hover:bg-purple-900"
                            : showInstructorShareMenu
                            ? "bg-slate-800 border-purple-500/40 text-purple-300 hover:bg-slate-705"
                            : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                        }`}
                        title="Share Desktop Overlay Screen"
                      >
                        <Monitor className="w-4.5 h-4.5" />
                      </button>

                      <div className="ml-auto flex items-center gap-2">
                        <button
                          id="meeting-record-toggle"
                          type="button"
                          onClick={() => {
                            const nextRec = !meetingRecording;
                            setMeetingRecording(nextRec);
                            setMeetingLogs((prev) => [
                              `[${new Date().toLocaleTimeString()}] System: Video Recording turned ${nextRec ? "ON (local storage stream active)" : "OFF (locally compiled and archived)"}.`,
                              ...prev
                            ]);
                          }}
                          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
                            meetingRecording
                              ? "bg-red-950/70 border-red-500/45 text-red-400 hover:bg-red-900 animate-pulse"
                              : "bg-slate-850 border-slate-755 text-slate-300 hover:bg-slate-800/80"
                          }`}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${meetingRecording ? "bg-red-500 animate-ping" : "bg-slate-500"}`} />
                          {meetingRecording ? "Stop Recording" : "Record Session"}
                        </button>

                        <button
                          id="meeting-end-btn"
                          type="button"
                          onClick={() => {
                            setMeetingActive(false);
                            setMeetingRecording(false);
                            setMeetingFocusGuard(false);
                            setMeetingScreenShare(false);
                            setInstructorShareConfig(null);
                            setShowInstructorShareMenu(false);
                            setMeetingLogs((prev) => [
                              `[${new Date().toLocaleTimeString()}] System: Live video meeting session ended by instructor. Interactive video feed is OFFLINE.`,
                              `[${new Date().toLocaleTimeString()}] System: You can now review student performance mesh and slide engagement below, or exit to the main roster portal.`,
                              ...prev
                            ]);
                          }}
                          className="px-4 py-2.5 bg-red-650 hover:bg-red-750 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md uppercase tracking-wider"
                        >
                          <PhoneOff className="w-4 h-4" /> End Live Meeting
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* LENS 2: FOCUSGUARD Control HUD */}
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
                <div className="space-y-5 flex-grow">
                  <div className="space-y-1.5 border-b border-slate-800/60 pb-3">
                    <div className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest flex items-center gap-1">
                      <Power className="w-3 h-3 text-purple-550" /> Telemetry Control Panel
                    </div>
                    <h4 className="text-xs font-sans font-extrabold text-white uppercase tracking-wider text-left">
                      FocusGuard AI Integration
                    </h4>
                  </div>

                  <p className="text-[10px] text-slate-405 leading-relaxed font-sans text-left">
                    The Focusguard framework tracks attention landmarks entirely on the client-side of connected student browser sandboxes to secure strict PDPA privacy compliance guidelines.
                  </p>

                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center bg-transparent">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                        Analysis Controller
                      </span>
                      <span className={`h-2 w-2 rounded-full ${meetingFocusGuard ? "bg-emerald-500 animate-pulse" : "bg-slate-650"}`} />
                    </div>

                    <button
                      id="meeting-focus-guard-toggle"
                      type="button"
                      onClick={() => {
                        setMeetingFocusGuard(!meetingFocusGuard);
                        if (!meetingFocusGuard) {
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] FocusGuard: ANALYSIS ENGINE STARTED. Analyzing connected endpoints...`,
                            `[${new Date().toLocaleTimeString()}] FocusGuard: Passive local eye-gaze tracking calibration OK.`,
                            ...prev
                          ]);
                        } else {
                          setMeetingLogs((prev) => [
                            `[${new Date().toLocaleTimeString()}] FocusGuard: Analysis halted by host.`,
                            ...prev
                          ]);
                        }
                      }}
                      className={`w-full py-2.5 text-white rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        meetingFocusGuard
                          ? "bg-red-650 hover:bg-red-750"
                          : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      {meetingFocusGuard ? "Stop FG Analysis" : "Start FG Analysis"}
                    </button>

                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                      <span className="text-[9px] font-mono text-slate-405 uppercase tracking-wider block">Class Average Attention</span>
                      <span className={`text-xl font-mono font-extrabold block mt-0.5 ${meetingFocusGuard ? "text-emerald-400 animate-pulse" : "text-slate-500"}`}>
                        {meetingFocusGuard ? `${simulatedAttention}%` : "Idle"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h5 className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider text-left">
                      Telemetry Live Feed Stream:
                    </h5>
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 h-48 overflow-y-auto font-mono text-[9px] text-slate-300 space-y-1.5 text-left">
                      {meetingLogs.map((log, lIdx) => {
                        const isFG = log.includes("FocusGuard");
                        const isSystem = log.includes("System");
                        let colorClass = "text-slate-300";
                        if (isFG) colorClass = "text-emerald-400";
                        if (isSystem) colorClass = "text-blue-300";

                        return (
                          <div key={lIdx} className={`leading-relaxed border-b border-slate-900 pb-1 ${colorClass}`}>
                            {log}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 text-slate-500 font-mono text-[9px] space-y-1 text-left">
                  <p>✓ AES-256 Browser Handshake Secured</p>
                  <p>✓ Malaysian MQA Verifiable Audit Ready</p>
                </div>
              </div>
            </div>

            {/* INSTRUCTOR SYLLABUS ACTIVITIES BROADCAST CONTROL CENTER */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6" id="subject-activities-builder">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 gap-4">
                <div>
                  <span className="text-xxs font-mono bg-purple-950 text-purple-300 border border-purple-900 px-2.5 py-0.5 rounded font-bold uppercase select-none">
                    Cabin Syllabus Deck
                  </span>
                  <h3 className="text-base font-sans font-extrabold text-white mt-1.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" /> Live Syllabus Interactions Dispatch
                  </h3>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    Launch live class activities, sync upcoming examinations, or schedule tests into student modules in real-time.
                  </p>
                </div>
                {activitySuccessMessage && (
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/70 border border-emerald-900 px-3.5 py-1.5 rounded-lg animate-bounce">
                    {activitySuccessMessage}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                {/* Left Column: Register Activity Form */}
                <form onSubmit={handleAddNewActivity} className="lg:col-span-5 bg-slate-950 rounded-xl border border-slate-800 p-5 space-y-4">
                  <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2">
                    📩 Dispatch New Activity
                  </h4>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Activity Type</label>
                    <select
                      value={activityType}
                      onChange={(e) => setActivityType(e.target.value as any)}
                      className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                    >
                      <option value="lecture" className="bg-slate-900 text-white">📖 Live Lecture</option>
                      <option value="test" className="bg-slate-900 text-white">📝 Practice Test</option>
                      <option value="examination" className="bg-slate-900 text-white">🎓 Final Examination</option>
                      <option value="assignment" className="bg-slate-900 text-white">📂 Assignment / Lab</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Activity Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Chapter 4: Matrix Transformations"
                      value={activityTitle}
                      onChange={(e) => setActivityTitle(e.target.value)}
                      required
                      className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg py-2 px-3 text-xs placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-405 uppercase font-bold block">Target Broadcast Date</label>
                    <input
                      type="date"
                      value={activityDate}
                      onChange={(e) => setActivityDate(e.target.value)}
                      className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer scheme-dark"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Activity Syllabus Brief</label>
                    <textarea
                      placeholder="Specify deliverables, instructions, or focus calibrator notes..."
                      value={activityDescription}
                      onChange={(e) => setActivityDescription(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg py-2 px-3 text-xs placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white active:bg-indigo-800 text-xs font-mono font-bold uppercase py-2.5 rounded-lg transition-colors cursor-pointer shadow-md flex items-center justify-center gap-1.5 border border-indigo-500"
                    id="btn-broadcast-activity"
                  >
                    🚀 Broadcast to Student Module
                  </button>
                </form>

                {/* Right Column: Active Subject Timeline */}
                <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2">
                      🗓️ Cabin Active Syllabus Timeline
                    </h4>

                    {(!activeMeetingCourse.activities || activeMeetingCourse.activities.length === 0) ? (
                      <div className="text-slate-500 font-mono text-[11px] text-center py-10">
                        No active custom interaction syllabi broadcasted. Use the left form to dispatch your first cabin lecture, test or examination!
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                        {activeMeetingCourse.activities.map((act) => {
                          let colorBorder = "border-blue-900 bg-blue-950/20 text-blue-300";
                          if (act.type === 'test') colorBorder = "border-amber-900 bg-amber-955/20 text-amber-300";
                          if (act.type === 'examination') colorBorder = "border-rose-900 bg-rose-955/20 text-rose-300";
                          if (act.type === 'assignment') colorBorder = "border-purple-900 bg-purple-955/20 text-purple-300";

                          return (
                            <div key={act.id} className={`p-3.5 rounded-lg border ${colorBorder} space-y-1`}>
                              <div className="flex items-center justify-between">
                                <span className="text-[9.5px] uppercase font-mono font-black tracking-wider bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                                  {act.type}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400 uppercase">
                                  ● {act.status}
                                </span>
                              </div>
                              <h5 className="text-xs font-sans font-bold text-slate-200">
                                {act.title}
                              </h5>
                              <p className="text-[10.5px] text-slate-450 font-sans leading-relaxed">
                                {act.description}
                              </p>
                              <p className="text-[9px] font-mono text-slate-500">
                                Broadcast: {act.date}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <p className="text-[9px] font-mono text-indigo-400 text-right mt-3">
                    * Broadcasted interactions automatically sync to enrolled student dashboards.
                  </p>
                </div>
              </div>
            </div>

            {/* SECTION DIVIDER FOR LIVE ANALYTICS */}
            <div className="border-t border-slate-800 pt-6 text-left">
              <span className="text-xxs font-mono bg-indigo-950 text-indigo-400 border border-indigo-900 px-3 py-1 rounded font-bold uppercase tracking-wider">
                Live Classroom Insights Deck — FocusGuard Engine
              </span>
              <h3 className="text-lg font-sans font-black text-white mt-1">
                Real-Time Class Performance & Telemetry Analysis Dashboard
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                This dashboard displays active student attendance, pupil eye-gaze dropoffs, browser tab switched alerts, and accredited MQA transcripts.
              </p>
            </div>

            {/* CLASS FOCUS INDEX + ROSTER ACTIVE CANDIDATES + INTERACTIVE DIPS FLAGGED + MQA AUDIT QUALITY RATE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="instructor-stats-counters">
              {/* Metric 1 */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:border-slate-755 transition-colors">
                <div className="flex justify-between items-start">
                  <span className="text-xxs font-mono font-bold text-slate-400 uppercase">Class Focus Index</span>
                  <span className="p-1.5 bg-emerald-950 text-emerald-400 rounded-lg text-xs leading-none">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="pt-3 text-left">
                  <h4 className="text-3xl font-mono font-extrabold text-white">
                    {meetingFocusGuard ? `${simulatedAttention}%` : `${activeAnalytics.avgFocusScore}%`}
                  </h4>
                  <p className="text-xxs font-mono text-slate-400 mt-1">
                    {meetingFocusGuard ? "● Real-time sensor stream" : "✓ Stable MQA targets (Min 70%)"}
                  </p>
                </div>
              </div>

              {/* Metric 2 */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:border-slate-755 transition-colors">
                <div className="flex justify-between items-start">
                  <span className="text-xxs font-mono font-bold text-slate-400 uppercase">Roster Active Candidates</span>
                  <span className="p-1.5 bg-purple-950 text-purple-400 rounded-lg text-xs leading-none">
                    <Users className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="pt-3 text-left">
                  <h4 className="text-3xl font-mono font-extrabold text-white">
                    {activeMeetingCourse && activeMeetingCourse.enrolledStudentIds
                      ? activeMeetingCourse.enrolledStudentIds.length
                      : activeAnalytics.totalStudents} Students
                  </h4>
                  <p className="text-xxs font-mono text-slate-400 mt-1">UiTM semester 5 candidates</p>
                </div>
              </div>

              {/* Metric 3 */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:border-slate-755 transition-colors bg-red-955/5">
                <div className="flex justify-between items-start">
                  <span className="text-xxs font-mono font-bold text-slate-400 uppercase">Interactive Dips Flagged</span>
                  <span className="p-1.5 bg-red-950 text-red-400 rounded-lg text-xs leading-none">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  </span>
                </div>
                <div className="pt-3 text-left">
                  <h4 className="text-3xl font-mono font-extrabold text-white">1 Slide Dip</h4>
                  <p className="text-xxs font-mono text-red-400 font-semibold mt-1">⚠️ Slide 3 attention drop detected (Math equations)</p>
                </div>
              </div>

              {/* Metric 4 */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:border-slate-755 transition-colors">
                <div className="flex justify-between items-start">
                  <span className="text-xxs font-mono font-bold text-slate-400 uppercase">Engagement Audit Quality Rate</span>
                  <span className="p-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs leading-none">
                    <CheckCircle className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                </div>
                <div className="pt-3 text-left">
                  <h4 className="text-3xl font-mono font-extrabold text-white">94.8% Verified</h4>
                  <p className="text-xxs font-mono text-slate-400 mt-1">Excellent accredited tracking metrics</p>
                </div>
              </div>
            </div>

            {/* SLIDE HEATMAP OVERLAY & Telemetry DIAGNOSTICS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* SLIDES DROP-OFF HEATMAP */}
              <div className="lg:col-span-12 bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-6 text-left" id="heatmap-analytics-panel">
                <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                  <div>
                    <span className="text-xxs font-mono bg-slate-950 text-slate-400 border border-slate-850 px-2.5 py-0.5 rounded font-bold">
                      Analytical Heatmap Overlay
                    </span>
                    <h3 className="text-base font-sans font-semibold text-white mt-1">
                      Slide-by-Slide Gaze Engagement Drop-offs
                    </h3>
                  </div>
                  <span className="text-xxs font-mono text-slate-450">Unit: lec5_matrix</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                  {activeAnalytics.slideDropoffs.map((slide) => {
                    const isDip = slide.avgFocus < 70;
                    const isSelected = selectedSlideId === slide.slideId;

                    return (
                      <button
                        id={`heatmap-slide-card-${slide.slideId}`}
                        key={slide.slideId}
                        onClick={() => setSelectedSlideId(slide.slideId)}
                        className={`p-4 rounded-xl text-left border cursor-pointer transition-all ${
                          isSelected
                            ? "ring-2 ring-emerald-500 border-slate-700 bg-slate-950"
                            : isDip
                            ? "border-red-955 bg-red-950/20 hover:bg-red-950/30"
                            : "border-slate-800 bg-slate-950 hover:bg-slate-950/30"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-mono text-slate-450 font-bold font-semibold">Slide {slide.slideId}</span>
                          {isDip && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                        </div>
                        <h4 className="text-xs font-sans font-bold text-slate-200 mt-2 truncate">
                          {slide.slideTitle.split(" ").slice(0, 3).join(" ")}...
                        </h4>
                        <div className="mt-4 flex items-baseline gap-1 font-mono">
                          <span className={`text-xl font-bold ${isDip ? "text-red-500 font-extrabold" : "text-white"}`}>
                            {slide.avgFocus}%
                          </span>
                          <span className="text-[9px] text-slate-455">Focus</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedSlideData && (
                  <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/40 space-y-4 animate-fade-in" id="slide-diagnostics-box">
                    <div className="flex justify-between items-center gap-2 border-b border-slate-850 pb-2">
                      <span className="text-xxs font-mono bg-purple-950 text-purple-400 border border-purple-900 px-3 py-0.5 rounded font-bold uppercase">
                        Telemetry Diagnostics on Slide {selectedSlideData.slideId}
                      </span>
                      <span className="text-xxs font-mono text-slate-400">
                        Target Concept: {selectedSlideData.slideTitle}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-3 text-center md:text-left space-y-1">
                        <div className="text-[10px] font-mono uppercase text-slate-405 font-bold">Slide Score</div>
                        <div className="text-4xl font-mono font-bold text-white">{selectedSlideData.avgFocus}%</div>
                        <div className="text-xxs font-mono text-slate-450 mt-0.5">Focus average</div>
                      </div>

                      <div className="md:col-span-9 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-5 space-y-2">
                        <div className="text-xxs font-mono uppercase font-bold text-purple-400 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-purple-550" /> FocusGuard Automated Learning Advice
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans mt-1">
                          {selectedSlideData.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* REGISTERED STUDENT EVALUATION TABLE GRID */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4" id="student-roster-mesh">
              <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                <div className="text-left space-y-1.5 flex-1">
                  <h5 className="text-base font-sans font-semibold text-white">Class Candidate Roster & Live Evaluation Grid</h5>
                  <p className="text-xxs font-mono text-slate-400">Live individual engagement vectors (PDPA Privacy-Symmetry Local Processing)</p>
                  <div className="text-xxs font-sans text-amber-400 bg-amber-950/20 border border-amber-900/30 px-3 py-1.5 rounded-lg max-w-2xl">
                    💡 <b>Semester Attendance Rule (80% Attendance Metric):</b> Click on any week bubble (1 to {currentSemesterWeek}) next to a student to toggle attendance. Students with under 80% aggregate presence will trigger an automatic <b>Barred Limit alert</b>.
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto shrink-0">
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                    <span className="text-[10px] font-mono text-slate-405 uppercase font-bold">Class Week:</span>
                    <select
                      value={currentSemesterWeek}
                      onChange={(e) => onSetCurrentSemesterWeek?.(Number(e.target.value))}
                      className="bg-slate-950 text-white text-xs font-mono rounded px-1.5 py-0.5 focus:outline-none cursor-pointer border-0"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((w) => (
                        <option key={w} value={w}>
                          Week {w} of 14
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative flex-grow xl:flex-grow-0">
                    <input
                      id="student-search-input"
                      type="text"
                      placeholder="Search candidate name..."
                      value={rosterSearch}
                      onChange={(e) => setRosterSearch(e.target.value)}
                      className="w-full xl:w-56 pl-8 pr-3 py-2 border border-slate-800 bg-slate-950 text-slate-100 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-700"
                    />
                    <Search className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-500" />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950/20">
                <table className="w-full border-collapse text-left text-xs font-sans">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono text-xxs font-bold">
                      <th className="p-3.5 pl-4">Candidate Profile</th>
                      <th className="p-3.5">Candidate ID Num</th>
                      <th className="p-3.5 text-center">Avg Focus Index</th>
                      <th className="p-3.5 text-center">Tab Switches</th>
                      <th className="p-3.5 text-center">AFK Flags</th>
                      <th className="p-3.5 text-center">Notes Taken</th>
                      <th className="p-3.5 text-center">Live Meeting</th>
                      <th className="p-3.5 text-center">Semester Attendance (80% Attendance Limit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {filteredStudents.map((st) => {
                      const weeks = st.attendedWeeks || [1, 2, 3, 4, 5, 6, 7, 8, 9];
                      const attendedCount = weeks.filter((w) => w <= currentSemesterWeek).length;
                      const semesterAttendancePercent = parseFloat(((attendedCount / currentSemesterWeek) * 100).toFixed(1));
                      const satisfiesMQA = semesterAttendancePercent >= 80;

                      return (
                        <tr key={st.studentId} className="hover:bg-slate-950/45 transition-colors">
                          <td className="p-3.5 pl-4 font-semibold text-white">{st.studentName}</td>
                          <td className="p-3.5 font-mono text-slate-400">{st.studentIdNum}</td>
                          <td className="p-3.5 text-center font-mono font-bold">
                            <span className={`px-2 py-0.5 rounded text-xxs ${
                              st.avgFocus > 80 ? "text-emerald-400 bg-emerald-950/50 border border-emerald-900/40" : st.avgFocus > 65 ? "text-amber-400 bg-amber-950/50 border border-amber-900/40" : "text-red-400 bg-red-950/50 border border-red-900/40"
                            }`}>
                              {st.avgFocus}%
                            </span>
                          </td>
                          <td className="p-3.5 text-center font-mono text-slate-400">{st.tabSwitches} switches</td>
                          <td className="p-3.5 text-center font-mono">
                            <span className={st.afkCount > 0 ? "text-amber-500 font-bold" : "text-slate-500"}>
                              {st.afkCount === 0 ? "None" : `${st.afkCount} flags`}
                            </span>
                          </td>
                          <td className="p-3.5 text-center font-mono text-slate-400">{st.notesTakenSize} Chars</td>
                          <td className="p-3.5 text-center font-mono space-y-1">
                            <span className="text-emerald-400 font-bold bg-emerald-950/50 border border-emerald-900/30 px-2 py-0.5 rounded text-xxs inline-block">
                              {st.attendanceRate}% Present
                            </span>
                            {meetingActive && (
                              <button
                                type="button"
                                onClick={() => setFullScreenStudentFeed(st)}
                                className="block mt-1 mx-auto px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[9px] font-mono font-bold cursor-pointer transition-colors shadow-sm"
                                title="Open Live Proctor Cam"
                              >
                                View Live Feed
                              </button>
                            )}
                          </td>
                          <td className="p-3.5 text-center font-mono space-y-2">
                            <div className="flex items-center justify-center gap-2">
                              <span className={`text-xxs font-extrabold px-2 py-0.5 rounded border ${
                                satisfiesMQA
                                  ? "text-emerald-450 bg-emerald-950/40 border-emerald-900/30"
                                  : "text-rose-450 bg-rose-950/40 border-rose-900/30 font-black animate-pulse"
                              }`}>
                                {semesterAttendancePercent}% ({attendedCount}/{currentSemesterWeek} weeks)
                              </span>
                              {!satisfiesMQA && (
                                <span className="text-[9px] uppercase font-mono text-rose-400 font-black bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20 tracking-wider">
                                  ⚠️ BARRED LIMIT
                                </span>
                              )}
                            </div>
                            
                            {/* Horizontal week checklist trigger strip */}
                            <div className="flex flex-wrap items-center justify-center gap-1 max-w-[280px] mx-auto">
                              {Array.from({ length: currentSemesterWeek }, (_, i) => i + 1).map((wNum) => {
                                const isAttended = weeks.includes(wNum);
                                return (
                                  <button
                                    key={wNum}
                                    type="button"
                                    title={`Week ${wNum}: ${isAttended ? 'Attended' : 'Absent'} (Click to toggle)`}
                                    onClick={() => {
                                      setPendingToggle({
                                        courseCode: activeAnalytics?.courseCode || "",
                                        studentIdNum: st.studentIdNum,
                                        studentName: st.studentName,
                                        week: wNum,
                                        currentStatus: isAttended
                                      });
                                    }}
                                    className={`w-[19px] h-[19px] rounded-md text-[9px] font-bold font-mono flex items-center justify-center border transition-all cursor-pointer ${
                                      isAttended
                                        ? "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-xs"
                                        : "bg-slate-900 hover:bg-slate-800 text-slate-500 border-slate-800"
                                    }`}
                                  >
                                    {wNum}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}



      {/* FULLSCREEN LECTURER VIDEO STREAM MODAL */}
      {fullScreenLecturerVideo && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-lg z-[99996] flex flex-col items-center justify-center p-4 md:p-8 animate-fade-in text-white font-sans">
          <div className="w-full max-w-5xl flex justify-between items-center mb-4 border-b border-slate-800 pb-3 shrink-0 text-left">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 bg-indigo-500 rounded-full animate-ping shrink-0" />
              <div>
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-extrabold tracking-widest block leading-none">
                  INSTRUCTOR STREAM ACTIVE PREVIEW
                </span>
                <h3 className="text-lg font-bold text-slate-100 mt-1">
                  Prof. {currentUser?.name || "Lecturer"} (Broadcasting)
                </h3>
              </div>
            </div>
            <button
              onClick={() => setFullScreenLecturerVideo(false)}
              className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-xs font-mono font-bold border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Exit Full Screen
            </button>
          </div>

          <div className="w-full max-w-5xl flex-grow bg-slate-950 rounded-2xl border-2 border-slate-800 overflow-hidden relative shadow-[0_25px_60px_rgba(0,0,0,0.85)] flex items-center justify-center min-h-[320px]">
            {meetingScreenShare ? (
              <div className="absolute inset-4 rounded-xl border border-dashed border-purple-550 bg-purple-950/30 p-8 flex flex-col justify-between text-center relative overflow-hidden animate-pulse">
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] [background-size:100%_4px]" />
                <Tv className="w-16 h-16 text-purple-400 mx-auto" />
                <div>
                  <h4 className="text-sm font-mono font-bold text-slate-200">Shared Workspace Container ACTIVE</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-lg mx-auto">
                    A secure MQA content pipeline is transmitting frame buffers directly to the student classroom client-side interface blocks. FocusGuard triggers are mapping pupil orientation landmarks over this window.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-purple-400">1080p VP8 Codec Active Stream</div>
              </div>
            ) : meetingCamera ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
                <div className="w-24 h-24 rounded-full bg-slate-900 border-2 border-emerald-500 shadow-xl flex items-center justify-center relative overflow-hidden">
                  <span className="absolute inset-0 bg-emerald-500/15 animate-ping" />
                  <span className="text-white font-extrabold text-2xl">M</span>
                </div>
                <h4 className="text-lg font-bold text-white mt-4">{currentUser?.name || "Lecturer Name"}</h4>
                <p className="text-xs text-slate-400 font-mono mt-1">Instructor Live Account • WebRTC Camera Feed</p>
                
                <div className="flex items-center gap-1.5 justify-center mt-6 h-6">
                  <span className="h-3 w-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                  <span className="h-5 w-1 bg-emerald-450 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                  <span className="h-4 w-1 bg-emerald-300 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3">
                <VideoOff className="w-12 h-12 text-slate-655 mx-auto" />
                <p className="text-xs font-mono text-slate-455">Visual broadcasts are currently muted.</p>
              </div>
            )}
          </div>

          <div className="w-full max-w-5xl grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 font-mono text-xxs text-slate-400 text-left shrink-0">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Secure Frame Buffer</span>
              <span className="text-slate-100 font-bold block mt-1">RAW-TRANSMISSION SECURED</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Encrypted Node</span>
              <span className="text-slate-100 font-bold block mt-1">UiTM_L5_INGRESS_3000</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">Average Audience Focus</span>
              <span className="text-emerald-400 font-bold block mt-1">{simulatedAttention}% Engagement</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="block text-slate-500 uppercase leading-none text-[8px] tracking-wider">FocusGuard Integrity</span>
              <span className="text-indigo-400 font-bold block mt-1">WebAssembly-468 Matchers</span>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN STUDENT LIVE WEBCAM PROCTORING OVERLAY */}
      {fullScreenStudentFeed && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-lg z-[99997] flex flex-col items-center justify-center p-4 md:p-8 animate-fade-in text-white font-sans">
          <div className="w-full max-w-4xl flex justify-between items-center mb-4 border-b border-slate-800 pb-3 shrink-0 text-left">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 bg-emerald-500 rounded-full animate-ping shrink-0" />
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-extrabold tracking-widest block leading-none">
                  FOCUSGUARD LIVE CLASS CAMERA PREVIEW (REAL-TIME ANALYSIS)
                </span>
                <h3 className="text-lg font-bold text-slate-100 mt-1">
                  Candidate: {fullScreenStudentFeed.studentName}
                </h3>
              </div>
            </div>
            <button
              onClick={() => {
                setFullScreenStudentFeed(null);
                setBroadcastingWarning(null);
              }}
              className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-xs font-mono font-bold border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Close Feed
            </button>
          </div>

          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch flex-grow min-h-[300px]">
            {/* Left Column: Simulated Webcam & pupil tracker canvas mesh */}
            <div className="md:col-span-8 bg-slate-950 border border-slate-805 rounded-2xl overflow-hidden relative shadow-2xl flex items-center justify-center flex-grow p-4 min-h-[220px]">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:20px_20px] opacity-10" />
              
              {/* Webcam stream placeholder container */}
              <div className="text-center z-10 space-y-4 max-w-sm absolute">
                {/* Visual Avatar representative of live WebRTC stream */}
                <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-indigo-500/80 mx-auto flex items-center justify-center shadow-lg relative overflow-hidden">
                  <span className="absolute inset-0 bg-indigo-500/10 animate-pulse" />
                  <span className="text-white font-extrabold text-2xl font-serif">{fullScreenStudentFeed.studentName.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}</span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-widest">{fullScreenStudentFeed.studentName}</h4>
                  <p className="text-[10px] text-slate-450 font-mono mt-0.5">Matrix ID: {fullScreenStudentFeed.studentIdNum}</p>
                </div>
              </div>

              {/* Sci-fi scanner visual overlay elements */}
              <div className="absolute inset-0 pointer-events-none border-2 border-indigo-500/20 rounded-xl m-3">
                <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-indigo-500" />
                <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-indigo-500" />
                <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-indigo-500" />
                <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-indigo-500" />
                
                {/* Dynamic Coordinate target scan rings representing eye tracking calibration */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-emerald-500/35 rounded-full animate-pulse" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-dashed border-indigo-500/40 rounded-full animate-spin [animation-duration:18s]" />
                <div className="absolute top-1/3 left-1/3 w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
                <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.3s]" />

                {broadcastingWarning && (
                  <div className="absolute inset-x-4 top-4 bg-red-950/95 border-2 border-red-500/40 p-3 rounded-lg text-red-400 font-mono text-center text-xxs font-bold animate-pulse">
                    ⚠️ PROCTOR OVERWRITE NOTICE: {broadcastingWarning}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Dynamic peer proctor telemetry metadata details */}
            <div className="md:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
              <div className="space-y-4">
                <div className="border-b border-slate-805 pb-3">
                  <span className="text-[9px] font-mono text-indigo-400 uppercase font-black uppercase tracking-wider block">Live Analysis Stats</span>
                  <h4 className="text-sm font-sans font-extrabold text-white">FocusGuard Proctor Log</h4>
                </div>

                <div className="space-y-3 font-sans">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-455 font-mono text-[10px]">CURRENT FOCUS SCORE</span>
                    <span className={`font-mono font-black ${fullScreenStudentFeed.avgFocus > 80 ? "text-emerald-450" : "text-amber-500"}`}>
                      {fullScreenStudentFeed.avgFocus}% Accuracy
                    </span>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-455 font-mono text-[10px]">TAB SWITCH COUNT</span>
                    <span className="font-mono text-amber-500 font-bold">{fullScreenStudentFeed.tabSwitches} alerts</span>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-455 font-mono text-[10px]">AFK DEVIATION INDEX</span>
                    <span className="font-mono text-slate-300 font-bold">{fullScreenStudentFeed.afkCount} flags logged</span>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-455 font-mono text-[10px]">LOCAL ENCLAVE AUDITED</span>
                    <span className="text-emerald-400 font-mono font-bold">✓ Compliant</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] font-mono text-purple-400 font-bold block uppercase tracking-wider">Lecturer Action Overwrite:</span>
                  <p className="text-[10px] text-slate-400">If you capture visual anomalies, issue a compliance outline trigger straight to their workspace.</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setBroadcastingWarning("Please adjust room illumination and center eye coordinate alignment standard.");
                    setMeetingLogs((prev) => [
                      `[${new Date().toLocaleTimeString()}] FocusGuard: Issued alignment alert to candidate ${fullScreenStudentFeed.studentName}.`,
                      ...prev
                    ]);
                  }}
                  className="w-full py-2 bg-red-650 hover:bg-red-750 text-white rounded-lg text-xxs font-mono font-bold uppercase transition-all cursor-pointer text-center"
                >
                  ⚠️ Stream Warning Alert
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullScreenStudentFeed(null);
                    setBroadcastingWarning(null);
                  }}
                  className="w-full py-2 bg-slate-850 hover:bg-slate-800 text-slate-350 hover:text-white border border-slate-750 rounded-lg text-xxs font-mono font-bold uppercase transition-colors cursor-pointer text-center"
                >
                  Exit Candidate View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEMESTER Attendance Toggle Confirmation Warning Modal */}
      {pendingToggle && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-left relative">
            <div className="flex items-start gap-3.5 mb-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-mono text-amber-500 uppercase font-extrabold tracking-wider">
                  ⚠️ Confirm Attendance Override
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  You are overriding the professional academic record of the semester roster.
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4 bg-slate-950/90 rounded-xl border border-slate-850 font-sans text-xs mb-6">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-mono text-xxs">Student Profile</span>
                <span className="text-slate-100 font-bold">{pendingToggle.studentName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-mono text-xxs">Matric Card</span>
                <span className="text-slate-300 font-mono text-xxs">{pendingToggle.studentIdNum}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-mono text-xxs">Course Offering</span>
                <span className="text-indigo-400 font-bold font-mono">{pendingToggle.courseCode}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-mono text-xxs">Target Unit Week</span>
                <span className="text-slate-200 font-extrabold font-mono">Week {pendingToggle.week} of 14</span>
              </div>
              <div className="flex justify-between items-center border-t border-slate-900 pt-2">
                <span className="text-slate-500 font-mono text-xxs">Adjusting Status To</span>
                <span className={`font-mono text-xs font-black ${pendingToggle.currentStatus ? "text-rose-450 bg-rose-950/35 px-2 py-0.5 rounded border border-rose-900/30" : "text-emerald-450 bg-emerald-950/35 px-2 py-0.5 rounded border border-emerald-900/30"}`}>
                  {pendingToggle.currentStatus ? "ABSENT ✗" : "PRESENT ✓"}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic leading-relaxed mb-6">
              * Note: Toggling this week affects compliance parameters and triggers automatic MQA system warnings if roster threshold drops below the 80% attendance requirement threshold limit.
            </p>

            <div className="flex gap-3 justify-end pt-3 border-t border-slate-850">
              <button
                type="button"
                onClick={() => setPendingToggle(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer border border-slate-700/50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleSemesterAttendanceWeek?.(pendingToggle.courseCode, pendingToggle.studentIdNum, pendingToggle.week);
                  setPendingToggle(null);
                }}
                className={`px-4 py-2 text-white rounded-lg text-xs font-mono font-bold transition-all cursor-pointer shadow-md ${
                  pendingToggle.currentStatus 
                    ? "bg-rose-600 hover:bg-rose-700 hover:shadow-rose-900/45" 
                    : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-900/40"
                }`}
              >
                Confirm Override
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
