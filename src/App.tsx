/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserRole, Course, Lecture, LectureAnalytics, DailyGoal, SystemUser, RegistrationRequest, CourseActivity, AcademicProgramme, ChatMessage, LarkChannel } from "./types";
import { UITM_COURSES, ACTIVE_LECTURES, MOCK_LECTURE_ANALYTICS, MOCK_DAILY_GOALS } from "./data";
import CourseSelector from "./components/CourseSelector";
import CourseIndividualInterface from "./components/CourseIndividualInterface";
import StudentClassroom from "./components/StudentClassroom";
import StudentWellness from "./components/StudentWellness";
import InstructorConsole from "./components/InstructorConsole";
import LarkWorkspace, { INIT_MESSAGES_STORE, INIT_CHANNELS } from "./components/LarkWorkspace";
import LoginScreen from "./components/LoginScreen";
import AdminConsole from "./components/AdminConsole";
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  User,
  Heart,
  Activity,
  Layers,
  MonitorPlay,
  TrendingUp,
  FileText,
  MessageSquare
} from "lucide-react";

export default function App() {
  // Navigation states
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.STUDENT);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [studentActiveNav, setStudentActiveNav] = useState<"courses" | "wellness" | "messaging">("courses");
  const [instructorActiveNav, setInstructorActiveNav] = useState<"console" | "messaging">("console");

  // Dynamic state databases for real-time interactivity
  const [analyticsDb, setAnalyticsDb] = useState<LectureAnalytics[]>(MOCK_LECTURE_ANALYTICS);
  const [dailyGoalsDb, setDailyGoalsDb] = useState<DailyGoal[]>(MOCK_DAILY_GOALS);
  const [currentSemesterWeek, setCurrentSemesterWeek] = useState<number>(10);
  const [messagesStore, setMessagesStore] = useState<Record<string, ChatMessage[]>>(INIT_MESSAGES_STORE);

  // Dynamic courses list representing subjects registered or available in FSKM
  const [coursesDb, setCoursesDb] = useState<Course[]>(() => [
    {
      id: "csc413",
      code: "CSC413",
      title: "Introduction to Analytics & Data Science",
      lecturer: "Profesor Madya Ts. Dr. Nur Atiqah Sia",
      semester: "Semester 5 (2026)",
      progress: 72,
      schedule: "Mondays 10:00 AM - 12:00 PM",
      enrollmentCount: 7,
      syllabus: [
        { week: 1, topic: "Introduction to Big Data & Business Intelligence", duration: "2 Hours" },
        { week: 2, topic: "Data Wrangling & Preprocessing Techniques", duration: "2 Hours" },
        { week: 3, topic: "Exploratory Data Analysis & Visualization Patterns", duration: "2 Hours" },
        { week: 4, topic: "Supervised Learning Models: Regression & Classification", duration: "2 Hours" },
        { week: 5, topic: "Active Lecture: Core Engine Engagement Mapping", duration: "2 Hours" },
        { week: 6, topic: "Clustering and Unsupervised Learning Methods", duration: "2 Hours" },
      ],
      enrolledStudentIds: ["2026170063", "2026942235", "2026165241", "2026503881", "2026887112", "2026411204", "2026211995"],
      activities: [
        { id: "act-1", type: "lecture", title: "Introduction & Gaze Baseline Setup", date: "1 June 2026", description: "Standard induction lesson calibrating camera parameters locally.", status: "completed" },
        { id: "act-2", type: "test", title: "Evaluation Matrix Mini-Quiz", date: "10 June 2026", description: "Rapid diagnostic test covering accuracy calculations of gaze vectors.", status: "completed" }
      ],
      faculty: "FSKM - Fakulti Sains Komputer & Matematik"
    },
    {
      id: "itt555",
      code: "ITT555",
      title: "Cloud Computing Architectures",
      lecturer: "Dr. Muhammad Hakam Musawi",
      semester: "Semester 5 (2026)",
      progress: 45,
      schedule: "Wednesdays 2:00 PM - 4:00 PM",
      enrollmentCount: 5,
      syllabus: [
        { week: 1, topic: "Virtualization Foundations & Cloud Service Models", duration: "2 Hours" },
        { week: 2, topic: "Infrastructure as a Service (IaaS) & AWS Core API", duration: "2 Hours" },
        { week: 3, topic: "Platform & Software as a Service Integrations", duration: "2 Hours" },
        { week: 4, topic: "Active Lecture: Cloud Container Deployments", duration: "2 Hours" },
        { week: 5, topic: "Serverless Compute & Function-as-a-Service Patterns", duration: "2 Hours" },
      ],
      enrolledStudentIds: ["2026170063", "2026131499", "2026120455", "2018829144", "2026165241"],
      activities: [
        { id: "act-c1", type: "lecture", title: "Intro to Elastic scaling groups", date: "3 June 2026", description: "Setting up telemetry scaling models on remote clusters.", status: "completed" }
      ],
      faculty: "FSKM - Fakulti Sains Komputer & Matematik"
    },
    {
      id: "mat510",
      code: "MAT510",
      title: "Advanced Discrete Mathematics",
      lecturer: "Suriati binti Zainuddin",
      semester: "Semester 5 (2026)",
      progress: 90,
      schedule: "Thursdays 8:30 AM - 10:30 AM",
      enrollmentCount: 4,
      syllabus: [
        { week: 1, topic: "Set Theory, Functions & Complex Relations", duration: "2 Hours" },
        { week: 2, topic: "Boolean Algebra, Truth Tables & Circuit Design", duration: "2 Hours" },
        { week: 3, topic: "Graph Theory Algorithms & Path Optimizations", duration: "2 Hours" },
        { week: 4, topic: "Permutations, Combinations & Probability Distributions", duration: "2 Hours" },
      ],
      enrolledStudentIds: ["2026170063", "2026131499", "2026120455", "2026942235"],
      activities: [],
      faculty: "FSKM - Fakulti Sains Komputer & Matematik"
    },
    {
      id: "csc510",
      code: "CSC510",
      title: "Software Engineering Methodology",
      lecturer: "Profesor Madya Ts. Dr. Nur Atiqah Sia",
      semester: "Semester 5 (2026)",
      progress: 0,
      schedule: "Fridays 10:00 AM - 12:00 PM",
      enrollmentCount: 3,
      syllabus: [
        { week: 1, topic: "Agile Development Paradigms & Scrum", duration: "2 Hours" },
        { week: 2, topic: "Requirements Elaboration & Formal Specs", duration: "2 Hours" },
      ],
      enrolledStudentIds: ["2026131499", "2026120455", "2018829144"],
      activities: [],
      faculty: "FSKM - Fakulti Sains Komputer & Matematik"
    },
    {
      id: "csc420",
      code: "CSC420",
      title: "Computer Graphics & WebGL Concepts",
      lecturer: "Dr. Muhammad Hakam Musawi",
      semester: "Semester 5 (2026)",
      progress: 0,
      schedule: "Tuesdays 2:00 PM - 4:00 PM",
      enrollmentCount: 2,
      syllabus: [
        { week: 1, topic: "Introduction to Shaders, Matrix Operations & Canvas Rendering", duration: "2 Hours" },
      ],
      enrolledStudentIds: ["2026131499", "2018829144"],
      activities: [],
      faculty: "FSKM - Fakulti Sains Komputer & Matematik"
    },
    {
      id: "eee310",
      code: "EEE310",
      title: "Signals and Systems Analysis",
      lecturer: "Dr. Ir. Ahmad Shahriman",
      semester: "Semester 5 (2026)",
      progress: 0,
      schedule: "Wednesdays 11:00 AM - 1:00 PM",
      enrollmentCount: 1,
      syllabus: [
        { week: 1, topic: "Fourier Transform & Continuous Time Signals", duration: "2 Hours" }
      ],
      enrolledStudentIds: [],
      activities: [],
      faculty: "FKE - Fakulti Kejuruteraan Elektrik"
    }
  ]);

  // Shared channels state synced across workspaces
  const [channels, setChannels] = useState<LarkChannel[]>(INIT_CHANNELS);

  // Automatically create a group chat channel for every registered course offering if it doesn't already exist
  React.useEffect(() => {
    let channelsUpdated = false;
    let storeUpdated = false;
    let nextChannels = [...channels];
    let nextMessagesStore = { ...messagesStore };

    coursesDb.forEach((course) => {
      const lowercaseCode = course.code.toLowerCase();
      // Check if there is already a channel representing this course
      const hasChannel = nextChannels.some(
        (chan) =>
          chan.id === `${course.id}-group` ||
          chan.id === course.id ||
          chan.name.toLowerCase().startsWith(lowercaseCode)
      );

      if (!hasChannel) {
        const newChanId = `${course.id}-group`;
        
        // Formulate descriptive channel identifier based on ID or details
        let subjectNameTag = "subject-space";
        if (course.id === "eee310") subjectNameTag = "signals-systems";
        else if (course.id === "csc510") subjectNameTag = "se-methodology";
        else if (course.id === "csc420") subjectNameTag = "graphics-webgl";
        else subjectNameTag = `${lowercaseCode}-learning-hub`;

        const newChannel: LarkChannel = {
          id: newChanId,
          name: `${lowercaseCode}-${subjectNameTag}`,
          description: `Independent academic interaction group for ${course.code} - ${course.title}. Monitored under MQA feedback metrics.`,
          type: "subject",
          unread: false
        };

        nextChannels.push(newChannel);
        channelsUpdated = true;

        if (!nextMessagesStore[newChanId]) {
          nextMessagesStore[newChanId] = [
            {
              id: `welcome-${course.id}-${Date.now()}`,
              senderName: "UiTM Course Bot",
              senderAvatar: "B",
              senderRole: UserRole.INSTRUCTOR,
              text: `👋 System Broadcast: Subject group chat created automatically for ${course.code} - ${course.title}. All enrolled candidates and Faculty instructors have been merged into this space compliance-sync ready.`,
              timestamp: "Just Now",
              reactions: []
            }
          ];
          storeUpdated = true;
        }
      }
    });

    if (channelsUpdated) {
      setChannels(nextChannels);
    }
    if (storeUpdated) {
      setMessagesStore(nextMessagesStore);
    }
  }, [coursesDb]);

  // Request logs representing pending student registration lists
  const [registrationRequestsDb, setRegistrationRequestsDb] = useState<RegistrationRequest[]>(() => [
    {
      id: "req-1",
      studentId: "u-4",
      studentName: "Siti Khadijah",
      studentIdNum: "2026131499",
      studentEmail: "siti@student.uitm.edu.my",
      courseId: "csc413",
      courseCode: "CSC413",
      courseTitle: "Introduction to Analytics & Data Science",
      status: "pending"
    },
    {
      id: "req-2",
      studentId: "u-5",
      studentName: "Farah Anis",
      studentIdNum: "2026120455",
      studentEmail: "farah@student.uitm.edu.my",
      courseId: "csc413",
      courseCode: "CSC413",
      courseTitle: "Introduction to Analytics & Data Science",
      status: "pending"
    }
  ]);

  // Dynamic list of system users (MOCK DATABASE of registered acounts)
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([
    { id: "u-1", name: "Mohammad Faizul Afeef Chew", email: "2026170063@student.uitm.edu.my", idNumber: "2026170063", role: UserRole.STUDENT, roles: [UserRole.STUDENT], avatarLetter: "M", approved: true, requestedRole: UserRole.STUDENT, faculty: "FSKM - Fakulti Sains Komputer & Matematik", programme: "CS230 - Bachelor of Computer Science (Hons.)", semester: "Semester 5" },
    { id: "u-2", name: "Profesor Madya Ts. Dr. Nur Atiqah Sia", email: "atiqah@uitm.edu.my", idNumber: "FSKM-LECTURER", role: UserRole.INSTRUCTOR, roles: [UserRole.INSTRUCTOR], avatarLetter: "N", approved: true, requestedRole: UserRole.INSTRUCTOR, faculty: "FSKM - Fakulti Sains Komputer & Matematik" },
    { id: "u-3", name: "UiTM Admin", email: "admin@uitm.edu.my", idNumber: "Root Admin", role: UserRole.ADMIN, roles: [UserRole.ADMIN, UserRole.INSTRUCTOR], avatarLetter: "U", approved: true, requestedRole: UserRole.ADMIN, isRootAdmin: true },
    { id: "u-4", name: "Siti Khadijah", email: "siti@student.uitm.edu.my", idNumber: "2026131499", role: UserRole.STUDENT, roles: [UserRole.STUDENT], avatarLetter: "S", approved: true, requestedRole: UserRole.STUDENT, faculty: "FSKM - Fakulti Sains Komputer & Matematik", programme: "CS230 - Bachelor of Computer Science (Hons.)", semester: "Semester 5" },
    { id: "u-5", name: "Farah Anis", email: "farah@student.uitm.edu.my", idNumber: "2026120455", role: UserRole.STUDENT, roles: [UserRole.STUDENT], avatarLetter: "F", approved: true, requestedRole: UserRole.STUDENT, faculty: "FSKM - Fakulti Sains Komputer & Matematik", programme: "CS230 - Bachelor of Computer Science (Hons.)", semester: "Semester 5" },
    { id: "u-6", name: "Ahmad Irfan", email: "irfan@student.uitm.edu.my", idNumber: "2018829144", role: UserRole.STUDENT, roles: [UserRole.STUDENT], avatarLetter: "I", approved: true, requestedRole: UserRole.STUDENT, faculty: "FSKM - Fakulti Sains Komputer & Matematik", programme: "CS240 - Bachelor of Information Technology (Hons.)", semester: "Semester 5" },
    { id: "u-7", name: "Encik Haziq Rosli", email: "haziq@uitm.edu.my", idNumber: "FSKM-FADMIN", role: UserRole.ADMIN, roles: [UserRole.ADMIN], avatarLetter: "H", approved: true, requestedRole: UserRole.ADMIN, faculty: "FSKM - Fakulti Sains Komputer & Matematik", isRootAdmin: false },
    { id: "u-8", name: "Encik Syamil Zakaria", email: "syamil@uitm.edu.my", idNumber: "FKE-FADMIN", role: UserRole.ADMIN, roles: [UserRole.ADMIN], avatarLetter: "Y", approved: true, requestedRole: UserRole.ADMIN, faculty: "FKE - Fakulti Kejuruteraan Elektrik", isRootAdmin: false }
  ]);

  // Current logged in User session (initially null to require beautiful Login Gate but support instant click mock login)
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);

  // Faculties state listed by admin and available for user registration selection
  const [faculties, setFaculties] = useState<string[]>([
    "FSKM - Fakulti Sains Komputer & Matematik",
    "FKE - Fakulti Kejuruteraan Elektrik",
    "FKP - Fakulti Pengurusan & Perniagaan",
    "FPA - Fakulti Seni Persembahan",
    "KPPG - Kolej Pengajian Pengkomputeran, Informatik dan Media"
  ]);

  // Programmes state listed by admin and available for student registration selection
  const [programmes, setProgrammes] = useState<AcademicProgramme[]>([
    { code: "CS230", name: "Bachelor of Computer Science (Hons.)", faculty: "FSKM - Fakulti Sains Komputer & Matematik" },
    { code: "CS240", name: "Bachelor of Information Technology (Hons.)", faculty: "FSKM - Fakulti Sains Komputer & Matematik" },
    { code: "CS110", name: "Diploma in Computer Science", faculty: "FSKM - Fakulti Sains Komputer & Matematik" },
    { code: "CS249", name: "Bachelor of Science (Hons.) Actuarial Science", faculty: "FSKM - Fakulti Sains Komputer & Matematik" },
    { code: "CS770", name: "Master of Science in Computer Science", faculty: "KPPG - Kolej Pengajian Pengkomputeran, Informatik dan Media" },
    { code: "CS950", name: "Doctor of Philosophy (Computer Science)", faculty: "KPPG - Kolej Pengajian Pengkomputeran, Informatik dan Media" },
    { code: "EE200", name: "Bachelor of Engineering (Hons.) Electrical", faculty: "FKE - Fakulti Kejuruteraan Elektrik" },
    { code: "BM240", name: "Bachelor of Business Administration (Hons.) Marketing", faculty: "FKP - Fakulti Pengurusan & Perniagaan" },
    { code: "MU220", name: "Bachelor of Music Education (Hons.)", faculty: "FPA - Fakulti Seni Persembahan" }
  ]);

  // Profile metadata (Derived dynamically from active currentUser state)
  const currentStudentName = currentUser?.name || "Mohammad Faizul Afeef Chew";
  const currentStudentIdNum = currentUser?.idNumber || "2026170063";

  // Login handler
  const handleLogin = (user: SystemUser) => {
    setCurrentUser(user);
    if (user.roles && user.roles.length > 0) {
      // Default to their primary role or first role
      setCurrentRole(user.role && user.roles.includes(user.role) ? user.role : user.roles[0]);
    } else if (user.role) {
      setCurrentRole(user.role);
    }
    setActiveLectureId(null);
    setSelectedCourseId(null);
  };

  // Register handler
  const handleRegister = (newUser: { 
    name: string; 
    email: string; 
    idNumber: string; 
    role: UserRole; 
    approved?: boolean; 
    password?: string; 
    faculty?: string;
    programme?: string;
    semester?: string;
    level?: string;
  }) => {
    const isApproved = newUser.approved !== undefined ? newUser.approved : false;
    const formatted: SystemUser = {
      id: `u-${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      idNumber: newUser.idNumber,
      role: newUser.role,
      roles: [newUser.role],
      avatarLetter: newUser.name.trim().charAt(0).toUpperCase() || "U",
      approved: isApproved,
      requestedRole: newUser.role,
      password: newUser.password,
      faculty: newUser.faculty,
      programme: newUser.programme,
      semester: newUser.semester,
      level: newUser.level,
    };
    setSystemUsers((prev) => [...prev, formatted]);
  };

  // Student Course Registration handler
  const handleRequestRegistration = (courseId: string) => {
    const matchedCourse = coursesDb.find((c) => c.id === courseId);
    if (!matchedCourse || !currentUser) return;

    // Prevent duplicate requests
    const exists = registrationRequestsDb.some(
      (r) => r.courseId === courseId && r.studentId === currentUser.id && r.status === "pending"
    );
    if (exists) return;

    const newRequest: RegistrationRequest = {
      id: `req-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentIdNum: currentUser.idNumber,
      studentEmail: currentUser.email,
      courseId: courseId,
      courseCode: matchedCourse.code,
      courseTitle: matchedCourse.title,
      status: "pending",
    };

    setRegistrationRequestsDb((prev) => [...prev, newRequest]);
  };

  // Instructor Registration approval response handler
  const handleRespondToRegistration = (requestId: string, approve: boolean) => {
    const request = registrationRequestsDb.find((r) => r.id === requestId);
    if (!request) return;

    // 1. Update status
    setRegistrationRequestsDb((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: approve ? "approved" : "rejected" } : r))
    );

    if (approve) {
      // 2. Add student to the enrolled course
      setCoursesDb((prevCourses) =>
        prevCourses.map((course) => {
          if (course.id === request.courseId) {
            const currentEnrolled = course.enrolledStudentIds || [];
            if (!currentEnrolled.includes(request.studentIdNum)) {
              return {
                ...course,
                enrollmentCount: (course.enrollmentCount || 0) + 1,
                enrolledStudentIds: [...currentEnrolled, request.studentIdNum],
              };
            }
          }
          return course;
        })
      );

      // 3. Also append a new student summary onto that course's active lecture analytics roster block!
      setAnalyticsDb((prevAnalytics) =>
        prevAnalytics.map((anal) => {
          if (anal.courseCode.toLowerCase() === request.courseCode.toLowerCase()) {
            const hasStudentAlready = anal.studentSummaries.some((s) => s.studentIdNum === request.studentIdNum);
            if (!hasStudentAlready) {
              const newSummary = {
                studentId: `s-dyn-${request.studentIdNum}`,
                studentName: request.studentName,
                studentIdNum: request.studentIdNum,
                avgFocus: 85.0, // default good focus starting level
                tabSwitches: 0,
                afkCount: 0,
                notesTakenSize: 0,
                attendanceRate: 100,
                attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
              };
              const updatedSummaries = [...anal.studentSummaries, newSummary];
              return {
                ...anal,
                totalStudents: updatedSummaries.length,
                studentSummaries: updatedSummaries,
              };
            }
          }
          return anal;
        })
      );
    }
  };

  // Instructor Custom Cabin Activities creators
  const handleCreateCourseActivity = (courseId: string, activity: Omit<CourseActivity, "id">) => {
    const newActivity: CourseActivity = {
      ...activity,
      id: `act-${Date.now()}`,
    };

    setCoursesDb((prevCourses) =>
      prevCourses.map((course) => {
        if (course.id === courseId) {
          return {
            ...course,
            activities: [...(course.activities || []), newActivity],
          };
        }
        return course;
      })
    );

    // Automatically broadcast to the course-specific chat channel in messagesStore
    const targetCourse = coursesDb.find((c) => c.id === courseId);
    if (targetCourse) {
      const lowercaseCourseCode = targetCourse.code.toLowerCase();
      // Find matching group channel ID or default to `${courseId}-group`
      const matchedChannel = channels.find(
        (chan) =>
          chan.id === `${courseId}-group` ||
          chan.id === courseId ||
          chan.name.toLowerCase().startsWith(lowercaseCourseCode)
      );
      const matchedChannelId = matchedChannel ? matchedChannel.id : `${courseId}-group`;
      
      const broadcastMsg: ChatMessage = {
        id: `activity-broadcast-${Date.now()}`,
        senderName: "Profesor Madya Ts. Dr. Nur Atiqah Sia",
        senderAvatar: "N",
        senderRole: UserRole.INSTRUCTOR,
        text: `📢 **SUBJECT MODULE ANNOUNCEMENT** 📢\n\nProfesor Madya Ts. Dr. Nur Atiqah Sia has dispatched a new classroom activity for **${targetCourse.code}: ${targetCourse.title}**!\n\n📌 **Activity**: ${newActivity.title}\n🏷️ **Category**: ${newActivity.type.toUpperCase()}\n📅 **Scheduled Date**: ${newActivity.date}\n📝 **Details**: ${newActivity.description}\n\n*Note: This event has been published directly into your Subject Cabin. Toggle telemetry metrics baseline for hybrid compliance registration.*`,
        timestamp: "Just Now",
        reactions: [
          { emoji: "🚀", count: 1, users: ["System"] },
          { emoji: "📝", count: 1, users: ["System"] }
        ]
      };

      // Mark the subject channel as unread so students see the notification dot
      setChannels((prevChans) =>
        prevChans.map((chan) =>
          chan.id === matchedChannelId ? { ...chan, unread: true } : chan
        )
      );

      setMessagesStore(prev => {
        const nextStore = { ...prev };
        // Post into subject group chat
        nextStore[matchedChannelId] = [...(nextStore[matchedChannelId] || []), broadcastMsg];
        
        // Also post copy into general fskm-broadcast channel if different
        if (matchedChannelId !== "fskm-broadcast") {
          nextStore["fskm-broadcast"] = [...(nextStore["fskm-broadcast"] || []), {
            ...broadcastMsg,
            id: `broadcast-copy-${Date.now()}`,
            text: `⚡ **UiTM FSKM ACADEMIC DISPATCH** ⚡\n\nProfesor Madya Ts. Dr. Nur Atiqah Sia has dispatched a new classroom vector for **${targetCourse.code}: ${targetCourse.title}**:\n\n📌 **Activity**: ${newActivity.title}\n🏷️ **Category**: ${newActivity.type.toUpperCase()}\n📅 **Scheduled Date**: ${newActivity.date}\n📝 **Details**: ${newActivity.description}\n\n*Note: This event has been published directly to your Course Individual Interface. Toggle telemetry metrics baseline for hybrid compliance registration.*`
          }];
        }
        return nextStore;
      });
    }
  };

  // Update complete User fields handler (Admin functionality)
  const handleUpdateUserData = (userId: string, updatedFields: Partial<SystemUser>) => {
    setSystemUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const merged = { ...u, ...updatedFields };
          
          // If the edited user is the current logged-in user, keep them dynamically in sync
          if (currentUser && currentUser.id === userId) {
            setTimeout(() => {
              setCurrentUser(merged);
              if (updatedFields.role) {
                setCurrentRole(updatedFields.role);
              } else if (updatedFields.roles && updatedFields.roles.length > 0 && !updatedFields.roles.includes(currentRole)) {
                setCurrentRole(updatedFields.roles[0]);
              }
            }, 50);
          }
          return merged;
        }
        return u;
      })
    );
  };

  // Delete User handler (Admin functionality)
  const handleDeleteUser = (userId: string) => {
    setSystemUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Active lecture setup (CSC413 Lecture 5 is active)
  const activeLectureCourseId = "csc413";
  const activeLecture = ACTIVE_LECTURES.find((l) => l.id === "lec-csc413-5") as Lecture;

  // Handle active slide note saves of student
  const handleSaveNotesFromClassroom = (courseId: string, notesSize: number) => {
    // 1. Update the student notes size in the active instructor analytics roster in real-time
    setAnalyticsDb((prevAnal) => {
      return prevAnal.map((anal) => {
        if (anal.lectureId === "lec-csc413-5") {
          return {
            ...anal,
            studentSummaries: anal.studentSummaries.map((st) => {
              if (st.studentIdNum === currentStudentIdNum) {
                return { ...st, notesTakenSize: notesSize };
              }
              return st;
            }),
          };
        }
        return anal;
      });
    });

    // 2. Increment completed goals tasks
    setDailyGoalsDb((prevGoals) => {
      return prevGoals.map((g, idx) => {
        if (idx === prevGoals.length - 1) {
          // Today's goal
          return {
            ...g,
            tasksCompleted: Math.min(g.tasksTotal, g.tasksCompleted + 1),
          };
        }
        return g;
      });
    });
  };

  // Handle active background processed student focus telemetry updates
  const handleUpdateTelemetryFromClassroom = (
    gaze: number,
    activity: number,
    overall: number,
    tabSwitches: number,
    afks: number
  ) => {
    setAnalyticsDb((prevAnal) => {
      return prevAnal.map((anal) => {
        if (anal.lectureId === "lec-csc413-5") {
          const updatedSummaries = anal.studentSummaries.map((st) => {
            if (st.studentIdNum === currentStudentIdNum) {
              return {
                ...st,
                avgFocus: overall,
                tabSwitches: tabSwitches,
                afkCount: afks,
              };
            }
            return st;
          });

          // Recalculate average class focus score dynamically based on all student's focus scores
          const totalFocus = updatedSummaries.reduce((sum, item) => sum + item.avgFocus, 0);
          const newAvg = Number((totalFocus / updatedSummaries.length).toFixed(1));

          return {
            ...anal,
            studentSummaries: updatedSummaries,
            avgFocusScore: newAvg,
          };
        }
        return anal;
      });
    });
  };

  // Add interactive semester-level attendance toggling
  const handleToggleSemesterAttendanceWeek = (courseCode: string, studentIdNum: string, weekNumber: number) => {
    setAnalyticsDb((prevAnal) => {
      return prevAnal.map((anal) => {
        if (anal.courseCode.toLowerCase() === courseCode.toLowerCase()) {
          const updatedSummaries = anal.studentSummaries.map((st) => {
            if (st.studentIdNum === studentIdNum) {
              const currentWeeks = st.attendedWeeks || [];
              const exist = currentWeeks.includes(weekNumber);
              const updatedWeeks = exist
                ? currentWeeks.filter((w) => w !== weekNumber)
                : [...currentWeeks, weekNumber].sort((a, b) => a - b);
              return {
                ...st,
                attendedWeeks: updatedWeeks,
              };
            }
            return st;
          });
          return {
            ...anal,
            studentSummaries: updatedSummaries,
          };
        }
        return anal;
      });
    });
  };

  // Handle active Pomodoro session completed
  const handleCompletePomodoroSession = () => {
    setDailyGoalsDb((prevGoals) => {
      return prevGoals.map((g, idx) => {
        if (idx === prevGoals.length - 1) {
          // Add 25 minutes to today's completed study duration
          return {
            ...g,
            focusMinutesCompleted: g.focusMinutesCompleted + 25,
            tasksCompleted: Math.min(g.tasksTotal, g.tasksCompleted + 1),
          };
        }
        return g;
      });
    });
  };

  // Login wall guard
  if (!currentUser) {
    return (
      <LoginScreen
        users={systemUsers}
        onLogin={handleLogin}
        onRegister={handleRegister}
        faculties={faculties}
        programmes={programmes}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col font-sans">
      
      {/* GLOBAL ACADEMIC NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 sm:px-6 shadow-xxs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* FSKM branding lock-up */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-slate-100 p-2 rounded-xl flex items-center justify-center border border-slate-800">
              <GraduationCap className="text-purple-400 w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">FocusGuard</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h1 className="text-sm font-sans font-semibold text-slate-900 leading-tight mt-1">
                LMS Analytics Overlay
              </h1>
              <div className="text-[10px] text-slate-500 font-medium tracking-wide">
                Universiti Teknologi Mara (UiTM)
              </div>
            </div>
          </div>

          {/* Nav Links & Controls */}
          <div className="flex items-center gap-3 sm:gap-4 font-mono text-xxs">
            {currentRole === UserRole.STUDENT && !activeLectureId && (
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  id="nav-btn-courses"
                  onClick={() => {
                    setStudentActiveNav("courses");
                    setSelectedCourseId(null); // Return to home list
                  }}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                    studentActiveNav === "courses" && !selectedCourseId
                      ? "bg-white text-slate-900 font-semibold shadow-xxs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Home
                </button>
                <button
                  id="nav-btn-messaging"
                  onClick={() => setStudentActiveNav("messaging")}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors flex items-center gap-1 ${
                    studentActiveNav === "messaging"
                      ? "bg-white text-indigo-900 font-bold shadow-xxs"
                      : "text-slate-500 hover:text-indigo-600"
                  }`}
                >
                  <MessageSquare className="w-3 h-3 text-indigo-600 shrink-0" /> Chat
                </button>
              </div>
            )}

            {currentRole === UserRole.INSTRUCTOR && (
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  id="nav-btn-instructor-console"
                  onClick={() => setInstructorActiveNav("console")}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                    instructorActiveNav === "console"
                      ? "bg-white text-slate-900 font-semibold shadow-xxs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  id="nav-btn-instructor-messaging"
                  onClick={() => setInstructorActiveNav("messaging")}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors flex items-center gap-1 ${
                    instructorActiveNav === "messaging"
                      ? "bg-white text-indigo-900 font-bold shadow-xxs"
                      : "text-slate-500 hover:text-indigo-600"
                  }`}
                >
                  <MessageSquare className="w-3 h-3 text-indigo-600 shrink-0" /> Chat
                </button>
              </div>
            )}

            {/* Profile Context badge */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-slate-200 bg-white rounded-lg">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-sans font-bold uppercase shrink-0 ${
                currentUser.role === UserRole.ADMIN ? "bg-purple-600" : currentUser.role === UserRole.INSTRUCTOR ? "bg-emerald-600" : "bg-indigo-600"
              }`}>
                {currentUser?.avatarLetter || "U"}
              </div>
              <div className="text-left font-sans max-w-[130px]">
                <p className="text-xxs font-bold text-slate-900 leading-none truncate">{currentStudentName}</p>
                <p className="text-[9px] text-slate-400 leading-none mt-0.5 font-mono truncate">{currentStudentIdNum} ({currentUser?.role})</p>
              </div>
            </div>

            {/* USER ROLE TOGGLE COMPLIANT */}
            <div className="flex items-center gap-1.5">
              {currentUser && currentUser.roles && currentUser.roles.length > 1 ? (
                <div className="flex items-center border border-slate-200 bg-white p-1 rounded-lg shadow-xxs" id="role-toggle-group">
                  {currentUser.roles.includes(UserRole.STUDENT) && (
                    <button
                      id="role-student-btn"
                      onClick={() => {
                        setCurrentRole(UserRole.STUDENT);
                        setActiveLectureId(null); // exit lecture when context switches
                      }}
                      className={`px-2 py-1 rounded transition-all cursor-pointer text-xxs font-bold ${
                        currentRole === UserRole.STUDENT
                          ? "bg-slate-900 text-white"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      Student
                    </button>
                  )}
                  {currentUser.roles.includes(UserRole.INSTRUCTOR) && (
                    <button
                      id="role-instructor-btn"
                      onClick={() => {
                        setCurrentRole(UserRole.INSTRUCTOR);
                        setActiveLectureId(null);
                      }}
                      className={`px-2 py-1 rounded transition-all cursor-pointer text-xxs font-bold ${
                        currentRole === UserRole.INSTRUCTOR
                          ? "bg-slate-900 text-white"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      Instructor
                    </button>
                  )}
                  {currentUser.roles.includes(UserRole.ADMIN) && (
                    <button
                      id="role-admin-btn"
                      onClick={() => {
                        setCurrentRole(UserRole.ADMIN);
                        setActiveLectureId(null);
                      }}
                      className={`px-2 py-1 rounded transition-all cursor-pointer text-xxs font-bold ${
                        currentRole === UserRole.ADMIN
                          ? "bg-slate-900 text-white"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      Admin
                    </button>
                  )}
                </div>
              ) : (
                <div className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-705 rounded-lg text-xxs font-bold uppercase tracking-wider">
                  Role: {currentUser?.role}
                </div>
              )}

              <button
                onClick={handleLogout}
                className="px-2.5 py-1.5 bg-red-50 hover:bg-red-105 text-red-650 rounded-lg text-xxs font-bold cursor-pointer transition-all uppercase border border-red-200"
                id="logout-btn-header"
              >
                Logout
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* SYSTEM BODY CONTAINER */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {currentRole === UserRole.STUDENT ? (
          /* ========================================================= */
          /* STUDENT SPACE                                             */
          /* ========================================================= */
          <>
            {studentActiveNav === "messaging" ? (
              /* Student Lark Chat Workspace module */
              <LarkWorkspace
                currentRole={UserRole.STUDENT}
                currentStudentName={currentStudentName}
                currentStudentIdNum={currentStudentIdNum}
                messagesStore={messagesStore}
                onUpdateMessagesStore={setMessagesStore}
                channels={channels}
                onUpdateChannels={setChannels}
              />
            ) : studentActiveNav === "courses" ? (
              (() => {
                const selectedCourse = coursesDb.find((c) => c.id === selectedCourseId);
                if (selectedCourse) {
                  return (
                    <CourseIndividualInterface
                      course={selectedCourse}
                      onBack={() => setSelectedCourseId(null)}
                      onJoinActiveLecture={(cid) => {
                        const matchedLet = ACTIVE_LECTURES.find((l) => l.courseId === cid);
                        if (matchedLet) {
                          setActiveLectureId(matchedLet.id);
                        }
                      }}
                      activeLectureCourseId={activeLectureCourseId}
                      dailyGoals={dailyGoalsDb}
                      onCompletePomodoro={handleCompletePomodoroSession}
                      currentUser={currentUser || systemUsers[0]}
                      analytics={analyticsDb}
                      currentSemesterWeek={currentSemesterWeek}
                    />
                  );
                }
                return (
                  <CourseSelector
                    courses={coursesDb}
                    currentUser={currentUser || systemUsers[0]}
                    registrationRequests={registrationRequestsDb}
                    onRequestRegistration={handleRequestRegistration}
                    activeLectureCourseId={activeLectureCourseId}
                    onSelectCourse={(id) => setSelectedCourseId(id)}
                    onJoinActiveLecture={(cid) => {
                      const matchedLet = ACTIVE_LECTURES.find((l) => l.courseId === cid);
                      if (matchedLet) {
                        setActiveLectureId(matchedLet.id);
                      }
                    }}
                  />
                );
              })()
            ) : (
              /* Student Focus & Digital Wellness Dashboard Fallback - now displays general course workspace */
              <CourseSelector
                courses={coursesDb}
                currentUser={currentUser || systemUsers[0]}
                registrationRequests={registrationRequestsDb}
                onRequestRegistration={handleRequestRegistration}
                activeLectureCourseId={activeLectureCourseId}
                onSelectCourse={(id) => setSelectedCourseId(id)}
                onJoinActiveLecture={(cid) => {
                  const matchedLet = ACTIVE_LECTURES.find((l) => l.courseId === cid);
                  if (matchedLet) {
                    setActiveLectureId(matchedLet.id);
                  }
                }}
              />
            )}

            {activeLectureId && activeLecture && (
              /* Student Active Live Classroom Workspace - Popped out modal window overlay or minimized PiP */
              <StudentClassroom
                lecture={activeLecture}
                onExit={() => {
                  setActiveLectureId(null);
                  setSelectedCourseId(null);
                }}
                onSaveNotes={handleSaveNotesFromClassroom}
                onUpdateTelemetry={handleUpdateTelemetryFromClassroom}
              />
            )}
          </>
        ) : currentRole === UserRole.INSTRUCTOR ? (
          /* ========================================================= */
          /* INSTRUCTOR SPACE                                          */
          /* ========================================================= */
          instructorActiveNav === "messaging" ? (
            /* Instructor Lark Chat Workspace module */
            <LarkWorkspace
              currentRole={UserRole.INSTRUCTOR}
              currentStudentName="Profesor Madya Ts. Dr. Nur Atiqah Sia"
              currentStudentIdNum="FSKM-LECTURER"
              messagesStore={messagesStore}
              onUpdateMessagesStore={setMessagesStore}
              channels={channels}
              onUpdateChannels={setChannels}
            />
          ) : (
            <InstructorConsole
              analytics={analyticsDb}
              courses={coursesDb}
              currentUser={currentUser}
              registrationRequests={registrationRequestsDb}
              onRespondToRegistration={handleRespondToRegistration}
              onCreateCourseActivity={handleCreateCourseActivity}
              currentSemesterWeek={currentSemesterWeek}
              onSetCurrentSemesterWeek={setCurrentSemesterWeek}
              onToggleSemesterAttendanceWeek={handleToggleSemesterAttendanceWeek}
            />
          )
        ) : (
          /* ========================================================= */
          /* ADMIN SPACE                                               */
          /* ========================================================= */
          <AdminConsole
            currentUser={currentUser}
            users={systemUsers}
            onUpdateUserData={handleUpdateUserData}
            onAddUser={handleRegister}
            onDeleteUser={handleDeleteUser}
            onLogout={handleLogout}
            faculties={faculties}
            onSetFaculties={setFaculties}
            programmes={programmes}
            onSetProgrammes={setProgrammes}
            courses={coursesDb}
            onSetCourses={setCoursesDb}
          />
        )}
      </main>

      {/* CLEAN SYSTEM FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs font-mono text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 FocusGuard by Aivora Sdn. Bhd. Engaged Under Hybrid Curriculum Standards.</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> PASSIVE GAZE ACTIVE: LOCAL LENS
            </span>
            <span>•</span>
            <span className="text-purple-500 font-semibold">PDPA COMPLIANT</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
