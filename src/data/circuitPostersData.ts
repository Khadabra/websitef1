export interface CircuitPosterItem {
  slug: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  country: string;
  lengthKm: string;
  laps: number;
  coordinates: string;
  highlight: string;
  aeroFocus: string;
  raceNote: string;
  svgPath?: string;
}

export const CIRCUIT_POSTERS: CircuitPosterItem[] = [
  {
    slug: 'abu-dhabi',
    src: '/assets/circuits/abu-dhabi.webp',
    alt: 'Aerial photograph of Yas Marina Circuit in Abu Dhabi',
    title: 'Yas Marina Circuit',
    subtitle: 'Abu Dhabi, UAE · 5.281 km',
    country: 'United Arab Emirates',
    lengthKm: '5.281 km',
    laps: 58,
    coordinates: '24.4672° N, 54.6031° E',
    highlight:
      'Twilight season-finale venue blending harbor-side architecture with high-traction exits and twin back-straight DRS zones.',
    aeroFocus:
      'Medium-high downforce setup balancing top-end velocity through Sector 2 with rear stability under the Yas Hotel complex.',
    raceNote:
      'Track temperatures drop rapidly from qualifying into the night stint, shifting front-to-rear tire balance across a one-stop or two-stop window.',
  },
  {
    slug: 'qatar',
    src: '/assets/circuits/qatar.webp',
    alt: 'Night floodlit photograph of Lusail International Circuit in Qatar',
    title: 'Lusail International Circuit',
    subtitle: 'Lusail, Qatar · 5.419 km',
    country: 'Qatar',
    lengthKm: '5.419 km',
    laps: 57,
    coordinates: '25.4900° N, 51.4542° E',
    highlight:
      'Continuous high-speed desert stadium rhythm demanding responsive front-wing balance across sustained triple-apex sweeps.',
    aeroFocus:
      'High-downforce aerodynamic load tuned for sustained lateral G through Turns 12, 13, and 14 where front-left energy spikes.',
    raceNote:
      'Smooth asphalt and high-speed cornering favor clean airflow efficiency and disciplined undercut timing along the 1.068 km pit straight.',
  },
  {
    slug: 'las-vegas',
    src: '/assets/circuits/las-vegas.webp',
    alt: 'Night street race photograph of Las Vegas Strip Circuit past the Sphere',
    title: 'Las Vegas Strip Circuit',
    subtitle: 'Nevada, USA · 6.201 km',
    country: 'United States',
    lengthKm: '6.201 km',
    laps: 50,
    coordinates: '36.1147° N, 115.1728° W',
    highlight:
      'High-velocity night street layout pairing cool desert tarmac temperatures with flat-out boulevard slips exceeding 345 km/h.',
    aeroFocus:
      'Low-drag rear wing trim inspired by Monza specs to maximize slipstream gains down Las Vegas Boulevard without losing Turn 14 braking bite.',
    raceNote:
      'Cold ambient air makes tire warm-up on out-laps critical, turning heavy braking zones into prime late-race overtaking opportunities.',
  },
  {
    slug: 'interlagos',
    src: '/assets/circuits/interlagos.webp',
    alt: 'Aerial photograph of Autodromo Jose Carlos Pace Interlagos in Sao Paulo',
    title: 'Autódromo José Carlos Pace',
    subtitle: 'São Paulo, Brazil · 4.309 km',
    country: 'Brazil',
    lengthKm: '4.309 km',
    laps: 71,
    coordinates: '23.7036° S, 46.6997° W',
    highlight:
      'Counter-clockwise amphitheater classic climbing steeply out of Junção into the undulating Senna S banking.',
    aeroFocus:
      'Medium downforce package balancing winding infield grip in Sector 2 against uphill full-throttle acceleration past Subida dos Boxes.',
    raceNote:
      'Short lap length compresses traffic windows while unpredictable Sao Paulo weather frequently flips strategy calls mid-race.',
  },
  {
    slug: 'korean-coastal-gp',
    src: '/assets/circuits/yeongam.webp',
    alt: 'Real Formula 1 corner action at Korea International Circuit in Yeongam',
    title: 'Korea International Circuit',
    subtitle: 'Yeongam, South Korea · 5.615 km',
    country: 'Republic of Korea',
    lengthKm: '5.615 km',
    laps: 55,
    coordinates: '34.7333° N, 126.4167° E',
    highlight:
      'Balanced coastal circuit pairing a 1.2 km straight into Turn 3 braking with flowing harbor-sector switchbacks.',
    aeroFocus:
      'Split-demand aero map matching low drag along the opening three straights with supple kerb compliance through the marina chicane.',
    raceNote:
      'Coastal crosswinds shift braking references into Turn 3 while heavy traction zones reward progressive power delivery.',
  },
  {
    slug: 'suzuka-heritage-round',
    src: '/assets/circuits/suzuka.webp',
    alt: 'Aerial photograph of Suzuka International Racing Course in Japan',
    title: 'Suzuka International Course',
    subtitle: 'Mie Prefecture, Japan · 5.807 km',
    country: 'Japan',
    lengthKm: '5.807 km',
    laps: 53,
    coordinates: '34.8431° N, 136.5407° E',
    highlight:
      'Iconic figure-eight layout where the Esses, Degner, Spoon, and 130R test pure aerodynamic efficiency.',
    aeroFocus:
      'High-efficiency aero platform delivering stable floor load through quick left-right transitions in Sector 1 without excess drag before 130R.',
    raceNote:
      'Thermal degradation through the fast opening sequence puts a premium on qualifying pace and clean air management.',
  },
  {
    slug: 'silverstone-aero-test',
    src: '/assets/circuits/silverstone.webp',
    alt: 'Aerial photograph of Silverstone Grand Prix Circuit in the United Kingdom',
    title: 'Silverstone Circuit',
    subtitle: 'Northamptonshire, UK · 5.891 km',
    country: 'United Kingdom',
    lengthKm: '5.891 km',
    laps: 52,
    coordinates: '52.0786° N, 1.0169° W',
    highlight:
      'Fast former airfield runway complex defined by the legendary Maggotts, Becketts, and Copse high-G sequence.',
    aeroFocus:
      'Peak high-speed downforce stability calibrated for sustained direction changes above 260 km/h across Maggotts and Becketts.',
    raceNote:
      'Exposed Northamptonshire winds amplify rear sensitivity while Hangar Straight drafting sets up late lunges into Stowe.',
  },
  {
    slug: 'monza-low-drag-run',
    src: '/assets/circuits/monza.webp',
    alt: 'Aerial photograph of Autodromo Nazionale Monza inside Royal Villa Park',
    title: 'Autodromo Nazionale Monza',
    subtitle: 'Monza, Italy · 5.793 km',
    country: 'Italy',
    lengthKm: '5.793 km',
    laps: 53,
    coordinates: '45.6156° N, 9.2811° E',
    highlight:
      'Temple of Speed pushing minimum-drag wing packages across historic woodland straights and sweeping Parabolica loads.',
    aeroFocus:
      'Ultra-low-drag bespoke rear and beam wings cutting frontal area while preserving brake-zone stability from 350 km/h into Prima Variante.',
    raceNote:
      'Fast pit-lane speed and heavy kerb riding at the chicanes turn slipstream towing into decisive lap-time margins.',
  },
  {
    slug: 'spa',
    src: '/assets/circuits/spa.webp',
    alt: 'Photograph looking uphill through Eau Rouge at Circuit de Spa-Francorchamps',
    title: 'Circuit de Spa-Francorchamps',
    subtitle: 'Stavelot, Belgium · 7.004 km',
    country: 'Belgium',
    lengthKm: '7.004 km',
    laps: 44,
    coordinates: '50.4372° N, 5.9714° E',
    highlight:
      'Ardennes forest endurance icon sweeping uphill through Eau Rouge and Raidillon onto the Kemmel Straight.',
    aeroFocus:
      'Compromise downforce trim pairing low drag for Sector 1 and Sector 3 blasts with mid-corner poise through Pouhon and Blanchimont.',
    raceNote:
      'The 7 km Ardennes loop often produces wet and dry micro-climates on the same lap, rewarding rapid pit-wall adaptation.',
  },
];
