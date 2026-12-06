const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const games = [
  'blockblast', 'solitaire', 'sudoku', 'nonogram', 'minesweeper',
  'mahjong', 'codebreaker', 'wordsearch', 'spidersolitaire', 'spades'
];
const context = {};
vm.runInNewContext(
  fs.readFileSync(path.join(root, 'assets/arcade-how-to-play.js'), 'utf8'),
  context,
  { filename: 'arcade-how-to-play.js' }
);

const guides = context.ArcadeHowToPlay.GUIDES;
assert.deepEqual(Object.keys(guides).sort(), games.slice().sort(), 'every game has a guide');
for (const game of games) {
  const guide = guides[game];
  assert.ok(guide.title && guide.goal && guide.tip, `${game} guide has a title, goal, and tip`);
  assert.ok(Array.isArray(guide.steps) && guide.steps.length >= 2, `${game} guide has clear steps`);
  const page = fs.readFileSync(path.join(root, game, 'game.html'), 'utf8');
  assert.match(page, /assets\/arcade-how-to-play\.js/, `${game} game page loads the help sheet`);
  const menu = fs.readFileSync(path.join(root, game, 'index.html'), 'utf8');
  assert.match(menu, /continue|resume/i, `${game} menu offers an active-game return path`);
  const progress = fs.readFileSync(path.join(root, game, 'js/progress.js'), 'utf8');
  assert.match(progress, /saveActiveGame/i, `${game} persists active game state`);
}

console.log('arcade-how-to-play: all ten games have an in-game guide');
