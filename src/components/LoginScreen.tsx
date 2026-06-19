import React, { useState, useEffect } from "react";
import { UserRole, SystemUser, AcademicProgramme } from "../types";
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  Shield,
  User,
  Mail,
  Key,
  Database,
  Users,
  Briefcase,
  Layers,
  ArrowLeft,
  CheckCircle,
  Clock
} from "lucide-react";

interface LoginScreenProps {
  users: SystemUser[];
  onLogin: (user: SystemUser) => void;
  onRegister: (newUser: { 
    name: string; 
    email: string; 
    idNumber: string; 
    role: UserRole; 
    password?: string; 
    faculty?: string;
    programme?: string;
    semester?: string;
    level?: string;
  }) => void;
  faculties: string[];
  programmes: AcademicProgramme[];
}

export default function LoginScreen({ users, onLogin, onRegister, faculties, programmes }: LoginScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Login form values
  const [loginEmail, setLoginEmail] = useState("");
  const [loginIdNum, setLoginIdNum] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Forgot Password feature state variables
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotIdStr, setForgotIdStr] = useState("");
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [forgotError, setForgotError] = useState("");

  // Register form values managed inside state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regIdNum, setRegIdNum] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regFaculty, setRegFaculty] = useState(faculties[0] || "");
  const [regSuccess, setRegSuccess] = useState("");

  // Student specific registration state managers
  const [regProgramme, setRegProgramme] = useState("");
  const [regSemester, setRegSemester] = useState("Semester 1");
  const [regLevel, setRegLevel] = useState("Bachelor");

  // Dynamic Pop-up registration modal active role: is either null, Student, or Instructor
  const [registrationModalRole, setRegistrationModalRole] = useState<UserRole | null>(null);

  // Dynamic client-side categorization filter of programmes by selected faculty
  const filteredProgrammes = programmes.filter((p) => p.faculty === regFaculty);

  // Synchronize regProgramme selection with chosen regFaculty academic grouping
  useEffect(() => {
    const matched = programmes.filter((p) => p.faculty === regFaculty);
    if (matched.length > 0) {
      const formattedNames = matched.map((p) => p.code ? `${p.code} - ${p.name}` : p.name);
      if (!formattedNames.includes(regProgramme)) {
        setRegProgramme(formattedNames[0]);
      }
    } else {
      setRegProgramme("");
    }
  }, [regFaculty, programmes, regProgramme]);

  const handleRegularLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Please provide email address and password.");
      return;
    }

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );

    if (found) {
      const hasPassword = found.password !== undefined;
      const isPasswordValid = hasPassword ? found.password === loginPassword : (loginPassword === "pass123" || loginPassword === "");
      if (!isPasswordValid) {
        setLoginError("Invalid password. Pre-enlisted profiles default to 'pass123' if not updated.");
        return;
      }

      if (!found.approved) {
        setLoginError("Your registration application is currently pending approval by Platform Administrator. Please await official review.");
        return;
      }
      setLoginError("");
      onLogin(found);
    } else {
      setLoginError("Accreditation match not found. Please review credential rules or use the Dynamic Quick-Pass profiles below.");
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailInput = forgotEmail.trim();
    const idInput = forgotIdStr.trim();
    if (!emailInput || !idInput) {
      setForgotError("Please fill in both fields (Email and student/instructor ID).");
      return;
    }

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === emailInput.toLowerCase() &&
        u.idNumber.toLowerCase() === idInput.toLowerCase()
    );

    if (!found) {
      setForgotError("Accreditation match not found. Please verify your registered email and ID correctness.");
      return;
    }

    setForgotError("");
    setForgotSubmitted(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regIdNum.trim() || !regPassword) {
      setLoginError("Please satisfy all registration parameters including a secure password.");
      return;
    }

    // Check if email already registered
    const exists = users.find((u) => u.email.toLowerCase() === regEmail.trim().toLowerCase());
    if (exists) {
      setLoginError("An account with this institutional email already exists.");
      setRegistrationModalRole(null);
      return;
    }

    const submittedFaculty = regFaculty;
    onRegister({
      name: regName.trim(),
      email: regEmail.trim(),
      idNumber: regIdNum.trim(),
      role: registrationModalRole!,
      password: regPassword,
      faculty: submittedFaculty,
      programme: registrationModalRole === UserRole.STUDENT ? regProgramme : undefined,
      semester: registrationModalRole === UserRole.STUDENT ? regSemester : undefined,
      level: registrationModalRole === UserRole.STUDENT ? regLevel : undefined,
    });

    const infoString = registrationModalRole === UserRole.STUDENT 
      ? `Programme: ${regProgramme}, Semester: ${regSemester}, Level: ${regLevel}`
      : `Staff ID registered`;

    setRegSuccess(`Registration submitted! Faculty: ${submittedFaculty || "None"}. Requested Role: ${registrationModalRole}. ${infoString}. Note: You will be authorized once an administrator approves your request.`);
    setLoginEmail(regEmail);
    setLoginIdNum(regIdNum);
    setLoginPassword(regPassword);
    
    // reset form inputs
    setRegName("");
    setRegEmail("");
    setRegIdNum("");
    setRegPassword("");
    setRegistrationModalRole(null); // Close pop-up window

    setTimeout(() => {
      setIsRegisterMode(false);
      setRegSuccess("");
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden" id="auth-portal-screen">
      
      {/* Dynamic Background visual ornaments */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-30 z-0">
        <div className="absolute top-[-10%] left-[-15%] w-[60%] aspect-square rounded-full bg-indigo-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-15%] w-[50%] aspect-square rounded-full bg-purple-500/10 blur-[100px]" />
      </div>

      {/* Top Banner logo lock-up */}
      <header className="relative z-10 px-6 py-5 border-b border-white/5 bg-slate-950/40 backdrop-blur-sm shadow-sm" id="auth-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center border border-indigo-700 shadow-lg">
              <GraduationCap className="text-white w-5 h-5" />
            </div>
            <div className="text-left">
              <h1 className="text-sm font-bold tracking-tight text-white font-sans leading-none">FocusGuard</h1>
              <p className="text-[9px] text-indigo-400 font-mono mt-1 uppercase tracking-widest font-semibold">Intelligent Systems Portal</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 bg-white/5 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Portal Server Active & Secure
          </div>
        </div>
      </header>

      {/* Main split grid body */}
      <main className="flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10" id="auth-main-section">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Left panel: Info, graphics, values */}
          <div className="md:col-span-5 text-left space-y-6" id="auth-info-panel">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-550/20 text-indigo-300 font-mono text-xxs font-bold uppercase tracking-wider border border-indigo-500/20">
              <Sparkles className="w-3 h-3 text-indigo-400 animate-spin" style={{ animationDuration: "6s" }} /> 
              MQA & PDPA Certified Hybrid System
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none font-sans">
                Real-time Focus <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  Analytics & Care Space
                </span>
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Connecting lecturers, classroom engagement metrics, telemetry tracking, and collaborative messaging threads inside a unified, secure portal designed for the future of interactive education.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xxs font-mono text-indigo-400 uppercase tracking-wider font-bold">Key Modules Inside:</h3>
              
              <div className="space-y-2 text-xxs">
                <div className="flex items-center gap-2 text-slate-350">
                  <div className="w-5 h-5 rounded bg-white/5 border border-white/5 flex items-center justify-center text-indigo-400 shrink-0">
                    <Database className="w-3 h-3" />
                  </div>
                  <span><b>Dynamic Telemetry Maps:</b> Head tilt detection, tab switches tracking.</span>
                </div>

                <div className="flex items-center gap-2 text-slate-350">
                  <div className="w-5 h-5 rounded bg-white/5 border border-white/5 flex items-center justify-center text-indigo-400 shrink-0">
                    <Users className="w-3 h-3" />
                  </div>
                  <span><b>Collaborative Chat Rooms:</b> Subject rooms, class, and faculty broadcasts.</span>
                </div>

                <div className="flex items-center gap-2 text-slate-350">
                  <div className="w-5 h-5 rounded bg-white/5 border border-white/5 flex items-center justify-center text-indigo-400 shrink-0">
                    <Shield className="w-3 h-3" />
                  </div>
                  <span><b>Role Assigned Console:</b> System Admin tools to promote/reassign roles dynamically.</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center gap-3">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-[10px] font-mono text-slate-450 leading-normal">
                Course: <b className="text-slate-100">CSC413 Lecture 5</b> is current Active Roster.
              </div>
            </div>
          </div>

          {/* Right panel: The Auth Form container Card */}
          <div className="md:col-span-7" id="auth-form-panel">
            <div className="bg-slate-950/80 p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden text-left space-y-6">
              
              {/* Header Title for the Form */}
              <div className="flex justify-between items-start pb-4 border-b border-white/5">
                <div>
                  <h3 className="text-base font-bold text-white font-sans">
                    {isRegisterMode ? "Create Institutional Profile" : "Sign In"}
                  </h3>
                  <p className="text-xxs text-slate-400 mt-1 font-sans">
                    {isRegisterMode 
                      ? "Matriculate your professional credentials into secure databases" 
                      : "Type credentials or choose a quick-pass profile below"
                    }
                  </p>
                </div>

                <button
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setRegistrationModalRole(null);
                    setLoginError("");
                  }}
                  className="px-2.5 py-1 text-xxs font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-550/20 rounded-md cursor-pointer transition-all uppercase"
                >
                  {isRegisterMode ? "Sign In Instead" : "Register"}
                </button>
              </div>

              {/* Success/Error Notices */}
              {loginError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xxs leading-normal font-mono" id="auth-error-notice">
                  ⚠️ {loginError}
                </div>
              )}
              {regSuccess && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xxs leading-normal font-mono" id="auth-success-notice">
                  <CheckCircle className="w-4 h-4 inline mr-1 text-emerald-400 shrink-0" /> {regSuccess}
                </div>
              )}

              {/* Login / Register actual Form layout */}
              {!isRegisterMode ? (
                /* LOGIN FORM */
                <form onSubmit={handleRegularLogin} className="space-y-4 text-xs font-sans">
                  
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                      Email Address:
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                        <Mail className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="login-email-input"
                        type="email"
                        required
                        placeholder="e.g. student@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 focus:bg-slate-900/40 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                        Password:
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail("");
                          setForgotIdStr("");
                          setForgotSubmitted(false);
                          setForgotError("");
                          setIsForgotPasswordOpen(true);
                        }}
                        className="text-[10px] text-indigo-450 hover:text-indigo-350 hover:underline font-semibold font-sans cursor-pointer focus:outline-none bg-transparent border-none p-0 inline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                        <Key className="w-3.5 h-3.5 text-slate-500" />
                      </span>
                      <input
                        id="login-password-input"
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 focus:bg-slate-900/40 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <button
                    id="submit-login-btn"
                    type="submit"
                    className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold font-sans tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md border border-indigo-500"
                  >
                    Sign In <ArrowRight className="w-4 h-4 ml-1" />
                  </button>

                </form>
              ) : (
                /* CHOOSE TARGET ROLE FIRST SCREEN */
                <div className="space-y-5 py-2" id="target-role-first-selector">
                  <div className="text-center p-3.5 bg-indigo-500/5 rounded-xl border border-indigo-500/10 mb-2">
                    <p className="text-xs text-indigo-300 font-sans font-bold">
                      Institutional Identity Enrollment Block
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 font-sans">
                      Please select your target academic role first to launch your secure pop-up credentials form.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      id="choose-role-student-btn"
                      onClick={() => {
                        setRegistrationModalRole(UserRole.STUDENT);
                        setLoginError("");
                      }}
                      className="p-5 rounded-2xl border border-indigo-500/15 bg-slate-900/40 text-center hover:bg-slate-900 hover:border-indigo-500/55 hover:scale-[1.01] transition-all cursor-pointer flex flex-col items-center justify-center gap-3 shadow-md"
                    >
                      <div className="w-12 h-12 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-550/30">
                        <GraduationCap className="w-6 h-6 text-indigo-300" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-black text-slate-200 block uppercase tracking-wider font-mono">Student Access</span>
                        <span className="text-[9.5px] text-slate-400 block leading-normal font-sans">
                          Join lectures, track look attention focus matrix, and logging records
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      id="choose-role-instructor-btn"
                      onClick={() => {
                        setRegistrationModalRole(UserRole.INSTRUCTOR);
                        setLoginError("");
                      }}
                      className="p-5 rounded-2xl border border-emerald-500/15 bg-slate-900/40 text-center hover:bg-slate-900 hover:border-emerald-500/55 hover:scale-[1.01] transition-all cursor-pointer flex flex-col items-center justify-center gap-3 shadow-md"
                    >
                      <div className="w-12 h-12 rounded-full bg-emerald-600/20 text-emerald-400 flex items-center justify-center border border-emerald-555/30">
                        <Briefcase className="w-6 h-6 text-emerald-300" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-black text-slate-200 block uppercase tracking-wider font-mono">Instructor Access</span>
                        <span className="text-[9.5px] text-slate-400 block leading-normal font-sans">
                          Manage course schedules, review telemetry analytics, and lead class chats
                        </span>
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsRegisterMode(false)}
                    className="w-full py-2.5 px-4 bg-slate-900/50 hover:bg-slate-905 border border-white/5 hover:border-white/10 text-slate-350 rounded-xl font-mono text-[10px] uppercase font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                  </button>
                </div>
              )}

              {/* QUICK DEMO PROFILE BYPASSES ROW */}
              <div className="pt-4 border-t border-white/5 space-y-2.5">
                <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-bold block">
                  🛡️ institutional bypass (Quick Demo Access profiles):
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {users.filter(u => ["u-1", "u-2", "u-3"].includes(u.id)).map((demoUser) => (
                    <button
                      type="button"
                      key={demoUser.id}
                      onClick={() => onLogin(demoUser)}
                      className={`p-2.5 rounded-xl border text-left transition-all hover:bg-white/5 cursor-pointer flex items-center gap-2.5 ${
                        demoUser.role === UserRole.ADMIN
                          ? "bg-purple-950/20 border-purple-800/40 hover:border-purple-600/50"
                          : demoUser.role === UserRole.INSTRUCTOR
                          ? "bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-600/50"
                          : "bg-indigo-950/20 border-indigo-800/40 hover:border-indigo-650/50"
                      }`}
                      id={`demo-user-${demoUser.role.toLowerCase()}`}
                    >
                      <div className={`w-6 h-6 rounded-lg text-white font-bold flex items-center justify-center text-xs shrink-0 ${
                        demoUser.role === UserRole.ADMIN
                          ? "bg-purple-600"
                          : demoUser.role === UserRole.INSTRUCTOR
                          ? "bg-emerald-600"
                          : "bg-indigo-605"
                      }`}>
                        {demoUser.avatarLetter}
                      </div>

                      <div className="truncate text-left leading-none">
                        <span className="text-[9.5px] font-bold text-white block truncate">
                          {demoUser.name.split(" ")[0]} {demoUser.name.split(" ")[1] || ""}
                        </span>
                        <span className={`text-[8px] font-mono uppercase block mt-1 ${
                          demoUser.role === UserRole.ADMIN
                            ? "text-purple-400"
                            : demoUser.role === UserRole.INSTRUCTOR
                            ? "text-emerald-400"
                            : "text-indigo-400"
                        }`}>
                          {demoUser.role} Pass
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* FACULTY ADMINS SECTION */}
              <div className="pt-3 border-t border-white/5 space-y-2">
                <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest font-bold block">
                  ⚙️ faculty-level administrative logins (Demo restricted access):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {users.filter(u => ["u-7", "u-8"].includes(u.id)).map((demoUser) => (
                    <button
                      type="button"
                      key={demoUser.id}
                      onClick={() => onLogin(demoUser)}
                      className="p-2 rounded-xl border border-purple-900/35 bg-purple-950/15 text-left transition-all hover:bg-purple-900/20 hover:border-purple-600/40 cursor-pointer flex items-center gap-2"
                      id={`demo-user-${demoUser.id}`}
                    >
                      <div className="w-5.5 h-5.5 rounded bg-purple-800 text-white font-bold flex items-center justify-center text-xs shrink-0">
                        {demoUser.avatarLetter}
                      </div>
                      <div className="truncate leading-none">
                        <span className="text-[9.5px] font-bold text-white block truncate">
                          {demoUser.name}
                        </span>
                        <span className="text-[8px] font-mono text-purple-300 uppercase block mt-1">
                          {demoUser.idNumber} ({demoUser.faculty?.split("-")[0].trim()})
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Dynamic Pop-up Registration Window (Modal) */}
      {registrationModalRole && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div 
            className="bg-slate-900 border border-white/15 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 font-sans text-left text-slate-100 flex flex-col"
            id="register-details-modal"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-white/5 bg-slate-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {registrationModalRole === UserRole.STUDENT ? (
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                    <GraduationCap className="w-4 h-4 text-indigo-300" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Briefcase className="w-4 h-4 text-emerald-300" />
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-sm tracking-tight text-white uppercase tracking-wider font-mono">
                    {registrationModalRole === UserRole.STUDENT ? "Student" : "Instructor"} Matriculation Form
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">
                    Submit authentic academic credentials to institutional databases
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setRegistrationModalRole(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-mono w-6 h-6 flex items-center justify-center hover:bg-white/5 rounded-full"
              >
                ✕
              </button>
            </div>

            {/* Modal Body with Form */}
            <form onSubmit={handleRegisterSubmit} className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                  Full Name:
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <input
                    id="modal-reg-name"
                    type="text"
                    required
                    placeholder="e.g. Farisha binti Ahmad"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 focus:bg-slate-950/40 transition-all"
                  />
                </div>
              </div>

              {/* Academic Email & Student ID / Staff ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                    Academic Email:
                  </label>
                  <input
                    id="modal-reg-email"
                    type="email"
                    required
                    placeholder={registrationModalRole === UserRole.STUDENT ? "e.g. farisha@student.example.com" : "e.g. farisha@example.com"}
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 font-mono"
                  />
                </div>
 
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                    {registrationModalRole === UserRole.STUDENT ? "Student ID / Card Num:" : "Staff ID:"}
                  </label>
                  <input
                    id="modal-reg-idnum"
                    type="text"
                    required
                    placeholder={registrationModalRole === UserRole.STUDENT ? "e.g. 202611724" : "e.g. STAFF-99"}
                    value={regIdNum}
                    onChange={(e) => setRegIdNum(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 font-mono"
                  />
                </div>
              </div>

              {/* Choose Faculty */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                  Choose Faculty:
                </label>
                <select
                  id="modal-reg-faculty"
                  required
                  value={regFaculty}
                  onChange={(e) => setRegFaculty(e.target.value)}
                  className="w-full text-xs px-3 py-[9px] bg-slate-950 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-550 font-sans"
                >
                  {faculties.length === 0 ? (
                    <option value="">No faculties defined by admin</option>
                  ) : (
                    faculties.map((fac, idx) => (
                      <option key={idx} value={fac} className="bg-slate-950 text-white">
                        {fac}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Student specific fields: Programme, Semester, Level */}
              {registrationModalRole === UserRole.STUDENT && (
                <>
                  {/* Programme */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                      Choose Programme:
                    </label>
                    <select
                      id="modal-reg-programme"
                      required
                      value={regProgramme}
                      onChange={(e) => setRegProgramme(e.target.value)}
                      className="w-full text-xs px-3 py-[9px] bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-550 font-sans"
                    >
                      {filteredProgrammes.length === 0 ? (
                        <option value="">No programmes listed for chosen faculty</option>
                      ) : (
                        filteredProgrammes.map((prog, idx) => {
                          const valueStr = prog.code ? `${prog.code} - ${prog.name}` : prog.name;
                          return (
                            <option key={idx} value={valueStr} className="bg-slate-955 text-white">
                              {valueStr}
                            </option>
                          );
                        })
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Semester */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                        Current Semester:
                      </label>
                      <select
                        id="modal-reg-semester"
                        required
                        value={regSemester}
                        onChange={(e) => setRegSemester(e.target.value)}
                        className="w-full text-xs px-3 py-[9px] bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-550 font-sans"
                      >
                        {["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8", "Semester 9", "Semester 10", "Others"].map((sem, idx) => (
                          <option key={idx} value={sem} className="bg-slate-950 text-white">
                            {sem}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Level */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                        Academic Degree Level:
                      </label>
                      <select
                        id="modal-reg-level"
                        required
                        value={regLevel}
                        onChange={(e) => setRegLevel(e.target.value)}
                        className="w-full text-xs px-3 py-[9px] bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-550 font-sans"
                      >
                        {["PhD", "Master", "Bachelor", "Diploma", "Others"].map((lvl, idx) => (
                          <option key={idx} value={lvl} className="bg-slate-950 text-white">
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Set Password */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                  Set Password:
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Key className="w-3.5 h-3.5" />
                  </span>
                  <input
                    id="modal-reg-password"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2 bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 font-mono"
                  />
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-2.5 pt-4 justify-end border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setRegistrationModalRole(null)}
                  className="px-4 py-2 border border-white/5 hover:bg-white/5 rounded-xl text-xs font-bold font-sans text-slate-300 cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-bold font-sans text-xs cursor-pointer transition-all ${
                    registrationModalRole === UserRole.STUDENT
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                  id="modal-submit-btn"
                >
                  Submit Registration Request
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div 
            className="bg-slate-900 border border-white/15 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 font-sans text-left text-slate-100 flex flex-col"
            id="forgot-password-modal"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-white/5 bg-slate-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-600/20 text-orange-400 flex items-center justify-center border border-orange-500/20">
                  <Key className="w-4 h-4 text-orange-350" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight text-white uppercase tracking-wider font-mono">
                    Reset Account Password
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">
                    Verify credentials to request an automated reset link
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsForgotPasswordOpen(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-mono w-6 h-6 flex items-center justify-center hover:bg-white/5 rounded-full"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-4">
              {!forgotSubmitted ? (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  {forgotError && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xxs leading-normal font-mono" id="forgot-error-notice">
                      ⚠️ {forgotError}
                    </div>
                  )}

                  {/* Registered Email */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                      Registered Email Address:
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                        <Mail className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="forgot-email-input"
                        type="email"
                        required
                        placeholder="e.g. name@student.example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 focus:bg-slate-950/40 transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Student/Staff ID / Card Num */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-bold block">
                      Student / Staff ID Number:
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-505">
                        <User className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="forgot-idstr-input"
                        type="text"
                        required
                        placeholder="e.g. 2026170063 or STAFF-LECTURER"
                        value={forgotIdStr}
                        onChange={(e) => setForgotIdStr(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2 bg-slate-955 bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-550 focus:bg-slate-950/40 transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Information block */}
                  <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-[10.5px] text-slate-400 leading-normal font-sans">
                    Upon submission, the authentication server verifies the student/staff records and generates a secure, time-sensitive link.
                  </div>

                  {/* Actions Footer */}
                  <div className="flex gap-2.5 pt-4 justify-end border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setIsForgotPasswordOpen(false)}
                      className="px-4 py-2 border border-white/5 hover:bg-white/5 rounded-xl text-xs font-bold font-sans text-slate-300 cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold font-sans text-xs cursor-pointer transition-all"
                      id="forgot-submit-btn"
                    >
                      Request Reset Link
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-4 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto scale-110">
                    <Mail className="w-8 h-8 text-emerald-400 animate-pulse" />
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-white font-sans">
                      Verification Dispatch Successful
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans px-2">
                      A secure password reset link has been dispatched to your registered academic address: <span className="text-indigo-300 font-mono text-[10.5px] block py-1 bg-white/5 rounded border border-white/5 mt-1">{forgotEmail}</span>
                    </p>
                    <p className="text-xxs text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 leading-relaxed text-left font-sans">
                      ⚠️ <b>Required Next Step:</b> You must now navigate to your email inbox, check the received link dispatched by the system, and click that link. Doing so will authenticate you and allow you to configure your new credentials securely.
                    </p>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 justify-center flex border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setIsForgotPasswordOpen(false)}
                      className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold font-sans cursor-pointer transition-all"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Bottom Disclaimer bar */}
      <footer className="relative z-10 bg-slate-950 border-t border-white/5 py-4 text-center text-[10px] font-mono text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>FocusGuard Portal Engine v4.8 • Malaysia MQA Digital Compliance</span>
          <span>Sustaining active online student classroom presence logs internally.</span>
        </div>
      </footer>

    </div>
  );
}
