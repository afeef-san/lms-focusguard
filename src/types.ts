/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  STUDENT = "STUDENT",
  INSTRUCTOR = "INSTRUCTOR",
  ADMIN = "ADMIN"
}

export interface CourseActivity {
  id: string;
  type: 'lecture' | 'test' | 'examination' | 'lab' | 'assignment';
  title: string;
  date: string;
  description: string;
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface Course {
  id: string;
  code: string;
  title: string;
  lecturer: string;
  semester: string;
  progress: number;
  grade?: string;
  schedule: string;
  enrollmentCount: number;
  syllabus: { week: number; topic: string; duration: string }[];
  enrolledStudentIds?: string[]; // IDs of student users who are officially enrolled
  activities?: CourseActivity[]; // activities created by the instructor in cabin
  faculty?: string; // chosen faculty for the course offering
}

export interface RegistrationRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentIdNum: string;
  studentEmail: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Lecture {
  id: string;
  courseId: string;
  title: string;
  date: string;
  duration: string;
  isActive: boolean;
  slides: {
    id: number;
    title: string;
    content: string;
    imagePlaceholderCode: string; // reference or prompt code for beautiful visual representation
  }[];
}

export interface StudentFocusLog {
  timestamp: string;
  gazeScore: number;
  activityScore: number;
  tabFocused: boolean;
  overallScore: number;
  eventFlag?: string; // 'Gaze Lost' | 'AFK' | 'Tab Switched' | 'Normal'
}

export interface LectureAnalytics {
  lectureId: string;
  lectureTitle: string;
  courseCode: string;
  avgFocusScore: number;
  totalStudents: number;
  slideDropoffs: {
    slideId: number;
    slideTitle: string;
    avgFocus: number;
    recommendation: string;
  }[];
  studentSummaries: {
    studentId: string;
    studentName: string;
    studentIdNum: string;
    avgFocus: number;
    tabSwitches: number;
    afkCount: number;
    notesTakenSize: number;
    attendanceRate: number;
    attendedWeeks?: number[];
  }[];
}

export interface PomodoroSession {
  duration: number; // in minutes
  type: 'focus' | 'short_break' | 'long_break';
  isActive: boolean;
  timeLeft: number; // in seconds
}

export interface DailyGoal {
  date: string;
  focusMinutesGoal: number;
  focusMinutesCompleted: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  idNumber: string;
  role: UserRole; // current active role
  roles: UserRole[]; // list of assigned authorized roles (single or multiple)
  avatarLetter: string;
  approved: boolean; // whether approved by administrator
  requestedRole: UserRole; // requested role at sign up
  password?: string; // password set upon registration
  faculty?: string; // chosen faculty of the user
  programme?: string; // chosen student programme
  semester?: string; // student current semester
  level?: string; // student academic degree level (PhD, Master, etc.)
  isRootAdmin?: boolean; // whether this is the super/root administrator
}

export interface AcademicProgramme {
  code: string;
  name: string;
  faculty: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  reactions: { emoji: string; count: number; users: string[] }[];
}

export interface LarkChannel {
  id: string;
  name: string;
  description: string;
  type: "subject" | "class" | "broadcast" | "event";
  unread?: boolean;
}


