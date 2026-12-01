import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { ModelPlayer } from '../types';
import { INITIAL_LEAGUE_STANDINGS } from '../data/tournamentData';
import { getModelLogo } from '../data/modelLogos';
import { getModelPortrait } from '../data/modelPortraits';
import { ModelActionPortrait } from './ModelActionPortrait';
import { toPng } from 'html-to-image';
import { sfx, boomerVoice } from '../utils/audioBroadcast';
import {
  Download,
  RotateCw,
  Sparkles,
  Check,
  Volume2,
  Trophy,
  Palette,
  Layers,
  PackageOpen,
  Sliders,
  Search,
  Cpu,
  PlusCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface StatCardGeneratorProps {
  initialModel?: ModelPlayer;
}

export type CardTheme = 'gold' | 'obsidian' | 'emerald' | 'vintage';

export interface BridgedCard {
  id: string;
  name: string;
  developer: string;
  role: string;
  sport: string;
  uniform: string;
  tech_specialty: string;
  colorway: string;
  accent_color: string;
  stats: Record<string, number>;
  image: string;
  image_url?: string;
  card_number?: number;
}

export type CardRarity = 'BASE CHROME' | 'CYBER REFRACTOR' | '1/1 SUPERFRACTOR';

interface PulledPackCard {
  card: BridgedCard;
  rarity: CardRarity;
  serial: string;
}

interface BinderEntry {
  count: number;
  bestRarity: CardRarity;
}

const RARITY_RANK: Record<CardRarity, number> = {
  'BASE CHROME': 1,
  'CYBER REFRACTOR': 2,
  '1/1 SUPERFRACTOR': 3,
};

const API_BASE = 'http://localhost:3001';

function FadeInCardImg({
  src,
  alt,
  className,
  loading = 'eager',
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) return null;

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className || ''} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

export const StatCardGenerator = ({
  initialModel,
}: StatCardGeneratorProps) => {
  const [subTab, setSubTab] = useState<'roster' | 'pack' | 'studio'>('roster');

  // Bridged cards from scratch/aispn
  const [bridgedCards, setBridgedCards] = useState<BridgedCard[]>([]);
  const [sportFilter, setSportFilter] = useState<string>('all');
  const [rosterSearch, setRosterSearch] = useState<string>('');
  const [curateName, setCurateName] = useState<string>('');
  const [curateDev, setCurateDev] = useState<string>('');
  const [isCurating, setIsCurating] = useState<boolean>(false);
  const [curateStatus, setCurateStatus] = useState<string | null>(null);

  // Booster Pack & Binder state (Phase 2 + Cloud Vault Sync for all visitors)
  const [isRipping, setIsRipping] = useState<boolean>(false);
  const [packPulls, setPackPulls] = useState<PulledPackCard[]>([]);
  const [packsOpened, setPacksOpened] = useState<number>(() => {
    return Number(localStorage.getItem('aispn_packs_opened') || '0');
  });
  const [binder, setBinder] = useState<Record<string, BinderEntry>>(() => {
    try {
      const saved = localStorage.getItem('aispn_card_binder');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persistent Visitor Cloud Vault ID (URL ?vault=... -> localStorage -> Cookie -> Auto-Generated)
  const [vaultId, setVaultId] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = (params.get('vault') || '').replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase();
      if (fromUrl.length >= 3) {
        localStorage.setItem('aispn_vault_id', fromUrl);
        document.cookie = `aispn_vault_id=${fromUrl}; path=/; max-age=31536000; SameSite=Lax`;
        return fromUrl;
      }
      const fromStorage = (localStorage.getItem('aispn_vault_id') || '').replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase();
      if (fromStorage.length >= 3) return fromStorage;
      const cookieMatch = document.cookie.match(/(?:^|;\s*)aispn_vault_id=([A-Z0-9_-]{3,32})/);
      if (cookieMatch && cookieMatch[1]) {
        localStorage.setItem('aispn_vault_id', cookieMatch[1]);
        return cookieMatch[1];
      }
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = 'VAULT-';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      localStorage.setItem('aispn_vault_id', code);
      document.cookie = `aispn_vault_id=${code}; path=/; max-age=31536000; SameSite=Lax`;
      return code;
    } catch {
      return 'VAULT-GUEST1';
    }
  });
  const [vaultInput, setVaultInput] = useState<string>(vaultId);
  const [cloudStatus, setCloudStatus] = useState<'syncing' | 'synced' | 'local'>('syncing');
  const [vaultNotice, setVaultNotice] = useState<string | null>(null);
  const [globalStats, setGlobalStats] = useState<{
    totalPacksGlobal: number;
    totalSuperfractorsGlobal: number;
    totalCollectors: number;
    recentPulls: Array<{ vaultTag: string; cardName: string; rarity: string; serial: string; timestamp: string }>;
  }>({
    totalPacksGlobal: 0,
    totalSuperfractorsGlobal: 0,
    totalCollectors: 0,
    recentPulls: [],
  });

  // Preset models for quick generation (all 15 frontier models)
  const presetModels = [
    {
      name: 'Claude 3.5 Sonnet',
      org: 'Anthropic',
      version: 'Oct 2024 Upgrade',
      division: 'Frontier Heavyweights',
      swe: 49.0,
      math: 78.3,
      humanEval: 93.7,
      gpqa: 65.0,
      elo: 1324,
      speed: 75,
      price: '$15.00',
      record: '24-2',
      quote: 'Claude 3.5 Sonnet demonstrates that we can make models that are radically better at coding without having to blow up compute budgets.',
      speaker: 'Dario Amodei (CEO, Anthropic)',
    },
    {
      name: 'DeepSeek R1',
      org: 'DeepSeek AI',
      version: 'Reasoning SOTA',
      division: 'Reasoning & Math',
      swe: 49.2,
      math: 97.3,
      humanEval: 92.5,
      gpqa: 71.5,
      elo: 1358,
      speed: 45,
      price: '$2.19',
      record: '21-2',
      quote: 'R1 demonstrates that reasoning capabilities can be incentivized purely through reinforcement learning without supervised fine-tuning.',
      speaker: 'Liang Wenfeng (CEO, DeepSeek)',
    },
    {
      name: 'OpenAI o3',
      org: 'OpenAI',
      version: 'Frontier Verifier',
      division: 'Reasoning & Math',
      swe: 71.7,
      math: 98.4,
      humanEval: 96.8,
      gpqa: 87.7,
      elo: 1385,
      speed: 52,
      price: '$60.00',
      record: '26-1',
      quote: 'With o3, test-time compute verification reaches grandmaster-level algorithmic and scientific synthesis.',
      speaker: 'Sam Altman (CEO, OpenAI)',
    },
    {
      name: 'Grok 3',
      org: 'xAI',
      version: 'Colossus 100k-GPU',
      division: 'Frontier Heavyweights',
      swe: 58.5,
      math: 95.8,
      humanEval: 94.6,
      gpqa: 79.2,
      elo: 1402,
      speed: 118,
      price: '$15.00',
      record: '23-2',
      quote: 'Trained on 100,000 H100 GPUs in the Colossus supercluster, Grok 3 is engineered for maximum truth-seeking reasoning.',
      speaker: 'Elon Musk (Founder, xAI)',
    },
    {
      name: 'GPT-4o (Omni)',
      org: 'OpenAI',
      version: 'Aug 2024 Release',
      division: 'Frontier Heavyweights',
      swe: 38.8,
      math: 74.6,
      humanEval: 90.2,
      gpqa: 53.6,
      elo: 1308,
      speed: 112,
      price: '$10.00',
      record: '22-4',
      quote: 'It feels like AI from the movies... The latency makes interacting with it feel completely natural.',
      speaker: 'Sam Altman (CEO, OpenAI)',
    },
    {
      name: 'OpenAI o1',
      org: 'OpenAI',
      version: 'Deliberation RL',
      division: 'Reasoning & Math',
      swe: 48.9,
      math: 96.4,
      humanEval: 92.4,
      gpqa: 75.7,
      elo: 1342,
      speed: 38,
      price: '$60.00',
      record: '20-3',
      quote: 'We spent years on pre-training scaling. Now we have found an entirely new paradigm: scaling compute at test-time.',
      speaker: 'Sam Altman (CEO, OpenAI)',
    },
    {
      name: 'DeepSeek V3',
      org: 'DeepSeek AI',
      version: '671B MoE / MLA',
      division: 'Open Source Cup',
      swe: 42.0,
      math: 90.2,
      humanEval: 89.6,
      gpqa: 59.1,
      elo: 1298,
      speed: 62,
      price: '$0.28',
      record: '19-5',
      quote: 'By combining Multi-Head Latent Attention with DualPipe, we trained a 671B frontier model for less than $6 million.',
      speaker: 'Liang Wenfeng (CEO, DeepSeek)',
    },
    {
      name: 'Devin',
      org: 'Cognition AI',
      version: 'v2.1 Autonomous Engine',
      division: 'Autonomous Coding',
      swe: 89.4,
      math: 88.0,
      humanEval: 95.0,
      gpqa: 64.0,
      elo: 1315,
      speed: 50,
      price: '$15.00',
      record: '16-3',
      quote: 'Devin is an autonomous teammate that can plan, execute code across repositories in real sandboxes, and self-heal failed unit tests.',
      speaker: 'Scott Wu (CEO, Cognition)',
    },
    {
      name: 'Gemini 2.0 Flash',
      org: 'Google DeepMind',
      version: 'High-Throughput SOTA',
      division: 'Edge & Local',
      swe: 41.2,
      math: 82.0,
      humanEval: 89.8,
      gpqa: 56.0,
      elo: 1302,
      speed: 185,
      price: '$0.40',
      record: '17-4',
      quote: 'Built from the ground up for high-speed streaming multimodality with sub-200ms latency.',
      speaker: 'Demis Hassabis (CEO, DeepMind)',
    },
    {
      name: 'Gemini 1.5 Pro',
      org: 'Google DeepMind',
      version: '2M Long-Context',
      division: 'Frontier Heavyweights',
      swe: 37.0,
      math: 67.7,
      humanEval: 84.1,
      gpqa: 58.5,
      elo: 1289,
      speed: 68,
      price: '$10.50',
      record: '18-6',
      quote: 'With a 2-million token context window, entire codebases and hours of video can be reasoned over in a single pass.',
      speaker: 'Demis Hassabis (CEO, DeepMind)',
    },
    {
      name: 'Llama 3.1 405B',
      org: 'Meta AI',
      version: 'FP16 Dense Flagship',
      division: 'Open Source Cup',
      swe: 38.0,
      math: 73.8,
      humanEval: 89.0,
      gpqa: 51.1,
      elo: 1276,
      speed: 28,
      price: '$3.00',
      record: '17-7',
      quote: 'Open source AI is the path forward. Llama 3.1 405B showed open weights can compete at the very top.',
      speaker: 'Mark Zuckerberg (CEO, Meta)',
    },
    {
      name: 'Qwen 2.5 Coder 32B',
      org: 'Alibaba Cloud',
      version: '32B AST Specialist',
      division: 'Autonomous Coding',
      swe: 35.8,
      math: 84.2,
      humanEval: 92.7,
      gpqa: 48.0,
      elo: 1262,
      speed: 92,
      price: '$0.40',
      record: '15-8',
      quote: 'Open-weight 32B coding specialist rivaling proprietary giants across 40+ programming languages.',
      speaker: 'Qwen Team (Alibaba Cloud)',
    },
    {
      name: 'Cursor',
      org: 'Anysphere',
      version: 'Predictive Diff Engine',
      division: 'Autonomous Coding',
      swe: 62.4,
      math: 86.0,
      humanEval: 95.2,
      gpqa: 66.0,
      elo: 1340,
      speed: 165,
      price: '$5.00',
      record: '21-3',
      quote: 'Speculative multi-file edits and shadow workspace verification let developers move at the speed of thought.',
      speaker: 'Michael Truell (CEO, Anysphere)',
    },
    {
      name: 'Deepseek V4.1 Flash 1017',
      org: 'DeepSeek AI',
      version: 'Supersonic Flash 1017',
      division: 'Edge & Local',
      swe: 51.4,
      math: 92.8,
      humanEval: 93.2,
      gpqa: 68.4,
      elo: 1336,
      speed: 240,
      price: '$0.25',
      record: '18-3',
      quote: 'Sub-second Flash token decoding meets frontier-grade mathematical precision.',
      speaker: 'DeepSeek Engineering',
    },
    {
      name: 'Flint',
      org: 'RecursiveSI',
      version: 'Recursive Symbolic v1',
      division: 'Reasoning & Math',
      swe: 56.2,
      math: 94.5,
      humanEval: 94.8,
      gpqa: 74.0,
      elo: 1348,
      speed: 96,
      price: '$1.50',
      record: '19-2',
      quote: 'Recursive symbolic inference bridges neural intuition with formal verification on every rally.',
      speaker: 'RecursiveSI Research Lab',
    },
  ];

  // Fetch bridged cards from backend or static public/cards/cards.json
  const fetchBridgedCards = useCallback(async () => {
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocal) {
      try {
        const res = await fetch(`${API_BASE}/api/cards`);
        if (res.ok) {
          const data = await res.json();
          if (data.cards && data.cards.length > 0) {
            setBridgedCards(data.cards);
            return;
          }
        }
      } catch {
        // fallback to static JSON
      }
    }
    try {
      let staticRes = await fetch('./cards/cards.json');
      if (!staticRes.ok) {
        staticRes = await fetch('/cards/cards.json');
      }
      if (staticRes.ok) {
        const cards = await staticRes.json();
        setBridgedCards(cards);
      }
    } catch (e) {
      console.error('Failed to load bridged cards:', e);
    }
  }, []);

  useEffect(() => {
    fetchBridgedCards();
  }, [fetchBridgedCards]);

  // Merge the 15 painted cards with all 116 league contenders from INITIAL_LEAGUE_STANDINGS
  const allContenderCards: BridgedCard[] = useMemo(() => {
    const DIVISION_TO_SPORT: Record<string, { sport: string; role: string }> = {
      'Frontier Heavyweights': { sport: 'Football', role: 'Franchise Quarterback' },
      'Reasoning & Math': { sport: 'Basketball', role: 'Deep-Thinking Power Dunker' },
      'Open Source Giants': { sport: 'Football', role: 'Open-Weight Defensive Lineman' },
      'Autonomous Coding': { sport: 'Baseball', role: 'Autonomous Sandbox Closer' },
      'High-Speed Flash': { sport: 'Track & Field', role: 'Supersonic Token Sprinter' },
      'Local & Mobile Edge': { sport: 'Track & Field', role: 'Edge Neural Relay Runner' },
      'Enterprise & RAG': { sport: 'Hockey', role: 'Retrieval Goaltender Anchor' },
      'Multimodal Omnis': { sport: 'Tennis', role: 'Omni-Spectrum Baseline Ace' },
    };

    const normalizeSlug = (s: string) =>
      s.toLowerCase().replace(/[^a-z0-9]+/g, '').replace(/cognition|claude35|32b|tech/g, '');

    const paintedByNorm = new Map<string, BridgedCard>();
    for (const bc of bridgedCards) {
      const fname = (bc.image_url || bc.image || '').split('/').pop() || '';
      const cleanCard: BridgedCard = {
        ...bc,
        image_url: fname ? `./cards/${fname}` : undefined,
      };
      paintedByNorm.set(bc.id.toLowerCase(), cleanCard);
      paintedByNorm.set(normalizeSlug(bc.id), cleanCard);
      paintedByNorm.set(normalizeSlug(bc.name), cleanCard);
    }

    const usedPaintedIds = new Set<string>();
    const merged: BridgedCard[] = [];

    INITIAL_LEAGUE_STANDINGS.forEach((entry, idx) => {
      const m = entry.model;
      const painted =
        paintedByNorm.get(m.id.toLowerCase()) ||
        paintedByNorm.get(normalizeSlug(m.id)) ||
        paintedByNorm.get(normalizeSlug(m.name));

      if (painted && !usedPaintedIds.has(painted.id)) {
        usedPaintedIds.add(painted.id);
        merged.push({
          ...painted,
          card_number: idx + 1,
        });
      } else {
        const divMeta = DIVISION_TO_SPORT[entry.division] || {
          sport: 'Football',
          role: 'Frontier Contender',
        };
        const sweNum = parseFloat(entry.sweBench) || 40;
        const ovr = m.overallRating || 90;
        const codingStat = Math.min(99, Math.max(76, Math.round(52 + sweNum * 0.72)));
        const reasoningStat = Math.min(99, Math.max(78, ovr));
        const speedStat = Math.min(99, Math.max(75, Math.round(96 - (m.pricePerMOut || 5) * 0.4)));
        const efficiencyStat = Math.min(
          99,
          Math.max(76, Math.round(97 - Math.min(20, (m.pricePerMIn || 1) * 1.5)))
        );

        merged.push({
          id: m.id,
          name: m.name,
          developer: m.org,
          role: `${divMeta.role} (${m.version})`,
          sport: divMeta.sport,
          uniform: `${m.parameters || 'Dense Transformer'} • ${m.contextWindow || '128k'} Context Armor`,
          tech_specialty: `${entry.division} contender • ${entry.sweBench} SWE-bench • ${entry.arenaElo} Arena Elo (${entry.winPct} Win Pct, Streak ${entry.streak})`,
          colorway: entry.division.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          accent_color: m.logoColor || '#38bdf8',
          stats: {
            coding: codingStat,
            reasoning: reasoningStat,
            speed: speedStat,
            efficiency: efficiencyStat,
          },
          image: `assets/${m.id.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}_tech.jpg`,
          image_url: getModelPortrait(m.id).imageUrl,
          card_number: idx + 1,
        });
      }
    });

    // Append any painted cards not in INITIAL_LEAGUE_STANDINGS (e.g., openai-o3)
    for (const bc of bridgedCards) {
      if (!usedPaintedIds.has(bc.id)) {
        const fname = (bc.image_url || bc.image || '').split('/').pop() || '';
        merged.push({
          ...bc,
          image_url: fname ? `./cards/${fname}` : undefined,
          card_number: merged.length + 1,
        });
      }
    }

    return merged;
  }, [bridgedCards]);

  // All presets for Studio Quick-Load (15 flagship + remaining league contenders)
  const allPresets = useMemo(() => {
    const existingNames = new Set(presetModels.map((p) => p.name.toLowerCase()));
    const extra = INITIAL_LEAGUE_STANDINGS.filter(
      (s) => !existingNames.has(s.model.name.toLowerCase())
    ).map((s) => {
      const swe = parseFloat(s.sweBench) || 40.0;
      const ovr = s.model.overallRating || 90;
      return {
        name: s.model.name,
        org: s.model.org,
        version: s.model.version,
        division: s.division,
        swe,
        math: Math.min(98, Math.round((ovr - 8) * 10) / 10),
        humanEval: Math.min(97, Math.round((ovr - 4) * 10) / 10),
        gpqa: Math.min(88, Math.round((ovr - 24) * 10) / 10),
        elo: s.arenaElo,
        speed: Math.max(35, Math.round(140 - (s.model.pricePerMOut || 5) * 3)),
        price: `$${(s.model.pricePerMOut || 2.0).toFixed(2)}`,
        record: s.model.record || `${s.wins}-${s.losses}`,
        quote: `${s.model.name} (${s.model.parameters || 'Frontier Architecture'}) competes in the ${s.division} division with a ${s.winPct} win percentage and ${s.arenaElo} Arena Elo.`,
        speaker: `${s.model.org} Engineering Desk`,
      };
    });
    return [...presetModels, ...extra];
  }, []);

  // Generator Form State
  const [modelName, setModelName] = useState(initialModel?.name || presetModels[0].name);
  const [org, setOrg] = useState(initialModel?.org || presetModels[0].org);
  const [version, setVersion] = useState(initialModel?.version || presetModels[0].version);
  const [parameters, setParameters] = useState('Dense SOTA Checkpoint');
  const [contextWindow, setContextWindow] = useState('200,000 tokens');
  const [sweBench, setSweBench] = useState<number>(presetModels[0].swe);
  const [math500, setMath500] = useState<number>(presetModels[0].math);
  const [humanEval, setHumanEval] = useState<number>(presetModels[0].humanEval);
  const [arenaElo, setArenaElo] = useState<number>(presetModels[0].elo);
  const [speed, setSpeed] = useState<number>(presetModels[0].speed);
  const [priceOut, setPriceOut] = useState<string>(presetModels[0].price);
  const [record, setRecord] = useState<string>(presetModels[0].record);
  const [scoutingReport, setScoutingReport] = useState<string>(
    'Generational coding and reasoning franchise. Flawless multi-file syntax compilation with zero runtime fumbles under standardized Docker test harness.'
  );
  const [executiveQuote, setExecutiveQuote] = useState<string>(presetModels[0].quote);
  const [speaker, setSpeaker] = useState<string>(presetModels[0].speaker);
  const [serialNumber, setSerialNumber] = useState<string>('AISPN-2026-#001');

  // Topps Portrait and Position State
  const initialPortrait = getModelPortrait(initialModel?.name || presetModels[0].name);
  const [useCustomArt, setUseCustomArt] = useState<boolean>(false);
  const [cardImageUrl, setCardImageUrl] = useState<string>('');
  const [playerPosition, setPlayerPosition] = useState<string>(initialPortrait.position);

  // Customization State
  const [cardTheme, setCardTheme] = useState<CardTheme>('gold');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Card DOM References for PNG image extraction
  const cardFrontRef = useRef<HTMLDivElement>(null);
  const cardBackRef = useRef<HTMLDivElement>(null);

  // Auto-calculated Overall Rating (0 - 99 Sports Standard)
  const calcOvr = () => {
    const sweRating = Math.min(99, 72 + (sweBench / 50) * 25);
    const mathRating = Math.min(99, 70 + (math500 / 100) * 28);
    const eloRating = Math.min(99, 70 + ((arenaElo - 1200) / 160) * 28);
    const ovr = Math.round(sweRating * 0.40 + mathRating * 0.35 + eloRating * 0.25);
    return Math.min(99, Math.max(78, ovr));
  };
  const ovrRating = calcOvr();

  const cardTier =
    ovrRating >= 96 ? 'GOAT / SOTA' : ovrRating >= 92 ? 'FRONTIER ALL-STAR' : 'ROOKIE PROSPECT';

  const logo = getModelLogo(modelName || org);
  const activePortrait = getModelPortrait(modelName || org);

  // Switch to preset
  const handleSelectPreset = (preset: typeof presetModels[0]) => {
    const p = getModelPortrait(preset.name);
    setModelName(preset.name);
    setOrg(preset.org);
    setVersion(preset.version);
    setSweBench(preset.swe);
    setMath500(preset.math);
    setHumanEval(preset.humanEval);
    setArenaElo(preset.elo);
    setSpeed(preset.speed);
    setPriceOut(preset.price);
    setRecord(preset.record);
    setExecutiveQuote(preset.quote);
    setSpeaker(preset.speaker);
    setPlayerPosition(p.position);
    setUseCustomArt(false);
    setCardImageUrl('');
    sfx.playCardFlipSwoosh();
  };

  // Load a bridged card directly into Custom Card Studio
  const handleLoadBridgedCardIntoStudio = (card: BridgedCard, idx: number) => {
    const matchingPreset = allPresets.find(
      (p) => p.name.toLowerCase().includes(card.name.toLowerCase()) || card.name.toLowerCase().includes(p.name.toLowerCase())
    );
    if (matchingPreset) {
      handleSelectPreset(matchingPreset);
    } else {
      const coding = card.stats?.coding || 94;
      const reasoning = card.stats?.reasoning || 94;
      const spd = card.stats?.speed || 92;
      setModelName(card.name);
      setOrg(card.developer);
      setVersion(`${card.role} (${card.sport})`);
      setParameters(card.uniform);
      setSweBench(Math.round((coding - 35) * 10) / 10);
      setMath500(reasoning);
      setHumanEval(coding);
      setArenaElo(1200 + Math.round(((coding + reasoning + spd) / 3) * 1.8));
      setSpeed(spd);
      setPlayerPosition(`${card.role.toUpperCase()} • ${card.sport.toUpperCase()}`);
    }
    setScoutingReport(`${card.role} in ${card.sport}. Exoskeleton: ${card.uniform}. Tech Specialty: ${card.tech_specialty}.`);
    setSerialNumber(`AISPN-2026-#${String(idx + 1).padStart(3, '0')}`);
    if (card.image_url) {
      setCardImageUrl(card.image_url);
      setUseCustomArt(true);
    } else {
      setCardImageUrl('');
      setUseCustomArt(false);
    }
    setSubTab('studio');
    sfx.playCardFlipSwoosh();
  };

  // Trigger autonomous Python pipeline curation via backend bridge
  const handleCurateNewCard = async (manual: boolean) => {
    setIsCurating(true);
    setCurateStatus('Running AISPN Python Curation & Image Engine...');
    try {
      const payload = manual && curateName.trim()
        ? { name: curateName.trim(), developer: curateDev.trim() || 'Frontier Lab' }
        : {};
      const res = await fetch(`${API_BASE}/api/cards/curate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBridgedCards(data.cards || []);
        setCurateName('');
        setCurateDev('');
        setCurateStatus(`Curated & Bridged: ${data.card?.name} (${data.card?.role} • ${data.card?.sport})`);
        sfx.playCrowdCheer();
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      } else {
        setCurateStatus(`Pipeline Notice: ${data.error || 'Could not curate model'}`);
      }
    } catch (err: any) {
      setCurateStatus(`Bridge Error: ${err.message}`);
    } finally {
      setIsCurating(false);
      setTimeout(() => setCurateStatus(null), 6000);
    }
  };

  // Sync visitor binder with Cloud Vault API (./binder_api.php)
  const syncWithCloudVault = useCallback(
    async (
      targetVaultId: string,
      currentBinder: Record<string, BinderEntry>,
      currentPacks: number,
      mode: 'sync' | 'rip' = 'sync',
      newPulls: Array<{ cardName: string; rarity: string; serial: string }> = []
    ) => {
      try {
        setCloudStatus('syncing');
        const res = await fetch('./binder_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            vaultId: targetVaultId,
            mode,
            binder: currentBinder,
            packsOpened: currentPacks,
            newPulls,
          }),
        });
        if (!res.ok) throw new Error('Cloud endpoint unavailable');
        const data = await res.json();
        if (data && data.ok && data.vault) {
          const serverBinder: Record<string, BinderEntry> =
            data.vault.binder && typeof data.vault.binder === 'object' ? data.vault.binder : {};
          const serverPacks = Number(data.vault.packsOpened || 0);
          setBinder(serverBinder);
          setPacksOpened(serverPacks);
          localStorage.setItem('aispn_card_binder', JSON.stringify(serverBinder));
          localStorage.setItem('aispn_packs_opened', String(serverPacks));
          if (data.global) {
            setGlobalStats(data.global);
          }
          setCloudStatus('synced');
          return true;
        }
      } catch {
        setCloudStatus('local');
      }
      return false;
    },
    []
  );

  // Initial Cloud Vault sync on mount
  useEffect(() => {
    syncWithCloudVault(vaultId, binder, packsOpened, 'sync');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch or link to another Collector Vault Passcode across devices
  const handleSwitchVault = async (customCode?: string) => {
    const clean = (customCode ?? vaultInput).replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase().slice(0, 32);
    if (clean.length < 3) {
      setVaultNotice('Passcode must be at least 3 letters/numbers (e.g. SAM-VAULT)');
      setTimeout(() => setVaultNotice(null), 4000);
      return;
    }
    setVaultId(clean);
    setVaultInput(clean);
    localStorage.setItem('aispn_vault_id', clean);
    document.cookie = `aispn_vault_id=${clean}; path=/; max-age=31536000; SameSite=Lax`;

    // Fetch existing cloud vault first, then merge any local cards into it
    try {
      setCloudStatus('syncing');
      const getRes = await fetch(`./binder_api.php?vault=${encodeURIComponent(clean)}`);
      if (getRes.ok) {
        const getData = await getRes.json();
        if (getData?.ok && getData?.vault) {
          const cloudBinder: Record<string, BinderEntry> =
            getData.vault.binder && typeof getData.vault.binder === 'object' ? getData.vault.binder : {};
          const cloudPacks = Number(getData.vault.packsOpened || 0);
          // Merge local + cloud
          await syncWithCloudVault(clean, { ...cloudBinder, ...binder }, Math.max(cloudPacks, packsOpened), 'sync');
          setVaultNotice(`Synced & Merged Cloud Vault: ${clean}`);
          setTimeout(() => setVaultNotice(null), 4000);
          return;
        }
      }
    } catch {
      // fallback
    }
    await syncWithCloudVault(clean, binder, packsOpened, 'sync');
    setVaultNotice(`Active Vault Passcode set to: ${clean}`);
    setTimeout(() => setVaultNotice(null), 4000);
  };

  const handleCopySyncLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?vault=${encodeURIComponent(vaultId)}`;
    navigator.clipboard.writeText(url);
    setVaultNotice(`Copied Cross-Device Sync Link for ${vaultId}! Open on your phone or Mac to sync instantly.`);
    setTimeout(() => setVaultNotice(null), 5000);
  };

  // Rip a 3-Card Booster Pack across all league contenders
  const handleRipPack = () => {
    if (allContenderCards.length < 3 || isRipping) return;
    setIsRipping(true);
    sfx.playCardFlipSwoosh();

    setTimeout(() => {
      const shuffled = [...allContenderCards].sort(() => 0.5 - Math.random()).slice(0, 3);
      const pulls: PulledPackCard[] = shuffled.map((card) => {
        const roll = Math.random();
        const rarity: CardRarity =
          roll < 0.12 ? '1/1 SUPERFRACTOR' : roll < 0.45 ? 'CYBER REFRACTOR' : 'BASE CHROME';
        const serialNum =
          rarity === '1/1 SUPERFRACTOR'
            ? '001/001'
            : rarity === 'CYBER REFRACTOR'
            ? `${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')}/99`
            : `${String(Math.floor(Math.random() * 499) + 1).padStart(3, '0')}/500`;
        return { card, rarity, serial: serialNum };
      });

      setPackPulls(pulls);
      setIsRipping(false);

      const nextPacks = packsOpened + 1;
      setPacksOpened(nextPacks);
      localStorage.setItem('aispn_packs_opened', String(nextPacks));

      // Update collection binder in localStorage + Cloud Vault
      const nextBinder = { ...binder };
      for (const p of pulls) {
        const existing = nextBinder[p.card.id];
        if (!existing) {
          nextBinder[p.card.id] = { count: 1, bestRarity: p.rarity };
        } else {
          nextBinder[p.card.id] = {
            count: existing.count + 1,
            bestRarity:
              RARITY_RANK[p.rarity] > RARITY_RANK[existing.bestRarity]
                ? p.rarity
                : existing.bestRarity,
          };
        }
      }
      setBinder(nextBinder);
      localStorage.setItem('aispn_card_binder', JSON.stringify(nextBinder));

      syncWithCloudVault(
        vaultId,
        nextBinder,
        nextPacks,
        'rip',
        pulls.map((p) => ({
          cardName: p.card.name,
          rarity: p.rarity,
          serial: p.serial,
        }))
      );

      const hasSuper = pulls.some((p) => p.rarity === '1/1 SUPERFRACTOR');
      sfx.playCrowdCheer();
      confetti({
        particleCount: hasSuper ? 120 : 65,
        spread: hasSuper ? 95 : 65,
        origin: { y: 0.6 },
      });

      const topPull = [...pulls].sort((a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity])[0];
      if (topPull) {
        boomerVoice.speak(
          `Boomshakalaka! Pack rip reveals a ${topPull.rarity} ${topPull.card.name} — the ${topPull.card.role} out of ${topPull.card.developer}!`
        );
      }
    }, 380);
  };

  const handleFlipCard = () => {
    sfx.playCardFlipSwoosh();
    setIsFlipped(!isFlipped);
  };

  // High-Resolution PNG Image Export
  const handleDownloadImage = async (side: 'front' | 'back') => {
    const targetRef = side === 'front' ? cardFrontRef.current : cardBackRef.current;
    if (!targetRef) return;

    setIsExporting(true);
    try {
      const dataUrl = await toPng(targetRef, {
        pixelRatio: 3,
        quality: 0.98,
      });

      const link = document.createElement('a');
      link.download = `${modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-stat-card-${side}.png`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(`Downloaded ${side.toUpperCase()} card image!`);
      setTimeout(() => setExportSuccess(null), 2500);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      console.error('Failed to generate PNG card image:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Normalize sport category for filter pills
  const normalizeSport = (sport?: string) => (sport ? sport.split('/')[0].trim() : 'Other');
  const sportCounts = allContenderCards.reduce<Record<string, number>>((acc, c) => {
    const s = normalizeSport(c.sport);
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const paintedCount = allContenderCards.filter((c) => Boolean(c.image_url)).length;
  const collectedCount = Object.keys(binder).length;
  const collectedCards = allContenderCards.filter((c) => Boolean(binder[c.id]));

  const filteredRoster = allContenderCards.filter((c) => {
    const matchesSport =
      sportFilter === 'all' ||
      (sportFilter === 'collected'
        ? Boolean(binder[c.id])
        : sportFilter === 'painted'
        ? Boolean(c.image_url)
        : normalizeSport(c.sport) === sportFilter);
    const q = rosterSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.developer.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.tech_specialty.toLowerCase().includes(q);
    return matchesSport && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Studio Header Banner + Mode Switcher */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#211e2b] to-[#12141c] border-2 border-amber-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Trophy className="w-4 h-4" />
              <span>AISPN OFFICIAL TOPPS / FLEER ULTRA TRADING CARD VAULT & STUDIO</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Frontier Cyber-Athlete Trading Cards ({allContenderCards.length} League Contenders)
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Complete league trading card vault across all {allContenderCards.length} AI contenders ({paintedCount} painted Topps/Fleer oil-on-canvas editions + full cyber-athlete action portraits). Rip booster packs or customize & export 3x retina PNGs.
            </p>
          </div>

          {/* 3-Mode Navigation Switcher */}
          <div className="flex flex-wrap items-center gap-2 bg-[#0c0e16] p-1.5 rounded-xl border border-[#282c3e]">
            <button
              type="button"
              onClick={() => setSubTab('roster')}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                subTab === 'roster'
                  ? 'bg-[#CC0000] text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Card Roster ({allContenderCards.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('pack')}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                subTab === 'pack'
                  ? 'bg-amber-500 text-black shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <PackageOpen className="w-3.5 h-3.5" />
              <span>Rip Booster Pack ({collectedCount}/{allContenderCards.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('studio')}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                subTab === 'studio'
                  ? 'bg-sky-500 text-black shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Card Studio & PNG Export</span>
            </button>
          </div>
        </div>

        {exportSuccess && (
          <div className="mt-4 p-2.5 bg-emerald-950/70 border border-emerald-500/60 rounded-lg text-emerald-300 text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{exportSuccess}</span>
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* VIEW 1: FULL TRADING CARD ROSTER (ALL LEAGUE CONTENDERS)           */}
      {/* ================================================================== */}
      {subTab === 'roster' && (
        <div className="space-y-6">
          {/* Autonomous Python Curation Bridge Bar */}
          <div className="bg-[#11131c] border border-[#232738] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-['Oswald'] font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <span>Autonomous Pipeline Bridge</span>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">
                    CONNECTED
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 font-mono">
                  Curate a specific frontier model or auto-discover the next trending release via pipeline.py
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Model name (e.g. Claude 3.7 Sonnet)"
                value={curateName}
                onChange={(e) => setCurateName(e.target.value)}
                className="bg-[#0b0d14] border border-[#262a3d] rounded-lg px-3 py-1.5 text-xs text-white font-mono w-52 focus:outline-none focus:border-sky-500"
              />
              <input
                type="text"
                placeholder="Lab (e.g. Anthropic)"
                value={curateDev}
                onChange={(e) => setCurateDev(e.target.value)}
                className="bg-[#0b0d14] border border-[#262a3d] rounded-lg px-3 py-1.5 text-xs text-white font-mono w-36 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                disabled={isCurating || !curateName.trim()}
                onClick={() => handleCurateNewCard(true)}
                className="bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Card</span>
              </button>
              <button
                type="button"
                disabled={isCurating}
                onClick={() => handleCurateNewCard(false)}
                className="bg-[#1b1f2e] hover:bg-[#252a3f] border border-amber-500/40 text-amber-300 font-['Oswald'] text-xs uppercase font-bold tracking-wider px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isCurating ? 'Curating...' : 'Auto-Curate Next'}</span>
              </button>
            </div>
          </div>

          {curateStatus && (
            <div className="p-3 bg-sky-950/60 border border-sky-500/50 rounded-xl text-xs font-mono text-sky-300">
              ⚡ {curateStatus}
            </div>
          )}

          {/* Sport Filter Pills & Search */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSportFilter('collected')}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider border transition flex items-center space-x-1.5 ${
                  sportFilter === 'collected'
                    ? 'bg-amber-500 text-black border-amber-400 font-black shadow-lg shadow-amber-500/20'
                    : 'bg-[#1b1712] border-amber-500/40 text-amber-300 hover:bg-amber-500/20'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>My Collection ({collectedCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setSportFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider border transition ${
                  sportFilter === 'all'
                    ? 'bg-sky-500/20 border-sky-400 text-white shadow'
                    : 'bg-[#12141c] border-[#222535] text-gray-400 hover:text-white'
                }`}
              >
                All Contenders ({allContenderCards.length})
              </button>
              <button
                type="button"
                onClick={() => setSportFilter('painted')}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider border transition ${
                  sportFilter === 'painted'
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow'
                    : 'bg-[#12141c] border-[#222535] text-amber-400/90 hover:text-amber-300'
                }`}
              >
                ★ Painted Editions ({paintedCount})
              </button>
              {Object.entries(sportCounts).map(([sport, count]) => (
                <button
                  key={sport}
                  type="button"
                  onClick={() => setSportFilter(sport)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider border transition ${
                    sportFilter === sport
                      ? 'bg-sky-500/20 border-sky-400 text-white shadow'
                      : 'bg-[#12141c] border-[#222535] text-gray-400 hover:text-white'
                  }`}
                >
                  {sport} ({count})
                </button>
              ))}
            </div>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search all 117 contenders..."
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                className="w-full bg-[#12141c] border border-[#252838] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {/* All Contenders Card Grid or Empty State */}
          {filteredRoster.length === 0 ? (
            <div className="bg-[#10141f] border border-white/10 rounded-2xl p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Trophy className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-['Oswald'] font-bold text-white uppercase tracking-wider">
                  {sportFilter === 'collected'
                    ? 'No Cards In Your Collection Yet'
                    : 'No Contenders Found'}
                </h3>
                <p className="text-gray-400 text-xs max-w-md mx-auto">
                  {sportFilter === 'collected'
                    ? `You haven't opened any booster packs yet in vault "${vaultId}". Rip your first foil pack to claim 3 contender cards!`
                    : 'No AI contenders match your current search and sport filters. Try clearing the filter.'}
                </p>
              </div>
              {sportFilter === 'collected' ? (
                <button
                  type="button"
                  onClick={() => setSubTab('pack')}
                  className="bg-amber-500 hover:bg-amber-400 text-black font-['Oswald'] text-xs uppercase font-bold tracking-wider px-5 py-2.5 rounded-xl shadow-lg transition"
                >
                  ⚡ Rip Your First Booster Pack →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSportFilter('all');
                    setRosterSearch('');
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-5 py-2 rounded-xl transition"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRoster.map((card, idx) => {
              const imgSrc = card.image_url || (card.image ? `./cards/${card.image.replace('assets/', '')}` : '');
              const cardPortrait = getModelPortrait(card.id || card.name);
              const cardLogo = getModelLogo(card.id || card.name || card.developer);
              const cardOvr = Math.min(99, Math.max(82, card.stats?.reasoning || 92));
              const binderEntry = binder[card.id];
              return (
                <div
                  key={card.id}
                  className="bg-[#0c101a] border border-white/10 hover:border-sky-400/60 rounded-2xl overflow-hidden shadow-xl flex flex-col transition-all duration-200 hover:-translate-y-1 group"
                  style={{
                    boxShadow: `0 12px 32px rgba(0,0,0,0.65), 0 0 24px ${card.accent_color || '#00d2ff'}18`,
                  }}
                >
                  {/* 4:5 Portrait (Instant Stadium Vector Base + Painted Art Overlay) */}
                  <div className="relative aspect-[4/5] w-full bg-[#090c14] overflow-hidden shrink-0">
                    <ModelActionPortrait
                      pose={cardPortrait.pose}
                      palette={cardPortrait.palette}
                      logoUrl={cardLogo}
                      ovr={cardOvr}
                      className="w-full h-full"
                    />
                    {imgSrc && (
                      <FadeInCardImg
                        src={imgSrc}
                        alt={card.name}
                        loading={idx < 9 ? 'eager' : 'lazy'}
                        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md border border-white/20 text-white font-mono text-[10px] font-bold px-2.5 py-1 rounded">
                      #{String(card.card_number || idx + 1).padStart(2, '0')} // AISPN
                    </div>
                    <div
                      className="absolute top-3 right-3 text-black font-['Oswald'] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded shadow"
                      style={{ backgroundColor: card.accent_color || '#38bdf8' }}
                    >
                      {normalizeSport(card.sport)}
                    </div>
                    {binderEntry && (
                      <div className="absolute bottom-3 right-3 bg-black/85 backdrop-blur-md border border-amber-400/50 text-amber-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                        OWNED ×{binderEntry.count} • {binderEntry.bestRarity}
                      </div>
                    )}
                  </div>

                  {/* Card Info & Telemetry Bars */}
                  <div className="p-5 flex flex-col flex-1 bg-gradient-to-b from-[#0c101a] to-[#070910]">
                    <div
                      className="text-[11px] font-mono uppercase tracking-wider font-bold mb-0.5"
                      style={{ color: card.accent_color || '#38bdf8' }}
                    >
                      {card.developer}
                    </div>
                    <h3 className="font-['Oswald'] text-xl font-bold text-white tracking-wide">
                      {card.name}
                    </h3>
                    <div className="text-xs text-gray-400 font-medium mb-3">
                      {card.role} • <span className="text-gray-500">{card.uniform}</span>
                    </div>

                    <div
                      className="text-xs text-gray-300 bg-white/[0.03] p-2.5 rounded-lg mb-4 leading-relaxed"
                      style={{ borderLeft: `2px solid ${card.accent_color || '#38bdf8'}` }}
                    >
                      ⚡ {card.tech_specialty}
                    </div>

                    {/* 4 Telemetry Stat Bars */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-auto mb-4">
                      {Object.entries(card.stats || {})
                        .slice(0, 4)
                        .map(([k, v]) => (
                          <div key={k} className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono uppercase text-gray-400">
                              <span>{k.replace('_', ' ')}</span>
                              <span className="text-white font-bold">{v}</span>
                            </div>
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${v}%`,
                                  backgroundColor: card.accent_color || '#38bdf8',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>

                    {/* Action Bar: Boomer Voice + Load in Studio */}
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          boomerVoice.speak(
                            `${card.name} by ${card.developer}. ${card.role} in ${card.sport}. Wearing ${card.uniform}, powered by ${card.tech_specialty}.`
                          )
                        }
                        className="text-[11px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1.5 rounded-lg transition"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Scouting Audio</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLoadBridgedCardIntoStudio(card, idx)}
                        className="text-[11px] font-['Oswald'] uppercase font-bold tracking-wider text-white bg-[#1e2235] hover:bg-[#2a304a] border border-white/15 px-3 py-1.5 rounded-lg transition"
                      >
                        Customize & Export PNG →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* VIEW 2: RIP A BOOSTER PACK & COLLECTION BINDER (PHASE 2)           */}
      {/* ================================================================== */}
      {subTab === 'pack' && (
        <div className="space-y-8">
          {/* Cloud Binder Vault & Cross-Device Sync Bar (Works for every visitor) */}
          <div className="bg-[#111522] border border-emerald-500/35 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    cloudStatus === 'synced'
                      ? 'bg-emerald-400 animate-pulse'
                      : cloudStatus === 'syncing'
                      ? 'bg-amber-400 animate-ping'
                      : 'bg-sky-400'
                  }`}
                />
                <span className="font-['Oswald'] text-sm uppercase tracking-wider font-bold text-white">
                  Cloud Binder Vault // Active Passcode:{' '}
                  <span className="text-emerald-400 font-mono">{vaultId}</span>
                </span>
                <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded uppercase">
                  {cloudStatus === 'synced'
                    ? 'Cloud Synced'
                    : cloudStatus === 'syncing'
                    ? 'Syncing...'
                    : 'Local + Auto-Sync'}
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Every visitor gets a persistent Cloud Vault. Enter this same Passcode (or customize it, e.g.{' '}
                <span className="text-gray-200 font-mono">SAM-VAULT</span>) on your phone &amp; Mac to merge and sync your ripped cards across devices.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={vaultInput}
                onChange={(e) => setVaultInput(e.target.value.toUpperCase())}
                placeholder="Vault Passcode (e.g. SAM-VAULT)"
                className="bg-[#090c14] border border-white/15 rounded-lg px-3 py-1.5 text-xs font-mono text-emerald-300 uppercase w-44 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={() => handleSwitchVault()}
                className="bg-emerald-500 hover:bg-emerald-400 text-black font-['Oswald'] text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg transition shadow"
              >
                Sync / Link Vault
              </button>
              <button
                type="button"
                onClick={handleCopySyncLink}
                className="bg-[#1b2032] hover:bg-[#252c44] text-sky-300 border border-sky-500/30 font-mono text-xs font-bold px-3 py-1.5 rounded-lg transition"
              >
                Copy Sync Link 🔗
              </button>
            </div>
          </div>

          {vaultNotice && (
            <div className="p-3 bg-emerald-950/70 border border-emerald-400/50 rounded-xl text-xs font-mono text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{vaultNotice}</span>
            </div>
          )}

          {/* Binder Telemetry Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-[#12141c] border border-[#242738] rounded-xl p-4">
              <div className="text-2xl font-['Oswald'] font-black text-amber-400">
                {collectedCount} / {allContenderCards.length}
              </div>
              <div className="text-[11px] font-mono text-gray-400 uppercase mt-0.5">
                Your Unique Cards Unlocked
              </div>
            </div>
            <div className="bg-[#12141c] border border-[#242738] rounded-xl p-4">
              <div className="text-2xl font-['Oswald'] font-black text-sky-400">
                {packsOpened}
              </div>
              <div className="text-[11px] font-mono text-gray-400 uppercase mt-0.5">
                Your Booster Packs Ripped
              </div>
            </div>
            <div className="bg-[#12141c] border border-[#242738] rounded-xl p-4">
              <div className="text-2xl font-['Oswald'] font-black text-emerald-400">
                {Object.values(binder).filter((b) => b.bestRarity === '1/1 SUPERFRACTOR').length}
              </div>
              <div className="text-[11px] font-mono text-gray-400 uppercase mt-0.5">
                Your 1/1 Superfractors
              </div>
            </div>
            <div className="bg-[#12141c] border border-purple-500/30 rounded-xl p-4">
              <div className="text-2xl font-['Oswald'] font-black text-purple-400">
                {Math.max(globalStats.totalPacksGlobal, packsOpened)}
              </div>
              <div className="text-[11px] font-mono text-gray-400 uppercase mt-0.5">
                Global Community Packs Ripped
              </div>
            </div>
          </div>

          {globalStats.recentPulls && globalStats.recentPulls.length > 0 && (
            <div className="bg-[#0d1018] border border-white/10 rounded-xl p-3 flex items-center gap-3 overflow-x-auto text-xs font-mono">
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded uppercase font-bold shrink-0">
                ⚡ Live Collector Pulls
              </span>
              <div className="flex items-center gap-4 text-gray-300 whitespace-nowrap">
                {globalStats.recentPulls.slice(0, 6).map((rp, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5">
                    <span className="text-emerald-400 font-bold">[{rp.vaultTag}]</span>
                    <span>pulled</span>
                    <span
                      className={
                        rp.rarity === '1/1 SUPERFRACTOR'
                          ? 'text-amber-300 font-bold'
                          : 'text-sky-300 font-bold'
                      }
                    >
                      {rp.rarity}
                    </span>
                    <span className="text-white font-semibold">{rp.cardName}</span>
                    <span className="text-gray-500">({rp.serial})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Booster Pack Center Stage */}
          <div className="bg-[#0e111a] border border-sky-500/30 rounded-2xl p-8 text-center shadow-2xl">
            <div
              onClick={handleRipPack}
              className={`w-64 h-96 mx-auto rounded-2xl border-2 border-white/40 cursor-pointer flex flex-col items-center justify-center p-6 select-none transition-all duration-300 ${
                isRipping ? 'scale-90 rotate-3 opacity-80' : 'hover:scale-105 hover:-rotate-1'
              }`}
              style={{
                background:
                  'linear-gradient(135deg, #1e293b 0%, #0f172a 45%, #1d4ed8 80%, #06b6d4 100%)',
                boxShadow: '0 25px 60px rgba(0,0,0,0.85), 0 0 45px rgba(0, 210, 255, 0.35)',
              }}
            >
              <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-sky-300 mb-2">
                TOPPS PROJECT 2026 // FLEER ULTRA
              </div>
              <div className="font-['Oswald'] text-4xl font-black italic text-white tracking-wider drop-shadow">
                ⚡ AISPN
              </div>
              <div className="font-mono text-xs text-amber-300 font-bold tracking-widest mt-1">
                FRONTIER EDITION
              </div>
              <div className="mt-6 text-xs text-gray-200 font-mono space-y-1">
                <div>• 3 Contender Cyber Cards Inside</div>
                <div className="text-amber-300">• 12% Odds: 1/1 Superfractor</div>
                <div className="text-sky-300">• 33% Odds: Cyber Refractor</div>
              </div>
              <div className="mt-auto bg-sky-400 text-black font-['Oswald'] text-sm font-black uppercase tracking-wider px-5 py-2 rounded-full shadow-lg">
                {isRipping ? 'RIPPING FOIL...' : 'CLICK TO RIP PACK'}
              </div>
            </div>

            {/* Revealed 3-Card Pull Grid */}
            {packPulls.length > 0 && (
              <div className="mt-10 text-left">
                <div className="text-center font-['Oswald'] text-lg uppercase tracking-wider text-amber-400 font-bold mb-6">
                  ✨ Pack Reveal — Click Any Card to Load into Studio
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  {packPulls.map((pull, idx) => {
                    const imgSrc =
                      pull.card.image_url ||
                      (pull.card.image ? `./cards/${pull.card.image.replace('assets/', '')}` : '');
                    const pullPortrait = getModelPortrait(pull.card.id || pull.card.name);
                    const pullLogo = getModelLogo(pull.card.id || pull.card.name || pull.card.developer);
                    const pullOvr = Math.min(99, Math.max(82, pull.card.stats?.reasoning || 92));
                    const isSuper = pull.rarity === '1/1 SUPERFRACTOR';
                    const isRefractor = pull.rarity === 'CYBER REFRACTOR';
                    return (
                      <div
                        key={`${pull.card.id}-${idx}`}
                        onClick={() => handleLoadBridgedCardIntoStudio(pull.card, idx)}
                        className={`rounded-2xl p-4 cursor-pointer transition-all hover:-translate-y-1.5 ${
                          isSuper
                            ? 'bg-gradient-to-b from-amber-950/80 via-[#12141c] to-amber-950/50 border-2 border-amber-400 shadow-[0_0_35px_rgba(251,191,36,0.45)]'
                            : isRefractor
                            ? 'bg-gradient-to-b from-sky-950/70 via-[#12141c] to-purple-950/50 border-2 border-sky-400 shadow-[0_0_25px_rgba(56,189,248,0.3)]'
                            : 'bg-[#12141c] border border-white/15'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-2">
                          <span
                            className={
                              isSuper
                                ? 'text-amber-300'
                                : isRefractor
                                ? 'text-sky-300'
                                : 'text-gray-400'
                            }
                          >
                            ★ {pull.rarity}
                          </span>
                          <span className="text-gray-400">SERIAL #{pull.serial}</span>
                        </div>
                        <div className="aspect-[4/5] rounded-xl overflow-hidden bg-[#090c14] mb-3 relative">
                          <ModelActionPortrait
                            pose={pullPortrait.pose}
                            palette={pullPortrait.palette}
                            logoUrl={pullLogo}
                            ovr={pullOvr}
                            className="w-full h-full"
                          />
                          {imgSrc && (
                            <FadeInCardImg
                              src={imgSrc}
                              alt={pull.card.name}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          )}
                          {(isSuper || isRefractor) && (
                            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-sky-400/25 pointer-events-none mix-blend-screen" />
                          )}
                        </div>
                        <div className="text-[10px] font-mono uppercase text-amber-400">
                          {pull.card.developer}
                        </div>
                        <h4 className="font-['Oswald'] text-lg font-bold text-white">
                          {pull.card.name}
                        </h4>
                        <div className="text-xs text-gray-400">
                          {pull.card.role} • {pull.card.sport}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* YOUR BINDER VAULT: ALL RIPPED CARDS IN THIS PASSCODE         */}
          {/* ============================================================ */}
          <div className="bg-[#0b0e17] border border-amber-500/30 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center space-x-2 text-amber-400 font-['Oswald'] text-xs font-bold uppercase tracking-wider">
                  <Trophy className="w-4 h-4" />
                  <span>Official Collection Binder • Vault Passcode: <span className="font-mono text-emerald-400">{vaultId}</span></span>
                </div>
                <h3 className="text-2xl font-['Oswald'] font-black text-white tracking-wide mt-1">
                  Your Collection Binder ({collectedCount} of {allContenderCards.length} Unlocked)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Every card you rip is stored in your personal binder. Click any card below to load into the 3D Studio &amp; export high-res PNG.
                </p>
              </div>

              {collectedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSportFilter('collected');
                    setSubTab('roster');
                  }}
                  className="bg-[#191d2c] hover:bg-[#22273c] border border-amber-500/40 text-amber-300 font-['Oswald'] text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition flex items-center space-x-1.5 shadow"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Open Filtered Roster View ({collectedCount}) →</span>
                </button>
              )}
            </div>

            {collectedCards.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <PackageOpen className="w-6 h-6" />
                </div>
                <div className="text-white font-['Oswald'] text-lg font-bold tracking-wide uppercase">
                  Your Binder is Empty
                </div>
                <p className="text-gray-400 text-xs max-w-md mx-auto">
                  Click the blue foil pack above to rip your first 3 contender cards and add them to this binder!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {collectedCards.map((card, idx) => {
                  const bEntry = binder[card.id];
                  const imgSrc =
                    card.image_url ||
                    (card.image ? `./cards/${card.image.replace('assets/', '')}` : '');
                  const cardPortrait = getModelPortrait(card.id || card.name);
                  const cardLogo = getModelLogo(card.id || card.name || card.developer);
                  const cardOvr = Math.min(99, Math.max(82, card.stats?.reasoning || 92));
                  const isSuper = bEntry?.bestRarity === '1/1 SUPERFRACTOR';
                  const isRefractor = bEntry?.bestRarity === 'CYBER REFRACTOR';

                  return (
                    <div
                      key={card.id}
                      onClick={() => handleLoadBridgedCardIntoStudio(card, idx)}
                      className={`group rounded-xl p-2.5 cursor-pointer transition-all hover:-translate-y-1 relative ${
                        isSuper
                          ? 'bg-gradient-to-b from-amber-950/80 via-[#12141c] to-amber-950/40 border-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                          : isRefractor
                          ? 'bg-gradient-to-b from-sky-950/70 via-[#12141c] to-purple-950/40 border border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                          : 'bg-[#12141c] border border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="aspect-[4/5] rounded-lg overflow-hidden bg-[#090c14] relative mb-2">
                        <ModelActionPortrait
                          pose={cardPortrait.pose}
                          palette={cardPortrait.palette}
                          logoUrl={cardLogo}
                          ovr={cardOvr}
                          className="w-full h-full"
                        />
                        {imgSrc && (
                          <FadeInCardImg
                            src={imgSrc}
                            alt={card.name}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        {bEntry && (
                          <div className="absolute top-1.5 left-1.5 bg-black/85 backdrop-blur-sm border border-white/20 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">
                            ×{bEntry.count}
                          </div>
                        )}
                        <div
                          className={`absolute bottom-1.5 right-1.5 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded shadow ${
                            isSuper
                              ? 'bg-amber-400 text-black'
                              : isRefractor
                              ? 'bg-sky-400 text-black'
                              : 'bg-black/80 text-gray-300 border border-white/20'
                          }`}
                        >
                          {bEntry?.bestRarity === '1/1 SUPERFRACTOR'
                            ? '1/1'
                            : bEntry?.bestRarity === 'CYBER REFRACTOR'
                            ? 'REFRACTOR'
                            : 'CHROME'}
                        </div>
                      </div>
                      <div className="text-[9px] font-mono uppercase text-gray-400 truncate">
                        {card.developer}
                      </div>
                      <div className="font-['Oswald'] text-xs font-bold text-white truncate">
                        {card.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* VIEW 3: CUSTOM CARD STUDIO & 3X RETINA PNG EXPORTER                */}
      {/* ================================================================== */}
      {subTab === 'studio' && (
        <>
          {/* Preset Model Shelf (1-Click Fill — All League Contenders) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-gray-400">
              <span className="uppercase font-bold text-gray-300">
                Quick-Load Verified League Roster ({allPresets.length} Contenders):
              </span>
              <span>Scroll & click any contender to load benchmark stats & card art</span>
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
              {allPresets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-['Oswald'] font-bold uppercase tracking-wide flex items-center space-x-2 whitespace-nowrap transition shrink-0 ${
                    modelName === p.name
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300 shadow'
                      : 'bg-[#12141c] hover:bg-[#181a26] border-[#222535] text-gray-300'
                  }`}
                >
                  <img src={getModelLogo(p.name)} alt="" className="w-3.5 h-3.5 rounded object-contain" />
                  <span>{p.name}</span>
                  <span className="text-[10px] text-gray-500 font-mono">({p.record})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Studio Grid: Left 50% Controls & Customizer, Right 50% 3D Interactive Card Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: CARD CUSTOMIZER & BENCHMARK INPUTS */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#12141c] border border-[#242738] rounded-xl p-5 shadow-xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#202230]">
                  <div className="flex items-center space-x-2">
                    <Palette className="w-4 h-4 text-amber-400" />
                    <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                      1. Card Theme & Holographic Foil Edition
                    </h3>
                  </div>

                  {/* Theme Selector Pills */}
                  <div className="flex space-x-1.5 text-xs font-['Oswald'] uppercase font-bold">
                    {[
                      { id: 'gold', label: 'Gold Foil', color: 'text-amber-400' },
                      { id: 'obsidian', label: 'Cyber Obsidian', color: 'text-purple-400' },
                      { id: 'emerald', label: 'Emerald Speed', color: 'text-emerald-400' },
                      { id: 'vintage', label: '1990s Fleer', color: 'text-red-400' },
                    ].map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => {
                          setCardTheme(th.id as CardTheme);
                          sfx.playCardFlipSwoosh();
                        }}
                        className={`px-2.5 py-1 rounded transition ${
                          cardTheme === th.id
                            ? 'bg-[#CC0000] text-white shadow'
                            : 'bg-[#181a26] text-gray-400 hover:text-white border border-[#232637]'
                        }`}
                      >
                        <span className={th.color}>★</span> {th.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Model Vitals Form */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div>
                      <label className="block text-gray-400 mb-1">Model Name</label>
                      <input
                        type="text"
                        value={modelName}
                        onChange={(e) => setModelName(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Organization / Lab</label>
                      <input
                        type="text"
                        value={org}
                        onChange={(e) => setOrg(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Season Record</label>
                      <input
                        type="text"
                        value={record}
                        onChange={(e) => setRecord(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-amber-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Card Serial #</label>
                      <input
                        type="text"
                        value={serialNumber}
                        onChange={(e) => setSerialNumber(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Architecture / Parameters</label>
                      <input
                        type="text"
                        value={parameters}
                        onChange={(e) => setParameters(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Context Window</label>
                      <input
                        type="text"
                        value={contextWindow}
                        onChange={(e) => setContextWindow(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">
                        Custom Portrait URL <span className="text-gray-600">(optional — overrides action art)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="https://… leave empty for illustrated action portrait"
                        value={cardImageUrl}
                        onChange={(e) => {
                          setCardImageUrl(e.target.value);
                          setUseCustomArt(e.target.value.trim().length > 0);
                        }}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white placeholder-zinc-700"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1">Topps Banner Player Position</label>
                      <input
                        type="text"
                        value={playerPosition}
                        onChange={(e) => setPlayerPosition(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-amber-400 font-bold"
                      />
                    </div>
                  </div>

                  {/* Benchmark Numbers */}
                  <div className="pt-3 border-t border-[#1e202d]">
                    <span className="text-[11px] font-mono uppercase text-gray-400 font-bold block mb-2">
                      Verified Benchmark Metrics (Updates OVR Rating):
                    </span>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                      <div>
                        <label className="block text-gray-500 text-[10px] mb-0.5">SWE-BENCH %</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sweBench}
                          onChange={(e) => setSweBench(Number(e.target.value))}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-emerald-400 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 text-[10px] mb-0.5">MATH 500 %</label>
                        <input
                          type="number"
                          step="0.1"
                          value={math500}
                          onChange={(e) => setMath500(Number(e.target.value))}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-purple-400 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 text-[10px] mb-0.5">ARENA ELO</label>
                        <input
                          type="number"
                          value={arenaElo}
                          onChange={(e) => setArenaElo(Number(e.target.value))}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-amber-400 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 text-[10px] mb-0.5">SPEED (TOK/S)</label>
                        <input
                          type="number"
                          value={speed}
                          onChange={(e) => setSpeed(Number(e.target.value))}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-blue-400 font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Scouting Bio & Quote */}
                  <div className="pt-3 border-t border-[#1e202d] space-y-2 text-xs font-mono">
                    <div>
                      <label className="block text-gray-400 mb-1">Scouting Report / Film Study Take</label>
                      <textarea
                        rows={2}
                        value={scoutingReport}
                        onChange={(e) => setScoutingReport(e.target.value)}
                        className="w-full bg-[#0e1017] border border-[#252838] rounded p-2 text-xs text-gray-200"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-gray-400 mb-1">Quote Speaker</label>
                        <input
                          type="text"
                          value={speaker}
                          onChange={(e) => setSpeaker(e.target.value)}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 mb-1">Quote Text</label>
                        <input
                          type="text"
                          value={executiveQuote}
                          onChange={(e) => setExecutiveQuote(e.target.value)}
                          className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: 3D CARD PREVIEW & EXPORT ACTIONS */}
            <div className="lg:col-span-5 flex flex-col items-center space-y-4">
              {/* Card Action Strip */}
              <div className="w-full max-w-sm flex items-center justify-between text-xs font-mono text-gray-400 px-1">
                <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>LIVE CARD PREVIEW</span>
                </span>

                <button
                  type="button"
                  onClick={handleFlipCard}
                  className="bg-[#181a26] hover:bg-[#222538] text-white border border-[#2c3046] px-3 py-1 rounded flex items-center space-x-1.5 transition"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isFlipped ? 'rotate-180' : ''} transition-transform duration-500`} />
                  <span>Flip Card ↻</span>
                </button>
              </div>

              {/* 3D Flipping Card Container */}
              <div
                className="relative w-full max-w-sm h-[620px] rounded-2xl cursor-pointer select-none transition-transform duration-700 shadow-2xl"
                style={{
                  perspective: '1400px',
                }}
              >
                <div
                  onClick={handleFlipCard}
                  className="w-full h-full rounded-2xl transition-transform duration-700 shadow-2xl"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* FRONT SIDE */}
                  <div
                    ref={cardFrontRef}
                    className={`absolute inset-0 w-full h-full rounded-2xl p-3.5 flex flex-col justify-between overflow-hidden shadow-2xl ${
                      cardTheme === 'gold'
                        ? 'border-[6px] border-[#e8dfc8] bg-[#0c0d13]'
                        : cardTheme === 'obsidian'
                        ? 'border-[6px] border-[#a855f7] bg-[#0a0914]'
                        : cardTheme === 'emerald'
                        ? 'border-[6px] border-[#10b981] bg-[#090f0e]'
                        : 'border-[6px] border-[#dc2626] bg-[#0e0a0b]'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                  >
                    <div className="relative w-full h-[450px] rounded-xl overflow-hidden border border-[#2d2f3d] shadow-inner bg-black">
                      <ModelActionPortrait
                        pose={activePortrait.pose}
                        palette={activePortrait.palette}
                        logoUrl={logo}
                        ovr={ovrRating}
                        className="w-full h-full"
                      />
                      {((useCustomArt && cardImageUrl) || activePortrait.imageUrl) && (
                        <img
                          src={(useCustomArt && cardImageUrl) ? cardImageUrl : activePortrait.imageUrl}
                          alt={modelName}
                          className="absolute inset-0 w-full h-full object-cover object-center filter saturate-110 contrast-105"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                      )}

                      <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-amber-500/10 pointer-events-none" />

                      <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 shadow-lg">
                        <img src={logo} alt="" className="w-5 h-5 rounded object-contain shrink-0" />
                        <div>
                          <span className="font-['Oswald'] text-xs font-bold text-white uppercase tracking-wider block leading-none">
                            {org}
                          </span>
                          <span className="text-[9px] font-mono text-gray-300 block leading-none mt-0.5">
                            {version}
                          </span>
                        </div>
                      </div>

                      <div className="absolute top-3 right-3 flex flex-col items-end">
                        <div className="bg-gradient-to-r from-amber-600 to-amber-400 text-black font-['Oswald'] text-[11px] font-black px-2 py-0.5 rounded shadow-lg uppercase tracking-wide flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-black fill-black" />
                          <span>{cardTier}</span>
                        </div>

                        <div className="mt-1 bg-black/80 px-2 py-0.5 rounded border border-amber-500/40 text-amber-300 font-['Oswald'] font-black text-sm shadow">
                          {ovrRating} <span className="text-[10px] text-gray-400 font-normal">OVR</span>
                        </div>
                      </div>

                      <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded border border-white/20 text-white font-mono text-[11px] font-bold">
                        REC: <span className="text-emerald-400">{record}</span>
                      </div>
                    </div>

                    <div className="mt-2.5 bg-gradient-to-r from-[#1c1a26] via-[#2a2438] to-[#161420] border-2 border-amber-500/80 rounded-xl p-3 shadow-xl relative">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-['Oswald'] text-xl font-black text-white tracking-wide uppercase leading-tight drop-shadow">
                            {modelName}
                          </h3>
                          <div className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-tight mt-0.5">
                            {playerPosition}
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[9px] font-mono bg-black/60 text-gray-300 border border-white/10 px-2 py-0.5 rounded uppercase font-bold block">
                            TOPPS AISPN
                          </span>
                          <span className="text-[9px] font-mono text-gray-400 mt-0.5 block">
                            SERIES 2026
                          </span>
                        </div>
                      </div>

                      <div className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-gray-400">
                        <span className="text-emerald-400 font-bold">AISPN AUTHENTICATED</span>
                        <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                          Tap to Flip for Career Stats ↻
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* BACK SIDE */}
                  <div
                    ref={cardBackRef}
                    className="absolute inset-0 w-full h-full rounded-2xl p-4 flex flex-col justify-between border-[6px] border-[#e8dfc8] bg-[#14151e] shadow-2xl overflow-hidden"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b-2 border-amber-500/50">
                        <div className="flex items-center space-x-2">
                          <span className="bg-red-700 text-white font-['Oswald'] text-xs font-black px-2 py-0.5 rounded">
                            NO. 24
                          </span>
                          <h4 className="font-['Oswald'] text-base font-bold text-white uppercase">
                            {modelName}
                          </h4>
                        </div>
                        <span className="font-['Oswald'] text-xs font-bold text-amber-400 uppercase">
                          {org}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 py-2 text-[10px] font-mono text-center border-b border-[#242738]">
                        <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                          <span className="text-gray-500 block">PARAMS</span>
                          <span className="text-white font-bold">{parameters}</span>
                        </div>
                        <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                          <span className="text-gray-500 block">CONTEXT</span>
                          <span className="text-emerald-400 font-bold">{contextWindow}</span>
                        </div>
                        <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                          <span className="text-gray-500 block">CAP HIT</span>
                          <span className="text-amber-400 font-bold">{priceOut}/M</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#0d0f16] border border-[#242738] rounded-xl overflow-hidden my-2">
                      <div className="bg-[#171a26] px-3 py-1 text-[10px] font-mono text-gray-400 uppercase font-bold flex justify-between">
                        <span>Official Career Benchmark Stat Sheet</span>
                        <span className="text-emerald-400">VERIFIED</span>
                      </div>
                      <div className="p-2 space-y-1.5 text-xs font-mono">
                        <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                          <span className="text-gray-400">SWE-bench Verified (%):</span>
                          <span className="text-emerald-400 font-bold">{sweBench}%</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                          <span className="text-gray-400">HumanEval (0-shot):</span>
                          <span className="text-white font-bold">{humanEval}%</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                          <span className="text-gray-400">MATH 500:</span>
                          <span className="text-purple-400 font-bold">{math500}%</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                          <span className="text-gray-400">Arena Elo Rating:</span>
                          <span className="text-amber-400 font-bold">{arenaElo}</span>
                        </div>
                        <div className="flex justify-between py-0.5">
                          <span className="text-gray-400">Hardware Throughput:</span>
                          <span className="text-amber-400 font-bold">{speed} tok/s</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="bg-[#0e1017] border border-[#222434] p-2 rounded-lg space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-['Oswald'] font-bold uppercase text-amber-400">
                            Boomer Hayes Scouting Report:
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              boomerVoice.speak(scoutingReport);
                            }}
                            className="text-[10px] text-red-400 hover:text-white flex items-center gap-1 font-mono"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Listen</span>
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
                          {scoutingReport}
                        </p>
                      </div>

                      <div className="bg-[#0e1017] border border-[#222434] p-2 rounded-lg text-[11px] font-sans text-gray-300">
                        <span className="text-[10px] font-mono text-gray-500 block">{speaker}:</span>
                        <blockquote className="italic border-l border-red-500 pl-2 text-gray-200">
                          &quot;{executiveQuote}&quot;
                        </blockquote>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#222434] flex items-center justify-between text-[10px] font-mono text-gray-500">
                      <span>SERIAL: {serialNumber}</span>
                      <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                        Tap to Flip Front ↻
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Download Buttons Bar */}
              <div className="w-full max-w-sm grid grid-cols-2 gap-2 text-xs font-['Oswald'] font-bold uppercase tracking-wide">
                <button
                  onClick={() => handleDownloadImage('front')}
                  disabled={isExporting}
                  className="bg-[#1e202e] hover:bg-[#282c40] text-gray-200 border border-[#363a54] py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Download Front</span>
                </button>

                <button
                  onClick={() => handleDownloadImage('back')}
                  disabled={isExporting}
                  className="bg-[#1e202e] hover:bg-[#282c40] text-gray-200 border border-[#363a54] py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  <span>Download Back</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
