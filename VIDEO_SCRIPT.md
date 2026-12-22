# LabGuard AI — Demo Video Script (2:35, Screen Recording Only / No Face)

**Format:** 1080p full-screen browser capture of `index.html` + clean voiceover narration (no webcam/face required).  
**Target Duration:** ~2 minutes 35 seconds (~385 spoken words at a calm 150 wpm pace).  
**Preparation Before Recording:**
1. Open `index.html` in a clean browser window (1440×900 or 1920×1080, zoom 100%, bookmarks bar hidden).
2. Clear `localStorage` once (`Application -> Local Storage -> Clear`) and reload so the default **Autonomous Quadruped Test** preset and the 2 `[Demo Seed]` log records load cleanly.
3. Have a terminal window ready in the background to briefly show `node test_logic.js` passing near the end.

---

## [0:00 – 0:22] Hook & Problem (~55 words)
**On-Screen Action:**
- Hold on the **LabGuard AI** dark telemetry dashboard showing the **Autonomous Quadruped Test** preset (`82/100 CRITICAL`).
- Slowly glide cursor across the top header (`LabGuard AI`, `On-Device Logistic ML`, `Synthetic Model`) and the 6 equipment cards on the left.

**Voiceover:**
> "Late-night capstone sessions in university engineering labs combine hazards that static safety PDFs never catch—like running a high-torque quadruped robot with a spinning LiDAR and a 48-volt battery pack on a shared bench. Meet **LabGuard AI**: a zero-dependency, on-device machine learning risk scanner and mitigation simulator built for university engineering labs."

---

## [0:22 – 0:58] Multi-Equipment Scan & Compounding Hazards (~88 words)
**On-Screen Action:**
- Click the **`Late-Night LiPo Soldering Rush`** preset pill in the top Scenario Presets bar.
- Pause as the SVG gauge animates to **`99 CRITICAL`**, the clearance banner switches to **`HOLD — SUPERVISOR SIGN-OFF REQUIRED`**, and **3 amber Compounding Hazard banners** appear under Active Lab Equipment (`Battery Pack × Soldering`, `Soldering × Poor Ventilation`, `High-Hazard × Solo Work`).
- Hover over the **Hazard Domain Breakdown** bars (Fire & Runaway + Thermal & Electrical peaking) and click **`Radar`** to flash the 6-axis Canvas radar chart, then back to **`Bars`**.

**Voiceover:**
> "Instead of treating every piece of equipment independently, LabGuard AI models how hazards compound. Watch what happens when we load the **Late-Night LiPo Soldering Rush** preset: a novice soldering next to a high-discharge battery pack, solo, in poor ventilation, at hour six. The risk gauge spikes to **99 — Critical, Hold Work**. Beneath the equipment cards, the engine flags three super-additive interaction hazards, including thermal ignition between the soldering iron and LiPo pack, while the hazard breakdown and radar chart pinpoint Fire and Thermal risk."

---

## [0:58 – 1:34] Interactive PPE, Mitigation Plan & Before/After Delta (~92 words)
**On-Screen Action:**
- Click the **`Autonomous Quadruped Test`** preset pill (`82/100 CRITICAL`).
- In the **PPE & Mitigation Plan** tab, individually check **`ANSI Z87.1 Impact Safety Glasses`**, **`Wavelength-Matched Laser Eyewear (OD4+)`**, and step 1 **`Engage Overhead Gantry Tether & Test Hardware Wireless E-Stop`**—pause briefly after each click so viewers watch the SVG gauge, residual score, and hazard bars drop live.
- Click **`Apply All Controls`** in the hero bar (`82 CRITICAL` drops to **`23 LOW — CLEARED FOR LAB WORK`**, `-59 pts`, `72% reduction`).
- Click the **`Before / After Comparison`** tab to showcase the grouped Canvas bar chart across Overall Risk and all 6 hazard domains.

**Voiceover:**
> "Now let's switch to an **Autonomous Quadruped Field Test**, starting at **82 Critical**. LabGuard dynamically generates an ANSI-referenced PPE checklist and a Hierarchy-of-Controls mitigation plan. As we verify laser eyewear, an overhead gantry tether, hardware E-stop, and LiPo fire containment—each control updates the model in real time. Applying all nine controls drops residual risk from **82 Critical down to 23 Low**, a **72 percent reduction**. In the Before/After Comparison tab, students immediately see how each hazard domain improves before powering on hardware."

---

## [1:34 – 2:06] Explainable ML Model Inspector & Synthetic Disclosure (~78 words)
**On-Screen Action:**
- Glance briefly at the **ML Log-Odds Attribution** Canvas chart on the upper right (red/amber risk drivers on the right, emerald mitigations on the left).
- Click the **`ML Model & Coefficients`** tab.
- Highlight the **Synthetic Training Data Disclosure** callout and the live substituted logistic equation (`z = -2.05 ... -> P = ...`).
- Click the **`Interactions`** and **`Active Only`** filter pills to show exact weights (`w`), odds ratios (`e^w`), and rationale.

**Voiceover:**
> "In safety tools, students shouldn't have to trust a black box. LabGuard's **Log-Odds Attribution** chart shows exactly which inputs push risk up and which safeguards pull it down. Inside the **ML Model & Coefficients** tab, every single weight, pairwise interaction term, and odds ratio is completely transparent—alongside a clear disclosure that this illustrative on-device logistic model was calibrated on 2,400 synthetic lab scenarios, not empirical incident records, and assists rather than replaces institutional EHS."

---

## [2:06 – 2:35] Incident Log, Printable Safety Brief, Tests & Closing (~75 words)
**On-Screen Action:**
- Click **`Log Scan`** in the top header; the app jumps to **`Incident & Pre-Lab Log`** showing the newly recorded snapshot persisted in `localStorage` plus the logged risk-trend Canvas chart.
- Click **`Printable Safety Brief`** in the top header to open the crisp white-paper lab sign-off sheet with operator/TA signature lines and synthetic disclosure; scroll smoothly through it, then close modal.
- Briefly flash the terminal running `node test_logic.js` showing **19/19 PASS**.
- Return to `index.html` footer showing the **Antigravity / Gemini** & synthetic model disclosures.

**Voiceover:**
> "Teams can log pre-flight checks and near-misses locally with one click—complete with risk-trend tracking and JSON export—or generate a **Printable Pre-Flight Safety Brief** ready for operator and TA sign-off. The entire app is a single offline HTML file with zero external dependencies, backed by a 19-test Node verification suite that checks the live scoring engine directly. Built with Antigravity and Gemini for **SLAY HACKS 2026**—this is **LabGuard AI**."

---

## Recording & Audio Tips
- **Mouse speed:** Move smoothly and pause ~0.8 seconds after clicking presets or checkboxes so viewers can read the animated SVG gauge and Canvas chart transitions.
- **No face needed:** Keep system notifications off (Do Not Disturb) and record the browser window at 30–60 fps.
- **Export format:** MP4 (H.264, 1080p) ready for YouTube/Loom upload linked on Devpost.
