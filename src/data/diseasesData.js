/**
 * PlantVillage-compatible class metadata and educational guidance.
 * Used strictly to enrich genuine TensorFlow.js model predictions.
 */

export const HEALTHY_LEAF_GUIDANCE = {
  summary:
    'The analyzed leaf shows uniform green coloration, intact tissue structure, and no visible necrotic lesions, chlorotic halos, or fungal sporulation characteristic of the trained disease classes.',
  careRecommendations: [
    'Maintain consistent root-zone irrigation rather than overhead wetting to keep foliage dry.',
    'Inspect the underside of lower leaves weekly for early signs of pests or fungal spots.',
    'Keep balanced soil nutrition (avoid excessive nitrogen that causes overly tender growth).',
    'Preserve adequate plant spacing and airflow to reduce humidity around the canopy.',
  ],
  note:
    'A healthy visual classification indicates no disease patterns recognized by the model in this image; continue routine field scouting.',
};

export const DISEASE_LIBRARY = {
  'Tomato___Early_blight': {
    crop: 'Tomato',
    disease: 'Early Blight',
    pathogen: 'Alternaria solani (Fungus)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'A common fungal disease affecting older tomato leaves first, causing dark concentric-ring lesions that can lead to defoliation if unchecked.',
    symptoms: [
      'Dark brown to black spots with concentric "target-board" rings on older lower leaves.',
      'Yellowing (chlorosis) halo surrounding individual leaf spots.',
      'Progressive upward spread to younger foliage and occasional stem or fruit lesions.',
    ],
    prevention: [
      'Rotate out of tomatoes, potatoes, and eggplants for 2–3 years.',
      'Apply organic mulch to prevent soil-borne spores from splashing onto lower leaves.',
      'Water at the soil line early in the day and remove heavily infected lower leaves.',
    ],
    nextSteps: [
      'Isolate or prune affected lower leaves using sanitized tools.',
      'Consult a local agricultural extension officer before applying protectant fungicides.',
    ],
  },
  'Tomato___Late_blight': {
    crop: 'Tomato',
    disease: 'Late Blight',
    pathogen: 'Phytophthora infestans (Oomycete)',
    isHealthy: false,
    severity: 'High',
    summary:
      'A fast-spreading water mold disease favored by cool, wet weather that can rapidly destroy foliage and fruit.',
    symptoms: [
      'Irregular, water-soaked pale green to dark brown patches on leaves.',
      'White fuzzy mold growth on the underside of lesions during humid mornings.',
      'Dark, firm, greasy-looking lesions on stems and green or ripe fruits.',
    ],
    prevention: [
      'Plant resistant tomato varieties and ensure wide spacing for rapid leaf drying.',
      'Avoid overhead irrigation, especially in the evening.',
      'Remove volunteer tomato and potato plants that can harbor inoculum.',
    ],
    nextSteps: [
      'Act promptly: remove and bag severely infected plants away from compost piles.',
      'Verify with a local agronomist for region-approved oomycete management.',
    ],
  },
  'Tomato___Bacterial_spot': {
    crop: 'Tomato',
    disease: 'Bacterial Spot',
    pathogen: 'Xanthomonas spp. (Bacterium)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'A bacterial infection spread by splashing rain, overhead watering, and contaminated tools or seed.',
    symptoms: [
      'Small, water-soaked, dark brown to black circular spots on leaves.',
      'Spots may coalesce, causing leaf yellowing and premature drop.',
      'Raised, scabby dark lesions on developing tomato fruit.',
    ],
    prevention: [
      'Use certified disease-free seed and transplants.',
      'Avoid working in the field when foliage is wet.',
      'Sanitize pruning tools and stakes between seasons.',
    ],
    nextSteps: [
      'Remove symptomatic lower foliage to slow splash dispersal.',
      'Seek local extension advice on copper-based or biological bactericides if warranted.',
    ],
  },
  'Tomato___Septoria_leaf_spot': {
    crop: 'Tomato',
    disease: 'Septoria Leaf Spot',
    pathogen: 'Septoria lycopersici (Fungus)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'A foliar fungal disease causing numerous small circular spots on lower leaves after fruit set.',
    symptoms: [
      'Numerous small (2–3 mm) circular spots with dark borders and tan/gray centers.',
      'Tiny black fruiting bodies (pycnidia) visible in spot centers under magnification.',
      'Lower leaves turn yellow, wither, and drop prematurely.',
    ],
    prevention: [
      'Remove crop debris after harvest and practice 3-year crop rotation.',
      'Mulch soil surface and use drip irrigation.',
      'Control solanaceous weeds such as nightshade.',
    ],
    nextSteps: [
      'Prune lower infected leaves and dispose of them off-field.',
      'Confirm management options with local agricultural advisors.',
    ],
  },
  'Tomato___healthy': {
    crop: 'Tomato',
    disease: 'Healthy',
    pathogen: 'None detected',
    isHealthy: true,
    severity: 'None',
    summary: 'Healthy tomato foliage with no disease symptoms detected by the model.',
    symptoms: [],
    prevention: HEALTHY_LEAF_GUIDANCE.careRecommendations,
    nextSteps: ['Continue routine weekly scouting and balanced drip irrigation.'],
  },
  'Potato___Early_blight': {
    crop: 'Potato',
    disease: 'Early Blight',
    pathogen: 'Alternaria solani (Fungus)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'Fungal foliage disease causing target-like dark lesions on mature potato leaves, often exacerbated by nutrient stress.',
    symptoms: [
      'Dark brown angular or circular spots with concentric rings on older leaves.',
      'Lesions bounded by leaf veins with surrounding yellowing.',
    ],
    prevention: [
      'Maintain adequate nitrogen and potassium fertility to reduce plant stress.',
      'Practice 2–3 year rotation with non-solanaceous crops.',
    ],
    nextSteps: [
      'Monitor upper canopy spread and consult local extension guidance for fungicide timing.',
    ],
  },
  'Potato___Late_blight': {
    crop: 'Potato',
    disease: 'Late Blight',
    pathogen: 'Phytophthora infestans (Oomycete)',
    isHealthy: false,
    severity: 'High',
    summary:
      'Destructive oomycete disease capable of rapid foliar collapse and tuber rot under cool, moist conditions.',
    symptoms: [
      'Dark, water-soaked lesions at leaf tips and margins.',
      'White sporulation ring on leaf undersides in high humidity.',
    ],
    prevention: [
      'Plant certified disease-free seed tubers and destroy cull piles.',
      'Ensure good hilling to protect tubers from spores washed down by rain.',
    ],
    nextSteps: [
      'Scout neighboring fields and contact local extension services immediately if confirmed.',
    ],
  },
  'Potato___healthy': {
    crop: 'Potato',
    disease: 'Healthy',
    pathogen: 'None detected',
    isHealthy: true,
    severity: 'None',
    summary: 'Healthy potato foliage with no recognized disease symptoms.',
    symptoms: [],
    prevention: HEALTHY_LEAF_GUIDANCE.careRecommendations,
    nextSteps: ['Maintain hilling and steady soil moisture during tuber bulking.'],
  },
  'Corn_(maize)___Common_rust_': {
    crop: 'Maize',
    disease: 'Common Rust',
    pathogen: 'Puccinia sorghi (Fungus)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'Fungal rust producing cinnamon-brown pustules on both upper and lower maize leaf surfaces.',
    symptoms: [
      'Elongated, powdery cinnamon-brown pustules scattered on both leaf surfaces.',
      'Pustules darken to black as the season progresses.',
    ],
    prevention: [
      'Select rust-tolerant maize hybrids suited to your region.',
      'Avoid late planting when spore loads are higher.',
    ],
    nextSteps: [
      'Evaluate disease severity before tasseling and consult local agronomy guidance.',
    ],
  },
  'Corn_(maize)___Northern_Leaf_Blight': {
    crop: 'Maize',
    disease: 'Northern Leaf Blight',
    pathogen: 'Exserohilum turcicum (Fungus)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'Fungal disease producing characteristic cigar-shaped gray-green lesions on maize leaves.',
    symptoms: [
      'Long, elliptical, grayish-green to tan "cigar-shaped" lesions (2.5–15 cm).',
      'Lesions start on lower leaves and move upward.',
    ],
    prevention: [
      'Plant resistant hybrids and rotate maize with non-host crops.',
      'Incorporate or manage crop residue to reduce overwintering inoculum.',
    ],
    nextSteps: [
      'Assess upper-leaf involvement around silking with a local crop advisor.',
    ],
  },
  'Corn_(maize)___healthy': {
    crop: 'Maize',
    disease: 'Healthy',
    pathogen: 'None detected',
    isHealthy: true,
    severity: 'None',
    summary: 'Healthy maize foliage with normal green coloration.',
    symptoms: [],
    prevention: HEALTHY_LEAF_GUIDANCE.careRecommendations,
    nextSteps: ['Continue monitoring nitrogen status and moisture before tasseling.'],
  },
  'Pepper,_bell___Bacterial_spot': {
    crop: 'Pepper',
    disease: 'Bacterial Spot',
    pathogen: 'Xanthomonas euvesicatoria (Bacterium)',
    isHealthy: false,
    severity: 'Moderate',
    summary:
      'Bacterial leaf and fruit spot that causes defoliation and sunscald exposure on peppers.',
    symptoms: [
      'Small water-soaked spots turning dark brown/black with a yellow halo.',
      'Severely spotted leaves turn yellow and drop.',
    ],
    prevention: [
      'Use pathogen-free seed and avoid overhead watering.',
      'Rotate peppers away from tomatoes for at least 2–3 years.',
    ],
    nextSteps: [
      'Remove badly affected leaves and consult local extension services.',
    ],
  },
  'Pepper,_bell___healthy': {
    crop: 'Pepper',
    disease: 'Healthy',
    pathogen: 'None detected',
    isHealthy: true,
    severity: 'None',
    summary: 'Healthy bell pepper leaf with no disease lesions detected.',
    symptoms: [],
    prevention: HEALTHY_LEAF_GUIDANCE.careRecommendations,
    nextSteps: ['Maintain even moisture and calcium availability.'],
  },
  'Grape___Black_rot': {
    crop: 'Grape',
    disease: 'Black Rot',
    pathogen: 'Guignardia bidwellii (Fungus)',
    isHealthy: false,
    severity: 'High',
    summary:
      'Fungal disease of grapevines affecting leaves, shoots, and berries, turning infected fruit into hard black mummies.',
    symptoms: [
      'Reddish-brown circular leaf spots with dark borders and tiny black pycnidia.',
      'Shriveled, hard, black mummified berries.',
    ],
    prevention: [
      'Remove mummified berries and infected canes during dormant pruning.',
      'Open the canopy for sunlight and rapid drying.',
    ],
    nextSteps: [
      'Sanitize vineyard floor debris and consult viticulture extension guidance.',
    ],
  },
  'Grape___healthy': {
    crop: 'Grape',
    disease: 'Healthy',
    pathogen: 'None detected',
    isHealthy: true,
    severity: 'None',
    summary: 'Healthy grapevine leaf with intact tissue.',
    symptoms: [],
    prevention: HEALTHY_LEAF_GUIDANCE.careRecommendations,
    nextSteps: ['Continue canopy thinning and routine scouting.'],
  },
};

/**
 * Formats any PlantVillage-style class label (e.g. "Tomato___Early_blight")
 * into structured disease metadata, falling back cleanly for additional classes.
 */
export function getDiseaseInfo(classLabel) {
  if (!classLabel) return null;
  if (DISEASE_LIBRARY[classLabel]) {
    return { classLabel, ...DISEASE_LIBRARY[classLabel] };
  }

  const parts = String(classLabel).split('___');
  const crop = (parts[0] || 'Plant').replace(/[_(),]+/g, ' ').trim();
  const rawCondition = (parts[1] || 'Unknown').replace(/_/g, ' ').trim();
  const isHealthy = rawCondition.toLowerCase().includes('healthy');

  return {
    classLabel,
    crop,
    disease: isHealthy ? 'Healthy' : rawCondition,
    pathogen: isHealthy ? 'None detected' : 'Refer to plant pathology reference',
    isHealthy,
    severity: isHealthy ? 'None' : 'Moderate',
    summary: isHealthy
      ? `Healthy ${crop.toLowerCase()} foliage with no disease patterns detected by the model.`
      : `Model classified this ${crop.toLowerCase()} leaf as ${rawCondition}. Verify symptoms visually and consult local agricultural extension resources.`,
    symptoms: isHealthy
      ? []
      : ['Inspect leaf lesions, margins, and undersides closely to confirm visual symptoms.'],
    prevention: isHealthy
      ? HEALTHY_LEAF_GUIDANCE.careRecommendations
      : [
          'Improve canopy airflow and avoid overhead irrigation.',
          'Remove severely affected plant material and sanitize tools.',
        ],
    nextSteps: isHealthy
      ? ['Continue routine monitoring and balanced irrigation.']
      : ['Consult a local agronomist or plant clinic before applying chemical treatments.'],
  };
}
