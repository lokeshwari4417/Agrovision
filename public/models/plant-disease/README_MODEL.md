# Local Plant Disease TensorFlow.js Model Directory

Place your trained TensorFlow.js LayersModel files in this directory so AgroVision can load them locally at runtime:

- `model.json` — TensorFlow.js LayersModel topology & weights manifest
- `group1-shard1ofN.bin` (and any additional shard files referenced by `model.json`)
- `classes.json` — JSON array of class label strings matching the model's output indices (e.g. `["Tomato___Early_blight", "Tomato___healthy", ...]`)

## Recommended Training & Conversion Workflow
1. Train a lightweight MobileNetV2 transfer-learning classifier on the PlantVillage dataset in Python/Keras (`input_shape=(224, 224, 3)`, normalized to `[-1, 1]`).
2. Save the Keras model and convert it using `tensorflowjs_converter`:
   ```bash
   tensorflowjs_converter --input_format=keras plant_disease_mobilenet.h5 public/models/plant-disease/
   ```
3. Export the ordered class names list to `public/models/plant-disease/classes.json`.
4. Keep total model weight size reasonable (< 25 MB) for fast browser downloads and Vercel static asset deployment.
