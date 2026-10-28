// Action portrait configuration for Topps-style illustrated model cards.
// Each model gets a signature on-field pose + team colorway, with authentic Topps/Fleer painted art.

export type ActionPose = 'throw' | 'sprint' | 'dunk' | 'stance';

export interface PortraitConfig {
  pose: ActionPose;
  position: string;
  cardRookieYear: string;
  palette: {
    sky: string;      // stadium sky glow (team color tint)
    accent: string;   // motion streaks, orb glow, rim light
    jersey: string;   // uniform color
    crowd: string;    // crowd bokeh tint
  };
  imageUrl?: string;  // high-resolution Topps/Fleer painted art asset
}

export const MODEL_PORTRAITS: Record<string, PortraitConfig> = {
  'claude-3-5-sonnet': {
    pose: 'throw',
    position: 'STARTING CODING QB • ARCHITECTURE SOTA',
    cardRookieYear: '2024 SOTA ROOKIE',
    palette: { sky: '#3a1d12', accent: '#F59E0B', jersey: '#CC6644', crowd: '#D97757' },
    imageUrl: '/cards/claude_35_sonnet_tech.jpg',
  },
  'gpt-4o': {
    pose: 'sprint',
    position: 'POINT GUARD • MULTIMODAL SPRINTER',
    cardRookieYear: '2024 ALL-PRO',
    palette: { sky: '#07251c', accent: '#34D399', jersey: '#10A37F', crowd: '#10A37F' },
    imageUrl: '/cards/gpt_4o_tech.jpg',
  },
  'deepseek-r1': {
    pose: 'dunk',
    position: 'POWER FORWARD • REASONING MVP',
    cardRookieYear: '2025 LOTTERY PICK',
    palette: { sky: '#0c1a4a', accent: '#93C5FD', jersey: '#1D4ED8', crowd: '#3B82F6' },
    imageUrl: '/cards/deepseek_r1_tech.jpg',
  },
  'deepseek-v3': {
    pose: 'sprint',
    position: 'SIXTH MAN • SALARY-CAP CHAMPION',
    cardRookieYear: '2024 CINDERELLA MVP',
    palette: { sky: '#0a1c42', accent: '#60A5FA', jersey: '#2563EB', crowd: '#2563EB' },
    imageUrl: '/cards/deepseek_v3_tech.jpg',
  },
  'openai-o1': {
    pose: 'stance',
    position: 'CENTER • DELIBERATION ANCHOR',
    cardRookieYear: '2024 ALL-STAR',
    palette: { sky: '#052e22', accent: '#34D399', jersey: '#059669', crowd: '#059669' },
    imageUrl: '/cards/openai_o1_tech.jpg',
  },
  'devin-cognition': {
    pose: 'throw',
    position: 'AUTONOMOUS CLOSER • SHELL ENGINE',
    cardRookieYear: '2024 GOLD GLOVE AGENT',
    palette: { sky: '#3a0f24', accent: '#F9A8D4', jersey: '#EC4899', crowd: '#EC4899' },
    imageUrl: '/cards/devin_tech.jpg',
  },
  'devin': {
    pose: 'throw',
    position: 'AUTONOMOUS CLOSER • SHELL ENGINE',
    cardRookieYear: '2024 GOLD GLOVE AGENT',
    palette: { sky: '#3a0f24', accent: '#F9A8D4', jersey: '#EC4899', crowd: '#EC4899' },
    imageUrl: '/cards/devin_tech.jpg',
  },
  'gemini-2-0-flash': {
    pose: 'sprint',
    position: 'WIDE RECEIVER • 185 TOK/S SPRINTER',
    cardRookieYear: '2024 SPEED CHAMPION',
    palette: { sky: '#062d47', accent: '#38BDF8', jersey: '#0284C7', crowd: '#0EA5E9' },
    imageUrl: '/cards/gemini_2_flash_tech.jpg',
  },
  'gemini-1-5-pro': {
    pose: 'dunk',
    position: 'FORWARD • LONG-CONTEXT AIR ATTACK',
    cardRookieYear: '2024 ALL-STAR',
    palette: { sky: '#122a52', accent: '#93C5FD', jersey: '#4285F4', crowd: '#4285F4' },
    imageUrl: '/cards/gemini_15_pro_tech.jpg',
  },
  'llama-3-1-405b': {
    pose: 'stance',
    position: 'DEFENSIVE TACKLE • 405B DENSE ENFORCER',
    cardRookieYear: '2024 OPEN WEIGHT MVP',
    palette: { sky: '#062244', accent: '#60A5FA', jersey: '#0081FB', crowd: '#0081FB' },
    imageUrl: '/cards/llama_31_405b_tech.jpg',
  },
  'qwen-2-5-coder-32b': {
    pose: 'throw',
    position: 'SLOT RECEIVER • CODE SPECIALIST',
    cardRookieYear: '2024 ALL-ROOKIE',
    palette: { sky: '#241052', accent: '#C4B5FD', jersey: '#8B5CF6', crowd: '#8B5CF6' },
    imageUrl: '/cards/qwen_25_coder_tech.jpg',
  },
  'cursor-claude': {
    pose: 'sprint',
    position: 'UTILITY BACK • IDE ACCELERATOR',
    cardRookieYear: '2024 ALL-ROOKIE',
    palette: { sky: '#0c1f45', accent: '#93C5FD', jersey: '#3B82F6', crowd: '#3B82F6' },
    imageUrl: '/cards/cursor_tech.jpg',
  },
  'cursor': {
    pose: 'sprint',
    position: 'UTILITY BACK • IDE ACCELERATOR',
    cardRookieYear: '2024 ALL-ROOKIE',
    palette: { sky: '#0c1f45', accent: '#93C5FD', jersey: '#3B82F6', crowd: '#3B82F6' },
    imageUrl: '/cards/cursor_tech.jpg',
  },
  'o3-reasoning': {
    pose: 'dunk',
    position: 'CENTER • GRANDMASTER AIR GAME',
    cardRookieYear: '2025 LOTTERY PICK',
    palette: { sky: '#04332a', accent: '#34D399', jersey: '#047857', crowd: '#059669' },
    imageUrl: '/cards/openai_o3_tech.jpg',
  },
  'openai-o3': {
    pose: 'dunk',
    position: 'CENTER • GRANDMASTER AIR GAME',
    cardRookieYear: '2025 LOTTERY PICK',
    palette: { sky: '#04332a', accent: '#34D399', jersey: '#047857', crowd: '#059669' },
    imageUrl: '/cards/openai_o3_tech.jpg',
  },
  'grok-3': {
    pose: 'throw',
    position: 'FRONTIER QUARTERBACK • COLOSSUS POWER',
    cardRookieYear: '2025 ALL-PRO',
    palette: { sky: '#08142b', accent: '#38BDF8', jersey: '#1E3A8A', crowd: '#2563EB' },
    imageUrl: '/cards/grok_3_tech.jpg',
  },
  'deepseek-v41-flash-1017': {
    pose: 'sprint',
    position: 'SUPERSONIC WIDE RECEIVER • SUB-SECOND BURST',
    cardRookieYear: '2025 SPEED DEMON',
    palette: { sky: '#081a38', accent: '#00D2FF', jersey: '#0284C7', crowd: '#0EA5E9' },
    imageUrl: '/cards/deepseek_v41_flash_1017_tech.jpg',
  },
  'flint': {
    pose: 'throw',
    position: 'RECURSIVE BASELINE ACE • SYMBOLIC INFERENCE',
    cardRookieYear: '2025 FIRST ROUNDER',
    palette: { sky: '#2e1208', accent: '#FB923C', jersey: '#EA580C', crowd: '#C2410C' },
    imageUrl: '/cards/flint_tech.jpg',
  },
};

const DEFAULT_PORTRAIT: PortraitConfig = {
  pose: 'sprint',
  position: 'FRONTIER STARTER • SOTA CONTENDER',
  cardRookieYear: '2024 ALL-STAR SELECTION',
  palette: { sky: '#1e1b3a', accent: '#F59E0B', jersey: '#CC0000', crowd: '#CC0000' },
  imageUrl: '/cards/claude_35_sonnet_tech.jpg',
};

export function getModelPortrait(modelIdOrName: string): PortraitConfig {
  const norm = modelIdOrName.toLowerCase().replace(/[\s_.]+/g, '-');
  if (MODEL_PORTRAITS[norm]) return MODEL_PORTRAITS[norm];
  for (const key of Object.keys(MODEL_PORTRAITS)) {
    if (norm.includes(key) || key.includes(norm)) return MODEL_PORTRAITS[key];
  }
  return DEFAULT_PORTRAIT;
}
