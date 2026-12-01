export type GameFormat = 'LIVE_BLOG' | 'BENCHMARK_RECAP' | 'SEASON_ROUNDUP';

export type GameStatus = 'LIVE' | 'FINAL' | 'UPCOMING';

export type LeagueCategory = 'Frontier Heavyweights' | 'Reasoning & Math' | 'Open Source Giants' | 'Autonomous Coding' | 'High-Speed Flash' | 'Local & Mobile Edge' | 'Enterprise & RAG' | 'Multimodal Omnis' | 'Open Source Cup' | 'Edge & Local' | string;

export interface ModelPlayer {
  id: string;
  name: string;
  version: string;
  org: string; // e.g. "Anthropic", "OpenAI", "Meta AI", "DeepSeek", "Mistral"
  orgShort: string; // e.g. "ANT", "OAI", "META", "DSK"
  logoColor: string; // color hex/badge
  avatarUrl?: string; // Small recognizable emblem/logo
  overallRating?: number; // e.g. 96 OVR
  cardTier?: 'GOAT / SOTA' | 'ALL-STAR' | 'ROOKIE PHENOM' | 'LOTTERY PICK';
  record?: string; // e.g. "18-2"
  seed?: number;
  rank?: number;
  parameters?: string; // e.g. "405B", "MoE 671B"
  contextWindow?: string; // e.g. "200k", "128k"
  pricePerMIn?: number; // USD per 1M input tokens
  pricePerMOut?: number; // USD per 1M output tokens
  cinderellaFactor?: number; // Upset potential (0-100%)
  division?: LeagueCategory;
  region?: string;
}

export interface BracketMatch {
  id: string;
  round: 'Round of 64' | 'Round of 32' | 'Sweet 16' | 'Elite 8' | 'Final Four' | 'Championship Final' | 'Quarterfinals' | 'Semifinals';
  roundNum: number;
  region?: 'East' | 'West' | 'Midwest' | 'South' | 'Final Four' | 'Challenger NIT' | string;
  upsetAlert?: boolean;
  cinderellaChance?: number;
  matchNum: number;
  team1: ModelPlayer;
  team2: ModelPlayer;
  score1?: number;
  score2?: number;
  winner?: 1 | 2;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'FINAL';
  gameId?: string;
  keyDrill: string;
}

export interface TournamentBracket {
  id: string;
  name: string;
  season: string;
  description: string;
  matches: BracketMatch[];
  champion?: ModelPlayer;
}

export interface LeagueStanding {
  rank: number;
  model: ModelPlayer;
  division: LeagueCategory;
  wins: number;
  losses: number;
  ties: number;
  winPct: string;
  pointDiff: string;
  streak: string;
  sweBench: string;
  arenaElo: number;
}

export interface BenchmarkStat {
  category: string; // e.g. "SWE-bench Verified", "MMLU-Pro", "HumanEval", "MATH 500", "GPQA Diamond", "Inference Speed (tok/s)", "Cost Score ($/MTok)"
  team1Score: number | string;
  team2Score: number | string;
  unit?: string;
  winner: 1 | 2 | 'TIE';
  highlight?: string;
}

export interface PlayByPlayEvent {
  id: string;
  timestamp: string; // e.g. "10:14 AM PST" or "Q3 04:12"
  quarter: string; // e.g. "Pre-Game", "Q1 - Architecture", "Q2 - Benchmark Drop", "Q3 - Live Demos", "Q4 - Pricing & Availability", "OT - Post-Game"
  badge: 'TOUCHDOWN' | 'TURNOVER' | 'HIGHLIGHT' | 'FUMBLE' | 'BREAKING' | 'STAT ALERT' | 'COMMUNITY REACTION';
  headline: string;
  body: string;
  author: string;
  likes?: number;
  clipQuote?: string;
  statCallout?: {
    label: string;
    value: string;
  };
}

export interface HighlightClip {
  id: string;
  title: string;
  tagline: string;
  category: 'PLAY_OF_THE_DAY' | 'FUMBLE_OF_THE_NIGHT' | 'BUZZER_BEATER' | 'DUNKS_ON_COMPETITOR';
  snippetCode?: string;
  promptText?: string;
  modelResponse?: string;
  commentary: string;
}

export interface PressConferenceQuote {
  speaker: string;
  role: string;
  org: string;
  quote: string;
  tone: 'Confident' | 'Defensive' | 'Humble' | 'Fired Up';
  realSourceUrl?: string;
  context?: string;
  boomerTake?: string; // Boomer "Overclock" Hayes signature anchor breakdown
}

export interface BoomerAnchorTake {
  headline: string;
  catchphrase: string; // e.g. "He could... go... all... the... way!" or "Boo-yah!"
  body: string;
  keysToTheGame: string[];
}

export interface Game {
  id: string;
  title: string;
  subtitle: string;
  format: GameFormat;
  status: GameStatus;
  league: LeagueCategory;
  venue: string; // e.g. "LMSYS Chatbot Arena", "Hugging Face Stadium", "Pier 48 San Francisco"
  date: string;
  readTime: string;
  author: {
    name: string;
    handle: string;
    title: string;
    avatar: string;
  };
  team1: ModelPlayer;
  team2: ModelPlayer;
  score1: number;
  score2: number;
  spread?: string; // e.g. "OAI -3.5 on HumanEval"
  mvp?: {
    modelName: string;
    title: string;
    statline: string;
  };
  recapSummary: string;
  boomerDesk?: BoomerAnchorTake; // Boomer "Overclock" Hayes Game Highlight Take
  liveUpdates?: PlayByPlayEvent[];
  benchmarkStats?: BenchmarkStat[];
  highlights?: HighlightClip[];
  pressQuotes?: PressConferenceQuote[];
  communityPoll?: {
    question: string;
    totalVotes: number;
    options: {
      label: string;
      votes: number;
      percentage: number;
    }[];
  };
}

export interface PowerRankEntry {
  rank: number;
  previousRank: number;
  model: ModelPlayer;
  trend: 'UP' | 'DOWN' | 'SAME';
  record: string;
  elo: number;
  analystTake: string;
  keyWin: string;
}

export interface TickerItem {
  id: string;
  tag: 'FINAL' | 'LIVE' | 'BREAKING' | 'UPCOMING' | 'SCOUTING REPORT';
  headline: string;
  subhead?: string;
  linkGameId?: string;
}
