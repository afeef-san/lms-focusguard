import React, { useState, useEffect } from "react";
import { UserRole, SystemUser, AcademicProgramme, Course } from "../types";
import {
  Shield,
  Users,
  Search,
  Plus,
  Trash2,
  CheckCircle,
  Briefcase,
  User,
  ExternalLink,
  Lock,
  Mail,
  UserCheck,
  RefreshCw,
  TrendingUp,
  Award,
  BookOpen,
  LayoutDashboard
} from "lucide-react";

interface AdminConsoleProps {
  currentUser: SystemUser;
  users: SystemUser[];
  onUpdateUserData: (id: string, updatedFields: Partial<SystemUser>) => void;
  onAddUser: (newUser: { name: string; email: string; idNumber: string; role: UserRole; approved?: boolean; password?: string; faculty?: string; programme?: string; semester?: string; level?: string }) => void;
  onDeleteUser: (id: string) => void;
  onLogout: () => void;
  faculties: string[];
  onSetFaculties: (faculties: string[]) => void;
  programmes: AcademicProgramme[];
  onSetProgrammes: (programmes: AcademicProgramme[]) => void;
  courses: Course[];
  onSetCourses: (courses: Course[]) => void;
}

export default function AdminConsole({
  currentUser,
  users,
  onUpdateUserData,
  onAddUser,
  onDeleteUser,
  onLogout,
  faculties,
  onSetFaculties,
  programmes,
  onSetProgrammes,
  courses,
  onSetCourses
}: AdminConsoleProps) {
  const [adminActiveTab, setAdminActiveTab] = useState<"dashboard" | "users" | "courses">("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole | "PENDING">("ALL");
  const [successMsg, setSuccessMsg] = useState("");
  const [newFacultyName, setNewFacultyName] = useState("");
  const [newProgrammeName, setNewProgrammeName] = useState("");
  const [newProgrammeCode, setNewProgrammeCode] = useState("");
  const [selectedFacultyForNewProgramme, setSelectedFacultyForNewProgramme] = useState("");

  // Create subject micro-form states
  const [newSubCode, setNewSubCode] = useState("");
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubLecturer, setNewSubLecturer] = useState("");
  const [newSubSemester, setNewSubSemester] = useState("Semester 5 (2026)");
  const [newSubSchedule, setNewSubSchedule] = useState("Mondays 2:00 PM - 4:00 PM");
  const [newSubFaculty, setNewSubFaculty] = useState("");

  // Create user micro-form states
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [newUName, setNewUName] = useState("");
  const [newUEmail, setNewUEmail] = useState("");
  const [newUIdNum, setNewUIdNum] = useState("");
  const [newURole, setNewURole] = useState<UserRole>(UserRole.STUDENT);
  const [newUFaculty, setNewUFaculty] = useState("");

  // Advanced multi-role edit modal states
  const [userToEdit, setUserToEdit] = useState<SystemUser | null>(null);
  const [editedRoles, setEditedRoles] = useState<UserRole[]>([]);
  const [editedApproved, setEditedApproved] = useState(false);
  const [editedFaculty, setEditedFaculty] = useState("");
  const [editedProgramme, setEditedProgramme] = useState("");
  const [editedSemester, setEditedSemester] = useState("");
  const [editedLevel, setEditedLevel] = useState("");

  // ==========================================
  // FACULTY-LEVEL ADMINISTRATIVE FILTERING & POLICIES
  // ==========================================
  const isRootAdmin = currentUser?.isRootAdmin === true;
  const adminFaculty = currentUser?.faculty || "";

  const getFacultyCode = (facStr?: string) => {
    if (!facStr) return "";
    return facStr.split("-")[0].trim().toUpperCase();
  };

  const adminFacultyCode = getFacultyCode(adminFaculty);

  // Helper to determine if an academic/institutional record relates to the admin's faculty prefix
  const matchesFaculty = (itemFaculty?: string) => {
    if (isRootAdmin) return true;
    if (!adminFacultyCode) return false;
    if (!itemFaculty) return false;
    return getFacultyCode(itemFaculty) === adminFacultyCode;
  };

  // Sync inputs dynamically when user session switches in current session
  useEffect(() => {
    setSelectedFacultyForNewProgramme(currentUser?.faculty || "");
    setNewUFaculty(currentUser?.faculty || "");
    setNewSubFaculty(currentUser?.faculty || "");
  }, [currentUser]);

  // Restrict system user database search & metrics scope strictly based on authorized faculty
  const visibleUsers = users.filter((u) => matchesFaculty(u.faculty));

  // Filter logic
  const filteredUsers = visibleUsers.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.idNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (roleFilter === "PENDING") {
      return !u.approved && matchSearch;
    }
    
    if (roleFilter === "ALL") {
      return matchSearch;
    }

    return u.approved && u.roles?.includes(roleFilter) && matchSearch;
  });

  // Calculate roles tally based on visible scoped users
  const studentCount = visibleUsers.filter((u) => u.approved && u.roles?.includes(UserRole.STUDENT)).length;
  const instructorCount = visibleUsers.filter((u) => u.approved && u.roles?.includes(UserRole.INSTRUCTOR)).length;
  const adminCount = visibleUsers.filter((u) => u.approved && u.roles?.includes(UserRole.ADMIN)).length;
  const pendingCount = visibleUsers.filter((u) => !u.approved).length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUName.trim() || !newUEmail.trim() || !newUIdNum.trim()) return;

    const submittedFaculty = (newURole === UserRole.STUDENT || newURole === UserRole.INSTRUCTOR) ? newUFaculty.trim() : undefined;

    // Direct enlistments from the Admin are APPROVED by default
    onAddUser({
      name: newUName.trim(),
      email: newUEmail.trim(),
      idNumber: newUIdNum.trim(),
      role: newURole,
      approved: true,
      faculty: submittedFaculty,
    });

    setSuccessMsg(`Successfully pre-approved and enlisted "${newUName}" into active directory.`);
    setIsAddFormOpen(false);
    
    setNewUName("");
    setNewUEmail("");
    setNewUIdNum("");
    setNewURole(UserRole.STUDENT);
    setNewUFaculty("");

    setTimeout(() => {
      setSuccessMsg("");
    }, 3000);
  };

  const handleOpenEditModal = (user: SystemUser) => {
    setUserToEdit(user);
    setEditedRoles(user.roles || [user.role]);
    setEditedApproved(user.approved);
    setEditedFaculty(user.faculty || "");
    setEditedProgramme(user.programme || "");
    setEditedSemester(user.semester || "");
    setEditedLevel(user.level || "");
  };

  const quickApproveUser = (user: SystemUser) => {
    onUpdateUserData(user.id, { 
      approved: true,
      roles: user.roles && user.roles.length > 0 ? user.roles : [user.role]
    });
    setSuccessMsg(`Approved "${user.name}"'s access request. Allocating standard roles.`);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="space-y-6 text-left" id="admin-main-viewport">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-950 p-6 rounded-2xl border border-purple-800 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-1/3 h-full pointer-events-none opacity-20">
          <div className="bg-purple-400 w-full aspect-square rounded-full blur-[80px]" />
        </div>

        <div className="space-y-1 z-10 relative">
          <div className="flex items-center gap-2">
            {isRootAdmin ? (
              <span className="bg-purple-550/30 text-purple-300 font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full border border-purple-500/20 uppercase tracking-widest">
                ⚙️ Root Level Administrator
              </span>
            ) : (
              <span className="bg-amber-500/30 text-amber-200 font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-widest flex items-center gap-1 font-bold">
                🛡️ Faculty-Level Administrator ({getFacultyCode(currentUser?.faculty)})
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight font-sans">
            {isRootAdmin 
              ? "University Root Registrar operations" 
              : `${getFacultyCode(currentUser?.faculty)} Registrar Control console`
            }
          </h2>
          <p className="text-xs text-purple-200 font-sans max-w-xl">
            {isRootAdmin
              ? "Full permissions authorized. Authorize new collegiate credentials, reallocate Student and Instructor boundaries dynamically, and audit systemic system compliance under MQA hybrid standards."
              : `Limited Faculty View. Managing academic details, faculty members, and student catalogs restricted strictly within ${currentUser?.faculty || "your designated department"}.`
            }
          </p>
        </div>

        <div className="flex items-center gap-2 z-10">
          <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-right leading-none font-sans hidden sm:block">
            <span className="text-[10px] text-purple-300 font-mono uppercase block font-bold">Logged In As:</span>
            <span className="text-xs font-bold text-white block mt-1">{currentUser.name}</span>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-sans font-bold cursor-pointer transition-all shadow border border-purple-500"
          >
            Switch/Logout
          </button>
        </div>
      </div>

      {/* Admin Tab Navigation Options */}
      <div className="flex border-b border-slate-200" id="admin-tabs-nav">
        {[
          { id: "dashboard", label: "Main Dashboard", icon: LayoutDashboard },
          { id: "users", label: "User Database", icon: Users },
          { id: "courses", label: "Course & Faculty", icon: BookOpen }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = adminActiveTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`tab-btn-${tab.id}`}
              onClick={() => setAdminActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 font-sans transition-all flex items-center gap-2 cursor-pointer ${
                active
                  ? "border-purple-600 text-purple-900 bg-purple-50/10 font-bold"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? "text-purple-650" : "text-slate-400"}`} />
              <span>{tab.label}</span>
              {tab.id === "dashboard" && pendingCount > 0 && (
                <span className="bg-amber-500 text-white font-mono text-[9px] font-bold px-1.5 py-0.2 rounded-full animate-bounce">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Success Notices block */}
      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-xl font-mono text-xs text-left" id="admin-status-overlay">
          ✅ {successMsg}
        </div>
      )}

      {/* TAB CONTENT: MAIN DASHBOARD */}
      {adminActiveTab === "dashboard" && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-dashboard">
          {/* System Quick Statistics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" id="admin-analytics-row">
            
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="leading-none text-left font-sans">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Total Directory</span>
                <span className="text-lg font-black text-slate-900 block mt-1">{users.length} Users</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="leading-none text-left font-sans">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Enrolled Students</span>
                <span className="text-lg font-black text-slate-900 block mt-1">{studentCount} Students</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div className="leading-none text-left font-sans">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Authorized Faculty</span>
                <span className="text-lg font-black text-slate-900 block mt-1">{instructorCount} Lecturers</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="leading-none text-left font-sans">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Administrators</span>
                <span className="text-lg font-black text-slate-900 block mt-1">{adminCount} Admins</span>
              </div>
            </div>

            <div className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
              pendingCount > 0 
                ? "bg-amber-50 border-amber-300 text-amber-905 shadow-inner" 
                : "bg-white border-slate-200"
            }`}>
              <div className={`p-2.5 rounded-lg shrink-0 ${
                pendingCount > 0 ? "bg-amber-500 text-white animate-pulse" : "bg-slate-50 text-slate-500"
              }`}>
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="leading-none text-left font-sans">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pending Approval</span>
                <span className={`text-lg font-black block mt-1 ${pendingCount > 0 ? "text-amber-750" : "text-slate-905"}`}>
                  {pendingCount} Request{pendingCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

          </div>

          {/* Pending Registration Callout Banner */}
          {pendingCount > 0 && (
            <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-250 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-left animate-pulse">
              <div className="font-sans">
                <h4 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                  ⚠️ Urgent: Awaiting Registrar Verification
                </h4>
                <p className="text-[11px] text-amber-700 mt-1 leading-tight">
                  You have {pendingCount} new registration request{pendingCount !== 1 ? "s" : ""} waiting for identity validation and role assignment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAdminActiveTab("users");
                  setRoleFilter("PENDING");
                }}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xxs font-mono font-bold cursor-pointer transition-all"
              >
                Review Pending Queue Now
              </button>
            </div>
          )}

          {/* Moved from bottom: Audit compliance widgets panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mr-1" id="admin-compliance-cards-dashboard">
            
            {/* Compliance checklist */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-left space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-purple-600" /> Active Security Compliance Matrix
              </h3>
              
              <div className="space-y-2.5 text-xs text-slate-650">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-805 leading-none font-sans">Role Based Access Control strictly enforced</p>
                    <p className="text-[10px] text-slate-400 mt-1">Changing any user's role reallocates classroom and messaging workspace boundaries instantly.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-805 leading-none font-sans">MQA Class Attendance minimum bounds tracker</p>
                    <p className="text-[10px] text-slate-400 mt-1">Automatic alert issued to students failing to sustain greater than 80% focus maps.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-805 leading-none font-sans">Device telemetry mapping & PDPA privacy keys</p>
                    <p className="text-[10px] text-slate-400 mt-1">Simulated camera feeds run on localhost. Image storage vectors are completely empty.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Role Simulation Help */}
            <div className="bg-purple-900 text-white p-5 rounded-xl border border-purple-800 space-y-3 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute bottom-[-10px] right-[-10px] text-purple-800/40">
                <Award className="w-24 h-24 stroke-1" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-purple-305" /> Multi-Role Simulator Tip
                </h3>
                
                <p className="text-xxs text-purple-200 leading-relaxed font-sans mt-1">
                  To test your newly reassigned roles:
                </p>
              </div>
              
              <div className="space-y-1.5 text-xxs font-mono text-purple-300 z-10">
                <div className="bg-purple-950/40 p-2 rounded border border-purple-800/40">
                  👉 Click <b className="text-white">"Switch/Logout"</b> at the top right header block.
                </div>
                <div className="bg-purple-950/40 p-2 rounded border border-purple-800/40">
                  👉 Click any quick-pass demo option or register/sign in with your custom role updated!
                </div>
                <div className="bg-purple-950/40 p-2 rounded border border-purple-800/40">
                  👉 Each space (Student, Instructor, Admin) renders custom contextual actions.
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB CONTENT: USER DATABASE */}
      {adminActiveTab === "users" && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-users">
          {/* User Directory Management Block */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden" id="admin-user-directory">
        
        {/* Directory Controls Bar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          
          {/* Left search tools */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center flex-grow">
            
            {/* Context Search */}
            <div className="relative flex-grow max-w-sm">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                id="search-user-fskm"
                type="text"
                placeholder="Search by name, email, or card ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-purple-600"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex rounded-lg border border-slate-250 bg-white p-0.5 text-xs gap-0.5">
              <button
                onClick={() => setRoleFilter("ALL")}
                className={`px-2.5 py-1 rounded transition-colors block cursor-pointer ${
                  roleFilter === "ALL" ? "bg-purple-900 text-white font-bold" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setRoleFilter(UserRole.STUDENT)}
                className={`px-2.5 py-1 rounded transition-colors block cursor-pointer ${
                  roleFilter === UserRole.STUDENT ? "bg-purple-950 text-white font-bold" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Students
              </button>
              <button
                onClick={() => setRoleFilter(UserRole.INSTRUCTOR)}
                className={`px-2.5 py-1 rounded transition-colors block cursor-pointer ${
                  roleFilter === UserRole.INSTRUCTOR ? "bg-purple-950 text-white font-bold" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Instructors
              </button>
              <button
                onClick={() => setRoleFilter(UserRole.ADMIN)}
                className={`px-2.5 py-1 rounded transition-colors block cursor-pointer ${
                  roleFilter === UserRole.ADMIN ? "bg-purple-950 text-white font-bold" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Admins
              </button>
              
              <button
                onClick={() => setRoleFilter("PENDING")}
                className={`px-2.5 py-1 rounded transition-all block cursor-pointer flex items-center gap-1.5 ${
                  roleFilter === "PENDING" 
                    ? "bg-amber-600 text-white font-bold" 
                    : "text-amber-700 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 font-bold"
                }`}
              >
                Pending Requests
                {pendingCount > 0 && (
                  <span className="bg-red-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>
            </div>

          </div>

          {/* Right Action buttons */}
          <div>
            <button
              onClick={() => setIsAddFormOpen(!isAddFormOpen)}
              className="px-3.5 py-1.5 bg-purple-900 hover:bg-purple-950 text-white rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Enlist Faculty or Student
            </button>
          </div>

        </div>

        {/* Dynamic add form slide-out overlay */}
        {isAddFormOpen && (
          <div className="p-4 bg-purple-50/40 border-b border-purple-100 text-xs text-left" id="admin-add-user-form">
            <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-1.5 font-sans">
              <Plus className="w-4 h-4" /> Enlist New Institutional User
            </h4>
            
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Lee Chong Seng"
                    value={newUName}
                    onChange={(e) => setNewUName(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">Academic Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. leecschong@uitm.edu.my"
                    value={newUEmail}
                    onChange={(e) => setNewUEmail(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">ID / Card Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2026114552"
                    value={newUIdNum}
                    onChange={(e) => setNewUIdNum(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">Designated Role</label>
                  <select
                    value={newURole}
                    onChange={(e) => setNewURole(e.target.value as UserRole)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none font-mono font-bold text-indigo-900 cursor-pointer"
                  >
                    <option value={UserRole.STUDENT}>STUDENT</option>
                    <option value={UserRole.INSTRUCTOR}>INSTRUCTOR</option>
                    {isRootAdmin && <option value={UserRole.ADMIN}>ADMIN</option>}
                  </select>
                </div>
              </div>

              {(newURole === UserRole.STUDENT || newURole === UserRole.INSTRUCTOR) && (
                <div className="space-y-1 max-w-xl">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">
                    Faculty Designation {!isRootAdmin ? "(Locked to your assigned region)" : "(Key in manually or select suggestion)"}:
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={!isRootAdmin}
                    list={isRootAdmin ? "fskm-faculties-suggestions" : undefined}
                    placeholder="e.g. FSKM - Fakulti Sains Komputer & Matematik"
                    value={newUFaculty}
                    onChange={(e) => setNewUFaculty(e.target.value)}
                    className={`w-full p-2 border rounded-lg text-xs focus:outline-none font-mono font-bold ${
                      !isRootAdmin 
                        ? "bg-slate-100 text-purple-800 border-purple-200/40 cursor-not-allowed" 
                        : "bg-white border-slate-200"
                    }`}
                  />
                  {isRootAdmin && (
                    <datalist id="fskm-faculties-suggestions">
                      {faculties.map((fac, idx) => (
                        <option key={idx} value={fac} />
                      ))}
                    </datalist>
                  )}
                </div>
              )}

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 text-xs font-mono block cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-900 hover:bg-purple-950 text-white rounded-lg font-bold text-xs font-mono cursor-pointer transition-colors shadow-sm"
                >
                  Confirm Build
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Main Users Table dynamic list */}
        <div className="overflow-x-auto">
          {filteredUsers.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-sans">
              <Users className="w-8 h-8 mx-auto text-slate-350 mb-2" />
              <p className="text-xs font-bold text-slate-700">No matching credential matrices located</p>
              <p className="text-[10px] text-slate-400 mt-1">Review filter or add dynamic students using the + button above.</p>
            </div>
          ) : (
            <table className="w-full text-left font-sans text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 text-slate-500 border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider">
                  <th className="p-3 pl-4">Institutional User Identity</th>
                  <th className="p-3">Card / ID Code</th>
                  <th className="p-3">Authorized Role(s)</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Manage Access</th>
                  <th className="p-3 text-right pr-4">Revoke</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((userRef) => {
                  const isCurrentSelf = userRef.id === currentUser.id;
                  const isApproved = userRef.approved;
                  const displayRoles = userRef.roles || [userRef.role];
                  const isRowAdmin = userRef.role === UserRole.ADMIN || displayRoles.includes(UserRole.ADMIN);
                  const cannotModify = !isRootAdmin && isRowAdmin;
                  return (
                    <tr
                      key={userRef.id}
                      className={`hover:bg-slate-50/55 transition-colors ${
                        isCurrentSelf ? "bg-purple-50/20" : ""
                      } ${!isApproved ? "bg-amber-50/20" : ""}`}
                    >
                      {/* Avatar & email */}
                      <td className="p-3 pl-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-xs shrink-0 ${
                            !isApproved
                              ? "bg-amber-500"
                              : userRef.role === UserRole.ADMIN
                              ? "bg-purple-600 shadow-sm"
                              : userRef.role === UserRole.INSTRUCTOR
                              ? "bg-emerald-600 shadow-sm"
                              : "bg-indigo-600"
                          }`}>
                            {userRef.avatarLetter}
                          </div>
                          <div className="leading-tight">
                            <span className="font-bold text-slate-900 block flex items-center gap-1.5 flex-wrap">
                              {userRef.name}
                              {isCurrentSelf && (
                                <span className="bg-purple-150 text-purple-755 text-[8px] font-mono px-1.5 py-0.2 rounded font-bold uppercase shrink-0">
                                  You
                                </span>
                              )}
                              {!isApproved && (
                                <span className="bg-amber-105 text-amber-850 text-[8px] font-mono font-bold px-1.5 py-0.2 rounded uppercase shrink-0">
                                  Pending Review
                                </span>
                              )}
                            </span>
                            <span className="text-xxs text-slate-500 font-mono block mt-0.5">{userRef.email}</span>
                            {userRef.faculty && (
                              <span className="text-[10px] text-purple-755 font-sans font-bold bg-purple-50 px-1.5 py-0.5 rounded block w-fit mt-1 border border-purple-100">
                                Faculty: {userRef.faculty}
                              </span>
                            )}
                            {userRef.programme && (
                              <span className="text-[10px] text-indigo-755 font-sans font-bold bg-indigo-50 px-1.5 py-0.5 rounded block w-fit mt-1 border border-indigo-150">
                                Programme: {userRef.programme}
                              </span>
                            )}
                            {(userRef.semester || userRef.level) && (
                              <span className="text-[10px] text-slate-700 font-sans font-medium bg-slate-50 px-1.5 py-0.5 rounded block w-fit mt-1 border border-slate-200">
                                {userRef.level && `Level: ${userRef.level}`} {userRef.semester && `| ${userRef.semester}`}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Card ID */}
                      <td className="p-3 font-mono font-bold text-slate-600">
                        {userRef.idNumber}
                      </td>

                      {/* Designation and Authorized multiple roles */}
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5">
                          {isApproved ? (
                            displayRoles.map((r, idx) => (
                              <span key={idx} className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                r === UserRole.ADMIN
                                  ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                                  : r === UserRole.INSTRUCTOR
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-250"
                                  : "bg-indigo-50 text-indigo-700 border border-indigo-200/50"
                              }`}>
                                {r === UserRole.ADMIN && <Shield className="w-2.5 h-2.5" />}
                                {r === UserRole.INSTRUCTOR && <Briefcase className="w-2.5 h-2.5" />}
                                {r === UserRole.STUDENT && <User className="w-2.5 h-2.5" />}
                                {r}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-400 italic block">
                              Requested Role: <b className="text-amber-800 uppercase not-italic font-mono">{userRef.requestedRole || userRef.role}</b>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Approval Status */}
                      <td className="p-3">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[9px]">
                            <CheckCircle className="w-2.5 h-2.5" /> Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-250 font-bold text-[9px]">
                            Awaiting Action
                          </span>
                        )}
                      </td>

                      {/* Action buttons (Manage Access / Approve & Multi-Role Assign) */}
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1.5">
                          {cannotModify ? (
                            <span className="text-[10px] text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded flex items-center gap-1 font-mono font-bold">
                              🔒 Root Allowed
                            </span>
                          ) : !isApproved ? (
                            <>
                              <button
                                onClick={() => quickApproveUser(userRef)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xxs font-bold cursor-pointer transition-all uppercase animate-pulse"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleOpenEditModal(userRef)}
                                className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-lg text-xxs font-bold cursor-pointer transition-all uppercase"
                              >
                                Assign Roles
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleOpenEditModal(userRef)}
                              className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xxs font-bold cursor-pointer transition-all uppercase"
                            >
                              Configure Roles
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Delete */}
                      <td className="p-3 text-right pr-4">
                        {cannotModify ? (
                          <span className="text-[10.5px] font-mono text-slate-300 font-bold block select-none" title="Admin actions restricted to Root Admin">🚫 Locked</span>
                        ) : (
                          <button
                            disabled={isCurrentSelf}
                            onClick={() => {
                              if (confirm(`Do you really want to revoke credentials of "${userRef.name}" from databases permanently?`)) {
                                onDeleteUser(userRef.id);
                                setSuccessMsg(`Deallocated profile "${userRef.name}" successfully.`);
                                setTimeout(() => setSuccessMsg(""), 3000);
                              }
                            }}
                            className={`p-1.5 rounded transition-colors ${
                              isCurrentSelf
                                ? "text-slate-200 cursor-not-allowed"
                                : "text-slate-400 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                            }`}
                            title={isCurrentSelf ? "Can't revoke your own root session" : "Revoke credentials"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>
        </div>
      )}

      {/* TAB CONTENT: COURSE & FACULTY */}
      {adminActiveTab === "courses" && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-courses">
          {/* Unified Database Configuration Block (Faculties & Programmes Configuration Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="faculty-programme-mgmt-grid">
        
        {/* Faculty Database Management Card */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden p-5 space-y-4 shadow-xxs text-left" id="faculty-mgmt-card">
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-905 uppercase tracking-widest flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-purple-650" /> Authorized Faculty Database Configuration
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 font-sans leading-normal">
              Listed faculties are dynamically made available during new student and instructor registration. Only administrators can append or remove entities from this official ledger.
            </p>
          </div>

          {isRootAdmin ? (
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newFacultyName.trim()) return;
              if (faculties.includes(newFacultyName.trim())) {
                alert("This faculty is already listed.");
                return;
              }
              onSetFaculties([...faculties, newFacultyName.trim()]);
              setNewFacultyName("");
            }} className="flex items-center gap-2 max-w-md">
              <input
                id="add-faculty-input"
                type="text"
                required
                placeholder="e.g. FSKM - Fakulti Sains Komputer"
                value={newFacultyName}
                onChange={(e) => setNewFacultyName(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-purple-600"
              />
              <button
                id="add-faculty-submit"
                type="submit"
                className="px-3.5 py-2 bg-purple-900 hover:bg-purple-950 text-white rounded-lg text-xs font-mono font-medium flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Faculty
              </button>
            </form>
          ) : (
            <div className="p-2.5 bg-purple-50/40 border border-purple-100 rounded-lg text-[10px] font-mono text-purple-800 leading-normal flex items-start gap-1.5">
              <span>🔒</span>
              <div>
                <b>Faculty Roster Modifiers Blocked:</b> Registered under <span className="font-bold text-slate-800">{currentUser?.faculty || "General"}</span>. New faculty ledger configuration is strictly reserved for root-level systems administration.
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 pt-2 max-h-[180px] overflow-y-auto" id="faculty-ledger-list">
            {faculties.filter((f) => matchesFaculty(f)).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No faculties matched or selected.</p>
            ) : (
              faculties.filter((f) => matchesFaculty(f)).map((fac, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 bg-slate-50/65 border border-slate-200 rounded-lg">
                  <span className="text-xs font-mono text-slate-700 font-medium truncate pr-2">{fac}</span>
                  {isRootAdmin && (
                    <button
                      id={`remove-faculty-btn-${idx}`}
                      type="button"
                      onClick={() => {
                        onSetFaculties(faculties.filter(f => f !== fac));
                      }}
                      className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Remove Faculty"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Programme Database Management Card */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden p-5 space-y-4 shadow-xxs text-left" id="programme-mgmt-card">
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-905 uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-600" /> Authorized Programme Academic Database Configuration
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 font-sans leading-normal">
              Listed programmes are dynamically made available during new student registration. Choose a faculty category to group and structure the curriculum catalog.
            </p>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            const progCode = newProgrammeCode.trim();
            const progName = newProgrammeName.trim();
            const categoryFac = selectedFacultyForNewProgramme || "";
            if (!progCode || !progName || !categoryFac) {
              alert("Please fill in all details (Code, Programme Name, Faculty) before saving.");
              return;
            }
            if (programmes.some(p => p.code?.toLowerCase() === progCode.toLowerCase())) {
              alert("This programme code is already registered.");
              return;
            }
            onSetProgrammes([...programmes, { code: progCode, name: progName, faculty: categoryFac }]);
            setNewProgrammeCode("");
            setNewProgrammeName("");
          }} className="space-y-4 font-sans">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Programme Code Box */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider block">
                  Code
                </label>
                <input
                  id="add-programme-code-input"
                  type="text"
                  required
                  placeholder="Code e.g CS707"
                  value={newProgrammeCode}
                  onChange={(e) => setNewProgrammeCode(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 font-mono"
                />
              </div>

              {/* Programme Name Box */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider block">
                  Programme
                </label>
                <input
                  id="add-programme-name-input"
                  type="text"
                  required
                  placeholder="e.g. Master of Science in Computer Science"
                  value={newProgrammeName}
                  onChange={(e) => setNewProgrammeName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 font-sans"
                />
              </div>

              {/* Faculty Category Selection */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider block">
                  Faculty Group
                </label>
                <select
                  id="add-programme-faculty-select"
                  required
                  disabled={!isRootAdmin}
                  value={selectedFacultyForNewProgramme}
                  onChange={(e) => setSelectedFacultyForNewProgramme(e.target.value)}
                  className={`w-full text-xs px-3 py-2 border rounded-lg text-slate-850 focus:outline-none focus:border-indigo-600 font-sans ${
                    !isRootAdmin 
                      ? "bg-slate-100 text-purple-800 border-purple-200/50 cursor-not-allowed font-bold" 
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <option value="" disabled>-- Select Faculty --</option>
                  {faculties.map((fac, idx) => (
                    <option key={idx} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                id="add-programme-submit"
                type="submit"
                disabled={!newProgrammeCode.trim() || !newProgrammeName.trim() || !selectedFacultyForNewProgramme}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                  (!newProgrammeCode.trim() || !newProgrammeName.trim() || !selectedFacultyForNewProgramme)
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed opacity-75"
                    : "bg-indigo-900 hover:bg-indigo-950 text-white cursor-pointer shadow-xs"
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Save Roster
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-2 pt-2 max-h-[180px] overflow-y-auto font-sans" id="programme-ledger-list">
            {programmes.filter((prg) => matchesFaculty(prg.faculty)).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No academic programmes registered under this view.</p>
            ) : (
              programmes.filter((prg) => matchesFaculty(prg.faculty)).map((prg, idx) => (
                <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-50/65 border border-slate-200 rounded-lg font-sans">
                  <div className="flex flex-col gap-0.5 min-w-0 pr-2">
                    <span className="text-xs font-mono text-slate-700 font-bold truncate">
                      {prg.code ? `[${prg.code}] ${prg.name}` : prg.name}
                    </span>
                    <span className="text-[9.5px] text-indigo-700 bg-indigo-50/70 px-1.5 py-0.5 rounded-sm w-fit font-sans font-semibold border border-indigo-100 italic truncate mt-0.5">
                      Faculty: {prg.faculty}
                    </span>
                  </div>
                  <button
                    id={`remove-programme-btn-${idx}`}
                    type="button"
                    onClick={() => {
                      onSetProgrammes(programmes.filter(p => p.name !== prg.name));
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer shrink-0"
                    title="Remove Programme"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Departmental Subject Listings Database Configuration Block */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden p-5 space-y-5 shadow-xxs text-left" id="subject-mgmt-panel">
        <div>
          <h3 className="text-xs font-mono font-bold text-slate-905 uppercase tracking-widest flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-purple-650" /> Authorized Departmental Subject Listings Database
          </h3>
          <p className="text-[11px] text-slate-400 mt-1 font-sans leading-normal">
            Undergraduate and Postgraduate curricula directory. Register official UiTM credit offerings, designate academic timetables, and assign registered local instructors to lead syllabus chapters and monitor attention loops.
          </p>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          const codeStr = newSubCode.trim().toUpperCase();
          const titleStr = newSubTitle.trim();
          const instructors = visibleUsers.filter((u) => u.approved && (u.role === UserRole.INSTRUCTOR || u.roles?.includes(UserRole.INSTRUCTOR)));
          const defaultLec = instructors[0] ? instructors[0].name : "";
          const lecturerStr = newSubLecturer || defaultLec;
          
          if (!codeStr || !titleStr || !lecturerStr) {
            alert("Subject creation error: Code, Title, and Assigned Lecturer are mandatory fields. Please ensure an active approved instructor exists in the roster database.");
            return;
          }

          if (courses.some(c => c.code.toUpperCase() === codeStr)) {
            alert(`Subject Listing Violation: Course ${codeStr} is already officially registered.`);
            return;
          }

          // Construct course payload matching Course schema boundaries
          const newCourse: Course = {
            id: codeStr.toLowerCase(),
            code: codeStr,
            title: titleStr,
            lecturer: lecturerStr,
            semester: newSubSemester,
            progress: 0,
            schedule: newSubSchedule,
            enrollmentCount: 0,
            syllabus: [
              { week: 1, topic: "Syllabus induction and FocusGuard device calibration setup.", duration: "2 Hours" },
              { week: 2, topic: "Data frameworks and core analytical architectures overview.", duration: "2 Hours" },
              { week: 3, topic: "Exploratory statistics and student telemetry analysis.", duration: "2 Hours" }
            ],
            enrolledStudentIds: [],
            activities: [],
            faculty: isRootAdmin ? (newSubFaculty || undefined) : (currentUser?.faculty || undefined)
          };

          onSetCourses([...courses, newCourse]);
          setNewSubCode("");
          setNewSubTitle("");
          setNewSubLecturer("");
          setSuccessMsg(`Subject [${codeStr}] successfully created and assigned to "${lecturerStr}"!`);
          setTimeout(() => setSuccessMsg(""), 4000);
        }} className="space-y-4 font-sans">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Subject Code */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold">
                Subject Code
              </label>
              <input
                id="add-sub-code-input"
                type="text"
                required
                placeholder="e.g. CSC415 or ITT611"
                value={newSubCode}
                onChange={(e) => setNewSubCode(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-mono"
              />
            </div>

            {/* Subject Title */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold font-mono">
                Official Subject Title
              </label>
              <input
                id="add-sub-title-input"
                type="text"
                required
                placeholder="e.g. Mobile Computing & Systems Design"
                value={newSubTitle}
                onChange={(e) => setNewSubTitle(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-sans"
              />
            </div>

            {/* Selector: Assign Registered Lecturer */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold font-mono">
                Assigned Instructor (Lecturer)
              </label>
              {visibleUsers.filter((u) => u.approved && (u.role === UserRole.INSTRUCTOR || u.roles?.includes(UserRole.INSTRUCTOR))).length === 0 ? (
                <div className="text-[10.5px] border border-amber-250 bg-amber-50 text-amber-800 rounded-lg p-2 leading-normal">
                  ⚠️ No approved instructors exist! Add/approve an INSTRUCTOR above first.
                </div>
              ) : (
                <select
                  id="add-sub-lecturer-select"
                  required
                  value={newSubLecturer}
                  onChange={(e) => setNewSubLecturer(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-sans cursor-pointer font-semibold"
                >
                  <option value="">-- Choose registered lecturer --</option>
                  {visibleUsers
                    .filter((u) => u.approved && (u.role === UserRole.INSTRUCTOR || u.roles?.includes(UserRole.INSTRUCTOR)))
                    .map((inst, idx) => (
                      <option key={idx} value={inst.name}>
                        {inst.name} ({inst.idNumber})
                      </option>
                    ))}
                </select>
              )}
            </div>

            {/* Class Timetable Schedule */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold font-mono">
                Academic Timetable Schedule
              </label>
              <input
                id="add-sub-schedule-input"
                type="text"
                required
                placeholder="e.g. Mondays 2:00 PM - 4:00 PM"
                value={newSubSchedule}
                onChange={(e) => setNewSubSchedule(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-sans"
              />
            </div>

            {/* Standard Semester Terms */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold font-mono">
                Academic Semester Term
              </label>
              <select
                id="add-sub-semester-select"
                required
                value={newSubSemester}
                onChange={(e) => setNewSubSemester(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-sans"
              >
                {["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5 (2026)", "Semester 6 (2026)", "Semester 7", "Semester 8", "Others"].map((sem, idx) => (
                  <option key={idx} value={sem}>{sem}</option>
                ))}
              </select>
            </div>

            {/* Curriculum Faculty (For filtering & visual decoration) */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-550 tracking-wider block font-bold font-mono">
                Associated Academic Faculty
              </label>
              <select
                id="add-sub-faculty-select"
                disabled={!isRootAdmin}
                value={newSubFaculty}
                onChange={(e) => setNewSubFaculty(e.target.value)}
                className={`w-full text-xs px-3 py-2 border rounded-lg text-slate-800 focus:outline-none focus:border-purple-600 font-sans ${
                  !isRootAdmin 
                    ? "bg-slate-100 text-purple-800 border-purple-200/40 cursor-not-allowed font-bold" 
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <option value="">-- All Departments / General --</option>
                {faculties.map((fac, idx) => (
                  <option key={idx} value={fac}>{fac}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="flex justify-end pt-1">
            <button
              id="add-sub-submit-btn"
              type="submit"
              className="px-5 py-2.5 bg-purple-900 hover:bg-purple-950 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Departmental Subject Offering
            </button>
          </div>

        </form>

        {/* Existing offerings listing directory */}
        <div className="pt-2">
          <label className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider block mb-2.5 font-mono">
            Registered Subject Ledger ({courses.filter((c) => matchesFaculty(c.faculty)).length} Active Classes)
          </label>

          <div className="border border-slate-150 rounded-xl overflow-hidden bg-slate-50/60 max-h-[350px] overflow-y-auto font-sans" id="subjects-offering-ledger">
            {courses.filter((c) => matchesFaculty(c.faculty)).length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-8">No departmental subjects registered in active catalog.</p>
            ) : (
              <div className="divide-y divide-slate-150">
                {courses.filter((c) => matchesFaculty(c.faculty)).map((course) => (
                  <div key={course.id} className="p-3.5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:bg-slate-50 transition-colors">
                    <div className="space-y-1 select-text">
                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-mono font-bold text-white bg-slate-900 px-2 py-0.5 rounded">
                          {course.code}
                        </span>
                        <span className="text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.2 rounded font-sans font-semibold">
                          {course.semester}
                        </span>
                        <span className="text-[9.5px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded font-mono">
                          👥 {course.enrolledStudentIds?.length || 0} Registered Peers
                        </span>
                        {course.faculty && (
                          <span className="text-[9.5px] text-purple-750 bg-purple-50 border border-purple-100 px-1.5 py-0.2 rounded font-bold uppercase">
                            {getFacultyCode(course.faculty)}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold font-sans text-slate-850">
                        {course.title}
                      </h4>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500 font-sans">
                        <span>🗓️ Timetable: <b className="text-slate-705 font-mono">{course.schedule}</b></span>
                        <span>🎓 Assigned Lecturer: <b className="text-purple-900">{course.lecturer}</b></span>
                      </div>
                    </div>

                    <button
                      id={`remove-course-btn-${course.id}`}
                      type="button"
                      onClick={() => {
                        if (confirm(`Are you sure you want to completely retract and delete the subject mapping for [${course.code}]? Doing so suspends registrations and live lecture feeds.`)) {
                          onSetCourses(courses.filter(c => c.id !== course.id));
                          setSuccessMsg(`Subject Offering [${course.code}] has been retracted successfully.`);
                          setTimeout(() => setSuccessMsg(""), 4000);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all self-end sm:self-center cursor-pointer border border-slate-200 hover:border-red-200"
                      title="Retract Subject Offering"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
        </div>
      )}

      {/* MODAL OVERLAY FOR MULTI-ROLE ASSIGNMENT & APPROVAL */}
      {userToEdit && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-left">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-sm tracking-tight font-sans">Manage Institutional Access</h3>
              </div>
              <button 
                onClick={() => setUserToEdit(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white font-black flex items-center justify-center text-sm">
                    {userToEdit.avatarLetter}
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-slate-850 text-sm block">{userToEdit.name}</span>
                    <span className="text-xxs text-slate-500 font-mono block">{userToEdit.email}</span>
                    <span className="text-xxs text-slate-400 font-mono mt-1 block">ID: {userToEdit.idNumber}</span>
                  </div>
                </div>
              </div>

              {/* Status Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block font-mono">Registration Status</label>
                <div className="flex items-center justify-between p-3 border border-slate-200 rounded-xl bg-white shadow-xxs">
                  <div>
                    <span className="font-bold text-xs text-slate-850 block">Approved & Authorized</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Allow this user to sign in to FSKM Hub</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={editedApproved}
                      onChange={(e) => setEditedApproved(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </div>

              {/* Roles / Membership Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block font-mono">Assigned Authorized Roles</label>
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {[
                    { role: UserRole.STUDENT, title: "STUDENT Access", desc: "Allows entrance to lecture channels, wellness dashboards, and personal focus tracker." },
                    { role: UserRole.INSTRUCTOR, title: "INSTRUCTOR Console", desc: "Grants lectures administration, focus statistics summaries, and class chat." },
                    { role: UserRole.ADMIN, title: "ADMINISTRATIVE Panel", desc: "Highest root level credentials: access registrar lists, approvals, and metrics." }
                  ].map((roleObj) => {
                    const checked = editedRoles.includes(roleObj.role);
                    const isRequested = userToEdit.requestedRole === roleObj.role;

                    return (
                      <button
                        type="button"
                        key={roleObj.role}
                        onClick={() => {
                          if (checked) {
                            if (editedRoles.length > 1) {
                              setEditedRoles(editedRoles.filter(r => r !== roleObj.role));
                            }
                          } else {
                            setEditedRoles([...editedRoles, roleObj.role]);
                          }
                        }}
                        className={`w-full p-2.5 border rounded-xl text-left transition-all hover:bg-slate-50/55 flex items-start gap-2.5 cursor-pointer ${
                          checked ? "border-purple-600 bg-purple-50/5" : "border-slate-200"
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          checked={checked} 
                          onChange={() => {}} // Controlled by button onClick
                          className="mt-1 rounded text-purple-600 border-slate-300 focus:ring-purple-550 shrink-0"
                        />
                        <div className="leading-tight">
                          <span className="font-bold text-xs text-slate-805 block flex items-center gap-1.5 font-sans">
                            {roleObj.title}
                            {isRequested && (
                              <span className="bg-amber-100 text-amber-800 text-[8px] font-mono font-bold px-1.5 py-0.2 rounded uppercase shrink-0">
                                Requested
                              </span>
                            )}
                          </span>
                          <span className="text-[9.5px] text-slate-400 mt-1 block leading-normal">{roleObj.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Academic Registration Details Section */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block font-mono">
                  Academic Registration Details
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {/* Faculty Selection */}
                  <div className="space-y-1">
                    <label className="text-[9.5px] uppercase tracking-wider font-mono text-slate-550 font-bold block">
                      Faculty:
                    </label>
                    <select
                      id="edit-user-faculty-select"
                      value={editedFaculty}
                      onChange={(e) => {
                        const newFac = e.target.value;
                        setEditedFaculty(newFac);
                        const matched = programmes.filter((p) => p.faculty === newFac);
                        if (matched.length > 0) {
                          const valStr = matched[0].code ? `${matched[0].code} - ${matched[0].name}` : matched[0].name;
                          setEditedProgramme(valStr);
                        } else {
                          setEditedProgramme("");
                        }
                      }}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600 font-sans"
                    >
                      <option value="">-- No Faculty --</option>
                      {faculties.map((fac, idx) => (
                        <option key={idx} value={fac}>
                          {fac}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Programme Selection */}
                  <div className="space-y-1">
                    <label className="text-[9.5px] uppercase tracking-wider font-mono text-slate-550 font-bold block">
                      Programme:
                    </label>
                    <select
                      id="edit-user-programme-select"
                      value={editedProgramme}
                      onChange={(e) => setEditedProgramme(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600 font-sans"
                    >
                      <option value="">-- No Programme --</option>
                      {programmes
                        .filter((p) => !editedFaculty || p.faculty === editedFaculty)
                        .map((prog, idx) => {
                          const valStr = prog.code ? `${prog.code} - ${prog.name}` : prog.name;
                          return (
                            <option key={idx} value={valStr}>
                              {valStr}
                            </option>
                          );
                        })}
                    </select>
                  </div>

                  {/* Semester Selection */}
                  <div className="space-y-1">
                    <label className="text-[9.5px] uppercase tracking-wider font-mono text-slate-550 font-bold block">
                      Current Semester:
                    </label>
                    <select
                      id="edit-user-semester-select"
                      value={editedSemester}
                      onChange={(e) => setEditedSemester(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600 font-sans"
                    >
                      <option value="">-- No Semester --</option>
                      {["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8", "Semester 9", "Semester 10", "Others"].map((sem, idx) => (
                        <option key={idx} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Level Selection */}
                  <div className="space-y-1">
                    <label className="text-[9.5px] uppercase tracking-wider font-mono text-slate-550 font-bold block">
                      Degree Level:
                    </label>
                    <select
                      id="edit-user-level-select"
                      value={editedLevel}
                      onChange={(e) => setEditedLevel(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-250 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600 font-sans"
                    >
                      <option value="">-- No Level --</option>
                      {["PhD", "Master", "Bachelor", "Diploma", "Others"].map((lvl, idx) => (
                        <option key={idx} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 px-5 py-4 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setUserToEdit(null)}
                className="px-4 py-2 border border-slate-250 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-500 cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateUserData(userToEdit.id, {
                    approved: editedApproved,
                    roles: editedRoles,
                    role: editedRoles[0], // Set first role as fallback active role
                    faculty: editedFaculty || undefined,
                    programme: editedProgramme || undefined,
                    semester: editedSemester || undefined,
                    level: editedLevel || undefined
                  });
                  setUserToEdit(null);
                  setSuccessMsg(`Access privileges and registration details successfully saved for "${userToEdit.name}".`);
                  setTimeout(() => setSuccessMsg(""), 3000);
                }}
                className="px-4 py-2 bg-purple-900 hover:bg-purple-950 text-white rounded-xl text-xs font-bold font-sans cursor-pointer transition-all shadow border border-purple-800"
              >
                Save privileges
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
