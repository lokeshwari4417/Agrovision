/**
 * Safe LocalStorage persistence service for AgroVision.
 * All data remains strictly in the user's browser.
 */

const STORAGE_KEYS = {
  DISEASE_ANALYSES: 'agrovision_disease_analyses_v1',
  HEALTHY_ANALYSES: 'agrovision_healthy_analyses_v1',
  SOIL_ANALYSES: 'agrovision_soil_analyses_v1',
  SUITABILITY_ANALYSES: 'agrovision_suitability_analyses_v1',
  IRRIGATION_PLANS: 'agrovision_irrigation_plans_v1',
  FERTILIZER_PLANS: 'agrovision_fertilizer_plans_v1',
  FARM_TASKS: 'agrovision_farm_tasks_v1',
  PREFERENCES: 'agrovision_preferences_v1',
};

const DEFAULT_PREFERENCES = {
  sidebarCollapsed: false,
  defaultAreaUnit: 'hectares',
  farmName: '',
};

function safeReadArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save to browser storage.' };
  }
}

function prependRecord(key, record, limit = 50) {
  const existing = safeReadArray(key);
  const next = [
    {
      id: record.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: record.timestamp || new Date().toISOString(),
      ...record,
    },
    ...existing,
  ].slice(0, limit);
  safeWrite(key, next);
  return next[0];
}

export const storageService = {
  // Disease analyses
  getDiseaseAnalyses: () => safeReadArray(STORAGE_KEYS.DISEASE_ANALYSES),
  saveDiseaseAnalysis: (record) => prependRecord(STORAGE_KEYS.DISEASE_ANALYSES, record, 30),

  // Healthy leaf analyses
  getHealthyAnalyses: () => safeReadArray(STORAGE_KEYS.HEALTHY_ANALYSES),
  saveHealthyAnalysis: (record) => prependRecord(STORAGE_KEYS.HEALTHY_ANALYSES, record, 30),

  // Soil analyses
  getSoilAnalyses: () => safeReadArray(STORAGE_KEYS.SOIL_ANALYSES),
  saveSoilAnalysis: (record) => prependRecord(STORAGE_KEYS.SOIL_ANALYSES, record, 40),

  // Crop suitability analyses
  getSuitabilityAnalyses: () => safeReadArray(STORAGE_KEYS.SUITABILITY_ANALYSES),
  saveSuitabilityAnalysis: (record) => prependRecord(STORAGE_KEYS.SUITABILITY_ANALYSES, record, 40),

  // Irrigation plans
  getIrrigationPlans: () => safeReadArray(STORAGE_KEYS.IRRIGATION_PLANS),
  saveIrrigationPlan: (record) => prependRecord(STORAGE_KEYS.IRRIGATION_PLANS, record, 40),

  // Fertilizer plans
  getFertilizerPlans: () => safeReadArray(STORAGE_KEYS.FERTILIZER_PLANS),
  saveFertilizerPlan: (record) => prependRecord(STORAGE_KEYS.FERTILIZER_PLANS, record, 40),

  // Farm tasks CRUD
  getFarmTasks: () => safeReadArray(STORAGE_KEYS.FARM_TASKS),
  saveFarmTasks: (tasks) => safeWrite(STORAGE_KEYS.FARM_TASKS, Array.isArray(tasks) ? tasks : []),
  addFarmTask: (task) => {
    const tasks = safeReadArray(STORAGE_KEYS.FARM_TASKS);
    const created = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      completed: false,
      ...task,
    };
    safeWrite(STORAGE_KEYS.FARM_TASKS, [created, ...tasks]);
    return created;
  },
  updateFarmTask: (id, patch) => {
    const tasks = safeReadArray(STORAGE_KEYS.FARM_TASKS);
    const next = tasks.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t));
    safeWrite(STORAGE_KEYS.FARM_TASKS, next);
    return next;
  },
  deleteFarmTask: (id) => {
    const tasks = safeReadArray(STORAGE_KEYS.FARM_TASKS);
    const next = tasks.filter((t) => t.id !== id);
    safeWrite(STORAGE_KEYS.FARM_TASKS, next);
    return next;
  },

  // Preferences
  getPreferences: () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      if (!raw) return { ...DEFAULT_PREFERENCES };
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? { ...DEFAULT_PREFERENCES, ...parsed } : { ...DEFAULT_PREFERENCES };
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  },
  savePreferences: (prefs) => {
    const current = storageService.getPreferences();
    return safeWrite(STORAGE_KEYS.PREFERENCES, { ...current, ...prefs });
  },
  resetPreferences: () => safeWrite(STORAGE_KEYS.PREFERENCES, { ...DEFAULT_PREFERENCES }),

  // Clear all activity data
  clearAllActivityData: () => {
    const activityKeys = [
      STORAGE_KEYS.DISEASE_ANALYSES,
      STORAGE_KEYS.HEALTHY_ANALYSES,
      STORAGE_KEYS.SOIL_ANALYSES,
      STORAGE_KEYS.SUITABILITY_ANALYSES,
      STORAGE_KEYS.IRRIGATION_PLANS,
      STORAGE_KEYS.FERTILIZER_PLANS,
      STORAGE_KEYS.FARM_TASKS,
    ];
    activityKeys.forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage errors
      }
    });
  },

  // Aggregated real user activity summary
  getActivitySummary: () => {
    const disease = safeReadArray(STORAGE_KEYS.DISEASE_ANALYSES);
    const healthy = safeReadArray(STORAGE_KEYS.HEALTHY_ANALYSES);
    const soil = safeReadArray(STORAGE_KEYS.SOIL_ANALYSES);
    const suitability = safeReadArray(STORAGE_KEYS.SUITABILITY_ANALYSES);
    const irrigation = safeReadArray(STORAGE_KEYS.IRRIGATION_PLANS);
    const fertilizer = safeReadArray(STORAGE_KEYS.FERTILIZER_PLANS);
    const tasks = safeReadArray(STORAGE_KEYS.FARM_TASKS);

    const completedTasks = tasks.filter((t) => Boolean(t.completed)).length;
    const totalAnalyses = disease.length + healthy.length + soil.length + suitability.length + irrigation.length + fertilizer.length;

    return {
      diseaseCount: disease.length,
      healthyCount: healthy.length,
      soilCount: soil.length,
      suitabilityCount: suitability.length,
      irrigationCount: irrigation.length,
      fertilizerCount: fertilizer.length,
      taskCount: tasks.length,
      completedTaskCount: completedTasks,
      pendingTaskCount: tasks.length - completedTasks,
      totalAnalyses,
    };
  },

  // Recent unified feed built solely from actual user records
  getRecentActivity: (limit = 8) => {
    const items = [
      ...safeReadArray(STORAGE_KEYS.DISEASE_ANALYSES).map((d) => ({
        id: d.id,
        type: 'Leaf Detection',
        title:
          d.mode === 'tfjs' && d.topPrediction
            ? `${d.topPrediction.disease} (${d.topPrediction.crop})`
            : d.visualAssessment?.status || 'Visual Leaf Assessment',
        detail:
          d.mode === 'tfjs' && d.topPrediction
            ? `Confidence: ${((d.topPrediction.confidence || 0) * 100).toFixed(1)}%`
            : `Green ${d.visualAssessment?.proportions?.greenPct ?? 0}% • Yellow ${d.visualAssessment?.proportions?.yellowPct ?? 0}%`,
        timestamp: d.timestamp,
        route: '/disease-detection',
      })),
      ...safeReadArray(STORAGE_KEYS.HEALTHY_ANALYSES).map((h) => ({
        id: h.id,
        type: 'Healthy Leaf Check',
        title:
          h.mode === 'tfjs'
            ? `${h.crop || 'Leaf'} — ${h.isHealthy ? 'Healthy' : h.condition || 'Check'}`
            : h.visualAssessment?.status || h.condition || 'Visual Check',
        detail:
          h.mode === 'tfjs' && typeof h.confidence === 'number'
            ? `Confidence: ${(h.confidence * 100).toFixed(1)}%`
            : `Green ${h.visualAssessment?.proportions?.greenPct ?? 0}% • Brown ${h.visualAssessment?.proportions?.brownPct ?? 0}%`,
        timestamp: h.timestamp,
        route: '/healthy-leaf',
      })),
      ...safeReadArray(STORAGE_KEYS.SOIL_ANALYSES).map((s) => ({
        id: s.id,
        type: 'Soil Analysis',
        title: `${s.input?.soilType || 'Soil'} • pH ${s.input?.ph}`,
        detail: `Score: ${s.overallScore}/100 (${s.conditionLabel})`,
        timestamp: s.timestamp,
        route: '/soil-analysis',
      })),
      ...safeReadArray(STORAGE_KEYS.SUITABILITY_ANALYSES).map((c) => ({
        id: c.id,
        type: 'Crop Suitability',
        title: `Top match: ${c.topCrop?.name || 'Evaluated'}`,
        detail: `Suitability score: ${c.topCrop?.score || 0}%`,
        timestamp: c.timestamp,
        route: '/crop-suitability',
      })),
      ...safeReadArray(STORAGE_KEYS.IRRIGATION_PLANS).map((i) => ({
        id: i.id,
        type: 'Irrigation Plan',
        title: `${i.cropName} (${i.input?.area} ${i.input?.areaUnit})`,
        detail: `Est. ${i.totalWaterLiters?.toLocaleString()} L / cycle`,
        timestamp: i.timestamp,
        route: '/irrigation',
      })),
      ...safeReadArray(STORAGE_KEYS.FERTILIZER_PLANS).map((f) => ({
        id: f.id,
        type: 'Fertilizer Guidance',
        title: `${f.cropName} (${f.growthStage})`,
        detail: f.summaryStatus || 'Nutrient review completed',
        timestamp: f.timestamp,
        route: '/fertilizer',
      })),
      ...safeReadArray(STORAGE_KEYS.FARM_TASKS).map((t) => ({
        id: t.id,
        type: 'Farm Activity',
        title: t.title,
        detail: `${t.completed ? 'Completed' : 'Pending'} • Due ${t.dueDate || 'N/A'}`,
        timestamp: t.updatedAt || t.createdAt,
        route: '/activities',
      })),
    ];

    return items
      .filter((item) => item.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  },
};
