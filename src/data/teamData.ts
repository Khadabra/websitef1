export interface NavRouteItem {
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
  code: string;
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
  cameraHint: { pos: [number, number, number]; target: [number, number, number] };
  highlights: { zone: string; detail: string }[];
}

export interface PartnerItem {
  id: string;
  monogram: string;
  name: string;
  category: string;
  logo: string;
  placement: string[];
  summary: string;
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
  shortName: 'HYUNDAI F1',
  conceptBadge: 'INDEPENDENT FICTIONAL CONCEPT',
  location: 'Yongin R&D Concept Lab · Seoul, KR',
  disclaimer:
    'Independent fictional portfolio concept. Not an official Hyundai Motor Group, Formula 1, FIA, Samsung, or partner entry, endorsement, or commercial storefront.',
  logos: {
    teamColor: '/assets/logos/01_team_logo_color.webp',
    teamDark: '/assets/logos/02_team_logo_dark.webp',
    hyundaiEmblem: '/assets/logos/03_hyundai_emblem.webp',
    nLine: '/assets/logos/04_n_line_logo.webp',
  },
  colors: [
    { name: 'Hyundai Blue', hex: '#081F48', cssVar: '--hyundai-blue', role: 'Primary Ground & Brand Anchor' },
    { name: 'Core Black', hex: '#000000', cssVar: '--core-black', role: 'Carbon Chassis & High-Contrast Base' },
    { name: 'Racing Red', hex: '#E73B24', cssVar: '--racing-red', role: 'Telemetry Accent & Aero Trim' },
    { name: 'Light Ice White', hex: '#F2F4F8', cssVar: '--light-ice-white', role: 'Editorial Paper & Daylight Contrast' },
    { name: 'Metallic Silver/Gray', hex: '#A8B2C1', cssVar: '--metallic-gray', role: 'Secondary Metadata & Hairlines' },
    { name: 'Dark Slate Gray', hex: '#4A5568', cssVar: '--slate-gray', role: 'Supporting UI & Technical Borders' },
  ],
};

export const NAV_ROUTES: NavRouteItem[] = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    path: '/',
    subtitle: 'Cinematic team gateway & season overview',
    previewImage: '/assets/car/06_f1_car_isometric_view.webp',
  },
  {
    id: 'team',
    index: '02',
    label: 'The Team',
    path: '/team',
    subtitle: 'Drivers #27 & #28, leadership, wearpack & helmets',
    previewImage: '/assets/drivers/02_driver_pair_lockup.webp',
  },
  {
    id: 'garage',
    index: '03',
    label: 'The Garage',
    path: '/garage',
    subtitle: 'Interactive 3D chassis explorer & livery breakdown',
    previewImage: '/assets/car/06_f1_car_side_view.webp',
  },
  {
    id: 'racing',
    index: '04',
    label: 'Racing',
    path: '/racing',
    subtitle: 'Concept calendar, circuits & weekend structure',
    previewImage: '/assets/car/06_f1_car_front_view.webp',
  },
  {
    id: 'newsroom',
    index: '05',
    label: 'Newsroom',
    path: '/newsroom',
    subtitle: 'Engineering dispatches, livery notes & stories',
    previewImage: '/assets/car/06_f1_car_nose_detail.webp',
  },
  {
    id: 'identity',
    index: '06',
    label: 'Brand Identity',
    path: '/brand-identity',
    subtitle: 'Digital brand book: marks, type, numbers & palette',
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
    label: 'Collection',
    path: '/collection',
    subtitle: 'Teamwear, headwear & paddock accessories showcase',
    previewImage: '/assets/merch/10_team_jacket.webp',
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
    code: 'LEE',
    role: 'Lead Concept Driver — Car #27',
    portrait: '/assets/drivers/driver_lee_jeong_woo_27.webp',
    numberBadge: '/assets/drivers/number_27_badge.webp',
    labelGraphic: '/assets/drivers/02_driver_27_label.webp',
    summary:
      'Methodical single-lap specialist profiled for high-downforce calibration and front-end stability work.',
    biography: [
      'Within the Hyundai Group Formula 1 Team fictional narrative, Car #27 represents precision front-axle balance and composed qualifying execution.',
      'Lee Jeong-Woo’s concept profile centers on correlation work between simulation rigs in Yongin and trackside aerodynamic mapping, pairing technical feedback with disciplined stint pacing.',
      'All career records, telemetry baselines, and race classifications displayed on this platform are fictional concept placeholders created solely for portfolio demonstration.',
    ],
    conceptMetrics: [
      { label: 'Car Assignment', value: '#27', note: 'Concept Chassis 01' },
      { label: 'Focus Profile', value: 'AERO-F', note: 'Front-wing sensitivity' },
      { label: 'Sim Hours (Sample)', value: '410h', note: 'Concept baseline' },
      { label: 'Suit Spec', value: 'HN-01', note: 'Navy / Racing Red trim' },
    ],
    helmetNotes:
      'Features asymmetric Racing Red (#E73B24) speed channels over Hyundai Blue (#081F48) shell with clean white sponsor zones.',
  },
  {
    slug: 'kim-hyun-seok',
    number: '28',
    name: 'Kim Hyun-Seok',
    firstName: 'Kim',
    lastName: 'Hyun-Seok',
    nationality: 'Republic of Korea',
    code: 'KIM',
    role: 'Concept Driver — Car #28',
    portrait: '/assets/drivers/driver_kim_hyun_seok_28.webp',
    numberBadge: '/assets/drivers/number_28_badge.webp',
    labelGraphic: '/assets/drivers/02_driver_28_label.webp',
    summary:
      'Long-stint energy management and wet-weather adaptability profile anchoring the two-car concept entry.',
    biography: [
      'Assigned to Car #28, Kim Hyun-Seok’s concept profile focuses on thermal tire management, hybrid deployment windows, and variable-grip race craft.',
      'Together with #27, the pairing forms a cohesive visual and technical unit across racewear, helmet architecture, and livery numbering.',
      'All biographies, nationality tags, and performance indicators remain fictional concept entries pending any future editorial revisions.',
    ],
    conceptMetrics: [
      { label: 'Car Assignment', value: '#28', note: 'Concept Chassis 02' },
      { label: 'Focus Profile', value: 'ERS-M', note: 'Energy recovery pacing' },
      { label: 'Sim Hours (Sample)', value: '395h', note: 'Concept baseline' },
      { label: 'Suit Spec', value: 'HN-02', note: 'Navy / Racing Red trim' },
    ],
    helmetNotes:
      'Shared team structural graphic grid with inverse visor strip contrast for instant onboard camera differentiation.',
  },
];

export const RACEWEAR_ASSETS = [
  {
    id: 'wearpack-front',
    label: 'Front Elevation',
    image: '/assets/racewear/07_wearpack_front.webp',
    notes: 'Centered Samsung primary chest lockup, Hyundai & N Line upper chest marks, Racing Red lateral rib panels.',
  },
  {
    id: 'wearpack-back',
    label: 'Rear Elevation',
    image: '/assets/racewear/07_wearpack_back.webp',
    notes: 'Oversized Hyundai emblem, stacked N Line & Samsung Formula 1 Team wordmark, lumbar belt KB Financial Group accent.',
  },
];

export const HELMET_ASSETS = [
  {
    id: 'helmet-front',
    label: 'Front View',
    image: '/assets/helmet/08_helmet_front.webp',
    notes: 'Symmetrical crown intake graphics and high-contrast visor brow banner.',
  },
  {
    id: 'helmet-side',
    label: '3/4 Profile',
    image: '/assets/helmet/08_helmet_side.webp',
    notes: 'Sweeping Racing Red vector line framing the chin-bar SK Hynix and Shinsegae placements.',
  },
  {
    id: 'helmet-rear',
    label: 'Rear Diffuser View',
    image: '/assets/helmet/08_helmet_rear.webp',
    notes: 'Rear spoiler integration featuring full team lockup on matte Hyundai Blue base.',
  },
];

export const CAR_ANGLES: CarAngle[] = [
  {
    id: 'iso',
    label: '3/4 Isometric',
    title: 'Full Chassis & Livery Flow',
    image: '/assets/car/06_f1_car_isometric_view.webp',
    caption: 'Complete ground-effect concept silhouette showing how Hyundai Blue flows into exposed Core Black carbon.',
    cameraHint: { pos: [4.6, 2.0, 4.8], target: [0, 0.35, 0] },
    highlights: [
      { zone: 'Sidepod Undercut', detail: 'Samsung wordmark anchored along the sculpted Hyundai Blue bodywork.' },
      { zone: 'Halo & Airbox', detail: 'Racing Red leading-edge pinstripe traces airflow back toward the #27 fin.' },
      { zone: 'Floor Edge', detail: 'Unpainted carbon finish hosts KB Financial Group and Shinsegae marks.' },
    ],
  },
  {
    id: 'side',
    label: 'Side Elevation',
    title: 'Profile Proportions & Partner Hierarchy',
    image: '/assets/car/06_f1_car_side_view.webp',
    caption: 'Pure lateral orthographic reference illustrating wheelbase balance and engine-cover graphics.',
    cameraHint: { pos: [0, 1.15, 6.4], target: [0, 0.4, 0] },
    highlights: [
      { zone: 'Engine Cover', detail: 'Hyundai emblem above N Line diagonal slash and #27 racing numeral.' },
      { zone: 'Front Wing Endplate', detail: 'High-visibility yellow/green S-Oil mark positioned ahead of front tire.' },
      { zone: 'Lower Bargeboard', detail: 'SK Hynix placed along lower aero vortex vane.' },
    ],
  },
  {
    id: 'front',
    label: 'Front Elevation',
    title: 'Frontal Cross-Section & Wing Planes',
    image: '/assets/car/06_f1_car_front_view.webp',
    caption: 'Compact frontal package highlighting multi-element wing camber and nosecone center spine.',
    cameraHint: { pos: [5.6, 0.9, 0.01], target: [0, 0.35, 0] },
    highlights: [
      { zone: 'Nose Spine', detail: 'Racing Red chamfered edge borders the #27 nose numeral.' },
      { zone: 'Rear Wing Upper Plane', detail: 'Full-width Hyundai mark visible in head-on broadcast framing.' },
      { zone: 'Suspension Arms', detail: 'Exposed carbon wishbones maintain visual contrast with blue bodywork.' },
    ],
  },
  {
    id: 'nose',
    label: 'Nose & Front Wing',
    title: 'Front Aero Assembly Detail',
    image: '/assets/car/06_f1_car_nose_detail.webp',
    caption: 'Close inspection of front-wing flap transitions, endplate curvature, and partner layering.',
    cameraHint: { pos: [4.0, 1.35, 2.2], target: [1.5, 0.28, 0] },
    highlights: [
      { zone: 'Upper Flap', detail: 'Samsung white wordmark balanced against Racing Red lower flap accent.' },
      { zone: 'Tip Section', detail: 'Hyundai emblem centered above the nosecone crash structure tip.' },
      { zone: 'Endplate Outer Face', detail: 'Dedicated S-Oil placement angled for three-quarter pitlane cameras.' },
    ],
  },
  {
    id: 'rear',
    label: 'Rear Wing',
    title: 'Rear Wing & DRS Plane',
    image: '/assets/car/06_f1_car_rear_wing_detail.webp',
    caption: 'High-downforce rear assembly carrying dual-brand Hyundai and Samsung rear-facing typography.',
    cameraHint: { pos: [-3.9, 1.65, 2.3], target: [-1.7, 0.65, 0] },
    highlights: [
      { zone: 'DRS Flap', detail: 'Bold Hyundai emblem and wordmark across upper movable plane.' },
      { zone: 'Main Plane', detail: 'Samsung typography curved cleanly into the spoon-profile lower wing.' },
      { zone: 'Endplate Cutout', detail: 'Slim vertical louvers paired with clean Racing Red edge accent.' },
    ],
  },
];

export const CAR_TECH_SPECS = [
  { group: 'Concept Chassis', item: 'Carbon-aramid honeycomb monocoque (F1-inspired concept)', value: 'CONCEPT-01' },
  { group: 'Power Unit Concept', item: '1.6L V6 Turbo Hybrid architecture study', value: 'MGU-K / ICE' },
  { group: 'Livery Finish', item: 'Satin Hyundai Blue (#081F48) + exposed weave (#000000)', value: '2-TONE' },
  { group: 'Accent Geometry', item: 'High-contrast Racing Red (#E73B24) airflow vectors', value: 'VECTOR-AERO' },
  { group: 'Display Mode', item: 'Interactive Three.js concept hull + high-clarity 2D cutaway', value: 'WEBGL + FALLBACK' },
  { group: 'Compliance Note', item: 'Fictional engineering study — not an FIA-homologated entry', value: 'PORTFOLIO' },
];

export const PARTNERS: PartnerItem[] = [
  {
    id: 'n-line',
    monogram: 'NL',
    name: 'N-Line',
    category: 'Performance Sub-Brand Concept',
    logo: '/assets/logos/04_n_line_logo.webp',
    placement: ['Engine Cover', 'Chest & Collar', 'Helmet Side'],
    summary: 'Performance DNA bridge connecting track-inspired dynamics with contemporary Korean industrial styling.',
    integrationNote: 'Concept partner representation only; no official motorsport division claim implied.',
  },
  {
    id: 'samsung',
    monogram: 'SM',
    name: 'Samsung Group',
    category: 'Principal Technology Concept',
    logo: '/assets/logos/06_samsung_logo.webp',
    placement: ['Sidepod Primary', 'Rear Wing', 'Wearpack Chest'],
    summary: 'Anchor wordmark across sidepods, rear wing, and racewear, forming the visual spine of the team lockup.',
    integrationNote: 'Fictional concept title lockup for portfolio typography and placement exploration.',
  },
  {
    id: 's-oil',
    monogram: 'SO',
    name: 'S-Oil Company',
    category: 'Fuels & Lubricants Concept',
    logo: '/assets/logos/05_s_oil_logo.webp',
    placement: ['Front Wing Endplate', 'Wearpack Sleeve'],
    summary: 'High-visibility emblem positioned on front-wing endplates for immediate recognition in head-on and 3/4 shots.',
    integrationNote: 'Concept partner placement study; no commercial fuel supply agreement exists.',
  },
  {
    id: 'shinsegae',
    monogram: 'SG',
    name: 'Shinsegae International',
    category: 'Teamwear & Lifestyle Concept',
    logo: '/assets/logos/07_shinsegae_logo.webp',
    placement: ['Lower Floor Edge', 'Rear Wing Endplate', 'Helmet Jaw'],
    summary: 'Editorial and paddock apparel touchpoint bridging race-weekend tailoring with technical fanwear.',
    integrationNote: 'Fictional lifestyle partner placement inside the concept brand ecosystem.',
  },
  {
    id: 'sk-hynix',
    monogram: 'SK',
    name: 'SK Hynix',
    category: 'Telemetry & Memory Concept',
    logo: '/assets/logos/08_sk_hynix_logo.webp',
    placement: ['Front Wing Flap', 'Bargeboard', 'Helmet Chin'],
    summary: 'High-speed telemetry and computation motif applied to aero surfaces and driver helmet chin guards.',
    integrationNote: 'Concept technology partner placeholder without official endorsement.',
  },
  {
    id: 'kb-financial',
    monogram: 'KB',
    name: 'KB Financial Group',
    category: 'Institutional Concept Partner',
    logo: '/assets/logos/09_kb_financial_logo.webp',
    placement: ['Floor Edge', 'Wearpack Belt'],
    summary: 'Precision gold-accented mark contrasted cleanly against exposed matte carbon floor edges.',
    integrationNote: 'Fictional partner lockup demonstrated purely for visual hierarchy.',
  },
];

export const RACE_CALENDAR: RaceRound[] = [
  {
    slug: 'korean-coastal-gp',
    round: 'R01',
    grandPrix: 'Korea Coastal Grand Prix',
    circuit: 'Yeongam Concept Circuit',
    country: 'Republic of Korea',
    dateWindow: 'Concept Round 01 · Spring Window',
    laps: 55,
    circuitLengthKm: '5.615 km',
    status: 'CONCEPT OPENING ROUND',
    svgPath: 'M 40 160 L 170 160 C 210 160 220 120 190 95 L 145 70 C 125 55 150 30 195 35 L 285 45 C 325 50 335 90 300 115 L 245 140 C 230 148 240 175 275 170 L 335 160 C 365 155 370 195 330 205 L 85 205 C 35 205 20 175 40 160 Z',
    summary: 'Concept season opener blending long full-throttle coastal straights with technical sector-three elevation changes.',
    schedule: [
      { session: 'Practice 1 & 2', day: 'Friday', timeLocal: '13:30 / 17:00 KST' },
      { session: 'Practice 3 & Qualifying', day: 'Saturday', timeLocal: '12:30 / 16:00 KST' },
      { session: 'Concept Grand Prix (55 Laps)', day: 'Sunday', timeLocal: '15:00 KST' },
    ],
  },
  {
    slug: 'suzuka-heritage-round',
    round: 'R02',
    grandPrix: 'Suzuka High-Speed Challenge',
    circuit: 'Suzuka International Reference',
    country: 'Japan',
    dateWindow: 'Concept Round 02 · Spring Window',
    laps: 53,
    circuitLengthKm: '5.807 km',
    status: 'AERO BENCHMARK',
    svgPath: 'M 55 155 C 35 120 75 75 135 85 L 200 115 C 235 130 265 65 315 55 C 360 48 370 105 325 125 L 250 135 C 215 140 195 190 140 185 L 85 180 C 65 178 60 165 55 155 Z',
    summary: 'Figure-eight high-lateral load evaluation testing front-axle commitment through Sector 1 S-curves.',
    schedule: [
      { session: 'Practice 1 & 2', day: 'Friday', timeLocal: '11:30 / 15:00 JST' },
      { session: 'Practice 3 & Qualifying', day: 'Saturday', timeLocal: '11:30 / 15:00 JST' },
      { session: 'Concept Grand Prix (53 Laps)', day: 'Sunday', timeLocal: '14:00 JST' },
    ],
  },
  {
    slug: 'silverstone-aero-test',
    round: 'R03',
    grandPrix: 'British Aero Classic',
    circuit: 'Silverstone Reference Layout',
    country: 'United Kingdom',
    dateWindow: 'Concept Round 03 · Summer Window',
    laps: 52,
    circuitLengthKm: '5.891 km',
    status: 'HIGH-DOWNFORCE STUDY',
    svgPath: 'M 75 180 L 65 95 C 65 60 115 45 160 60 L 210 80 L 265 45 C 315 35 345 75 330 120 L 300 175 C 280 200 225 190 195 165 L 145 185 C 110 198 80 195 75 180 Z',
    summary: 'Sweeping high-speed corners designed around sustained vertical downforce and low-yaw rear wing efficiency.',
    schedule: [
      { session: 'Practice 1 & 2', day: 'Friday', timeLocal: '12:30 / 16:00 BST' },
      { session: 'Practice 3 & Qualifying', day: 'Saturday', timeLocal: '11:30 / 15:00 BST' },
      { session: 'Concept Grand Prix (52 Laps)', day: 'Sunday', timeLocal: '15:00 BST' },
    ],
  },
  {
    slug: 'monza-low-drag-run',
    round: 'R04',
    grandPrix: 'Temple of Speed Low-Drag',
    circuit: 'Monza Reference Layout',
    country: 'Italy',
    dateWindow: 'Concept Round 04 · Autumn Window',
    laps: 53,
    circuitLengthKm: '5.793 km',
    status: 'LOW-DRAG SPEC',
    svgPath: 'M 65 170 L 65 80 C 65 55 110 45 160 50 L 300 55 C 340 58 345 105 315 125 L 250 155 L 220 185 L 95 185 C 75 185 65 180 65 170 Z',
    summary: 'Minimal-wing drag reduction trim showcasing straight-line DRS profile and braking stability into heavy chicanes.',
    schedule: [
      { session: 'Practice 1 & 2', day: 'Friday', timeLocal: '13:30 / 17:00 CEST' },
      { session: 'Practice 3 & Qualifying', day: 'Saturday', timeLocal: '12:30 / 16:00 CEST' },
      { session: 'Concept Grand Prix (53 Laps)', day: 'Sunday', timeLocal: '15:00 CEST' },
    ],
  },
];

export const SAMPLE_STANDINGS = [
  { pos: '01', car: '#27', driver: 'Lee Jeong-Woo', status: 'Sample Baseline', pts: '—' },
  { pos: '02', car: '#28', driver: 'Kim Hyun-Seok', status: 'Sample Baseline', pts: '—' },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'sculpting-hyundai-blue-for-broadcast-speed',
    category: 'Livery',
    date: 'Concept Dispatch 01',
    readTime: '4 min read',
    title: 'Sculpting Hyundai Blue & Exposed Carbon for Broadcast Legibility',
    deck: 'How two-tone satin #081F48 bodywork and sharp Racing Red airflow vectors define the team silhouette at 320 km/h.',
    image: '/assets/car/06_f1_car_side_view.webp',
    pullQuote:
      'Every graphic break follows an actual aerodynamic boundary—from the front-wing endplate through the sidepod undercut to the rear DRS spoon.',
    body: [
      'A Formula 1 livery fails the moment it relies on noise. In this concept study, Hyundai Blue (#081F48) establishes calm authority across the upper monocoque and engine cover while raw Core Black (#000000) defines the ground-effect floor and underbody tunnels.',
      'Instead of decorative stripes, Racing Red (#E73B24) appears strictly where air separates or accelerates: along the front-wing flaps, the halo brow, and the diagonal slash leading to the #27 and #28 numerals.',
      'Across all broadcast angles—side elevation, nose detail, and rear wing—the six concept partner marks sit inside disciplined typographic zones so neither sponsor identity nor car geometry competes for attention.',
    ],
  },
  {
    slug: 'two-car-driver-identity-27-and-28',
    category: 'Drivers',
    date: 'Concept Dispatch 02',
    readTime: '3 min read',
    title: 'Inside the #27 and #28 Concept Driver Pairing',
    deck: 'Aligning Lee Jeong-Woo and Kim Hyun-Seok across portrait direction, racing numerals, and helmet visibility.',
    image: '/assets/drivers/02_driver_pair_lockup.webp',
    pullQuote:
      'Consistency between the racewear chest lockup, helmet brow, and car fin ensures instant recognition from cockpit to editorial portrait.',
    body: [
      'The driver identity system was designed alongside the car livery rather than treated as a separate merchandising exercise. Both Lee Jeong-Woo (#27) and Kim Hyun-Seok (#28) wear matching deep-navy suits anchored by lateral Racing Red rib panels.',
      'Number typography adopts a forward-leaning condensed italic cut, giving #27 and #28 unmistakable weight on the nosecone, engine fin, and digital timing graphics.',
      'Notice: all driver identities, statistics, and operational structures remain fictional concept elements built strictly to demonstrate brand coherence.',
    ],
  },
  {
    slug: 'front-wing-and-rear-drs-partner-architecture',
    category: 'Engineering',
    date: 'Concept Dispatch 03',
    readTime: '5 min read',
    title: 'Front Wing Endplates to Rear DRS: Partner Hierarchy in Motion',
    deck: 'Balancing six industrial concept partners across curved carbon-fiber surfaces without visual clutter.',
    image: '/assets/car/06_f1_car_nose_detail.webp',
    pullQuote:
      'Curved aero planes warp thin strokes; bold geometric lockups preserve crisp readability across head-on and onboard cameras.',
    body: [
      'Placing six distinct corporate identities on a modern Formula 1 chassis requires strict hierarchy. Samsung commands the primary sidepod and rear-wing main plane, while Hyundai and N Line anchor the engine cover and nose spine.',
      'High-frequency corner zones—such as the front-wing flaps and endplates—are reserved for clean horizontal marks including S-Oil and SK Hynix, while Shinsegae International and KB Financial Group frame the dark carbon floor edge.',
      'In The Garage explorer, visitors can inspect how each surface behaves across isometric, front, side, nose, and rear-wing viewpoints.',
    ],
  },
  {
    slug: 'from-wearpack-to-paddock-collection',
    category: 'Team',
    date: 'Concept Dispatch 04',
    readTime: '3 min read',
    title: 'Extending Trackside Discipline into the Paddock Collection',
    deck: 'Translating racewear paneling and #081F48 color blocking into seven concept apparel and accessory pieces.',
    image: '/assets/racewear/07_wearpack_front.webp',
    pullQuote:
      'The paddock jacket and polo carry the exact lateral red-and-white seam geometry established on the FIA-inspired concept wearpack.',
    body: [
      'Rather than stamping a flat team logo onto generic blanks, the Collection study translates the structural seams of the racing suit directly into everyday paddock garments.',
      'The polo shirt, jacket, and hoodie share the same vertical side-panel color blocking, while the cap, water bottle, mug, and credential lanyard carry clean stacked lockups.',
      'All items in the Collection route are displayed strictly as non-commercial brand application studies with no checkout or purchasing claims.',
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
    materials: 'Technical twill · Racing Red sandwich peak',
    description: 'Deep Hyundai Blue six-panel cap featuring stacked team lockup and subtle red brim piping.',
    details: ['Stacked front team lockup', 'Red/white contrast peak edge', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-polo-shirt',
    category: 'Apparel',
    name: 'Official Concept Team Polo',
    sku: 'HF1-CONCEPT-POLO-02',
    image: '/assets/merch/10_polo_shirt.webp',
    edition: 'Pitwall Knit Study',
    materials: 'Breathable pique knit · Lateral red/white panels',
    description: 'Tailored pitwall polo echoing the vertical side-seam geometry of the #27/#28 driver wearpack.',
    details: ['Symmetric chest & sleeve partner lockups', 'Concealed placket collar', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-jacket',
    category: 'Apparel',
    name: 'All-Weather Garage Jacket',
    sku: 'HF1-CONCEPT-JKT-03',
    image: '/assets/merch/10_team_jacket.webp',
    edition: 'Paddock Shell Study',
    materials: 'Matte windproof shell · Sealed red zip pullers',
    description: 'Structured pitlane outer shell with matte pocket trim and clean chest partner stack.',
    details: ['High storm collar', 'Contrast pocket piping', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-hoodie',
    category: 'Apparel',
    name: 'Heavyweight Track Hoodie',
    sku: 'HF1-CONCEPT-HDY-04',
    image: '/assets/merch/10_team_hoodie.webp',
    edition: 'Fan & Crew Concept',
    materials: 'Brushed cotton blend · Technical cord tips',
    description: 'Relaxed paddock layer pairing Hyundai Blue fleece with Racing Red zipper accents.',
    details: ['Full-zip architectural cut', 'High-density chest & sleeve marks', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-water-bottle',
    category: 'Accessories',
    name: 'Insulated Paddock Flask',
    sku: 'HF1-CONCEPT-BTL-05',
    image: '/assets/merch/10_water_bottle.webp',
    edition: 'Garage Hydration Concept',
    materials: 'Brushed steel cap · Satin navy powder coat',
    description: 'Minimalist stainless hydration flask finished in satin Hyundai Blue with crisp silver-white emblem.',
    details: ['Machined steel screw lid', 'Vertical team lockup print', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-mug',
    category: 'Accessories',
    name: 'Hospitality Ceramic Mug',
    sku: 'HF1-CONCEPT-MUG-06',
    image: '/assets/merch/10_team_mug.webp',
    edition: 'Motorhome Concept',
    materials: 'Glazed ceramic · Two-tone navy interior',
    description: 'Daylight Ice White hospitality mug contrasted with a Hyundai Blue inner glaze and front lockup.',
    details: ['Two-tone interior glaze', 'Clean centered brand stack', 'Concept showcase item — not for sale'],
  },
  {
    slug: 'team-lanyard',
    category: 'Accessories',
    name: 'Paddock Pass Lanyard & Badge',
    sku: 'HF1-CONCEPT-LNY-07',
    image: '/assets/merch/10_team_lanyard.webp',
    edition: 'Credential System Concept',
    materials: 'Woven navy webbing · Matte credential holder',
    description: 'Trackside pass lanyard featuring repeated Hyundai, N Line, and Samsung graphic weaving.',
    details: ['Metal swivel clasp', 'Concept credential card sleeve', 'Concept showcase item — not for sale'],
  },
];
