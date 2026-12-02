/**
 * Browser-local HTML Canvas pixel color & variation analyzer.
 * Provides an approximate visual leaf assessment when a trained
 * TensorFlow.js disease-classification model is not present.
 *
 * Strictly deterministic: no random numbers, no fake confidence scores,
 * and no specific disease name claims.
 */

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

/**
 * Pure deterministic pixel classifier for RGBA image buffers.
 * Exported separately so unit tests can verify behavior directly.
 */
export function analyzeLeafPixels(rgbaData, width, height) {
  if (!rgbaData || !width || !height || rgbaData.length < width * height * 4) {
    return {
      status: 'Unable to Determine',
      tone: 'neutral',
      proportions: { greenPct: 0, yellowPct: 0, brownPct: 0, otherPct: 100 },
      variationScore: 0,
      variationLabel: 'Unavailable',
      explanation: 'Image pixel data could not be read for visual analysis.',
      recommendations: [
        'Try uploading a clear, well-lit JPG, PNG, or WEBP photo of a plant leaf.',
      ],
      disclaimer:
        'Approximate image-based assessment only — not a validated plant disease diagnosis.',
    };
  }

  const totalPixels = width * height;
  let fgCount = 0;
  let greenCount = 0;
  let yellowCount = 0;
  let brownCount = 0;
  let otherCount = 0;

  // Welford online variance for green-excess index (2G - R - B)
  let meanExcess = 0;
  let m2Excess = 0;

  for (let i = 0; i < totalPixels * 4; i += 4) {
    const r = rgbaData[i];
    const g = rgbaData[i + 1];
    const b = rgbaData[i + 2];
    const a = rgbaData[i + 3];

    if (a < 128) continue;

    // Exclude pure white studio/paper backgrounds & deep black shadows
    const isExtremeWhite = r > 238 && g > 238 && b > 238;
    const isExtremeBlack = r < 18 && g < 18 && b < 18;
    if (isExtremeWhite || isExtremeBlack) continue;

    fgCount += 1;
    const { h, s, v } = rgbToHsv(r, g, b);

    const excess = 2 * g - r - b;
    const delta = excess - meanExcess;
    meanExcess += delta / fgCount;
    m2Excess += delta * (excess - meanExcess);

    if (h >= 65 && h <= 165 && s >= 0.18 && v >= 0.16 && g > r && g >= b * 0.9) {
      greenCount += 1;
    } else if (h >= 36 && h < 65 && s >= 0.2 && v >= 0.24) {
      yellowCount += 1;
    } else if (
      ((h >= 8 && h < 36 && s >= 0.18 && v >= 0.12 && v <= 0.78) ||
        ((h >= 340 || h < 8) && s >= 0.2 && v >= 0.1 && v < 0.55))
    ) {
      brownCount += 1;
    } else {
      otherCount += 1;
    }
  }

  if (fgCount < Math.max(20, totalPixels * 0.05)) {
    return {
      status: 'Unable to Determine',
      tone: 'neutral',
      proportions: { greenPct: 0, yellowPct: 0, brownPct: 0, otherPct: 100 },
      variationScore: 0,
      variationLabel: 'Insufficient Foreground',
      explanation:
        'The image is mostly blank, solid white, or too dark to isolate leaf tissue.',
      recommendations: [
        'Capture the leaf in even natural daylight so foliage fills most of the frame.',
      ],
      disclaimer:
        'Approximate image-based assessment only — not a validated plant disease diagnosis.',
    };
  }

  const greenPct = Math.round((greenCount / fgCount) * 100);
  const yellowPct = Math.round((yellowCount / fgCount) * 100);
  const brownPct = Math.round((brownCount / fgCount) * 100);
  const otherPct = Math.max(0, 100 - greenPct - yellowPct - brownPct);

  const stdDev = Math.sqrt(m2Excess / fgCount);
  const variationScore = Math.round(stdDev);
  const variationLabel =
    variationScore < 20
      ? 'Low (Uniform)'
      : variationScore < 42
        ? 'Moderate'
        : 'High (Patchy)';

  const proportions = { greenPct, yellowPct, brownPct, otherPct };
  const discoloredPct = yellowPct + brownPct;

  let status = 'Unable to Determine';
  let tone = 'neutral';
  let explanation = '';
  let recommendations = [];

  if (otherPct >= 55 || (greenPct < 15 && discoloredPct < 20)) {
    status = 'Unable to Determine';
    tone = 'neutral';
    explanation = `Only ${greenPct}% green and ${discoloredPct}% yellow/brown foliage-like tones were detected (${otherPct}% other colors). The image may not clearly show a plant leaf or may have heavy non-leaf background.`;
    recommendations = [
      'Use a close-up photo where a single plant leaf fills most of the frame.',
      'Avoid busy backgrounds, strong glare, or non-plant subjects.',
    ];
  } else if (brownPct >= 18 || (discoloredPct >= 38 && brownPct >= 10)) {
    status = 'Possible Leaf Damage';
    tone = 'terracotta';
    explanation = `Observed ${brownPct}% brown/darkened tones and ${yellowPct}% yellowing alongside ${greenPct}% green tissue (${variationLabel.toLowerCase()} color variation). This suggests visible necrosis, scorching, or physical/biotic leaf damage.`;
    recommendations = [
      'Inspect the underside of affected leaves for pests, lesions, or fungal growth.',
      'Prune severely damaged lower leaves with sanitized tools and avoid overhead watering.',
      'Consult a local agricultural extension specialist to confirm the exact cause.',
    ];
  } else if (
    yellowPct >= 15 ||
    brownPct >= 8 ||
    discoloredPct >= 22 ||
    (variationScore >= 42 && greenPct < 75)
  ) {
    status = 'Possible Leaf Stress';
    tone = 'yellow';
    explanation = `Detected ${yellowPct}% yellowing and ${brownPct}% brown tones across ${greenPct}% green foliage (${variationLabel.toLowerCase()} variation). Visible discoloration may reflect moisture stress, nutrient imbalance, or early foliar stress.`;
    recommendations = [
      'Check soil moisture and drainage around the root zone.',
      'Review nitrogen and micronutrient levels using the Soil Analysis or Fertilizer Assistant.',
      'Monitor the plant over 3–5 days to see if discoloration spreads.',
    ];
  } else {
    status = 'Appears Healthy';
    tone = 'green';
    explanation = `Foliage is predominantly green (${greenPct}%) with minimal yellowing (${yellowPct}%) or browning (${brownPct}%) and ${variationLabel.toLowerCase()} color variation.`;
    recommendations = [
      'Maintain consistent root-zone watering early in the day.',
      'Continue weekly scouting on both upper and lower leaf surfaces.',
      'Keep balanced soil nutrition and good canopy airflow.',
    ];
  }

  return {
    status,
    tone,
    proportions,
    variationScore,
    variationLabel,
    explanation,
    recommendations,
    disclaimer:
      'Approximate image-based assessment only — not a validated plant disease diagnosis.',
  };
}

/**
 * Resizes an HTMLImageElement on an offscreen HTML Canvas (max 160px)
 * and runs deterministic pixel color analysis.
 */
export function analyzeLeafWithCanvas(imageElement) {
  if (!imageElement || !imageElement.naturalWidth || !imageElement.naturalHeight) {
    throw new Error('Invalid image element provided for visual analysis.');
  }

  const maxDim = 160;
  const scale = Math.min(1, maxDim / Math.max(imageElement.naturalWidth, imageElement.naturalHeight));
  const width = Math.max(1, Math.round(imageElement.naturalWidth * scale));
  const height = Math.max(1, Math.round(imageElement.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Browser Canvas 2D context is unavailable.');
  }

  ctx.drawImage(imageElement, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  return analyzeLeafPixels(imageData.data, width, height);
}
