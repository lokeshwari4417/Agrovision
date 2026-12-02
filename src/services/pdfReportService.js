import { jsPDF } from 'jspdf';

/**
 * Client-side PDF report generator using jsPDF.
 * Only includes sections for which actual user results exist.
 */

export function generateAgroVisionPdf({
  diseaseRecord,
  healthyRecord,
  soilRecord,
  suitabilityRecord,
  irrigationRecord,
  fertilizerRecord,
  farmName,
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionHeader = (title) => {
    ensureSpace(16);
    doc.setFillColor(230, 240, 229);
    doc.roundedRect(margin, y, contentWidth, 8, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(37, 63, 45);
    doc.text(title, margin + 3, y + 5.5);
    y += 12;
  };

  const addWrappedLines = (lines, fontSize = 9.5, color = [37, 53, 42]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(String(line), contentWidth - 2);
      ensureSpace(wrapped.length * 4.5 + 2);
      doc.text(wrapped, margin + 1, y);
      y += wrapped.length * 4.5 + 1.5;
    });
  };

  // Header Banner
  doc.setFillColor(37, 63, 45);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('AgroVision', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(230, 240, 229);
  doc.text('AI-Powered Smart Agriculture Assistant — Farm & Analysis Report', margin, 20);
  doc.setFontSize(8.5);
  doc.text(
    `Generated: ${new Date().toLocaleString()}${farmName ? `  |  Farm: ${farmName}` : ''}`,
    margin,
    26
  );

  y = 38;

  // 1. Leaf Detection / Visual Assessment
  if (diseaseRecord) {
    addSectionHeader('1. Leaf Health & Visual Assessment');
    if (diseaseRecord.mode === 'tfjs' && diseaseRecord.topPrediction) {
      const top = diseaseRecord.topPrediction;
      addWrappedLines([
        `Analyzed At: ${new Date(diseaseRecord.timestamp).toLocaleString()}`,
        `Primary Classification: ${top?.disease || 'N/A'} (${top?.crop || 'Plant'})`,
        `Model Confidence: ${((top?.confidence || 0) * 100).toFixed(2)}%`,
        `Summary: ${top?.summary || ''}`,
      ]);
      if (top?.prevention?.length) {
        addWrappedLines(['Recommended Preventive Guidance:', ...top.prevention.map((p) => `• ${p}`)]);
      }
    } else if (diseaseRecord.visualAssessment) {
      const va = diseaseRecord.visualAssessment;
      addWrappedLines([
        `Analyzed At: ${new Date(diseaseRecord.timestamp).toLocaleString()}`,
        `Assessment Mode: Browser Canvas Visual Color Analysis (Approximate)`,
        `Estimated Status: ${va.status} (Variation: ${va.variationLabel})`,
        `Color Distribution: Green ${va.proportions.greenPct}% | Yellow ${va.proportions.yellowPct}% | Brown ${va.proportions.brownPct}% | Other ${va.proportions.otherPct}%`,
        `Observation: ${va.explanation}`,
        ...va.recommendations.map((r) => `• ${r}`),
      ]);
    }
    y += 3;
  }

  // 2. Healthy Leaf Check
  if (healthyRecord) {
    addSectionHeader('2. Healthy Leaf Verification');
    if (healthyRecord.mode === 'tfjs') {
      addWrappedLines([
        `Analyzed At: ${new Date(healthyRecord.timestamp).toLocaleString()}`,
        `Crop: ${healthyRecord.crop || 'Plant'} | Status: ${healthyRecord.isHealthy ? 'Healthy' : healthyRecord.condition}`,
        `Model Confidence: ${((healthyRecord.confidence || 0) * 100).toFixed(2)}%`,
      ]);
    } else if (healthyRecord.visualAssessment) {
      const va = healthyRecord.visualAssessment;
      addWrappedLines([
        `Analyzed At: ${new Date(healthyRecord.timestamp).toLocaleString()}`,
        `Estimated Status: ${va.status}`,
        `Color Distribution: Green ${va.proportions.greenPct}% | Yellow ${va.proportions.yellowPct}% | Brown ${va.proportions.brownPct}%`,
        `Note: ${va.disclaimer}`,
      ]);
    }
    y += 3;
  }

  // 3. Soil Analysis
  if (soilRecord) {
    addSectionHeader('3. Soil Analysis Summary');
    const inp = soilRecord.input;
    addWrappedLines([
      `Analyzed At: ${new Date(soilRecord.timestamp).toLocaleString()}`,
      `Soil Type: ${inp.soilType} | pH: ${inp.ph} | Moisture: ${inp.moisture}%`,
      `NPK (mg/kg): Nitrogen ${inp.nitrogen} | Phosphorus ${inp.phosphorus} | Potassium ${inp.potassium}`,
      `Overall Soil Condition: ${soilRecord.conditionLabel} (${soilRecord.overallScore}/100)`,
      ...soilRecord.guidance.map((g) => `• ${g}`),
    ]);
    y += 3;
  }

  // 4. Crop Suitability
  if (suitabilityRecord) {
    addSectionHeader('4. Crop Suitability Ranking');
    const top3 = (suitabilityRecord.rankings || []).slice(0, 3);
    addWrappedLines([
      `Evaluated At: ${new Date(suitabilityRecord.timestamp).toLocaleString()}`,
      ...top3.map((c, idx) => `${idx + 1}. ${c.name} — ${c.score}% (${c.tier})`),
      ...(suitabilityRecord.improvementSuggestions || []).map((s) => `• ${s}`),
    ]);
    y += 3;
  }

  // 5. Smart Irrigation Plan
  if (irrigationRecord) {
    addSectionHeader('5. Smart Irrigation Estimate');
    addWrappedLines([
      `Crop: ${irrigationRecord.cropName} | Area: ${irrigationRecord.input.area} ${irrigationRecord.input.areaUnit}`,
      `Method: ${irrigationRecord.input.method} | Stage: ${irrigationRecord.input.growthStage}`,
      `Estimated Cycle Water: ${irrigationRecord.totalWaterLiters?.toLocaleString()} Liters every ${irrigationRecord.intervalDays} days`,
      `Daily Equivalent: ${irrigationRecord.dailyWaterLiters?.toLocaleString()} Liters/day`,
      ...irrigationRecord.waterSavingTips.map((t) => `• ${t}`),
    ]);
    y += 3;
  }

  // 6. Fertilizer Guidance
  if (fertilizerRecord) {
    addSectionHeader('6. Fertilizer & Nutrient Guidance');
    addWrappedLines([
      `Crop: ${fertilizerRecord.cropName} | Stage: ${fertilizerRecord.growthStage} | Status: ${fertilizerRecord.summaryStatus}`,
      ...fertilizerRecord.recommendations.map((r) => `• ${r}`),
    ]);
    y += 3;
  }

  // Important Limitations
  addSectionHeader('Important Limitations & Disclaimer');
  addWrappedLines(
    [
      '• AgroVision operates 100% locally in the browser without external servers or live weather/sensor feeds.',
      '• Soil, suitability, irrigation, and fertilizer outputs are educational rule-based estimates, not laboratory tests or yield guarantees.',
      '• Confirm disease diagnoses and chemical/fertilizer applications with a certified local agricultural extension specialist.',
    ],
    8.5,
    [85, 104, 93]
  );

  const fileName = `AgroVision-Report-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
  return fileName;
}
