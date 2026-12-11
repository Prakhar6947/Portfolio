"use client";

import {
  FormEvent,
  MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PROJECTS, type PandaEmotion, type ProjectItem } from "@/data/portfolio";
import {
  polishVisitorMessage,
  sendPandaChat,
  submitContactMessage,
  type ChatTurn,
  type HealthResponse,
} from "@/lib/api";
import type { PointerTracker } from "./BackgroundCanvas3D";

export interface PandaPopupState {
  visible: boolean;
  tag: string;
  text: string;
  showFeedback: boolean;
}

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  text: string;
}

interface Props {
  emotion: PandaEmotion;
  onSetEmotion: (emo: PandaEmotion) => void;
  drawerOpen: boolean;
  drawerTab: "chat" | "compose";
  onToggleDrawer: (open: boolean, tab?: "chat" | "compose") => void;
  onSwitchTab: (tab: "chat" | "compose") => void;
  quietMode: boolean;
  onToggleQuietMode: () => void;
  popupState: PandaPopupState;
  onHidePopup: (resetTag?: boolean) => void;
  onPopupFeedback: (type: "agree" | "disagree") => void;
  onTriggerBamboo: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onCopy: (text: string, msg: string) => void;
  onToast: (msg: string) => void;
  backendHealth: HealthResponse | null;
  pointerRef: MutableRefObject<PointerTracker>;
}

const VALID_EMOTIONS = new Set<PandaEmotion>([
  "idle",
  "greeting",
  "helpful",
  "happy",
  "excited",
  "proud",
  "eating",
  "playing",
  "thinking",
  "curious",
  "disagree",
  "ignored",
  "speaking",
  "listening",
]);

function getPandaVisualState(emo: PandaEmotion) {
  let browL = "M44 50 Q52 47 59 50";
  let browR = "M81 50 Q88 47 96 50";
  let mouth = "M63 79 Q66.5 82.5 70 78.8 Q73.5 82.5 77 79";
  let tongue = false;
  let headRot = "0deg";
  let eyeGroup = "normal";
  let pawGroup = "idle";
  let fxGroup = "";

  if (emo === "greeting" || emo === "helpful") {
    eyeGroup = "happy";
    pawGroup = "wave";
    fxGroup = "sparkles";
    mouth = "M62 78.5 Q70 86.5 78 78.5";
    tongue = true;
    headRot = "-4deg";
  } else if (emo === "happy") {
    eyeGroup = "happy";
    pawGroup = "thumb";
    fxGroup = "notes";
    mouth = "M62 78.5 Q70 86.5 78 78.5";
    tongue = true;
  } else if (emo === "excited" || emo === "proud") {
    browL = "M44 47.5 Q52 44 59 48";
    browR = "M81 48 Q88 44 96 47.5";
    eyeGroup = "star";
    pawGroup = "thumb";
    fxGroup = "sparkles";
    mouth = "M61 78 Q70 88 79 78";
    tongue = true;
  } else if (emo === "eating") {
    browL = "M44 49 Q52 46.5 59 49.5";
    browR = "M81 49.5 Q88 46.5 96 49";
    eyeGroup = "happy";
    pawGroup = "eat";
    fxGroup = "yum";
    mouth = "M64 78.5 Q70 84.5 76 78.5";
    tongue = true;
    headRot = "3deg";
  } else if (emo === "playing") {
    browL = "M44 47.5 Q52 44.5 59 48";
    browR = "M81 48 Q88 44.5 96 47.5";
    eyeGroup = "star";
    pawGroup = "play";
    fxGroup = "notes";
    mouth = "M61.5 78 Q70 87 78.5 78";
    tongue = true;
  } else if (emo === "thinking") {
    browL = "M44 50 Q52 49 59 51";
    browR = "M81 48 Q88 44.5 96 47.5";
    pawGroup = "think";
    fxGroup = "question";
    mouth = "M66.5 80 Q70 82 73.5 80";
    headRot = "-5deg";
  } else if (emo === "curious") {
    browR = "M81 47.5 Q88 44 96 47.5";
    pawGroup = "think";
    fxGroup = "question";
    headRot = "7deg";
  } else if (emo === "disagree") {
    browL = "M45 48 L59 52.5";
    browR = "M95 48 L81 52.5";
    eyeGroup = "squint";
    pawGroup = "pout";
    fxGroup = "puff";
    mouth = "M64 82 Q70 77.5 76 82";
  } else if (emo === "ignored") {
    browL = "M44 52 Q52 49.5 59 48.5";
    browR = "M81 48.5 Q88 49.5 96 52";
    eyeGroup = "sad";
    pawGroup = "pout";
    fxGroup = "sweat";
    mouth = "M65 82 Q70 78.5 75 82";
    headRot = "-6deg";
  } else if (emo === "speaking" || emo === "listening") {
    pawGroup = "wave";
    fxGroup = "notes";
    mouth = "M64 78.5 Q70 85 76 78.5 Q70 81 64 78.5";
    tongue = true;
  }

  return { browL, browR, mouth, tongue, headRot, eyeGroup, pawGroup, fxGroup };
}

export function PandaAssistant({
  emotion,
  onSetEmotion,
  drawerOpen,
  drawerTab,
  onToggleDrawer,
  onSwitchTab,
  quietMode,
  onToggleQuietMode,
  popupState,
  onHidePopup,
  onPopupFeedback,
  onTriggerBamboo,
  onOpenProject,
  onCopy,
  onToast,
  backendHealth,
  pointerRef,
}: Props) {
  const agentRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const irisLRef = useRef<SVGGElement | null>(null);
  const irisRRef = useRef<SVGGElement | null>(null);
  const chatBodyRef = useRef<HTMLDivElement | null>(null);

  const [blinking, setBlinking] = useState(false);
  const [roaming, setRoaming] = useState(true);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      role: "ai",
      text: "Hey there! 🐼🎋 I'm Prakhar's AI Panda — headphones on, glasses polished, bamboo stocked! Ask me about his 7 projects, IIT Mandi journey, Japan tech goals, or coding stats. Want to message Prakhar directly? Switch to ✉ Message Prakhar!",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [msgName, setMsgName] = useState("");
  const [msgOrg, setMsgOrg] = useState("");
  const [msgEmail, setMsgEmail] = useState("");
  const [msgIntent, setMsgIntent] = useState("Summer 2027 Internship");
  const [msgBody, setMsgBody] = useState("");
  const [polishing, setPolishing] = useState(false);
  const [sendingDirect, setSendingDirect] = useState(false);

  const physRef = useRef({
    x: 900,
    y: 520,
    tx: 900,
    ty: 520,
    vx: 0,
    vy: 0,
    dragging: false,
    dragMoved: false,
    startX: 0,
    startY: 0,
    roaming: true,
    drawerOpen: false,
    popupVisible: false,
  });

  physRef.current.roaming = roaming;
  physRef.current.drawerOpen = drawerOpen;
  physRef.current.popupVisible = popupState.visible;

  // Initialize starting position safely on client mount
  useEffect(() => {
    const startX = Math.max(20, window.innerWidth - 152);
    const startY = Math.max(100, window.innerHeight - 175);
    physRef.current.x = startX;
    physRef.current.tx = startX;
    physRef.current.y = startY;
    physRef.current.ty = startY;
  }, []);

  // Scroll chat to bottom on new message
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  // Natural automatic blinking
  useEffect(() => {
    let outerTimer: ReturnType<typeof setTimeout>;
    let innerTimer: ReturnType<typeof setTimeout>;

    const schedule = () => {
      outerTimer = setTimeout(() => {
        if (!document.hidden && emotion !== "eating" && emotion !== "happy" && emotion !== "disagree") {
          setBlinking(true);
          innerTimer = setTimeout(() => setBlinking(false), 125);
        }
        schedule();
      }, 2800 + Math.random() * 2000);
    };
    schedule();

    return () => {
      clearTimeout(outerTimer);
      clearTimeout(innerTimer);
    };
  }, [emotion]);

  // Spontaneous Panda idle bamboo routine
  useEffect(() => {
    const IDLE_EMOS: PandaEmotion[] = [
      "eating",
      "playing",
      "idle",
      "eating",
      "curious",
      "playing",
      "thinking",
      "happy",
    ];
    const id = setInterval(() => {
      if (drawerOpen || popupState.visible || physRef.current.dragging) return;
      onSetEmotion(IDLE_EMOS[Math.floor(Math.random() * IDLE_EMOS.length)]);
    }, 6500);
    return () => clearInterval(id);
  }, [drawerOpen, popupState.visible, onSetEmotion]);

  // Free-roam waypoint selection
  useEffect(() => {
    const id = setInterval(() => {
      const p = physRef.current;
      if (!p.roaming || p.dragging || p.drawerOpen) return;
      const w = window.innerWidth - 138;
      const h = window.innerHeight - 154;
      p.tx = Math.max(24, w - Math.random() * 120);
      p.ty = Math.max(94, Math.min(h, 110 + Math.random() * Math.max(10, h - 130)));
    }, 5600);
    return () => clearInterval(id);
  }, []);

  const positionPopupEl = useCallback(() => {
    const popupEl = popupRef.current;
    if (!popupEl) return;
    const p = physRef.current;
    const pw = Math.min(315, window.innerWidth - 28);
    let left = p.x - pw - 14;
    if (left < 14) left = Math.min(window.innerWidth - pw - 14, p.x + 130);
    const top = Math.max(84, Math.min(window.innerHeight - 190, p.y - 16));
    popupEl.style.left = `${left}px`;
    popupEl.style.top = `${top}px`;
  }, []);

  useEffect(() => {
    if (popupState.visible) positionPopupEl();
  }, [popupState.visible, positionPopupEl]);

  // Physics + eye-tracking rAF loop
  useEffect(() => {
    let rafId = 0;
    const step = () => {
      rafId = requestAnimationFrame(step);
      if (document.hidden) return;
      const p = physRef.current;
      if (!p.dragging) {
        const ax = (p.tx - p.x) * 0.014;
        const ay = (p.ty - p.y) * 0.014;
        p.vx = (p.vx + ax) * 0.86;
        p.vy = (p.vy + ay) * 0.86;
        p.x += p.vx;
        p.y += p.vy;
      }

      if (agentRef.current) {
        const tilt = Math.max(-7, Math.min(7, p.vx * 1.1));
        agentRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      }

      const ptr = pointerRef.current;
      const dx = ptr.x - (p.x + 62);
      const dy = ptr.y - (p.y + 58);
      const ang = Math.atan2(dy, dx);
      const dist = Math.min(2.2, Math.hypot(dx, dy) / 105);
      const ox = (Math.cos(ang) * dist).toFixed(2);
      const oy = (Math.sin(ang) * dist * 0.78).toFixed(2);
      if (irisLRef.current && irisRRef.current) {
        irisLRef.current.setAttribute("transform", `translate(${ox}, ${oy})`);
        irisRRef.current.setAttribute("transform", `translate(${ox}, ${oy})`);
      }

      if (p.popupVisible) positionPopupEl();
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef, positionPopupEl]);

  const runControlTags = useCallback(
    (raw: string) => {
      let clean = raw;
      const emo = clean.match(/\[EMOTION:(\w+)\]/i);
      if (emo) {
        const candidate = emo[1].toLowerCase() as PandaEmotion;
        if (VALID_EMOTIONS.has(candidate)) onSetEmotion(candidate);
        clean = clean.replace(emo[0], "");
      }
      const scr = clean.match(/\[SCROLL:(\w+)\]/i);
      if (scr) {
        document.getElementById(scr[1].toLowerCase())?.scrollIntoView({ behavior: "smooth" });
        clean = clean.replace(scr[0], "");
      }
      const opn = clean.match(/\[OPEN:(\w+)\]/i);
      if (opn) {
        const proj = PROJECTS.find((p) => p.id === opn[1].toLowerCase());
        if (proj) onOpenProject(proj);
        clean = clean.replace(opn[0], "");
      }
      if (/\[COMPOSE_MSG\]/i.test(clean)) {
        onSwitchTab("compose");
        clean = clean.replace(/\[COMPOSE_MSG\]/gi, "");
      }
      return clean.trim();
    },
    [onOpenProject, onSetEmotion, onSwitchTab]
  );

  const handleSendPrompt = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || chatLoading) return;

      const userId = `u-${Date.now()}`;
      const pendingId = `a-${Date.now() + 1}`;
      const history: ChatTurn[] = messages
        .filter((m) => m.id !== "init-1" && m.text !== "Thinking...")
        .slice(-8)
        .map((m) => ({
          role: m.role === "user" ? "user" : "model",
          text: m.text,
        }));

      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", text: trimmed },
        { id: pendingId, role: "ai", text: "Thinking..." },
      ]);
      onSetEmotion("thinking");
      setChatLoading(true);

      try {
        const res = await sendPandaChat(trimmed, history);
        const clean = runControlTags(res.reply);
        setMessages((prev) =>
          prev.map((m) => (m.id === pendingId ? { ...m, text: clean } : m))
        );
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, messages, onSetEmotion, runControlTags]
  );

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = chatInput.trim();
    if (!v) return;
    setChatInput("");
    void handleSendPrompt(v);
  };

  const handlePolish = async () => {
    setPolishing(true);
    onSetEmotion("thinking");
    try {
      const res = await polishVisitorMessage({
        name: msgName.trim() || "a visitor",
        organization: msgOrg.trim(),
        intent: msgIntent,
        raw_notes: msgBody.trim() || "Interested in connecting about opportunities.",
      });
      setMsgBody(res.polished);
      onSetEmotion("excited");
    } finally {
      setPolishing(false);
    }
  };

  const handleSendDirectApi = async () => {
    const name = msgName.trim();
    const message = msgBody.trim();
    if (!name || message.length < 2) {
      onToast("PLEASE ENTER YOUR NAME AND MESSAGE");
      return;
    }
    setSendingDirect(true);
    onSetEmotion("thinking");
    try {
      const res = await submitContactMessage({
        name,
        organization: msgOrg.trim(),
        email: msgEmail.trim(),
        intent: msgIntent,
        message,
      });
      onSetEmotion("playing");
      onToast(`DELIVERED TO PRAKHAR #${res.message_id}${res.notified ? " · ALERT SENT" : ""}`);
      setMsgBody("");
    } catch (err) {
      onSetEmotion("curious");
      onToast(err instanceof Error ? err.message : "API OFFLINE — USE EMAIL OR WHATSAPP");
    } finally {
      setSendingDirect(false);
    }
  };

  const handleDispatchExternal = (channel: "email" | "whatsapp" | "copy") => {
    const name = msgName.trim() || "Visitor";
    const org = msgOrg.trim();
    const body = msgBody.trim() || `Hi Prakhar, reaching out regarding ${msgIntent}!`;
    const full = `From: ${name}${org ? ` (${org})` : ""}${
      msgEmail.trim() ? `\nEmail: ${msgEmail.trim()}` : ""
    }\nTopic: ${msgIntent}\n\n${body}`;
    onSetEmotion("excited");

    if (channel === "email") {
      window.open(
        `mailto:prakhargupta6947@gmail.com?subject=${encodeURIComponent(
          `Portfolio Inquiry: ${msgIntent}`
        )}&body=${encodeURIComponent(full)}`,
        "_blank"
      );
      onToast("OPENING EMAIL CLIENT");
    } else if (channel === "whatsapp") {
      window.open(
        `https://wa.me/918305930456?text=${encodeURIComponent(full)}`,
        "_blank"
      );
      onToast("OPENING WHATSAPP DISPATCH");
    } else {
      onCopy(full, "MESSAGE COPIED & LOGGED ✓");
    }
  };

  const toggleRoam = () => {
    setRoaming((prev) => {
      const next = !prev;
      if (!next) {
        physRef.current.tx = window.innerWidth - 134;
        physRef.current.ty = window.innerHeight - 148;
      }
      return next;
    });
  };

  const vis = getPandaVisualState(emotion);
  const statusLabel = backendHealth
    ? `${backendHealth.gemini_configured ? "GEMINI LIVE" : "FASTAPI READY"} · ${
        roaming ? "FREE-ROAM" : "DOCKED"
      }`
    : `LOCAL MODE · ${roaming ? "FREE-ROAM" : "DOCKED"}`;

  return (
    <>
      {/* Floating Draggable 2D Panda Agent */}
      <div
        ref={agentRef}
        className="kuro-agent"
        id="kuro-agent"
        data-emotion={emotion}
        title="Click to chat with Prakhar's AI Panda · Double-click for bamboo snack/play · Drag to move"
        onDoubleClick={(e) => {
          e.stopPropagation();
          onTriggerBamboo();
        }}
        onPointerDown={(e) => {
          const p = physRef.current;
          p.dragging = true;
          p.dragMoved = false;
          p.startX = e.clientX - p.x;
          p.startY = e.clientY - p.y;
          onSetEmotion("curious");
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const p = physRef.current;
          if (!p.dragging) return;
          p.dragMoved = true;
          const nx = Math.max(10, Math.min(window.innerWidth - 130, e.clientX - p.startX));
          const ny = Math.max(76, Math.min(window.innerHeight - 148, e.clientY - p.startY));
          p.x = nx;
          p.tx = nx;
          p.y = ny;
          p.ty = ny;
        }}
        onPointerUp={() => {
          const p = physRef.current;
          if (!p.dragging) return;
          p.dragging = false;
          onSetEmotion("happy");
          if (!p.dragMoved) onToggleDrawer(true, "chat");
        }}
      >
        <div className="kuro-svg-wrap">
          <svg viewBox="0 0 140 156" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="pandaWhite" cx="50%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#F2EFE8" />
                <stop offset="100%" stopColor="#DDD7CB" />
              </radialGradient>
              <linearGradient id="pandaBlack" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#283044" />
                <stop offset="55%" stopColor="#151926" />
                <stop offset="100%" stopColor="#0B0E17" />
              </linearGradient>
              <linearGradient id="hpBand" x1="20" y1="16" x2="120" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2E3A59" />
                <stop offset="50%" stopColor="#192136" />
                <stop offset="100%" stopColor="#2E3A59" />
              </linearGradient>
              <linearGradient id="bambooGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6EE7B7" />
                <stop offset="55%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#15803D" />
              </linearGradient>
              <linearGradient id="lensTint" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            <circle className="kuro-voice-ring" cx="70" cy="66" r="56" stroke="#DDB66B" strokeWidth="1.5" />
            <circle
              className="kuro-voice-ring"
              cx="70"
              cy="66"
              r="46"
              stroke="#EA4C3D"
              strokeWidth="1.2"
              style={{ animationDelay: "0.42s" }}
            />

            <ellipse cx="70" cy="147" rx="38" ry="5.5" fill="#000" fillOpacity="0.38" />

            <g id="panda-body">
              <ellipse
                cx="70"
                cy="118"
                rx="34"
                ry="27"
                fill="url(#pandaWhite)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
              />
              <path d="M38 108 C42 92, 98 92, 102 108 C96 117, 44 117, 38 108 Z" fill="url(#pandaBlack)" />
              <path
                d="M63 102 L70 109 L77 102"
                stroke="#DDB66B"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <ellipse cx="48" cy="138" rx="13" ry="9" transform="rotate(-14 48 138)" fill="url(#pandaBlack)" />
              <ellipse
                cx="47"
                cy="139"
                rx="5.2"
                ry="3.6"
                transform="rotate(-14 47 139)"
                fill="#F4A7B9"
                fillOpacity="0.82"
              />
              <circle cx="42" cy="135" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />
              <circle cx="46" cy="133.5" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />
              <circle cx="51" cy="134.5" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />

              <ellipse cx="92" cy="138" rx="13" ry="9" transform="rotate(14 92 138)" fill="url(#pandaBlack)" />
              <ellipse
                cx="93"
                cy="139"
                rx="5.2"
                ry="3.6"
                transform="rotate(14 93 139)"
                fill="#F4A7B9"
                fillOpacity="0.82"
              />
              <circle cx="98" cy="135" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />
              <circle cx="94" cy="133.5" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />
              <circle cx="89" cy="134.5" r="1.5" fill="#F4A7B9" fillOpacity="0.82" />
            </g>

            <g
              id="twin-head"
              style={{
                transformOrigin: "70px 66px",
                transition: "transform 0.28s cubic-bezier(0.22,1,0.36,1)",
                transform: `rotate(${vis.headRot})`,
              }}
            >
              <path
                d="M27 65 C25 22, 115 22, 113 65"
                stroke="url(#hpBand)"
                strokeWidth="7.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M36 33 C52 20, 88 20, 104 33"
                stroke="#DDB66B"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                strokeOpacity="0.85"
              />

              <g id="panda-ear-l">
                <circle cx="40" cy="34" r="13.5" fill="url(#pandaBlack)" />
                <circle cx="41" cy="35" r="6" fill="#2A3248" fillOpacity="0.65" />
              </g>
              <g id="panda-ear-r">
                <circle cx="100" cy="34" r="13.5" fill="url(#pandaBlack)" />
                <circle cx="99" cy="35" r="6" fill="#2A3248" fillOpacity="0.65" />
              </g>

              <ellipse
                cx="70"
                cy="64"
                rx="40"
                ry="34"
                fill="url(#pandaWhite)"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1"
              />
              <path d="M31 68 Q27 72 32 76" fill="#ECE8DF" />
              <path d="M109 68 Q113 72 108 76" fill="#ECE8DF" />

              <g id="panda-hp-cups">
                <rect x="20" y="51" width="13" height="27" rx="6.5" fill="#182034" stroke="#DDB66B" strokeWidth="1.6" />
                <rect x="23" y="57" width="4" height="15" rx="2" fill="#EA4C3D" />
                <rect x="107" y="51" width="13" height="27" rx="6.5" fill="#182034" stroke="#DDB66B" strokeWidth="1.6" />
                <rect x="113" y="57" width="4" height="15" rx="2" fill="#EA4C3D" />
              </g>

              <ellipse cx="53" cy="64" rx="12.5" ry="10.2" transform="rotate(-16 53 64)" fill="url(#pandaBlack)" />
              <ellipse cx="87" cy="64" rx="12.5" ry="10.2" transform="rotate(16 87 64)" fill="url(#pandaBlack)" />

              <path id="twin-brow-l" d={vis.browL} stroke="#181D2B" strokeWidth="2.4" strokeLinecap="round" />
              <path id="twin-brow-r" d={vis.browR} stroke="#181D2B" strokeWidth="2.4" strokeLinecap="round" />

              <g className={`twin-eyelids${blinking ? " blink" : ""}`} id="twin-eyelids">
                <g opacity={vis.eyeGroup === "normal" ? 1 : 0}>
                  <circle cx="54" cy="64" r="6.2" fill="#FFFFFF" />
                  <g ref={irisLRef}>
                    <circle cx="54.2" cy="64.2" r="4.1" fill="#1C1412" />
                    <circle cx="55.6" cy="62.4" r="1.6" fill="#FFFFFF" />
                    <circle cx="52.6" cy="65.8" r="0.85" fill="#FFFFFF" fillOpacity="0.85" />
                  </g>
                  <circle cx="86" cy="64" r="6.2" fill="#FFFFFF" />
                  <g ref={irisRRef}>
                    <circle cx="85.8" cy="64.2" r="4.1" fill="#1C1412" />
                    <circle cx="87.2" cy="62.4" r="1.6" fill="#FFFFFF" />
                    <circle cx="84.2" cy="65.8" r="0.85" fill="#FFFFFF" fillOpacity="0.85" />
                  </g>
                </g>

                <g opacity={vis.eyeGroup === "happy" ? 1 : 0}>
                  <path d="M48 65 Q54 58 60 65" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                  <path d="M80 65 Q86 58 92 65" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                </g>

                <g opacity={vis.eyeGroup === "star" ? 1 : 0}>
                  <path
                    d="M54 57.5 L55.8 62.2 L60.5 64 L55.8 65.8 L54 70.5 L52.2 65.8 L47.5 64 L52.2 62.2 Z"
                    fill="#FDE68A"
                  />
                  <path
                    d="M86 57.5 L87.8 62.2 L92.5 64 L87.8 65.8 L86 70.5 L84.2 65.8 L79.5 64 L84.2 62.2 Z"
                    fill="#FDE68A"
                  />
                </g>

                <g opacity={vis.eyeGroup === "squint" ? 1 : 0}>
                  <path
                    d="M49 60 L57 64 L49 68"
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <path
                    d="M91 60 L83 64 L91 68"
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </g>

                <g opacity={vis.eyeGroup === "sad" ? 1 : 0}>
                  <circle cx="54" cy="64.5" r="6" fill="#FFFFFF" />
                  <circle cx="54" cy="65.5" r="3.8" fill="#1C1412" />
                  <circle cx="52.4" cy="63.3" r="1.7" fill="#FFFFFF" />
                  <circle cx="56.2" cy="66.5" r="1.2" fill="#93C5FD" />
                  <circle cx="86" cy="64.5" r="6" fill="#FFFFFF" />
                  <circle cx="86" cy="65.5" r="3.8" fill="#1C1412" />
                  <circle cx="84.4" cy="63.3" r="1.7" fill="#FFFFFF" />
                  <circle cx="88.2" cy="66.5" r="1.2" fill="#93C5FD" />
                </g>
              </g>

              <g id="panda-cheeks">
                <ellipse cx="42" cy="75" rx="6.8" ry="3.6" fill="#FB7185" fillOpacity="0.46" />
                <ellipse cx="98" cy="75" rx="6.8" ry="3.6" fill="#FB7185" fillOpacity="0.46" />
              </g>

              <g id="panda-spectacles">
                <circle cx="54" cy="64" r="12.2" fill="url(#lensTint)" stroke="#DDB66B" strokeWidth="2.1" />
                <circle cx="86" cy="64" r="12.2" fill="url(#lensTint)" stroke="#DDB66B" strokeWidth="2.1" />
                <path d="M66.2 63.5 Q70 60.5 73.8 63.5" stroke="#DDB66B" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <line x1="33" y1="62" x2="41.8" y2="63.2" stroke="#DDB66B" strokeWidth="1.8" />
                <line x1="98.2" y1="63.2" x2="107" y2="62" stroke="#DDB66B" strokeWidth="1.8" />
                <g id="panda-glasses-glint">
                  <line x1="47" y1="59" x2="53" y2="55" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                  <line x1="79" y1="59" x2="85" y2="55" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>

              <ellipse cx="70" cy="73.5" rx="4.4" ry="2.9" fill="#181D2B" />
              <ellipse cx="69" cy="72.7" rx="1.4" ry="0.8" fill="#FFFFFF" fillOpacity="0.45" />
              <g id="panda-mouth-group">
                <path
                  id="twin-mouth"
                  d={vis.mouth}
                  stroke="#181D2B"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path id="panda-tongue" d="M66.5 80.5 Q70 86.5 73.5 80.5 Z" fill="#FB7185" opacity={vis.tongue ? 1 : 0} />
              </g>
            </g>

            {/* Articulated Paws & Bamboo */}
            <g id="panda-paws-idle" opacity={vis.pawGroup === "idle" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <ellipse cx="42" cy="116" rx="10" ry="12" transform="rotate(24 42 116)" fill="url(#pandaBlack)" />
              <ellipse cx="98" cy="116" rx="10" ry="12" transform="rotate(-24 98 116)" fill="url(#pandaBlack)" />
            </g>

            <g id="panda-paws-wave" opacity={vis.pawGroup === "wave" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <ellipse cx="42" cy="116" rx="10" ry="12" transform="rotate(22 42 116)" fill="url(#pandaBlack)" />
              <ellipse cx="109" cy="96" rx="10.5" ry="14" transform="rotate(34 109 96)" fill="url(#pandaBlack)" />
              <circle cx="111" cy="91" r="4" fill="#F4A7B9" fillOpacity="0.85" />
            </g>

            <g id="panda-paws-think" opacity={vis.pawGroup === "think" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <ellipse cx="42" cy="116" rx="10" ry="12" transform="rotate(22 42 116)" fill="url(#pandaBlack)" />
              <ellipse cx="94" cy="87" rx="9" ry="12.5" transform="rotate(-38 94 87)" fill="url(#pandaBlack)" />
              <circle cx="91" cy="82" r="3.4" fill="#F4A7B9" fillOpacity="0.8" />
            </g>

            <g id="panda-paws-thumb" opacity={vis.pawGroup === "thumb" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <ellipse cx="30" cy="96" rx="10" ry="13.5" transform="rotate(-36 30 96)" fill="url(#pandaBlack)" />
              <ellipse cx="110" cy="96" rx="10" ry="13.5" transform="rotate(36 110 96)" fill="url(#pandaBlack)" />
              <circle cx="28" cy="91" r="3.6" fill="#F4A7B9" fillOpacity="0.8" />
              <circle cx="112" cy="91" r="3.6" fill="#F4A7B9" fillOpacity="0.8" />
            </g>

            <g id="panda-paws-pout" opacity={vis.pawGroup === "pout" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <rect x="44" y="106" width="32" height="13" rx="6.5" transform="rotate(14 44 106)" fill="url(#pandaBlack)" />
              <rect x="64" y="106" width="32" height="13" rx="6.5" transform="rotate(-14 96 106)" fill="url(#pandaBlack)" />
            </g>

            <g id="panda-bamboo-eat" opacity={vis.pawGroup === "eat" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <g transform="rotate(-24 74 96)">
                <rect x="69" y="76" width="11" height="44" rx="4" fill="url(#bambooGrad)" stroke="#14532D" strokeWidth="1.2" />
                <line x1="69" y1="90" x2="80" y2="90" stroke="#BBF7D0" strokeWidth="1.8" />
                <line x1="69" y1="104" x2="80" y2="104" stroke="#BBF7D0" strokeWidth="1.8" />
                <path d="M80 90 Q95 81 98 92 Q88 96 80 90 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
                <path d="M80 103 Q93 99 95 109 Q86 111 80 103 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
              </g>
              <ellipse cx="56" cy="107" rx="10" ry="9" transform="rotate(20 56 107)" fill="url(#pandaBlack)" />
              <ellipse cx="83" cy="105" rx="10" ry="9" transform="rotate(-20 83 105)" fill="url(#pandaBlack)" />
            </g>

            <g id="panda-bamboo-play" opacity={vis.pawGroup === "play" ? 1 : 0} style={{ transition: "opacity 0.22s ease" }}>
              <g id="panda-bamboo-play-staff">
                <rect x="18" y="99" width="104" height="9" rx="4.5" fill="url(#bambooGrad)" stroke="#14532D" strokeWidth="1.2" />
                <line x1="44" y1="99" x2="44" y2="108" stroke="#BBF7D0" strokeWidth="1.8" />
                <line x1="70" y1="99" x2="70" y2="108" stroke="#BBF7D0" strokeWidth="1.8" />
                <line x1="96" y1="99" x2="96" y2="108" stroke="#BBF7D0" strokeWidth="1.8" />
                <path d="M22 100 Q10 86 24 85 Q29 93 22 100 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
                <path d="M118 100 Q130 87 117 85 Q111 93 118 100 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
                <path d="M114 108 Q126 117 115 121 Q109 114 114 108 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
              </g>
              <ellipse cx="48" cy="105" rx="9.5" ry="9.5" fill="url(#pandaBlack)" />
              <ellipse cx="92" cy="105" rx="9.5" ry="9.5" fill="url(#pandaBlack)" />
            </g>

            {/* Emotion FX */}
            <g className="panda-fx-float" opacity={vis.fxGroup === "sparkles" ? 1 : 0}>
              <path d="M18 32 L20 37 L25 39 L20 41 L18 46 L16 41 L11 39 L16 37 Z" fill="#FDE68A" />
              <path d="M122 24 L123.5 28 L127.5 29.5 L123.5 31 L122 35 L120.5 31 L116.5 29.5 L120.5 28 Z" fill="#EA4C3D" />
            </g>
            <g className="panda-fx-float" opacity={vis.fxGroup === "notes" ? 1 : 0}>
              <text x="14" y="38" fill="#DDB66B" fontSize="14" fontWeight="700">
                ♪
              </text>
              <text x="115" y="34" fill="#3ED8A8" fontSize="13" fontWeight="700">
                ♫
              </text>
            </g>
            <g className="panda-fx-float" opacity={vis.fxGroup === "yum" ? 1 : 0}>
              <text x="106" y="84" fill="#6EE7B7" fontFamily="JetBrains Mono" fontSize="9" fontWeight="700">
                NOM!
              </text>
              <circle cx="118" cy="68" r="2.2" fill="#4ADE80" />
              <circle cx="20" cy="80" r="2" fill="#FDE68A" />
            </g>
            <g className="panda-fx-float" opacity={vis.fxGroup === "question" ? 1 : 0}>
              <text x="114" y="36" fill="#DDB66B" fontFamily="JetBrains Mono" fontSize="15" fontWeight="700">
                ?
              </text>
            </g>
            <g className="panda-fx-float" opacity={vis.fxGroup === "puff" ? 1 : 0}>
              <path d="M114 34 L120 40 M120 34 L114 40" stroke="#EA4C3D" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <g className="panda-fx-float" opacity={vis.fxGroup === "sweat" ? 1 : 0}>
              <path d="M108 42 Q113 50 108 53 Q103 50 108 42 Z" fill="#93C5FD" />
              <text x="14" y="42" fill="#A1AAB8" fontFamily="JetBrains Mono" fontSize="11">
                ...
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Contextual Speech Pop-up */}
      <div
        ref={popupRef}
        className={`kuro-popup${popupState.visible ? " show" : ""}`}
        role="status"
        aria-live="polite"
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.35rem",
          }}
        >
          <span className="mono" style={{ fontSize: "0.62rem", color: "var(--gold)" }}>
            {popupState.tag}
          </span>
          <button
            type="button"
            className="mono"
            style={{ fontSize: "0.7rem", color: "var(--muted)" }}
            onClick={() => onHidePopup(true)}
          >
            ×
          </button>
        </div>
        <p style={{ fontSize: "0.83rem", lineHeight: 1.5 }}>{popupState.text}</p>
        {popupState.showFeedback && (
          <div className="kuro-fb-row">
            <button
              type="button"
              className="kuro-fb-btn agree"
              onClick={() => onPopupFeedback("agree")}
            >
              Agree ✓
            </button>
            <button
              type="button"
              className="kuro-fb-btn disagree"
              onClick={() => onPopupFeedback("disagree")}
            >
              Disagree ✕
            </button>
            <button
              type="button"
              className="kuro-fb-btn talk"
              onClick={() => {
                onHidePopup(true);
                onToggleDrawer(true, "chat");
              }}
            >
              💬 Chat
            </button>
          </div>
        )}
      </div>

      {/* Apple Liquid Glass AI Panda & Message Prakhar Drawer */}
      <aside
        className={`kuro-drawer${drawerOpen ? " open" : ""}`}
        role="dialog"
        aria-label="Prakhar AI Panda Assistant"
      >
        <div className="kuro-drawer-head">
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <span className="hanko" style={{ width: 24, height: 24, fontSize: "0.78rem" }}>
              🐼
            </span>
            <div>
              <div className="mono" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                PANDA · PRAKHAR&apos;S AI
              </div>
              <div className="mono" style={{ fontSize: "0.58rem", color: "var(--gold)" }}>
                {statusLabel}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.32rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="glass-btn"
              onClick={onTriggerBamboo}
              title="Feed or play with bamboo!"
            >
              🎋 BAMBOO
            </button>
            <button
              type="button"
              className="glass-btn"
              onClick={onToggleQuietMode}
              title="Mute scroll pop-ups"
            >
              {quietMode ? "POPUPS: OFF" : "POPUPS: ON"}
            </button>
            <button type="button" className="glass-btn" onClick={toggleRoam}>
              {roaming ? "DOCK" : "ROAM"}
            </button>
            <button type="button" className="glass-btn" onClick={() => onToggleDrawer(false)}>
              ×
            </button>
          </div>
        </div>

        <div className="kuro-tabs">
          <button
            type="button"
            className={`kuro-tab${drawerTab === "chat" ? " active" : ""}`}
            onClick={() => onSwitchTab("chat")}
          >
            💬 Text Chat
          </button>
          <button
            type="button"
            className={`kuro-tab${drawerTab === "compose" ? " active" : ""}`}
            onClick={() => onSwitchTab("compose")}
          >
            ✉ Message Prakhar
          </button>
        </div>

        {drawerTab === "chat" ? (
          <>
            <div ref={chatBodyRef} className="kuro-chat-body">
              {messages.map((m) => (
                <div key={m.id} className={`kuro-msg ${m.role}`}>
                  {m.text}
                </div>
              ))}
            </div>

            <form className="kuro-input-row" onSubmit={handleChatSubmit}>
              <input
                className="lg-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask in English or 日本語..."
                autoComplete="off"
              />
              <button type="submit" className="accent-pill" disabled={chatLoading}>
                SEND
              </button>
            </form>
          </>
        ) : (
          <div className="kuro-compose-body active">
            <div className="mono" style={{ fontSize: "0.65rem", color: "var(--gold)" }}>
              AI-ASSISTED DIRECT DISPATCH TO PRAKHAR
            </div>
            <input
              className="lg-input"
              type="text"
              value={msgName}
              onChange={(e) => setMsgName(e.target.value)}
              placeholder="Your Name (e.g., Kenji Sato)"
            />
            <input
              className="lg-input"
              type="text"
              value={msgOrg}
              onChange={(e) => setMsgOrg(e.target.value)}
              placeholder="Company / Role (e.g., Engineering Manager, Tokyo)"
            />
            <input
              className="lg-input"
              type="email"
              value={msgEmail}
              onChange={(e) => setMsgEmail(e.target.value)}
              placeholder="Your Email (optional, for reply)"
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
              {[
                ["Summer 2027 Internship", "Summer 2027 Internship"],
                ["Japan Tech Role", "Japan Tech Role"],
                ["Project Collaboration", "Collaboration"],
                ["Quick Feedback", "Feedback"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className="kuro-fb-btn talk"
                  style={
                    msgIntent === value
                      ? { borderColor: "var(--accent)", color: "var(--accent)" }
                      : undefined
                  }
                  onClick={() => setMsgIntent(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              className="lg-input"
              rows={4}
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
              placeholder="Write rough notes or a full message..."
            />
            <button
              type="button"
              className="glass-btn"
              onClick={handlePolish}
              disabled={polishing}
              style={{
                width: "100%",
                padding: "0.55rem",
                color: "var(--gold)",
                borderColor: "var(--gold)",
              }}
            >
              {polishing ? "✨ AI Panda is polishing..." : "✨ Polish Message with AI Panda"}
            </button>
            <button
              type="button"
              className="accent-pill"
              onClick={handleSendDirectApi}
              disabled={sendingDirect}
              style={{ width: "100%", padding: "0.62rem" }}
            >
              {sendingDirect
                ? "Sending to FastAPI Inbox..."
                : "🚀 Send Direct to Prakhar (Instant API)"}
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <button
                type="button"
                className="glass-btn"
                onClick={() => handleDispatchExternal("email")}
                style={{ padding: "0.55rem" }}
              >
                Send via Email
              </button>
              <button
                type="button"
                className="glass-btn"
                onClick={() => handleDispatchExternal("whatsapp")}
                style={{ padding: "0.55rem" }}
              >
                Send via WhatsApp
              </button>
            </div>
            <button
              type="button"
              className="glass-btn"
              onClick={() => handleDispatchExternal("copy")}
              style={{ width: "100%", padding: "0.52rem" }}
            >
              Copy &amp; Log Dispatch
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
