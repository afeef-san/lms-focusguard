/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Course, SystemUser, RegistrationRequest } from "../types";
import { 
  BookOpen, 
  GraduationCap, 
  Clock, 
  Flame, 
  Users, 
  Calendar, 
  ArrowRight, 
  CheckCircle, 
  Shield, 
  Eye, 
  Video, 
  Lock, 
  X, 
  AlertTriangle, 
  HelpCircle,
  Award,
  BookMarked,
  Activity,
  UserCheck
} from "lucide-react";

interface CourseSelectorProps {
  courses: Course[];
  currentUser: SystemUser;
  registrationRequests: RegistrationRequest[];
  onRequestRegistration: (courseId: string) => void;
  onSelectCourse: (courseId: string) => void;
  activeLectureCourseId?: string | null;
  onJoinActiveLecture: (courseId: string) => void;
}

export default function CourseSelector({
  courses,
  currentUser,
  registrationRequests,
  onRequestRegistration,
  onSelectCourse,
  activeLectureCourseId,
  onJoinActiveLecture,
}: CourseSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [catalogSearchTerm, setCatalogSearchTerm] = useState("");
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentGaze, setConsentGaze] = useState(false);
  const [consentRecording, setConsentRecording] = useState(false);
  const [selectedCourseToJoin, setSelectedCourseToJoin] = useState<Course | null>(null);
  const [consentError, setConsentError] = useState("");

  // Split courses: enrolled vs unenrolled (catalog)
  const enrolledCourses = courses.filter((c) =>
    (c.enrolledStudentIds || []).includes(currentUser.idNumber)
  );

  const availableCatalogCourses = courses.filter((c) =>
    !(c.enrolledStudentIds || []).includes(currentUser.idNumber)
  );

  const filteredEnrolledCourses = enrolledCourses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCatalogCourses = availableCatalogCourses.filter(
    (c) =>
      c.title.toLowerCase().includes(catalogSearchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(catalogSearchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* UiTM FSKM Department Header Banner */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 sm:p-8 relative overflow-hidden border border-slate-800 shadow-xl" id="fskm-banner">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-xs font-mono tracking-wider">
            <GraduationCap className="w-3.5 h-3.5" /> FAKULTI SAINS KOMPUTER DAN MATEMATIK | SHAH ALAM
          </div>
          <h1 className="text-3xl sm:text-4xl font-sans font-semibold tracking-tight text-white">
            FocusGuard Student LMS Workspace
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Welcome to your digital academic platform. View course-specific micro-plans, manage upcoming exams, and access the non-invasive attention calibrator locally inside each individual subject space.
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-400" /> CS240 Program Enlisted
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-purple-400" /> Semester Oct 2025 - Mar 2026
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" /> Local Telemetry Node Active
            </span>
          </div>
        </div>

        {/* Absolute Background Accent Geometric Grid */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 hidden md:block pointer-events-none">
          <div className="w-full h-full border-l border-b border-purple-500/30 grid grid-cols-4 grid-rows-4">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="border-r border-t border-purple-500/20" />
            ))}
          </div>
        </div>
      </div>

      {/* ACTIVE LIVE CLASS BANNER ALERT */}
      {activeLectureCourseId && (
        (() => {
          const activeCourse = courses.find((c) => c.id === activeLectureCourseId);
          if (activeCourse) {
            return (
              <div 
                className="bg-emerald-50 border-2 border-emerald-500/30 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm animate-pulse" 
                id="active-live-class-banner"
              >
                <div className="flex items-start gap-3.5 text-left">
                  <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-sm self-start md:self-center">
                    <Video className="w-5 h-5 text-emerald-500 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xxs font-mono bg-emerald-600 text-white px-2 py-0.5 rounded font-extrabold uppercase tracking-wider animate-pulse">
                        🔴 LIVE CLASS ACTIVE
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold">
                        UiTM Virtual Lecture Room
                      </span>
                    </div>
                    <h3 className="text-sm font-sans font-extrabold text-slate-900 mt-1">
                      {activeCourse.code} — {activeCourse.title}
                    </h3>
                    <p className="text-xs text-slate-650 font-sans mt-0.5 leading-relaxed">
                      Your instructor <span className="font-semibold text-slate-800">{activeCourse.lecturer}</span> has launched the live lecture room with interactive FocusGuard analytics. Join to verify attendance.
                    </p>
                  </div>
                </div>
                <button
                  id="btn-join-active-from-banner"
                  onClick={() => {
                    setSelectedCourseToJoin(activeCourse);
                    setConsentGaze(false);
                    setConsentRecording(false);
                    setConsentError("");
                    setShowConsentModal(true);
                  }}
                  className="w-full md:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-mono font-bold tracking-wider cursor-pointer shadow-md shadow-emerald-500/10 transition-colors uppercase self-stretch md:self-center inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Flame className="w-4 h-4 fill-current animate-bounce" /> Enter Live Class Room →
                </button>
              </div>
            );
          }
          return null;
        })()
      )}

      {/* GENERAL SEMESTER STATEMENT DASHBOARD - STUDENT METRICS & PARTICULARS */}
      <div className="bg-white rounded-2xl border border-slate-205 p-6 shadow-sm space-y-6" id="semester-dashboard-particulars">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-150 px-2 py-0.5 rounded font-bold uppercase">
              Official Academic Ledger
            </span>
            <h2 className="text-base font-sans font-semibold text-slate-950 mt-1">
              Active Enrollment Summary & Academic Status
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Campus Node: <b className="font-bold text-slate-700">Shah Alam Utama</b>
          </span>
        </div>

        {/* Bento particulars grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          
          {/* Card 1: Student information */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-2 col-span-1 md:col-span-2">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block">Student Identity Details</span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-white font-sans font-bold flex items-center justify-center">
                {currentUser?.avatarLetter || "MC"}
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-sans font-bold text-slate-900">{currentUser?.name || "Mohammad Faizul Afeef Chew"}</h4>
                <p className="text-[10px] font-mono text-slate-500">Matric ID: {currentUser?.idNumber || "2026170063"}</p>
                {currentUser?.programme && (
                  <p className="text-[9.5px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded inline-block font-sans">
                    Programme: {currentUser.programme}
                  </p>
                )}
                {currentUser?.faculty && (
                  <p className="text-[9.5px] text-purple-700 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded inline-block font-sans ml-2">
                    Faculty: {currentUser.faculty}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Standing details */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-1 col-span-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block">Academic Standing</span>
            <div className="flex flex-col gap-0.5 pt-1">
              <span className="text-sm font-sans font-extrabold text-slate-900">
                {currentUser?.level || "Undergraduate Degree"}
              </span>
              <span className="text-xs font-mono font-bold text-indigo-650">
                {currentUser?.semester || "Semester 5"}
              </span>
            </div>
            <div className="text-[10px] font-sans text-slate-500 flex items-center gap-1 mt-1 border-t border-slate-100/80 pt-1">
              <UserCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Standing: Active Enrollment
            </div>
          </div>

        </div>

        {/* Academic status metrics overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-left">
          <div className="space-y-0.5">
            <p className="text-[10px] font-mono text-slate-450 uppercase font-bold">Registered Subjects</p>
            <p className="text-sm font-mono font-extrabold text-slate-900">{enrolledCourses.length} Modules Active This Term</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] font-mono text-slate-450 uppercase font-bold">Completed Activities</p>
            <p className="text-sm font-mono font-extrabold text-indigo-705">18 Syllabus Milestones Achieved</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] font-mono text-slate-450 uppercase font-bold">FocusGuard Status</p>
            <p className="text-sm font-mono font-extrabold text-emerald-600 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> calibrated OK
            </p>
          </div>
        </div>

      </div>

      {/* SEARCH & ENROLLED COURSES LIST */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center border-b border-slate-100 pb-2">
          <div>
            <h2 className="text-sm font-sans font-extrabold text-slate-900 uppercase tracking-wider">
              Enrolled Course Modules Space ({filteredEnrolledCourses.length})
            </h2>
            <p className="text-[11px] text-slate-500 font-mono">Select a course to view specific syllabi, coming up schedules, exams, and activate digital wellness trackers.</p>
          </div>
          <div className="w-full sm:w-auto">
            <input
              id="course-search-field"
              type="text"
              placeholder="Filter course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>
        </div>

        {/* CHANNELS GRID */}
        {filteredEnrolledCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs font-mono text-slate-400">
            No enrolled subjects matching "{searchTerm}" found. Search & register for new courses in the catalog below!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="courses-grid">
            {filteredEnrolledCourses.map((course) => {
              const isLectureActive = activeLectureCourseId === course.id;

              return (
                <div
                  key={course.id}
                  className="group bg-white rounded-xl border border-slate-200 hover:border-slate-900 transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden"
                  id={`course-card-${course.id}`}
                >
                  <div className="p-5 space-y-4 text-left">
                    {/* Course Header Info */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                          {course.code}
                        </span>
                        {isLectureActive ? (
                          <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold animate-pulse flex items-center gap-1">
                            ● Class Active Inside
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                            Active Enrollment
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-sans font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-1 mt-1">
                        {course.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">Lecturer: {course.lecturer}</p>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xxs font-mono">
                        <span className="text-slate-400">Semester Progress</span>
                        <span className="font-semibold text-slate-900">{course.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-slate-900 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Details list */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <Calendar className="w-3.5 h-3.5" /> Schedule
                        </span>
                        <span className="max-w-[130px] truncate">{course.schedule}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <Users className="w-3.5 h-3.5" /> Class Size
                        </span>
                        <span>{course.enrollmentCount} Students</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Footer / Navigation */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
                    {isLectureActive ? (
                      <button
                        id={`join-lecture-${course.id}`}
                        onClick={() => {
                          setSelectedCourseToJoin(course);
                          setConsentGaze(false);
                          setConsentRecording(false);
                          setConsentError("");
                          setShowConsentModal(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-mono hover:bg-emerald-700 text-xs py-2.5 rounded-lg transition-colors font-bold ring-4 ring-emerald-500/15 cursor-pointer animate-pulse"
                      >
                        <Flame className="w-3.5 h-3.5 fill-current" /> ACTIVE LECTURE LIVE - JOIN NOW
                      </button>
                    ) : (
                      <button
                        id={`view-syllabus-${course.id}`}
                        onClick={() => onSelectCourse(course.id)}
                        className="w-full flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-705 font-mono text-xs py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        View Space & Wellness Calibrator <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. SEARCH & UN-ENROLLED SUBJECTS REGISTRATION CATALOG */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6" id="subject-registration-console">
        <div className="border-b border-slate-250 pb-4 text-left">
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-150 px-3 py-1 rounded-full text-xxs font-mono text-indigo-700 font-extrabold uppercase shrink-0">
            <BookOpen className="w-3.5 h-3.5" /> FSKM Academic Subject Registration Desk
          </div>
          <h2 className="text-lg font-sans font-bold text-slate-950 mt-2">
            Search & Register for FSKM Curriculum Subjects
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-1">
            Search the active departmental offerings, request enrollment approvals from assigned instructors, and join live proctored sessions instantly upon registration release.
          </p>
        </div>

        {/* Catalog Search & Catalog Cards */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <p className="text-xs font-mono text-slate-600">
              Department Listing: <b className="font-sans font-bold text-slate-900">{availableCatalogCourses.length} subjects</b> available for enrollment request
            </p>
            <div className="w-full sm:w-auto">
              <input
                id="catalog-search-field"
                type="text"
                placeholder="Search catalog by code/title..."
                value={catalogSearchTerm}
                onChange={(e) => setCatalogSearchTerm(e.target.value)}
                className="w-full sm:w-64 px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
              />
            </div>
          </div>

          {filteredCatalogCourses.length === 0 ? (
            <div className="bg-white border border-slate-150 rounded-xl p-8 text-center text-xs font-mono text-slate-400">
              {catalogSearchTerm ? `No unregistered courses matching "${catalogSearchTerm}" found.` : "No other FSKM available catalog courses found."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {filteredCatalogCourses.map((c) => {
                // Find matching registration request for this specific logged-in student
                const req = registrationRequests.find(r => r.courseId === c.id && r.studentIdNum === currentUser.idNumber);

                return (
                  <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-xs transition-colors" id={`catalog-course-card-${c.id}`}>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded">
                          {c.code}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {c.faculty && (
                            <span className="text-[9.5px] font-mono text-purple-700 bg-purple-55 border border-purple-100 px-2 py-0.5 rounded font-bold uppercase">
                              {c.faculty?.split(" - ")[0] || c.faculty}
                            </span>
                          )}
                          <span className="text-[9.5px] font-mono text-slate-400 font-semibold">
                            3.0 Credits
                          </span>
                        </div>
                      </div>
                      <h4 className="text-xs font-sans font-extrabold text-slate-900">
                        {c.title}
                      </h4>
                      <p className="text-[11px] font-sans text-slate-500">
                        Instructed by: <span className="font-semibold text-slate-700">{c.lecturer}</span>
                      </p>
                      <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400">
                        <span>🗓️ {c.schedule}</span>
                        <span>👥 {c.enrollmentCount} peers</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3.5 mt-4 flex items-center justify-between gap-3">
                      {req ? (
                        req.status === 'pending' ? (
                          <div className="w-full bg-amber-50 border border-amber-250 text-amber-800 text-xxs font-mono font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 animate-pulse">
                            ⏱️ Approval Pending (Reviewing by {c.lecturer})
                          </div>
                        ) : req.status === 'rejected' ? (
                          <div className="w-full flex items-center gap-2">
                            <span className="text-xxs font-mono font-bold text-red-700 bg-red-50 border border-red-150 py-2 px-3 rounded-lg flex-grow text-center">
                              ❌ Request Rejected
                            </span>
                            <button
                              onClick={() => onRequestRegistration(c.id)}
                              className="px-3.5 py-2 bg-slate-900 text-white hover:bg-slate-800 text-xxs font-mono font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                            >
                              Retry
                            </button>
                          </div>
                        ) : (
                          <div className="w-full bg-emerald-50 border border-emerald-250 text-emerald-850 text-xxs font-mono font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5">
                            ✓ Enrollment Approved
                          </div>
                        )
                      ) : (
                        <button
                          id={`btn-catalog-register-${c.id}`}
                          onClick={() => onRequestRegistration(c.id)}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xxs font-mono font-extrabold rounded-lg transition-all shadow-xs cursor-pointer uppercase flex items-center justify-center gap-1"
                        >
                          📩 Send Registration Request
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CONSENT MODAL FOR ACTIVE CLASSROOM ENTRANCE */}
      {showConsentModal && selectedCourseToJoin && (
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
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                    Course Connection: <span className="font-bold text-white">{selectedCourseToJoin.code} - {selectedCourseToJoin.title}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowConsentModal(false);
                  setSelectedCourseToJoin(null);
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
                <div className="text-xs space-y-1">
                  <span className="font-sans font-bold block">Why is this consent requested?</span>
                  <p className="font-sans text-slate-600 font-medium leading-relaxed">
                    Under standard academic policies and hybrid assessment directives, attending this active, live session entails engagement insights verification. All telemetry analytics are fully non-invasive and processed instantly here in your local sandbox.
                  </p>
                </div>
              </div>

              {consentError && (
                <div className="p-3 bg-red-50 border border-red-205 text-red-650 rounded-lg text-xs font-medium font-sans flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {consentError}
                </div>
              )}

              <div className="space-y-4 py-1">
                {/* Consent 1: Gaze and Attention Video processing */}
                <label className="flex items-start gap-3 p-3.5 hover:bg-slate-50 border border-slate-202 rounded-xl cursor-pointer transition-colors">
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

                {/* Consent 2: Separate Class recording consent */}
                <label className="flex items-start gap-3 p-3.5 hover:bg-slate-50 border border-slate-202 rounded-xl cursor-pointer transition-colors">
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

            {/* Footer buttons */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-end items-center gap-2 text-right">
              <button
                type="button"
                onClick={() => {
                  setShowConsentModal(false);
                  setSelectedCourseToJoin(null);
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
                  
                  // All conditions met, run actual join
                  setShowConsentModal(false);
                  const cid = selectedCourseToJoin.id;
                  setSelectedCourseToJoin(null);
                  onJoinActiveLecture(cid);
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
