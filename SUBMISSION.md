# Devpost Submission — SLAY HACKS 2026

## Project Title
**LabGuard AI**

## Tagline
Explainable on-device ML risk scanner & mitigation simulator that catches compounding hazards in university engineering labs.

## Links
- **Live Demo:** https://ppuu42777-cell.github.io/labguard-ai/
- **GitHub Repository:** https://github.com/ppuu42777-cell/labguard-ai

## Built With
`HTML5` `CSS3` `Vanilla JavaScript` `HTML5 Canvas` `SVG` `On-Device Logistic Regression` `localStorage` `Node.js`

---

## Inspiration
Every engineering student knows the night-before-demo lab reality: a quadruped robot tethered on a crowded floor next to a spinning LiDAR unit, a swollen 6S LiPo pack charging inches from a 380°C soldering iron, and open IPA wipes on a bench with poor ventilation. Most university labs hand students a 40-page static PDF orientation once per semester—and never help them evaluate how **multiple pieces of equipment, fatigue, workspace clutter, and solo late-night work compound in real time**.

We built **LabGuard AI** to give student teams, TAs, and lab managers a 30-second, zero-friction **pre-flight safety risk scanner** that quantifies both baseline and mitigated risk transparently—and prints a sign-off brief right before power-on.

---

## What It Does
LabGuard AI is a single-file, zero-dependency browser application that acts as an interactive engineering lab safety co-pilot:

1. **Multi-Equipment & Contextual Scanning:** Users toggle any combination of 6 core university engineering lab systems (`Quadruped Robot`, `LiDAR`, `Battery Pack`, `Soldering`, `CNC`, `Chemical`) alongside ventilation, workspace clearance, supervision policy, operator experience, untested prototype mode, and continuous session duration (1–8 hours).
2. **Explainable On-Device ML Risk Engine:** A transparent feature-weighted logistic regression model with **9 pairwise interaction terms** computes overall risk (`0–100`), risk tier (`LOW` / `MODERATE` / `ELEVATED` / `CRITICAL`), clearance guidance, and **6 specialized hazard domain scores** (Mechanical/Kinetic, Thermal/Electrical, Chemical/Inhalation, Optical/Laser, Fire/Runaway, Human/Operational).
3. **Interactive Visual Telemetry (Zero External Libraries):**
   - Animated 240° SVG radial risk gauge showing both baseline ghost arc and mitigated residual arc.
   - Dual-mode Hazard Domain Breakdown (Before/After overlay bars + interactive 6-axis Canvas Radar Chart).
   - SHAP-style Canvas **Log-Odds Feature Attribution Chart** visualizing positive risk drivers vs. negative safeguard reductions.
4. **Dynamic PPE Checklist & Hierarchy-of-Controls Mitigation Plan:** Automatically synthesizes ANSI/EN/OSHA-referenced PPE items and prioritized mitigation steps (`Elimination → Engineering → Administrative → Emergency`), including special ignition-isolation controls whenever compounding pairs like `Battery × Soldering` or `Chemical × Soldering` are detected.
5. **Before vs. After Mitigation Simulator:** Checking off individual PPE or engineering controls dynamically updates the logistic logit, domain scores, percentage risk reduction, and grouped Before/After Canvas comparison chart—while refusing to falsely mark extreme solo/unventilated setups as "safe" through PPE alone.
6. **Scenario Presets, Persistent Incident Log & Printable Safety Brief:** Includes 6 realistic university lab presets, a `localStorage`-backed Incident & Pre-Lab Log with risk-trend Canvas sparkline and JSON export, and an ink-friendly `@media print` Pre-Flight Safety Brief with operator/TA sign-off lines and Markdown export.

---

## How We Built It
- **Zero-Dependency Single-File Architecture (`index.html`):** Built in pure HTML5, modern CSS Grid/Flexbox, inline SVGs, HTML5 Canvas (HiDPI `devicePixelRatio`-scaled and resize-aware), and modular Vanilla JS so any university lab workstation—even air-gapped or offline lab PCs—can open `index.html` instantaneously with zero network requests.
- **Interpretable On-Device Logistic Model:** Structured around an explicit intercept ($\beta_0 = -2.05$), linear equipment/environment/experience weights, continuous fatigue scaling, 9 super-additive pairwise interaction terms, and signed negative mitigation log-odds weights. Because log-odds are strictly additive before passing through $\sigma(z) = 1 / (1 + e^{-z})$, the sum of every feature attribution in the UI matches the exact model logit $z$ to `< 1e-9` precision.
- **Automated Verification (`test_logic.js`):** Rather than duplicating logic in separate test files, our zero-dependency Node.js test suite extracts the exact production `LabGuardEngine` directly from `index.html` and verifies 19 mathematical, monotonicity, interaction, domain-specialization, UI DOM-binding, and zero-external-resource assertions (`node test_logic.js`).

---

## AI Integration & Transparent Disclosure
- **On-Device Explainable ML (Synthetic Data Disclosure):** LabGuard AI intentionally prioritizes **explainability and auditability** over black-box LLM guessing in a safety-critical domain. Every coefficient, odds ratio ($e^w$), and live equation term is inspectable in the **ML Model & Coefficients** tab. All weights are explicitly disclosed in-app, in the printable brief, and in the footer as an **illustrative logistic model calibrated on N = 2,400 synthetic university lab scenarios** (not empirical OSHA or university incident data), designed for educational pre-lab planning rather than certified EHS compliance.
- **AI Tools Used in Development:** Built with assistance from **Antigravity / Gemini** for system architecture, dark telemetry UI/UX engineering, synthetic coefficient calibration, Canvas/SVG chart rendering, and automated Node.js test generation.

---

## Challenges We Ran Into
- **Calibrating Realistic Compounding Behavior:** Purely linear models underestimate multi-hazard lab failures (for example, soldering near open IPA or a live LiPo battery is dramatically more hazardous than the sum of each task alone). Designing pairwise interaction terms while keeping scores realistic across both single-equipment calibration (`9/100`) and full capstone crunches (`100/100`) required careful log-odds calibration.
- **Preventing "PPE Illusion of Safety":** Early weighting let checking enough PPE checkboxes reduce a solo, 6-hour, unventilated LiPo soldering session to `LOW`. We re-calibrated mitigation weights according to the **Hierarchy of Controls** (Elimination & Engineering > Administrative > PPE) so root environmental hazards still keep residual risk `ELEVATED` or `CRITICAL` until fixed.
- **Zero-Dependency HiDPI Charts & Print Layout:** Rendering crisp Retina Canvas charts across hidden/visible tabs and crafting a clean white-paper `@media print` lab sign-off sheet from a dark-themed telemetry app without external libraries required careful layout architecture and resize/tab-switch redraw hooks.

---

## Accomplishments That We're Proud Of
- **100% Transparent, Exact Attribution:** Every bar in the Log-Odds Attribution chart and every row in the Coefficient Inspector sums mathematically to the live logistic score—zero hand-waving.
- **Works Offline in Any University Lab:** A single `index.html` file with zero CDNs, zero API keys, and zero telemetry means zero privacy risk for student near-miss logs and instant GitHub Pages deployment.
- **End-to-End Automated Integrity Testing:** All 19 Node.js assertions extract and verify the real production engine and DOM bindings directly from `index.html`.

---

## What We Learned
In safety-focused AI tools, **trust comes from transparency and honest boundaries**. Exposing the exact coefficients, highlighting why compounding interactions triggered, and clearly disclosing synthetic calibration makes students engage critically with lab hazards instead of blindly trusting an opaque score.

---

## What's Next for LabGuard AI
- **Institutional Calibration Mode:** Allow university EHS teams to import anonymized historical near-miss CSVs to refit local weights while retaining on-device execution.
- **Lab QR Station Presets:** Generate shareable URL hash presets (`#preset=quadruped_field`) so QR stickers on lab benches launch pre-configured safety briefs on students' phones.
- **SDS & Equipment Manual Quick-Links:** Attach campus-specific lab emergency contacts, breaker locations, and local Safety Data Sheets per equipment module.
