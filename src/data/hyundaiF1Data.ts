import { ThreeModelItem } from '../three/ThreeStages';

export interface NavRoute {
  id: string;
  index: string;
  label: string;
  path: string;
  subtitle: string;
  previewImage: string;
}

export interface DriverProfile {
  slug: string;
  number: string;
  name: string;
  firstName: string;
  lastName: string;
  nationality: string;
  role: string;
  portrait: string;
  numberBadge: string;
  labelGraphic: string;
  summary: string;
  biography: string[];
  conceptMetrics: { label: string; value: string; note: string }[];
  helmetNotes: string;
}

export interface CarAngle {
  id: string;
  label: string;
  title: string;
  image: string;
  caption: string;
  highlights: { zone: string; detail: string }[];
}

export interface PartnerItem {
  id: string;
  monogram: string;
  name: string;
  discipline: string;
  logo: string;
  placement: string[];
  description: string;
  integrationNote: string;
}

export interface RaceRound {
  slug: string;
  round: string;
  grandPrix: string;
  circuit: string;
  country: string;
  dateWindow: string;
  laps: number;
  circuitLengthKm: string;
  status: string;
  svgPath: string;
  summary: string;
  schedule: { session: string; day: string; timeLocal: string }[];
}

export interface NewsArticle {
  slug: string;
  category: 'Engineering' | 'Livery' | 'Drivers' | 'Team';
  date: string;
  readTime: string;
  title: string;
  deck: string;
  image: string;
  pullQuote: string;
  body: string[];
}

export interface MerchItem {
  slug: string;
  category: 'Headwear' | 'Apparel' | 'Accessories';
  name: string;
  sku: string;
  image: string;
  edition: string;
  materials: string;
  description: string;
  details: string[];
}

export const BRAND_META = {
  teamName: 'HYUNDAI GROUP FORMULA 1 TEAM',
  shortFirst: 'Hyundai',
  shortLast: 'F1 Team',
  emblemText: 'HGF1',
  conceptLabel: 'INDEPENDENT FICTIONAL PORTFOLIO CONCEPT',
  location: 'Yongin Concept Lab · Seoul, KR',
  signaturePath:
    'M12 64 C28 18, 52 12, 46 58 C42 78, 72 24, 92 22 C108 20, 88 64, 114 58 C134 54, 148 30, 168 32 C184 34, 174 62, 198 56 C224 50, 248 26, 286 38',
  disclaimer:
    'Independent fictional portfolio concept. Not an official Hyundai Motor Group, Formula 1, FIA, Samsung, or partner entry, endorsement, or commercial store.',
  logos: {
    teamColor: '/assets/logos/01_team_logo_color.webp',
    teamDark: '/assets/logos/02_team_logo_dark.webp',
    hyundaiEmblem: '/assets/logos/03_hyundai_emblem.webp',
    nLine: '/assets/logos/04_n_line_logo.webp',
  },
  colors: [
    { name: 'Hyundai Blue', hex: '#081F48', cssVar: '--hyundai-blue', role: 'Primary Ground & Brand Anchor' },
    { name: 'Core Black', hex: '#000000', cssVar: '--core-black', role: 'Carbon Chassis & Dark Canvas' },
    { name: 'Racing Red', hex: '#E73B24', cssVar: '--racing-red', role: 'Deliberate Action & Aero Accent' },
    { name: 'Light Ice White', hex: '#F2F4F8', cssVar: '--light-ice-white', role: 'Daylight Paper & High Contrast' },
    { name: 'Metallic Silver/Gray', hex: '#A8B2C1', cssVar: '--metallic-gray', role: 'Dark-Surface Secondary Metadata' },
    { name: 'Dark Slate Gray', hex: '#4A5568', cssVar: '--slate-gray', role: 'Light-Surface Secondary Prose' },
  ],
  marqueeTerms: [
    'Cars #27 & #28 Concept',
    'Hyundai Blue #081F48',
    'Racing Red #E73B24',
    'Fictional Portfolio Study',
    'Yongin Concept Lab',
    'Six Industrial Concept Marks',
  ],
};

export const NAV_ROUTES: NavRoute[] = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    path: '/',
    subtitle: 'Cinematic car reveal and team gateway',
    previewImage: '/assets/car/06_f1_car_isometric_view.webp',
  },
  {
    id: 'team',
    index: '02',
    label: 'The Team',
    path: '/team',
    subtitle: 'Drivers #27 & #28, wearpack and helmets',
    previewImage: '/assets/drivers/02_driver_pair_lockup.webp',
  },
  {
    id: 'garage',
    index: '03',
    label: 'The Garage',
    path: '/garage',
    subtitle: 'Interactive 3D chassis lab and five livery angles',
    previewImage: '/assets/car/06_f1_car_side_view.webp',
  },
  {
    id: 'racing',
    index: '04',
    label: 'Racing',
    path: '/racing',
    subtitle: 'Sample concept calendar and circuit outlines',
    previewImage: '/assets/car/06_f1_car_front_view.webp',
  },
  {
    id: 'newsroom',
    index: '05',
    label: 'Newsroom',
    path: '/newsroom',
    subtitle: 'Editorial livery and engineering dispatches',
    previewImage: '/assets/car/06_f1_car_nose_detail.webp',
  },
  {
    id: 'identity',
    index: '06',
    label: 'Brand Identity',
    path: '/brand-identity',
    subtitle: 'Marks, palette tokens, typography and numbers',
    previewImage: '/assets/logos/01_team_logo_color.webp',
  },
  {
    id: 'partners',
    index: '07',
    label: 'Partners',
    path: '/partners',
    subtitle: 'Six Korean industrial concept partner lockups',
    previewImage: '/assets/logos/06_samsung_logo.webp',
  },
  {
    id: 'collection',
    index: '08',
    label: 'Merch Shop',
    path: '/collection',
    subtitle: 'Apparel, headwear, and paddock kit showcase (non-commercial)',
    previewImage: '/assets/merch/10_team_jacket.webp',
  },
];

export const THREE_MODELS: ThreeModelItem[] = [
  {
    id: 'f1-chassis',
    name: 'HGF1-27 Concept Chassis',
    subtitle: 'F1-inspired ground-effect hull in satin Hyundai Blue (#081F48), Core Black carbon, and Racing Red aero trim.',
    category: 'Chassis Study',
    preset: 'f1-chassis',
    defaultScale: 0.92,
    fallbackImage: '/assets/car/06_f1_car_isometric_view.webp',
    specs: [
      { label: 'Class', value: 'F1 Concept' },
      { label: 'Primary Color', value: '#081F48' },
      { label: 'Floor Finish', value: 'Core Carbon' },
      { label: 'Status', value: 'Portfolio Study' },
    ],
  },
  {
    id: 'aero-helmet',
    name: 'HN-01 Concept Aero Helmet',
    subtitle: 'Procedural carbon-composite shell with dual upper intake ducts and Racing Red vector bands.',
    category: 'Safety Study',
    preset: 'aero-helmet',
    defaultScale: 0.84,
    fallbackImage: '/assets/helmet/08_helmet_side.webp',
    specs: [
      { label: 'Shell', value: 'Composite Study' },
      { label: 'Angles', value: 'Front / Side / Rear' },
      { label: 'Accent', value: '#E73B24' },
      { label: 'Status', value: 'Concept Spec' },
    ],
  },
  {
    id: 'turbine-monolith',
    name: 'Radial Brake Duct Stator',
    subtitle: '12-vane cooling shroud and titanium hub geometry built for interactive exploded inspection.',
    category: 'Mechanical Study',
    preset: 'turbine-monolith',
    defaultScale: 1.05,
    fallbackImage: '/assets/car/06_f1_car_nose_detail.webp',
    specs: [
      { label: 'Vane Count', value: '12 Radial' },
      { label: 'Material Look', value: 'Brushed Metal' },
      { label: 'Explode Mode', value: 'Supported' },
      { label: 'Status', value: 'Concept CAD' },
    ],
  },
  {
    id: 'telemetry-core',
    name: 'Dual-Gimbal Telemetry Housing',
    subtitle: 'Octagonal cockpit instrumentation core housing study with twin gimbal rings.',
    category: 'Telemetry Study',
    preset: 'telemetry-core',
    defaultScale: 1.05,
    fallbackImage: '/assets/car/06_f1_car_rear_wing_detail.webp',
    specs: [
      { label: 'Architecture', value: 'Dual Gimbal' },
      { label: 'Housing', value: '8-Facet Core' },
      { label: 'Wireframe', value: 'Inspectable' },
      { label: 'Status', value: 'Concept CAD' },
    ],
  },
];

export const DRIVERS: DriverProfile[] = [
  {
    slug: 'lee-jeong-woo',
    number: '27',
    name: 'Lee Jeong-Woo',
    firstName: 'Lee',
    lastName: 'Jeong-Woo',
    nationality: 'Republic of Korea',
    role: 'Concept Driver Entry: Car #27',
    portrait: '/assets/drivers/driver_lee_jeong_woo_27_full.webp',
    numberBadge: '/assets/drivers/number_27_badge.webp',
    labelGraphic: '/assets/drivers/02_driver_27_label.webp',
    summary:
      'Fictional lead entry #27 representing single-lap precision and front-axle setup correlation inside the Hyundai F1 portfolio concept.',
    biography: [
      'Within the Hyundai Group Formula 1 Team fictional narrative, Car #27 anchors front-axle stability and structured qualifying execution.',
      'Lee Jeong-Woo is profiled as a technical driver pairing simulator correlation work with clean aerodynamic feedback.',
      'All personal biographies, driver numbers, and sample metrics displayed here are fictional portfolio placeholders.',
    ],
    conceptMetrics: [
      { label: 'Car Entry', value: '#27', note: 'Concept Placeholder' },
      { label: 'Setup Focus', value: 'FRONT', note: 'Concept Profile' },
      { label: 'Wearpack Spec', value: 'HN-01', note: 'Front & Rear Assets' },
      { label: 'Status', value: 'CONCEPT', note: 'Fictional Entry' },
    ],
    helmetNotes:
      'Asymmetric Racing Red (#E73B24) speed channels across a satin Hyundai Blue (#081F48) shell with white sponsor blocks.',
  },
  {
    slug: 'kim-hyun-seok',
    number: '28',
    name: 'Kim Hyun-Seok',
    firstName: 'Kim',
    lastName: 'Hyun-Seok',
    nationality: 'Republic of Korea',
    role: 'Concept Driver Entry: Car #28',
    portrait: '/assets/drivers/driver_kim_hyun_seok_28.webp',
    numberBadge: '/assets/drivers/number_28_badge.webp',
    labelGraphic: '/assets/drivers/02_driver_28_label.webp',
    summary:
      'Fictional second entry #28 styled around long-stint balance and wet-track adaptability across the two-car concept grid.',
    biography: [
      'Assigned to Car #28, Kim Hyun-Seok completes the two-car Korean concept entry with a focus on stint consistency and energy deployment balance.',
      'Together with #27, both profiles share one racewear paneling system, condensed italic numerals, and 360-degree helmet layout.',
      'All career details and telemetry references remain fictional placeholders created for portfolio presentation.',
    ],
    conceptMetrics: [
      { label: 'Car Entry', value: '#28', note: 'Concept Placeholder' },
      { label: 'Setup Focus', value: 'STINT', note: 'Concept Profile' },
      { label: 'Wearpack Spec', value: 'HN-02', note: 'Shared Suit Grid' },
      { label: 'Status', value: 'CONCEPT', note: 'Fictional Entry' },
    ],
    helmetNotes:
      'Shared team structural stripe geometry with high-contrast brow strip for onboard camera differentiation.',
  },
];

export const RACEWEAR_ASSETS = [
  {
    id: 'wearpack-front',
    label: 'Wearpack Front Elevation',
    image: '/assets/racewear/07_wearpack_front.webp',
    notes: 'Centered Samsung primary chest lockup, Hyundai and N Line upper marks, and Racing Red lateral rib panels.',
  },
  {
    id: 'wearpack-back',
    label: 'Wearpack Rear Elevation',
    image: '/assets/racewear/07_wearpack_back.webp',
    notes: 'Back-shoulder Hyundai emblem above stacked N Line and Samsung typography, anchored by a KB Financial Group belt detail.',
  },
];

export const HELMET_ASSETS = [
  {
    id: 'helmet-front',
    label: 'Helmet Front View',
    image: '/assets/helmet/08_helmet_front.webp',
    notes: 'Symmetrical crown intake graphics paired with a high-contrast visor brow banner.',
  },
  {
    id: 'helmet-side',
    label: 'Helmet 3/4 Profile',
    image: '/assets/helmet/08_helmet_side.webp',
    notes: 'Sweeping Racing Red vector line framing SK Hynix and Shinsegae chin-bar placements.',
  },
  {
    id: 'helmet-rear',
    label: 'Helmet Rear View',
    image: '/assets/helmet/08_helmet_rear.webp',
    notes: 'Rear aerodynamic spoiler carrying the full stacked team lockup over satin Hyundai Blue.',
  },
];

export const CAR_ANGLES: CarAngle[] = [
  {
    id: 'iso',
    label: '3/4 Isometric',
    title: 'Full Chassis & Livery Flow',
    image: '/assets/car/06_f1_car_isometric_view.webp',
    caption: 'Complete F1-inspired silhouette showing how satin Hyundai Blue meets exposed Core Black carbon.',
    highlights: [
      { zone: 'Sidepod Undercut', detail: 'Samsung wordmark sits cleanly along the sculpted blue bodywork.' },
      { zone: 'Halo & Airbox', detail: 'Racing Red leading-edge stripe traces airflow back to the #27 fin.' },
      { zone: 'Floor Edge', detail: 'Dark carbon lower edge carries KB Financial Group and Shinsegae marks.' },
    ],
  },
  {
    id: 'side',
    label: 'Side Elevation',
    title: 'Profile Proportions & Partner Hierarchy',
    image: '/assets/car/06_f1_car_side_view.webp',
    caption: 'Lateral orthographic view showing wheelbase balance and engine-cover brand hierarchy.',
    highlights: [
      { zone: 'Engine Cover', detail: 'Hyundai emblem stacked above the N Line slash and #27 racing numeral.' },
      { zone: 'Front Wing Endplate', detail: 'S-Oil mark positioned ahead of the front tire for corner-entry legibility.' },
      { zone: 'Lower Bargeboard', detail: 'SK Hynix placed cleanly along the forward floor vane.' },
    ],
  },
  {
    id: 'front',
    label: 'Front Elevation',
    title: 'Frontal Cross-Section & Wing Planes',
    image: '/assets/car/06_f1_car_front_view.webp',
    caption: 'Head-on reference showing multi-element wing camber and the chamfered nosecone spine.',
    highlights: [
      { zone: 'Nose Spine', detail: 'Racing Red edge lines frame the centered #27 nose numeral.' },
      { zone: 'Rear Wing Upper Plane', detail: 'Full-width Hyundai mark readable in head-on broadcast shots.' },
      { zone: 'Wishbones', detail: 'Exposed carbon suspension arms contrast against blue bodywork.' },
    ],
  },
  {
    id: 'nose',
    label: 'Nose & Front Wing',
    title: 'Front Aero Assembly Detail',
    image: '/assets/car/06_f1_car_nose_detail.webp',
    caption: 'Close view of front-wing flap transitions, endplate curvature, and layered sponsor marks.',
    highlights: [
      { zone: 'Upper Flap', detail: 'Samsung white wordmark balanced over the Racing Red lower flap edge.' },
      { zone: 'Nose Tip', detail: 'Hyundai emblem centered above the front crash-structure tip.' },
      { zone: 'Outer Endplate', detail: 'S-Oil placement angled cleanly toward three-quarter pitlane views.' },
    ],
  },
  {
    id: 'rear',
    label: 'Rear Wing',
    title: 'Rear Wing & DRS Plane',
    image: '/assets/car/06_f1_car_rear_wing_detail.webp',
    caption: 'High-downforce rear assembly carrying dual-brand Hyundai and Samsung rear typography.',
    highlights: [
      { zone: 'DRS Upper Flap', detail: 'Hyundai emblem and wordmark across the movable rear plane.' },
      { zone: 'Main Plane', detail: 'Samsung typography curved cleanly across the lower wing spoon.' },
      { zone: 'Endplate Cutout', detail: 'Slim louvers paired with a crisp Racing Red accent stripe.' },
    ],
  },
];

export const CAR_TECH_SPECS = [
  { group: 'Chassis Concept', item: 'Carbon-composite monocoque study (F1-inspired concept)', value: 'CONCEPT-01' },
  { group: 'Power Architecture', item: 'Hybrid V6 turbo layout reference (illustrative only)', value: 'HYBRID STUDY' },
  { group: 'Livery Finish', item: 'Satin Hyundai Blue (#081F48) and Core Black (#000000)', value: '2-TONE' },
  { group: 'Accent Vector', item: 'Racing Red (#E73B24) airflow boundary lines', value: 'AERO TRIM' },
  { group: 'Inspection Modes', item: 'Three.js interactive 3D stage with 2D cutaway fallback', value: 'WEBGL + 2D' },
  { group: 'Homologation Status', item: 'Independent fictional design study, not an FIA competition car', value: 'PORTFOLIO' },
];

export const PARTNERS: PartnerItem[] = [
  {
    id: 'n-line',
    monogram: 'NL',
    name: 'N-Line',
    discipline: 'Performance Concept',
    logo: '/assets/logos/04_n_line_logo.webp',
    placement: ['Engine Cover', 'Wearpack Chest', 'Helmet Side'],
    description: 'Performance sub-brand study linking track-inspired geometry with contemporary Korean industrial styling.',
    integrationNote: 'Fictional concept partner placement only. No official motorsport entry implied.',
  },
  {
    id: 'samsung',
    monogram: 'SM',
    name: 'Samsung Group',
    discipline: 'Principal Concept',
    logo: '/assets/logos/06_samsung_logo.webp',
    placement: ['Sidepod Primary', 'Rear Wing', 'Wearpack Chest'],
    description: 'Primary wordmark across sidepods, rear wing, and racewear forming the typographic anchor of the livery.',
    integrationNote: 'Fictional concept title lockup used solely for portfolio visual hierarchy.',
  },
  {
    id: 's-oil',
    monogram: 'SO',
    name: 'S-Oil Company',
    discipline: 'Energy Concept',
    logo: '/assets/logos/05_s_oil_logo.webp',
    placement: ['Front Wing Endplate', 'Wearpack Sleeve'],
    description: 'High-visibility emblem positioned on front-wing endplates for clear contrast in head-on and 3/4 views.',
    integrationNote: 'Concept partner placement study. No commercial fuel agreement exists.',
  },
  {
    id: 'shinsegae',
    monogram: 'SG',
    name: 'Shinsegae International',
    discipline: 'Apparel Concept',
    logo: '/assets/logos/07_shinsegae_logo.webp',
    placement: ['Lower Floor Edge', 'Rear Wing Endplate', 'Helmet Jaw'],
    description: 'Paddock apparel and lifestyle touchpoint bridging teamwear tailoring with fanwear applications.',
    integrationNote: 'Fictional lifestyle partner placement inside the concept brand ecosystem.',
  },
  {
    id: 'sk-hynix',
    monogram: 'SK',
    name: 'SK Hynix',
    discipline: 'Telemetry Concept',
    logo: '/assets/logos/08_sk_hynix_logo.webp',
    placement: ['Front Wing Flap', 'Bargeboard', 'Helmet Chin'],
    description: 'Memory and telemetry compute identity applied across aero flaps and driver helmet chin guards.',
    integrationNote: 'Concept technology partner placeholder without official endorsement.',
  },
  {
    id: 'kb-financial',
    monogram: 'KB',
    name: 'KB Financial Group',
    discipline: 'Institutional Concept',
    logo: '/assets/logos/09_kb_financial_logo.webp',
    placement: ['Floor Edge', 'Wearpack Belt'],
    description: 'Gold-accented geometric mark contrasted cleanly against exposed Core Black carbon floor edges.',
    integrationNote: 'Fictional partner lockup demonstrated solely for visual placement study.',
  },
];

export const RACE_CALENDAR: RaceRound[] = [
  {
    slug: 'korean-coastal-gp',
    round: 'R01',
    grandPrix: 'Korea Coastal Concept Round',
    circuit: 'Yeongam Reference Layout',
    country: 'Republic of Korea',
    dateWindow: 'Sample Round 01 (Concept)',
    laps: 55,
    circuitLengthKm: '5.615 km',
    status: 'SAMPLE OPENING ROUND',
    svgPath:
      'M 300.5 32.2 L 296.3 29.1 L 290.9 28.1 L 285.5 27.4 L 280.2 28.5 L 275.5 31.1 L 271.1 34.4 L 266.8 37.6 L 262.4 40.9 L 258.0 44.1 L 253.7 47.4 L 249.3 50.6 L 244.9 53.9 L 240.6 57.2 L 236.2 60.4 L 231.9 63.7 L 227.5 66.9 L 223.1 70.2 L 218.8 73.4 L 214.4 76.7 L 210.0 80.0 L 205.7 83.2 L 201.3 86.5 L 197.0 89.7 L 192.6 93.0 L 188.2 96.2 L 183.9 99.5 L 179.5 102.8 L 175.1 106.0 L 170.8 109.3 L 166.4 112.5 L 162.1 115.8 L 157.7 119.0 L 153.3 122.3 L 149.0 125.6 L 144.6 128.8 L 140.2 132.1 L 136.0 134.0 L 136.6 128.6 L 137.2 123.2 L 137.8 117.8 L 138.4 112.3 L 139.0 106.9 L 139.6 101.5 L 140.2 96.1 L 140.8 90.7 L 141.4 85.3 L 142.0 79.9 L 142.6 74.5 L 143.2 69.1 L 143.8 63.6 L 144.4 58.2 L 145.0 52.8 L 145.6 47.4 L 146.2 42.0 L 146.8 36.6 L 147.4 31.2 L 146.2 26.1 L 141.4 24.0 L 136.5 26.2 L 134.2 31.0 L 132.4 36.2 L 130.5 41.3 L 125.8 40.3 L 121.0 37.7 L 115.8 37.7 L 112.9 42.0 L 112.1 47.4 L 111.4 52.8 L 110.7 58.2 L 110.0 63.6 L 109.5 69.0 L 109.1 74.5 L 109.3 79.9 L 110.4 85.2 L 112.0 90.5 L 113.8 95.6 L 114.3 101.0 L 112.4 106.0 L 108.8 110.0 L 105.1 114.0 L 102.0 118.5 L 100.2 123.6 L 99.5 129.0 L 100.1 134.4 L 101.9 139.5 L 104.2 144.4 L 106.6 149.4 L 108.9 154.3 L 111.2 159.2 L 114.4 163.6 L 119.0 166.3 L 124.4 167.1 L 129.9 167.1 L 135.3 166.9 L 140.7 166.3 L 142.1 170.1 L 141.4 175.5 L 140.7 180.9 L 140.1 186.3 L 139.5 191.7 L 138.9 197.1 L 138.9 202.6 L 140.4 207.8 L 143.8 212.0 L 148.4 214.8 L 153.7 216.0 L 159.1 215.4 L 164.0 213.1 L 167.8 209.2 L 170.2 204.4 L 173.1 199.9 L 178.3 198.7 L 183.4 200.3 L 188.6 202.0 L 193.8 203.5 L 199.1 204.9 L 204.5 204.3 L 209.1 201.5 L 212.5 197.3 L 215.8 193.0 L 219.2 188.7 L 222.5 184.4 L 225.8 180.1 L 230.8 178.7 L 235.8 180.9 L 240.9 182.7 L 246.2 183.5 L 250.9 181.0 L 252.9 176.0 L 253.2 170.6 L 253.5 165.2 L 251.8 160.1 L 247.5 156.8 L 243.3 153.4 L 239.7 149.3 L 237.4 144.4 L 237.4 139.1 L 239.7 134.2 L 243.3 130.1 L 247.3 126.3 L 250.1 121.7 L 252.9 117.0 L 255.7 112.3 L 258.4 107.7 L 261.2 103.0 L 264.0 98.3 L 266.8 93.6 L 269.5 88.9 L 272.3 84.2 L 275.1 79.5 L 277.8 74.9 L 280.6 70.2 L 283.4 65.5 L 286.2 60.8 L 288.9 56.1 L 291.7 51.4 L 294.5 46.7 L 297.2 42.1 L 300.0 37.4 Z',
    summary: 'Illustrative concept season opener balancing long coastal straights with technical sector-three corners.',
    schedule: [
      { session: 'Practice 1 & 2 (Sample)', day: 'Friday', timeLocal: '13:30 / 17:00 KST' },
      { session: 'Practice 3 & Qualifying (Sample)', day: 'Saturday', timeLocal: '12:30 / 16:00 KST' },
      { session: 'Concept Grand Prix (Sample)', day: 'Sunday', timeLocal: '15:00 KST' },
    ],
  },
  {
    slug: 'suzuka-heritage-round',
    round: 'R02',
    grandPrix: 'Suzuka Reference Benchmark',
    circuit: 'Suzuka Figure-Eight Reference',
    country: 'Japan',
    dateWindow: 'Sample Round 02 (Concept)',
    laps: 53,
    circuitLengthKm: '5.807 km',
    status: 'AERO BENCHMARK',
    svgPath:
      'M 317.5 126.0 L 321.5 130.8 L 325.4 135.5 L 329.3 140.2 L 333.3 144.9 L 337.2 149.7 L 341.1 154.4 L 345.0 159.2 L 348.9 164.0 L 352.8 168.7 L 356.7 173.5 L 360.5 178.3 L 364.2 183.2 L 366.0 189.1 L 365.4 195.1 L 363.5 201.0 L 360.5 206.2 L 355.0 208.6 L 349.1 207.3 L 345.0 202.8 L 341.6 197.6 L 338.3 192.5 L 334.9 187.3 L 331.6 182.2 L 327.6 177.6 L 321.7 176.0 L 315.6 175.9 L 309.7 174.3 L 305.6 169.9 L 303.8 164.0 L 302.2 158.1 L 300.1 152.3 L 295.7 148.1 L 290.0 146.0 L 283.9 145.7 L 277.8 145.2 L 272.3 142.4 L 268.7 137.6 L 267.3 131.7 L 268.5 125.7 L 270.6 119.9 L 272.5 114.1 L 272.0 108.0 L 268.9 102.9 L 263.7 99.6 L 258.2 96.8 L 252.5 94.7 L 246.4 93.6 L 240.3 93.6 L 234.3 94.9 L 228.7 97.4 L 223.5 100.6 L 218.9 104.7 L 214.8 109.3 L 210.9 114.0 L 207.0 118.8 L 203.0 123.5 L 198.8 127.7 L 192.7 128.4 L 186.6 128.9 L 180.4 129.5 L 174.3 130.0 L 170.8 125.7 L 169.4 119.8 L 167.9 113.8 L 166.7 107.8 L 165.6 101.7 L 164.6 95.6 L 163.5 89.6 L 162.5 83.5 L 161.6 77.4 L 162.5 71.4 L 164.9 65.7 L 167.3 60.1 L 167.6 54.4 L 162.2 54.4 L 158.9 59.6 L 155.9 64.9 L 152.6 70.1 L 149.2 75.3 L 145.2 79.9 L 140.4 83.8 L 134.8 86.3 L 128.8 87.4 L 122.7 87.9 L 116.5 87.8 L 110.5 86.6 L 104.6 85.0 L 98.8 82.9 L 93.1 80.5 L 87.8 77.4 L 83.0 73.6 L 78.7 69.2 L 75.0 64.4 L 72.0 59.0 L 69.8 53.3 L 67.6 47.5 L 65.3 41.8 L 62.6 36.3 L 58.0 32.4 L 52.0 31.4 L 45.9 32.0 L 40.1 33.8 L 35.5 37.6 L 34.0 43.4 L 35.6 49.3 L 39.6 53.9 L 44.2 58.0 L 48.9 62.0 L 53.7 65.9 L 58.6 69.5 L 63.7 73.0 L 68.9 76.2 L 74.3 79.1 L 79.9 81.8 L 85.4 84.6 L 91.1 86.8 L 96.9 88.8 L 102.7 90.9 L 108.5 93.0 L 114.2 95.3 L 120.0 97.4 L 125.8 99.4 L 131.6 101.5 L 137.4 103.3 L 143.3 105.2 L 149.1 107.1 L 155.0 109.1 L 160.7 111.2 L 166.5 113.4 L 172.2 115.5 L 178.3 116.2 L 184.3 114.8 L 190.0 112.6 L 195.5 109.8 L 200.7 106.5 L 205.5 102.6 L 210.0 98.4 L 214.5 94.2 L 219.0 90.0 L 223.5 85.8 L 228.1 81.8 L 233.2 78.4 L 238.3 80.2 L 243.7 82.3 L 248.4 78.5 L 253.7 75.3 L 259.7 74.5 L 265.8 75.2 L 271.7 77.1 L 277.1 79.9 L 281.9 83.7 L 286.3 88.0 L 290.3 92.7 L 294.2 97.5 L 298.1 102.2 L 302.0 107.0 L 305.9 111.7 L 309.8 116.5 L 313.7 121.3 Z',
    summary: 'High-lateral load reference studying front-axle balance through Sector 1 sweeping curves.',
    schedule: [
      { session: 'Practice 1 & 2 (Sample)', day: 'Friday', timeLocal: '11:30 / 15:00 JST' },
      { session: 'Practice 3 & Qualifying (Sample)', day: 'Saturday', timeLocal: '11:30 / 15:00 JST' },
      { session: 'Concept Grand Prix (Sample)', day: 'Sunday', timeLocal: '14:00 JST' },
    ],
  },
  {
    slug: 'silverstone-aero-test',
    round: 'R03',
    grandPrix: 'British Aero Reference',
    circuit: 'Silverstone Reference Layout',
    country: 'United Kingdom',
    dateWindow: 'Sample Round 03 (Concept)',
    laps: 52,
    circuitLengthKm: '5.891 km',
    status: 'HIGH-DOWNFORCE STUDY',
    svgPath:
      'M 210.8 25.8 L 214.9 25.4 L 219.0 25.1 L 223.1 24.7 L 227.2 24.4 L 231.3 24.0 L 235.4 24.2 L 239.2 25.7 L 242.1 28.6 L 243.9 32.3 L 245.1 36.3 L 246.1 40.2 L 247.1 44.2 L 248.2 48.2 L 248.7 52.3 L 249.2 56.4 L 249.6 60.5 L 249.8 64.6 L 250.0 68.7 L 250.1 72.8 L 250.2 76.9 L 250.5 81.0 L 251.9 84.9 L 253.8 88.5 L 255.5 92.3 L 255.0 96.3 L 253.6 100.2 L 252.1 104.0 L 251.3 108.0 L 251.7 112.1 L 253.8 115.6 L 256.2 119.0 L 257.4 122.8 L 256.7 126.8 L 253.9 129.9 L 250.5 132.1 L 247.0 134.2 L 243.7 136.7 L 241.5 140.2 L 239.5 143.8 L 237.6 147.4 L 235.7 151.0 L 233.7 154.6 L 231.7 158.3 L 229.8 161.9 L 227.8 165.5 L 225.8 169.1 L 223.9 172.7 L 221.9 176.3 L 219.9 180.0 L 218.0 183.6 L 216.0 187.2 L 214.0 190.8 L 212.1 194.4 L 210.0 198.0 L 207.8 201.4 L 205.6 204.9 L 203.3 208.4 L 201.0 211.7 L 198.0 214.6 L 194.2 216.0 L 190.1 215.6 L 186.5 213.8 L 183.9 210.6 L 182.2 206.9 L 180.3 203.3 L 178.1 199.8 L 175.6 196.5 L 172.9 193.4 L 170.1 190.4 L 167.3 187.4 L 164.7 184.2 L 162.0 181.1 L 159.1 178.4 L 155.6 180.2 L 152.2 182.3 L 148.8 180.3 L 146.2 177.2 L 144.2 173.6 L 142.9 169.7 L 142.6 165.6 L 144.8 162.1 L 147.2 158.8 L 149.7 155.6 L 152.2 152.3 L 154.7 149.0 L 157.3 145.8 L 159.8 142.5 L 162.3 139.2 L 164.8 136.0 L 167.3 132.7 L 169.8 129.4 L 172.3 126.2 L 174.8 122.9 L 177.7 120.0 L 181.5 118.7 L 185.6 118.8 L 189.7 119.4 L 193.7 120.0 L 197.8 120.4 L 201.9 120.0 L 205.8 118.7 L 209.1 116.3 L 212.4 113.7 L 215.6 111.2 L 218.8 108.6 L 222.0 106.1 L 225.5 103.9 L 228.9 105.6 L 230.1 109.5 L 231.2 113.5 L 233.0 117.1 L 236.7 116.8 L 238.5 113.1 L 239.9 109.3 L 240.9 105.3 L 241.3 101.2 L 240.6 97.2 L 237.7 94.2 L 234.7 91.5 L 231.6 88.7 L 228.6 85.9 L 225.6 83.1 L 222.5 80.4 L 219.5 77.6 L 216.4 74.8 L 213.4 72.0 L 210.4 69.3 L 207.3 66.5 L 204.3 63.7 L 201.2 60.9 L 198.2 58.2 L 195.2 55.4 L 192.1 52.6 L 189.1 49.8 L 185.8 47.3 L 182.0 46.1 L 178.0 47.0 L 175.3 49.9 L 174.7 53.9 L 174.2 58.0 L 172.6 61.7 L 168.9 63.3 L 165.1 62.2 L 162.6 59.0 L 162.9 55.0 L 164.6 51.3 L 166.5 47.6 L 168.3 43.9 L 170.2 40.2 L 172.6 37.0 L 175.6 34.1 L 178.8 31.5 L 182.4 29.5 L 186.3 28.2 L 190.3 27.7 L 194.4 27.3 L 198.5 26.9 L 202.6 26.5 L 206.7 26.2 Z',
    summary: 'High-speed corner study centered on vertical downforce and rear-wing stability.',
    schedule: [
      { session: 'Practice 1 & 2 (Sample)', day: 'Friday', timeLocal: '12:30 / 16:00 BST' },
      { session: 'Practice 3 & Qualifying (Sample)', day: 'Saturday', timeLocal: '11:30 / 15:00 BST' },
      { session: 'Concept Grand Prix (Sample)', day: 'Sunday', timeLocal: '15:00 BST' },
    ],
  },
  {
    slug: 'monza-low-drag-run',
    round: 'R04',
    grandPrix: 'Monza Low-Drag Reference',
    circuit: 'Monza Reference Layout',
    country: 'Italy',
    dateWindow: 'Sample Round 04 (Concept)',
    laps: 53,
    circuitLengthKm: '5.793 km',
    status: 'LOW-DRAG SPEC',
    svgPath:
      'M 148.1 146.0 L 148.3 142.8 L 148.6 139.6 L 148.9 136.4 L 149.1 133.2 L 149.4 130.0 L 149.7 126.8 L 150.0 123.6 L 150.2 120.4 L 150.5 117.2 L 150.8 114.1 L 151.0 110.9 L 151.3 107.7 L 151.6 104.5 L 151.9 101.3 L 152.2 98.1 L 152.5 94.9 L 152.8 91.7 L 155.6 91.1 L 156.5 88.4 L 155.6 85.3 L 154.8 82.2 L 154.2 79.1 L 154.0 75.9 L 154.2 72.7 L 154.5 69.5 L 154.7 66.3 L 154.9 63.2 L 155.5 60.0 L 156.4 56.9 L 157.7 54.0 L 159.3 51.3 L 161.3 48.8 L 163.6 46.5 L 166.1 44.5 L 168.8 42.8 L 171.6 41.3 L 174.6 40.1 L 177.6 39.2 L 180.8 38.6 L 184.0 38.2 L 187.1 37.9 L 190.3 37.6 L 193.5 37.4 L 196.7 37.1 L 199.9 36.8 L 203.1 36.6 L 206.3 36.4 L 209.5 36.3 L 212.7 36.1 L 215.9 35.9 L 218.7 34.8 L 220.0 32.0 L 223.1 31.4 L 226.2 30.6 L 229.3 29.6 L 232.3 28.6 L 235.3 27.6 L 238.4 26.5 L 241.4 25.5 L 244.4 24.5 L 247.6 24.0 L 250.6 25.1 L 252.8 27.3 L 253.7 30.3 L 254.0 33.5 L 254.3 36.7 L 254.6 39.9 L 254.9 43.1 L 255.2 46.2 L 255.6 49.4 L 255.4 52.6 L 252.9 54.6 L 250.1 56.1 L 247.3 57.6 L 244.5 59.1 L 241.7 60.7 L 238.9 62.2 L 236.1 63.8 L 233.3 65.4 L 230.5 66.9 L 227.7 68.5 L 225.0 70.3 L 222.5 72.2 L 220.0 74.2 L 217.6 76.3 L 215.2 78.4 L 212.7 80.5 L 210.3 82.6 L 207.9 84.7 L 205.6 86.9 L 203.2 89.0 L 200.8 91.1 L 198.4 93.2 L 196.0 95.4 L 193.6 97.5 L 191.2 99.6 L 188.8 101.7 L 186.4 103.8 L 184.0 105.9 L 181.6 108.1 L 180.1 110.7 L 180.4 113.9 L 180.2 117.1 L 178.9 120.0 L 176.8 122.3 L 174.5 124.6 L 173.9 127.7 L 173.5 130.9 L 173.1 134.1 L 172.7 137.2 L 172.3 140.4 L 172.0 143.6 L 171.7 146.8 L 171.3 150.0 L 171.0 153.2 L 170.7 156.3 L 170.3 159.5 L 170.0 162.7 L 169.7 165.9 L 169.4 169.1 L 169.0 172.3 L 168.7 175.4 L 168.4 178.6 L 168.0 181.8 L 167.7 185.0 L 167.4 188.2 L 167.1 191.4 L 166.7 194.6 L 166.4 197.7 L 166.1 200.9 L 165.7 204.1 L 165.4 207.3 L 165.0 210.5 L 163.6 213.3 L 161.1 215.3 L 158.0 216.0 L 154.9 215.4 L 152.1 213.9 L 149.7 211.9 L 147.8 209.3 L 146.4 206.4 L 145.4 203.3 L 144.9 200.2 L 144.7 197.0 L 144.6 193.8 L 144.6 190.6 L 144.5 187.4 L 144.4 184.2 L 144.5 181.0 L 144.7 177.8 L 144.9 174.6 L 145.2 171.4 L 145.6 168.2 L 145.9 165.0 L 146.2 161.9 L 146.6 158.7 L 146.9 155.5 L 147.3 152.3 L 147.7 149.1 Z',
    summary: 'Minimal-wing drag reduction trim highlighting straight-line DRS geometry.',
    schedule: [
      { session: 'Practice 1 & 2 (Sample)', day: 'Friday', timeLocal: '13:30 / 17:00 CEST' },
      { session: 'Practice 3 & Qualifying (Sample)', day: 'Saturday', timeLocal: '12:30 / 16:00 CEST' },
      { session: 'Concept Grand Prix (Sample)', day: 'Sunday', timeLocal: '15:00 CEST' },
    ],
  },
];

export const SAMPLE_STANDINGS = [
  { pos: '01', car: '#27', driver: 'Lee Jeong-Woo', status: 'Concept Placeholder', pts: '[SAMPLE]' },
  { pos: '02', car: '#28', driver: 'Kim Hyun-Seok', status: 'Concept Placeholder', pts: '[SAMPLE]' },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'sculpting-hyundai-blue-for-broadcast-speed',
    category: 'Livery',
    date: 'Concept Dispatch 01',
    readTime: '4 min read',
    title: 'Sculpting Hyundai Blue and Exposed Carbon for Broadcast Legibility',
    deck: 'How two-tone #081F48 bodywork and sharp Racing Red airflow vectors define the team silhouette.',
    image: '/assets/car/06_f1_car_side_view.webp',
    pullQuote:
      'Every graphic break follows an aerodynamic boundary, from the front-wing endplate through the sidepod undercut to the rear DRS spoon.',
    body: [
      'A motorsport livery loses clarity when it relies on decorative noise. In this concept study, Hyundai Blue (#081F48) establishes calm authority across the upper monocoque and engine cover while Core Black (#000000) defines the lower floor and aerodynamic tunnels.',
      'Racing Red (#E73B24) appears strictly along functional boundaries: the front-wing flaps, halo brow, and the diagonal slash framing the #27 and #28 numerals.',
      'Across side, front, isometric, nose, and rear-wing views, the six concept partner marks sit inside structured typographic zones so bodywork geometry and sponsor identity remain distinct.',
    ],
  },
  {
    slug: 'two-car-driver-identity-27-and-28',
    category: 'Drivers',
    date: 'Concept Dispatch 02',
    readTime: '3 min read',
    title: 'Inside the #27 and #28 Concept Driver Pairing',
    deck: 'Aligning Lee Jeong-Woo and Kim Hyun-Seok across portrait framing, racing numerals, and helmet contrast.',
    image: '/assets/drivers/02_driver_pair_lockup.webp',
    pullQuote:
      'Consistency between the racewear chest lockup, helmet brow, and engine fin keeps both entries immediately recognizable.',
    body: [
      'The driver identity system was designed alongside the car livery rather than treated as an afterthought. Lee Jeong-Woo (#27) and Kim Hyun-Seok (#28) wear matching navy suits anchored by lateral Racing Red rib panels.',
      'Condensed italic numerals give #27 and #28 clear weight on the nosecone, engine fin, and timing graphics.',
      'All driver identities, profiles, and statistics remain fictional concept entries created strictly for portfolio demonstration.',
    ],
  },
  {
    slug: 'front-wing-and-rear-drs-partner-architecture',
    category: 'Engineering',
    date: 'Concept Dispatch 03',
    readTime: '5 min read',
    title: 'Front Wing Endplates to Rear DRS: Partner Placement Study',
    deck: 'Balancing six industrial concept partner marks across curved carbon surfaces without visual clutter.',
    image: '/assets/car/06_f1_car_nose_detail.webp',
    pullQuote:
      'Curved aero planes distort thin strokes; bold geometric lockups preserve legibility across head-on and onboard angles.',
    body: [
      'Placing six distinct corporate marks on a Formula 1-inspired chassis requires clear hierarchy. Samsung anchors the sidepods and rear wing while Hyundai and N Line define the engine cover and nose spine.',
      'Endplate and flap zones carry S-Oil and SK Hynix marks, while Shinsegae International and KB Financial Group sit cleanly along the dark carbon floor edge.',
      'In The Garage explorer, visitors can inspect every surface across five orthographic and isometric angles alongside interactive 3D geometry.',
    ],
  },
  {
    slug: 'from-wearpack-to-paddock-collection',
    category: 'Team',
    date: 'Concept Dispatch 04',
    readTime: '3 min read',
    title: 'Extending Trackside Discipline into the Paddock Collection',
    deck: 'Translating racewear paneling and #081F48 color blocking into seven concept apparel and accessory items.',
    image: '/assets/racewear/07_wearpack_front.webp',
    pullQuote:
      'The paddock polo and jacket carry the exact vertical red-and-white seam geometry established on the concept wearpack.',
    body: [
      'Rather than stamping a flat mark onto generic blanks, the Collection study translates the structural seams of the racing suit directly into paddock outerwear.',
      'The polo shirt, jacket, and hoodie share the same vertical side-panel color blocking, while the cap, flask, mug, and pass lanyard carry stacked team lockups.',
      'All items in the Collection route are presented purely as non-commercial brand application studies with no active store or checkout.',
    ],
  },
];

export const MERCH_ITEMS: MerchItem[] = [
  {
    slug: 'team-cap',
    category: 'Headwear',
    name: 'Team Structured Cap',
    sku: 'HF1-CONCEPT-CAP-01',
    image: '/assets/merch/10_team_cap.webp',
    edition: 'Concept Paddock Edition',
    materials: 'Technical twill, Racing Red sandwich peak',
    description: 'Deep Hyundai Blue six-panel cap featuring stacked team lockup and red brim piping.',
    details: ['Stacked front team lockup', 'Red and white contrast peak edge', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-polo-shirt',
    category: 'Apparel',
    name: 'Concept Team Polo',
    sku: 'HF1-CONCEPT-POLO-02',
    image: '/assets/merch/10_polo_shirt.webp',
    edition: 'Pitwall Knit Study',
    materials: 'Breathable pique knit, lateral red and white panels',
    description: 'Tailored pitwall polo echoing the vertical side-seam geometry of the #27/#28 driver wearpack.',
    details: ['Symmetric chest and sleeve partner lockups', 'Concealed placket collar', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-jacket',
    category: 'Apparel',
    name: 'All-Weather Garage Jacket',
    sku: 'HF1-CONCEPT-JKT-03',
    image: '/assets/merch/10_team_jacket.webp',
    edition: 'Paddock Shell Study',
    materials: 'Matte windproof shell, red zip pullers',
    description: 'Structured pitlane outer shell with matte pocket trim and clean chest partner stack.',
    details: ['High storm collar', 'Contrast pocket piping', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-hoodie',
    category: 'Apparel',
    name: 'Heavyweight Track Hoodie',
    sku: 'HF1-CONCEPT-HDY-04',
    image: '/assets/merch/10_team_hoodie.webp',
    edition: 'Fan & Crew Concept',
    materials: 'Brushed cotton blend, technical cord tips',
    description: 'Relaxed paddock layer pairing Hyundai Blue fleece with Racing Red zipper accents.',
    details: ['Full-zip architectural cut', 'High-density chest and sleeve marks', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-water-bottle',
    category: 'Accessories',
    name: 'Insulated Paddock Flask',
    sku: 'HF1-CONCEPT-BTL-05',
    image: '/assets/merch/10_water_bottle.webp',
    edition: 'Garage Hydration Concept',
    materials: 'Brushed steel cap, satin navy powder coat',
    description: 'Stainless hydration flask finished in satin Hyundai Blue with silver-white stacked emblem.',
    details: ['Machined steel screw lid', 'Vertical team lockup print', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-mug',
    category: 'Accessories',
    name: 'Hospitality Ceramic Mug',
    sku: 'HF1-CONCEPT-MUG-06',
    image: '/assets/merch/10_team_mug.webp',
    edition: 'Motorhome Concept',
    materials: 'Glazed ceramic, two-tone navy interior',
    description: 'Light Ice White hospitality mug contrasted with a Hyundai Blue inner glaze and front lockup.',
    details: ['Two-tone interior glaze', 'Centered brand stack', 'Concept showcase item (not for sale)'],
  },
  {
    slug: 'team-lanyard',
    category: 'Accessories',
    name: 'Paddock Pass Lanyard & Badge',
    sku: 'HF1-CONCEPT-LNY-07',
    image: '/assets/merch/10_team_lanyard.webp',
    edition: 'Credential System Concept',
    materials: 'Woven navy webbing, matte credential holder',
    description: 'Trackside pass lanyard featuring woven Hyundai, N Line, and Samsung marks.',
    details: ['Metal swivel clasp', 'Concept credential card sleeve', 'Concept showcase item (not for sale)'],
  },
];

export interface ConceptMilestone {
  year: string;
  yearPrefix: string;
  yearSuffix: string;
  kicker: string;
  title: string;
  description: string;
  chapterLabel: string;
  image: string;
  imageAlt: string;
}

export const CONCEPT_MILESTONES: ConceptMilestone[] = [
  {
    year: '2024',
    yearPrefix: '20',
    yearSuffix: '24',
    kicker: 'IDENTITY FOUNDATION · CONCEPT PHASE',
    title: 'Six-Token Livery Blueprint',
    description:
      'Established the visual grammar pairing satin Hyundai Blue (#081F48) with exposed Core Black carbon and razor-sharp Racing Red (#E73B24) aerodynamic boundaries.',
    chapterLabel: 'Brand Architecture',
    image: '/assets/car/06_f1_car_side_view.webp',
    imageAlt: 'Hyundai F1 concept car side elevation livery blueprint',
  },
  {
    year: '2025',
    yearPrefix: '20',
    yearSuffix: '25',
    kicker: 'DRIVER & GEAR INTEGRATION · CONCEPT PHASE',
    title: 'Two-Car Entry #27 & #28',
    description:
      'Unified Lee Jeong-Woo (#27) and Kim Hyun-Seok (#28) across matching flame-resistant wearpack geometry, front/rear sponsor zoning, and three-angle HN-01 helmet graphics.',
    chapterLabel: 'Racewear & Crew',
    image: '/assets/drivers/02_driver_pair_lockup.webp',
    imageAlt: 'Lee Jeong-Woo #27 and Kim Hyun-Seok #28 paired team lockup',
  },
  {
    year: '2026',
    yearPrefix: '20',
    yearSuffix: '26',
    kicker: 'HGF1-27 DIGITAL LAUNCH · CONCEPT PHASE',
    title: 'Five-Angle Chassis & Garage Lab',
    description:
      'Expanded the static design study into an interactive eight-route motorsport experience combining 1080p launch video motion, SVG track calendars, and interactive inspection.',
    chapterLabel: 'Formula 1 Concept',
    image: '/assets/car/06_f1_car_isometric_view.webp',
    imageAlt: 'HGF1-27 three-quarter isometric chassis study',
  },
  {
    year: '2027',
    yearPrefix: '20',
    yearSuffix: '27',
    kicker: 'PADDOCK ECOSYSTEM · CONCEPT PHASE',
    title: 'Apparel & Industrial Partner Grid',
    description:
      'Translated structural livery seams into seven non-commercial paddock accessories alongside six Korean industrial partner placements across wings and bodywork.',
    chapterLabel: 'Paddock Collection',
    image: '/assets/racewear/07_wearpack_front.webp',
    imageAlt: 'Hyundai F1 concept driver wearpack front view',
  },
];

export type ChassisComponentId =
  | 'front-wing'
  | 'wheel-assembly'
  | 'suspension'
  | 'halo-cockpit'
  | 'sidepod'
  | 'floor-venturi'
  | 'engine-cover'
  | 'rear-wing';

export interface ChassisComponentSpec {
  id: ChassisComponentId;
  code: string;
  name: string;
  zone: string;
  material: string;
  partners: string;
  summary: string;
  explodeAxis: string;
}

export const CHASSIS_COMPONENTS: ChassisComponentSpec[] = [
  {
    id: 'front-wing',
    code: '01',
    name: 'Front Wing & Drop Nosecone',
    zone: 'Front Aero Cascade',
    material: 'T1000G CFRP + Red 2nd Flap Coat',
    partners: 'Hyundai · Pirelli · Samsung · SK Hynix · S-Oil',
    summary:
      'Four-element gullwing front wing with titanium slot-gap stays, sculpted S-Oil endplates, and full drop-nose sponsor stack leading into the top pitot tube.',
    explodeAxis: 'Slides Forward (-Z) + Flap Lift',
  },
  {
    id: 'wheel-assembly',
    code: '02',
    name: '18" Pirelli P Zero & Aero Wheel Cover',
    zone: 'Unsprung Corner Unit',
    material: 'Medium Compound Rubber & Carbon Aero Disc',
    partners: 'Pirelli P Zero Yellow Medium',
    summary:
      '18-inch racing slicks carrying curved yellow PIRELLI P ZERO sidewall markings, matte carbon wheel covers with yellow center-lock collars, and inner vented carbon-ceramic brakes.',
    explodeAxis: 'Translates Outward (±X Axle)',
  },
  {
    id: 'suspension',
    code: '03',
    name: 'Double-Wishbone & Pushrod Suspension',
    zone: 'Front / Rear Kinematics',
    material: 'Shrouded CFRP Arms & Titanium Pushrods',
    partners: 'HGF1-27 Structural Geometry',
    summary:
      'Aerofoil twin-wishbone links paired with diagonal titanium pushrod struts connecting the corner uprights directly into the monocoque and gearbox casing.',
    explodeAxis: 'Extracts Laterally Between Hub & Tub',
  },
  {
    id: 'halo-cockpit',
    code: '04',
    name: 'Titanium Halo, Helmet #27 & OLED Wheel',
    zone: 'Survival Cell Cockpit',
    material: 'Grade-5 Titanium Loop, CFRP Grips & Cobalt Shell',
    partners: 'Shinsegae · Driver #27 Lee Jeong-Woo',
    summary:
      'Hyundai Blue safety Halo topped by a Racing Red crown crest shielding the cobalt #27 helmet, dual-stalk aero mirrors, and butterfly steering wheel with rotary dials and shift LEDs.',
    explodeAxis: 'Elevates Above Monocoque (+Y)',
  },
  {
    id: 'sidepod',
    code: '05',
    name: 'Downwash Sidepod & Radiator Intake',
    zone: 'Mid-Chassis Thermal Flank',
    material: 'Gloss Hyundai Blue Composite & Titanium Vanes',
    partners: 'Samsung Main Flank Wordmark',
    summary:
      'Sculpted piranha-mouth radiator duct with triple internal inlet vanes feeding clean airflow along the deep lower undercut beneath the sweeping Racing Red livery stripe.',
    explodeAxis: 'Separates Outward From Tub (±X)',
  },
  {
    id: 'floor-venturi',
    code: '06',
    name: 'Venturi Floor, Bargeboard & Diffuser',
    zone: 'Ground-Effect Underfloor',
    material: '3K Twill Carbon Fiber & Titanium Stays',
    partners: 'KB Financial Group · Shinsegae · SK Hynix',
    summary:
      'Vertical front bargeboard fences carrying KB Financial Group feed underfloor Venturi tunnels, flanked by scrolled edge wings and ending in a six-tunnel rear diffuser.',
    explodeAxis: 'Drops Vertically Beneath Chassis (-Y)',
  },
  {
    id: 'engine-cover',
    code: '07',
    name: 'Monocoque, Airbox & #27 Engine Cover',
    zone: 'Central Power Unit Cowl',
    material: 'Satin Painted Carbon & Louvered Vents',
    partners: 'Hyundai · N Line · Numeral #27',
    summary:
      'Arched roll-hoop airbox topped by the FIA broadcast T-Cam pod, shoulder cooling louver gills, dorsal shark fin with diagonal red slash, and #27 rear race numeral.',
    explodeAxis: 'Tub Anchored; Airbox & Fin Lift (+Y)',
  },
  {
    id: 'rear-wing',
    code: '08',
    name: 'Curved Swan-Neck Rear Wing & Exhaust',
    zone: 'Rear Aero & Tailpipe Exit',
    material: 'Swan-Neck Carbon Pylon & Titanium Exhaust',
    partners: 'Hyundai · Samsung · Shinsegae International',
    summary:
      'Smooth-transition rear wing featuring a center V-notch DRS flap (HYUNDAI) over a SAMSUNG mainplane, central swan-neck pylon, twin wastegates, and FIA rain LED.',
    explodeAxis: 'Translates Rearward (+Z) + DRS Lift',
  },
];
