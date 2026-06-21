/**
 * BirdCLEF App — Species Data Service
 * Manages species labels, names, and per-class thresholds.
 */

// The 182 species codes from submission.csv, in order
export const SPECIES_CODES: string[] = [
  'asbfly','ashdro1','ashpri1','ashwoo2','asikoe2','asiope1','aspfly1','aspswi1',
  'barfly1','barswa','bcnher','bkcbul1','bkrfla1','bkskit1','bkwsti','bladro1',
  'blaeag1','blakit1','blhori1','blnmon1','blrwar1','bncwoo3','brakit1','brasta1',
  'brcful1','brfowl1','brnhao1','brnshr','brodro1','brwjac1','brwowl1','btbeat1',
  'bwfshr1','categr','chbeat1','cohcuc1','comfla1','comgre','comior1','comkin1',
  'commoo3','commyn','compea','comros','comsan','comtai1','copbar1','crbsun2',
  'cregos1','crfbar1','crseag1','dafbab1','darter2','eaywag1','emedov2','eucdov',
  'eurbla2','eurcoo','forwag1','gargan','gloibi','goflea1','graher1','grbeat1',
  'grecou1','greegr','grefla1','grehor1','grejun2','grenig1','grewar3','grnsan',
  'grnwar1','grtdro1','gryfra','grynig2','grywag','gybpri1','gyhcaf1','heswoo1',
  'hoopoe','houcro1','houspa','inbrob1','indpit1','indrob1','indrol2','indtit1',
  'ingori1','inpher1','insbab1','insowl1','integr','isbduc1','jerbus2','junbab2',
  'junmyn1','junowl1','kenplo1','kerlau2','labcro1','laudov1','lblwar1','lesyel1',
  'lewduc1','lirplo','litegr','litgre1','litspi1','litswi1','lobsun2','maghor2',
  'malpar1','maltro1','malwoo1','marsan','mawthr1','moipig1','nilfly2','niwpig1',
  'nutman','orihob2','oripip1','pabflo1','paisto1','piebus1','piekin1','placuc3',
  'plaflo1','plapri1','plhpar1','pomgrp2','purher1','pursun3','pursun4','purswa3',
  'putbab1','redspu1','rerswa1','revbul','rewbul','rewlap1','rocpig','rorpar',
  'rossta2','rufbab3','ruftre2','rufwoo2','rutfly6','sbeowl1','scamin3','shikra1',
  'smamin1','sohmyn1','spepic1','spodov','spoowl1','sqtbul1','stbkin1','sttwoo1',
  'thbwar1','tibfly3','tilwar1','vefnut1','vehpar1','wbbfly1','wemhar1','whbbul2',
  'whbsho3','whbtre1','whbwag1','whbwat1','whbwoo2','whcbar1','whiter2','whrmun',
  'whtkin2','woosan','wynlau1','yebbab1','yebbul3','zitcis1',
];

// Human-readable names for all 182 species
export const SPECIES_NAMES: Record<string, string> = {
  asbfly: 'Asian Brown Flycatcher',
  ashdro1: 'Ashy Drongo',
  ashpri1: 'Ashy Prinia',
  ashwoo2: 'Ashy Woodswallow',
  asikoe2: 'Asian Koel',
  asiope1: 'Asian Openbill',
  aspfly1: 'Asian Paradise Flycatcher',
  aspswi1: 'Asian Palm Swift',
  barfly1: 'Bar-winged Flycatcher-shrike',
  barswa: 'Barn Swallow',
  bcnher: 'Black-crowned Night Heron',
  bkcbul1: 'Black-crested Bulbul',
  bkrfla1: 'Black-rumped Flameback',
  bkskit1: 'Black-winged Stilt',
  bkwsti: 'Black-winged Stilt',
  bladro1: 'Black Drongo',
  blaeag1: 'Black Eagle',
  blakit1: 'Black Kite',
  blhori1: 'Blue-headed Rock Thrush',
  blnmon1: 'Blue-naped Monarch',
  blrwar1: "Blyth's Reed Warbler",
  bncwoo3: 'Brown-capped Woodpecker',
  brakit1: 'Brahminy Kite',
  brasta1: 'Brahminy Starling',
  brcful1: 'Brown-cheeked Fulvetta',
  brfowl1: 'Brown Fish Owl',
  brnhao1: 'Brown Hawk-Owl',
  brnshr: 'Brown Shrike',
  brodro1: 'Bronzed Drongo',
  brwjac1: 'Bronze-winged Jacana',
  brwowl1: 'Brown Wood Owl',
  btbeat1: 'Blue-throated Barbet',
  bwfshr1: 'Brown-winged Flycatcher-shrike',
  categr: 'Cattle Egret',
  chbeat1: 'Chestnut-headed Bee-eater',
  cohcuc1: 'Common Hawk-Cuckoo',
  comfla1: 'Common Flameback',
  comgre: 'Common Greenshank',
  comior1: 'Common Iora',
  comkin1: 'Common Kingfisher',
  commoo3: 'Common Moorhen',
  commyn: 'Common Myna',
  compea: 'Common Peafowl',
  comros: 'Common Rosefinch',
  comsan: 'Common Sandpiper',
  comtai1: 'Common Tailorbird',
  copbar1: 'Coppersmith Barbet',
  crbsun2: 'Crimson-backed Sunbird',
  cregos1: 'Crestless Fireback',
  crfbar1: 'Crested Serpent Eagle',
  crseag1: 'Crested Serpent Eagle',
  dafbab1: 'Dark-fronted Babbler',
  darter2: 'Oriental Darter',
  eaywag1: 'Eastern Yellow Wagtail',
  emedov2: 'Emerald Dove',
  eucdov: 'Eurasian Collared Dove',
  eurbla2: 'Eurasian Blackbird',
  eurcoo: 'Eurasian Coot',
  forwag1: 'Forest Wagtail',
  gargan: 'Garganey',
  gloibi: 'Glossy Ibis',
  goflea1: 'Gold-fronted Leafbird',
  graher1: 'Gray Heron',
  grbeat1: 'Green Bee-eater',
  grecou1: 'Greater Coucal',
  greegr: 'Great Egret',
  grefla1: 'Greater Flameback',
  grehor1: 'Green Imperial Pigeon',
  grejun2: 'Gray Junglefowl',
  grenig1: 'Greenish Warbler',
  grewar3: 'Green Warbler',
  grnsan: 'Green Sandpiper',
  grnwar1: 'Greenish Warbler',
  grtdro1: 'Greater Racket-tailed Drongo',
  gryfra: 'Gray Francolin',
  grynig2: 'Gray Nightjar',
  grywag: 'Gray Wagtail',
  gybpri1: 'Gray-breasted Prinia',
  gyhcaf1: 'Gray-headed Canary Flycatcher',
  heswoo1: 'Heart-spotted Woodpecker',
  hoopoe: 'Eurasian Hoopoe',
  houcro1: 'House Crow',
  houspa: 'House Sparrow',
  inbrob1: 'Indian Robin',
  indpit1: 'Indian Pitta',
  indrob1: 'Indian Robin',
  indrol2: 'Indian Roller',
  indtit1: 'Indian Tit',
  ingori1: 'Indian Golden Oriole',
  inpher1: 'Indian Peafowl',
  insbab1: 'Indian Scimitar Babbler',
  insowl1: 'Indian Scops Owl',
  integr: 'Intermediate Egret',
  isbduc1: 'Indian Spot-billed Duck',
  jerbus2: "Jerdon's Bushlark",
  junbab2: 'Jungle Babbler',
  junmyn1: 'Jungle Myna',
  junowl1: 'Jungle Owlet',
  kenplo1: 'Kentish Plover',
  kerlau2: 'Kerala Laughingthrush',
  labcro1: 'Large-billed Crow',
  laudov1: 'Laughing Dove',
  lblwar1: 'Large-billed Leaf Warbler',
  lesyel1: 'Lesser Yellowlegs',
  lewduc1: 'Lesser Whistling Duck',
  lirplo: 'Little Ringed Plover',
  litegr: 'Little Egret',
  litgre1: 'Little Grebe',
  litspi1: 'Little Spiderhunter',
  litswi1: 'Little Swift',
  lobsun2: "Loten's Sunbird",
  maghor2: 'Malabar Gray Hornbill',
  malpar1: 'Malabar Parakeet',
  maltro1: 'Malabar Trogon',
  malwoo1: 'Malabar Woodshrike',
  marsan: 'Marsh Sandpiper',
  mawthr1: 'Malabar Whistling Thrush',
  moipig1: 'Mountain Imperial Pigeon',
  nilfly2: 'Nilgiri Flycatcher',
  niwpig1: 'Nilgiri Wood Pigeon',
  nutman: 'Nutmeg Mannikin',
  orihob2: 'Oriental Honey Buzzard',
  oripip1: 'Olive-backed Pipit',
  pabflo1: 'Pale-billed Flowerpecker',
  paisto1: 'Painted Stork',
  piebus1: 'Pied Bushchat',
  piekin1: 'Pied Kingfisher',
  placuc3: 'Plaintive Cuckoo',
  plaflo1: 'Plain Flowerpecker',
  plapri1: 'Plain Prinia',
  plhpar1: 'Plum-headed Parakeet',
  pomgrp2: 'Pompadour Green Pigeon',
  purher1: 'Purple Heron',
  pursun3: 'Purple Sunbird',
  pursun4: 'Purple-rumped Sunbird',
  purswa3: 'Purple Swamphen',
  putbab1: 'Puff-throated Babbler',
  redspu1: 'Red Spurfowl',
  rerswa1: 'Red-rumped Swallow',
  revbul: 'Red-vented Bulbul',
  rewbul: 'Red-whiskered Bulbul',
  rewlap1: 'Red-wattled Lapwing',
  rocpig: 'Rock Pigeon',
  rorpar: 'Rose-ringed Parakeet',
  rossta2: 'Rosy Starling',
  rufbab3: 'Rufous Babbler',
  ruftre2: 'Rufous Treepie',
  rufwoo2: 'Rufous Woodpecker',
  rutfly6: 'Rusty-tailed Flycatcher',
  sbeowl1: 'Spot-bellied Eagle-Owl',
  scamin3: 'Scaly-breasted Munia',
  shikra1: 'Shikra',
  smamin1: 'Small Minivet',
  sohmyn1: 'Southern Hill Myna',
  spepic1: 'Speckled Piculet',
  spodov: 'Spotted Dove',
  spoowl1: 'Spotted Owlet',
  sqtbul1: 'Square-tailed Bulbul',
  stbkin1: 'Stork-billed Kingfisher',
  sttwoo1: 'Streak-throated Woodpecker',
  thbwar1: 'Thick-billed Warbler',
  tibfly3: "Tickell's Blue Flycatcher",
  tilwar1: 'Tawny-bellied Babbler',
  vefnut1: 'Velvet-fronted Nuthatch',
  vehpar1: 'Vernal Hanging Parrot',
  wbbfly1: 'White-bellied Blue Flycatcher',
  wemhar1: 'Western Marsh Harrier',
  whbbul2: 'White-browed Bulbul',
  whbsho3: 'White-browed Shrike-Babbler',
  whbtre1: 'White-bellied Treepie',
  whbwag1: 'White-browed Wagtail',
  whbwat1: 'White-breasted Waterhen',
  whbwoo2: 'White-bellied Woodpecker',
  whcbar1: 'White-cheeked Barbet',
  whiter2: 'White-throated Kingfisher',
  whrmun: 'White-rumped Munia',
  whtkin2: 'White-throated Kingfisher',
  woosan: 'Wood Sandpiper',
  wynlau1: 'Wynaad Laughingthrush',
  yebbab1: 'Yellow-browed Bulbul',
  yebbul3: 'Yellow-browed Bulbul',
  zitcis1: 'Zitting Cisticola',
};

/**
 * Get readable species name from code
 */
export function getSpeciesName(code: string): string {
  return SPECIES_NAMES[code] || code;
}

/**
 * Get species index from code
 */
export function getSpeciesIndex(code: string): number {
  return SPECIES_CODES.indexOf(code);
}

/**
 * Get species code from index
 */
export function getSpeciesCode(index: number): string {
  return SPECIES_CODES[index] || 'unknown';
}

/**
 * Result interface for a detected species
 */
export interface SpeciesResult {
  code: string;
  name: string;
  confidence: number;
  index: number;
  isAboveThreshold: boolean;
}

/**
 * Parse model output probabilities into sorted species results
 */
export function parseResults(
  probabilities: number[],
  thresholds: number[],
  topK: number = 10
): SpeciesResult[] {
  const results: SpeciesResult[] = probabilities.map((prob, idx) => ({
    code: SPECIES_CODES[idx],
    name: getSpeciesName(SPECIES_CODES[idx]),
    confidence: prob,
    index: idx,
    isAboveThreshold: prob >= (thresholds[idx] || 0.5),
  }));

  // Sort by confidence descending, take top K
  return results
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, topK);
}

/**
 * Check if any bird was detected (max confidence above minimum threshold)
 */
export function isBirdDetected(
  probabilities: number[],
  minThreshold: number = 0.15
): boolean {
  return Math.max(...probabilities) >= minThreshold;
}
