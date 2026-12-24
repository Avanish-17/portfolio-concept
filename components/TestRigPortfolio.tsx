'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FILL_CONFIG,
  SECTION_ORDER,
  SECTIONS,
  SectionId,
  TOUR_DURATION,
  hud,
} from '@/lib/rig-math';
import {
  ControllerRigController,
  ProjectedLabel,
  createControllerRigScene,
} from '@/lib/controller-scene';

export default function TestRigPortfolio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rigRef = useRef<ControllerRigController | null>(null);

  // Playhead state `t` in 0..30s
  const [playhead, setPlayhead] = useState<number>(0);
  const playheadRef = useRef<number>(0);

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const isPausedRef = useRef<boolean>(false);

  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [runtimeSec, setRuntimeSec] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  // Display 06 toggles (manual toggle lasts until next section starts)
  const [labelsOn, setLabelsOn] = useState<boolean>(true);
  const [explodedOn, setExplodedOn] = useState<boolean>(false);
  const [wakeOn, setWakeOn] = useState<boolean>(true);
  const [turntableOn, setTurntableOn] = useState<boolean>(false);

  const displayRef = useRef({
    labels: true,
    exploded: false,
    wake: true,
    turntable: false,
  });

  // Projected 3D labels
  const [projectedLabels, setProjectedLabels] = useState<ProjectedLabel[]>([]);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 1280,
    h: 720,
  });

  // Orbit drag state
  const orbitRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetAzimuth: 0,
    targetElevation: 0,
    currentAzimuth: 0,
    currentElevation: 0,
    turntableAngle: 0,
  });

  // Track section transitions to reset temporary DISPLAY 06 overrides
  const prevSectionRef = useRef<SectionId>('HERO');

  // Sync displayRef
  useEffect(() => {
    displayRef.current = {
      labels: labelsOn,
      exploded: explodedOn,
      wake: wakeOn,
      turntable: turntableOn,
    };
  }, [labelsOn, explodedOn, wakeOn, turntableOn]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const setTimeDeterministic = useCallback((newT: number) => {
    const wrapped =
      newT >= TOUR_DURATION
        ? TOUR_DURATION
        : newT < 0
          ? 0
          : Number(newT.toFixed(3));
    playheadRef.current = wrapped;
    setPlayhead(wrapped);
  }, []);

  const jumpToSection = useCallback((sec: SectionId) => {
    const targetT = SECTIONS[sec].jumpTime;
    playheadRef.current = targetT;
    setPlayhead(targetT);
    // Reset manual display overrides on section change
    setExplodedOn(false);
    setTurntableOn(false);
    setWakeOn(true);
    setLabelsOn(true);
    orbitRef.current.targetAzimuth = 0;
    orbitRef.current.targetElevation = 0;
  }, []);

  // Initialize Reduced Motion preference & Runtime counter
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyMotionPreference = (matches: boolean) => {
      if (matches) {
        isPausedRef.current = true;
        setIsPaused(true);
        playheadRef.current = 3.0;
        setPlayhead(3.0);
        setTurntableOn(false);
      }
    };
    const initTimer = window.setTimeout(() => {
      applyMotionPreference(mq.matches);
    }, 0);
    const onMqChange = (ev: MediaQueryListEvent) => applyMotionPreference(ev.matches);
    mq.addEventListener('change', onMqChange);

    const startWall = performance.now();
    const interval = window.setInterval(() => {
      setRuntimeSec(Math.floor((performance.now() - startWall) / 1000));
    }, 1000);
    return () => {
      window.clearTimeout(initTimer);
      mq.removeEventListener('change', onMqChange);
      window.clearInterval(interval);
    };
  }, []);

  // Initialize Three.js WebGL scene & deterministic animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;

    let rig: ControllerRigController;
    try {
      rig = createControllerRigScene(canvas, w, h);
      rigRef.current = rig;
    } catch {
      window.setTimeout(() => setWebglFailed(true), 0);
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      setViewportSize({ w: nw, h: nh });
      rig.resize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;
    let lastClock = performance.now();
    let lastReactSync = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = rig.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync
        ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        : null;
      if (gl.flush) gl.flush();
      const poll = () => {
        if (disposed) return;
        const state =
          sync && gl.getSyncParameter
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : 1;
        if (sync && state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0.001, (now - lastClock) / 1000));
      lastClock = now;

      // Pause rendering when tab is hidden
      if (document.hidden) {
        timeoutId = window.setTimeout(tick, 250);
        return;
      }

      if (!isPausedRef.current) {
        let nextT = playheadRef.current + dt;
        if (nextT >= TOUR_DURATION) {
          nextT = nextT % TOUR_DURATION;
        }
        playheadRef.current = nextT;
      }

      const currentT = playheadRef.current;
      const currentTelemetry = hud(currentT);

      // Reset manual display toggles when entering a new section during playback
      if (currentTelemetry.section !== prevSectionRef.current) {
        prevSectionRef.current = currentTelemetry.section;
        displayRef.current.exploded = false;
        displayRef.current.turntable = false;
        setExplodedOn(false);
        setTurntableOn(false);
      }

      // Smooth orbit damping
      const dampFactor = 1 - Math.exp(-10 * dt);
      orbitRef.current.currentAzimuth +=
        (orbitRef.current.targetAzimuth - orbitRef.current.currentAzimuth) *
        dampFactor;
      orbitRef.current.currentElevation +=
        (orbitRef.current.targetElevation - orbitRef.current.currentElevation) *
        dampFactor;

      if (displayRef.current.turntable) {
        orbitRef.current.turntableAngle += dt * 0.95;
      } else {
        orbitRef.current.turntableAngle = 0;
      }

      const activeSectionDef = SECTIONS[currentTelemetry.section];
      const labels = rig.updateAtTime(
        currentT,
        {
          explodedOverride: displayRef.current.exploded,
          wakeOverride: displayRef.current.wake,
          turntableOverride: displayRef.current.turntable,
          orbitAzimuthOffset: orbitRef.current.currentAzimuth,
          orbitElevationOffset: orbitRef.current.currentElevation,
          turntableAngle: orbitRef.current.turntableAngle,
        },
        activeSectionDef.labels,
        window.innerWidth || 1280,
        window.innerHeight || 720
      );

      // Throttle React HUD state updates to ~15Hz so DOM stays snappy
      if (now - lastReactSync > 65 || isPausedRef.current) {
        lastReactSync = now;
        const cw = window.innerWidth || 1280;
        const ch = window.innerHeight || 720;
        setViewportSize((prev) =>
          prev.w === cw && prev.h === ch ? prev : { w: cw, h: ch }
        );
        setPlayhead(Number(currentT.toFixed(2)));
        setProjectedLabels(labels);
      }

      if (rig.isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      rig.dispose();
    };
  }, []);

  // Keyboard shortcuts: Space to pause, Left/Right arrows step sections, 1-5 jump to section
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        // Avoid hijacking space when focused on a button
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const currSec = hud(playheadRef.current).section;
        const idx = SECTION_ORDER.indexOf(currSec);
        const nextSec = SECTION_ORDER[(idx + 1) % SECTION_ORDER.length];
        jumpToSection(nextSec);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currSec = hud(playheadRef.current).section;
        const idx = SECTION_ORDER.indexOf(currSec);
        const prevSec =
          SECTION_ORDER[(idx - 1 + SECTION_ORDER.length) % SECTION_ORDER.length];
        jumpToSection(prevSec);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const num = parseInt(e.key, 10);
        // 1=ABOUT, 2=EXPERIENCE, 3=PROJECTS, 4=SKILLS, 5=CONTACT
        const targetSec = SECTION_ORDER[num];
        if (targetSec) jumpToSection(targetSec);
      } else if (e.key === '0') {
        jumpToSection('HERO');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [jumpToSection]);

  // Pointer orbit handlers on canvas
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.targetAzimuth -= dx * 0.0065;
    orbitRef.current.targetElevation = Math.max(
      -0.45,
      Math.min(0.65, orbitRef.current.targetElevation + dy * 0.0055)
    );
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    orbitRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Timeline rail scrubbing
  const railRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef<boolean>(false);

  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const el = railRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
      );
      setTimeDeterministic(ratio * TOUR_DURATION);
    },
    [setTimeDeterministic]
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(FILL_CONFIG.EMAIL);
    } catch {
      // Fallback copy if clipboard permission blocked in iframe
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const telemetry = useMemo(() => hud(playhead), [playhead]);
  const activeSection = SECTIONS[telemetry.section];

  // Build SVG path for FRAME 01 trace
  const { coralPoints, ghostPoints } = useMemo(() => {
    const w = 220;
    const h = 44;
    const mapY = (ms: number) => {
      const norm = (ms - 11) / 20;
      return Math.max(3, Math.min(h - 3, h - norm * h));
    };
    const cPts = telemetry.frameTrace
      .map((ms, idx) => `${((idx / 27) * w).toFixed(1)},${mapY(ms).toFixed(1)}`)
      .join(' ');
    const gPts = telemetry.ghostTrace
      .map((ms, idx) => `${((idx / 27) * w).toFixed(1)},${mapY(ms).toFixed(1)}`)
      .join(' ');
    return { coralPoints: cPts, ghostPoints: gPts };
  }, [telemetry.frameTrace, telemetry.ghostTrace]);

  const optionalProjects = useMemo(() => {
    return [FILL_CONFIG.PROJECT_SLOT_2, FILL_CONFIG.PROJECT_SLOT_3].filter(
      (p) => p.name && p.name.trim().length > 0 && !p.name.includes('[FILL]')
    );
  }, []);

  const formatRuntime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}s`;
  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none"
      data-section={telemetry.section}
      data-phase={telemetry.phase}
      data-paused={isPaused ? 'true' : 'false'}
    >
      {/* ====================================================================
          ACCESSIBLE SEMANTIC <main> FOR SCREEN READERS & SEARCH CRAWLERS
          ==================================================================== */}
      <main className={webglFailed ? 'relative z-40 p-8 overflow-y-auto h-full bg-[#f4f7fb]' : 'sr-only'}>
        {webglFailed && (
          <div className="mb-6 p-4 border border-[#d8e2ef] bg-white rounded text-[1.3rem] text-[#0f1b2d]">
            STATIC QA BENCH MODE — Interactive 3D WebGL viewport is unavailable on this device; displaying complete portfolio specifications below.
          </div>
        )}
        <h1>Avanish Anand Pathak — Test Rig PF-1 Portfolio</h1>
        <p>
          QA Engineer / Full-Stack Developer / Game Testing · Cloud Gaming QA · MERN · AI/ML · Location: Jabalpur, Madhya Pradesh
        </p>
        <section aria-label="About Avanish Anand Pathak">
          <h2>About — Avanish Anand Pathak</h2>
          <p>{SECTIONS.ABOUT.panelBody}</p>
          <p>
            Education: Bachelor of Technology, Computer Science, RGPV University (2022 – 2026).
          </p>
          <small>HUD VALUES ARE SIMULATED</small>
        </section>
        <section aria-label="Experience">
          <h2>Experience</h2>
          <ul>
            <li>
              <strong>GlobalStep</strong> — Test Engineer (Jul 2026 – Present). Perform functionality testing for a leading global streaming client&apos;s cloud gaming platform across web, cloud, TV, and mobile devices; execute test cycles and maintain test cases in TestRail; identify, log, and triage bugs in Jira.
            </li>
            <li>
              <strong>Mech Buddy</strong> — Graphic Designer &amp; UI/UX Designer Intern (Feb 2025). Designed intuitive UI/UX layouts, wireframes, and prototypes; created graphic assets, banners, and visual content; collaborated with developers and content teams.
            </li>
            <li>
              <strong>Mech Buddy</strong> — Content Editor Intern (Dec 2023). Created, edited, and optimized technical and educational content; conducted research and structured content for consistency.
            </li>
          </ul>
        </section>
        <section aria-label="Projects">
          <h2>Projects</h2>
          <article>
            <h3>AI-Powered Resume Analyzer &amp; Job Matcher</h3>
            <p>
              Node.js, Express.js, MongoDB, Redis, OpenAI API, Docker — Scalable MVC backend with resume parsing, job matching algorithm, AI-driven feedback for skill extraction/scoring, JWT authentication, Redis caching, MongoDB analytics, and Dockerized deployment.
            </p>
          </article>
          {optionalProjects.map((proj, idx) => (
            <article key={idx}>
              <h3>{proj.name}</h3>
              <p>
                {proj.stack} — {proj.description}
              </p>
            </article>
          ))}
        </section>
        <section aria-label="Skills">
          <h2>Skills &amp; Stack</h2>
          <p>
            Languages: Java, Python, JavaScript. Frameworks &amp; Libraries: FastAPI, React.js. Databases: MongoDB, MySQL. Backend Technologies: Node.js, Express.js, RESTful API, Figma, WebSockets, Microservice. DevOps &amp; Tools: Docker, Git, Postman, Docker Hub, AWS Basics, Git/GitHub. Core Competencies: Full-Stack Development, Data Structures &amp; Algorithms (DSA), API Integration, Backend Optimization. Libraries/ML: NumPy, Pandas, Scikit-learn, TensorFlow, PyTorch. Testing &amp; QA: Functionality Testing, Manual &amp; Regression Testing, Cross-Platform Testing, TestRail, Jira.
          </p>
        </section>
        <section aria-label="Contact">
          <h2>Contact</h2>
          <p>Phone: {FILL_CONFIG.PHONE}</p>
          <p>Email: {FILL_CONFIG.EMAIL}</p>
          <p>GitHub: {FILL_CONFIG.GITHUB_URL}</p>
          <p>LinkedIn: {FILL_CONFIG.LINKEDIN_URL}</p>
          <p>Resume PDF: {FILL_CONFIG.RESUME_PDF_URL}</p>
        </section>
      </main>

      {/* ====================================================================
          LAYER 1: FULL-VIEWPORT THREE.JS CANVAS
          ==================================================================== */}
      {!webglFailed && (
        <canvas
          ref={canvasRef}
          data-testid="rig-canvas"
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing z-0"
        />
      )}

      {/* ====================================================================
          LAYER 2: SVG LEADER LINES FOR 3D LABELS
          ==================================================================== */}
      {!webglFailed && labelsOn && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10 max-[820px]:hidden"
          viewBox={`0 0 ${viewportSize.w} ${viewportSize.h}`}
          aria-hidden="true"
        >
          {projectedLabels.map(
            (lbl) =>
              lbl.visible && (
                <g key={lbl.id}>
                  <polyline
                    points={`${lbl.anchorX.toFixed(1)},${lbl.anchorY.toFixed(1)} ${((lbl.anchorX + lbl.boxX) * 0.5).toFixed(1)},${lbl.boxY.toFixed(1)} ${lbl.boxX.toFixed(1)},${lbl.boxY.toFixed(1)}`}
                    fill="none"
                    stroke="#5b4bff"
                    strokeWidth="1.25"
                    strokeOpacity="0.82"
                  />
                  <circle
                    cx={lbl.anchorX}
                    cy={lbl.anchorY}
                    r="3.2"
                    fill="#5b4bff"
                  />
                  <circle
                    cx={lbl.anchorX}
                    cy={lbl.anchorY}
                    r="6"
                    fill="none"
                    stroke="#5b4bff"
                    strokeWidth="1"
                    strokeOpacity="0.45"
                  />
                </g>
              )
          )}
        </svg>
      )}

      {/* ====================================================================
          LAYER 3: FLOATING 3D CALLOUT LABELS
          ==================================================================== */}
      {!webglFailed && labelsOn && (
        <div
          className="absolute inset-0 pointer-events-none z-10 max-[820px]:hidden"
          aria-hidden="true"
        >
          {projectedLabels.map(
            (lbl) =>
              lbl.visible && (
                <div
                  key={lbl.id}
                  style={{
                    transform: `translate3d(${Math.round(lbl.boxX - 95)}px, ${Math.round(lbl.boxY - 22)}px, 0)`,
                  }}
                  className="absolute top-0 left-0 w-[19rem] px-[0.8rem] py-[0.45rem] bg-white/92 border border-[#5b4bff]/40 rounded-[0.35rem] shadow-xs"
                >
                  <div className="text-[1.0rem] font-semibold tracking-[0.08em] text-[#5b4bff] truncate">
                    {lbl.title}
                  </div>
                  <div className="text-[0.88rem] tracking-[0.04em] text-[#5b6f8a] truncate">
                    {lbl.sub}
                  </div>
                </div>
              )
          )}
        </div>
      )}

      {/* ====================================================================
          LAYER 4: INSTRUMENT DASHBOARD HUD
          ==================================================================== */}
      {!webglFailed && (
        <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-[1.4rem] max-[820px]:p-[1.0rem]">
          {/* TOP BAR REGION */}
          <header className="grid grid-cols-12 items-start gap-[1.2rem] pointer-events-auto">
            {/* Top Left + Brand Header (Cols 1-5 on desktop, full 12 cols on mobile) */}
            <div className="col-span-5 max-[820px]:col-span-12 flex items-start gap-[1.2rem]">
              {/* Indigo block 12.8×7rem with white line-drawn controller icon and PF-1 */}
              <div
                style={{ width: '12.8rem', height: '7rem' }}
                className="shrink-0 max-[820px]:!w-[8.2rem] max-[820px]:!h-[5.4rem] bg-[#5b4bff] text-white rounded-[0.55rem] flex flex-col items-center justify-center px-[1rem] py-[0.6rem] shadow-xs"
              >
                <svg
                  viewBox="0 0 64 34"
                  className="w-[4.8rem] h-[2.6rem] max-[820px]:w-[3.6rem] max-[820px]:h-[2.0rem] stroke-white fill-none"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 7 H48 C54 7 58 12 59 19 C60 26 55 30 50 30 C46 30 43 25 39 23 H25 C21 25 18 30 14 30 C9 30 4 26 5 19 C6 12 10 7 16 7 Z" />
                  <circle cx="22" cy="17" r="3.2" />
                  <circle cx="42" cy="15" r="2.2" />
                  <circle cx="46" cy="19" r="2.2" />
                  <path d="M14 14 H18 M16 12 V16" />
                </svg>
                <span className="mt-[0.3rem] text-[1.2rem] max-[820px]:text-[1.0rem] font-semibold tracking-[0.18em]">
                  PF-1
                </span>
              </div>

              {/* Header text & Resume Action */}
              <div className="flex flex-col justify-between min-w-0 flex-1 h-[7rem] max-[820px]:h-auto">
                <div className="text-[0.9rem] tracking-[0.1em] text-[#5b6f8a] font-medium truncate">
                  QA ENGINEER / FULL-STACK DEVELOPER / GAME TESTING
                </div>
                <div className="font-display font-bold text-[2.2rem] max-[820px]:text-[1.65rem] leading-[1.08] tracking-[-0.02em] text-[#0f1b2d] whitespace-nowrap truncate">
                  Avanish Anand <span className="text-[#5b4bff] font-bold">/</span> Pathak
                </div>
                <div className="flex items-center justify-between gap-[0.7rem] flex-wrap">
                  <div className="text-[0.92rem] tracking-[0.1em] text-[#0f1b2d] font-medium truncate">
                    CLOUD GAMING QA · MERN · AI/ML
                  </div>
                  <a
                    href={FILL_CONFIG.RESUME_PDF_URL}
                    download="Avanish_Anand_Pathak_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-[0.75rem] py-[0.26rem] text-[0.84rem] font-semibold tracking-[0.08em] text-[#5b4bff] bg-white/90 border border-[#5b4bff]/40 rounded-[0.35rem] hover:bg-[#5b4bff] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#5b4bff] whitespace-nowrap shrink-0"
                  >
                    DOWNLOAD RESUME
                  </a>
                </div>
              </div>
            </div>

            {/* Top Centre: TEST LOAD meter of 50 cells (Cols 6-9) */}
            <div className="col-span-4 max-[820px]:hidden hud-card px-[1.2rem] py-[0.8rem] flex flex-col justify-between h-[7rem]">
              <div className="flex items-center justify-between text-[0.95rem] tracking-[0.12em]">
                <span className="font-semibold text-[#0f1b2d]">TEST LOAD</span>
                <span className="text-[#5b6f8a]">
                  {telemetry.testLoadCells} / 50 CELLS
                </span>
              </div>
              <div
                className="grid gap-[0.18rem] my-[0.4rem]"
                style={{ gridTemplateColumns: 'repeat(50, minmax(0, 1fr))' }}
                aria-label={`Test load ${telemetry.testLoadCells} of 50 cells`}
              >
                {Array.from({ length: 50 }).map((_, idx) => {
                  const active = idx < telemetry.testLoadCells;
                  const cellColor = !active
                    ? '#d8e2ef'
                    : idx < 24
                      ? '#0f1b2d'
                      : idx < 39
                        ? '#5b4bff'
                        : '#ff5a3c';
                  return (
                    <span
                      key={idx}
                      style={{ backgroundColor: cellColor }}
                      className="h-[1.3rem] rounded-[0.1rem]"
                    />
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[0.88rem] tracking-[0.14em]">
                <span
                  className={
                    telemetry.testLoadMode === 'IDLE'
                      ? 'text-[#0f1b2d] font-semibold'
                      : 'text-[#a4b3c8]'
                  }
                >
                  IDLE
                </span>
                <span className="text-[#a4b3c8]">/</span>
                <span
                  className={
                    telemetry.testLoadMode === 'SMOKE'
                      ? 'text-[#5b4bff] font-semibold'
                      : 'text-[#a4b3c8]'
                  }
                >
                  SMOKE
                </span>
                <span className="text-[#a4b3c8]">/</span>
                <span
                  className={
                    telemetry.testLoadMode === 'REGRESSION'
                      ? 'text-[#ff5a3c] font-semibold'
                      : 'text-[#a4b3c8]'
                  }
                >
                  REGRESSION
                </span>
              </div>
            </div>

            {/* Top Right: BUILD PF-1.0, RUNTIME, STATUS, LOCATION PUNE · IN (Cols 10-12, hidden below 820px) */}
            <div className="col-span-3 max-[820px]:hidden hud-card px-[1.2rem] py-[0.8rem] h-[7rem] flex flex-col justify-between text-[0.95rem] tracking-[0.09em]">
              <div className="flex items-center justify-between">
                <span className="text-[#5b6f8a]">BUILD</span>
                <span className="font-semibold text-[#0f1b2d]">BUILD PF-1.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5b6f8a]">RUNTIME</span>
                <span className="font-semibold text-[#0f1b2d]">
                  {formatRuntime(runtimeSec)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5b6f8a]">STATUS</span>
                <span className="inline-flex items-center gap-[0.45rem] font-semibold text-[#0f1b2d]">
                  <span
                    className="w-[0.65rem] h-[0.65rem] rounded-full inline-block"
                    style={{
                      backgroundColor: telemetry.streamOk ? '#16a37f' : '#ff5a3c',
                    }}
                  />
                  {telemetry.streamOk ? 'PASS' : 'DEGRADED'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5b6f8a]">LOCATION</span>
                <span className="font-semibold text-[#0f1b2d]">JABALPUR · IN</span>
              </div>
            </div>
          </header>

          {/* MIDDLE REGION: LEFT COLUMN (3 CARDS) + CENTRE VIEWPORT + RIGHT COLUMN (4 CARDS) */}
          <div className="flex-1 grid grid-cols-12 gap-[1.2rem] my-[0.9rem] min-h-0 items-stretch">
            {/* LEFT COLUMN: FRAME 01, TEST RUN 02, STACK 03 (Hidden below 820px) */}
            <aside
              aria-label="Telemetry and stack metrics"
              className="col-span-3 max-[820px]:hidden flex flex-col justify-between gap-[0.85rem] pointer-events-auto min-h-0"
            >
              {/* CARD 1: FRAME 01 */}
              <div className="hud-card p-[1.05rem] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em]">
                  <span className="font-semibold text-[#0f1b2d]">FRAME 01</span>
                  <span
                    className="font-semibold"
                    style={{
                      color: telemetry.streamOk ? '#16a37f' : '#ff5a3c',
                    }}
                  >
                    {telemetry.streamLabel}
                  </span>
                </div>

                {/* Live frame-time trace (coral line + lagging grey ghost) */}
                <div className="my-[0.55rem] bg-[#f4f7fb] border border-[#d8e2ef] rounded-[0.35rem] p-[0.4rem]">
                  <svg
                    viewBox="0 0 220 44"
                    className="w-full h-[3.6rem] overflow-visible"
                    aria-label="Frame time trace graph"
                  >
                    <line
                      x1="0"
                      y1="22"
                      x2="220"
                      y2="22"
                      stroke="#d8e2ef"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <polyline
                      fill="none"
                      stroke="#a4b3c8"
                      strokeWidth="1.4"
                      points={ghostPoints}
                    />
                    <polyline
                      fill="none"
                      stroke="#ff5a3c"
                      strokeWidth="1.9"
                      points={coralPoints}
                    />
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-[0.8rem]">
                  <div>
                    <div className="text-[0.84rem] tracking-[0.1em] text-[#5b6f8a]">
                      FRAME RATE
                    </div>
                    <div className="font-display font-bold text-[1.9rem] leading-none text-[#0f1b2d] mt-[0.15rem]">
                      {telemetry.fps}{' '}
                      <span className="text-[1.0rem] font-normal text-[#5b6f8a]">
                        FPS
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[0.84rem] tracking-[0.1em] text-[#5b6f8a]">
                      STREAM LATENCY
                    </div>
                    <div className="font-display font-bold text-[1.9rem] leading-none text-[#0f1b2d] mt-[0.15rem]">
                      {telemetry.latencyMs.toFixed(1)}{' '}
                      <span className="text-[1.0rem] font-normal text-[#5b6f8a]">
                        MS
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: TEST RUN 02 */}
              <div className="hud-card p-[1.05rem] flex-1 flex flex-col justify-between min-h-0">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em]">
                  <span className="font-semibold text-[#0f1b2d]">
                    TEST RUN 02
                  </span>
                  <span className="text-[#5b6f8a]">SUITE · {telemetry.section}</span>
                </div>

                <div className="flex items-baseline justify-between my-[0.35rem]">
                  <div
                    data-testid="pass-rate-value"
                    className="font-display font-bold text-[2.6rem] leading-none text-[#0f1b2d]"
                  >
                    {telemetry.passRate}%
                  </div>
                  <div className="flex items-center gap-[0.6rem] text-[0.84rem] tracking-[0.06em]">
                    <span className="text-[#16a37f] font-semibold">
                      PASS {telemetry.passCount}
                    </span>
                    <span className="text-[#ff5a3c] font-semibold">
                      FAIL {telemetry.failCount}
                    </span>
                    <span className="text-[#5b6f8a] font-semibold">
                      BLK {telemetry.blockedCount}
                    </span>
                  </div>
                </div>

                {/* 10 cells */}
                <div className="grid grid-cols-10 gap-[0.28rem] mb-[0.55rem]">
                  {telemetry.testRunCells.map((cell, idx) => (
                    <div
                      key={idx}
                      className="h-[0.9rem] rounded-[0.15rem]"
                      style={{
                        backgroundColor:
                          cell === 'PASS'
                            ? '#16a37f'
                            : cell === 'FAIL'
                              ? '#ff5a3c'
                              : '#d8e2ef',
                      }}
                    />
                  ))}
                </div>

                {/* Mini list of the 3 most recent QA findings for current section */}
                <div className="space-y-[0.38rem] border-t border-[#d8e2ef] pt-[0.5rem]">
                  {activeSection.qaFindings.map((bug) => (
                    <div
                      key={bug.id}
                      className="flex items-start gap-[0.45rem] text-[0.84rem] leading-[1.25]"
                    >
                      <span
                        className="shrink-0 font-semibold"
                        style={{
                          color:
                            bug.severity === 'PASS'
                              ? '#16a37f'
                              : bug.severity === 'FAIL'
                                ? '#ff5a3c'
                                : '#5b6f8a',
                        }}
                      >
                        [{bug.severity}]
                      </span>
                      <span className="text-[#0f1b2d] line-clamp-2">
                        {bug.summary}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CARD 3: STACK 03 */}
              <div className="hud-card p-[1.05rem] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em] mb-[0.45rem]">
                  <span className="font-semibold text-[#0f1b2d]">STACK 03</span>
                  <span className="text-[#5b6f8a]">STACK LEVELS</span>
                </div>
                <div className="space-y-[0.36rem]">
                  {Object.entries(FILL_CONFIG.STACK_LEVELS).map(
                    ([skill, level]) => (
                      <div
                        key={skill}
                        className="grid grid-cols-12 items-center gap-[0.4rem] text-[0.84rem]"
                      >
                        <span className="col-span-4 font-medium text-[#0f1b2d] truncate">
                          {skill}
                        </span>
                        <div className="col-span-6 h-[0.55rem] bg-[#e6edf6] rounded-[0.12rem] overflow-hidden">
                          <div
                            className="h-full bg-[#5b4bff]"
                            style={{ width: `${Math.max(0, Math.min(100, level))}%` }}
                          />
                        </div>
                        <span className="col-span-2 text-right text-[#5b6f8a]">
                          {level}%
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </aside>

            {/* CENTRE COLUMN: LOWER-LEFT SECTION INDICATOR & DETAIL PANEL */}
            <div className="col-span-6 max-[820px]:col-span-12 flex flex-col justify-end pointer-events-none min-h-0">
              <div className="w-full max-w-[45rem] max-[820px]:max-w-full pointer-events-auto">
                {/* Section Title & Detail Panel (animated by clip-path wipe, max 60 words + links) */}
                <div
                  key={activeSection.id}
                  className="hud-card panel-wipe p-[1.15rem]"
                >
                  {/* Lower left of centre: CURRENT SECTION, section name in large indigo Inter 700, and detail line */}
                  <div className="pb-[0.65rem] mb-[0.65rem] border-b border-[#d8e2ef]">
                    <div className="text-[0.88rem] font-semibold tracking-[0.16em] text-[#5b6f8a]">
                      CURRENT SECTION · {activeSection.kicker}
                    </div>
                    <div className="flex items-baseline justify-between gap-[0.8rem] flex-wrap mt-[0.1rem]">
                      <div
                        data-testid="current-section-heading"
                        className="font-display font-bold text-[2.8rem] max-[820px]:text-[2.1rem] leading-[1.05] tracking-[-0.02em] text-[#5b4bff]"
                      >
                        {activeSection.title}
                      </div>
                      <div className="text-[0.95rem] text-[#0f1b2d] font-medium">
                        {activeSection.detailLine}
                      </div>
                    </div>
                  </div>

                  <p className="text-[1.0rem] leading-[1.5] text-[#0f1b2d] m-0">
                    {activeSection.panelBody}
                  </p>

                  {/* Optional Project Slots 2 & 3 if filled */}
                  {activeSection.id === 'PROJECTS' &&
                    optionalProjects.length > 0 && (
                      <div className="mt-[0.7rem] pt-[0.6rem] border-t border-[#d8e2ef] space-y-[0.4rem]">
                        {optionalProjects.map((proj, idx) => (
                          <div key={idx} className="text-[0.92rem]">
                            <span className="font-semibold text-[#0f1b2d]">
                              {proj.name}
                            </span>{' '}
                            — <span className="text-[#5b6f8a]">{proj.description}</span>{' '}
                            <span className="text-[#5b4bff]">[{proj.stack}]</span>
                          </div>
                        ))}
                      </div>
                    )}

                  {/* Contact Section Links & Copy Email Button */}
                  {activeSection.id === 'CONTACT' && (
                    <div className="mt-[0.85rem] pt-[0.75rem] border-t border-[#d8e2ef] space-y-[0.55rem]">
                      <div className="flex flex-wrap items-center gap-[0.6rem]">
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="px-[0.95rem] py-[0.42rem] text-[0.92rem] font-semibold tracking-[0.08em] bg-[#5b4bff] text-white rounded-[0.35rem] hover:bg-[#493ae8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0f1b2d]"
                        >
                          {copiedEmail ? 'COPIED' : 'COPY EMAIL'}
                        </button>
                        <a
                          href={FILL_CONFIG.GITHUB_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-[0.85rem] py-[0.42rem] text-[0.92rem] font-medium text-[#0f1b2d] bg-[#f4f7fb] border border-[#d8e2ef] rounded-[0.35rem] hover:border-[#5b4bff] transition-colors"
                        >
                          GITHUB ↗
                        </a>
                        <a
                          href={FILL_CONFIG.LINKEDIN_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-[0.85rem] py-[0.42rem] text-[0.92rem] font-medium text-[#0f1b2d] bg-[#f4f7fb] border border-[#d8e2ef] rounded-[0.35rem] hover:border-[#5b4bff] transition-colors"
                        >
                          LINKEDIN ↗
                        </a>
                        <a
                          href={FILL_CONFIG.RESUME_PDF_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-[0.85rem] py-[0.42rem] text-[0.92rem] font-medium text-[#0f1b2d] bg-[#f4f7fb] border border-[#d8e2ef] rounded-[0.35rem] hover:border-[#5b4bff] transition-colors"
                        >
                          RESUME PDF ↗
                        </a>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-[0.6rem] text-[0.84rem] text-[#5b6f8a]">
                        <span>{FILL_CONFIG.EMAIL}</span>
                        <span>{FILL_CONFIG.PHONE}</span>
                      </div>
                    </div>
                  )}

                  {/* Tiny footer note on the About panel: HUD VALUES ARE SIMULATED */}
                  {activeSection.footerNote && (
                    <div className="mt-[0.6rem] pt-[0.45rem] border-t border-[#d8e2ef] text-[0.82rem] tracking-[0.14em] text-[#5b6f8a]">
                      {activeSection.footerNote}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PROFILE 04, SECTIONS 05, DISPLAY 06, CHECKLIST 07 */}
            <aside
              aria-label="Rig controls and assembly checklist"
              className="col-span-3 max-[820px]:col-span-12 flex flex-col justify-between gap-[0.85rem] pointer-events-auto min-h-0"
            >
              {/* CARD 4: PROFILE 04 (Hidden below 820px) */}
              <div className="hud-card p-[1.0rem] max-[820px]:hidden">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em] mb-[0.5rem]">
                  <span className="font-semibold text-[#0f1b2d]">
                    PROFILE 04
                  </span>
                  <span className="text-[#5b6f8a]">
                    ATTITUDE {telemetry.attitudePitch}° / {telemetry.attitudeRoll}°
                  </span>
                </div>
                <div className="flex items-center gap-[1.0rem]">
                  {/* Attitude dial (horizon) */}
                  <div className="w-[5.2rem] h-[5.2rem] shrink-0 rounded-full border border-[#d8e2ef] bg-[#f4f7fb] flex items-center justify-center relative overflow-hidden">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-full h-full"
                      aria-label="Attitude horizon indicator"
                    >
                      <g
                        transform={`rotate(${telemetry.attitudeRoll} 32 32) translate(0 ${Math.max(-12, Math.min(12, telemetry.attitudePitch * 0.4))})`}
                      >
                        <rect
                          x="-16"
                          y="32"
                          width="96"
                          height="48"
                          fill="#e6edf6"
                        />
                        <line
                          x1="4"
                          y1="32"
                          x2="60"
                          y2="32"
                          stroke="#5b4bff"
                          strokeWidth="1.8"
                        />
                        <line
                          x1="22"
                          y1="24"
                          x2="42"
                          y2="24"
                          stroke="#a4b3c8"
                          strokeWidth="1"
                        />
                        <line
                          x1="22"
                          y1="40"
                          x2="42"
                          y2="40"
                          stroke="#a4b3c8"
                          strokeWidth="1"
                        />
                      </g>
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        fill="none"
                        stroke="#0f1b2d"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                      />
                      <circle cx="32" cy="32" r="2.2" fill="#5b4bff" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1 text-[0.86rem] space-y-[0.18rem]">
                    <div className="font-display font-bold text-[1.12rem] text-[#0f1b2d] truncate">
                      Avanish Anand Pathak
                    </div>
                    <div className="text-[#5b6f8a] truncate">
                      Test Engineer · GlobalStep
                    </div>
                    <div className="text-[#0f1b2d] truncate">
                      LOC: Jabalpur, MP (RGPV &apos;26)
                    </div>
                    <div className="text-[#5b4bff] font-medium truncate">
                      TEL: {FILL_CONFIG.PHONE}
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 5: SECTIONS 05 (Visible on all viewports; horizontal strip on mobile) */}
              <nav
                aria-label="Portfolio sections"
                className="hud-card p-[1.0rem] max-[820px]:p-[0.55rem]"
              >
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em] mb-[0.5rem] max-[820px]:hidden">
                  <span className="font-semibold text-[#0f1b2d]">
                    SECTIONS 05
                  </span>
                  <span className="text-[#5b6f8a]">KEYS 1–5</span>
                </div>
                <div className="grid grid-cols-2 gap-[0.42rem] max-[820px]:flex max-[820px]:overflow-x-auto">
                  {SECTION_ORDER.map((sec) => {
                    const isActive = telemetry.section === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => jumpToSection(sec)}
                        className={`px-[0.8rem] py-[0.48rem] rounded-[0.35rem] text-[0.9rem] font-semibold tracking-[0.08em] text-left transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#5b4bff] ${
                          isActive
                            ? 'bg-[#5b4bff] text-white'
                            : 'bg-[#f4f7fb] text-[#0f1b2d] hover:border-[#5b4bff] border border-[#d8e2ef]'
                        }`}
                      >
                        {sec}
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* CARD 6: DISPLAY 06 (Hidden below 820px) */}
              <div className="hud-card p-[1.0rem] max-[820px]:hidden">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em] mb-[0.5rem]">
                  <span className="font-semibold text-[#0f1b2d]">
                    DISPLAY 06
                  </span>
                  <span className="text-[#5b6f8a]">VIEWPORT OVERRIDES</span>
                </div>
                <div className="grid grid-cols-2 gap-[0.42rem]">
                  <button
                    type="button"
                    aria-pressed={labelsOn}
                    onClick={() => setLabelsOn((v) => !v)}
                    className={`px-[0.75rem] py-[0.42rem] rounded-[0.35rem] text-[0.86rem] font-semibold tracking-[0.08em] flex items-center justify-between cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#5b4bff] ${
                      labelsOn
                        ? 'bg-[#0f1b2d] text-white border-[#0f1b2d]'
                        : 'bg-[#f4f7fb] text-[#5b6f8a] border-[#d8e2ef]'
                    }`}
                  >
                    <span>LABELS</span>
                    <span>{labelsOn ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={explodedOn}
                    onClick={() => setExplodedOn((v) => !v)}
                    className={`px-[0.75rem] py-[0.42rem] rounded-[0.35rem] text-[0.86rem] font-semibold tracking-[0.08em] flex items-center justify-between cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#5b4bff] ${
                      explodedOn
                        ? 'bg-[#5b4bff] text-white border-[#5b4bff]'
                        : 'bg-[#f4f7fb] text-[#5b6f8a] border-[#d8e2ef]'
                    }`}
                  >
                    <span>EXPLODED</span>
                    <span>{explodedOn ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={wakeOn}
                    onClick={() => setWakeOn((v) => !v)}
                    className={`px-[0.75rem] py-[0.42rem] rounded-[0.35rem] text-[0.86rem] font-semibold tracking-[0.08em] flex items-center justify-between cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#5b4bff] ${
                      wakeOn
                        ? 'bg-[#0f1b2d] text-white border-[#0f1b2d]'
                        : 'bg-[#f4f7fb] text-[#5b6f8a] border-[#d8e2ef]'
                    }`}
                  >
                    <span>WAKE</span>
                    <span>{wakeOn ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={turntableOn}
                    onClick={() => setTurntableOn((v) => !v)}
                    className={`px-[0.75rem] py-[0.42rem] rounded-[0.35rem] text-[0.86rem] font-semibold tracking-[0.08em] flex items-center justify-between cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#5b4bff] ${
                      turntableOn
                        ? 'bg-[#5b4bff] text-white border-[#5b4bff]'
                        : 'bg-[#f4f7fb] text-[#5b6f8a] border-[#d8e2ef]'
                    }`}
                  >
                    <span>TURNTABLE</span>
                    <span>{turntableOn ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              {/* CARD 7: CHECKLIST 07 (Hidden below 820px) */}
              <div className="hud-card p-[1.0rem] max-[820px]:hidden">
                <div className="flex items-center justify-between text-[0.92rem] tracking-[0.12em] mb-[0.45rem]">
                  <span className="font-semibold text-[#0f1b2d]">
                    CHECKLIST 07
                  </span>
                  <span className="text-[#5b6f8a]">6 ASSEMBLIES</span>
                </div>
                <div className="space-y-[0.32rem]">
                  {telemetry.checklist.map((item) => {
                    const isPass = item.status === 'PASS';
                    const isDisassembled = item.status === 'DISASSEMBLED';
                    const isActive = item.status === 'ACTIVE';
                    return (
                      <button
                        key={item.part}
                        type="button"
                        onClick={() => jumpToSection(item.section)}
                        className="w-full flex items-center justify-between px-[0.6rem] py-[0.28rem] rounded-[0.28rem] bg-[#f4f7fb] hover:bg-[#e6edf6] transition-colors text-[0.84rem] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5b4bff]"
                      >
                        <span className="font-semibold text-[#0f1b2d]">
                          {item.part}{' '}
                          <span className="text-[#5b6f8a] font-normal">
                            · {item.section}
                          </span>
                        </span>
                        <span
                          data-testid={`checklist-${item.part}`}
                          className="font-semibold tracking-[0.06em]"
                          style={{
                            color: isDisassembled
                              ? '#ff5a3c'
                              : isPass
                                ? '#16a37f'
                                : isActive
                                  ? '#5b4bff'
                                  : '#5b6f8a',
                          }}
                        >
                          {item.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>

          {/* BOTTOM REGION: LOG 08 CARD + FOOTER */}
          <footer className="flex flex-col gap-[0.55rem] pointer-events-auto">
            {/* LOG 08 Card */}
            <div className="hud-card px-[1.2rem] py-[0.65rem] flex items-center gap-[1.0rem] max-w-[78rem] w-full mx-auto">
              <span className="text-[0.92rem] font-semibold tracking-[0.12em] text-[#0f1b2d] shrink-0 max-[820px]:hidden">
                LOG 08
              </span>

              {/* Round indigo pause/play button */}
              <button
                type="button"
                aria-label={isPaused ? 'Play tour' : 'Pause tour'}
                onClick={() => setIsPaused((p) => !p)}
                className="w-[2.8rem] h-[2.8rem] rounded-full bg-[#5b4bff] text-white flex items-center justify-center shrink-0 hover:bg-[#493ae8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0f1b2d]"
              >
                {isPaused ? (
                  <svg
                    viewBox="0 0 16 16"
                    className="w-[1.2rem] h-[1.2rem] fill-current ml-[0.1rem]"
                  >
                    <path d="M4 3 L13 8 L4 13 Z" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 16 16"
                    className="w-[1.2rem] h-[1.2rem] fill-current"
                  >
                    <rect x="3.5" y="3" width="3" height="10" />
                    <rect x="9.5" y="3" width="3" height="10" />
                  </svg>
                )}
              </button>

              <span className="text-[0.86rem] font-semibold tracking-[0.12em] text-[#5b6f8a] shrink-0">
                START
              </span>

              {/* Interactive Scrubbing Rail with tick marks */}
              <div
                ref={railRef}
                role="slider"
                tabIndex={0}
                aria-label="Tour timeline scrubber"
                aria-valuemin={0}
                aria-valuemax={TOUR_DURATION}
                aria-valuenow={Number(playhead.toFixed(1))}
                onPointerDown={(e) => {
                  scrubbingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scrubFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!scrubbingRef.current) return;
                  scrubFromClientX(e.clientX);
                }}
                onPointerUp={(e) => {
                  scrubbingRef.current = false;
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.stopPropagation();
                    setTimeDeterministic(Math.min(TOUR_DURATION, playhead + 0.5));
                  } else if (e.key === 'ArrowLeft') {
                    e.stopPropagation();
                    setTimeDeterministic(Math.max(0, playhead - 0.5));
                  }
                }}
                className="relative flex-1 h-[2.2rem] flex items-center cursor-pointer select-none min-w-[8rem]"
              >
                {/* Base track */}
                <div className="w-full h-[0.35rem] bg-[#d8e2ef] rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-[#5b4bff]"
                    style={{
                      width: `${(playhead / TOUR_DURATION) * 100}%`,
                    }}
                  />
                </div>

                {/* Keyframe section tick marks */}
                {[0, 3, 4, 9, 14, 19, 24, 27, 29, 30].map((tickT) => (
                  <span
                    key={tickT}
                    style={{ left: `${(tickT / TOUR_DURATION) * 100}%` }}
                    className="absolute top-1/2 -translate-y-1/2 w-[0.15rem] h-[0.9rem] bg-[#5b6f8a]/50 pointer-events-none"
                  />
                ))}

                {/* Playhead handle */}
                <div
                  style={{ left: `${(playhead / TOUR_DURATION) * 100}%` }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1.1rem] h-[1.1rem] rounded-full bg-[#5b4bff] border-2 border-white shadow-xs pointer-events-none"
                />
              </div>

              <span className="text-[0.86rem] font-semibold tracking-[0.12em] text-[#5b6f8a] shrink-0">
                SHIP
              </span>

              {/* Indigo message, timecode, and 5 SECTIONS */}
              <div className="flex items-center gap-[1.0rem] text-[0.92rem] tracking-[0.08em] shrink-0">
                <span
                  data-testid="log-message"
                  className="font-semibold text-[#5b4bff] max-[820px]:hidden"
                >
                  {telemetry.logMessage}
                </span>
                <span
                  data-testid="log-timecode"
                  className="text-[#0f1b2d] font-medium"
                >
                  {telemetry.timecode}
                </span>
                <span className="text-[#5b6f8a] max-[820px]:hidden">
                  5 SECTIONS
                </span>
              </div>
            </div>

            {/* Footer line */}
            <div className="flex items-center justify-between text-[0.86rem] tracking-[0.14em] text-[#5b6f8a] px-[0.4rem]">
              <span className="truncate">
                PORTFOLIO · PROCEDURAL MODEL · 1 CONTROLLER · 5 SECTIONS
              </span>
              <span className="shrink-0 ml-2">AVANISH ANAND PATHAK · 2026 //////</span>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
