import { getCropById } from '../data/cropsData.js';

/**
 * General educational fertilizer & nutrient guidance engine.
 * Does NOT prescribe unsafe or unsupported chemical quantities.
 */

export function generateFertilizerGuidance(rawInput) {
  const crop = getCropById(rawInput.cropId);
  const nitrogen = Number(rawInput.nitrogen);
  const phosphorus = Number(rawInput.phosphorus);
  const potassium = Number(rawInput.potassium);
  const ph = Number(rawInput.ph);
  const growthStage = rawInput.growthStage || 'Vegetative';

  const req = crop?.soilRequirements || {
    phMin: 6.0,
    phMax: 7.0,
    nitrogenMin: 50,
    nitrogenMax: 120,
    phosphorusMin: 35,
    phosphorusMax: 85,
    potassiumMin: 45,
    potassiumMax: 120,
  };

  const evaluate = (val, min, max, name) => {
    if (val < min) return { name, value: val, status: 'Deficient / Low', target: `${min}–${max} mg/kg` };
    if (val > max) return { name, value: val, status: 'Excess / High', target: `${min}–${max} mg/kg` };
    return { name, value: val, status: 'Adequate', target: `${min}–${max} mg/kg` };
  };

  const nStatus = evaluate(nitrogen, req.nitrogenMin, req.nitrogenMax, 'Nitrogen (N)');
  const pStatus = evaluate(phosphorus, req.phosphorusMin, req.phosphorusMax, 'Phosphorus (P)');
  const kStatus = evaluate(potassium, req.potassiumMin, req.potassiumMax, 'Potassium (K)');

  const recommendations = [];
  const organicAlternatives = [];

  if (nStatus.status === 'Deficient / Low') {
    recommendations.push(
      `Nitrogen is below ${crop?.name || 'crop'}'s general reference (${req.nitrogenMin} mg/kg). During ${growthStage.toLowerCase()} growth, split nitrogen applications improve uptake and reduce leaching.`
    );
    organicAlternatives.push('Well-decomposed compost, vermicompost, or legume green manure (e.g., sunn hemp, clover).');
  } else if (nStatus.status === 'Excess / High') {
    recommendations.push(
      'Nitrogen is above the reference band. Avoid additional nitrogen fertilizers now to prevent excessive leafy growth, lodging, or pest susceptibility.'
    );
  } else {
    recommendations.push('Nitrogen is within the general target range; maintain routine monitoring.');
  }

  if (pStatus.status === 'Deficient / Low') {
    recommendations.push(
      `Phosphorus is low (<${req.phosphorusMin} mg/kg). Phosphorus supports early root establishment and energy transfer.`
    );
    organicAlternatives.push('Rock phosphate (especially effective in slightly acidic soils), bone meal, or composted poultry manure.');
  } else if (pStatus.status === 'Excess / High') {
    recommendations.push('Phosphorus is already high; skip phosphate amendments to protect soil micronutrient balance and water quality.');
  }

  if (kStatus.status === 'Deficient / Low') {
    recommendations.push(
      `Potassium is low (<${req.potassiumMin} mg/kg). Adequate potassium improves drought tolerance, stem strength, and fruit/grain quality.`
    );
    organicAlternatives.push('Wood ash (in acidic soils only), kelp/seaweed meal, or composted banana/crop residues.');
  } else if (kStatus.status === 'Excess / High') {
    recommendations.push('Potassium is above reference levels; additional potash is not needed.');
  }

  if (ph < req.phMin || ph > req.phMax) {
    recommendations.push(
      `Note: Soil pH (${ph}) is outside ${crop?.name || 'this crop'}'s preferred ${req.phMin}–${req.phMax} range. Correcting pH helps unlock existing soil nutrients.`
    );
  }

  if (organicAlternatives.length === 0) {
    organicAlternatives.push('Maintain soil biological health with periodic compost top-dressing and cover cropping.');
  }

  const lowCount = [nStatus, pStatus, kStatus].filter((s) => s.status === 'Deficient / Low').length;
  const summaryStatus =
    lowCount === 0 ? 'Balanced NPK Profile' : `${lowCount} Nutrient${lowCount > 1 ? 's' : ''} Below Reference`;

  return {
    cropName: crop?.name || 'Selected Crop',
    growthStage,
    ph,
    nutrients: [nStatus, pStatus, kStatus],
    summaryStatus,
    recommendations,
    organicAlternatives,
    stageNote:
      growthStage === 'Vegetative'
        ? 'Vegetative stage emphasizes nitrogen and balanced moisture for canopy development.'
        : growthStage === 'Flowering / Fruiting'
          ? 'Flowering and fruiting stages place higher demand on potassium and phosphorus alongside steady calcium.'
          : 'Pre-planting / basal stage focuses on soil pH correction, organic matter, and root-zone phosphorus.',
  };
}
