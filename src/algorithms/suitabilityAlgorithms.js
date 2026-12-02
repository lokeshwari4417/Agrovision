import { CROPS_DATA } from '../data/cropsData.js';

/**
 * Deterministic rule-based crop suitability scorer.
 * Compares user soil parameters against each crop's reference ranges.
 * Not machine learning; all scores are 100% reproducible from inputs.
 */

function rangeFitScore(value, min, max, tolerance) {
  if (value >= min && value <= max) return 100;
  const dist = value < min ? min - value : value - max;
  const ratio = Math.min(1, dist / tolerance);
  return Math.max(10, Math.round(100 - ratio * 85));
}

export function evaluateCropSuitability(rawInput) {
  const input = {
    ph: Number(rawInput.ph),
    nitrogen: Number(rawInput.nitrogen),
    phosphorus: Number(rawInput.phosphorus),
    potassium: Number(rawInput.potassium),
    moisture: Number(rawInput.moisture),
    soilType: rawInput.soilType,
  };

  const results = CROPS_DATA.map((crop) => {
    const req = crop.soilRequirements;
    const phScore = rangeFitScore(input.ph, req.phMin, req.phMax, 1.5);
    const nScore = rangeFitScore(input.nitrogen, req.nitrogenMin, req.nitrogenMax, 60);
    const pScore = rangeFitScore(input.phosphorus, req.phosphorusMin, req.phosphorusMax, 45);
    const kScore = rangeFitScore(input.potassium, req.potassiumMin, req.potassiumMax, 60);
    const moistureScore = rangeFitScore(input.moisture, req.moistureMin, req.moistureMax, 30);
    const soilTypeMatch = req.preferredSoils.includes(input.soilType);
    const soilTypeScore = soilTypeMatch ? 100 : 62;

    const totalScore = Math.round(
      phScore * 0.24 +
        nScore * 0.18 +
        pScore * 0.15 +
        kScore * 0.15 +
        moistureScore * 0.16 +
        soilTypeScore * 0.12
    );

    const limitingFactors = [];
    if (phScore < 75) {
      limitingFactors.push(
        `Soil pH (${input.ph}) is outside ${crop.name}'s preferred ${req.phMin}–${req.phMax} range.`
      );
    }
    if (nScore < 75) {
      limitingFactors.push(
        `Nitrogen (${input.nitrogen} mg/kg) differs from ${crop.name}'s ${req.nitrogenMin}–${req.nitrogenMax} mg/kg band.`
      );
    }
    if (pScore < 75) {
      limitingFactors.push(
        `Phosphorus (${input.phosphorus} mg/kg) differs from ${crop.name}'s ${req.phosphorusMin}–${req.phosphorusMax} mg/kg band.`
      );
    }
    if (kScore < 75) {
      limitingFactors.push(
        `Potassium (${input.potassium} mg/kg) differs from ${crop.name}'s ${req.potassiumMin}–${req.potassiumMax} mg/kg band.`
      );
    }
    if (moistureScore < 75) {
      limitingFactors.push(
        `Moisture (${input.moisture}%) is outside ${req.moistureMin}–${req.moistureMax}% optimal range.`
      );
    }
    if (!soilTypeMatch) {
      limitingFactors.push(
        `${input.soilType} is not in ${crop.name}'s preferred textures (${req.preferredSoils.join(', ')}).`
      );
    }

    let tier = 'Low Suitability';
    if (totalScore >= 82) tier = 'Highly Suitable';
    else if (totalScore >= 65) tier = 'Moderately Suitable';

    return {
      id: crop.id,
      name: crop.name,
      category: crop.category,
      season: crop.season,
      score: totalScore,
      tier,
      breakdown: {
        phScore,
        nScore,
        pScore,
        kScore,
        moistureScore,
        soilTypeScore,
      },
      limitingFactors,
      reasons:
        limitingFactors.length === 0
          ? [`All evaluated parameters fall within ${crop.name}'s reference ranges.`]
          : limitingFactors,
    };
  }).sort((a, b) => b.score - a.score);

  const topCrop = results[0];
  const improvementSuggestions = [];
  if (topCrop && topCrop.limitingFactors.length > 0) {
    improvementSuggestions.push(
      `To improve conditions for ${topCrop.name}, address: ${topCrop.limitingFactors[0]}`
    );
  }
  improvementSuggestions.push(
    'Validate soil nutrients with a regional agricultural laboratory before making large-scale planting or input decisions.'
  );

  return {
    input,
    rankings: results,
    topCrop,
    improvementSuggestions,
  };
}
