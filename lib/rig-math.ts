// ============================================================================
// CONTACT & PORTFOLIO CONFIGURATION (populated from Avanish_resume_updated.pdf)
// ============================================================================
export const FILL_CONFIG = {
  EMAIL: 'avanishanandpathak17@gmail.com',
  PHONE: '+91-7879353714',
  GITHUB_URL: 'https://github.com/Avanish-17',
  LINKEDIN_URL: 'https://www.linkedin.com/in/avanishanandpathak',
  RESUME_PDF_URL: '/assets/aistudio/Avanish_resume_updated_6b871451.pdf',
  AVAILABILITY: 'Jabalpur, MP · GlobalStep',
  // Simulated HUD display bars for the QA bench telemetry card
  STACK_LEVELS: {
    'JS/NODE': 88,
    REACT: 86,
    MONGO: 82,
    PYTHON: 76,
    DOCKER: 74,
    FIGMA: 80,
    TESTING: 94,
    JAVA: 68,
  } as Record<string, number>,
  // Optional project slots 2 and 3. Empty slots stay hidden.
  PROJECT_SLOT_2: {
    name: 'Project Management Backend System',
    description:
      'Scalable MVC REST API with JWT/bcrypt RBAC, project creation, task assignment, status tracking, and Dockerized deployment.',
    stack: 'Node.js, Express.js, MongoDB, Docker',
    link: '',
  },
  PROJECT_SLOT_3: {
    name: '',
    description: '',
    stack: '',
    link: '',
  },
};

export type SectionId =
  | 'HERO'
  | 'ABOUT'
  | 'EXPERIENCE'
  | 'PROJECTS'
  | 'SKILLS'
  | 'CONTACT';

export type TourPhase =
  | 'HERO'
  | 'HERO HOLD'
  | 'ABOUT'
  | 'EXPERIENCE'
  | 'PROJECTS'
  | 'SKILLS'
  | 'CONTACT'
  | 'TEARDOWN'
  | 'REASSEMBLY';

export type ChecklistStatus =
  | 'STANDBY'
  | 'ACTIVE'
  | 'INSPECTED'
  | 'DISASSEMBLED'
  | 'PASS';

export interface ChecklistItem {
  part: 'SHELL' | 'BOARD' | 'STICKS' | 'BUTTONS' | 'CABLE' | 'BATTERY';
  section: SectionId;
  status: ChecklistStatus;
}

export interface QaFinding {
  id: string;
  severity: 'PASS' | 'FAIL' | 'BLOCKED';
  summary: string;
}

export interface LabelAnchorDef {
  id: string;
  title: string;
  sub: string;
  anchorKey:
    | 'bodyCenter'
    | 'topShell'
    | 'bottomShell'
    | 'glassWindow'
    | 'batteryUnit'
    | 'chipGlobalStep'
    | 'chipMechBuddy'
    | 'pcbTraces'
    | 'ledCluster'
    | 'stickLeft'
    | 'stickRight'
    | 'btnCluster'
    | 'dpadCluster'
    | 'usbPlug'
    | 'cableSleeve';
  screenOffset: [number, number];
}

export interface SectionContent {
  id: SectionId;
  jumpTime: number;
  title: string;
  kicker: string;
  detailLine: string;
  panelBody: string;
  footerNote?: string;
  labels: LabelAnchorDef[];
  qaFindings: QaFinding[];
}

export const SECTIONS: Record<SectionId, SectionContent> = {
  HERO: {
    id: 'HERO',
    jumpTime: 3.0,
    title: 'HERO',
    kicker: 'UNIT PF-1 · CLOUD GAMING QA BENCH',
    detailLine:
      'Procedural controller test rig. Scrub the 30s timeline or select any assembly.',
    panelBody:
      'Avanish Anand Pathak — Test Engineer at GlobalStep with hands-on experience in functionality, regression, and cross-platform cloud gaming QA using TestRail and Jira, complemented by full-stack MERN, Python, and FastAPI skills.',
    labels: [
      {
        id: 'lbl-hero-1',
        title: 'AVANISH ANAND PATHAK',
        sub: 'TEST ENGINEER · FULL-STACK DEV',
        anchorKey: 'bodyCenter',
        screenOffset: [-150, -95],
      },
      {
        id: 'lbl-hero-2',
        title: 'GLOBALSTEP',
        sub: 'WEB · CLOUD · TV · MOBILE QA',
        anchorKey: 'topShell',
        screenOffset: [145, -80],
      },
      {
        id: 'lbl-hero-3',
        title: 'MERN · FASTAPI · ML',
        sub: 'B.TECH CS · RGPV 2022–2026',
        anchorKey: 'stickLeft',
        screenOffset: [-155, 75],
      },
    ],
    qaFindings: [
      {
        id: 'QA-101',
        severity: 'PASS',
        summary: 'Controller rig PF-1 cold boot & input polling baseline verified',
      },
      {
        id: 'QA-102',
        severity: 'PASS',
        summary: 'Cloud stream handshake & telemetry overlay sync within 16.6ms',
      },
      {
        id: 'QA-103',
        severity: 'PASS',
        summary: 'Deterministic playhead scrub verified across 0.0s–30.0s range',
      },
    ],
  },
  ABOUT: {
    id: 'ABOUT',
    jumpTime: 4.0,
    title: 'ABOUT',
    kicker: 'ASSEMBLY 01 · CLAMSHELL ENCLOSURE',
    detailLine:
      'Test Engineer on cloud gaming platforms & B.Tech CS graduate (RGPV, 2022–2026).',
    panelBody:
      'Test Engineer with hands-on experience in functionality, regression, and cross-platform testing for cloud gaming applications, using TestRail and Jira. Complemented by full-stack development skills (MERN, Python, FastAPI) and a UI/UX design background, focused on building AI-driven, production-ready applications.',
    footerNote: 'HUD VALUES ARE SIMULATED',
    labels: [
      {
        id: 'lbl-about-1',
        title: 'AVANISH ANAND PATHAK',
        sub: 'TEST ENGINEER · B.TECH CS',
        anchorKey: 'topShell',
        screenOffset: [-155, -90],
      },
      {
        id: 'lbl-about-2',
        title: 'B.TECH CS · 2022–2026',
        sub: 'RGPV UNIVERSITY · JABALPUR',
        anchorKey: 'glassWindow',
        screenOffset: [145, -85],
      },
      {
        id: 'lbl-about-3',
        title: 'QA TOOLCHAIN',
        sub: 'TESTRAIL · JIRA · CROSS-PLATFORM',
        anchorKey: 'bottomShell',
        screenOffset: [-150, 85],
      },
      {
        id: 'lbl-about-4',
        title: 'DEV + AI FOCUS',
        sub: 'MERN · PYTHON · FASTAPI · UI/UX',
        anchorKey: 'batteryUnit',
        screenOffset: [150, 75],
      },
    ],
    qaFindings: [
      {
        id: 'QA-201',
        severity: 'PASS',
        summary: 'B.Tech Computer Science deliverables verified (RGPV 2022–2026)',
      },
      {
        id: 'QA-202',
        severity: 'PASS',
        summary: 'Cross-platform input mapping validated across web, cloud, TV & mobile',
      },
      {
        id: 'QA-203',
        severity: 'FAIL',
        summary: 'Edge-case focus trap reproduced during rapid overlay toggle under load',
      },
    ],
  },
  EXPERIENCE: {
    id: 'EXPERIENCE',
    jumpTime: 9.0,
    title: 'EXPERIENCE',
    kicker: 'ASSEMBLY 02 · MAIN LOGIC BOARD & SILICON',
    detailLine:
      'GlobalStep (Jul 2026–Present) · Mech Buddy (Dec 2023, Feb 2025).',
    panelBody:
      'Test Engineer at GlobalStep (Jul 2026–Present): functionality testing for a cloud gaming platform across web, cloud, TV, and mobile; test cycles and case maintenance in TestRail; bug logging and triage in Jira. Earlier at Mech Buddy: Graphic & UI/UX Designer Intern (Feb 2025) and Content Editor Intern (Dec 2023).',
    labels: [
      {
        id: 'lbl-exp-1',
        title: 'GLOBALSTEP',
        sub: 'TEST ENGINEER · JUL 2026–PRESENT',
        anchorKey: 'chipGlobalStep',
        screenOffset: [-165, -85],
      },
      {
        id: 'lbl-exp-2',
        title: 'MECH BUDDY',
        sub: 'GRAPHIC & UI/UX · FEB 2025',
        anchorKey: 'chipMechBuddy',
        screenOffset: [155, -80],
      },
      {
        id: 'lbl-exp-3',
        title: 'MECH BUDDY',
        sub: 'CONTENT EDITOR · DEC 2023',
        anchorKey: 'pcbTraces',
        screenOffset: [-155, 85],
      },
      {
        id: 'lbl-exp-4',
        title: 'QA WORKFLOW',
        sub: 'TESTRAIL · JIRA · CROSS-PLATFORM',
        anchorKey: 'ledCluster',
        screenOffset: [155, 80],
      },
    ],
    qaFindings: [
      {
        id: 'QA-301',
        severity: 'PASS',
        summary: 'TestRail cycles executed across web, cloud, TV & mobile builds',
      },
      {
        id: 'QA-302',
        severity: 'FAIL',
        summary: 'Regression pass logged desync issue in Jira for pre-release triage',
      },
      {
        id: 'QA-303',
        severity: 'PASS',
        summary: 'Test case suite updated & maintained across cross-platform flows',
      },
    ],
  },
  PROJECTS: {
    id: 'PROJECTS',
    jumpTime: 14.0,
    title: 'PROJECTS',
    kicker: 'ASSEMBLY 03 · DUAL HALL-EFFECT THUMBSTICKS',
    detailLine:
      'Resume Analyzer & Job Matcher · Project Management Backend System.',
    panelBody:
      'AI-Powered Resume Analyzer & Job Matcher (Node.js, Express.js, MongoDB, Redis, OpenAI API, Docker): scalable MVC backend with resume parsing, job matching, AI feedback scoring, JWT auth, Redis caching, and MongoDB analytics.',
    labels: [
      {
        id: 'lbl-proj-1',
        title: 'RESUME ANALYZER & JOB MATCHER',
        sub: 'NODE · MONGO · REDIS · OPENAI · DOCKER',
        anchorKey: 'stickLeft',
        screenOffset: [-170, -90],
      },
      {
        id: 'lbl-proj-2',
        title: 'PROJECT MGMT BACKEND',
        sub: 'NODE · EXPRESS · MONGO · RBAC · DOCKER',
        anchorKey: 'stickRight',
        screenOffset: [160, -80],
      },
      {
        id: 'lbl-proj-3',
        title: 'MVC & CONTAINER DEPLOY',
        sub: 'JWT · BCRYPT · REDIS CACHE · DOCKER',
        anchorKey: 'bodyCenter',
        screenOffset: [150, 80],
      },
    ],
    qaFindings: [
      {
        id: 'QA-401',
        severity: 'PASS',
        summary: 'Redis cache layer & MongoDB analytics verified on MVC backend',
      },
      {
        id: 'QA-402',
        severity: 'PASS',
        summary: 'JWT + bcrypt RBAC & Dockerized deployment checks passing',
      },
      {
        id: 'QA-403',
        severity: 'BLOCKED',
        summary: 'Rate-limit fallback queued when upstream OpenAI API quota saturates',
      },
    ],
  },
  SKILLS: {
    id: 'SKILLS',
    jumpTime: 19.0,
    title: 'SKILLS',
    kicker: 'ASSEMBLY 04 · ACTUATION CLUSTER & D-PAD',
    detailLine:
      'Java, Python, JS · React, FastAPI, Node, Express · MongoDB, MySQL · Docker, TestRail, Jira.',
    panelBody:
      'Languages: Java, Python, JavaScript. Frameworks & Backend: FastAPI, React.js, Node.js, Express.js, REST API, WebSockets, Microservice, Figma. Data & DevOps: MongoDB, MySQL, Docker, Git/GitHub, Postman, Docker Hub, AWS Basics. ML & QA: NumPy, Pandas, Scikit-learn, TensorFlow, PyTorch, TestRail, Jira.',
    labels: [
      {
        id: 'lbl-skill-1',
        title: 'LANGUAGES & FRAMEWORKS',
        sub: 'JAVA · PYTHON · JS · REACT · FASTAPI',
        anchorKey: 'btnCluster',
        screenOffset: [165, -85],
      },
      {
        id: 'lbl-skill-2',
        title: 'DATA, DEVOPS & DESIGN',
        sub: 'MONGO · MYSQL · DOCKER · AWS · FIGMA',
        anchorKey: 'dpadCluster',
        screenOffset: [-165, -85],
      },
      {
        id: 'lbl-skill-3',
        title: 'ML & CORE CS',
        sub: 'NUMPY · PANDAS · SKLEARN · TF · PYTORCH',
        anchorKey: 'pcbTraces',
        screenOffset: [-155, 85],
      },
      {
        id: 'lbl-skill-4',
        title: 'TESTING & QA',
        sub: 'TESTRAIL · JIRA · CROSS-PLATFORM · DSA',
        anchorKey: 'topShell',
        screenOffset: [155, 80],
      },
    ],
    qaFindings: [
      {
        id: 'QA-501',
        severity: 'PASS',
        summary: 'RESTful API & WebSocket contracts verified across Postman suites',
      },
      {
        id: 'QA-502',
        severity: 'PASS',
        summary: 'React.js UI flows & Figma design prototypes aligned cleanly',
      },
      {
        id: 'QA-503',
        severity: 'PASS',
        summary: 'Cross-platform manual & regression passes tracked in TestRail/Jira',
      },
    ],
  },
  CONTACT: {
    id: 'CONTACT',
    jumpTime: 24.0,
    title: 'CONTACT',
    kicker: 'ASSEMBLY 05 · TELEMETRY LINK & USB-C BUS',
    detailLine:
      'Jabalpur, Madhya Pradesh · +91-7879353714 · Email, GitHub, LinkedIn & Resume PDF.',
    panelBody:
      'Available to connect on QA engineering, cloud gaming testing, or full-stack backend roles. Copy my email, browse repositories on GitHub, connect on LinkedIn, or view and download my updated resume PDF below.',
    labels: [
      {
        id: 'lbl-con-1',
        title: 'USB-C TELEMETRY BUS',
        sub: 'EMAIL · GITHUB · LINKEDIN · RESUME',
        anchorKey: 'usbPlug',
        screenOffset: [-160, -85],
      },
      {
        id: 'lbl-con-2',
        title: 'JABALPUR · MP, IN',
        sub: '+91-7879353714 · RGPV 2022–2026',
        anchorKey: 'cableSleeve',
        screenOffset: [160, -75],
      },
    ],
    qaFindings: [
      {
        id: 'QA-601',
        severity: 'PASS',
        summary: 'USB-C 3-stage telescoping harness deployed & port flap unlocked',
      },
      {
        id: 'QA-602',
        severity: 'PASS',
        summary: 'Resume PDF asset linked & clipboard copy handler verified',
      },
      {
        id: 'QA-603',
        severity: 'PASS',
        summary: 'Full 30s teardown & reassembly cycle ready for ship sign-off',
      },
    ],
  },
};

export const SECTION_ORDER: SectionId[] = [
  'HERO',
  'ABOUT',
  'EXPERIENCE',
  'PROJECTS',
  'SKILLS',
  'CONTACT',
];

export const TOUR_DURATION = 30.0;

// Smoothstep utility
export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface TourPose {
  t: number;
  phase: TourPhase;
  section: SectionId;
  // Whole controller body transform
  bodyY: number;
  bodyRotX: number;
  bodyRotY: number;
  bodyRotZ: number;
  // Clamshell top shell
  topShellLift: number;
  topShellTilt: number;
  bottomShellDrop: number;
  // Glass window
  glassLift: number;
  // Circuit board & chips
  boardSlideZ: number;
  boardLiftY: number;
  boardTiltX: number;
  chipsLiftY: number;
  // Thumbsticks
  sticksRiseY: number;
  sticksSpinY: number;
  // Buttons & D-pad
  faceButtonsPopY: number;
  faceButtonsSpread: number;
  dpadSplitSpread: number;
  dpadPopY: number;
  // USB-C Cable & port flap
  cableExtendZ: number;
  portFlapAngle: number;
  // Battery
  batterySlideX: number;
  // Screws unscrew
  screwsExplode: number;
  // Global teardown radial scatter
  teardownScatter: number;
  // Wake particle trail intensity
  wakeActive: number;
  // Camera spherical coordinates
  camAzimuth: number;
  camElevation: number;
  camDistance: number;
  camTargetY: number;
  camTargetZ: number;
}

interface KeyframeRow {
  t: number;
  bodyY: number;
  bodyRotX: number;
  bodyRotY: number;
  bodyRotZ: number;
  topShellLift: number;
  topShellTilt: number;
  bottomShellDrop: number;
  glassLift: number;
  boardSlideZ: number;
  boardLiftY: number;
  boardTiltX: number;
  chipsLiftY: number;
  sticksRiseY: number;
  sticksSpinY: number;
  faceButtonsPopY: number;
  faceButtonsSpread: number;
  dpadSplitSpread: number;
  dpadPopY: number;
  cableExtendZ: number;
  portFlapAngle: number;
  batterySlideX: number;
  screwsExplode: number;
  teardownScatter: number;
  wakeActive: number;
  camAzimuth: number;
  camElevation: number;
  camDistance: number;
  camTargetY: number;
  camTargetZ: number;
}

// ============================================================================
// TR KEYFRAME TABLE (0–30 s looping tour, interpolated via smoothstep)
// ============================================================================
export const TR: KeyframeRow[] = [
  // 0s: HERO start — controller rises from below, rotating gently, wake on
  {
    t: 0,
    bodyY: -0.35,
    bodyRotX: 0.28,
    bodyRotY: -0.65,
    bodyRotZ: -0.08,
    topShellLift: 0,
    topShellTilt: 0,
    bottomShellDrop: 0,
    glassLift: 0,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0.15,
    portFlapAngle: 0.2,
    batterySlideX: 0,
    screwsExplode: 0,
    teardownScatter: 0,
    wakeActive: 1,
    camAzimuth: 0.42,
    camElevation: 0.36,
    camDistance: 9.8,
    camTargetY: -0.18,
    camTargetZ: 0,
  },
  // 3s: HERO HOLD — settles, camera wide
  {
    t: 3,
    bodyY: 0.22,
    bodyRotX: 0.2,
    bodyRotY: -0.25,
    bodyRotZ: 0.0,
    topShellLift: 0,
    topShellTilt: 0,
    bottomShellDrop: 0,
    glassLift: 0,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0.1,
    portFlapAngle: 0.1,
    batterySlideX: 0,
    screwsExplode: 0,
    teardownScatter: 0,
    wakeActive: 1,
    camAzimuth: 0.28,
    camElevation: 0.35,
    camDistance: 9.2,
    camTargetY: -0.15,
    camTargetZ: 0.0,
  },
  // 3.9s: End of HERO HOLD
  {
    t: 3.9,
    bodyY: 0.24,
    bodyRotX: 0.2,
    bodyRotY: -0.2,
    bodyRotZ: 0.0,
    topShellLift: 0,
    topShellTilt: 0,
    bottomShellDrop: 0,
    glassLift: 0,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0.05,
    portFlapAngle: 0,
    batterySlideX: 0,
    screwsExplode: 0,
    teardownScatter: 0,
    wakeActive: 0.8,
    camAzimuth: 0.24,
    camElevation: 0.35,
    camDistance: 9.0,
    camTargetY: -0.15,
    camTargetZ: 0.0,
  },
  // 5.2s: ABOUT — Top shell lifts like a clamshell, camera pushes in
  {
    t: 5.2,
    bodyY: 0.22,
    bodyRotX: 0.22,
    bodyRotY: 0.28,
    bodyRotZ: 0.0,
    topShellLift: 0.68,
    topShellTilt: -0.58,
    bottomShellDrop: -0.22,
    glassLift: 0.38,
    boardSlideZ: 0,
    boardLiftY: 0.05,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0.35,
    screwsExplode: 0.25,
    teardownScatter: 0,
    wakeActive: 0.3,
    camAzimuth: -0.32,
    camElevation: 0.4,
    camDistance: 8.4,
    camTargetY: 0.02,
    camTargetZ: 0.0,
  },
  // 8.6s: ABOUT hold end
  {
    t: 8.6,
    bodyY: 0.24,
    bodyRotX: 0.22,
    bodyRotY: 0.36,
    bodyRotZ: 0.0,
    topShellLift: 0.72,
    topShellTilt: -0.62,
    bottomShellDrop: -0.24,
    glassLift: 0.42,
    boardSlideZ: 0,
    boardLiftY: 0.06,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0.4,
    screwsExplode: 0.28,
    teardownScatter: 0,
    wakeActive: 0.2,
    camAzimuth: -0.38,
    camElevation: 0.42,
    camDistance: 8.3,
    camTargetY: 0.02,
    camTargetZ: 0.0,
  },
  // 10.2s: EXPERIENCE — Circuit board slides out and tilts; two chips lift off (GLOBALSTEP & MECH BUDDY)
  {
    t: 10.2,
    bodyY: 0.2,
    bodyRotX: 0.26,
    bodyRotY: -0.35,
    bodyRotZ: 0.0,
    topShellLift: 0.85,
    topShellTilt: -0.65,
    bottomShellDrop: -0.35,
    glassLift: 0.55,
    boardSlideZ: 0.95,
    boardLiftY: 0.22,
    boardTiltX: 0.32,
    chipsLiftY: 0.48,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0.2,
    screwsExplode: 0.35,
    teardownScatter: 0,
    wakeActive: 0.2,
    camAzimuth: 0.45,
    camElevation: 0.46,
    camDistance: 8.4,
    camTargetY: 0.0,
    camTargetZ: 0.35,
  },
  // 13.6s: EXPERIENCE hold end
  {
    t: 13.6,
    bodyY: 0.22,
    bodyRotX: 0.28,
    bodyRotY: -0.42,
    bodyRotZ: 0.0,
    topShellLift: 0.85,
    topShellTilt: -0.65,
    bottomShellDrop: -0.35,
    glassLift: 0.55,
    boardSlideZ: 1.0,
    boardLiftY: 0.24,
    boardTiltX: 0.35,
    chipsLiftY: 0.52,
    sticksRiseY: 0,
    sticksSpinY: 0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0.2,
    screwsExplode: 0.35,
    teardownScatter: 0,
    wakeActive: 0.2,
    camAzimuth: 0.52,
    camElevation: 0.48,
    camDistance: 8.3,
    camTargetY: 0.0,
    camTargetZ: 0.38,
  },
  // 15.2s: PROJECTS — Both thumbsticks unscrew and rise
  {
    t: 15.2,
    bodyY: 0.16,
    bodyRotX: 0.2,
    bodyRotY: 0.15,
    bodyRotZ: 0.0,
    topShellLift: 0.25,
    topShellTilt: -0.2,
    bottomShellDrop: -0.15,
    glassLift: 0.18,
    boardSlideZ: 0.2,
    boardLiftY: 0.05,
    boardTiltX: 0.05,
    chipsLiftY: 0.1,
    sticksRiseY: 0.92,
    sticksSpinY: Math.PI * 2.5,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0,
    screwsExplode: 0.2,
    teardownScatter: 0,
    wakeActive: 0.25,
    camAzimuth: -0.18,
    camElevation: 0.35,
    camDistance: 8.5,
    camTargetY: 0.12,
    camTargetZ: 0.1,
  },
  // 18.6s: PROJECTS hold end
  {
    t: 18.6,
    bodyY: 0.18,
    bodyRotX: 0.22,
    bodyRotY: 0.24,
    bodyRotZ: 0.0,
    topShellLift: 0.25,
    topShellTilt: -0.2,
    bottomShellDrop: -0.15,
    glassLift: 0.18,
    boardSlideZ: 0.2,
    boardLiftY: 0.05,
    boardTiltX: 0.05,
    chipsLiftY: 0.1,
    sticksRiseY: 0.98,
    sticksSpinY: Math.PI * 4.0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0,
    screwsExplode: 0.2,
    teardownScatter: 0,
    wakeActive: 0.25,
    camAzimuth: -0.24,
    camElevation: 0.36,
    camDistance: 8.4,
    camTargetY: 0.14,
    camTargetZ: 0.1,
  },
  // 20.2s: SKILLS — Button cluster pops out as 4 keycaps (JS, REACT, NODE, PY) & D-pad splits into 4 arrows (DOCKER, GIT, MONGO, FIGMA)
  {
    t: 20.2,
    bodyY: 0.16,
    bodyRotX: 0.32,
    bodyRotY: -0.12,
    bodyRotZ: 0.0,
    topShellLift: 0.18,
    topShellTilt: -0.12,
    bottomShellDrop: -0.1,
    glassLift: 0.22,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0.15,
    sticksSpinY: Math.PI * 4.0,
    faceButtonsPopY: 0.72,
    faceButtonsSpread: 0.42,
    dpadSplitSpread: 0.45,
    dpadPopY: 0.68,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0,
    screwsExplode: 0.3,
    teardownScatter: 0,
    wakeActive: 0.3,
    camAzimuth: 0.12,
    camElevation: 0.48,
    camDistance: 8.6,
    camTargetY: 0.1,
    camTargetZ: 0.0,
  },
  // 23.6s: SKILLS hold end
  {
    t: 23.6,
    bodyY: 0.18,
    bodyRotX: 0.34,
    bodyRotY: -0.04,
    bodyRotZ: 0.0,
    topShellLift: 0.18,
    topShellTilt: -0.12,
    bottomShellDrop: -0.1,
    glassLift: 0.24,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0.15,
    sticksSpinY: Math.PI * 4.0,
    faceButtonsPopY: 0.78,
    faceButtonsSpread: 0.46,
    dpadSplitSpread: 0.48,
    dpadPopY: 0.72,
    cableExtendZ: 0,
    portFlapAngle: 0,
    batterySlideX: 0,
    screwsExplode: 0.3,
    teardownScatter: 0,
    wakeActive: 0.35,
    camAzimuth: 0.06,
    camElevation: 0.5,
    camDistance: 8.5,
    camTargetY: 0.12,
    camTargetZ: 0.0,
  },
  // 24.8s: CONTACT — Camera drops low, USB-C cable telescopes out, port flaps open
  {
    t: 24.8,
    bodyY: 0.22,
    bodyRotX: -0.08,
    bodyRotY: Math.PI * 0.78,
    bodyRotZ: 0.0,
    topShellLift: 0.08,
    topShellTilt: 0,
    bottomShellDrop: -0.05,
    glassLift: 0.05,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: Math.PI * 4.0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 1.0,
    portFlapAngle: 1.35,
    batterySlideX: 0.15,
    screwsExplode: 0.1,
    teardownScatter: 0,
    wakeActive: 1.0,
    camAzimuth: -0.35,
    camElevation: 0.14,
    camDistance: 8.6,
    camTargetY: -0.12,
    camTargetZ: -0.35,
  },
  // 26.8s: CONTACT hold end
  {
    t: 26.8,
    bodyY: 0.24,
    bodyRotX: -0.06,
    bodyRotY: Math.PI * 0.84,
    bodyRotZ: 0.0,
    topShellLift: 0.08,
    topShellTilt: 0,
    bottomShellDrop: -0.05,
    glassLift: 0.05,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: Math.PI * 4.0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 1.0,
    portFlapAngle: 1.4,
    batterySlideX: 0.18,
    screwsExplode: 0.12,
    teardownScatter: 0,
    wakeActive: 1.0,
    camAzimuth: -0.42,
    camElevation: 0.16,
    camDistance: 8.5,
    camTargetY: -0.12,
    camTargetZ: -0.4,
  },
  // 28.0s: TEARDOWN peak — 330° turntable, everything flies apart
  {
    t: 28.0,
    bodyY: 0.28,
    bodyRotX: 0.25,
    bodyRotY: Math.PI * 0.84 + ((330 * Math.PI) / 180) * 0.6,
    bodyRotZ: 0.12,
    topShellLift: 1.15,
    topShellTilt: -0.55,
    bottomShellDrop: -0.85,
    glassLift: 1.45,
    boardSlideZ: 0.85,
    boardLiftY: 0.45,
    boardTiltX: 0.25,
    chipsLiftY: 0.95,
    sticksRiseY: 1.35,
    sticksSpinY: Math.PI * 6.0,
    faceButtonsPopY: 1.25,
    faceButtonsSpread: 0.75,
    dpadSplitSpread: 0.75,
    dpadPopY: 1.2,
    cableExtendZ: 1.2,
    portFlapAngle: 1.5,
    batterySlideX: 1.1,
    screwsExplode: 1.0,
    teardownScatter: 1.0,
    wakeActive: 1.0,
    camAzimuth: 0.25,
    camElevation: 0.38,
    camDistance: 10.6,
    camTargetY: -0.05,
    camTargetZ: 0.0,
  },
  // 28.8s: TEARDOWN finishes 330° rotation
  {
    t: 28.8,
    bodyY: 0.25,
    bodyRotX: 0.22,
    bodyRotY: Math.PI * 0.84 + (330 * Math.PI) / 180,
    bodyRotZ: 0.06,
    topShellLift: 0.95,
    topShellTilt: -0.4,
    bottomShellDrop: -0.65,
    glassLift: 1.2,
    boardSlideZ: 0.65,
    boardLiftY: 0.35,
    boardTiltX: 0.18,
    chipsLiftY: 0.75,
    sticksRiseY: 1.1,
    sticksSpinY: Math.PI * 6.5,
    faceButtonsPopY: 1.0,
    faceButtonsSpread: 0.6,
    dpadSplitSpread: 0.6,
    dpadPopY: 0.95,
    cableExtendZ: 1.0,
    portFlapAngle: 1.2,
    batterySlideX: 0.85,
    screwsExplode: 0.85,
    teardownScatter: 0.85,
    wakeActive: 0.9,
    camAzimuth: 0.35,
    camElevation: 0.36,
    camDistance: 10.2,
    camTargetY: -0.08,
    camTargetZ: 0.0,
  },
  // 29.4s: REASSEMBLY snap back
  {
    t: 29.4,
    bodyY: 0.22,
    bodyRotX: 0.2,
    bodyRotY: -0.25 + Math.PI * 2,
    bodyRotZ: 0.0,
    topShellLift: 0,
    topShellTilt: 0,
    bottomShellDrop: 0,
    glassLift: 0,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: Math.PI * 6.0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0.12,
    portFlapAngle: 0.1,
    batterySlideX: 0,
    screwsExplode: 0,
    teardownScatter: 0,
    wakeActive: 1.0,
    camAzimuth: 0.38,
    camElevation: 0.35,
    camDistance: 9.4,
    camTargetY: -0.15,
    camTargetZ: 0.0,
  },
  // 30.0s: Loop end matching HERO
  {
    t: 30.0,
    bodyY: 0.22,
    bodyRotX: 0.2,
    bodyRotY: -0.25 + Math.PI * 2,
    bodyRotZ: 0.0,
    topShellLift: 0,
    topShellTilt: 0,
    bottomShellDrop: 0,
    glassLift: 0,
    boardSlideZ: 0,
    boardLiftY: 0,
    boardTiltX: 0,
    chipsLiftY: 0,
    sticksRiseY: 0,
    sticksSpinY: Math.PI * 6.0,
    faceButtonsPopY: 0,
    faceButtonsSpread: 0,
    dpadSplitSpread: 0,
    dpadPopY: 0,
    cableExtendZ: 0.15,
    portFlapAngle: 0.2,
    batterySlideX: 0,
    screwsExplode: 0,
    teardownScatter: 0,
    wakeActive: 1.0,
    camAzimuth: 0.42,
    camElevation: 0.36,
    camDistance: 9.6,
    camTargetY: -0.15,
    camTargetZ: 0.0,
  },
];

export function getTourPhase(t: number): TourPhase {
  const clamped = Math.max(0, Math.min(TOUR_DURATION, t));
  if (clamped < 3) return 'HERO';
  if (clamped < 4) return 'HERO HOLD';
  if (clamped < 9) return 'ABOUT';
  if (clamped < 14) return 'EXPERIENCE';
  if (clamped < 19) return 'PROJECTS';
  if (clamped < 24) return 'SKILLS';
  if (clamped < 27) return 'CONTACT';
  if (clamped < 29) return 'TEARDOWN';
  return 'REASSEMBLY';
}

export function getSectionForTime(t: number): SectionId {
  const phase = getTourPhase(t);
  switch (phase) {
    case 'HERO':
    case 'HERO HOLD':
      return 'HERO';
    case 'ABOUT':
      return 'ABOUT';
    case 'EXPERIENCE':
      return 'EXPERIENCE';
    case 'PROJECTS':
      return 'PROJECTS';
    case 'SKILLS':
      return 'SKILLS';
    case 'CONTACT':
    case 'TEARDOWN':
    case 'REASSEMBLY':
      return 'CONTACT';
  }
}

export function sampleTour(rawT: number): TourPose {
  const t = Math.max(0, Math.min(TOUR_DURATION, rawT));
  let i = 0;
  while (i < TR.length - 2 && t > TR[i + 1].t) {
    i++;
  }
  const a = TR[i];
  const b = TR[i + 1];
  const alpha = smoothstep(a.t, b.t, t);

  return {
    t,
    phase: getTourPhase(t),
    section: getSectionForTime(t),
    bodyY: lerp(a.bodyY, b.bodyY, alpha),
    bodyRotX: lerp(a.bodyRotX, b.bodyRotX, alpha),
    bodyRotY: lerp(a.bodyRotY, b.bodyRotY, alpha),
    bodyRotZ: lerp(a.bodyRotZ, b.bodyRotZ, alpha),
    topShellLift: lerp(a.topShellLift, b.topShellLift, alpha),
    topShellTilt: lerp(a.topShellTilt, b.topShellTilt, alpha),
    bottomShellDrop: lerp(a.bottomShellDrop, b.bottomShellDrop, alpha),
    glassLift: lerp(a.glassLift, b.glassLift, alpha),
    boardSlideZ: lerp(a.boardSlideZ, b.boardSlideZ, alpha),
    boardLiftY: lerp(a.boardLiftY, b.boardLiftY, alpha),
    boardTiltX: lerp(a.boardTiltX, b.boardTiltX, alpha),
    chipsLiftY: lerp(a.chipsLiftY, b.chipsLiftY, alpha),
    sticksRiseY: lerp(a.sticksRiseY, b.sticksRiseY, alpha),
    sticksSpinY: lerp(a.sticksSpinY, b.sticksSpinY, alpha),
    faceButtonsPopY: lerp(a.faceButtonsPopY, b.faceButtonsPopY, alpha),
    faceButtonsSpread: lerp(a.faceButtonsSpread, b.faceButtonsSpread, alpha),
    dpadSplitSpread: lerp(a.dpadSplitSpread, b.dpadSplitSpread, alpha),
    dpadPopY: lerp(a.dpadPopY, b.dpadPopY, alpha),
    cableExtendZ: lerp(a.cableExtendZ, b.cableExtendZ, alpha),
    portFlapAngle: lerp(a.portFlapAngle, b.portFlapAngle, alpha),
    batterySlideX: lerp(a.batterySlideX, b.batterySlideX, alpha),
    screwsExplode: lerp(a.screwsExplode, b.screwsExplode, alpha),
    teardownScatter: lerp(a.teardownScatter, b.teardownScatter, alpha),
    wakeActive: lerp(a.wakeActive, b.wakeActive, alpha),
    camAzimuth: lerp(a.camAzimuth, b.camAzimuth, alpha),
    camElevation: lerp(a.camElevation, b.camElevation, alpha),
    camDistance: lerp(a.camDistance, b.camDistance, alpha),
    camTargetY: lerp(a.camTargetY, b.camTargetY, alpha),
    camTargetZ: lerp(a.camTargetZ, b.camTargetZ, alpha),
  };
}

// ============================================================================
// HUD MATHS — 100% deterministic function of playhead `t`
// ============================================================================
export interface HudTelemetry {
  t: number;
  phase: TourPhase;
  section: SectionId;
  fps: number;
  latencyMs: number;
  streamOk: boolean;
  streamLabel: 'STREAM OK' | 'STREAM DEGRADED';
  frameTrace: number[]; // 28 samples in ms
  ghostTrace: number[]; // 28 lagging samples in ms
  passRate: number; // 0–100%
  testRunCells: ('PASS' | 'FAIL' | 'BLOCKED')[]; // 10 cells
  passCount: number;
  failCount: number;
  blockedCount: number;
  batteryCells: number; // 0–10
  testLoadCells: number; // 0–50
  testLoadMode: 'IDLE' | 'SMOKE' | 'REGRESSION';
  attitudePitch: number; // degrees
  attitudeRoll: number; // degrees
  checklist: ChecklistItem[];
  logMessage: string;
  timecode: string;
  ledBlinkOn: boolean; // 1.4 Hz coral LED blink
}

const TRANSITION_TIMES = [4.0, 9.0, 14.0, 19.0, 24.0, 27.0, 29.0];

function transitionSpikeAt(t: number): number {
  let spike = 0;
  for (const tc of TRANSITION_TIMES) {
    const dist = Math.abs(t - tc);
    if (dist < 0.85) {
      const s = 1 - dist / 0.85;
      spike = Math.max(spike, s * s);
    }
  }
  return spike;
}

function sampleFrameMsAt(t: number): number {
  const clamped = ((t % TOUR_DURATION) + TOUR_DURATION) % TOUR_DURATION;
  const baseNoise =
    Math.sin(clamped * 2.3) * 0.9 +
    Math.cos(clamped * 5.7) * 0.55 +
    Math.sin(clamped * 11.1) * 0.3;
  const spike = transitionSpikeAt(clamped);
  const teardownBoost = clamped >= 27 && clamped < 29 ? 4.8 : 0;
  return Math.max(12.2, Math.min(29.5, 16.4 + baseNoise + spike * 8.2 + teardownBoost));
}

export function hud(rawT: number): HudTelemetry {
  const t = Math.max(0, Math.min(TOUR_DURATION, rawT));
  const phase = getTourPhase(t);
  const section = getSectionForTime(t);

  // Frame-time trace (28 samples looking back over 2.8s)
  const frameTrace: number[] = [];
  const ghostTrace: number[] = [];
  for (let i = 0; i < 28; i++) {
    const sampleT = t - (27 - i) * 0.1;
    frameTrace.push(Number(sampleFrameMsAt(sampleT).toFixed(2)));
    ghostTrace.push(Number(sampleFrameMsAt(sampleT - 0.35).toFixed(2)));
  }

  const currentFrameMs = frameTrace[frameTrace.length - 1];
  const spike = transitionSpikeAt(t);
  const fps = Math.round(Math.max(44, Math.min(60, 60 - spike * 12 - (phase === 'TEARDOWN' ? 6 : 0))));
  const latencyMs = Number(
    (14.0 + (currentFrameMs - 16.0) * 1.45 + spike * 9.5).toFixed(1)
  );
  const streamOk = latencyMs < 24.5 && phase !== 'TEARDOWN';
  const streamLabel = streamOk ? 'STREAM OK' : 'STREAM DEGRADED';

  // Monotonic pass-rate curve reaching 100% at REASSEMBLY (t >= 29)
  let passRate: number;
  if (t >= 29.0) {
    passRate = 100;
  } else {
    const p = Math.max(0, Math.min(1, t / 29.0));
    const eased = Math.pow(p, 0.82);
    passRate = Math.min(99, Math.round(64 + eased * 35));
  }

  // 10 cells for TEST RUN 02 and Battery indicator
  const litCells = t >= 29.0 ? 10 : Math.max(4, Math.min(10, Math.round((passRate / 100) * 10)));
  const testRunCells: ('PASS' | 'FAIL' | 'BLOCKED')[] = [];
  for (let i = 0; i < 10; i++) {
    if (t >= 29.0) {
      testRunCells.push('PASS');
    } else if (i < litCells - 1) {
      testRunCells.push('PASS');
    } else if (i === litCells - 1 && (section === 'ABOUT' || section === 'EXPERIENCE' || phase === 'TEARDOWN')) {
      testRunCells.push('FAIL');
    } else if (i === litCells - 1 && section === 'PROJECTS') {
      testRunCells.push('BLOCKED');
    } else if (i < litCells) {
      testRunCells.push('PASS');
    } else {
      testRunCells.push('BLOCKED');
    }
  }

  const passCount = testRunCells.filter((c) => c === 'PASS').length;
  const failCount = testRunCells.filter((c) => c === 'FAIL').length;
  const blockedCount = testRunCells.filter((c) => c === 'BLOCKED').length;

  // Battery cells from t (matches TEST RUN cells count)
  const batteryCells = passCount;

  // Test load from a beat function (0..50 cells)
  const beat =
    0.5 +
    0.28 * Math.sin(t * 1.15) +
    0.15 * Math.cos(t * 2.7) +
    spike * 0.25 +
    (phase === 'TEARDOWN' ? 0.35 : 0) -
    (phase === 'REASSEMBLY' || phase === 'HERO' ? 0.25 : 0);
  const testLoadCells = Math.max(6, Math.min(50, Math.round(beat * 50)));
  const testLoadMode: 'IDLE' | 'SMOKE' | 'REGRESSION' =
    testLoadCells < 18 ? 'IDLE' : testLoadCells < 35 ? 'SMOKE' : 'REGRESSION';

  // Attitude dial (horizon pitch/roll in degrees)
  const pose = sampleTour(t);
  const attitudePitch = Number(((pose.bodyRotX * 180) / Math.PI).toFixed(1));
  const attitudeRoll = Number(
    ((Math.sin(pose.bodyRotY) * 18 + (pose.bodyRotZ * 180) / Math.PI) ).toFixed(1)
  );

  // Checklist 07: SHELL, BOARD, STICKS, BUTTONS, CABLE, BATTERY
  const baseRows: { part: ChecklistItem['part']; section: SectionId; unlockT: number }[] = [
    { part: 'SHELL', section: 'ABOUT', unlockT: 4 },
    { part: 'BOARD', section: 'EXPERIENCE', unlockT: 9 },
    { part: 'STICKS', section: 'PROJECTS', unlockT: 14 },
    { part: 'BUTTONS', section: 'SKILLS', unlockT: 19 },
    { part: 'CABLE', section: 'CONTACT', unlockT: 24 },
    { part: 'BATTERY', section: 'HERO', unlockT: 0 },
  ];

  const checklist: ChecklistItem[] = baseRows.map((row) => {
    if (phase === 'TEARDOWN') {
      return { part: row.part, section: row.section, status: 'DISASSEMBLED' };
    }
    if (phase === 'REASSEMBLY') {
      return { part: row.part, section: row.section, status: 'PASS' };
    }
    if (section === row.section) {
      return { part: row.part, section: row.section, status: 'ACTIVE' };
    }
    if (t >= row.unlockT + 4.5 || row.part === 'BATTERY') {
      return { part: row.part, section: row.section, status: 'PASS' };
    }
    return { part: row.part, section: row.section, status: 'STANDBY' };
  });

  // Log message & timecode
  const logMessage =
    phase === 'TEARDOWN'
      ? 'TEARDOWN · 330° FULL SCATTER'
      : phase === 'REASSEMBLY'
        ? 'REASSEMBLY · ALL SYSTEMS PASS'
        : `INSPECT · ${section}`;

  const secInt = Math.floor(t);
  const tenths = Math.floor((t - secInt + 1e-6) * 10);
  const timecode = `00:${String(secInt).padStart(2, '0')}.${tenths} / 00:30.0`;

  // Coral LED blinking at 1.4 Hz
  const ledBlinkOn = Math.sin(t * Math.PI * 2 * 1.4) >= 0;

  return {
    t,
    phase,
    section,
    fps,
    latencyMs,
    streamOk,
    streamLabel,
    frameTrace,
    ghostTrace,
    passRate,
    testRunCells,
    passCount,
    failCount,
    blockedCount,
    batteryCells,
    testLoadCells,
    testLoadMode,
    attitudePitch,
    attitudeRoll,
    checklist,
    logMessage,
    timecode,
    ledBlinkOn,
  };
}
