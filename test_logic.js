#!/usr/bin/env node
'use strict';

/**
 * LabGuard AI — Core Scoring Engine & Integrity Test Suite
 * Extracts and executes the exact on-device logistic scoring engine
 * embedded in index.html with zero external dependencies.
 *
 * Run: node test_logic.js
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const INDEX_PATH = path.join(__dirname, 'index.html');
const html = fs.readFileSync(INDEX_PATH, 'utf8');

function extractEngine(sourceHtml) {
  const startMarker = '/* === LABGUARD_ENGINE_START === */';
  const endMarker = '/* === LABGUARD_ENGINE_END === */';
  const startIdx = sourceHtml.indexOf(startMarker);
  const endIdx = sourceHtml.indexOf(endMarker);

  assert.ok(startIdx !== -1 && endIdx !== -1 && endIdx > startIdx,
    'Could not locate LABGUARD_ENGINE markers inside index.html');

  const engineCode = sourceHtml.slice(startIdx, endIdx + endMarker.length);
  const mod = { exports: {} };
  const loader = new Function('module', 'exports', engineCode);
  loader(mod, mod.exports);
  return mod.exports;
}

const E = extractEngine(html);

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

// 1. Sigmoid mathematical properties
test('1. Sigmoid function satisfies symmetry, bounds, and monotonicity', () => {
  assert.strictEqual(E.sigmoid(0), 0.5);
  assert.ok(E.sigmoid(-5) < E.sigmoid(0) && E.sigmoid(0) < E.sigmoid(5));
  assert.ok(E.sigmoid(100) <= 1 && E.sigmoid(100) > 0.999999);
  assert.ok(E.sigmoid(-100) >= 0 && E.sigmoid(-100) < 0.000001);
  assert.ok(Math.abs((E.sigmoid(2.3) + E.sigmoid(-2.3)) - 1) < 1e-12);
});

// 2. Model metadata & synthetic training data disclosure
test('2. Model metadata exposes all 6 equipment types and synthetic disclosure', () => {
  const ids = E.EQUIPMENT.map((e) => e.id).sort();
  assert.deepStrictEqual(ids, ['battery', 'chemical', 'cnc', 'lidar', 'quadruped', 'soldering']);
  assert.ok(typeof E.MODEL_META.intercept === 'number' && E.MODEL_META.intercept < 0);
  assert.ok(/synthetic/i.test(E.MODEL_META.syntheticDisclosure), 'Must disclose synthetic training data');
  assert.ok(E.MODEL_META.syntheticSamples >= 1000);
  assert.ok(E.getAllModelCoefficients().length >= 30);
});

// 3. Empty idle bench baseline is low risk and bounded
test('3. Empty lab bench produces low bounded risk score', () => {
  const res = E.evaluate({
    equipment: [],
    ventilation: 'standard_hvac',
    workspace: 'clear',
    supervision: 'buddy',
    experience: 'intermediate',
    sessionHours: 2,
    prototypeMode: false,
    appliedControls: []
  });
  assert.ok(res.before.score >= 0 && res.before.score <= 25, `Expected low idle score, got ${res.before.score}`);
  assert.strictEqual(res.before.classification.tier, 'LOW');
  assert.strictEqual(res.before.score, res.after.score);
  assert.strictEqual(res.activeInteractions.length, 0);
});

// 4. Every individual equipment item strictly increases logit over empty baseline
test('4. Selecting any single equipment strictly increases risk logit over baseline', () => {
  const baseConfig = {
    equipment: [],
    ventilation: 'standard_hvac',
    workspace: 'moderate',
    supervision: 'buddy',
    experience: 'intermediate',
    sessionHours: 2,
    prototypeMode: false,
    appliedControls: []
  };
  const baseRes = E.evaluate(baseConfig);

  for (const eq of E.EQUIPMENT) {
    const res = E.evaluate({ ...baseConfig, equipment: [eq.id] });
    assert.ok(res.before.logit > baseRes.before.logit, `Expected ${eq.id} to increase logit`);
    assert.ok(res.before.score >= baseRes.before.score, `Expected ${eq.id} to not reduce risk score`);
  }
});

// 5. Experience level monotonicity
test('5. Operator experience strictly orders risk: Novice > Intermediate > Experienced > Lab Lead', () => {
  const levels = ['novice', 'intermediate', 'experienced', 'lead'];
  const logits = levels.map((experience) => E.evaluate({
    equipment: ['quadruped', 'battery'],
    ventilation: 'standard_hvac',
    workspace: 'moderate',
    supervision: 'buddy',
    experience,
    sessionHours: 2,
    prototypeMode: false,
    appliedControls: []
  }).before.logit);

  assert.ok(logits[0] > logits[1] && logits[1] > logits[2] && logits[2] > logits[3],
    `Expected strictly decreasing logits, got ${JSON.stringify(logits)}`);
});

// 6. Environment condition monotonicity
test('6. Degraded environment (poor vent + crowded + solo + fatigue) strictly increases risk', () => {
  const optimal = E.evaluate({
    equipment: ['soldering', 'chemical'],
    ventilation: 'fume_hood',
    workspace: 'clear',
    supervision: 'instructor',
    experience: 'intermediate',
    sessionHours: 1,
    prototypeMode: false,
    appliedControls: []
  });
  const nominal = E.evaluate({
    equipment: ['soldering', 'chemical'],
    ventilation: 'standard_hvac',
    workspace: 'moderate',
    supervision: 'buddy',
    experience: 'intermediate',
    sessionHours: 2,
    prototypeMode: false,
    appliedControls: []
  });
  const degraded = E.evaluate({
    equipment: ['soldering', 'chemical'],
    ventilation: 'poor',
    workspace: 'crowded',
    supervision: 'solo',
    experience: 'intermediate',
    sessionHours: 7,
    prototypeMode: true,
    appliedControls: []
  });

  assert.ok(optimal.before.logit < nominal.before.logit && nominal.before.logit < degraded.before.logit);
  assert.ok(optimal.before.score < nominal.before.score && nominal.before.score < degraded.before.score);
});

// 7. Super-additive pairwise interaction terms trigger properly
test('7. Compounding interaction terms (Battery+Soldering & Chemical+Soldering) are super-additive', () => {
  const common = {
    ventilation: 'standard_hvac',
    workspace: 'moderate',
    supervision: 'buddy',
    experience: 'intermediate',
    sessionHours: 2,
    prototypeMode: false,
    appliedControls: []
  };

  const rEmpty = E.evaluate({ ...common, equipment: [] }).before.logit;
  const rBat = E.evaluate({ ...common, equipment: ['battery'] }).before.logit;
  const rSol = E.evaluate({ ...common, equipment: ['soldering'] }).before.logit;
  const rBoth = E.evaluate({ ...common, equipment: ['battery', 'soldering'] });

  const additiveOnly = rEmpty + (rBat - rEmpty) + (rSol - rEmpty);
  assert.ok(rBoth.before.logit > additiveOnly + 0.5,
    `Expected Battery+Soldering interaction boost: got ${rBoth.before.logit} vs additive ${additiveOnly}`);
  assert.ok(rBoth.activeInteractions.some((ix) => ix.id === 'ix_battery_soldering'));

  const rChemSol = E.evaluate({ ...common, equipment: ['chemical', 'soldering'] });
  assert.ok(rChemSol.activeInteractions.some((ix) => ix.id === 'ix_chemical_soldering'));
});

// 8. Hazard domain specialization across equipment types
test('8. Domain sub-models peak in expected hazard domains per equipment type', () => {
  const getDom = (res, id) => res.domains.find((d) => d.id === id).beforeScore;
  const common = { ventilation: 'standard_hvac', workspace: 'moderate', supervision: 'buddy', experience: 'intermediate', sessionHours: 2, prototypeMode: false, appliedControls: [] };

  const rLidar = E.evaluate({ ...common, equipment: ['lidar'] });
  assert.ok(getDom(rLidar, 'optical') > getDom(rLidar, 'chemical') && getDom(rLidar, 'optical') > getDom(rLidar, 'mechanical'));

  const rChem = E.evaluate({ ...common, equipment: ['chemical'] });
  assert.ok(getDom(rChem, 'chemical') > getDom(rChem, 'optical') && getDom(rChem, 'chemical') > getDom(rChem, 'mechanical'));

  const rCnc = E.evaluate({ ...common, equipment: ['cnc'] });
  assert.ok(getDom(rCnc, 'mechanical') > getDom(rCnc, 'optical') && getDom(rCnc, 'mechanical') > getDom(rCnc, 'chemical'));

  const rBat = E.evaluate({ ...common, equipment: ['battery'] });
  assert.ok(getDom(rBat, 'fire') > getDom(rBat, 'mechanical') && getDom(rBat, 'electrical') > getDom(rBat, 'mechanical'));
});

// 9. Dynamic PPE checklist generation matches active equipment
test('9. PPE checklist adapts dynamically to selected equipment', () => {
  const rLidar = E.evaluate({ equipment: ['lidar'] });
  assert.ok(rLidar.ppe.some((p) => p.id === 'ppe_laser_goggles'), 'LiDAR must require laser eyewear');
  assert.ok(!rLidar.ppe.some((p) => p.id === 'ppe_nitrile_gloves'), 'LiDAR alone should not trigger chemical gloves');

  const rChem = E.evaluate({ equipment: ['chemical'] });
  assert.ok(rChem.ppe.some((p) => p.id === 'ppe_chemical_goggles'));
  assert.ok(rChem.ppe.some((p) => p.id === 'ppe_nitrile_gloves'));

  const rCnc = E.evaluate({ equipment: ['cnc'] });
  assert.ok(rCnc.ppe.some((p) => p.id === 'ppe_cnc_attire'));
});

// 10. Dynamic mitigation plan includes interaction-specific ignition isolation step
test('10. Mitigation plan triggers ignition-free isolation step for compounding ignition pairs', () => {
  const rPair = E.evaluate({ equipment: ['chemical', 'soldering'] });
  assert.ok(rPair.mitigations.some((m) => m.id === 'mit_isolate_ignition'),
    'Chemical + Soldering must trigger ignition isolation step');
  assert.strictEqual(rPair.mitigations[0].tier, 'Elimination',
    'Hierarchy of Controls must sort Elimination controls first');

  const rLidarOnly = E.evaluate({ equipment: ['lidar'] });
  assert.ok(!rLidarOnly.mitigations.some((m) => m.id === 'mit_isolate_ignition'));
});

// 11. Before / After mitigation comparison reduces score strictly
test('11. Applying PPE and mitigation controls reduces residual score vs baseline', () => {
  const baseState = {
    equipment: ['quadruped', 'lidar', 'battery'],
    ventilation: 'standard_hvac',
    workspace: 'moderate',
    supervision: 'buddy',
    experience: 'intermediate',
    sessionHours: 3,
    prototypeMode: true,
    appliedControls: []
  };
  const unmitigated = E.evaluate(baseState);
  const allControlIds = unmitigated.ppe.map((p) => p.id).concat(unmitigated.mitigations.map((m) => m.id));
  const mitigated = E.evaluate({ ...baseState, appliedControls: allControlIds });

  assert.ok(mitigated.after.score < mitigated.before.score,
    `Expected mitigated (${mitigated.after.score}) < baseline (${mitigated.before.score})`);
  assert.ok(mitigated.comparison.pointReduction >= 25,
    `Expected meaningful risk drop, got -${mitigated.comparison.pointReduction} pts`);
  assert.ok(mitigated.comparison.reductionPct > 30);
  assert.ok(mitigated.comparison.logOddsDelta < 0);
});

// 12. Mathematical exactness: sum of active contributions equals exact model logit
test('12. Feature log-odds attributions sum exactly to the logistic model logit z', () => {
  const states = [
    E.PRESETS[0].state,
    E.PRESETS[1].state,
    {
      equipment: ['quadruped', 'cnc', 'chemical', 'soldering'],
      ventilation: 'poor',
      workspace: 'crowded',
      supervision: 'solo',
      experience: 'novice',
      sessionHours: 7.5,
      prototypeMode: true,
      appliedControls: ['ppe_safety_glasses', 'mit_isolate_ignition', 'mit_fume_extraction', 'mit_buddy_supervision']
    }
  ];

  for (const st of states) {
    const res = E.evaluate(st);
    const sumContrib = res.contributions.reduce((acc, c) => acc + c.contribution, 0);
    assert.ok(Math.abs(sumContrib - res.after.logit) < 1e-9,
      `Contribution sum ${sumContrib} did not match logit ${res.after.logit}`);
  }
});

// 13. Extreme edge cases remain numerically stable and within [0, 100]
test('13. Extreme all-on and all-off inputs stay bounded in [0, 100] with no NaN', () => {
  const maxState = {
    equipment: ['quadruped', 'lidar', 'battery', 'soldering', 'cnc', 'chemical'],
    ventilation: 'poor',
    workspace: 'crowded',
    supervision: 'solo',
    experience: 'novice',
    sessionHours: 99, // out-of-range clamp test
    prototypeMode: true,
    appliedControls: ['nonexistent_control_id']
  };
  const rMax = E.evaluate(maxState);
  assert.strictEqual(rMax.state.sessionHours, 8);
  assert.ok(Number.isFinite(rMax.before.score) && rMax.before.score >= 0 && rMax.before.score <= 100);
  assert.ok(Number.isFinite(rMax.after.score) && rMax.after.score >= 0 && rMax.after.score <= 100);
  assert.strictEqual(rMax.comparison.appliedCount, 0, 'Invalid control IDs must be ignored');

  const rEmptyInvalid = E.evaluate({ equipment: ['invalid_eq'], ventilation: 'bogus', experience: 'bogus', sessionHours: -5 });
  assert.strictEqual(rEmptyInvalid.state.equipment.length, 0);
  assert.strictEqual(rEmptyInvalid.state.sessionHours, 1);
  assert.ok(rEmptyInvalid.after.score >= 0 && rEmptyInvalid.after.score <= 100);
});

// 14. Scenario presets evaluate cleanly and preserve expected risk ordering
test('14. Built-in scenario presets evaluate properly and maintain risk hierarchy', () => {
  assert.ok(E.PRESETS.length >= 6);
  const scores = {};
  for (const preset of E.PRESETS) {
    const res = E.evaluate(preset.state);
    scores[preset.id] = res.before.score;
    assert.ok(res.before.score >= 0 && res.before.score <= 100);
  }
  assert.ok(scores.clean_lidar < 25, `Expected Clean LiDAR < 25, got ${scores.clean_lidar}`);
  assert.ok(scores.lipo_rush >= 85, `Expected Late-Night LiPo Rush >= 85, got ${scores.lipo_rush}`);
  assert.ok(scores.quadruped_field > scores.pcb_rework && scores.pcb_rework > scores.clean_lidar,
    `Unexpected preset ordering: ${JSON.stringify(scores)}`);
});

// 15. Risk tier classification thresholds
test('15. Risk tier classification thresholds map correctly at boundaries', () => {
  assert.strictEqual(E.classifyRisk(0).tier, 'LOW');
  assert.strictEqual(E.classifyRisk(29).tier, 'LOW');
  assert.strictEqual(E.classifyRisk(30).tier, 'MODERATE');
  assert.strictEqual(E.classifyRisk(54).tier, 'MODERATE');
  assert.strictEqual(E.classifyRisk(55).tier, 'ELEVATED');
  assert.strictEqual(E.classifyRisk(77).tier, 'ELEVATED');
  assert.strictEqual(E.classifyRisk(78).tier, 'CRITICAL');
  assert.strictEqual(E.classifyRisk(100).tier, 'CRITICAL');
});

// 16. Printable Safety Brief Markdown generator includes required disclosures and sections
test('16. Safety brief generator produces complete brief with scores, PPE, mitigations, and disclosure', () => {
  const res = E.evaluate(E.PRESETS[0].state);
  const md = E.generateBriefMarkdown(res, '2026-12-22T01:30:00Z');
  assert.ok(md.includes('LabGuard AI'));
  assert.ok(md.includes('Quadruped Robot'));
  assert.ok(md.includes(String(res.before.score) + '/100'));
  assert.ok(md.includes('Required & Recommended PPE Checklist'));
  assert.ok(md.includes('Step-by-Step Mitigation Plan'));
  assert.ok(/synthetic/i.test(md));
  assert.ok(/Antigravity/i.test(md));
});

// 17. Incident log record builder sanitizes and snapshots scan data
test('17. Incident record creation sanitizes inputs and captures risk telemetry', () => {
  const res = E.evaluate(E.PRESETS[1].state);
  const rec = E.createIncidentRecord({
    title: '  Bench LiPo Thermal Check  ',
    type: 'nearmiss',
    reporter: 'SLAY_USER_WITH_LONG_NAME',
    notes: 'Isolated pack immediately.'
  }, res);
  assert.ok(rec.id.startsWith('lg_'));
  assert.strictEqual(rec.title, 'Bench LiPo Thermal Check');
  assert.strictEqual(rec.type, 'nearmiss');
  assert.ok(rec.reporter.length <= 16);
  assert.strictEqual(rec.beforeScore, res.before.score);
  assert.strictEqual(rec.afterScore, res.after.score);
  assert.deepStrictEqual(rec.equipment, ['battery', 'soldering']);
});

// 18. Zero-external-resource & disclosure audit of index.html
test('18. index.html has zero external resources and includes AI + synthetic model disclosures', () => {
  assert.ok(!/<script[^>]+src=/i.test(html), 'index.html must not load external scripts');
  assert.ok(!/<link[^>]+href=/i.test(html), 'index.html must not load external stylesheets/fonts');
  assert.ok(!/https?:\/\//i.test(html), 'index.html must contain zero external HTTP/HTTPS URLs');
  assert.ok(/Antigravity/i.test(html) && /Gemini/i.test(html), 'Footer must disclose Antigravity / Gemini');
  assert.ok(/synthetic/i.test(html), 'App must disclose synthetic training data');
});

// 19. Full embedded <script> parses cleanly and all referenced DOM IDs exist in markup
test('19. Full index.html <script> has valid JS syntax and all referenced DOM IDs exist', () => {
  const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
  assert.ok(scriptMatch && scriptMatch[1], 'Expected embedded <script> block in index.html');
  new Function(scriptMatch[1]);

  const markup = html.slice(0, html.indexOf('<script>'));
  const definedIds = new Set(Array.from(markup.matchAll(/id="([^"]+)"/g), (m) => m[1]));
  const referencedIds = Array.from(scriptMatch[1].matchAll(/getElementById\('([^']+)'\)/g), (m) => m[1]);
  const missing = referencedIds.filter((id) => !definedIds.has(id));
  assert.deepStrictEqual(missing, [], `Missing DOM element IDs: ${missing.join(', ')}`);
});

// Execute all tests
let passed = 0;
let failed = 0;

console.log('\nLabGuard AI — Core Logic & Integrity Test Suite');
console.log('================================================');

for (const t of tests) {
  try {
    t.fn();
    passed++;
    console.log(`  [PASS] ${t.name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${t.name}`);
    console.error(`         ${err.message}`);
  }
}

console.log('------------------------------------------------');
console.log(`Total: ${tests.length} | Passed: ${passed} | Failed: ${failed}\n`);

if (failed > 0) {
  process.exit(1);
}
