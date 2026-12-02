import { getCropById } from '../data/cropsData.js';

/**
 * Transparent local irrigation estimation model.
 * Uses documented crop base water demand, growth stage Kc factors,
 * soil retention factors, and irrigation method efficiency.
 * Does NOT use live weather or sensor data.
 */

export const GROWTH_STAGES = [
  { id: 'initial', label: 'Initial / Seedling', kcFactor: 0.55 },
  { id: 'vegetative', label: 'Vegetative / Rapid Growth', kcFactor: 0.9 },
  { id: 'flowering', label: 'Flowering / Fruit Set (Peak)', kcFactor: 1.15 },
  { id: 'ripening', label: 'Maturation / Ripening', kcFactor: 0.75 },
];

export const IRRIGATION_METHODS = [
  { id: 'drip', label: 'Drip Irrigation (~90% efficiency)', efficiency: 0.9 },
  { id: 'sprinkler', label: 'Sprinkler Irrigation (~75% efficiency)', efficiency: 0.75 },
  { id: 'furrow', label: 'Furrow / Surface (~60% efficiency)', efficiency: 0.6 },
  { id: 'flood', label: 'Basin / Flood (~50% efficiency)', efficiency: 0.5 },
];

export const AREA_UNITS = [
  { id: 'hectares', label: 'Hectares (ha)', sqMetersPerUnit: 10000 },
  { id: 'acres', label: 'Acres', sqMetersPerUnit: 4046.86 },
  { id: 'sqm', label: 'Square Meters (m²)', sqMetersPerUnit: 1 },
];

const SOIL_INTERVAL_DAYS = {
  Sandy: 2,
  'Sandy Loam': 3,
  Loamy: 4,
  'Silty Loam': 4,
  'Clay Loam': 5,
  Clay: 6,
};

function isBlank(val) {
  return val === '' || val === null || val === undefined || String(val).trim() === '';
}

export function validateIrrigationInput(input) {
  const errors = {};
  const area = Number(input.area);
  const moisture = Number(input.soilMoisture);

  if (!input.cropId) errors.cropId = 'Select a crop.';
  if (isBlank(input.area) || Number.isNaN(area) || area <= 0 || area > 100000) {
    errors.area = 'Land area must be greater than 0 and at most 100,000.';
  }
  if (isBlank(input.soilMoisture) || Number.isNaN(moisture) || moisture < 0 || moisture > 100) {
    errors.soilMoisture = 'Current soil moisture must be between 0% and 100%.';
  }
  if (!input.soilType) errors.soilType = 'Select a soil type.';
  if (!input.growthStage) errors.growthStage = 'Select a growth stage.';
  if (!input.method) errors.method = 'Select an irrigation method.';

  return errors;
}

export function calculateIrrigationPlan(rawInput) {
  const crop = getCropById(rawInput.cropId);
  const stage = GROWTH_STAGES.find((s) => s.id === rawInput.growthStage) || GROWTH_STAGES[1];
  const method = IRRIGATION_METHODS.find((m) => m.id === rawInput.method) || IRRIGATION_METHODS[0];
  const unit = AREA_UNITS.find((u) => u.id === rawInput.areaUnit) || AREA_UNITS[0];

  const area = Number(rawInput.area);
  const soilMoisture = Number(rawInput.soilMoisture);
  const areaSqMeters = area * unit.sqMetersPerUnit;

  // Daily net crop water requirement (mm/day)
  const netMmPerDay = (crop?.baseWaterMmPerDay || 4.5) * stage.kcFactor;

  // Moisture adjustment factor: if soil is already very wet (>75%), reduce immediate cycle
  let moistureMultiplier = 1.0;
  let moistureNote = 'Soil moisture is in a normal range; standard irrigation cycle applies.';
  if (soilMoisture >= 75) {
    moistureMultiplier = 0.35;
    moistureNote = 'Current soil moisture is high (≥75%); delay or reduce the next irrigation cycle.';
  } else if (soilMoisture >= 60) {
    moistureMultiplier = 0.75;
    moistureNote = 'Moderate-high moisture detected; reduced top-up volume estimated.';
  } else if (soilMoisture < 30) {
    moistureMultiplier = 1.15;
    moistureNote = 'Low starting soil moisture (<30%); slightly higher initial replenishment estimated.';
  }

  const baseIntervalDays = SOIL_INTERVAL_DAYS[rawInput.soilType] || 4;
  const netMmPerCycle = netMmPerDay * baseIntervalDays * moistureMultiplier;
  const grossMmPerCycle = netMmPerCycle / method.efficiency;

  // 1 mm over 1 m² = 1 liter
  const totalWaterLiters = Math.round(grossMmPerCycle * areaSqMeters);
  const dailyWaterLiters = Math.round((netMmPerDay / method.efficiency) * areaSqMeters);

  // Build 7-day schedule projection
  const schedule = Array.from({ length: 7 }, (_, idx) => {
    const dayNum = idx + 1;
    const isIrrigationDay = idx % baseIntervalDays === 0;
    return {
      day: `Day ${dayNum}`,
      liters: isIrrigationDay ? totalWaterLiters : 0,
      status: isIrrigationDay ? 'Irrigate' : 'Monitor',
    };
  });

  const waterSavingTips = [
    method.id !== 'drip'
      ? 'Switching to drip irrigation (~90% efficiency) can significantly reduce evaporation and runoff losses.'
      : 'Drip irrigation is already high-efficiency; inspect emitters periodically for clogging.',
    'Irrigate early in the morning or late afternoon to minimize evaporation.',
    'Apply organic mulch to reduce surface evaporation and stabilize root-zone moisture.',
  ];

  return {
    cropId: crop?.id || rawInput.cropId,
    cropName: crop?.name || 'Selected Crop',
    input: {
      area,
      areaUnit: rawInput.areaUnit,
      soilType: rawInput.soilType,
      soilMoisture,
      growthStage: stage.label,
      method: method.label,
    },
    netMmPerDay: Number(netMmPerDay.toFixed(2)),
    grossMmPerCycle: Number(grossMmPerCycle.toFixed(2)),
    intervalDays: baseIntervalDays,
    dailyWaterLiters,
    totalWaterLiters,
    moistureNote,
    schedule,
    waterSavingTips,
    formulaExplanation: [
      `Base crop ET estimate (${crop?.baseWaterMmPerDay} mm/day) × Stage factor (${stage.kcFactor}) = ${netMmPerDay.toFixed(2)} mm/day net.`,
      `Soil texture (${rawInput.soilType}) sets a ${baseIntervalDays}-day cycle interval.`,
      `Adjusted for current moisture (${soilMoisture}% → ×${moistureMultiplier}) and divided by ${method.id} efficiency (${Math.round(method.efficiency * 100)}%).`,
      `1 mm depth across ${Math.round(areaSqMeters).toLocaleString()} m² = ${Math.round(areaSqMeters).toLocaleString()} L per mm.`,
    ],
  };
}
