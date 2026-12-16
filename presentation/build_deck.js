// Builds Charvik_One_Showcase.pptx — run `node make_assets.js` first (assets/).
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const lu = require("react-icons/lu");
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR
  ? path.join(process.env.PPTX_SKILL_DIR, "scripts/apply_theme.js")
  : "./apply_theme.js");

const A = (f) => path.join(__dirname, "assets", f);
const OUT = path.join(__dirname, "Charvik_One_Showcase.pptx");

// ---- brand (charvik.ai) ----
const THEME = {
  name: "Charvik",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: "071221", lt1: "FFFFFF", dk2: "002147", lt2: "AFC2D8",
    accent1: "FF6700", accent2: "3476FF", accent3: "46D4FF",
    accent4: "5FF0B2", accent5: "FF8B39", accent6: "355271",
    hlink: "FF8B39", folHlink: "AFC2D8",
  },
};
const HEX = { orange: "FF6700", navy: "002147", deep: "071221", muted: "AFC2D8", border: "355271" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Charvik One — Resilience Command Center";
pres.author = "Kishore";
pres.company = "Charvik";
const C = pres.SchemeColor;
const WHITE = C.background1, MUTED = C.background2, ORANGE = C.accent1, NAVY = C.text2, BORDER = C.accent6, DEEP = C.text1;

// ---- helpers (fresh option objects every call: pptxgenjs mutates them) ----
const shadow = () => ({ type: "outer", color: "000000", opacity: 0.35, blur: 14, offset: 5, angle: 90 });
const iconCache = {};
async function icon(name, color = "#FF6700") {
  const key = name + color;
  if (!iconCache[key]) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(lu[name], { color, size: 256 }));
    const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
    iconCache[key] = "image/png;base64," + buf.toString("base64");
  }
  return iconCache[key];
}
function T(slide, text, o) {
  slide.addText(text, Object.assign({ isTextBox: true, margin: 0, valign: "top", color: WHITE, fontSize: 14 }, o));
}
function card(slide, x, y, w, h, name, opts = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12, objectName: name,
    fill: { color: opts.fill || NAVY, transparency: opts.transparency ?? 12 },
    line: { color: opts.line || BORDER, width: opts.lineWidth || 1 },
    shadow: opts.noShadow ? undefined : shadow(),
  });
}
async function iconCircle(slide, name, x, y, d, objectName, opts = {}) {
  slide.addShape(pres.shapes.OVAL, {
    x, y, w: d, h: d, objectName: objectName + " ring",
    fill: { color: opts.fill || DEEP, transparency: opts.fill ? 0 : 20 },
    line: { color: ORANGE, width: opts.ring || 1.5 },
  });
  const p = d * 0.25;
  slide.addImage({ data: await icon(name, opts.iconColor), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, objectName: objectName + " icon", altText: "" });
}
function screenshot(slide, file, x, y, w, alt) {
  const h = w * (1780 / 3160);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: x - 0.06, y: y - 0.06, w: w + 0.12, h: h + 0.12, rectRadius: 0.1, objectName: "Screenshot frame",
    fill: { color: DEEP }, line: { color: BORDER, width: 1 }, shadow: shadow(),
  });
  slide.addImage({ path: A(file), x, y, w, h, objectName: "Product screenshot", altText: alt });
  T(slide, "Illustrative product view · sample data", { x, y: y + h + 0.14, w, h: 0.25, fontSize: 10, color: MUTED, objectName: "Screenshot caption" });
  return h;
}
function pill(slide, text, x, y, w, h, name) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: h / 2, fill: { color: ORANGE }, line: { color: ORANGE, width: 1 }, objectName: name, shadow: shadow() });
  T(slide, text, { x, y, w, h, align: "center", valign: "middle", fontSize: 16, bold: true, color: DEEP, objectName: name + " text" });
}

// ---- layouts ----
const footer = [
  { image: { x: 0.6, y: 6.93, w: 0.3, h: 0.3, path: A("charvik_symbol.png"), altText: "Charvik logo" } },
  { text: { text: "Charvik One  ·  Intelligent IT. Human at Heart.", options: { x: 1.0, y: 6.95, w: 6, h: 0.28, fontSize: 10, color: MUTED, margin: 0, valign: "middle" } } },
];
pres.defineSlideMaster({
  title: "Charvik Hero",
  background: { path: A("bg_hero.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.75, w: 6.4, h: 1.2, fontSize: 66, bold: true, color: WHITE, align: "left", margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.05, w: 6.0, h: 1.0, fontSize: 20, color: MUTED, align: "left", margin: 0, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "Charvik Content",
  background: { path: A("bg_content.jpg") },
  slideNumber: { x: 12.23, y: 6.95, w: 0.5, h: 0.28, fontSize: 10, color: MUTED, align: "right" },
  objects: [
    ...footer,
    { placeholder: { options: { name: "kicker", type: "body", x: 0.6, y: 0.42, w: 9, h: 0.3, fontSize: 12, bold: true, color: ORANGE, charSpacing: 3, align: "left", margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.75, w: 12.13, h: 0.75, fontSize: 34, bold: true, color: WHITE, align: "left", margin: 0, valign: "middle" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "Charvik Closing",
  background: { path: A("bg_hero.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 1.0, y: 2.6, w: 11.33, h: 1.15, fontSize: 66, bold: true, color: WHITE, align: "center", margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 1.0, y: 3.8, w: 11.33, h: 0.65, fontSize: 28, bold: true, color: WHITE, align: "center", margin: 0, valign: "middle" }, text: "" } },
  ],
});

function content(section, kicker, title) {
  const s = pres.addSlide({ masterName: "Charvik Content", sectionTitle: section });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}

(async () => {
  // ===== 1. Title =====
  pres.addSection({ title: "Opening" });
  {
    const s = pres.addSlide({ masterName: "Charvik Hero", sectionTitle: "Opening" });
    s.addImage({ path: A("charvik_symbol.png"), x: 0.8, y: 0.85, w: 1.2, h: 1.2, objectName: "Charvik logo", altText: "Charvik logo: neural-network brain held by a hand" });
    T(s, "✦  INTELLIGENT IT. HUMAN AT HEART.", { x: 0.8, y: 2.3, w: 6, h: 0.35, fontSize: 13, bold: true, color: ORANGE, charSpacing: 3, objectName: "Tagline" });
    s.addText([{ text: "Charvik " }, { text: "One", options: { color: ORANGE } }], { placeholder: "title" });
    s.addText("The resilience command center for modern IT, powered by Aria, the AI Intelligence Engine", { placeholder: "body" });
    s.addImage({ path: A("kishore_round.png"), x: 0.8, y: 5.45, w: 0.95, h: 0.95, objectName: "Presenter photo", altText: "Kishore" });
    T(s, "PRESENTED BY", { x: 1.95, y: 5.6, w: 3, h: 0.25, fontSize: 11, bold: true, color: ORANGE, charSpacing: 3, objectName: "Presenter label" });
    T(s, "Kishore", { x: 1.95, y: 5.88, w: 3, h: 0.4, fontSize: 20, bold: true, objectName: "Presenter name" });
    const w = 5.6, h = w * (1780 / 3160);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.24, y: 1.69, w: w + 0.12, h: h + 0.12, rectRadius: 0.1, fill: { color: DEEP }, line: { color: BORDER, width: 1 }, shadow: shadow(), objectName: "Hero screenshot frame" });
    s.addImage({ path: A("ui_cloud_resilience.jpg"), x: 7.3, y: 1.75, w, h, objectName: "Hero screenshot", altText: "Charvik One Resilience Command Center showing the Cloud Resilience module" });
    s.addNotes("Open with the promise: Charvik One is the single command center for IT resilience, with Aria, our AI Intelligence Engine, at its core. Introduce yourself and set the agenda: the problem, Aria, the eight capabilities, the shared platform, and how to get started.");
  }

  // ===== 2. Problem =====
  {
    const s = content("Opening", "THE CHALLENGE", "Resilience is scattered across silos");
    const pains = [
      ["LuUnplug", "Disconnected tools", "DR, incidents, continuity and cloud posture live in separate tools with separate data."],
      ["LuFileText", "Manual runbooks", "Recovery steps sit in wikis and spreadsheets, executed by hand under pressure."],
      ["LuTimerOff", "Untested DR plans", "Failover is rarely rehearsed, so recoverability is assumed rather than proven."],
      ["LuEyeOff", "Hidden business impact", "Teams learn what an outage costs after it happens, not before."],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + (i % 2) * 3.8, y = 1.8 + Math.floor(i / 2) * 2.45, [ic, hd, tx] = pains[i];
      card(s, x, y, 3.5, 2.2, "Pain card " + (i + 1));
      await iconCircle(s, ic, x + 0.3, y + 0.3, 0.6, "Pain icon " + (i + 1));
      T(s, hd, { x: x + 0.3, y: y + 1.0, w: 3.0, h: 0.35, fontSize: 17, bold: true, objectName: "Pain title " + (i + 1) });
      T(s, tx, { x: x + 0.3, y: y + 1.38, w: 3.0, h: 0.75, fontSize: 14, color: MUTED, objectName: "Pain text " + (i + 1) });
    }
    card(s, 8.2, 1.8, 4.53, 4.65, "Statement card", { fill: ORANGE, transparency: 88, line: ORANGE });
    T(s, "“", { x: 8.55, y: 1.95, w: 1, h: 0.9, fontSize: 72, bold: true, color: ORANGE, objectName: "Quote mark" });
    T(s, "When an outage hits, every minute spent stitching tools together is a minute of business lost.", { x: 8.55, y: 2.85, w: 3.85, h: 2.0, fontSize: 22, bold: true, objectName: "Statement" });
    T(s, "Charvik One brings resilience into one command center.", { x: 8.55, y: 5.1, w: 3.85, h: 0.8, fontSize: 15, color: MUTED, objectName: "Statement follow-up" });
    s.addNotes("Most organizations already have tools for DR, incidents and continuity, but they don't talk to each other. Runbooks are manual, DR tests are rare, and business impact is a guess. Ask the audience which of these four they recognize.");
  }

  // ===== 3. Meet Charvik One =====
  {
    const s = content("Opening", "INTRODUCING CHARVIK ONE", "Meet Charvik One");
    T(s, "One platform that analyzes, protects and recovers your IT estate, with AI at the core and a single source of truth underneath.", { x: 0.6, y: 1.6, w: 12.13, h: 0.6, fontSize: 16, color: MUTED, objectName: "Intro line" });
    const stats = [
      ["1", "AI engine", "Aria analyzes, recommends, automates and orchestrates."],
      ["8", "Resilience modules", "From cloud resilience to business impact analysis."],
      ["1", "Shared foundation", "Database, API, workflow engine and audit logs."],
    ];
    stats.forEach(([n, hd, tx], i) => {
      const y = 2.5 + i * 1.2;
      T(s, n, { x: 0.6, y, w: 1.0, h: 1.0, fontSize: 60, bold: true, color: ORANGE, valign: "middle", objectName: "Stat number " + (i + 1) });
      T(s, hd, { x: 1.75, y: y + 0.12, w: 4.6, h: 0.38, fontSize: 20, bold: true, objectName: "Stat label " + (i + 1) });
      T(s, tx, { x: 1.75, y: y + 0.52, w: 4.6, h: 0.4, fontSize: 14, color: MUTED, objectName: "Stat text " + (i + 1) });
    });
    screenshot(s, "ui_major_incident.jpg", 6.9, 2.5, 5.83, "Major Incident Management view: alerts correlated into one incident, with response timeline");
    s.addNotes("Charvik One is one product, not a bundle: one AI engine, eight resilience modules and one shared data foundation. Everything the audience will see next runs on the same data and the same audit trail.");
  }

  // ===== 4. Aria =====
  pres.addSection({ title: "Aria" });
  {
    const s = content("Aria", "ARIA · AI INTELLIGENCE ENGINE", "Aria turns signals into action");
    s.addImage({ path: A("aria_core.png"), x: 0.45, y: 1.75, w: 4.3, h: 4.3, objectName: "Aria core visual", altText: "Aria AI core: orange core inside rotating blue rings" });
    T(s, "ARIA", { x: 0.45, y: 6.0, w: 4.3, h: 0.4, fontSize: 18, bold: true, align: "center", color: ORANGE, charSpacing: 6, objectName: "Aria label" });
    const steps = [
      ["LuScanSearch", "Analyze", "Correlates telemetry, alerts and dependencies across clouds and data centers to surface risk early."],
      ["LuLightbulb", "Recommend", "Pinpoints likely root causes and proposes the next best action for your team."],
      ["LuZap", "Automate", "Runs approved remediations and runbooks within the policy guardrails you set."],
      ["LuNetwork", "Orchestrate", "Coordinates people, tools and recovery steps end to end, in the right order."],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 1.8 + i * 1.15, [ic, hd, tx] = steps[i];
      card(s, 5.1, y, 7.63, 0.95, "Aria step " + (i + 1), { noShadow: true });
      await iconCircle(s, ic, 5.3, y + 0.17, 0.6, "Aria step icon " + (i + 1));
      T(s, "0" + (i + 1), { x: 6.1, y: y + 0.2, w: 0.5, h: 0.55, fontSize: 14, bold: true, color: ORANGE, valign: "middle", objectName: "Aria step number " + (i + 1) });
      T(s, hd, { x: 6.55, y: y + 0.2, w: 1.95, h: 0.55, fontSize: 20, bold: true, valign: "middle", objectName: "Aria step name " + (i + 1) });
      T(s, tx, { x: 8.6, y: y + 0.12, w: 3.95, h: 0.72, fontSize: 14, color: MUTED, valign: "middle", objectName: "Aria step text " + (i + 1) });
    }
    s.addNotes("Aria is the intelligence layer across every module. Walk the four verbs in order: it analyzes signals, recommends the next best action, automates what you have approved, and orchestrates the whole response. Stress that automation stays inside your guardrails: humans stay in control.");
  }

  // ===== 5. Capabilities grid =====
  pres.addSection({ title: "Capabilities" });
  const MODS = [
    ["LuCloud", "Cloud Resilience", "PROTECT", "Continuous posture scoring across clouds, regions and failover paths."],
    ["LuDatabaseBackup", "Disaster Recovery", "RECOVER", "Replication monitored, with RPO and RTO tracked against targets."],
    ["LuShieldCheck", "Business Continuity", "PROTECT", "Living continuity plans tied to the services they protect."],
    ["LuSiren", "Major Incident Management", "RESPOND", "From alert storm to one coordinated, communicated response."],
    ["LuHeartPulse", "Controlled Self-Healing", "RESPOND", "Policy-governed auto-remediation with human approval."],
    ["LuWorkflow", "Recovery Orchestration", "RECOVER", "Dependency-aware runbooks executed end to end."],
    ["LuFlaskConical", "DR Simulation", "PREPARE", "Rehearse failover safely, without production disruption."],
    ["LuChartColumn", "Business Impact Analysis", "PREPARE", "Know what is at stake for each service before it is at risk."],
  ];
  {
    const s = content("Capabilities", "CHARVIK ONE RESILIENCE CAPABILITIES", "Eight capabilities, one command center");
    for (let i = 0; i < 8; i++) {
      const [ic, nm, stage, tx] = MODS[i];
      const x = 0.6 + (i % 4) * 3.11, y = 1.75 + Math.floor(i / 4) * 2.5;
      card(s, x, y, 2.81, 2.3, "Module card " + (i + 1));
      await iconCircle(s, ic, x + 0.25, y + 0.25, 0.6, "Module icon " + (i + 1));
      T(s, stage, { x: x + 1.2, y: y + 0.38, w: 1.4, h: 0.3, fontSize: 10, bold: true, color: ORANGE, align: "right", charSpacing: 2, objectName: "Module stage " + (i + 1) });
      T(s, nm, { x: x + 0.25, y: y + 0.95, w: 2.4, h: 0.55, fontSize: 15, bold: true, valign: "bottom", objectName: "Module name " + (i + 1) });
      T(s, tx, { x: x + 0.25, y: y + 1.58, w: 2.35, h: 0.65, fontSize: 12, color: MUTED, objectName: "Module text " + (i + 1) });
    }
    s.addNotes("Here are the eight resilience capabilities. Each card is tagged with the stage of the resilience lifecycle it serves, which is how we'll walk through them next.");
  }

  // ===== 6. Lifecycle =====
  const STAGES = [
    ["LuTarget", "Prepare", "Business Impact Analysis\nDR Simulation"],
    ["LuShield", "Protect", "Cloud Resilience\nBusiness Continuity"],
    ["LuSiren", "Respond", "Major Incident Management\nControlled Self-Healing"],
    ["LuRefreshCw", "Recover", "Disaster Recovery\nRecovery Orchestration"],
  ];
  {
    const s = content("Capabilities", "THE RESILIENCE LIFECYCLE", "Built for the full resilience lifecycle");
    for (let i = 0; i < 4; i++) {
      const cx = 2.12 + i * 3.03, [ic, nm, mods] = STAGES[i];
      await iconCircle(s, ic, cx - 0.75, 1.8, 1.5, "Stage " + nm, { ring: 2.5 });
      if (i < 3) s.addShape(pres.shapes.LINE, { x: cx + 0.9, y: 2.55, w: 1.38, h: 0, line: { color: ORANGE, width: 2, dashType: "dash", endArrowType: "triangle" }, objectName: "Stage arrow " + (i + 1) });
      T(s, nm, { x: cx - 1.4, y: 3.5, w: 2.8, h: 0.45, fontSize: 22, bold: true, align: "center", objectName: "Stage name " + (i + 1) });
      T(s, mods, { x: cx - 1.4, y: 4.0, w: 2.8, h: 0.75, fontSize: 14, color: MUTED, align: "center", objectName: "Stage modules " + (i + 1) });
    }
    card(s, 0.6, 5.2, 12.13, 1.1, "Aria band", { fill: ORANGE, transparency: 85, line: ORANGE });
    s.addImage({ path: A("aria_core.png"), x: 0.75, y: 5.13, w: 1.25, h: 1.25, objectName: "Aria band visual", altText: "Aria AI core" });
    T(s, [
      { text: "Aria runs across every stage", options: { bold: true, fontSize: 18, breakLine: true } },
      { text: "Analyze · Recommend · Automate · Orchestrate, on one shared foundation", options: { fontSize: 14, color: MUTED } },
    ], { x: 2.2, y: 5.33, w: 10.3, h: 0.85, valign: "middle", objectName: "Aria band text" });
    s.addNotes("The eight modules map onto four stages: prepare before anything breaks, protect day to day, respond when it happens, and recover in the right order. Aria connects all four, so learning in one stage improves the next.");
  }

  // ===== 7-10. Stage deep dives =====
  const DIVES = [
    ["PREPARE", "Prepare: know your risk before an outage", "ui_business_impact.jpg", "Business Impact Analysis view: revenue at risk per hour for each business service", "right", [
      ["LuChartColumn", "Business Impact Analysis", ["Maps every business service to its revenue and operational impact", "Prioritizes recovery tiers by what is actually at stake"]],
      ["LuFlaskConical", "DR Simulation", ["Rehearses failover without touching production", "Proves RPO and RTO targets with every drill"]],
    ], "Start with what matters: Business Impact Analysis tells you what each service is worth per hour, so recovery priorities are set by the business. DR Simulation then proves you can actually recover, safely and repeatedly."],
    ["PROTECT", "Protect: resilient by default", "ui_cloud_resilience.jpg", "Cloud Resilience view: health and latency for six regions across three clouds with a resilience score", "left", [
      ["LuCloud", "Cloud Resilience", ["Scores resilience posture across regions and cloud providers", "Verifies failover paths before you need them"]],
      ["LuShieldCheck", "Business Continuity", ["Keeps continuity plans live and linked to critical services", "Shows plan status for every tier at a glance"]],
    ], "Day to day, Cloud Resilience watches posture across every region and provider, and Business Continuity keeps plans current and attached to the services they protect, not buried in documents."],
    ["RESPOND", "Respond: one coordinated response", "ui_self_healing.jpg", "Controlled Self-Healing view: a degraded pod remediated after policy approval", "right", [
      ["LuSiren", "Major Incident Management", ["Aria correlates alert storms into a single incident", "Assembles the war room and keeps stakeholders informed"]],
      ["LuHeartPulse", "Controlled Self-Healing", ["Proposes remediations for detected anomalies", "Executes only within policy guardrails and approvals"]],
    ], "When something breaks, Aria turns the alert storm into one incident and gets the right people in the room. Controlled Self-Healing fixes known issues automatically, but only within the policies and approvals you define."],
    ["RECOVER", "Recover: right order, right speed", "ui_recovery_orchestration.jpg", "Recovery Orchestration view: five-step full-stack recovery runbook completed", "left", [
      ["LuDatabaseBackup", "Disaster Recovery", ["Monitors replication to the recovery site continuously", "Tracks RPO and RTO against your targets"]],
      ["LuWorkflow", "Recovery Orchestration", ["Runs runbooks in dependency order", "Shows recovery progress in one place"]],
    ], "Recovery is where silos hurt most. Disaster Recovery keeps replication and targets in view, and Recovery Orchestration runs the runbook in dependency order, so everyone sees progress in one place."],
  ];
  for (const [kick, title, shot, alt, side, mods, notes] of DIVES) {
    const s = content("Capabilities", kick, title);
    const imgX = side === "right" ? 6.13 : 0.6, txtX = side === "right" ? 0.6 : 7.75;
    screenshot(s, shot, imgX, 1.95, 6.6, alt);
    for (let j = 0; j < 2; j++) {
      const [ic, nm, pts] = mods[j], y = 1.85 + j * 2.25;
      await iconCircle(s, ic, txtX, y, 0.7, nm);
      T(s, nm, { x: txtX + 0.9, y: y + 0.1, w: 4.1, h: 0.5, fontSize: 20, bold: true, valign: "middle", objectName: nm + " title" });
      T(s, pts.map((p, k) => ({ text: p, options: { bullet: { indent: 16 }, breakLine: k < pts.length - 1, paraSpaceAfter: 6 } })),
        { x: txtX + 0.9, y: y + 0.7, w: 4.1, h: 1.25, fontSize: 14, color: MUTED, objectName: nm + " points" });
    }
    s.addNotes(notes);
  }

  // ===== 11. Foundation =====
  pres.addSection({ title: "Platform" });
  {
    const s = content("Platform", "UNIFIED PLATFORM", "One shared foundation under every module");
    MODS.forEach(([ic, nm], i) => {
      const x = 0.6 + (i % 4) * 3.11, y = 1.75 + Math.floor(i / 4) * 0.62;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.81, h: 0.5, rectRadius: 0.25, fill: { color: NAVY, transparency: 10 }, line: { color: BORDER, width: 1 }, objectName: "Module chip " + (i + 1) });
      T(s, nm, { x, y, w: 2.81, h: 0.5, fontSize: 13, bold: true, align: "center", valign: "middle", objectName: "Module chip text " + (i + 1) });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 3.15, w: 12.13, h: 0.7, rectRadius: 0.12, fill: { color: ORANGE }, line: { color: ORANGE, width: 1 }, objectName: "Aria layer", shadow: shadow() });
    T(s, [{ text: "Aria · AI Intelligence Engine", options: { bold: true } }, { text: "     Analyze · Recommend · Automate · Orchestrate" }],
      { x: 0.6, y: 3.15, w: 12.13, h: 0.7, fontSize: 17, color: DEEP, align: "center", valign: "middle", objectName: "Aria layer text" });
    const FOUND = [
      ["LuDatabase", "Unified Database", "One source of truth for services, assets and dependencies."],
      ["LuPlug", "Unified API", "One API to connect Charvik One with your existing tools."],
      ["LuNetwork", "Workflow Engine", "One engine for runbooks, approvals and automations."],
      ["LuScrollText", "Audit Logs", "Every action and decision recorded, audit-ready by design."],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + i * 3.11, y = 4.15, [ic, nm, tx] = FOUND[i];
      card(s, x, y, 2.81, 2.2, "Foundation card " + (i + 1));
      await iconCircle(s, ic, x + 0.25, y + 0.25, 0.6, "Foundation icon " + (i + 1));
      T(s, nm, { x: x + 0.25, y: y + 0.98, w: 2.4, h: 0.4, fontSize: 17, bold: true, objectName: "Foundation name " + (i + 1) });
      T(s, tx, { x: x + 0.25, y: y + 1.38, w: 2.35, h: 0.75, fontSize: 13, color: MUTED, objectName: "Foundation text " + (i + 1) });
    }
    s.addNotes("This is the architectural difference. All eight modules share one database, one API, one workflow engine and one audit log, with Aria working across all of it. No integration projects between modules, no reconciling data, and a single audit trail for regulators and auditors.");
  }

  // ===== 12. Before / after =====
  {
    const s = content("Platform", "THE CHARVIK ONE DIFFERENCE", "What changes with Charvik One");
    const before = ["Separate tools for DR, incidents and continuity", "Runbooks in wikis, executed by hand", "DR plans tested rarely, if at all", "Business impact estimated after the outage", "Audit evidence gathered manually"];
    const after = ["One command center on one data model", "Orchestrated, dependency-aware recovery", "Safe, repeatable DR simulations", "Business impact known up front", "Audit trail captured automatically"];
    const cols = [[0.6, "Without Charvik One", before, "LuX", "#AFC2D8", false], [6.83, "With Charvik One", after, "LuCheck", "#FF6700", true]];
    for (const [x, hd, items, ic, col, hi] of cols) {
      card(s, x, 1.8, 5.9, 4.55, hd, hi ? { fill: ORANGE, transparency: 88, line: ORANGE } : {});
      T(s, hd, { x: x + 0.4, y: 2.05, w: 5.1, h: 0.45, fontSize: 20, bold: true, color: hi ? ORANGE : MUTED, objectName: hd + " heading" });
      for (let k = 0; k < items.length; k++) {
        const y = 2.75 + k * 0.7;
        s.addImage({ data: await icon(ic, col), x: x + 0.4, y: y + 0.05, w: 0.3, h: 0.3, objectName: hd + " mark " + (k + 1), altText: "" });
        T(s, items[k], { x: x + 0.9, y, w: 4.7, h: 0.4, fontSize: 15, color: hi ? WHITE : MUTED, valign: "middle", objectName: hd + " item " + (k + 1) });
      }
    }
    s.addNotes("Summarize the shift in five lines. Pause on the one that resonated most with this audience during the problem slide.");
  }

  // ===== 13. Next steps =====
  pres.addSection({ title: "Next steps" });
  {
    const s = content("Next steps", "NEXT STEPS", "Get started in three steps");
    const STEPS = [
      ["LuMonitorPlay", "Live demo", "See Charvik One and Aria run through scenarios that mirror your environment."],
      ["LuClipboardCheck", "Resilience assessment", "Map critical services, business impact and DR readiness together."],
      ["LuRocket", "Pilot", "Onboard a critical service and prove recovery with a DR simulation."],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * 4.18, [ic, nm, tx] = STEPS[i];
      card(s, x, 1.85, 3.77, 3.2, "Step card " + (i + 1));
      await iconCircle(s, ic, x + 0.35, 2.2, 0.8, "Step icon " + (i + 1));
      T(s, "STEP " + (i + 1), { x: x + 1.35, y: 2.4, w: 2.2, h: 0.4, fontSize: 12, bold: true, color: ORANGE, charSpacing: 3, valign: "middle", objectName: "Step number " + (i + 1) });
      T(s, nm, { x: x + 0.35, y: 3.25, w: 3.1, h: 0.45, fontSize: 20, bold: true, objectName: "Step name " + (i + 1) });
      T(s, tx, { x: x + 0.35, y: 3.75, w: 3.1, h: 1.1, fontSize: 14, color: MUTED, objectName: "Step text " + (i + 1) });
      if (i < 2) s.addShape(pres.shapes.LINE, { x: x + 3.82, y: 3.45, w: 0.31, h: 0, line: { color: ORANGE, width: 2, endArrowType: "triangle" }, objectName: "Step arrow " + (i + 1) });
    }
    pill(s, "Book your live demo  ·  charvik.ai", 4.17, 5.6, 5.0, 0.7, "Call to action");
    s.addNotes("Close with a concrete ask: agree a date for a tailored live demo, then a short resilience assessment, then a pilot on one critical service. Confirm owners and timing before the meeting ends.");
  }

  // ===== 14. Closing =====
  {
    const s = pres.addSlide({ masterName: "Charvik Closing", sectionTitle: "Next steps" });
    s.addImage({ path: A("charvik_symbol.png"), x: 5.97, y: 0.75, w: 1.4, h: 1.4, objectName: "Charvik logo", altText: "Charvik logo" });
    T(s, "✦  INTELLIGENT IT. HUMAN AT HEART.", { x: 1, y: 2.25, w: 11.33, h: 0.35, fontSize: 13, bold: true, color: ORANGE, align: "center", charSpacing: 3, objectName: "Tagline" });
    s.addText([{ text: "Charvik " }, { text: "One", options: { color: ORANGE } }], { placeholder: "title" });
    s.addText([{ text: "Total control. " }, { text: "Unbreakable confidence.", options: { color: ORANGE } }], { placeholder: "body" });
    s.addImage({ path: A("kishore_round.png"), x: 3.35, y: 5.0, w: 1.0, h: 1.0, objectName: "Presenter photo", altText: "Kishore" });
    T(s, "PRESENTED BY", { x: 4.55, y: 5.17, w: 2.2, h: 0.25, fontSize: 11, bold: true, color: ORANGE, charSpacing: 3, objectName: "Presenter label" });
    T(s, "Kishore", { x: 4.55, y: 5.45, w: 2.2, h: 0.4, fontSize: 20, bold: true, objectName: "Presenter name" });
    pill(s, "Book your live demo  ·  charvik.ai", 7.0, 5.15, 4.3, 0.7, "Closing call to action");
    s.addNotes("Thank the audience. Leave this slide up during questions: it carries the call to action and where to find us.");
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
