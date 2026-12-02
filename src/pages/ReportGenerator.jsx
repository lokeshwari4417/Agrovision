import { useState, useMemo } from 'react';
import { FileText, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/useToast';
import { storageService } from '../services/storageService';
import { generateAgroVisionPdf } from '../services/pdfReportService';

export default function ReportGenerator() {
  const { showToast } = useToast();
  const latest = useMemo(() => {
    return {
      diseaseRecord: storageService.getDiseaseAnalyses()[0] || null,
      healthyRecord: storageService.getHealthyAnalyses()[0] || null,
      soilRecord: storageService.getSoilAnalyses()[0] || null,
      suitabilityRecord: storageService.getSuitabilityAnalyses()[0] || null,
      irrigationRecord: storageService.getIrrigationPlans()[0] || null,
      fertilizerRecord: storageService.getFertilizerPlans()[0] || null,
    };
  }, []);

  const [selected, setSelected] = useState({
    disease: Boolean(latest.diseaseRecord),
    healthy: Boolean(latest.healthyRecord),
    soil: Boolean(latest.soilRecord),
    suitability: Boolean(latest.suitabilityRecord),
    irrigation: Boolean(latest.irrigationRecord),
    fertilizer: Boolean(latest.fertilizerRecord),
  });

  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const availableSections = [
    {
      key: 'disease',
      label: 'Leaf Disease / Visual Assessment',
      record: latest.diseaseRecord,
      summary: latest.diseaseRecord
        ? latest.diseaseRecord.mode === 'tfjs' && latest.diseaseRecord.topPrediction
          ? `${latest.diseaseRecord.topPrediction.disease} (${((latest.diseaseRecord.topPrediction.confidence || 0) * 100).toFixed(1)}%)`
          : `${latest.diseaseRecord.visualAssessment?.status || 'Visual Assessment'} (Green ${latest.diseaseRecord.visualAssessment?.proportions?.greenPct ?? 0}%)`
        : null,
    },
    {
      key: 'healthy',
      label: 'Healthy Leaf Verification',
      record: latest.healthyRecord,
      summary: latest.healthyRecord
        ? latest.healthyRecord.mode === 'tfjs'
          ? `${latest.healthyRecord.crop} — ${latest.healthyRecord.isHealthy ? 'Healthy' : latest.healthyRecord.condition}`
          : `${latest.healthyRecord.visualAssessment?.status || latest.healthyRecord.condition}`
        : null,
    },
    {
      key: 'soil',
      label: 'Soil Analysis',
      record: latest.soilRecord,
      summary: latest.soilRecord
        ? `${latest.soilRecord.input?.soilType} • Score ${latest.soilRecord.overallScore}/100`
        : null,
    },
    {
      key: 'suitability',
      label: 'Crop Suitability Ranking',
      record: latest.suitabilityRecord,
      summary: latest.suitabilityRecord
        ? `Top: ${latest.suitabilityRecord.topCrop?.name} (${latest.suitabilityRecord.topCrop?.score}%)`
        : null,
    },
    {
      key: 'irrigation',
      label: 'Smart Irrigation Estimate',
      record: latest.irrigationRecord,
      summary: latest.irrigationRecord
        ? `${latest.irrigationRecord.cropName} • ${latest.irrigationRecord.totalWaterLiters?.toLocaleString()} L/cycle`
        : null,
    },
    {
      key: 'fertilizer',
      label: 'Fertilizer & Nutrient Guidance',
      record: latest.fertilizerRecord,
      summary: latest.fertilizerRecord
        ? `${latest.fertilizerRecord.cropName} • ${latest.fertilizerRecord.summaryStatus}`
        : null,
    },
  ];

  const hasAny = availableSections.some((s) => s.record !== null);
  const selectedCount = availableSections.filter((s) => s.record && selected[s.key]).length;

  const handleDownload = () => {
    setStatusMsg('');
    setErrorMsg('');
    if (selectedCount === 0) {
      setErrorMsg('Select at least one available analysis section to generate a PDF report.');
      return;
    }

    try {
      const prefs = storageService.getPreferences();
      const fileName = generateAgroVisionPdf({
        diseaseRecord: selected.disease ? latest.diseaseRecord : null,
        healthyRecord: selected.healthy ? latest.healthyRecord : null,
        soilRecord: selected.soil ? latest.soilRecord : null,
        suitabilityRecord: selected.suitability ? latest.suitabilityRecord : null,
        irrigationRecord: selected.irrigation ? latest.irrigationRecord : null,
        fertilizerRecord: selected.fertilizer ? latest.fertilizerRecord : null,
        farmName: prefs.farmName,
      });
      setStatusMsg(`Downloaded ${fileName} successfully.`);
      showToast(`PDF downloaded: ${fileName}`);
    } catch (err) {
      const msg = err?.message || 'Failed to generate PDF report.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Client-Side jsPDF Export"
        title="Report Generator"
        subtitle="Compile your latest genuine analysis results into a formatted, downloadable PDF report."
      />

      {!hasAny ? (
        <EmptyState
          icon={FileText}
          title="No Analysis Results Available for Export"
          description="AgroVision only includes sections with real recorded results. Run at least one module (Soil Analysis, Crop Suitability, Irrigation, or Leaf Detection) first."
          actionLabel="Run Soil Analysis"
          actionTo="/soil-analysis"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 agro-card p-7 space-y-4">
            <h2 className="text-2xl font-bold text-[#253F2D]">Select Sections to Include</h2>
            <p className="text-[14px] text-[#788278]">
              Only modules with recorded results in your browser are enabled.
            </p>

            <div className="space-y-3">
              {availableSections.map((sec) => {
                const available = Boolean(sec.record);
                return (
                  <label
                    key={sec.key}
                    className={`flex items-center justify-between gap-3 p-4 rounded-2xl border transition-colors ${
                      available
                        ? 'border-[#E9EDE6] bg-[#FAF9F4] hover:border-[#456B50] cursor-pointer'
                        : 'border-[#E9EDE6] bg-[#FAF9F4]/50 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <input
                        type="checkbox"
                        disabled={!available}
                        checked={available && selected[sec.key]}
                        onChange={(e) =>
                          setSelected((prev) => ({ ...prev, [sec.key]: e.target.checked }))
                        }
                        className="w-5 h-5 accent-[#456B50]"
                      />
                      <div className="min-w-0">
                        <p className="text-[16px] font-bold text-[#253F2D]">{sec.label}</p>
                        <p className="text-[14px] text-[#788278] truncate">
                          {available ? sec.summary : 'No recorded analysis yet'}
                        </p>
                      </div>
                    </div>
                    {available && (
                      <span className="text-[13px] font-bold text-[#456B50] shrink-0">
                        Ready
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 agro-card p-7 flex flex-col justify-between space-y-6 h-fit">
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-[#253F2D]">Export Summary</h2>
              <p className="text-[15px] text-[#788278] leading-relaxed">
                Your PDF will include AgroVision branding, generation timestamp,{' '}
                <strong className="text-[#253F2D]">{selectedCount}</strong> selected analysis section
                {selectedCount === 1 ? '' : 's'}, recommendations, and important agricultural limitations.
              </p>
            </div>

            {statusMsg && (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-[#E6F0E5] text-[#253F2D] text-[14px] font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-[#FBF0EB] text-[#B85738] text-[14px] font-semibold">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={selectedCount === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-5 h-5" />
              Download PDF Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
