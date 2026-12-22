# LabGuard AI

**An on-device, explainable ML lab safety risk scanner and mitigation simulator for university engineering labs.**

Built for **SLAY HACKS 2026** | **Live Demo:** https://ppuu42777-cell.github.io/labguard-ai/ | **Repository:** https://github.com/ppuu42777-cell/labguard-ai

---

## Overview

University robotics, mechatronics, and prototyping labs routinely combine hazards that rarely exist in isolation — high-torque quadruped robots running beside Class 3R/3B LiDAR scanners, 6S LiPo battery packs sitting next to 380°C soldering irons, or desktop CNC mills operating near flammable IPA solvents during late-night capstone crunches.

**LabGuard AI** turns static PDF lab safety manuals into an interactive, **single-file, zero-dependency** pre-flight risk scanner that runs 100% locally in the browser:

- **Multi-Equipment Hazard Scanning:** Combine any subset of 6 engineering lab systems (`Quadruped Robot`, `LiDAR Scanner`, `Battery Pack`, `Soldering Station`, `CNC Mill / Router`, `Lab Chemicals`).
- **Compounding Interaction Detection:** Explicit pairwise ML interaction features flag super-additive hazard combinations (e.g., `Battery Pack × Soldering`, `Chemical × Soldering`, `Quadruped × Battery`, `Chemical × Poor Ventilation`, `High-Hazard × Solo Work`).
- **Environment & Human Factors:** Models ventilation/extraction, workspace clearance, buddy/TA supervision, operator experience level, first-run prototype state, and continuous session fatigue (1–8 hours).
- **Explainable On-Device Logistic Engine:** Real-time risk probability $P = \sigma(z)$, 6-domain hazard sub-models, interactive Canvas SHAP-style log-odds attribution chart, and a full searchable coefficient & odds-ratio ($e^w$) inspector.
- **Dynamic PPE Checklist & Hierarchy-of-Controls Mitigation Plan:** Equipment- and interaction-aware ANSI/EN/OSHA PPE checklist and prioritized mitigation steps (`Elimination → Engineering → Administrative → Emergency`) with real-time risk-point impact estimates.
- **Before / After Mitigation Simulator:** Toggle individual controls or simulate full mitigation to compare Baseline vs. Residual Risk across composite and per-domain Canvas/SVG visualizations.
- **Scenario Presets:** 6 one-click university lab scenarios ranging from *Clean LiDAR Calibration* (`9/100 LOW`) to *Autonomous Quadruped Test* (`82 → 23`) and *Late-Night LiPo Soldering Rush* (`99 → 72`).
- **Local Incident & Pre-Lab Log:** Persistent `localStorage` log supporting Pre-Lab Checks, Near-Misses, Incidents, and Audits with risk-trend sparkline and JSON export.
- **Printable Safety Brief:** Ink-friendly `@media print` lab clearance & sign-off sheet with in-app preview modal and Markdown clipboard export.

---

## On-Device ML Risk Model

LabGuard AI runs an interpretable **L2-regularized logistic regression model with pairwise interaction terms** directly on the client with zero API keys, zero cloud telemetry, and sub-millisecond inference:

$$z = \beta_0 + \sum_{e} w_e x_e + \sum_{c} w_c x_c + w_{\text{exp}} + w_{\text{fatigue}} \cdot x_{\text{fatigue}} + \sum_{(a,b)} w_{ab} x_a x_b + \sum_{k \in M_{\text{applied}}} w_k$$

$$P(\text{risk}) = \sigma(z) = \frac{1}{1 + e^{-z}}, \qquad \text{Risk Score} = \text{round}(100 \cdot P(\text{risk}))$$

### Risk Tiers & Lab Clearance
| Score Range | Risk Tier | Lab Clearance Action |
| :--- | :--- | :--- |
| `0 – 29` | **LOW** | Cleared for lab work |
| `30 – 54` | **MODERATE** | Proceed with required PPE |
| `55 – 77` | **ELEVATED** | Mitigations required before start |
| `78 – 100` | **CRITICAL** | Hold — supervisor sign-off required |

### Verified Scenario Benchmarks
| Scenario Preset | Unmitigated Baseline | With All Bench Controls | Triggered Interactions |
| :--- | :---: | :---: | :---: |
| Clean LiDAR Calibration | `9 / 100` (LOW) | `5 / 100` (LOW) | 0 |
| PCB Rework & IPA Bench | `51 / 100` (MODERATE) | `6 / 100` (LOW) | 1 |
| Desktop CNC Aluminum Mill | `75 / 100` (ELEVATED) | `10 / 100` (LOW) | 1 |
| Autonomous Quadruped Test | `82 / 100` (CRITICAL) | `23 / 100` (LOW) | 2 |
| Late-Night LiPo Soldering Rush | `99 / 100` (CRITICAL) | `72 / 100` (ELEVATED)* | 3 |
| Capstone Integration Crunch | `100 / 100` (CRITICAL) | `85 / 100` (CRITICAL)* | 5 |

*\*Intentionally models real safety engineering reality: PPE and bench checklists alone cannot make solo, fatigued, unventilated multi-hazard work "LOW risk" until root environmental and staffing factors are corrected.*

---

## Quick Start

Because LabGuard AI is a **single-file, zero-dependency** web application (no npm install, no build step, no external CDNs), you can launch it instantly:

1. **Open directly in any modern browser:**
   ```bash
   # macOS / Linux / Windows: open index.html directly, or serve locally:
   python3 -m http.server 8080
   # Visit http://localhost:8080
   ```
2. **Run the automated Node.js logic & integrity test suite:**
   ```bash
   node test_logic.js
   ```
   The test suite extracts and executes the exact `LabGuardEngine` directly from `index.html`, verifying mathematical invariants, monotonicity, pairwise interaction super-additivity, log-odds attribution additivity, PPE/mitigation generation, preset benchmarks, and zero-external-resource compliance.

---

## Project Structure

```text
.
├── index.html       # Complete zero-dependency LabGuard AI web application (HTML/CSS/SVG/Canvas/JS)
├── test_logic.js    # Zero-dependency Node.js test suite (19 assertions extracted directly from index.html)
├── README.md        # Project overview, model math, quick start, and disclosures
├── SUBMISSION.md    # SLAY HACKS 2026 Devpost submission copy
└── VIDEO_SCRIPT.md  # 2–3 minute faceless screen-recording demo script
```

---

## AI Tools & Illustrative Synthetic Data Disclosure

- **Illustrative Synthetic Model:** The logistic regression coefficients and domain sub-model weights in LabGuard AI were calibrated on an **illustrative synthetic dataset of N = 2,400 simulated university engineering lab configurations** informed by OSHA 29 CFR 1910, NFPA 45, ANSI Z136.1, and robotics lab safety heuristics — **not** real institutional or clinical incident records. LabGuard AI is an educational pre-lab decision-support tool and does **not** replace university Environmental Health & Safety (EHS) procedures, Safety Data Sheets (SDS), equipment manuals, or qualified lab supervision.
- **AI Development Tools Used:** Designed, engineered, and verified with assistance from **Antigravity / Gemini** (architecture, responsive dark UI, Canvas/SVG telemetry visualizations, synthetic logistic weight calibration, and automated test authoring).
- **Privacy:** 100% client-side execution with zero external requests, zero tracking, and local-only `localStorage` persistence.
