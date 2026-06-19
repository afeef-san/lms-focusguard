/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Course, Lecture, LectureAnalytics, DailyGoal } from "./types";

export const UITM_COURSES: Course[] = [
  {
    id: "csc413",
    code: "CSC413",
    title: "Introduction to Analytics & Data Science",
    lecturer: "Profesor Madya Ts. Dr. Nur Atiqah Sia Binti Abdullah",
    semester: "Semester 5 (2026)",
    progress: 72,
    schedule: "Mondays 10:00 AM - 12:00 PM",
    enrollmentCount: 42,
    syllabus: [
      { week: 1, topic: "Introduction to Big Data & Business Intelligence", duration: "2 Hours" },
      { week: 2, topic: "Data Wrangling & Preprocessing Techniques", duration: "2 Hours" },
      { week: 3, topic: "Exploratory Data Analysis & Visualization Patterns", duration: "2 Hours" },
      { week: 4, topic: "Supervised Learning Models: Regression & Classification", duration: "2 Hours" },
      { week: 5, topic: "Active Lecture: Core Engine Engagement Mapping", duration: "2 Hours" },
      { week: 6, topic: "Clustering and Unsupervised Learning Methods", duration: "2 Hours" },
    ],
  },
  {
    id: "itt555",
    code: "ITT555",
    title: "Cloud Computing Architectures",
    lecturer: "Dr. Muhammad Hakam Musawi",
    semester: "Semester 5 (2026)",
    progress: 45,
    schedule: "Wednesdays 2:00 PM - 4:00 PM",
    enrollmentCount: 38,
    syllabus: [
      { week: 1, topic: "Virtualization Foundations & Cloud Service Models", duration: "2 Hours" },
      { week: 2, topic: "Infrastructure as a Service (IaaS) & AWS Core API", duration: "2 Hours" },
      { week: 3, topic: "Platform & Software as a Service Integrations", duration: "2 Hours" },
      { week: 4, topic: "Active Lecture: Cloud Container Deployments", duration: "2 Hours" },
      { week: 5, topic: "Serverless Compute & Function-as-a-Service Patterns", duration: "2 Hours" },
    ],
  },
  {
    id: "mat510",
    code: "MAT510",
    title: "Advanced Discrete Mathematics",
    lecturer: "Suriati binti Zainuddin",
    semester: "Semester 5 (2026)",
    progress: 90,
    schedule: "Thursdays 8:30 AM - 10:30 AM",
    enrollmentCount: 29,
    syllabus: [
      { week: 1, topic: "Set Theory, Functions & Complex Relations", duration: "2 Hours" },
      { week: 2, topic: "Boolean Algebra, Truth Tables & Circuit Design", duration: "2 Hours" },
      { week: 3, topic: "Graph Theory Algorithms & Path Optimizations", duration: "2 Hours" },
      { week: 4, topic: "Permutations, Combinations & Probability Distributions", duration: "2 Hours" },
    ],
  },
];

export const ACTIVE_LECTURES: Lecture[] = [
  {
    id: "lec-csc413-5",
    courseId: "csc413",
    title: "Introduction to Analytics & Data Science - Lecture 5: Core Engine Engagement Mapping",
    date: "18 June 2026",
    duration: "2 Hours",
    isActive: true,
    slides: [
      {
        id: 1,
        title: "Welcome to Data Analytics — Lecture 5",
        content: "Understanding human-in-the-loop engagement analytics. Traditional analytics focus on machine health. Today, we bridge computing with behavioral learning networks. FocusGuard introduces native eye-gaze and digital attention mapping locally.",
        imagePlaceholderCode: "welcome_slide",
      },
      {
        id: 2,
        title: "The Core Technical Engine (Local Edge Computing)",
        content: "Why local WebAssembly? Proctors normally stream heavy feeds to servers. FocusGuard decouples this punitive surveillance. Our CPU utilization remains < 5% on active web browsers by performing non-invasive computer vision on-device.",
        imagePlaceholderCode: "tech_equation_slide",
      },
      {
        id: 3,
        title: "Multi-Signal Focus Vector Matrix",
        content: "We use three distinct signals. Gaze Estimation (weighted 40%) maps pupil axis rotation. System Activity (weighted 30%) tracks inputs. Screen Focus (weighted 30%) detects window blur. Together, they calculate real-time digital wellness.",
        imagePlaceholderCode: "multi_signal_matrix",
      },
      {
        id: 4,
        title: "Privacy Safeguards & PDPA Compliance",
        content: "FocusGuard never records, streams, or logs video raw feeds. The image frames are thrown out instantly on the RAM loop. Only passive numerical coordinates are derived. This fully complies with personal data protection laws.",
        imagePlaceholderCode: "privacy_safeguard",
      },
      {
        id: 5,
        title: "Active Learning Demo & Diagnostics",
        content: "When attention spans drop below a customizable threshold, instructors see a non-identifiable drop-off point, prompting an interactive check. Let's practice taking notes in the interactive sidebar now to boost active learning indexes.",
        imagePlaceholderCode: "active_demo",
      },
    ],
  },
  {
    id: "lec-itt555-4",
    courseId: "itt555",
    title: "Cloud Computing Architectures - Lecture 4: Cloud Container Deployments",
    date: "20 June 2026",
    duration: "2 Hours",
    isActive: true,
    slides: [
      {
        id: 1,
        title: "Containerization & Microservices",
        content: "Exploring Virtual Machines vs Docker Containers. Learn how operating-system-level virtualization optimizes system memory and cold startup speeds.",
        imagePlaceholderCode: "cloud_container",
      },
      {
        id: 2,
        title: "Kubernetes Orchestration & Scaling Nodes",
        content: "Managing a fleet of containerized applications natively on distributed clouds. Understanding pods, configMaps, Ingress controllers, and automated horizontal scaling.",
        imagePlaceholderCode: "k8s_pods",
      },
    ],
  },
];

export const MOCK_LECTURE_ANALYTICS: LectureAnalytics[] = [
  {
    lectureId: "lec-csc413-5",
    lectureTitle: "Lecture 5: Core Engine Engagement Mapping",
    courseCode: "CSC413",
    avgFocusScore: 78.4,
    totalStudents: 34,
    slideDropoffs: [
      {
        slideId: 1,
        slideTitle: "Welcome to Data Analytics — Lecture 5",
        avgFocus: 85,
        recommendation: "Introductory slide focus was excellent. Keep the initial greetings brief to maintain this positive baseline momentum.",
      },
      {
        slideId: 2,
        slideTitle: "The Core Technical Engine (Local Edge Computing)",
        avgFocus: 79,
        recommendation: "Strong presentation. Some slight fatigue noticed after 15 minutes. A quick anecdotal application context will keep them locked in.",
      },
      {
        slideId: 3,
        slideTitle: "Multi-Signal Focus Vector Matrix",
        avgFocus: 61,
        recommendation: "Significant attention dip of 24%! Focus fell on long math blocks. We highly suggest injecting an interactive review poll on the formula here.",
      },
      {
        slideId: 4,
        slideTitle: "Privacy Safeguards & PDPA Compliance",
        avgFocus: 81,
        recommendation: "Focus re-grouped as student privacy concerns are highly relevant. Use this section to answer security doubts in an open dialogue.",
      },
      {
        slideId: 5,
        slideTitle: "Active Learning Demo & Diagnostics",
        avgFocus: 86,
        recommendation: "Exceptional active interaction caused by the interactive note-taking prompt. Handouts or collaborative code sessions are highly effective.",
      },
    ],
    studentSummaries: [
      {
        studentId: "s1",
        studentName: "Muhammad Hakam Musawi bin Mohd Hamdi",
        studentIdNum: "2026942235",
        avgFocus: 84.5,
        tabSwitches: 2,
        afkCount: 0,
        notesTakenSize: 852,
        attendanceRate: 100,
        attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      },
      {
        studentId: "s2",
        studentName: "Mohammad Faizul Afeef Chew",
        studentIdNum: "2026170063",
        avgFocus: 91.2,
        tabSwitches: 0,
        afkCount: 0,
        notesTakenSize: 1240,
        attendanceRate: 100,
        attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9], // 9/10 = 90%
      },
      {
        studentId: "s3",
        studentName: "Suriati binti Zainuddin",
        studentIdNum: "2026165241",
        avgFocus: 88.0,
        tabSwitches: 1,
        afkCount: 0,
        notesTakenSize: 950,
        attendanceRate: 100,
        attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      },
      {
        studentId: "s4",
        studentName: "Farrah Najwa binti Azali",
        studentIdNum: "2026503881",
        avgFocus: 73.4,
        tabSwitches: 4,
        afkCount: 1,
        notesTakenSize: 450,
        attendanceRate: 85,
        attendedWeeks: [1, 2, 3, 4, 5, 6, 8, 10], // 8/10 = 80%
      },
      {
        studentId: "s5",
        studentName: "Ahmad Danish bin Kamal",
        studentIdNum: "2026887112",
        avgFocus: 62.1,
        tabSwitches: 8,
        afkCount: 2,
        notesTakenSize: 120,
        attendanceRate: 90,
        attendedWeeks: [1, 2, 4, 5, 6, 8, 9], // 7/10 = 70%
      },
      {
        studentId: "s6",
        studentName: "Nurul Izzah binti Rosli",
        studentIdNum: "2026411204",
        avgFocus: 82.5,
        tabSwitches: 3,
        afkCount: 0,
        notesTakenSize: 610,
        attendanceRate: 100,
        attendedWeeks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      },
      {
        studentId: "s7",
        studentName: "Zulfadhli bin Harun",
        studentIdNum: "2026211995",
        avgFocus: 54.0,
        tabSwitches: 11,
        afkCount: 3,
        notesTakenSize: 50,
        attendanceRate: 78,
        attendedWeeks: [1, 3, 5, 7, 9, 10], // 6/10 = 60%
      },
    ],
  },
];

export const MOCK_DAILY_GOALS: DailyGoal[] = [
  { date: "14 June 2026", focusMinutesGoal: 180, focusMinutesCompleted: 155, tasksCompleted: 4, tasksTotal: 5 },
  { date: "15 June 2026", focusMinutesGoal: 180, focusMinutesCompleted: 195, tasksCompleted: 5, tasksTotal: 5 },
  { date: "16 June 2026", focusMinutesGoal: 180, focusMinutesCompleted: 210, tasksCompleted: 6, tasksTotal: 6 },
  { date: "17 June 2026", focusMinutesGoal: 180, focusMinutesCompleted: 140, tasksCompleted: 3, tasksTotal: 5 },
  { date: "18 June 2026", focusMinutesGoal: 180, focusMinutesCompleted: 185, tasksCompleted: 4, tasksTotal: 4 }, // Today
];

export const STUDY_WELLNESS_TIPS = [
  {
    title: "Mitigate Gaze Fatigue",
    tip: "Follow the 20-20-20 rule to reduce computer-vision eye lag. Every 20 minutes, look at something 20 feet away for at least 20 seconds. This prevents pupil stiffness and helps sustain high Focus Scores passively.",
  },
  {
    title: "Control System Overload",
    tip: "MQA standards suggest focusing on one cognitive medium at a time. Minimize extra Chrome tabs. Having multiple messaging tabs open increases involuntary tab switching, lowering screen focus weights by 30%.",
  },
  {
    title: "Incorporate Micro-Breaks",
    tip: "A 5-minute Pomodoro break between intense reading blocks resets the cognitive threshold. Use our guided auditory breath exercise below to refresh blood oxygen levels and stabilize your heart rate.",
  },
  {
    title: "Optimal Desk Lighting",
    tip: "Avoid backlighting triggers. Strong lights directly behind your monitors throw off eye-gaze tracking contrast, forcing your webcam to adjust exposure, which mimics dark-pupil detection drops.",
  },
];
