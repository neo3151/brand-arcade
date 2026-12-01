# AISPN — The Worldwide Leader in AI Sports & Launch Coverage

> Every AI model launch, benchmark faceoff, and agent milestone covered like a Game 7.

## Key Features

1. **Center Desk & Live Sports Ticker**: Real-time breaking model drops, ticker marquee with live scores (SWE-bench Verified, MMLU-Pro, HumanEval, TTFT), and horizontal game slate carousel.
2. **Launch Day Live Blogs**: Quarter-by-quarter timeline (Opening Keynote, Architecture, Live Coding Demos, Pricing/Cap Space), Stephen A. Smith / analyst hot takes, live reaction likes, fan polls, and interactive play-by-play submission.
3. **Benchmark Recaps & Box Scores**: Head-to-Head stat sheets, MVP triple-doubles, salary-cap hits ($/MTok), highlight code clips, fumble/turnover replays, and post-game coach press conferences.
4. **Agent Season Roundups & Power Rankings**: Weekly power poll, division rankings (Frontier Heavyweights, Autonomous Coding, Open Source Cup, Reasoning Division), and Elo ratings.
5. **Publishing Workflow & Social Draft Generator**:
   - Templates for Launch Live Blogs and Benchmark Recaps.
   - 1-click social media generator for 𝕏/Twitter threads, Substack newsletters, LinkedIn executive recaps, and SportsCenter TV chyrons.
   - Instant feed publishing with confetti celebration.
6. **Backend Ranking System & GM Front Office**:
   - Model Registry & Database storing real evaluation benchmarks (SWE-bench Verified %, MATH 500, HumanEval, GPQA Diamond, LMSYS Arena Elo, throughput, token pricing).
   - Ingestion pipeline pulling live data from LMSYS Arena, SWE-bench Verified, and Artificial Analysis.
   - Multi-factor algorithm calculating weighted composite scores with customizable domain weight tuning.
   - Head-to-head match simulation generating complete box scores from verified statistics.
7. **Audio Broadcast Network & Voice of Boomer Hayes**:
   - Web Audio synthesizer generating the iconic brass SportsCenter jingle, stadium buzzer horns, referee whistles, and arena crowd cheers.
   - Speech Synthesis voiceover engine for Boomer "Overclock" Hayes with live on-air visualizer wave bars and one-click broadcast triggers across all game recaps and executive quotes.
8. **Tournament Brackets & 3D Interactive Trading Cards**:
   - 8-team single-elimination playoff brackets and divisional standings with actual Win-Loss records (`.923 Win Pct`, point differentials, streaks).
   - Two-sided 3D holographic collectible trading cards with click-to-flip rotation, recognizable lab logos, career benchmark stat sheets, and Boomer's scouting reports.
9. **Multi-Agent Editorial Bureau & Overseeing Agent (Commissioner Atlas)**:
   - **Commissioner Atlas (Overseeing Editor-in-Chief)** coordinates a specialized swarm of 4 autonomous sub-agents with strict 100% verified ground-truth enforcement.
   - **Radar Scout Bot**: Real live internet polling across Hugging Face Hub API, arXiv CS.AI RSS, and official lab announcements.
   - **Referee StatMaster**: Ground-truth benchmark verifier auditing every stat against published SWE-bench Verified and LMSYS Arena leaderboards.
   - **GameDay Beat Writer**: Synthesizes verified drops into sports recaps and box scores.
   - **Boomer Broadcast Desk**: Generates Boomer Hayes on-air audio scripts and chyrons.

## Development & Testing

```bash
cd espn-ai
npm install
npm run dev     # Frontend dev server on http://localhost:5173
npm run server  # Backend ranking API on http://localhost:3001
npm run build   # TypeScript check & production Vite build
npm test        # Vitest suite (24/24 tests passing)
```

## Backend API Endpoints

- `GET /api/rankings`: Returns dynamic power rankings based on current domain weights.
- `PUT /api/rankings/weights`: Adjust ranking weights (coding, reasoning, knowledge, arena, efficiency).
- `GET /api/models`: Model registry with all benchmark records and source citations.
- `POST /api/models`: Input new model prospect or edit actual benchmark evaluations.
- `POST /api/sync-sources`: Pulls latest evaluations from online leaderboards (LMSYS, SWE-bench).
- `POST /api/simulate-matchup`: Runs a head-to-head arena simulation between any two models.

