// Clean inline SVG emblems for recognizable trading cards and brackets
export const MODEL_LOGOS: Record<string, string> = {
  // Anthropic / Claude
  anthropic: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23CC6644'/><path d='M50 20 L58 42 L80 50 L58 58 L50 80 L42 58 L20 50 L42 42 Z' fill='white'/></svg>",
  'claude-3-5-sonnet': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23D97706'/><path d='M50 20 L58 42 L80 50 L58 58 L50 80 L42 58 L20 50 L42 42 Z' fill='white'/></svg>",

  // OpenAI
  openai: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%2310A37F'/><circle cx='50' cy='50' r='24' fill='none' stroke='white' stroke-width='8'/><circle cx='50' cy='32' r='8' fill='white'/><circle cx='66' cy='58' r='8' fill='white'/><circle cx='34' cy='58' r='8' fill='white'/></svg>",
  'gpt-4o': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%2310A37F'/><circle cx='50' cy='50' r='24' fill='none' stroke='white' stroke-width='8'/><circle cx='50' cy='32' r='8' fill='white'/><circle cx='66' cy='58' r='8' fill='white'/><circle cx='34' cy='58' r='8' fill='white'/></svg>",
  'openai-o1': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23059669'/><polygon points='50,18 78,50 50,82 22,50' fill='none' stroke='white' stroke-width='8'/><circle cx='50' cy='50' r='10' fill='white'/></svg>",
  'o3-reasoning': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23047857'/><polygon points='50,18 78,50 50,82 22,50' fill='none' stroke='%2334D399' stroke-width='8'/><circle cx='50' cy='50' r='12' fill='white'/></svg>",

  // DeepSeek
  deepseek: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%232563EB'/><path d='M25 55 Q 50 25 75 55 Q 50 85 25 55' fill='none' stroke='white' stroke-width='8'/><circle cx='60' cy='50' r='5' fill='white'/></svg>",
  'deepseek-v3': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%232563EB'/><path d='M25 55 Q 50 25 75 55 Q 50 85 25 55' fill='none' stroke='white' stroke-width='8'/><circle cx='60' cy='50' r='5' fill='white'/></svg>",
  'deepseek-r1': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%231D4ED8'/><path d='M25 55 Q 50 25 75 55 Q 50 85 25 55' fill='none' stroke='%2393C5FD' stroke-width='8'/><polygon points='50,30 58,45 50,60 42,45' fill='white'/></svg>",

  // Google DeepMind
  google: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%234285F4'/><path d='M50 15 C 50 35 35 50 15 50 C 35 50 50 65 50 85 C 50 65 65 50 85 50 C 65 50 50 35 50 15 Z' fill='white'/></svg>",
  'gemini-1-5-pro': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%234285F4'/><path d='M50 15 C 50 35 35 50 15 50 C 35 50 50 65 50 85 C 50 65 65 50 85 50 C 65 50 50 35 50 15 Z' fill='white'/></svg>",
  'gemini-2-0-flash': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230284C7'/><path d='M55 18 L30 52 L48 52 L42 82 L72 46 L52 46 Z' fill='white'/></svg>",

  // Meta
  meta: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230081FB'/><path d='M25 50 C 25 35 38 35 45 46 C 52 57 58 65 68 65 C 78 65 82 55 82 50 C 82 45 78 35 68 35 C 58 35 52 43 45 54 C 38 65 32 65 25 65 C 18 65 14 55 14 50' fill='none' stroke='white' stroke-width='8'/></svg>",
  'llama-3-1-405b': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230081FB'/><path d='M25 50 C 25 35 38 35 45 46 C 52 57 58 65 68 65 C 78 65 82 55 82 50 C 82 45 78 35 68 35 C 58 35 52 43 45 54 C 38 65 32 65 25 65 C 18 65 14 55 14 50' fill='none' stroke='white' stroke-width='8'/></svg>",

  // Cognition / Devin
  cognition: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23EC4899'/><path d='M30 35 L48 50 L30 65' fill='none' stroke='white' stroke-width='9' stroke-linecap='round'/><line x1='56' y1='65' x2='75' y2='65' stroke='white' stroke-width='9' stroke-linecap='round'/></svg>",
  'devin-cognition': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23EC4899'/><path d='M30 35 L48 50 L30 65' fill='none' stroke='white' stroke-width='9' stroke-linecap='round'/><line x1='56' y1='65' x2='75' y2='65' stroke='white' stroke-width='9' stroke-linecap='round'/></svg>",

  // Alibaba Qwen
  qwen: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%238B5CF6'/><polygon points='50,18 78,35 78,65 50,82 22,65 22,35' fill='none' stroke='white' stroke-width='7'/><circle cx='50' cy='50' r='10' fill='white'/></svg>",
  'qwen-2-5-coder-32b': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%238B5CF6'/><polygon points='50,18 78,35 78,65 50,82 22,65 22,35' fill='none' stroke='white' stroke-width='7'/><circle cx='50' cy='50' r='10' fill='white'/></svg>",

  // Cursor
  cursor: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%233B82F6'/><path d='M30 25 L75 50 L52 56 L42 75 Z' fill='white'/></svg>",
  'cursor-claude': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%233B82F6'/><path d='M30 25 L75 50 L52 56 L42 75 Z' fill='white'/></svg>",

  // Mistral
  mistral: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23F97316'/><path d='M20 75 L35 25 L50 60 L65 25 L80 75' fill='none' stroke='white' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/></svg>",
  'mistral-large-2': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23EA580C'/><path d='M20 75 L35 25 L50 60 L65 25 L80 75' fill='none' stroke='white' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/></svg>",
  'codestral-22b': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23D97706'/><path d='M25 40 L40 50 L25 60' fill='none' stroke='white' stroke-width='8'/><line x1='50' y1='60' x2='75' y2='60' stroke='white' stroke-width='8'/></svg>",

  // xAI / Grok
  xai: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23000000'/><line x1='25' y1='25' x2='75' y2='75' stroke='white' stroke-width='10' stroke-linecap='round'/><line x1='75' y1='25' x2='25' y2='75' stroke='%2338BDF8' stroke-width='10' stroke-linecap='round'/></svg>",
  'grok-3': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23050814'/><line x1='25' y1='25' x2='75' y2='75' stroke='white' stroke-width='10' stroke-linecap='round'/><line x1='75' y1='25' x2='25' y2='75' stroke='%2338BDF8' stroke-width='10' stroke-linecap='round'/></svg>",
  'grok-2': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230F172A'/><line x1='25' y1='25' x2='75' y2='75' stroke='white' stroke-width='9'/><line x1='75' y1='25' x2='25' y2='75' stroke='%2338BDF8' stroke-width='9'/></svg>",

  // Microsoft / Phi
  microsoft: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%2300A4EF'/><rect x='24' y='24' width='22' height='22' fill='%23F25022'/><rect x='54' y='24' width='22' height='22' fill='%237FBA00'/><rect x='24' y='54' width='22' height='22' fill='%2300A4EF'/><rect x='54' y='54' width='22' height='22' fill='%23FFB900'/></svg>",
  'phi-4': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230284C7'/><circle cx='50' cy='50' r='22' fill='none' stroke='white' stroke-width='8'/><line x1='50' y1='15' x2='50' y2='85' stroke='white' stroke-width='8'/></svg>",

  // Cohere
  cohere: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23106A43'/><circle cx='40' cy='45' r='18' fill='%23FF8070'/><circle cx='60' cy='55' r='18' fill='%2339594C'/></svg>",
  'command-r-plus': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23106A43'/><circle cx='40' cy='45' r='18' fill='%23FF8070'/><circle cx='60' cy='55' r='18' fill='%2339594C'/></svg>",

  // Nvidia
  nvidia: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%2376B900'/><path d='M25 50 C 25 32 36 28 50 28 C 64 28 75 35 75 50 C 75 62 65 72 50 72 C 38 72 32 65 32 50' fill='none' stroke='black' stroke-width='8'/></svg>",
  'nemotron-4-340b': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%2376B900'/><path d='M25 50 C 25 32 36 28 50 28 C 64 28 75 35 75 50 C 75 62 65 72 50 72 C 38 72 32 65 32 50' fill='none' stroke='black' stroke-width='8'/></svg>",

  // Flint
  flint: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%231E293B'/><polygon points='50,15 85,75 15,75' fill='%23F97316'/><circle cx='50' cy='55' r='12' fill='white'/></svg>",
  'openai-o3': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23047857'/><polygon points='50,18 78,50 50,82 22,50' fill='none' stroke='%2334D399' stroke-width='8'/><circle cx='50' cy='50' r='12' fill='white'/></svg>",
  'deepseek-v41-flash-1017': "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230284C7'/><path d='M55 18 L30 52 L48 52 L42 82 L72 46 L52 46 Z' fill='%2300D2FF'/></svg>",
};

export function getModelLogo(modelIdOrOrg: string): string {
  const normalized = modelIdOrOrg.toLowerCase().trim();
  if (MODEL_LOGOS[normalized]) return MODEL_LOGOS[normalized];

  
  if (normalized.includes('mistral') || normalized.includes('codestral')) {
    return MODEL_LOGOS['mistral'];
  }
  if (normalized.includes('grok') || normalized.includes('xai')) {
    return MODEL_LOGOS['grok-3'];
  }
  if (normalized.includes('phi') || normalized.includes('microsoft')) {
    return MODEL_LOGOS['phi-4'];
  }
  if (normalized.includes('cohere') || normalized.includes('command')) {
    return MODEL_LOGOS['cohere'];
  }
  if (normalized.includes('nvidia') || normalized.includes('nemotron')) {
    return MODEL_LOGOS['nvidia'];
  }
  if (normalized.includes('flint')) {
    return MODEL_LOGOS['flint'];
  }
  if (normalized.includes('claude') || normalized.includes('sonnet') || normalized.includes('anthropic')) {
    return MODEL_LOGOS['claude-3-5-sonnet'];
  }
  if (normalized.includes('o1') || normalized.includes('o3') || normalized.includes('reasoning')) {
    return MODEL_LOGOS['openai-o1'];
  }
  if (normalized.includes('gpt') || normalized.includes('openai')) {
    return MODEL_LOGOS['gpt-4o'];
  }
  if (normalized.includes('deepseek') || normalized.includes('r1')) {
    return MODEL_LOGOS['deepseek-r1'];
  }
  if (normalized.includes('gemini') || normalized.includes('google')) {
    return MODEL_LOGOS['gemini-1-5-pro'];
  }
  if (normalized.includes('llama') || normalized.includes('meta')) {
    return MODEL_LOGOS['llama-3-1-405b'];
  }
  if (normalized.includes('devin') || normalized.includes('cognition')) {
    return MODEL_LOGOS['devin-cognition'];
  }
  if (normalized.includes('qwen') || normalized.includes('alibaba')) {
    return MODEL_LOGOS['qwen-2-5-coder-32b'];
  }

  // Fallback generic sports emblem
  return "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23CC0000'/><text x='50' y='68' font-size='48' font-family='sans-serif' font-weight='900' fill='white' text-anchor='middle'>AI</text></svg>";
}
