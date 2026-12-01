/**
 * Spades misdeal rule: every hand gets at least one spade.
 * Run: node tests/spades-redeal.test.js
 */
'use strict';

const assert = require('assert');

global.window = global;
require('../spades/js/cards.js');
require('../spades/js/spades-engine.js');

const SpadesEngine = global.SpadesEngine;

for (const isTwosWild of [false, true]) {
  for (let i = 0; i < 300; i++) {
    const engine = new SpadesEngine({ isTwosWild });
    engine.startNewHand();
    for (const p of engine.players) {
      assert.strictEqual(engine.hands[p].length, 13);
      assert.ok(engine.hands[p].some(c => c.isTrump(isTwosWild)), p + ' was dealt no spades');
    }
  }
}
console.log('✓ Every dealt hand holds a spade');

const realShuffle = global.shuffleDeck;
let shuffles = 0;
global.shuffleDeck = (deck) => {
  shuffles++;
  if (shuffles > 1) return realShuffle(deck);
  const spades = deck.filter(c => c.isTrump(false));
  const others = deck.filter(c => !c.isTrump(false));
  const stacked = [];
  for (let i = 0; i < 52; i++) {
    stacked.push(i % 4 !== 0 && spades.length ? spades.pop() : others.pop());
  }
  return stacked;
};
const engine = new SpadesEngine({ isTwosWild: false });
engine.startNewHand();
global.shuffleDeck = realShuffle;
assert.strictEqual(shuffles, 2);
assert.strictEqual(engine.redealCount, 1);
assert.strictEqual(engine.handNumber, 1);
assert.strictEqual(engine.phase, 'bidding');
assert.ok(engine.hands.south.some(c => c.isTrump(false)));
console.log('✓ A hand with no spades is redealt without advancing the hand number');

console.log('All Spades redeal tests PASSED');
