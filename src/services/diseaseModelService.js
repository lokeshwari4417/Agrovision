import * as tf from '@tensorflow/tfjs';
import { preprocessImage } from './imagePreprocessing';
import { getDiseaseInfo } from '../data/diseasesData';

/**
 * Local TensorFlow.js Plant Disease Classification Service.
 * Expects trained MobileNet-based TF.js model artifacts in:
 *   public/models/plant-disease/model.json
 *   public/models/plant-disease/group1-shard*.bin (weight shards)
 *   public/models/plant-disease/classes.json (array of class labels)
 *
 * Strictly zero fake predictions or fallback random outputs.
 */

const MODEL_BASE_PATH = '/models/plant-disease';
const MODEL_URL = `${MODEL_BASE_PATH}/model.json`;
const CLASSES_URL = `${MODEL_BASE_PATH}/classes.json`;

let loadedModel = null;
let classLabels = [];
let modelState = {
  ready: false,
  loading: false,
  error: null,
  missingFiles: [],
  backend: null,
};

export function isModelReady() {
  return Boolean(loadedModel && modelState.ready && classLabels.length > 0);
}

export function getModelStatus() {
  return {
    ...modelState,
    classCount: classLabels.length,
    modelUrl: MODEL_URL,
    classesUrl: CLASSES_URL,
  };
}

async function verifyJsonAsset(url, label) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Missing ${label} (HTTP ${res.status})`);
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    // Vite/Vercel SPA fallback returns index.html when static file does not exist
    throw new Error(`Missing ${label} (received HTML fallback instead of JSON)`);
  }
  return res.json();
}

export async function loadModel() {
  if (isModelReady()) {
    return getModelStatus();
  }

  modelState = {
    ready: false,
    loading: true,
    error: null,
    missingFiles: [],
    backend: null,
  };

  const missing = [];

  try {
    await tf.ready();

    let modelJson = null;
    try {
      modelJson = await verifyJsonAsset(MODEL_URL, 'model.json');
      if (!modelJson || !modelJson.modelTopology || !modelJson.weightsManifest) {
        missing.push('public/models/plant-disease/model.json (invalid TF.js LayersModel format)');
      }
    } catch {
      missing.push('public/models/plant-disease/model.json');
    }

    let classes = null;
    try {
      classes = await verifyJsonAsset(CLASSES_URL, 'classes.json');
      if (!Array.isArray(classes) || classes.length === 0) {
        missing.push('public/models/plant-disease/classes.json (must be a non-empty JSON array)');
      }
    } catch {
      missing.push('public/models/plant-disease/classes.json');
    }

    if (missing.length > 0) {
      modelState = {
        ready: false,
        loading: false,
        error: 'Trained TensorFlow.js plant disease model files were not found locally.',
        missingFiles: missing,
        backend: tf.getBackend(),
      };
      return getModelStatus();
    }

    const model = await tf.loadLayersModel(MODEL_URL);
    // Warm up with a zero tensor to verify input/output shapes and class mapping alignment
    const inputShape = model.inputs?.[0]?.shape;
    const targetSize = inputShape?.[1] || 224;
    let outputClassCount = null;
    tf.tidy(() => {
      const dummy = tf.zeros([1, targetSize, targetSize, 3]);
      const out = model.predict(dummy);
      const outTensor = Array.isArray(out) ? out[0] : out;
      outputClassCount = outTensor.shape?.[outTensor.shape.length - 1] ?? null;
      if (Array.isArray(out)) out.forEach((t) => t.dispose());
      else out.dispose();
    });

    if (outputClassCount !== null && outputClassCount !== classes.length) {
      model.dispose();
      throw new Error(
        `Model output dimension (${outputClassCount}) does not match classes.json length (${classes.length}).`
      );
    }

    loadedModel = model;
    classLabels = classes;
    modelState = {
      ready: true,
      loading: false,
      error: null,
      missingFiles: [],
      backend: tf.getBackend(),
      inputSize: targetSize,
    };
    return getModelStatus();
  } catch (err) {
    disposeModel();
    modelState = {
      ready: false,
      loading: false,
      error: err?.message || 'Failed to initialize TensorFlow.js model.',
      missingFiles:
        missing.length > 0
          ? missing
          : [
              'public/models/plant-disease/model.json',
              'public/models/plant-disease/group1-shard*.bin',
              'public/models/plant-disease/classes.json',
            ],
      backend: tf.getBackend(),
    };
    return getModelStatus();
  }
}

export function getTopPredictions(probabilities, topK = 3) {
  const ranked = Array.from(probabilities)
    .map((prob, index) => {
      const label = classLabels[index] || `Class_${index}`;
      const info = getDiseaseInfo(label);
      return {
        index,
        label,
        confidence: Number(prob),
        ...info,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  return ranked.slice(0, topK);
}

export async function predictDisease(imageElement, topK = 3) {
  if (!isModelReady()) {
    throw new Error('Model is not loaded. Cannot run inference without trained weights.');
  }

  const targetSize = modelState.inputSize || 224;
  const inputTensor = preprocessImage(imageElement, targetSize);

  try {
    const outputTensor = loadedModel.predict(inputTensor);
    const probabilities = await outputTensor.data();
    outputTensor.dispose();

    const topPredictions = getTopPredictions(probabilities, topK);
    return {
      topPrediction: topPredictions[0],
      topPredictions,
      modelBackend: tf.getBackend(),
    };
  } finally {
    inputTensor.dispose();
  }
}

export function disposeModel() {
  if (loadedModel) {
    try {
      loadedModel.dispose();
    } catch {
      // Ignore disposal errors
    }
    loadedModel = null;
  }
  classLabels = [];
  modelState = {
    ...modelState,
    ready: false,
  };
}
