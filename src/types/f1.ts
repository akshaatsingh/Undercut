export type CarPartId =
  | "front-wing"
  | "nose-cone"
  | "halo"
  | "cockpit-monocoque"
  | "sidepods"
  | "floor-diffuser"
  | "rear-wing-drs"
  | "power-unit"
  | "brakes"
  | "suspension"
  | "gearbox"
  | "wheels-tires"
  | "fuel-system";

export type CostCategory =
  | "Aerodynamics & Bodywork"
  | "Power Unit & Drivetrain"
  | "Chassis & Safety"
  | "Brakes, Suspension & Wheels";

export interface CarPartSpec {
  id: CarPartId;
  index: number;
  name: string;
  subtitle: string;
  category: CostCategory;
  purpose: string;
  howItWorks: string;
  materials: string;
  weight: string;
  performanceImpact: string;
  estimatedCostUsd: number;
  costRangeLabel: string;
  telemetryStat: {
    label: string;
    value: string;
  };
  focusTarget: [number, number, number];
  cameraPosition: [number, number, number];
  xrayShell?: boolean;
}

export interface SiteSectionMeta {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  status: "live" | "upcoming";
}

export interface F1IntroStep {
  id: string;
  stepNumber: string;
  title: string;
  headline: string;
  summary: string;
  bullets: string[];
  visualType: "overview" | "weekend" | "points" | "flags" | "drs";
  accentStat: {
    label: string;
    value: string;
  };
}

export interface SteeringControlSpec {
  id: string;
  index: number;
  name: string;
  shortLabel: string;
  category: "Chassis & Braking" | "Power Unit & Aero" | "Driver Ops & Pit" | "Telemetry & Shifting";
  description: string;
  raceUse: string;
  position: [number, number, number];
}

export interface SteeringWheelData {
  totalCostEstimateLabel: string;
  totalCostUsd: number;
  overview: string;
  costBreakdown: Array<{
    item: string;
    estimatedUsd: number;
    note: string;
  }>;
  controls: SteeringControlSpec[];
}

export interface TireCompoundSpec {
  id: "soft" | "medium" | "hard" | "intermediate" | "wet";
  name: string;
  code: string;
  color: string;
  category: "Dry Slick" | "Wet Weather";
  gripScore: number;
  durabilityScore: number;
  optimalTempC: string;
  stintLengthLaps: string;
  summary: string;
  idealConditions: string;
}

export interface TiresData {
  compounds: TireCompoundSpec[];
  facts: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
}

export interface TrackSpec {
  id: string;
  round: number;
  name: string;
  circuitName: string;
  country: string;
  city: string;
  lat: number;
  lng: number;
  lengthKm: number;
  laps: number;
  corners: number;
  drsZones: number;
  lapRecord: string;
  lapRecordHolder: string;
  mostWins: string;
  svgPath: string;
  sectors: [string, string, string];
  famousCorners: string[];
  history: string;
  pastWinners: Array<{ year: number; driver: string; team: string }>;
}

export interface SocialLink {
  platform: "instagram" | "x" | "youtube" | "tiktok" | "website";
  handle?: string;
  url?: string;
  todo?: string;
}

export interface DriverSpec {
  id: string;
  number: number;
  name: string;
  code: string;
  teamId: string;
  teamName: string;
  teamColor: string;
  nationality: string;
  flag: string;
  age: number;
  titles: number;
  wins: number;
  podiums: number;
  poles: number;
  image?: string;
  helmetColors: [string, string, string];
  careerTimeline: Array<{ years: string; team: string; note: string }>;
  teammateName: string;
  teammateComparison: {
    qualiEdge: string;
    racePaceEdge: string;
    pointsSharePct: number;
  };
  socials: SocialLink[];
}

export interface TeamTitleRecord {
  year: number;
  category: "WCC" | "WDC" | "WCC & WDC";
  driver?: string;
  chassis: string;
  wins: string;
  clinchedAt: string;
}

export interface TeamLeadership {
  principal: string;
  technicalDirector: string;
  chiefDesigner: string;
  raceEngineers: string[];
}

export interface TeamPerson {
  id: string;
  name: string;
  role: string;
  category: "Driver" | "Leadership" | "Engineer";
  nationality: string;
  bio: string;
  image: string;
  instagramHandle?: string;
  instagramUrl?: string;
  instagramTodo?: string;
}

export interface TeamSpec {
  id: string;
  name: string;
  fullName: string;
  accentColor: string;
  secondaryColor: string;
  liveryPaintHex: string;
  liveryAccentHex: string;
  liveryNumber: string;
  base: string;
  principal: string;
  powerUnit: string;
  championships: number;
  foundedYear: number;
  drivers: [string, string];
  notableDrivers: string[];
  leadership: TeamLeadership;
  personnel: TeamPerson[];
  titlesWon: TeamTitleRecord[];
  history: string;
  liveryNote: string;
  socials: SocialLink[];
}

export interface HistoryMilestone {
  year: string;
  era: string;
  title: string;
  category: "Champion" | "Iconic Car" | "Rules" | "Safety";
  summary: string;
  highlightFact: string;
}

export interface HistoryData {
  milestones: HistoryMilestone[];
  records: Array<{
    title: string;
    holder: string;
    stat: string;
    note: string;
  }>;
}

export interface PresentFutureData {
  currentEraTitle: string;
  currentEraSummary: string;
  regChanges: Array<{
    title: string;
    metric: string;
    detail: string;
  }>;
  trends: Array<{
    tag: string;
    title: string;
    description: string;
  }>;
}

export interface GlossaryItem {
  term: string;
  category: "Strategy" | "Aerodynamics" | "Regulations" | "Operations";
  definition: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryQuizData {
  glossary: GlossaryItem[];
  quiz: QuizQuestion[];
}

export interface NewToF1Topic {
  title: string;
  badge?: string;
  explanation: string;
  keyTakeaway: string;
  examples?: string[];
}

export interface NewToF1Module {
  id: string;
  number: string;
  title: string;
  tagline: string;
  readTime: string;
  topics: NewToF1Topic[];
}

export interface StandingDriverRow {
  position: number;
  driverCode: string;
  driverName: string;
  teamName: string;
  teamColor: string;
  points: number;
  wins: number;
}

export interface StandingConstructorRow {
  position: number;
  teamName: string;
  teamColor: string;
  points: number;
  wins: number;
}

export interface RaceResultSummary {
  raceName: string;
  circuitName: string;
  date: string;
  season: string;
  round: string;
  podium: Array<{
    position: number;
    driverName: string;
    teamName: string;
    timeOrStatus: string;
  }>;
}

export interface NextRaceSummary {
  raceName: string;
  circuitName: string;
  country: string;
  dateIso: string;
}

export interface StandingsPayload {
  season: string;
  round?: string;
  updatedAt?: string;
  source: "jolpica-live" | "openf1-live" | "cached-snapshot";
  drivers: StandingDriverRow[];
  constructors: StandingConstructorRow[];
  latestRace: RaceResultSummary;
  nextRace: NextRaceSummary;
  progression: Array<{
    round: string;
    leaders: Record<string, number>;
  }>;
}
