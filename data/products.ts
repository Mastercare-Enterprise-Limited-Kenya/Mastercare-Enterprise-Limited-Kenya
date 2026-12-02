export type ProductCategory =
  | "Herbicides"
  | "Insecticides"
  | "Fungicides"
  | "Fertilizers & Foliar Feeds"
  | "Certified Seeds"
  | "Spraying Equipment";

export type FarmProduct = {
  id: string;
  slug?: string;
  name: string;
  brand: string;
  category: ProductCategory;
  activeIngredient: string;
  crops: string[];
  targets: string[];
  packSizes: { label: string; price: number; originalPrice: number }[];
  stock: "In stock" | "Low stock" | "Enquire";
  rating: number;
  reviews: number;
  description: string;
  dosage: string;
  safety: string;
  compliance: string;
  badge?: string;
  icon: string;
  imageUrl?: string;
};

export const categories: ProductCategory[] = [
  "Herbicides",
  "Insecticides",
  "Fungicides",
  "Fertilizers & Foliar Feeds",
  "Certified Seeds",
  "Spraying Equipment"
];

export const cropTypes = ["Maize", "Coffee", "Tea", "Tomatoes", "Potatoes", "Horticulture"];

export const products: FarmProduct[] = [
  {
    id: "herb-001", name: "Glypho 360 Herbicide", brand: "AgriCore", category: "Herbicides",
    activeIngredient: "Glyphosate 360 g/L", crops: ["Maize", "Coffee", "Tea", "Horticulture"],
    targets: ["Annual weeds", "Perennial weeds", "Grasses"], packSizes: [
      { label: "1L", price: 780, originalPrice: 950 }, { label: "5L", price: 3450, originalPrice: 3950 }
    ], stock: "In stock", rating: 4.6, reviews: 38, icon: "🌿",
    description: "A non-selective systemic herbicide option for directed weed management in suitable settings.",
    dosage: "Use only the crop, site and rate stated on the current approved product label. Confirm local conditions and application method with a qualified agronomist.",
    safety: "Wear label-specified PPE. Avoid spray drift and contact with desirable plants, water and drains. Observe label re-entry and environmental precautions.",
    compliance: "Registration and permitted uses must be verified against the current PCPB register and the supplied Kenyan label before sale or use."
  },
  {
    id: "herb-002", name: "Selective Maize Weed Control", brand: "FarmShield", category: "Herbicides",
    activeIngredient: "Nicosulfuron 40 g/L", crops: ["Maize"], targets: ["Grass weeds", "Selected broadleaf weeds"],
    packSizes: [{ label: "100ml", price: 620, originalPrice: 750 }, { label: "500ml", price: 2650, originalPrice: 3100 }],
    stock: "Low stock", rating: 4.4, reviews: 21, icon: "🌱",
    description: "Post-emergence selective herbicide category for maize weed management, subject to label approval.",
    dosage: "Rate and crop growth stage are label-specific. Do not apply without confirming the exact product label and weed spectrum.",
    safety: "Use protective clothing and avoid drift onto sensitive crops. Follow label mixing, re-entry and disposal directions.",
    compliance: "Confirm PCPB registration, maize use and current label before supply. Product information here is indicative."
  },
  {
    id: "herb-003", name: "Pre-Emergence Weed Guard", brand: "TerraGrow", category: "Herbicides",
    activeIngredient: "Pendimethalin 455 g/L", crops: ["Maize", "Potatoes", "Tomatoes", "Horticulture"],
    targets: ["Germinating annual grasses", "Selected broadleaf weeds"],
    packSizes: [{ label: "1L", price: 1450, originalPrice: 1690 }, { label: "5L", price: 6750, originalPrice: 7500 }],
    stock: "In stock", rating: 4.5, reviews: 17, icon: "🍃",
    description: "Pre-emergence weed management option for label-listed crops and soil conditions.",
    dosage: "Application timing, soil preparation and rate must follow the exact registered label.",
    safety: "Avoid inhalation and skin contact. Wear required PPE and prevent contamination of surface water.",
    compliance: "Verify current PCPB registration and crop-specific directions before purchase and use."
  },
  {
    id: "insect-001", name: "Aphid & Whitefly Control", brand: "CropCare", category: "Insecticides",
    activeIngredient: "Acetamiprid", crops: ["Tomatoes", "Potatoes", "Tea", "Horticulture"],
    targets: ["Aphids", "Whiteflies", "Selected sucking pests"],
    packSizes: [{ label: "100ml", price: 540, originalPrice: 650 }, { label: "500ml", price: 2350, originalPrice: 2750 }],
    stock: "In stock", rating: 4.7, reviews: 42, icon: "🐞",
    description: "Insecticide category listing for management of selected sucking pests where label-approved.",
    dosage: "No universal rate is provided. Follow the supplied product label for crop, pest, interval and maximum applications.",
    safety: "Wear label-specified PPE. Observe pre-harvest interval, re-entry interval and pollinator precautions.",
    compliance: "PCPB registration and approved crop/pest claims must be checked on the exact product pack."
  },
  {
    id: "insect-002", name: "Caterpillar Management", brand: "HarvestPro", category: "Insecticides",
    activeIngredient: "Emamectin benzoate", crops: ["Maize", "Tomatoes", "Horticulture"],
    targets: ["Fall armyworm", "Leaf-feeding caterpillars"],
    packSizes: [{ label: "100g", price: 480, originalPrice: 590 }, { label: "500g", price: 2150, originalPrice: 2490 }],
    stock: "Low stock", rating: 4.5, reviews: 29, icon: "🐛",
    description: "A caterpillar-control product category for label-listed crops and target pests.",
    dosage: "Apply only at the rate and crop stage on the registered label. Rotate modes of action as advised by an agronomist.",
    safety: "Use PPE, avoid exposure to beneficial insects and follow all label withholding instructions.",
    compliance: "Confirm PCPB registration and resistance-management directions for the specific brand and formulation."
  },
  {
    id: "insect-003", name: "Thrips & Mite Support", brand: "AgriCore", category: "Insecticides",
    activeIngredient: "Abamectin 18 g/L", crops: ["Tea", "Tomatoes", "Horticulture"],
    targets: ["Mites", "Thrips", "Leaf miners"],
    packSizes: [{ label: "100ml", price: 690, originalPrice: 820 }, { label: "1L", price: 5450, originalPrice: 6100 }],
    stock: "In stock", rating: 4.3, reviews: 15, icon: "🪲",
    description: "Crop protection listing for selected mite and insect pests where permitted by label.",
    dosage: "Exact dilution, timing and repeat interval are formulation- and crop-specific; consult the supplied label.",
    safety: "Avoid skin and eye contact. Respect re-entry and pre-harvest intervals and protect aquatic life.",
    compliance: "PCPB status and the approved crop/pest list require verification before supply."
  },
  {
    id: "fung-001", name: "Tomato Blight Protection", brand: "GreenHarvest", category: "Fungicides",
    activeIngredient: "Mancozeb 800 g/kg", crops: ["Tomatoes", "Potatoes", "Horticulture"],
    targets: ["Early blight", "Late blight suppression where label-listed"],
    packSizes: [{ label: "250g", price: 420, originalPrice: 510 }, { label: "1kg", price: 1450, originalPrice: 1690 }],
    stock: "In stock", rating: 4.6, reviews: 33, icon: "🍅",
    description: "Protectant fungicide category for disease management under label-approved conditions.",
    dosage: "Follow the exact label for crop, disease, water volume, spray interval and pre-harvest period.",
    safety: "Wear gloves, coveralls and respiratory protection where directed. Avoid drift and water contamination.",
    compliance: "Check current PCPB registration and crop-specific label before use."
  },
  {
    id: "fung-002", name: "Systemic Fungal Disease Care", brand: "FarmShield", category: "Fungicides",
    activeIngredient: "Metalaxyl-M + Mancozeb", crops: ["Potatoes", "Tomatoes", "Horticulture"],
    targets: ["Downy mildew", "Late blight where label-listed"],
    packSizes: [{ label: "250g", price: 580, originalPrice: 690 }, { label: "1kg", price: 2150, originalPrice: 2490 }],
    stock: "Low stock", rating: 4.5, reviews: 26, icon: "🥔",
    description: "Combination fungicide listing for selected oomycete diseases on label-listed crops.",
    dosage: "Use only according to the product label and local disease-management advice.",
    safety: "Wear full label-specified PPE. Observe resistance-management and withholding directions.",
    compliance: "Verify exact formulation, PCPB registration and permitted crop/disease uses."
  },
  {
    id: "fung-003", name: "Coffee Leaf Disease Support", brand: "TerraGrow", category: "Fungicides",
    activeIngredient: "Copper oxychloride", crops: ["Coffee", "Tea", "Horticulture"],
    targets: ["Selected fungal and bacterial diseases"],
    packSizes: [{ label: "500g", price: 890, originalPrice: 1050 }, { label: "1kg", price: 1650, originalPrice: 1890 }],
    stock: "In stock", rating: 4.2, reviews: 12, icon: "☕",
    description: "Copper-based crop protection category; suitability depends on crop and label claims.",
    dosage: "Do not infer dosage from this listing. Follow the supplied registered label and agronomist advice.",
    safety: "Avoid inhalation and eye contact. Prevent spray drift and contamination of water bodies.",
    compliance: "Confirm PCPB status and crop-specific restrictions, including any phytotoxicity warnings."
  },
  {
    id: "fert-001", name: "NPK 17:17:17 Compound Fertilizer", brand: "SoilPlus", category: "Fertilizers & Foliar Feeds",
    activeIngredient: "Nitrogen, phosphorus and potassium (17:17:17)", crops: ["Maize", "Tea", "Potatoes", "Horticulture"],
    targets: ["Basal crop nutrition", "Soil fertility support"],
    packSizes: [{ label: "10kg", price: 1850, originalPrice: 2100 }, { label: "50kg", price: 7950, originalPrice: 8900 }],
    stock: "In stock", rating: 4.8, reviews: 51, icon: "🌾",
    description: "Balanced compound fertilizer for soil nutrition programmes guided by soil needs.",
    dosage: "Rates depend on soil test, crop, planting system and local recommendations. Seek a soil-test-based programme.",
    safety: "Store dry and sealed. Avoid ingestion and prolonged dust exposure; wash hands after handling.",
    compliance: "Fertilizer quality and labelling should be confirmed from the supplied bag and applicable Kenyan standards."
  },
  {
    id: "fert-002", name: "Calcium Boron Foliar Feed", brand: "LeafLift", category: "Fertilizers & Foliar Feeds",
    activeIngredient: "Calcium + boron micronutrients", crops: ["Tomatoes", "Potatoes", "Horticulture"],
    targets: ["Calcium and boron nutrition", "Crop nutrient support"],
    packSizes: [{ label: "500ml", price: 780, originalPrice: 920 }, { label: "1L", price: 1390, originalPrice: 1590 }],
    stock: "In stock", rating: 4.4, reviews: 19, icon: "💧",
    description: "Foliar micronutrient blend for use within a balanced crop nutrition plan.",
    dosage: "Dilution and timing vary by formulation and crop. Follow label instructions and avoid excessive boron application.",
    safety: "Wear gloves and eye protection. Do not mix with other products unless compatibility is confirmed.",
    compliance: "Check guaranteed analysis, batch details and supplier documentation on the original pack."
  },
  {
    id: "fert-003", name: "Urea Nitrogen Fertilizer", brand: "SoilPlus", category: "Fertilizers & Foliar Feeds",
    activeIngredient: "Urea 46% nitrogen", crops: ["Maize", "Tea", "Coffee", "Horticulture"],
    targets: ["Nitrogen supplementation", "Vegetative growth nutrition"],
    packSizes: [{ label: "10kg", price: 1250, originalPrice: 1450 }, { label: "50kg", price: 5650, originalPrice: 6250 }],
    stock: "In stock", rating: 4.5, reviews: 44, icon: "🌱",
    description: "Nitrogen fertilizer for planned soil nutrition and crop growth stages.",
    dosage: "Use soil-test and crop-guideline rates. Avoid application immediately before heavy rain or onto foliage unless advised.",
    safety: "Keep dry, sealed and away from children. Avoid breathing dust and wash after handling.",
    compliance: "Check grade, origin, weight and quality details on the supplied fertilizer bag."
  },
  {
    id: "seed-001", name: "Hybrid Maize Seed – Medium Maturity", brand: "SeedWorks", category: "Certified Seeds",
    activeIngredient: "Hybrid maize seed", crops: ["Maize"], targets: ["Certified planting seed"],
    packSizes: [{ label: "2kg", price: 1150, originalPrice: 1300 }, { label: "10kg", price: 5250, originalPrice: 5900 }],
    stock: "In stock", rating: 4.7, reviews: 63, icon: "🌽",
    description: "Hybrid maize seed listing. Select variety based on altitude, rainfall and maturity window.",
    dosage: "Plant population, spacing and seed rate depend on variety and local agronomic guidance; follow the seed label.",
    safety: "Keep seed in original packaging. Do not use treated seed for food or feed.",
    compliance: "Verify current KEPHIS certification, variety identity, lot number and seal before purchase."
  },
  {
    id: "seed-002", name: "Tomato Hybrid Seed", brand: "SeedWorks", category: "Certified Seeds",
    activeIngredient: "Hybrid tomato seed", crops: ["Tomatoes", "Horticulture"], targets: ["Certified vegetable seed"],
    packSizes: [{ label: "100 seeds", price: 1450, originalPrice: 1650 }, { label: "500 seeds", price: 5950, originalPrice: 6700 }],
    stock: "Low stock", rating: 4.6, reviews: 27, icon: "🍅",
    description: "Hybrid tomato seed listing for growers to match with their production system and market.",
    dosage: "Nursery and transplanting instructions are variety-specific. Follow the original pack and supplier guidance.",
    safety: "Store in a cool, dry place. Keep packets sealed until sowing.",
    compliance: "Verify KEPHIS certification, lot, germination information and expiry on the original packet."
  },
  {
    id: "seed-003", name: "Irish Potato Seed Tubers", brand: "Highland Seeds", category: "Certified Seeds",
    activeIngredient: "Certified seed potato tubers", crops: ["Potatoes"], targets: ["Certified planting material"],
    packSizes: [{ label: "10kg", price: 1250, originalPrice: 1450 }, { label: "50kg", price: 5450, originalPrice: 6100 }],
    stock: "Enquire", rating: 4.5, reviews: 18, icon: "🥔",
    description: "Seed potato enquiry listing. Variety and seasonal availability must be confirmed.",
    dosage: "Planting rate, spacing and seed treatment should follow variety-specific local recommendations.",
    safety: "Do not consume chemically treated planting tubers. Store separately from food and feed.",
    compliance: "Request certification and phytosanitary/lot documentation appropriate to the supplied seed."
  },
  {
    id: "equip-001", name: "16L Knapsack Sprayer", brand: "FieldMate", category: "Spraying Equipment",
    activeIngredient: "Manual compression sprayer", crops: ["Maize", "Coffee", "Tea", "Tomatoes", "Potatoes", "Horticulture"],
    targets: ["Foliar spraying", "Crop input application"],
    packSizes: [{ label: "16L", price: 2850, originalPrice: 3300 }],
    stock: "In stock", rating: 4.4, reviews: 36, icon: "🎒",
    description: "Manual knapsack sprayer for suitable farm applications; nozzle and seal compatibility matters.",
    dosage: "Calibrate with clean water first. Product dose must come from the agrochemical label, not the sprayer capacity.",
    safety: "Inspect seals and hose, wear required PPE and never use a food or drinking-water container for mixing.",
    compliance: "Check manufacturer, warranty, spare-part availability and equipment instructions."
  },
  {
    id: "equip-002", name: "PPE Farm Spray Kit", brand: "SafeField", category: "Spraying Equipment",
    activeIngredient: "Protective clothing and equipment set", crops: ["Maize", "Coffee", "Tea", "Tomatoes", "Potatoes", "Horticulture"],
    targets: ["Chemical handling protection"],
    packSizes: [{ label: "1 kit", price: 2450, originalPrice: 2850 }],
    stock: "In stock", rating: 4.6, reviews: 24, icon: "🥽",
    description: "Basic protective equipment bundle; confirm that components meet the product label requirements.",
    dosage: "Not applicable. PPE must be selected for the specific chemical and task.",
    safety: "Check fit, condition and chemical compatibility. Replace damaged or contaminated items as instructed.",
    compliance: "This kit does not guarantee protection for every chemical; follow each product label and safety data sheet."
  },
  {
    id: "equip-003", name: "Adjustable Spray Lance & Nozzle Set", brand: "FieldMate", category: "Spraying Equipment",
    activeIngredient: "Sprayer accessories", crops: ["Maize", "Coffee", "Tea", "Tomatoes", "Potatoes", "Horticulture"],
    targets: ["Spray coverage", "Equipment maintenance"],
    packSizes: [{ label: "1 set", price: 950, originalPrice: 1150 }],
    stock: "Low stock", rating: 4.3, reviews: 14, icon: "🚿",
    description: "Replacement lance and nozzle set for compatible sprayer models.",
    dosage: "Not applicable. Select nozzle type and output based on equipment manual and label application requirements.",
    safety: "Depressurize equipment before servicing. Never clear a blocked nozzle by mouth.",
    compliance: "Confirm thread, pressure rating and compatibility with your sprayer before ordering."
  }
];

export const formatKES = (amount: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(amount);
