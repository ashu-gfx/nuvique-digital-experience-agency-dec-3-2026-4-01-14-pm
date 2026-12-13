export type WorkCategory =
  | 'All'
  | 'Spatial & WebGL'
  | 'Brand Systems'
  | 'Digital Products';

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  client: string;
  category: Exclude<WorkCategory, 'All'>;
  disciplines: string[];
  year: string;
  image: string;
  imageAlt: string;
  outcomeHeadline: string;
  metrics: { label: string; value: string }[];
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  accentHex: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  timeline: string;
  stack: string;
}

export interface ProcessStage {
  index: string;
  phase: string;
  duration: string;
  title: string;
  description: string;
  artifact: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export interface StudioLocation {
  city: string;
  country: string;
  timezone: string;
  address: string;
}

export const HERO_METRICS = [
  { value: '38+', label: 'Flagship Launches Shipped' },
  { value: '$420M+', label: 'Client Valuation Unlocked' },
  { value: '14', label: 'FWA & Awwwards Recognitions' },
  { value: '99.4%', label: 'Median Lighthouse Performance' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'veloce-gt',
    index: '01',
    title: 'Veloce GT — Real-Time Aerodynamic Configurator',
    client: 'Veloce Automobili',
    category: 'Spatial & WebGL',
    disciplines: ['WebGL Configurator', 'Brand Architecture', 'Design System'],
    year: '2026',
    image: '/src/assets/images/work_veloce_hypercar_1796293697119.jpg',
    imageAlt:
      'Matte obsidian Veloce GT electric hypercar illuminated by warm amber rim lighting in a concrete gallery',
    outcomeHeadline: '+184% bespoke reservation deposits within 60 days of launch',
    metrics: [
      { label: 'Reservation Conversion', value: '+184%' },
      { label: 'Avg. Session Dwell', value: '5m 42s' },
      { label: 'WebGL Frame Rate', value: '60 fps' },
    ],
    summary:
      'A photorealistic browser-native 3D configurator and editorial launch flagship enabling collectors to sculpt carbon weave, caliper anodized finishes, and cabin telemetry in real time.',
    challenge:
      'Veloce needed an online buying ceremony worthy of a $2.1M hypercar without forcing collectors to download proprietary desktop software or suffer sluggish cloud-streamed video.',
    solution:
      'We engineered a custom Three.js PBR material pipeline paired with GSAP scroll choreography, compressing 4.2M polygons into sub-second progressive geometry streams with physically calibrated studio lighting.',
    deliverables: [
      'Custom Three.js PBR Configurator',
      'Editorial Launch Experience',
      'Collector Reservation Portal',
      'Realtime Sound & Motion Direction',
    ],
    accentHex: '#E09F3E',
  },
  {
    id: 'aetheria-acoustics',
    index: '02',
    title: 'Aetheria — Spatial Acoustics Flagship',
    client: 'Aetheria Sound Lab',
    category: 'Digital Products',
    disciplines: ['Product Platform', 'Interactive Soundscape', 'E-Commerce'],
    year: '2026',
    image: '/src/assets/images/work_aetheria_audio_1796293696522.jpg',
    imageAlt:
      'Brushed titanium and smoked optical glass architectural speaker resting on dark basalt stone',
    outcomeHeadline: '3.2x direct-to-collector revenue across 18 markets',
    metrics: [
      { label: 'Direct Revenue Lift', value: '3.2x' },
      { label: 'Checkout Completion', value: '74.8%' },
      { label: 'Page Load Time', value: '0.72s' },
    ],
    summary:
      'An acoustic-reactive digital flagship translating precision CNC hardware into an interactive browser experience with binaural room calibration previews.',
    challenge:
      'High-end audiophile hardware is notoriously difficult to communicate visually on screen; flat product galleries failed to justify a five-figure acoustic monolith.',
    solution:
      'Nuvique designed an architectural scroll narrative combining exploded Web Audio acoustic simulations, macro hardware cinematography, and a frictionless bespoke order flow.',
    deliverables: [
      'Interactive Acoustic Room Simulator',
      'Headless Commerce Architecture',
      'Industrial Photography Direction',
      'Multi-Currency Order Engine',
    ],
    accentHex: '#A8B2C1',
  },
  {
    id: 'kanso-pavilion',
    index: '03',
    title: 'Kanso — Architectural Hospitality Archive',
    client: 'Kanso Estates Kyoto',
    category: 'Brand Systems',
    disciplines: ['Visual Identity', 'Editorial Web', 'Booking Experience'],
    year: '2025',
    image: '/src/assets/images/work_kanso_architecture_1796293696591.jpg',
    imageAlt:
      'Minimalist concrete and warm smoked oak architectural pavilion cantilevered over a dark reflecting pool at dusk',
    outcomeHeadline: '96% direct suite bookings replacing third-party OTAs',
    metrics: [
      { label: 'Direct Bookings', value: '96%' },
      { label: 'OTA Commission Saved', value: '$1.4M/yr' },
      { label: 'Organic Traffic Growth', value: '+210%' },
    ],
    summary:
      'A serene editorial brand system and private reservation experience for a collection of cantilevered concrete sanctuaries across rural Japan.',
    challenge:
      'Kanso relied heavily on luxury travel intermediaries that diluted their architectural ethos and captured 22% margins on every seasonal residency.',
    solution:
      'We crafted a tranquil, pacing-led editorial architecture with daylight-to-dusk ambient transitions, custom Japanese/Latin typographic pairing, and a single-screen private concierge booking flow.',
    deliverables: [
      'Bilingual Brand Identity System',
      'Custom Editorial Grid & Typography',
      'Private Residency Booking Engine',
      'Seasonal Film & Art Direction',
    ],
    accentHex: '#C88D55',
  },
  {
    id: 'lumina-crystal',
    index: '04',
    title: 'Lumina — Computational Photonics Platform',
    client: 'Lumina Photonics AG',
    category: 'Spatial & WebGL',
    disciplines: ['GLSL Shaders', 'Brand Positioning', 'Series B Flagship'],
    year: '2025',
    image: '/src/assets/images/work_lumina_biotech_1796293698369.jpg',
    imageAlt:
      'Interlocking frosted quartz and dark obsidian geometric prism refracting warm gold and silver light rays',
    outcomeHeadline: '$68M Series B closed 4 weeks after platform relaunch',
    metrics: [
      { label: 'Series B Raised', value: '$68M' },
      { label: 'Enterprise Demo Requests', value: '+310%' },
      { label: 'Shader Bundle Size', value: '48 KB' },
    ],
    summary:
      'Interactive optical refraction shaders and a clear institutional narrative turning deep-tech silicon photonics into an intuitive story for sovereign funds and enterprise partners.',
    challenge:
      'Lumina’s optical computing breakthroughs were buried behind dense academic PDFs that alienated institutional investors and enterprise semiconductor buyers.',
    solution:
      'We translated wave-interference physics into live interactive GLSL demonstrations paired with razor-sharp technical proof tables and benchmark storytelling.',
    deliverables: [
      'Custom Optical GLSL Shader Suite',
      'Enterprise Narrative & Copywriting',
      'Interactive Benchmark Explorer',
      'Investor & Press Data Room',
    ],
    accentHex: '#D4B483',
  },
  {
    id: 'aether-titanium',
    index: '05',
    title: 'Aether — Sovereign Treasury Operating System',
    client: 'Aether Financial Zurich',
    category: 'Digital Products',
    disciplines: ['Design System', 'Web Application', 'Hardware Companion'],
    year: '2025',
    image: '/src/assets/images/work_solaris_fintech_1796293699409.jpg',
    imageAlt:
      'Brushed dark titanium card and sculptural anodized aluminum hardware token on matte black slate stone',
    outcomeHeadline: '$4.8B institutional treasury volume onboarded in Q1',
    metrics: [
      { label: 'Volume Onboarded', value: '$4.8B' },
      { label: 'Audit Task Speed', value: '2.6x' },
      { label: 'System Tokens', value: '420+' },
    ],
    summary:
      'End-to-end brand architecture, physical titanium hardware companion UX, and high-density multi-currency treasury dashboard for European family offices.',
    challenge:
      'Institutional treasurers split workflows across fragmented legacy banking portals and fragile hardware tokens with zero unified visual clarity.',
    solution:
      'Nuvique unified physical security key pairing and real-time multi-signature approvals inside a calm, keyboard-first dark obsidian interface.',
    deliverables: [
      'Multi-Platform Design System',
      'Treasury Web App Architecture',
      'Hardware Token Onboarding UX',
      'Motion Micro-Interaction Library',
    ],
    accentHex: '#94A3B8',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: 'Spatial Web & WebGL',
    tagline: '60fps real-time 3D worlds inside every modern browser.',
    description:
      'We build bespoke Three.js environments, custom GLSL shaders, and interactive product configurators that feel tactile and effortless without sacrificing sub-second load speed.',
    deliverables: [
      'Three.js & WebGPU Scenes',
      'Custom GLSL Fragment & Vertex Shaders',
      'Real-Time Product Configurators',
      'Scroll-Choreographed 3D Storytelling',
    ],
    timeline: '6–10 Weeks',
    stack: 'Three.js · GLSL · GSAP · React',
  },
  {
    index: '02',
    title: 'Brand & Design Systems',
    tagline: 'Cohesive visual languages built to scale across teams.',
    description:
      'From typographic voice and motion principles to tokenized Figma-to-React component libraries, we establish unmistakable digital identities with editorial restraint.',
    deliverables: [
      'Brand Positioning & Narrative',
      'Custom Typographic & Grid Systems',
      'Tokenized Component Libraries',
      'Art Direction & CGI Supervision',
    ],
    timeline: '4–8 Weeks',
    stack: 'Figma Tokens · Tailwind CSS · Motion Specs',
  },
  {
    index: '03',
    title: 'Flagship Digital Products',
    tagline: 'Conversion-engineered platforms with architectural clarity.',
    description:
      'We design and engineer flagship marketing sites, headless luxury commerce, and complex SaaS workspaces where every interaction earns trust and measurable lift.',
    deliverables: [
      'High-Conversion Marketing Flagships',
      'Headless Luxury E-Commerce',
      'Enterprise Product Interfaces',
      'Accessibility & Core Web Vitals Tuning',
    ],
    timeline: '8–14 Weeks',
    stack: 'TypeScript · React · Edge SSR · Lenis',
  },
  {
    index: '04',
    title: 'Kinetic Motion & Interactive Film',
    tagline: 'Choreography that gives digital interfaces physical weight.',
    description:
      'Every transition follows calibrated physics—exponential damping, GSAP ScrollTrigger timelines, and reactive audio-visual feedback tuned to sub-16ms frames.',
    deliverables: [
      'GSAP Scroll Choreography',
      'Interactive Launch Trailers',
      'Micro-Interaction Guidelines',
      'Procedural Canvas & Particle Systems',
    ],
    timeline: '3–6 Weeks',
    stack: 'GSAP · ScrollTrigger · Web Audio API',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    index: '01',
    phase: 'Immersion',
    duration: 'Weeks 1–2',
    title: 'Strategic Audit & Spatial Direction',
    description:
      'We dissect category conventions, conversion bottlenecks, and technical constraints to author a sharp creative thesis before opening a single canvas.',
    artifact: 'Creative Thesis & Technical Blueprint',
  },
  {
    index: '02',
    phase: 'Architecture',
    duration: 'Weeks 3–5',
    title: 'System Design & Motion Prototyping',
    description:
      'Interactive prototypes in the browser—testing typography hierarchy, shader lighting, and scroll pacing on real hardware rather than static slide decks.',
    artifact: 'Live Interactive Staging Prototype',
  },
  {
    index: '03',
    phase: 'Craft',
    duration: 'Weeks 6–10',
    title: 'Full-Stack & WebGL Engineering',
    description:
      'Production-grade TypeScript, compressed PBR assets, GPU-friendly animations, and resilient accessibility built into one unified codebase.',
    artifact: 'Production Application & Token Library',
  },
  {
    index: '04',
    phase: 'Launch',
    duration: 'Weeks 11–12',
    title: 'Telemetry Tuning & Global Rollout',
    description:
      'Rigorous device-matrix QA across mobile GPUs and desktop displays, paired with post-launch funnel diagnostics to lock in conversion gains.',
    artifact: 'Performance Audit & Handover Playbook',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Nuvique replaced our static brochure site with a 60fps 3D configurator that feels indistinguishable from a bespoke desktop engine. Collectors spent nearly six minutes configuring builds before placing deposits.',
    author: 'Matteo Bellini',
    role: 'VP of Digital Brand',
    company: 'Veloce Automobili',
    outcome: '+184% reservation deposits in 60 days',
  },
  {
    quote:
      'Most creative agencies hand over pretty Figma frames that collapse in production engineering. Nuvique wrote the GLSL shaders, tuned the React architecture, and delivered a 99 Lighthouse score ahead of our Series B.',
    author: 'Dr. Elena Lindqvist',
    role: 'Co-Founder & CEO',
    company: 'Lumina Photonics AG',
    outcome: '$68M Series B closed post-launch',
  },
];

export const STUDIO_LOCATIONS: StudioLocation[] = [
  {
    city: 'San Francisco',
    country: 'United States',
    timezone: 'America/Los_Angeles',
    address: '548 Market St, Studio 4B',
  },
  {
    city: 'Zurich',
    country: 'Switzerland',
    timezone: 'Europe/Zurich',
    address: 'Talstrasse 82, 8001',
  },
  {
    city: 'Tokyo',
    country: 'Japan',
    timezone: 'Asia/Tokyo',
    address: 'Minami-Aoyama 5-Chome',
  },
];
