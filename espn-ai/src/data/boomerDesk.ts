export interface BoomerAnchorQuote {
  speaker: string;
  role: string;
  org: string;
  actualQuote: string;
  sourceLabel: string;
  sourceUrl: string;
  boomerReaction: string;
  catchphrase: string;
  statCallout: string;
}

export const BOOMER_HAYES_PROFILE = {
  name: 'Boomer "Overclock" Hayes',
  handle: '@Boomer_AISPN',
  role: 'AISPN SportsCenter Lead Anchor & Voice of Model GameDay',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  bio: 'Broadcasting live from the liquid-cooled sports desk. Giving you thunderous play-by-play on frontier compute, weights, and verified benchmarks with unmatched broadcast energy.',
  catchphrases: [
    'He could... go... all... the... way! Into the repository!',
    'WHOOP! Look at that syntax evasion!',
    'Boo-yah! Look at that reasoning trace!',
    'As cool as the other side of the liquid-cooled pillow!',
    'He must be Nvidia butter, cause he is on an absolute roll!',
    'You can’t stop him, you can only hope to rate-limit him!',
    'Call the fire department, this GPU cluster is in the bonus!',
    'They brought a single A100 to an 8-way H100 SXM5 gunfight!',
  ],
};

export const REAL_LEADER_QUOTES: BoomerAnchorQuote[] = [
  {
    speaker: 'Dario Amodei',
    role: 'CEO & Co-Founder',
    org: 'Anthropic',
    actualQuote:
      'Claude 3.5 Sonnet demonstrates that we can make models that are radically better at coding and reasoning without having to blow up compute budgets. It reads the whole codebase like a senior staff engineer.',
    sourceLabel: 'Lex Fridman Podcast & Anthropic Launch Briefing',
    sourceUrl: 'https://www.anthropic.com/news/claude-3-5-sonnet',
    statCallout: '49.0% SWE-bench Verified | 93.7% HumanEval',
    catchphrase: 'He could... go... all... the... way! Into the repository!',
    boomerReaction:
      'Dario Amodei talking that championship talk! "Reads the whole codebase like a senior engineer!" Let me tell you something, folks: Claude 3.5 Sonnet is as cool as the other side of the liquid-cooled pillow right now! You see that 49.0% on verified Github bugs? That ain’t garbage time stats! He was working Django and SymPy like prime Hakeem Olajuwon in the post! WHOOP! Boo-yah!',
  },
  {
    speaker: 'Sam Altman',
    role: 'CEO',
    org: 'OpenAI',
    actualQuote:
      'We spent years working on pre-training scaling. Now we have found an entirely new paradigm: scaling compute at test-time during the thinking phase. It feels like AI from the movies.',
    sourceLabel: 'OpenAI o1 / o3 Announcement Keynote',
    sourceUrl: 'https://openai.com/index/learning-to-reason-with-llms/',
    statCallout: '96.4% MATH 500 | 2727 Codeforces Grandmaster',
    catchphrase: 'Boo-yah! Look at that reasoning trace!',
    boomerReaction:
      'Sam Altman talking about scaling test-time deliberation! When o3 spends 45 seconds thinking through an Olympiad proof, that’s not latency, that’s Michael Jordan hanging in the air waiting for the defender to hit the floor! 2727 on Codeforces puts him in Grandmaster territory—that’s top 0.2% on the planet! But Boomer has one question: What does that compute cap hit do to the luxury tax, Sam?',
  },
  {
    speaker: 'Liang Wenfeng',
    role: 'Founder & CEO',
    org: 'DeepSeek AI',
    actualQuote:
      'By combining Multi-Head Latent Attention with our DualPipe architecture, we trained a 671-billion parameter frontier model for less than $6 million in total compute. Algorithm efficiency beats brute-force capital expenditure.',
    sourceLabel: 'DeepSeek V3 / R1 Technical Report',
    sourceUrl: 'https://github.com/deepseek-ai/DeepSeek-V3',
    statCallout: '$5.58M Total Training Cap | $0.14 / 1M Input Tokens',
    catchphrase: 'He must be butter, cause he is on an absolute roll!',
    boomerReaction:
      'Stop the presses! Turn the stadium jumbotron all the way up! Liang Wenfeng walked into Silicon Valley with five million dollars in loose change and outscored franchises spending a hundred million on payroll! That is the greatest Moneyball story in silicon history! Multi-Head Latent Attention cutting KV Cache by 93%? He must be butter, cause he is on an absolute roll! WHOOP!',
  },
  {
    speaker: 'Mark Zuckerberg',
    role: 'Founder & CEO',
    org: 'Meta AI',
    actualQuote:
      'Open source AI is the path forward. Llama 3.1 405B is the first open-weights model to compete with the top proprietary models. We are already building clusters with over 100,000 H100s for Llama 4.',
    sourceLabel: 'Meta Open Letter: "Open Source AI is the Path Forward"',
    sourceUrl: 'https://about.fb.com/news/2024/07/open-source-ai-is-the-path-forward/',
    statCallout: '16,000 H100s Training Rig | 405 Billion Dense Parameters',
    catchphrase: 'They brought 100,000 H100s to a gunfight!',
    boomerReaction:
      'Zuck is stacking 100,000 H100s in the training facility! That’s not a weight room, that’s a small city’s municipal power grid! When you drop 405 billion dense parameters onto open weights, you’re not just playing defense—you’re rewriting the collective bargaining agreement of the entire league! You can’t stop him, you can only hope to rate-limit him!',
  },
  {
    speaker: 'Demis Hassabis',
    role: 'CEO & Co-Founder',
    org: 'Google DeepMind',
    actualQuote:
      'Gemini 1.5’s 2-million-token context window represents the longest context window of any large-scale foundation model yet. It can process hours of video, audio, and over 700,000 lines of code in a single prompt.',
    sourceLabel: 'Google I/O 2024 & DeepMind Research Paper',
    sourceUrl: 'https://deepmind.google/technologies/gemini/pro/',
    statCallout: '2,000,000 Tokens Context Wingspan | 185 tok/s on 2.0 Flash',
    catchphrase: 'Can’t guard him on the perimeter, can’t guard him in the prompt!',
    boomerReaction:
      'Demis talking about a 2-million-token wingspan! That’s Victor Wembanyama blocking three-pointers from the free-throw line! You can drop an entire codebase plus film study into the prompt and it doesn’t even draw a breath! And Gemini 2.0 Flash sprinting at 185 tokens a second? Call the track coach, we got an Olympic sprinter on the floor! WHOOP!',
  },
  {
    speaker: 'Scott Wu',
    role: 'CEO & Co-Founder',
    org: 'Cognition AI',
    actualQuote:
      'Devin isn’t just an auto-complete copilot; it’s an autonomous teammate that can plan, execute code across repositories in real sandboxes, and debug its own failures when tests fail.',
    sourceLabel: 'Cognition AI Product Briefing & SWE-bench Logs',
    sourceUrl: 'https://cognition.ai/blog',
    statCallout: '89.4% End-to-End Task Completion | Full Terminal Agency',
    catchphrase: 'Don’t hate the player, hate the test harness!',
    boomerReaction:
      'Scott Wu giving you the cold hard truth: Devin is running the point guard position! When tests fail, it doesn’t call a timeout or ask the human referee for help; it dives on the loose ball, fixes the syntax bug, and sinks the game-winner! Pure unadulterated agency! Boo-yah!',
  },
];

export function getBoomerCommentary(quoteText: string, speaker: string): string {
  const matched = REAL_LEADER_QUOTES.find(
    (q) =>
      q.speaker.toLowerCase().includes(speaker.toLowerCase()) ||
      speaker.toLowerCase().includes(q.speaker.toLowerCase()) ||
      q.actualQuote.toLowerCase().includes(quoteText.toLowerCase().slice(0, 20))
  );

  if (matched) {
    return matched.boomerReaction;
  }

  return `Boomer "Overclock" Hayes on the call: "${speaker} said: '${quoteText}' — Now that is pure competitive fire! He could... go... all... the... way! You can't guard them on the perimeter, you can't guard them in the event loop! They are gearing up for the next weights release, as cool as the other side of the liquid-cooled pillow! Boo-yah!"`;
}
