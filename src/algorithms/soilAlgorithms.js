/**
 * Rule-based educational soil analysis engine.
 * Every score and classification is deterministically computed from user inputs.
 */

export const SOIL_INPUT_LIMITS = {
  ph: { min: 3.5, max: 9.5, step: 0.1 },
  nitrogen: { min: 0, max: 300, step: 1 }, // mg/kg (ppm) or relative index
  phosphorus: { min: 0, max: 200, step: 1 },
  potassium: { min: 0, max: 300, step: 1 },
  moisture: { min: 0, max: 100, step: 1 },
};

function isBlank(val) {
  return val === '' || val === null || val === undefined || String(val).trim() === '';
}

export function validateSoilInput(input) {
  const errors = {};
  const ph = Number(input.ph);
  const n = Number(input.nitrogen);
  const p = Number(input.phosphorus);
  const k = Number(input.potassium);
  const moisture = Number(input.moisture);

  if (isBlank(input.ph) || Number.isNaN(ph) || ph < SOIL_INPUT_LIMITS.ph.min || ph > SOIL_INPUT_LIMITS.ph.max) {
    errors.ph = `Soil pH must be between ${SOIL_INPUT_LIMITS.ph.min} and ${SOIL_INPUT_LIMITS.ph.max}.`;
  }
  if (isBlank(input.nitrogen) || Number.isNaN(n) || n < SOIL_INPUT_LIMITS.nitrogen.min || n > SOIL_INPUT_LIMITS.nitrogen.max) {
    errors.nitrogen = `Nitrogen must be between ${SOIL_INPUT_LIMITS.nitrogen.min} and ${SOIL_INPUT_LIMITS.nitrogen.max} mg/kg.`;
  }
  if (isBlank(input.phosphorus) || Number.isNaN(p) || p < SOIL_INPUT_LIMITS.phosphorus.min || p > SOIL_INPUT_LIMITS.phosphorus.max) {
    errors.phosphorus = `Phosphorus must be between ${SOIL_INPUT_LIMITS.phosphorus.min} and ${SOIL_INPUT_LIMITS.phosphorus.max} mg/kg.`;
  }
  if (isBlank(input.potassium) || Number.isNaN(k) || k < SOIL_INPUT_LIMITS.potassium.min || k > SOIL_INPUT_LIMITS.potassium.max) {
    errors.potassium = `Potassium must be between ${SOIL_INPUT_LIMITS.potassium.min} and ${SOIL_INPUT_LIMITS.potassium.max} mg/kg.`;
  }
  if (isBlank(input.moisture) || Number.isNaN(moisture) || moisture < SOIL_INPUT_LIMITS.moisture.min || moisture > SOIL_INPUT_LIMITS.moisture.max) {
    errors.moisture = 'Soil moisture must be between 0% and 100%.';
  }
  if (!input.soilType) {
    errors.soilType = 'Please select a soil texture type.';
  }

  return errors;
}

function evaluateNutrient(value, lowThreshold, highThreshold) {
  if (value < lowThreshold) {
    return {
      status: 'Low',
      score: Math.max(20, Math.round((value / lowThreshold) * 65)),
      tone: 'amber',
    };
  }
  if (value <= highThreshold) {
    return {
      status: 'Optimal',
      score: 95,
      tone: 'green',
    };
  }
  return {
    status: 'High',
    score: Math.max(60, 95 - Math.round(((value - highThreshold) / highThreshold) * 30)),
    tone: 'yellow',
  };
}

function evaluatePh(ph) {
  if (ph < 5.5) {
    return { label: 'Strongly Acidic', status: 'Low', score: Math.max(25, Math.round((ph / 5.5) * 65)), tone: 'terracotta' };
  }
  if (ph < 6.0) {
    return { label: 'Slightly Acidic', status: 'Moderate', score: 80, tone: 'green' };
  }
  if (ph <= 7.2) {
    return { label: 'Neutral / Optimal', status: 'Optimal', score: 96, tone: 'green' };
  }
  if (ph <= 7.8) {
    return { label: 'Slightly Alkaline', status: 'Moderate', score: 78, tone: 'yellow' };
  }
  return { label: 'Strongly Alkaline', status: 'High', score: Math.max(25, Math.round((7.8 / ph) * 65)), tone: 'terracotta' };
}

function evaluateMoisture(moisture) {
  if (moisture < 30) {
    return { label: 'Dry', status: 'Low', score: Math.max(20, Math.round((moisture / 30) * 60)), tone: 'terracotta' };
  }
  if (moisture <= 75) {
    return { label: 'Adequate', status: 'Optimal', score: 92, tone: 'green' };
  }
  return { label: 'Saturated / Wet', status: 'High', score: Math.max(35, 90 - (moisture - 75)), tone: 'yellow' };
}

export function analyzeSoil(rawInput) {
  const input = {
    ph: Number(rawInput.ph),
    nitrogen: Number(rawInput.nitrogen),
    phosphorus: Number(rawInput.phosphorus),
    potassium: Number(rawInput.potassium),
    moisture: Number(rawInput.moisture),
    soilType: rawInput.soilType,
  };

  const phEval = evaluatePh(input.ph);
  const nEval = evaluateNutrient(input.nitrogen, 45, 130);
  const pEval = evaluateNutrient(input.phosphorus, 30, 90);
  const kEval = evaluateNutrient(input.potassium, 40, 140);
  const moistureEval = evaluateMoisture(input.moisture);

  const textureBonus = ['Loamy', 'Sandy Loam', 'Silty Loam', 'Clay Loam'].includes(input.soilType) ? 92 : 76;

  const overallScore = Math.round(
    phEval.score * 0.22 +
      nEval.score * 0.22 +
      pEval.score * 0.18 +
      kEval.score * 0.18 +
      moistureEval.score * 0.12 +
      textureBonus * 0.08
  );

  let conditionLabel = 'Needs Attention';
  if (overallScore >= 82) conditionLabel = 'Balanced & Productive';
  else if (overallScore >= 65) conditionLabel = 'Moderately Balanced';

  const guidance = [];
  if (input.ph < 5.8) {
    guidance.push(
      'Soil pH is acidic (<5.8), which can limit phosphorus and calcium availability. Consider agricultural lime based on a certified lab buffer-pH test.'
    );
  } else if (input.ph > 7.5) {
    guidance.push(
      'Soil pH is alkaline (>7.5), which may reduce micronutrient (iron, zinc) uptake. Incorporating compost or elemental sulfur (per local extension advice) can help.'
    );
  } else {
    guidance.push('Soil pH falls within a favorable range (5.8–7.5) for broad nutrient availability.');
  }

  if (nEval.status === 'Low') {
    guidance.push('Nitrogen is below general reference levels (<45 mg/kg). Incorporate well-rotted compost, legume cover crops, or split nitrogen applications.');
  }
  if (pEval.status === 'Low') {
    guidance.push('Phosphorus is low (<30 mg/kg). Root development may be slower; bone meal, rock phosphate, or starter phosphorus can help.');
  }
  if (kEval.status === 'Low') {
    guidance.push('Potassium is low (<40 mg/kg). Composted plant residues or potassium-rich amendments support stem strength and water regulation.');
  }
  if (moistureEval.status === 'Low') {
    guidance.push('Soil moisture is low (<30%). Organic mulching and timely irrigation are recommended before planting.');
  } else if (moistureEval.status === 'High') {
    guidance.push('Soil moisture is high (>75%). Ensure surface/subsurface drainage to prevent root hypoxia.');
  }

  const chartData = [
    { parameter: 'pH Balance', score: phEval.score, value: input.ph },
    { parameter: 'Nitrogen (N)', score: nEval.score, value: input.nitrogen },
    { parameter: 'Phosphorus (P)', score: pEval.score, value: input.phosphorus },
    { parameter: 'Potassium (K)', score: kEval.score, value: input.potassium },
    { parameter: 'Moisture', score: moistureEval.score, value: input.moisture },
  ];

  return {
    input,
    overallScore,
    conditionLabel,
    breakdown: {
      ph: phEval,
      nitrogen: nEval,
      phosphorus: pEval,
      potassium: kEval,
      moisture: moistureEval,
    },
    guidance,
    chartData,
    rulesExplanation: [
      'pH (22% weight): Optimal 6.0–7.2; penalties applied below 5.5 or above 7.8.',
      'Nitrogen (22% weight): General reference band 45–130 mg/kg.',
      'Phosphorus (18% weight): General reference band 30–90 mg/kg.',
      'Potassium (18% weight): General reference band 40–140 mg/kg.',
      'Moisture (12% weight) & Soil Texture (8% weight): Optimal 30–75% moisture and loamy/balanced textures.',
    ],
  };
}
