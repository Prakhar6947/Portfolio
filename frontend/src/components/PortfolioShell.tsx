"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTER_NOTES, type PandaEmotion, type ProjectItem } from "@/data/portfolio";
import {
  DEFAULT_TELEMETRY_SNAPSHOT,
  fetchBackendHealth,
  fetchTelemetryData,
  type HealthResponse,
  type TelemetrySnapshot,
} from "@/lib/api";
import { AtelierSection } from "./AtelierSection";
import { BackgroundCanvas2D } from "./BackgroundCanvas2D";
import {
  BackgroundCanvas3D,
  type PointerTracker,
  type ThemeMode,
  type WaveMode,
} from "./BackgroundCanvas3D";
import { ChronicleSection } from "./ChronicleSection";
import { CommandPalette } from "./CommandPalette";
import { ContactSection } from "./ContactSection";
import { FloatingNavbar } from "./FloatingNavbar";
import { InspectHud } from "./InspectHud";
import { MonographModal } from "./MonographModal";
import { NavDrawer } from "./NavDrawer";
import { PandaAssistant, type PandaPopupState } from "./PandaAssistant";
import { ResumeModal } from "./ResumeModal";
import { StackSection } from "./StackSection";
import { TelemetrySection } from "./TelemetrySection";
import { WorksSection } from "./WorksSection";

export function PortfolioShell() {
  const [theme, setTheme] = useState<ThemeMode>("aizome");
  const [ecoMode, setEcoMode] = useState(false);
  const [inspect3D, setInspect3D] = useState(false);
  const [waveMode, setWaveMode] = useState<WaveMode>("silk");
  const [turbulence, setTurbulence] = useState(1.0);
  const [elevation, setElevation] = useState(1.0);
  const [shockwaveSignal, setShockwaveSignal] = useState({ nx: 0, ny: 0, seq: 0 });

  const [activeSection, setActiveSection] = useState("atelier");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  const [pandaEmotion, setPandaEmotion] = useState<PandaEmotion>("idle");
  const [pandaDrawerOpen, setPandaDrawerOpen] = useState(false);
  const [pandaDrawerTab, setPandaDrawerTab] = useState<"chat" | "compose">("chat");
  const [quietMode, setQuietMode] = useState(false);
  const [popupState, setPopupState] = useState<PandaPopupState>({
    visible: false,
    tag: "🐼 PANDA · AI GUIDE",
    text: "",
    showFeedback: true,
  });

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(DEFAULT_TELEMETRY_SNAPSHOT);
  const [syncingTelemetry, setSyncingTelemetry] = useState(false);
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null);

  const [toastMsg, setToastMsg] = useState("COPIED");
  const [toastVisible, setToastVisible] = useState(false);

  const pointerRef = useRef<PointerTracker>({
    x: 600,
    y: 400,
    targetCard: null,
  });
  const scrollFillRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ignoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bambooToggleRef = useRef(false);
  const seenSectionsRef = useRef<Set<string>>(new Set(["atelier"]));

  const stateGuardRef = useRef({ quietMode, pandaDrawerOpen, inspect3D });
  stateGuardRef.current = { quietMode, pandaDrawerOpen, inspect3D };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2200);
  }, []);

  const copyText = useCallback(
    (text: string, msg: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch {
          // ignore
        }
        document.body.removeChild(ta);
      }
      showToast(msg);
    },
    [showToast]
  );

  // Sync HTML attributes & body classes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle("eco-mode", ecoMode);
  }, [ecoMode]);

  useEffect(() => {
    document.body.classList.toggle("inspect-3d", inspect3D);
  }, [inspect3D]);

  useEffect(() => {
    const anyModal = Boolean(selectedProject || navDrawerOpen || resumeOpen);
    document.body.classList.toggle("modal-open", anyModal);
  }, [selectedProject, navDrawerOpen, resumeOpen]);

  // Unified passive pointer listener
  useEffect(() => {
    pointerRef.current.x = window.innerWidth * 0.5;
    pointerRef.current.y = window.innerHeight * 0.5;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.targetCard = (e.target as HTMLElement | null)?.closest(
        ".lg-panel, .lg-interactive"
      ) as HTMLElement | null;
    };
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => document.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Top scroll progress rail
  useEffect(() => {
    const onScroll = () => {
      if (!scrollFillRef.current) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollFillRef.current.style.width = `${Math.min(100, (window.scrollY / max) * 100)}%`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hidePandaPopup = useCallback((resetTag = true) => {
    if (ignoreTimerRef.current) clearTimeout(ignoreTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setPopupState((prev) => ({
      ...prev,
      visible: false,
      tag: resetTag ? "🐼 PANDA · AI GUIDE" : prev.tag,
    }));
  }, []);

  const showPandaPopup = useCallback(
    (text: string, emo: PandaEmotion = "curious", showFeedback = true) => {
      const g = stateGuardRef.current;
      if (g.quietMode || g.pandaDrawerOpen || g.inspect3D) return;
      if (ignoreTimerRef.current) clearTimeout(ignoreTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

      setPandaEmotion(emo);
      setPopupState({
        visible: true,
        tag: "🐼 PANDA · AI GUIDE",
        text,
        showFeedback,
      });

      if (showFeedback) {
        ignoreTimerRef.current = setTimeout(() => {
          setPandaEmotion("ignored");
          setPopupState({
            visible: true,
            tag: "🐼 PANDA · POUTING",
            text: "Hmph... ignored! I'll just go munch my bamboo over here then 🎋 Tap me whenever you want a tour!",
            showFeedback: false,
          });
          hideTimerRef.current = setTimeout(() => {
            hidePandaPopup(true);
            setPandaEmotion("eating");
          }, 3800);
        }, 10000);
      }
    },
    [hidePandaPopup]
  );

  const handlePopupFeedback = useCallback(
    (type: "agree" | "disagree") => {
      if (ignoreTimerRef.current) clearTimeout(ignoreTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (type === "agree") {
        setPandaEmotion("playing");
        setPopupState((prev) => ({
          ...prev,
          text: "Yay!! *happy bamboo twirl* 🎋 Tap me anytime for a deep-dive into Prakhar’s architecture!",
          showFeedback: false,
        }));
      } else {
        setPandaEmotion("disagree");
        setPopupState((prev) => ({
          ...prev,
          text: "Ooh spicy take! *adjusts glasses* Let’s debate it in chat — tell me what you’d build differently!",
          showFeedback: false,
        }));
      }
      hideTimerRef.current = setTimeout(() => hidePandaPopup(true), 3600);
    },
    [hidePandaPopup]
  );

  // IntersectionObserver for scroll-spy and contextual chapter notes
  useEffect(() => {
    const ids = ["atelier", "works", "telemetry", "chronicle", "stack", "contact"];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.id;
          setActiveSection(id);
          const note = CHAPTER_NOTES[id];
          if (note && !seenSectionsRef.current.has(id)) {
            seenSectionsRef.current.add(id);
            showPandaPopup(note.text, note.emo, true);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [showPandaPopup]);

  // Keyboard shortcuts (⌘K & ESC)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setSelectedProject(null);
        setResumeOpen(false);
        setNavDrawerOpen(false);
        setInspect3D(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Initial telemetry, backend health check, and Panda greeting
  const syncTelemetry = useCallback(
    async (manual: boolean) => {
      setSyncingTelemetry(true);
      try {
        const data = await fetchTelemetryData(manual);
        setTelemetry(data);
        if (manual) showToast("LIVE TELEMETRY & 2026 CALENDAR SYNCED");
      } finally {
        setSyncingTelemetry(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    void syncTelemetry(false);
    void fetchBackendHealth().then((h) => setBackendHealth(h));

    let t2: ReturnType<typeof setTimeout> | undefined;
    const t1 = setTimeout(() => {
      setPandaEmotion("greeting");
      t2 = setTimeout(() => setPandaEmotion("eating"), 2600);
    }, 120);
    return () => {
      clearTimeout(t1);
      if (t2) clearTimeout(t2);
    };
  }, [syncTelemetry]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "aizome" ? "urushi" : "aizome"));
  }, []);

  const togglePerf = useCallback(() => {
    setEcoMode((prev) => {
      const next = !prev;
      showToast(next ? "ECO MODE ENABLED (ULTRA-LIGHT)" : "HD MODE ENABLED (60 FPS)");
      return next;
    });
  }, [showToast]);

  const handleAutoEco = useCallback(() => {
    setEcoMode((prev) => {
      if (prev) return prev;
      showToast("ECO MODE ENABLED (ULTRA-LIGHT)");
      return true;
    });
  }, [showToast]);

  const triggerBambooMoment = useCallback(() => {
    const mode: PandaEmotion = bambooToggleRef.current ? "playing" : "eating";
    bambooToggleRef.current = !bambooToggleRef.current;
    setPandaEmotion(mode);
    showToast(
      mode === "eating"
        ? "🐼 CRUNCH! PANDA IS EATING BAMBOO 🎋"
        : "🐼 WHEEE! PANDA IS TWIRLING BAMBOO 🎋"
    );
  }, [showToast]);

  const openPanda = useCallback(
    (open: boolean, tab?: "chat" | "compose") => {
      setPandaDrawerOpen(open);
      if (open) {
        hidePandaPopup(true);
        if (tab) setPandaDrawerTab(tab);
        setPandaEmotion("happy");
      }
    },
    [hidePandaPopup]
  );

  return (
    <>
      <BackgroundCanvas3D
        theme={theme}
        ecoMode={ecoMode}
        inspect3D={inspect3D}
        waveMode={waveMode}
        turbulence={turbulence}
        elevation={elevation}
        shockwaveSignal={shockwaveSignal}
        pointerRef={pointerRef}
        onAutoEco={handleAutoEco}
      />

      <BackgroundCanvas2D theme={theme} ecoMode={ecoMode} pointerRef={pointerRef} />

      <div className="washi-grain" aria-hidden="true" />

      <div className="scroll-rail" aria-hidden="true">
        <div ref={scrollFillRef} className="scroll-rail-fill" />
      </div>

      <InspectHud
        waveMode={waveMode}
        turbulence={turbulence}
        elevation={elevation}
        onSetWaveMode={(mode) => {
          setWaveMode(mode);
          showToast(`3D MODE: ${mode.toUpperCase()}`);
        }}
        onSetTurbulence={setTurbulence}
        onSetElevation={setElevation}
        onPulseWave={() => setShockwaveSignal((s) => ({ nx: 0, ny: 0, seq: s.seq + 1 }))}
        onExit={() => setInspect3D(false)}
      />

      <FloatingNavbar
        activeSection={activeSection}
        theme={theme}
        ecoMode={ecoMode}
        onOpenCmd={() => setCmdOpen(true)}
        onToggleTheme={toggleTheme}
        onTogglePerf={togglePerf}
        onInspect3D={() => setInspect3D(true)}
        onOpenPanda={() => openPanda(true, "chat")}
        onOpenNavDrawer={() => setNavDrawerOpen(true)}
      />

      <main className="site-shell">
        <AtelierSection
          telemetry={telemetry}
          onOpenPandaChat={() => openPanda(true, "chat")}
          onOpenPandaCompose={() => openPanda(true, "compose")}
          onOpenResume={() => setResumeOpen(true)}
        />

        <div className="crystal-divider">
          <svg viewBox="0 0 1200 18" fill="none">
            <path d="M0 9 L460 9 L482 3 L504 15 L526 9 L1200 9" stroke="#DDB66B" strokeOpacity="0.38" strokeWidth="1" />
          </svg>
        </div>

        <WorksSection onOpenProject={setSelectedProject} onPandaEmotion={setPandaEmotion} />

        <div className="crystal-divider">
          <svg viewBox="0 0 1200 18" fill="none">
            <path d="M0 9 L720 9 L742 3 L764 15 L786 9 L1200 9" stroke="#DDB66B" strokeOpacity="0.38" strokeWidth="1" />
          </svg>
        </div>

        <TelemetrySection
          telemetry={telemetry}
          syncing={syncingTelemetry}
          onSync={() => void syncTelemetry(true)}
        />

        <div className="crystal-divider">
          <svg viewBox="0 0 1200 18" fill="none">
            <path d="M0 9 L310 9 L332 15 L354 3 L376 9 L1200 9" stroke="#DDB66B" strokeOpacity="0.38" strokeWidth="1" />
          </svg>
        </div>

        <ChronicleSection />

        <div className="crystal-divider">
          <svg viewBox="0 0 1200 18" fill="none">
            <path d="M0 9 L580 9 L602 3 L624 15 L646 9 L1200 9" stroke="#DDB66B" strokeOpacity="0.38" strokeWidth="1" />
          </svg>
        </div>

        <StackSection onOpenProject={setSelectedProject} />

        <div className="crystal-divider">
          <svg viewBox="0 0 1200 18" fill="none">
            <path d="M0 9 L880 9 L902 15 L924 3 L946 9 L1200 9" stroke="#DDB66B" strokeOpacity="0.38" strokeWidth="1" />
          </svg>
        </div>

        <ContactSection
          onCopy={copyText}
          onOpenCompose={() => openPanda(true, "compose")}
          onOpenResume={() => setResumeOpen(true)}
        />
      </main>

      <PandaAssistant
        emotion={pandaEmotion}
        onSetEmotion={setPandaEmotion}
        drawerOpen={pandaDrawerOpen}
        drawerTab={pandaDrawerTab}
        onToggleDrawer={openPanda}
        onSwitchTab={setPandaDrawerTab}
        quietMode={quietMode}
        onToggleQuietMode={() => {
          setQuietMode((prev) => {
            const next = !prev;
            if (next) hidePandaPopup(true);
            return next;
          });
        }}
        popupState={popupState}
        onHidePopup={hidePandaPopup}
        onPopupFeedback={handlePopupFeedback}
        onTriggerBamboo={triggerBambooMoment}
        onOpenProject={setSelectedProject}
        onCopy={copyText}
        onToast={showToast}
        backendHealth={backendHealth}
        pointerRef={pointerRef}
      />

      <MonographModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <NavDrawer
        open={navDrawerOpen}
        onClose={() => setNavDrawerOpen(false)}
        onToggleTheme={toggleTheme}
        onInspect3D={() => setInspect3D(true)}
        onOpenCompose={() => openPanda(true, "compose")}
      />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenProject={setSelectedProject}
        onInspect3D={() => setInspect3D(true)}
        onOpenPandaChat={() => openPanda(true, "chat")}
        onOpenPandaCompose={() => openPanda(true, "compose")}
        onTriggerBamboo={triggerBambooMoment}
        onToggleTheme={toggleTheme}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      <div className={`toast${toastVisible ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );
}
