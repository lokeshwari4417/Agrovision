/**
 * Local static crop library for AgroVision.
 * Values represent general educational agronomic reference ranges,
 * not region-specific guarantees.
 */

export const SOIL_TYPES = [
  'Loamy',
  'Sandy Loam',
  'Clay Loam',
  'Clay',
  'Sandy',
  'Silty Loam',
];

export const CROPS_DATA = [
  {
    id: 'tomato',
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    category: 'Vegetable',
    season: 'Warm Season',
    accentColor: '#DC4C3E',
    badgeBg: '#FDECEB',
    overview:
      'Tomato is a widely cultivated warm-season fruiting vegetable valued for fresh consumption and processing. It responds strongly to consistent moisture, well-drained fertile soil, and proactive foliar disease management.',
    growingConditions:
      'Requires full sunlight (6–8 hours daily), good air circulation, and staking or trellising for indeterminate varieties.',
    soilRequirements: {
      phMin: 6.0,
      phMax: 6.8,
      nitrogenMin: 50,
      nitrogenMax: 120,
      phosphorusMin: 40,
      phosphorusMax: 90,
      potassiumMin: 50,
      potassiumMax: 130,
      moistureMin: 55,
      moistureMax: 75,
      preferredSoils: ['Loamy', 'Sandy Loam', 'Silty Loam'],
      summary: 'Well-drained, fertile loamy or sandy loam soil rich in organic matter.',
    },
    temperature: '20°C – 28°C (daytime optimal); sensitive to frost below 10°C and poor fruit set above 35°C.',
    waterRequirements: 'Moderate to high; consistent drip or root-zone watering (~400–600 mm per season) to prevent blossom-end rot and fruit cracking.',
    baseWaterMmPerDay: 4.8,
    growingDuration: '70 – 95 days after transplanting (variety dependent)',
    commonDiseases: [
      'Early Blight (Alternaria solani)',
      'Late Blight (Phytophthora infestans)',
      'Septoria Leaf Spot',
      'Bacterial Spot',
      'Tomato Yellow Leaf Curl Virus',
    ],
    cultivationGuidance: {
      general: [
        'Use certified disease-free seedlings and rotate away from Solanaceae crops for 2–3 years.',
        'Apply organic mulch around the base to conserve moisture and reduce soil splash onto lower leaves.',
        'Prune lower suckers to improve airflow and reduce humid microclimates.',
      ],
      regionalNote:
        'Exact planting dates, hybrid selection, and fertigation schedules depend on local climate, elevation, and regional extension advisories.',
    },
  },
  {
    id: 'potato',
    name: 'Potato',
    scientificName: 'Solanum tuberosum',
    category: 'Tuber',
    season: 'Cool Season',
    accentColor: '#B57B3A',
    badgeBg: '#F9F1E6',
    overview:
      'Potato is a cool-season tuber crop that serves as a major global staple. Loose, well-aerated soil is essential so developing tubers can expand without compaction or waterlogging.',
    growingConditions:
      'Thrives in cool temperatures with full sun. Hilling soil around stems protects developing tubers from sunlight (preventing greening).',
    soilRequirements: {
      phMin: 5.2,
      phMax: 6.4,
      nitrogenMin: 55,
      nitrogenMax: 115,
      phosphorusMin: 45,
      phosphorusMax: 100,
      potassiumMin: 60,
      potassiumMax: 140,
      moistureMin: 55,
      moistureMax: 75,
      preferredSoils: ['Sandy Loam', 'Loamy', 'Silty Loam'],
      summary: 'Loose, friable sandy loam or loamy soil; slightly acidic pH helps suppress common scab.',
    },
    temperature: '15°C – 22°C optimal for tuber initiation and bulking.',
    waterRequirements: 'Steady moisture during tuber initiation and bulking (~450–650 mm total); avoid waterlogging.',
    baseWaterMmPerDay: 4.5,
    growingDuration: '90 – 120 days from planting to harvest',
    commonDiseases: [
      'Late Blight (Phytophthora infestans)',
      'Early Blight (Alternaria solani)',
      'Common Scab',
      'Blackleg',
    ],
    cultivationGuidance: {
      general: [
        'Plant certified disease-free seed tubers rather than table potatoes.',
        'Hill soil 15–20 cm around plants when shoots reach ~20 cm height.',
        'Stop heavy irrigation 10–14 days before harvest to allow skins to cure.',
      ],
      regionalNote:
        'Seed rate, spacing, and blight spray intervals vary significantly with regional humidity and local agricultural extension guidelines.',
    },
  },
  {
    id: 'rice',
    name: 'Rice',
    scientificName: 'Oryza sativa',
    category: 'Cereal',
    season: 'Warm / Monsoon',
    accentColor: '#3B8A5A',
    badgeBg: '#E8F6EE',
    overview:
      'Rice is a primary cereal grain adapted to warm, humid environments and moisture-retentive soils. It is grown in both flooded paddy systems and upland/alternate wetting and drying systems.',
    growingConditions:
      'Requires warm temperatures, high solar radiation during grain filling, and level fields for uniform water management.',
    soilRequirements: {
      phMin: 5.5,
      phMax: 7.0,
      nitrogenMin: 60,
      nitrogenMax: 130,
      phosphorusMin: 30,
      phosphorusMax: 75,
      potassiumMin: 40,
      potassiumMax: 100,
      moistureMin: 70,
      moistureMax: 95,
      preferredSoils: ['Clay', 'Clay Loam', 'Silty Loam'],
      summary: 'Moisture-retentive clay or clay loam soils with low percolation rates.',
    },
    temperature: '22°C – 32°C optimal throughout vegetative and reproductive stages.',
    waterRequirements: 'High; requires consistent saturation or controlled shallow flooding (~900–1,400 mm depending on system).',
    baseWaterMmPerDay: 7.2,
    growingDuration: '105 – 150 days depending on cultivar',
    commonDiseases: [
      'Rice Blast (Magnaporthe oryzae)',
      'Bacterial Leaf Blight',
      'Sheath Blight',
      'Brown Spot',
    ],
    cultivationGuidance: {
      general: [
        'Level fields carefully before transplanting or direct seeding to improve water efficiency.',
        'Split nitrogen applications across basal, active tillering, and panicle initiation stages.',
        'Consider Alternate Wetting and Drying (AWD) where suitable to conserve water.',
      ],
      regionalNote:
        'Variety choice (short vs. long duration) and nursery management should match local monsoon or canal water schedules.',
    },
  },
  {
    id: 'wheat',
    name: 'Wheat',
    scientificName: 'Triticum aestivum',
    category: 'Cereal',
    season: 'Cool / Rabi',
    accentColor: '#C5922E',
    badgeBg: '#FBF4E4',
    overview:
      'Wheat is a cool-season cereal grain grown across temperate and subtropical regions. It performs best in well-drained medium-textured soils with timely irrigation at crown root initiation and grain filling.',
    growingConditions:
      'Prefers cool vegetative growth followed by dry, sunny weather during ripening and harvest.',
    soilRequirements: {
      phMin: 6.0,
      phMax: 7.5,
      nitrogenMin: 55,
      nitrogenMax: 120,
      phosphorusMin: 35,
      phosphorusMax: 80,
      potassiumMin: 35,
      potassiumMax: 95,
      moistureMin: 45,
      moistureMax: 68,
      preferredSoils: ['Loamy', 'Clay Loam', 'Silty Loam'],
      summary: 'Well-drained loam to clay loam with moderate water-holding capacity.',
    },
    temperature: '12°C – 24°C optimal; high heat during grain filling reduces kernel weight.',
    waterRequirements: 'Moderate (~350–500 mm); critical stages are crown root initiation, flowering, and milk stage.',
    baseWaterMmPerDay: 3.8,
    growingDuration: '110 – 140 days (spring/winter types vary)',
    commonDiseases: [
      'Wheat Rusts (Stem, Leaf, Stripe)',
      'Powdery Mildew',
      'Fusarium Head Blight',
      'Septoria Blotch',
    ],
    cultivationGuidance: {
      general: [
        'Sow at recommended depth (4–5 cm) into moist seedbeds for uniform emergence.',
        'Control early-season grassy and broadleaf weeds within the first 30–40 days.',
        'Avoid over-irrigation late in the season to prevent lodging.',
      ],
      regionalNote:
        'Sowing window and vernalization requirements differ strongly by latitude and local winter temperatures.',
    },
  },
  {
    id: 'maize',
    name: 'Maize',
    scientificName: 'Zea mays',
    category: 'Cereal',
    season: 'Warm Season',
    accentColor: '#D99B26',
    badgeBg: '#FDF6E3',
    overview:
      'Maize (corn) is a versatile warm-season cereal used for food, feed, and industrial products. It has a deep fibrous root system and high nutrient demand during rapid vegetative growth.',
    growingConditions:
      'Needs full sun, warm soil for germination (>12°C), and good drainage—maize is sensitive to prolonged standing water.',
    soilRequirements: {
      phMin: 5.8,
      phMax: 7.2,
      nitrogenMin: 65,
      nitrogenMax: 140,
      phosphorusMin: 35,
      phosphorusMax: 85,
      potassiumMin: 45,
      potassiumMax: 110,
      moistureMin: 50,
      moistureMax: 72,
      preferredSoils: ['Loamy', 'Silty Loam', 'Sandy Loam'],
      summary: 'Deep, fertile, well-drained loam or silty loam with good organic matter.',
    },
    temperature: '21°C – 30°C optimal; frost-sensitive throughout growth.',
    waterRequirements: 'Moderate to high (~450–650 mm); tasseling and silking are most sensitive to drought stress.',
    baseWaterMmPerDay: 5.0,
    growingDuration: '90 – 120 days depending on hybrid',
    commonDiseases: [
      'Northern Corn Leaf Blight',
      'Common Rust',
      'Gray Leaf Spot',
      'Downy Mildew',
    ],
    cultivationGuidance: {
      general: [
        'Plant in blocks rather than single rows to support wind pollination.',
        'Side-dress nitrogen around the V6 (knee-high) stage for efficient uptake.',
        'Maintain weed-free conditions during the first 5 weeks after emergence.',
      ],
      regionalNote:
        'Plant population density and hybrid maturity group should follow local rainfall or irrigation availability.',
    },
  },
  {
    id: 'grape',
    name: 'Grape',
    scientificName: 'Vitis vinifera',
    category: 'Fruit',
    season: 'Perennial / Temperate-Warm',
    accentColor: '#7A4E9E',
    badgeBg: '#F3ECF8',
    overview:
      'Grape is a perennial woody vine cultivated for table fruit, raisins, and juice/wine. Balanced canopy management and well-drained soils are critical to fruit quality and fungal disease prevention.',
    growingConditions:
      'Requires full sunlight, trellising, annual dormant pruning, and good air movement through the canopy.',
    soilRequirements: {
      phMin: 5.8,
      phMax: 7.0,
      nitrogenMin: 35,
      nitrogenMax: 85,
      phosphorusMin: 30,
      phosphorusMax: 70,
      potassiumMin: 55,
      potassiumMax: 120,
      moistureMin: 40,
      moistureMax: 62,
      preferredSoils: ['Sandy Loam', 'Loamy', 'Silty Loam'],
      summary: 'Well-drained sandy loam or gravelly loam; avoids heavy, poorly drained clay.',
    },
    temperature: '18°C – 30°C during growing season; requires winter chill depending on cultivar.',
    waterRequirements: 'Low to moderate (~350–550 mm); controlled deficit irrigation after veraison can improve fruit quality.',
    baseWaterMmPerDay: 3.6,
    growingDuration: 'Perennial vine; 120 – 160 days from budbreak to harvest',
    commonDiseases: [
      'Black Rot',
      'Esca (Black Measles)',
      'Leaf Blight (Isariopsis)',
      'Powdery & Downy Mildew',
    ],
    cultivationGuidance: {
      general: [
        'Train vines on a trellis system to maximize sunlight exposure and airflow.',
        'Remove excess basal shoots and leaves around clusters in humid conditions.',
        'Avoid excessive nitrogen, which promotes overly dense foliage and mildew risk.',
      ],
      regionalNote:
        'Rootstock choice and pruning style depend on local soil nematodes, salinity, and climate.',
    },
  },
  {
    id: 'cotton',
    name: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    category: 'Fiber',
    season: 'Warm / Kharif',
    accentColor: '#3E7B9C',
    badgeBg: '#EBF4F8',
    overview:
      'Cotton is a warm-season fiber and oilseed crop with a deep taproot. It requires a long frost-free growing period and dry sunny weather during boll opening.',
    growingConditions:
      'Needs abundant sunshine, warm nights, and well-drained deep soils to support taproot development.',
    soilRequirements: {
      phMin: 6.0,
      phMax: 7.8,
      nitrogenMin: 50,
      nitrogenMax: 110,
      phosphorusMin: 35,
      phosphorusMax: 80,
      potassiumMin: 50,
      potassiumMax: 120,
      moistureMin: 45,
      moistureMax: 68,
      preferredSoils: ['Clay Loam', 'Loamy', 'Silty Loam'],
      summary: 'Deep, well-drained clay loam or medium black/alluvial soils.',
    },
    temperature: '24°C – 34°C optimal; germination slows below 16°C.',
    waterRequirements: 'Moderate (~550–750 mm); flowering and boll development are peak moisture stages.',
    baseWaterMmPerDay: 5.2,
    growingDuration: '150 – 180 days from sowing to final picking',
    commonDiseases: [
      'Bacterial Blight',
      'Fusarium Wilt',
      'Alternaria Leaf Spot',
      'Cotton Leaf Curl Virus',
    ],
    cultivationGuidance: {
      general: [
        'Use integrated pest management (IPM) and monitor thresholds before spraying.',
        'Avoid excess vegetative growth caused by late nitrogen or over-irrigation.',
        'Ensure good drainage during heavy monsoon rains to prevent boll rot.',
      ],
      regionalNote:
        'Refuge management and sowing windows are regulated or advised by local agricultural boards.',
    },
  },
  {
    id: 'pepper',
    name: 'Pepper',
    scientificName: 'Capsicum annuum',
    category: 'Vegetable',
    season: 'Warm Season',
    accentColor: '#2E8B57',
    badgeBg: '#E6F5EC',
    overview:
      'Bell and chili peppers are warm-season crops valued for culinary and nutritional uses. They prefer steady warmth, even moisture, and protection from extreme heat or waterlogging.',
    growingConditions:
      'Full sun with afternoon shade in very hot climates; steady soil moisture without soggy roots.',
    soilRequirements: {
      phMin: 6.0,
      phMax: 6.8,
      nitrogenMin: 50,
      nitrogenMax: 110,
      phosphorusMin: 40,
      phosphorusMax: 90,
      potassiumMin: 50,
      potassiumMax: 120,
      moistureMin: 55,
      moistureMax: 72,
      preferredSoils: ['Loamy', 'Sandy Loam', 'Silty Loam'],
      summary: 'Rich, well-drained loam or sandy loam with high organic matter.',
    },
    temperature: '21°C – 29°C optimal; blossoms drop if temperatures exceed 34°C or drop below 13°C.',
    waterRequirements: 'Moderate (~400–550 mm); drip irrigation with mulch works best.',
    baseWaterMmPerDay: 4.3,
    growingDuration: '70 – 90 days after transplanting',
    commonDiseases: [
      'Bacterial Spot',
      'Anthracnose',
      'Phytophthora Blight',
      'Powdery Mildew',
    ],
    cultivationGuidance: {
      general: [
        'Transplant sturdy seedlings after all frost danger has passed.',
        'Support heavy-fruiting plants with stakes or cages to prevent stem breakage.',
        'Maintain uniform calcium availability and moisture to prevent blossom-end rot.',
      ],
      regionalNote:
        'Protected cultivation (polyhouse/net house) schedules differ from open-field recommendations.',
    },
  },
];

export const CROP_CATEGORIES = ['All', 'Vegetable', 'Cereal', 'Tuber', 'Fruit', 'Fiber'];

export function getCropById(id) {
  return CROPS_DATA.find((crop) => crop.id === id) || null;
}
