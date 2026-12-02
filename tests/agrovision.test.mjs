import test from 'node:test';
import assert from 'node:assert/strict';

import { validateSoilInput, analyzeSoil } from '../src/algorithms/soilAlgorithms.js';
import { evaluateCropSuitability } from '../src/algorithms/suitabilityAlgorithms.js';
import { validateIrrigationInput, calculateIrrigationPlan } from '../src/algorithms/irrigationAlgorithms.js';
import { generateFertilizerGuidance } from '../src/algorithms/fertilizerAlgorithms.js';
import { CROPS_DATA, getCropById } from '../src/data/cropsData.js';
import { getDiseaseInfo } from '../src/data/diseasesData.js';
import { storageService } from '../src/services/storageService.js';
import { analyzeLeafPixels } from '../src/services/leafColorAnalyzer.js';
import { validateImageFile } from '../src/services/imagePreprocessing.js';

// Mock window.localStorage for Node test environment
function createMockStorage(initial = {}) {
  const store = { ...initial };
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
    removeItem: (k) => {
      delete store[k];
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
  };
}

globalThis.window = { localStorage: createMockStorage() };

test('Soil validation rejects blank and out-of-range inputs', () => {
  const blankErrors = validateSoilInput({
    ph: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    soilType: '',
    moisture: '',
  });
  assert.equal(Object.keys(blankErrors).length, 6);

  const rangeErrors = validateSoilInput({
    ph: 12,
    nitrogen: -5,
    phosphorus: 500,
    potassium: -1,
    soilType: 'Loamy',
    moisture: 120,
  });
  assert.equal(Object.keys(rangeErrors).length, 5);
});

test('Soil analysis computes deterministic scores without blue theme tones', () => {
  const res = analyzeSoil({
    ph: 6.5,
    nitrogen: 80,
    phosphorus: 50,
    potassium: 90,
    soilType: 'Loamy',
    moisture: 60,
  });
  assert.ok(res.overallScore >= 85 && res.overallScore <= 100);
  assert.equal(res.conditionLabel, 'Balanced & Productive');
  assert.ok(Object.values(res.breakdown).every((b) => b.tone !== 'blue'));
});

test('Crop suitability ranks all 8 crops deterministically and reproducibly', () => {
  const input = {
    ph: 6.4,
    nitrogen: 80,
    phosphorus: 50,
    potassium: 85,
    soilType: 'Loamy',
    moisture: 60,
  };
  const run1 = evaluateCropSuitability(input);
  const run2 = evaluateCropSuitability(input);
  assert.equal(run1.rankings.length, 8);
  assert.deepEqual(run1.rankings, run2.rankings);
  assert.ok(run1.rankings[0].score >= run1.rankings[7].score);
});

test('Irrigation unit conversion (1 hectare == 10,000 sqm) and moisture adjustments', () => {
  const ha = calculateIrrigationPlan({
    cropId: 'tomato',
    area: 1,
    areaUnit: 'hectares',
    soilType: 'Loamy',
    soilMoisture: 45,
    growthStage: 'flowering',
    method: 'drip',
  });
  const sqm = calculateIrrigationPlan({
    cropId: 'tomato',
    area: 10000,
    areaUnit: 'sqm',
    soilType: 'Loamy',
    soilMoisture: 45,
    growthStage: 'flowering',
    method: 'drip',
  });
  assert.equal(ha.totalWaterLiters, sqm.totalWaterLiters);
  assert.equal(ha.schedule.length, 7);

  const blankIrr = validateIrrigationInput({
    cropId: '',
    area: '',
    areaUnit: 'hectares',
    soilType: '',
    soilMoisture: '',
    growthStage: '',
    method: '',
  });
  assert.ok(Object.keys(blankIrr).length >= 5);
});

test('Fertilizer guidance identifies low NPK and includes organic alternatives', () => {
  const fert = generateFertilizerGuidance({
    cropId: 'potato',
    nitrogen: 15,
    phosphorus: 15,
    potassium: 15,
    ph: 5.8,
    growthStage: 'Vegetative',
  });
  assert.equal(fert.nutrients.filter((n) => n.status === 'Deficient / Low').length, 3);
  assert.ok(fert.organicAlternatives.length > 0);
});

test('Crop and disease reference data integrity', () => {
  assert.equal(CROPS_DATA.length, 8);
  assert.equal(getCropById('tomato')?.name, 'Tomato');
  assert.equal(getCropById('nonexistent'), null);
  assert.equal(getDiseaseInfo('Tomato___healthy').isHealthy, true);
  assert.equal(getDiseaseInfo('Tomato___Early_blight').isHealthy, false);
});

test('LocalStorage service handles corrupted JSON safely and supports task CRUD', () => {
  globalThis.window.localStorage = createMockStorage({
    agrovision_farm_tasks_v1: '{invalid-json',
    agrovision_preferences_v1: 'corrupt',
  });

  // Should recover safely without throwing
  assert.deepEqual(storageService.getFarmTasks(), []);
  assert.equal(storageService.getPreferences().sidebarCollapsed, false);

  // Task CRUD
  const created = storageService.addFarmTask({
    title: 'Inspect drip lines',
    cropName: 'Tomato',
    category: 'Irrigation',
    dueDate: '2026-12-10',
    priority: 'High',
  });
  assert.equal(storageService.getFarmTasks().length, 1);

  storageService.updateFarmTask(created.id, { completed: true });
  assert.equal(storageService.getFarmTasks()[0].completed, true);

  storageService.deleteFarmTask(created.id);
  assert.equal(storageService.getFarmTasks().length, 0);

  // Clear all data
  storageService.saveSoilAnalysis({ overallScore: 88, conditionLabel: 'Balanced & Productive', input: { ph: 6.5, soilType: 'Loamy' } });
  assert.equal(storageService.getSoilAnalyses().length, 1);
  storageService.clearAllActivityData();
  assert.equal(storageService.getSoilAnalyses().length, 0);
});

function buildSolidRgba(width, height, r, g, b, a = 255) {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  }
  return buf;
}

test('Canvas leaf analyzer classifies healthy, stressed, damaged, unrelated, and invalid buffers', () => {
  // 1. Healthy green leaf (uniform lush green)
  const healthyBuf = buildSolidRgba(20, 20, 56, 138, 62);
  const healthyRes = analyzeLeafPixels(healthyBuf, 20, 20);
  assert.equal(healthyRes.status, 'Appears Healthy');
  assert.ok(healthyRes.proportions.greenPct >= 90);

  // 2. Stressed leaf (70% green + 30% yellow)
  const stressedBuf = buildSolidRgba(20, 20, 56, 138, 62);
  for (let i = 0; i < 120 * 4; i += 4) {
    stressedBuf[i] = 225;
    stressedBuf[i + 1] = 205;
    stressedBuf[i + 2] = 55;
  }
  const stressedRes = analyzeLeafPixels(stressedBuf, 20, 20);
  assert.equal(stressedRes.status, 'Possible Leaf Stress');
  assert.ok(stressedRes.proportions.yellowPct >= 25);

  // 3. Damaged leaf (60% green + 40% brown)
  const damagedBuf = buildSolidRgba(20, 20, 56, 138, 62);
  for (let i = 0; i < 160 * 4; i += 4) {
    damagedBuf[i] = 128;
    damagedBuf[i + 1] = 74;
    damagedBuf[i + 2] = 42;
  }
  const damagedRes = analyzeLeafPixels(damagedBuf, 20, 20);
  assert.equal(damagedRes.status, 'Possible Leaf Damage');
  assert.ok(damagedRes.proportions.brownPct >= 30);

  // 4. Unrelated image (e.g. blue sky)
  const skyBuf = buildSolidRgba(20, 20, 90, 165, 235);
  const skyRes = analyzeLeafPixels(skyBuf, 20, 20);
  assert.equal(skyRes.status, 'Unable to Determine');

  // 5. Invalid / empty buffer
  const emptyRes = analyzeLeafPixels(null, 0, 0);
  assert.equal(emptyRes.status, 'Unable to Determine');
});

test('Image file validation rejects invalid types and oversized files', () => {
  assert.equal(validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: 15 * 1024 * 1024 }).valid, false);
  assert.equal(validateImageFile({ name: 'empty.png', type: 'image/png', size: 0 }).valid, false);
  assert.equal(validateImageFile({ name: 'leaf.webp', type: 'image/webp', size: 250_000 }).valid, true);
});
