import React, { useState, useEffect, useRef } from "react";
import { UserRole, ChatMessage as Message, LarkChannel as Channel } from "../types";
import {
  Hash,
  Volume2,
  Users,
  Search,
  Plus,
  Send,
  MoreVertical,
  Bell,
  CheckCircle,
  FileText,
  Lock,
  ArrowRight,
  Info,
  Calendar,
  Layers,
  Sparkles,
  MessageSquare,
  Smile,
  Shield,
  Check
} from "lucide-react";

export interface LarkWorkspaceProps {
  currentRole: UserRole;
  currentStudentName: string;
  currentStudentIdNum: string;
  messagesStore?: Record<string, Message[]>;
  onUpdateMessagesStore?: (store: Record<string, Message[]> | ((prev: Record<string, Message[]>) => Record<string, Message[]>)) => void;
  channels?: Channel[];
  onUpdateChannels?: (channels: Channel[] | ((prev: Channel[]) => Channel[])) => void;
}

// Initial Channels Seed
export const INIT_CHANNELS: Channel[] = [
  {
    id: "fskm-broadcast",
    name: "fskm-faculty-broadcast",
    description: "Official Faculty announcements and broadcasts from UiTM Dean and lecturers.",
    type: "broadcast",
    unread: true
  },
  {
    id: "csc413-group",
    name: "csc413-analytics-space",
    description: "Subject room for Introduction to Analytics & Data Science. Discuss syllabus here.",
    type: "subject"
  },
  {
    id: "itt555-cloud",
    name: "itt555-cloud-architects",
    description: "Subject channel for AWS, virtual machines, and cloud containers discussions.",
    type: "subject"
  },
  {
    id: "mat510-discrete",
    name: "mat510-math-forces",
    description: "Boolean algebra, graph theory path computations, and discrete solutions help.",
    type: "subject"
  },
  {
    id: "class-5a",
    name: "fskm-class-5a",
    description: "General home-room directory channel for all enrolled students in Set 5A.",
    type: "class"
  },
  {
    id: "event-hackathon",
    name: "uitm-data-hackathon-2026",
    description: "Coordination space for the upcoming national Big Data tournament.",
    type: "event",
    unread: true
  }
];

// Initial Messages Store partitioned by channel ID
export const INIT_MESSAGES_STORE: Record<string, Message[]> = {
  "fskm-broadcast": [
    {
      id: "b1",
      senderName: "Profesor Madya Ts. Dr. Nur Atiqah Sia",
      senderAvatar: "N",
      senderRole: UserRole.INSTRUCTOR,
      text: "UiTM FSKM Broadcast: Lecture 5 'Core Engine Engagement Mapping' is officially live. Please ensure you enter the Student Classroom overlay and keep your attention metrics steady for MQA hybrid compliance verification.",
      timestamp: "Today at 8:15 AM",
      reactions: [
        { emoji: "👍", count: 24, users: ["Siti", "Ahmad", "Lee"] },
        { emoji: "🚀", count: 12, users: ["Megat", "Afeef"] }
      ]
    },
    {
      id: "b2",
      senderName: "Pejabat Dekan FSKM",
      senderAvatar: "D",
      senderRole: UserRole.INSTRUCTOR,
      text: "FACULTY NOTICE: Midterm exam schedule is uploaded into the i-Learn portal. Please ensure you satisfy your course attendance rate minimum threshold of 80% to access the examination hall.",
      timestamp: "Today at 9:30 AM",
      reactions: [{ emoji: "📝", count: 18, users: ["Ahmad", "Chong"] }]
    }
  ],
  "csc413-group": [
    {
      id: "c1",
      senderName: "Ahmad Irfan",
      senderAvatar: "A",
      senderRole: UserRole.STUDENT,
      text: "Has anyone started the assignment on exploratory data analysis? Which visualization library works best inside React? D3 or Recharts?",
      timestamp: "Yesterday at 4:12 PM",
      reactions: [{ emoji: "👀", count: 3, users: ["Lee", "Siti"] }]
    },
    {
      id: "c2",
      senderName: "Siti Khadijah",
      senderAvatar: "S",
      senderRole: UserRole.STUDENT,
      text: "I highly recommend Recharts for clean quick line and bar distributions, but if you want customized physics-driven graphs, D3 is the undisputed standard.",
      timestamp: "Yesterday at 4:30 PM",
      reactions: [{ emoji: "💯", count: 2, users: ["Ahmad"] }]
    }
  ],
  "itt555-cloud": [
    {
      id: "i1",
      senderName: "Dr. Muhammad Hakam Musawi",
      senderAvatar: "H",
      senderRole: UserRole.INSTRUCTOR,
      text: "Remember class, our cloud virtualization session uses on-device simulation to construct local edge containers. Do not expose your private cloud API credentials in public repositories.",
      timestamp: "Wednesday at 2:40 PM",
      reactions: [{ emoji: "🔒", count: 8, users: ["Afeef", "Chong"] }]
    }
  ],
  "mat510-discrete": [
    {
      id: "m1",
      senderName: "Chong Wei",
      senderAvatar: "C",
      senderRole: UserRole.STUDENT,
      text: "Struggling with the boolean algebra simplification rules. De Morgan's Law is giving me high error rates recursively. Anyone down to host a huddle later?",
      timestamp: "Yesterday at 8:00 PM",
      reactions: [{ emoji: "💡", count: 4, users: ["Afeef", "Siti"] }]
    }
  ],
  "class-5a": [
    {
      id: "g1",
      senderName: "Farah Anis",
      senderAvatar: "F",
      senderRole: UserRole.STUDENT,
      text: "Don't forget local curriculum surveys must be submitted this Friday. We need 100% submission rates from FSKM class 5A as always!",
      timestamp: "Today at 6:45 AM",
      reactions: [{ emoji: "🙌", count: 15, users: ["Megat", "Ahmad"] }]
    }
  ],
  "event-hackathon": [
    {
      id: "h1",
      senderName: "Ursetia Analytics Hackathon",
      senderAvatar: "U",
      senderRole: UserRole.INSTRUCTOR,
      text: "🔥 UiTM FSKM National Big Data Hackathon registration is open officially! Cash prize totals RM 10,000. Prepare your rosters and lock in your telemetry models now.",
      timestamp: "Today at 7:00 AM",
      reactions: [
        { emoji: "🏆", count: 9, users: ["Siti"] },
        { emoji: "🔥", count: 14, users: ["Afeef"] }
      ]
    }
  ]
};

export default function LarkWorkspace({
  currentRole,
  currentStudentName,
  currentStudentIdNum,
  messagesStore: propMessagesStore,
  onUpdateMessagesStore,
  channels: propChannels,
  onUpdateChannels
}: LarkWorkspaceProps) {
  const [localChannels, setLocalChannels] = useState<Channel[]>(INIT_CHANNELS);
  const channels = propChannels !== undefined ? propChannels : localChannels;
  const setChannels = (action: Channel[] | ((prev: Channel[]) => Channel[])) => {
    if (onUpdateChannels) {
      onUpdateChannels(action);
    } else {
      setLocalChannels(action);
    }
  };
  const [activeChannelId, setActiveChannelId] = useState<string>("fskm-broadcast");
  
  const [localMessagesStore, setLocalMessagesStore] = useState<Record<string, Message[]>>(INIT_MESSAGES_STORE);
  const messagesStore = propMessagesStore !== undefined ? propMessagesStore : localMessagesStore;
  const setMessagesStore = (action: Record<string, Message[]> | ((prev: Record<string, Message[]>) => Record<string, Message[]>)) => {
    if (onUpdateMessagesStore) {
      onUpdateMessagesStore(action);
    } else {
      setLocalMessagesStore(action);
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");

  // New Channel Form (Modal popup)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [newChannelType, setNewChannelType] = useState<"subject" | "class" | "broadcast" | "event">("subject");

  // Filter channels based on search query
  const filteredChannels = channels.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeChannel = channels.find(c => c.id === activeChannelId) || channels[0];
  const activeMessages = messagesStore[activeChannelId] || [];

  // Ref to chat window bottom to keep it responsive scrolled
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeChannelId, messagesStore]);

  // Handle Channel Selection
  const selectChannel = (id: string) => {
    setActiveChannelId(id);
    setChannels(prev =>
      prev.map(c => (c.id === id ? { ...c, unread: false } : c))
    );
  };

  // Create Channel Action
  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    const cleanName = newChannelName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    const newChannel: Channel = {
      id: `chan-${Date.now()}`,
      name: cleanName,
      description: newChannelDesc.trim() || `Collaborative space for ${cleanName}`,
      type: newChannelType
    };

    setChannels(prev => [...prev, newChannel]);
    setMessagesStore(prev => ({
      ...prev,
      [newChannel.id]: [
        {
          id: `welcome-${Date.now()}`,
          senderName: currentRole === UserRole.STUDENT ? currentStudentName : "Professor Madya (Instructor)",
          senderAvatar: currentRole === UserRole.STUDENT ? "Y" : "P",
          senderRole: currentRole,
          text: `👋 Welcome reference channel: #${cleanName} created. Let us assemble here to discuss academic progress, calendar scheduling vectors, and class collaborations.`,
          timestamp: "Just Now",
          reactions: []
        }
      ]
    }));

    setIsCreateModalOpen(false);
    setActiveChannelId(newChannel.id);
    setNewChannelName("");
    setNewChannelDesc("");
    setNewChannelType("subject");
  };

  // Send Message Action
  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    // Check if channel is read-only (broadcast type) for students
    if (activeChannel.type === "broadcast" && currentRole === UserRole.STUDENT) {
      alert("🔒 Restrict Exception: Only faculty accounts are authorized to write broadcasts to this space.");
      return;
    }

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderName: currentRole === UserRole.STUDENT ? currentStudentName : "Profesor Madya Nur Atiqah (Instructor)",
      senderAvatar: currentRole === UserRole.STUDENT ? "M" : "N",
      senderRole: currentRole,
      text: inputText.trim(),
      timestamp: "Just Now",
      reactions: []
    };

    setMessagesStore(prev => ({
      ...prev,
      [activeChannelId]: [...(prev[activeChannelId] || []), newMessage]
    }));

    setInputText("");

    // Simulate classmates responding triggers if writing inside typical study group channels
    if (currentRole === UserRole.STUDENT && activeChannel.type !== "broadcast") {
      simulatePeerResponse(activeChannelId);
    }
  };

  // Peer response simulation
  const simulatePeerResponse = (channelId: string) => {
    setTimeout(() => {
      const peers = [
        { name: "Siti Khadijah", avatar: "S", text: "Mantap Afeef! Let's arrange a study cluster tonight over this slide topic. I feel the focus indexes are high." },
        { name: "Ahmad Irfan", avatar: "A", text: "Setuju. I think slide 3 math equation dropped our class scores on student wellness metrics, we should iron it out together." },
        { name: "Megat Haris", avatar: "M", text: "Got it! Thanks for sharing this update of UiTM semester 5 modules." }
      ];
      const selected = peers[Math.floor(Math.random() * peers.length)];

      const feedbackMsg: Message = {
        id: `peer-${Date.now()}`,
        senderName: selected.name,
        senderAvatar: selected.avatar,
        senderRole: UserRole.STUDENT,
        text: selected.text,
        timestamp: "Just Now",
        reactions: [{ emoji: "👍", count: 1, users: ["You"] }]
      };

      setMessagesStore(prev => {
        // Ensure student hasn't switched away while delay was processing
        return {
          ...prev,
          [channelId]: [...(prev[channelId] || []), feedbackMsg]
        };
      });
    }, 1500);
  };

  // Handle emoji clicking
  const handleToggleReaction = (msgId: string, emoji: string) => {
    setMessagesStore(prev => {
      const channelMsgs = prev[activeChannelId] || [];
      const updated = channelMsgs.map(m => {
        if (m.id !== msgId) return m;

        const reactIdx = m.reactions.findIndex(r => r.emoji === emoji);
        if (reactIdx > -1) {
          const reactionObj = m.reactions[reactIdx];
          const hasUserReacted = reactionObj.users.includes("You");
          let nextUsers = [...reactionObj.users];
          let nextCount = reactionObj.count;

          if (hasUserReacted) {
            nextUsers = nextUsers.filter(u => u !== "You");
            nextCount = Math.max(0, nextCount - 1);
          } else {
            nextUsers.push("You");
            nextCount += 1;
          }

          const nextReactions = [...m.reactions];
          if (nextCount === 0) {
            nextReactions.splice(reactIdx, 1);
          } else {
            nextReactions[reactIdx] = { ...reactionObj, count: nextCount, users: nextUsers };
          }

          return { ...m, reactions: nextReactions };
        } else {
          return {
            ...m,
            reactions: [...m.reactions, { emoji, count: 1, users: ["You"] }]
          };
        }
      });

      return { ...prev, [activeChannelId]: updated };
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px] max-h-[640px]" id="lark-workspace-main">
      
      {/* SIDEBAR COLUMNS (3 or 4 cols) */}
      <div className="md:col-span-4 lg:col-span-3 border-r border-slate-100 bg-slate-50 flex flex-col justify-between" id="lark-sidebar">
        
        {/* Workspace Brand and Header */}
        <div>
          <div className="p-4 border-b border-slate-200/60 bg-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold font-sans text-sm tracking-tight shadow-sm">
                  C
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 leading-none">UiTM Chat-Space</h3>
                  <p className="text-[10px] text-indigo-600 font-mono mt-0.5 uppercase tracking-wider font-semibold">FSKM Portal</p>
                </div>
              </div>
              <button
                id="create-channel-btn"
                onClick={() => setIsCreateModalOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-md transition-all text-slate-500 cursor-pointer flex items-center gap-0.5 text-xxs font-mono"
                title="Create Group/Channel"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-600" /> NEW
              </button>
            </div>

            {/* Quick Search inside Workspace Channels list */}
            <div className="relative mt-3">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3 h-3" />
              </span>
              <input
                id="channel-search-input"
                type="text"
                placeholder="Search group chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xxs pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all font-mono"
              />
            </div>
          </div>

          {/* Group and Class channels Directories */}
          <div className="p-2 space-y-4 overflow-y-auto max-h-[380px] scrollbar-thin">
            
            {/* Category: Broadcasts */}
            <div>
              <span className="text-[10px] font-mono text-slate-450 uppercase tracking-widest pl-2">⚡ OFFICIAL BROADCAST</span>
              <div className="space-y-0.5 mt-1">
                {filteredChannels
                  .filter(c => c.type === "broadcast")
                  .map(c => (
                    <button
                      key={c.id}
                      onClick={() => selectChannel(c.id)}
                      className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-all cursor-pointer ${
                        activeChannelId === c.id
                          ? "bg-indigo-50 text-indigo-900 font-semibold border border-indigo-100"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="truncate">{c.name}</span>
                      </span>
                      {c.unread && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                    </button>
                  ))}
              </div>
            </div>

            {/* Category: Class Cohorts */}
            <div>
              <span className="text-[10px] font-mono text-slate-450 uppercase tracking-widest pl-2">🏫 CLASS CHANNELS</span>
              <div className="space-y-0.5 mt-1">
                {filteredChannels
                  .filter(c => c.type === "class")
                  .map(c => (
                    <button
                      key={c.id}
                      onClick={() => selectChannel(c.id)}
                      className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-all cursor-pointer ${
                        activeChannelId === c.id
                          ? "bg-indigo-50 text-indigo-900 font-semibold border border-indigo-100"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span className="truncate">{c.name}</span>
                      </span>
                      {c.unread && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                    </button>
                  ))}
              </div>
            </div>

            {/* Category: Subject and Groups */}
            <div>
              <span className="text-[10px] font-mono text-slate-450 uppercase tracking-widest pl-2">📚 SUBJECT GROUPS</span>
              <div className="space-y-0.5 mt-1">
                {filteredChannels
                  .filter(c => c.type === "subject" || c.type === "event")
                  .map(c => (
                    <button
                      key={c.id}
                      onClick={() => selectChannel(c.id)}
                      className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-all cursor-pointer ${
                        activeChannelId === c.id
                          ? "bg-indigo-50 text-indigo-900 font-semibold border border-indigo-100"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Hash className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{c.name}</span>
                      </span>
                      {c.unread && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                    </button>
                  ))}
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Profile Badge in Sidebar */}
        <div className="p-3 border-t border-slate-200/60 bg-white">
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
            <div className={`w-7 h-7 rounded-lg text-white font-bold flex items-center justify-center text-xs ${
              currentRole === UserRole.INSTRUCTOR ? "bg-emerald-600" : "bg-purple-600"
            }`}>
              {currentRole === UserRole.INSTRUCTOR ? "P" : "MF"}
            </div>
            <div className="truncate text-left leading-none">
              <span className="text-[10px] font-bold text-slate-800 leading-none block truncate">
                {currentRole === UserRole.INSTRUCTOR ? "Profesor Madya" : currentStudentName}
              </span>
              <span className="text-[8px] font-mono text-slate-450 uppercase tracking-tight block mt-1">
                Role: <b className="text-indigo-600 font-semibold">{currentRole}</b>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* CORE ACTIVE CONVERSATION COMPONENT (8 or 9 cols) */}
      <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between bg-zinc-50/20" id="lark-conversation-box">
        
        {/* Chat Window Room Header */}
        <div className="p-4 border-b border-slate-205/80 bg-white flex items-center justify-between">
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm flex items-center gap-1">
                {activeChannel.type === "broadcast" ? (
                  <Volume2 className="w-4 h-4 text-indigo-600" />
                ) : activeChannel.type === "class" ? (
                  <Users className="w-4 h-4 text-slate-500" />
                ) : (
                  <Hash className="w-4 h-4 text-slate-400" />
                )}
                {activeChannel.name}
              </span>
              <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                activeChannel.type === "broadcast"
                  ? "bg-indigo-50 text-indigo-600 border border-indigo-100"
                  : activeChannel.type === "event"
                  ? "bg-amber-50 text-amber-600 border border-amber-100"
                  : "bg-slate-100 text-slate-600"
              }`}>
                {activeChannel.type}
              </span>
            </div>
            <p className="text-xxs text-slate-500 mt-1 font-sans">{activeChannel.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className="text-[9px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Server Tunnel Active
              </p>
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Messages Scrolling viewport */}
        <div className="flex-grow p-4 overflow-y-auto space-y-4 max-h-[460px] min-h-[380px] bg-slate-50/30">
          
          {/* Welcome Announcement Board */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50/50 to-purple-50/30 border border-indigo-100/50 flex items-start gap-3">
            <div className="p-2 bg-white rounded-lg border border-indigo-100 shadow-xxs shrink-0">
              <Sparkles className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-left font-sans">
              <h4 className="text-xs font-bold text-slate-800">Beginning of thread for #{activeChannel.name}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                This is a fully local compliant academic channel room. You can invite other FSKM lecturers, construct classes or subject circles, and receive system-wide announcements asynchronously.
              </p>
            </div>
          </div>

          {activeMessages.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400">
              <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-xs font-semibold">No messages in this workspace yet</p>
              <p className="text-[10px] text-slate-500 max-w-[240px] mt-1">Be the first to say hi or post a curricular question to spark focus points!</p>
            </div>
          ) : (
            activeMessages.map((msgRef) => (
              <div key={msgRef.id} className="flex gap-3 text-left">
                
                {/* User Initial Avatar Grid styling */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                  msgRef.senderRole === UserRole.INSTRUCTOR
                    ? "bg-emerald-600 text-white"
                    : "bg-indigo-600 text-white"
                }`}>
                  {msgRef.senderAvatar}
                </div>

                {/* Message Body Block */}
                <div className="space-y-1 items-start flex-grow max-w-xl">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-slate-900">{msgRef.senderName}</span>
                    {msgRef.senderRole === UserRole.INSTRUCTOR && (
                      <span className="bg-emerald-50 text-emerald-700 text-[8px] font-bold font-mono px-1 py-0.2 rounded border border-emerald-100">
                        LECTURER
                      </span>
                    )}
                    <span className="text-[9px] text-slate-400 font-mono">{msgRef.timestamp}</span>
                  </div>

                  <p className="text-xs text-slate-700 font-sans leading-relaxed break-words bg-white border border-slate-100 p-2.5 rounded-lg rounded-tl-sm shadow-xxs">
                    {msgRef.text}
                  </p>

                  {/* Micro Reactions Bar */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {/* Render Quick reaction triggers */}
                    {["👍", "🔥", "🚀", "❤️"].map((emo) => {
                      const existMap = msgRef.reactions?.find(r => r.emoji === emo);
                      const activeByMe = existMap?.users.includes("You");
                      return (
                        <button
                          key={emo}
                          onClick={() => handleToggleReaction(msgRef.id, emo)}
                          className={`px-2 py-0.5 rounded-full border text-[10px] transition-all cursor-pointer flex items-center gap-1 ${
                            activeByMe
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xxs"
                              : existMap
                              ? "bg-slate-50 text-slate-600 border-slate-200"
                              : "bg-transparent text-slate-350 border-transparent hover:border-slate-200 hover:bg-slate-100/50"
                          }`}
                        >
                          <span>{emo}</span>
                          {existMap && <span className="font-mono font-bold text-[9px]">{existMap.count}</span>}
                        </button>
                      );
                    })}
                  </div>

                </div>
              </div>
            ))
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer section */}
        <div className="p-4 border-t border-slate-200/60 bg-white">
          
          {/* Read Only Broadcast Mode Restriction Tag */}
          {activeChannel.type === "broadcast" && currentRole === UserRole.STUDENT ? (
            <div className="p-3 bg-indigo-50 border border-indigo-150/70 rounded-xl text-left flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div className="font-sans text-xxs">
                <p className="font-bold text-indigo-900 leading-none">Security Locked: Channel Broadcast Mode</p>
                <p className="text-indigo-600 mt-1">This event directory is optimized for official faculty-only notices. Students receive alerts passively to sustain target attentiveness bounds.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Type indicator or info line */}
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Chatting as <b className="text-slate-700">{currentRole === UserRole.STUDENT ? "Afeef" : "Faculty Host"}</b></span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Smile className="w-3.5 h-3.5" /> Markdown Allowed &nbsp;•&nbsp; Peer simulator active
                </span>
              </div>

              {/* Input block */}
              <div className="flex gap-2">
                <input
                  id="lark-msg-composer"
                  type="text"
                  placeholder={`Write your message into #${activeChannel.name}...`}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-grow px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-600 bg-slate-50/50 focus:bg-white transition-all font-sans"
                />
                <button
                  id="send-lark-msg"
                  onClick={handleSendMessage}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center font-mono text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5 mr-1" /> Send
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* CREATE NEW CHANNEL DIALOG MODAL LAYOUT */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-md w-full p-6 text-left space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm font-sans flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-600" /> Create Workspace Group/Channel
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-mono text-xs cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleCreateChannel} className="space-y-4 text-xs font-sans">
              
              {/* Channel Type Choice Selector block */}
              <div className="space-y-1.5">
                <label className="text-xxs uppercase font-mono text-slate-500 font-bold">Group / Channel Category</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewChannelType("subject")}
                    className={`p-2.5 rounded-lg border text-left text-xxs flex flex-col justify-between ${
                      newChannelType === "subject" ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-bold">📚 Subject Group</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-normal">For classes syllabus discussions.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewChannelType("class")}
                    className={`p-2.5 rounded-lg border text-left text-xxs flex flex-col justify-between ${
                      newChannelType === "class" ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-bold">🏫 Class Group</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-normal">Home room cluster for students.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewChannelType("event")}
                    className={`p-2.5 rounded-lg border text-left text-xxs flex flex-col justify-between ${
                      newChannelType === "event" ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-bold">📅 Group Event</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-normal">Exams, Hackathons & sports.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewChannelType("broadcast")}
                    className={`p-2.5 rounded-lg border text-left text-xxs flex flex-col justify-between ${
                      newChannelType === "broadcast" ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-bold">📢 Faculty Broadcast</span>
                    <span className="text-[10px] text-slate-400 mt-1 leading-normal">Read-only channels for events.</span>
                  </button>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-xxs uppercase font-mono text-slate-500 font-bold">Channel Name</label>
                <input
                  id="new-channel-name-field"
                  type="text"
                  required
                  placeholder="e.g. csc413-study-circle"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-600 bg-slate-50/50"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xxs uppercase font-mono text-slate-500 font-bold">Short Description</label>
                <textarea
                  id="new-channel-desc-field"
                  placeholder="What is this subject or broadcast room about?"
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  className="w-full p-2 h-16 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-600 bg-slate-50/50 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2 justify-end">
                <button
                  type="button"
                  id="create-modal-cancel"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="create-modal-submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-mono font-medium cursor-pointer"
                >
                  Assemble Room
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
