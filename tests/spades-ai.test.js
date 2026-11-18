/**
 * Spades AI Teammate & Difficulty Tiers Test Suite
 * Run: node tests/spades-ai.test.js
 */
'use strict';

const assert = require('assert');

// Mock browser window globals
global.window = global;

// Mock audio / localStorage if needed
function createMemoryStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); }
  };
}
global.localStorage = createMemoryStorage();

// Load Spades modules in order
require('../spades/js/cards.js');
require('../spades/js/spades-engine.js');
require('../spades/js/ai-player.js');

const Card = global.Card;
const SpadesEngine = global.SpadesEngine;
const AIPlayer = global.AIPlayer;

console.log('Testing Spades AI & Difficulty System...');

// -----------------------------------------------------------------------------
// 1. DIFFICULTY TIERS & CHARACTER INTEGRITY
// -----------------------------------------------------------------------------
assert.ok(AIPlayer.DIFFICULTY_TIERS, 'DIFFICULTY_TIERS should be defined');
assert.strictEqual(Object.keys(AIPlayer.DIFFICULTY_TIERS).length, 5, 'Should have exactly 5 difficulty tiers');

const tiers = AIPlayer.DIFFICULTY_TIERS;
assert.strictEqual(tiers[1].name, 'Rookies');
assert.strictEqual(tiers[1].west.name, 'Barnaby');
assert.strictEqual(tiers[1].east.name, 'Chester');
assert.strictEqual(tiers[1].mistakeRate, 0.35);

assert.strictEqual(tiers[2].name, 'Hustlers');
assert.strictEqual(tiers[2].west.name, 'Wild Wyatt');
assert.strictEqual(tiers[2].east.name, 'Dusty Dan');
assert.strictEqual(tiers[2].mistakeRate, 0.20);

assert.strictEqual(tiers[3].name, 'Card Sharks');
assert.strictEqual(tiers[3].west.name, 'Slick Vance');
assert.strictEqual(tiers[3].east.name, 'Roxy Ace');
assert.strictEqual(tiers[3].mistakeRate, 0.06);

assert.strictEqual(tiers[4].name, 'The Syndicate');
assert.strictEqual(tiers[4].west.name, 'Lord Sterling');
assert.strictEqual(tiers[4].east.name, 'Lady Raven');
assert.strictEqual(tiers[4].mistakeRate, 0.01);

assert.strictEqual(tiers[5].name, 'Grandmasters');
assert.strictEqual(tiers[5].west.name, 'GM Silas');
assert.strictEqual(tiers[5].east.name, 'Queen Vesper');
assert.strictEqual(tiers[5].mistakeRate, 0.00);

assert.ok(AIPlayer.PARTNER_PROFILE, 'PARTNER_PROFILE should be defined');
assert.strictEqual(AIPlayer.PARTNER_PROFILE.name, 'Sir Arthur');
assert.strictEqual(AIPlayer.PARTNER_PROFILE.avatar, '🎩');

console.log('✓ Difficulty tiers and character profiles verified');

// -----------------------------------------------------------------------------
// 2. BIDDING INTELLIGENCE
// -----------------------------------------------------------------------------
// Strong hand: Ace Spades, King Spades, Ace Hearts, King Hearts, Ace Clubs, etc.
const strongHand = [
  new Card('spades', 14),
  new Card('spades', 13),
  new Card('spades', 10),
  new Card('hearts', 14),
  new Card('hearts', 13),
  new Card('clubs', 14),
  new Card('diamonds', 4),
  new Card('diamonds', 5),
  new Card('diamonds', 6),
  new Card('hearts', 3),
  new Card('clubs', 3),
  new Card('clubs', 4),
  new Card('spades', 4)
];

const strongBid = AIPlayer.calculateBid(strongHand, false, null, null, 'north', 5);
assert.ok(strongBid >= 4 && strongBid <= 6, `Strong hand bid should be around 4-6, got ${strongBid}`);

// Nil Hand: No Aces, no Kings, low trumps, guarded cards
const safeNilHand = [
  new Card('spades', 3),
  new Card('spades', 4),
  new Card('hearts', 3),
  new Card('hearts', 4),
  new Card('hearts', 5),
  new Card('hearts', 6),
  new Card('clubs', 3),
  new Card('clubs', 4),
  new Card('clubs', 5),
  new Card('diamonds', 3),
  new Card('diamonds', 4),
  new Card('diamonds', 5),
  new Card('diamonds', 6)
];

const nilBid = AIPlayer.calculateBid(safeNilHand, false, null, null, 'north', 5);
assert.strictEqual(nilBid, 0, `Safe weak hand should bid Nil (0), got ${nilBid}`);

// Hand with an Ace should NEVER bid Nil
const unsafeNilHandWithAce = [...safeNilHand.slice(1), new Card('hearts', 14)];
const unsafeBid = AIPlayer.calculateBid(unsafeNilHandWithAce, false, null, null, 'north', 5);
assert.ok(unsafeBid > 0, `Hand with Ace should not bid Nil, got ${unsafeBid}`);

// Partner Nil Synergy: when partner bids Nil, teammate bids higher to cover/protect
const normalHand = [
  new Card('spades', 14),
  new Card('spades', 10),
  new Card('spades', 5),
  new Card('hearts', 14),
  new Card('hearts', 8),
  new Card('clubs', 10),
  new Card('clubs', 7),
  new Card('diamonds', 9),
  new Card('diamonds', 8),
  new Card('diamonds', 6),
  new Card('diamonds', 4),
  new Card('hearts', 4),
  new Card('clubs', 3)
];
const bidWithoutNilPartner = AIPlayer.calculateBid(normalHand, false, 3, null, 'north', 5);
const bidWithNilPartner = AIPlayer.calculateBid(normalHand, false, 0, null, 'north', 5);
assert.ok(bidWithNilPartner > bidWithoutNilPartner, `Bid with Nil partner (${bidWithNilPartner}) should be higher than normal (${bidWithoutNilPartner})`);

// 2's Wild Mode Bidding: Wild 2s count as supreme trumps
const wildTwosHand = [
  new Card('hearts', 2), // Supreme wild
  new Card('clubs', 2),  // Wild
  new Card('spades', 14),
  new Card('hearts', 4),
  new Card('clubs', 5),
  new Card('diamonds', 6)
];
const wildBid = AIPlayer.calculateBid(wildTwosHand, true, null, null, 'north', 5);
assert.ok(wildBid >= 3, `Hand with two wild 2s and Ace of Spades should bid at least 3 in 2s wild, got ${wildBid}`);

console.log('✓ Bidding intelligence, Nil safety, and partner synergy verified');

// -----------------------------------------------------------------------------
// 3. POSITIONAL CARD PLAY (1st, 2nd, 3rd, 4th Hand)
// -----------------------------------------------------------------------------
const engine = new SpadesEngine({ isTwosWild: false, targetScore: 500 });
engine.startNewHand();

// A. 1st Hand: Lead boss card (e.g. Ace of Hearts)
engine.spadesBroken = false;
engine.currentTrick = [];
engine.hands.north = [
  new Card('hearts', 14), // Ace Hearts (Boss)
  new Card('hearts', 5),
  new Card('spades', 10)
];
const leadPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(leadPlay.suit, 'hearts');
assert.strictEqual(leadPlay.value, 14);
assert.strictEqual(leadPlay._reason, 'Cashing Winner');
console.log('✓ 1st Hand: Cashing Boss Winner verified');

// B. 2nd Hand: "Second Hand Low" and "Covering Honor"
// If opponent (East) leads King of Clubs, North holding Ace and 4 of Clubs should cover honor with Ace
engine.currentTrick = [{ player: 'east', card: new Card('clubs', 13) }]; // Opponent led King
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('clubs', 14), // Ace
  new Card('clubs', 4)   // Low
];
const coverPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(coverPlay.value, 14, 'Should cover King honor with Ace');
assert.strictEqual(coverPlay._reason, 'Covering Honor');

// If opponent leads low (5 of Clubs), North should play second hand low
engine.currentTrick = [{ player: 'east', card: new Card('clubs', 5) }];
engine.hands.north = [
  new Card('clubs', 12), // Queen
  new Card('clubs', 4)   // 4
];
const lowPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(lowPlay.value, 4, 'Should play low in 2nd hand');
assert.strictEqual(lowPlay._reason, 'Second Hand Low');
console.log('✓ 2nd Hand: Covering Honor & Second Hand Low verified');

// C. 3rd Hand: Ducking when Partner has Boss card vs Rising High when partner leads low
// Case 1: Partner (South) led Ace of Diamonds (Boss card). North holds K♦, 3♦. North must duck with 3♦!
engine.currentTrick = [
  { player: 'south', card: new Card('diamonds', 14) }, // Partner led Ace (Boss)
  { player: 'west', card: new Card('diamonds', 8) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('diamonds', 13), // King
  new Card('diamonds', 3)   // 3
];
const duckPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(duckPlay.value, 3, 'Must duck with lowest card when partner is winning with boss card');
assert.strictEqual(duckPlay._reason, 'Ducking (Partner Boss)');

// Case 2: Partner led low 3♦, West played 7♦. North holds K♦ and 4♦. North must rise Third Hand High!
engine.currentTrick = [
  { player: 'south', card: new Card('diamonds', 3) }, // Partner led low
  { player: 'west', card: new Card('diamonds', 7) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('diamonds', 13), // King
  new Card('diamonds', 4)   // 4
];
const thirdHandHighPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(thirdHandHighPlay.value, 13, 'Must rise Third Hand High to win trick or protect against 4th hand');
assert.strictEqual(thirdHandHighPlay._reason, 'Third Hand High');
console.log('✓ 3rd Hand: Ducking Partner Boss & Third Hand High verified');

// D. 4th Hand: The Hammer
// Case 1: Partner has already won the trick! (e.g. South played A♠). North must duck cheaply!
engine.currentTrick = [
  { player: 'east', card: new Card('hearts', 5) },
  { player: 'south', card: new Card('spades', 14) }, // Partner South trumped with Ace!
  { player: 'west', card: new Card('hearts', 10) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 13), // King (waste if played)
  new Card('hearts', 4)   // Low
];
const fourthHandDuck = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(fourthHandDuck.value, 4, 'Must duck lowest card when partner already won');
assert.strictEqual(fourthHandDuck._reason, 'Ducking (Partner Won)');

// Case 2: Opponent is winning with 10♥. North in 4th hand holds 5♥, J♥, A♥.
// North must win as CHEAPLY as possible: Jack of Hearts (11), saving Ace!
engine.currentTrick = [
  { player: 'west', card: new Card('hearts', 4) },
  { player: 'north_dummy', card: new Card('hearts', 7) },
  { player: 'east', card: new Card('hearts', 10) } // East opponent winning with 10
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 14), // Ace
  new Card('hearts', 11), // Jack
  new Card('hearts', 5)   // 5
];
const fourthHandCheap = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(fourthHandCheap.value, 11, 'Must win as cheaply as possible (Jack, not Ace)');
assert.strictEqual(fourthHandCheap._reason, 'Taking Trick Cheaply');

// Case 3: Opponent (East) bid Nil and is currently winning with 9♥.
// North in 4th hand holds 3♥ and K♥. North must underplay with 3♥ to fail East\'s Nil!
engine.bids.east = 0; // East bid Nil
engine.tricksTaken.east = 0; // Nil not yet failed
engine.currentTrick = [
  { player: 'west', card: new Card('hearts', 4) },
  { player: 'south', card: new Card('hearts', 6) },
  { player: 'east', card: new Card('hearts', 9) } // Nil bidder winning!
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 13), // King (would let Nil off hook)
  new Card('hearts', 3)   // 3 (forces Nil to take trick)
];
const failNilPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(failNilPlay.value, 3, 'Must underplay to force Nil opponent to win trick and bust');
assert.strictEqual(failNilPlay._reason, 'Failing Opponent Nil');
console.log('✓ 4th Hand: Ducking partner, winning cheaply, and busting opponent Nil verified');

// -----------------------------------------------------------------------------
// 4. PARTNER NIL RESCUE
// -----------------------------------------------------------------------------
// Partner (South) bid Nil, but played 9♥ and is winning the trick!
// North in 4th hand holds Q♥ (12) and 3♠ (trump).
// North MUST overtake partner South to rescue them from busting their Nil!
engine.bids.south = 0; // South bid Nil!
engine.tricksTaken.south = 0;
engine.currentTrick = [
  { player: 'west', card: new Card('hearts', 5) },
  { player: 'north_dummy', card: new Card('hearts', 6) },
  { player: 'south', card: new Card('hearts', 9) } // Partner Nil winning trick!
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 12), // Queen of Hearts (beats 9)
  new Card('hearts', 3)   // 3 of Hearts (loses)
];
const rescuePlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(rescuePlay.value, 12, 'Must overtake partner Nil with Queen to save Nil');
assert.strictEqual(rescuePlay._reason, 'Rescuing Partner Nil');
console.log('✓ Partner Nil Rescue verified');

// -----------------------------------------------------------------------------
// 5. DRIVER FRUSTRATION FIXES: PARTNER INTELLIGENCE & SYNERGY
// -----------------------------------------------------------------------------

// Test 5A: DUCKING PARTNER'S WINNING HONOR
// Partner (South) leads King of Diamonds (13). West plays 4 of Diamonds.
// North holds Ace of Diamonds (14) and 3 of Diamonds (3).
// North MUST DUCK with 3 of Diamonds so South's King wins AND North keeps Ace for trick 2!
engine.bids.south = 3; // Reset South bid to normal (not Nil)
engine.currentTrick = [
  { player: 'south', card: new Card('diamonds', 13) }, // Partner led King!
  { player: 'west', card: new Card('diamonds', 4) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('diamonds', 14), // Ace
  new Card('diamonds', 3)   // 3
];
const duckHonorPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(duckHonorPlay.value, 3, `Must duck with 3♦ when partner leads King, NEVER play Ace! Got: ${duckHonorPlay.rankStr}`);
assert.strictEqual(duckHonorPlay._reason, 'Ducking (Partner Honor)');
console.log('✓ 5A: Never Trampling Partner Honor (3rd Hand Ducking King) verified');

// Test 5B: NEVER OVER-TRUMPING PARTNER
// South trumped the trick with 5♠. West played 3♥.
// North is void in Hearts. North holds 9♠ and 4♣.
// North MUST NOT play 9♠ over partner's 5♠! North must slough 4♣!
engine.currentTrick = [
  { player: 'east', card: new Card('hearts', 10) },
  { player: 'south', card: new Card('spades', 5) }, // South cut with 5♠!
  { player: 'west', card: new Card('hearts', 3) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('spades', 9), // Trump
  new Card('clubs', 4)   // Non-trump slough
];
const neverOvertrumpPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(neverOvertrumpPlay.suit, 'clubs', `Must slough off-suit loser and never over-trump partner! Got: ${neverOvertrumpPlay.rankStr}${neverOvertrumpPlay.suitSymbol}`);
console.log('✓ 5B: Never Over-Trumping Partner verified');

// Test 5C: SMART SLOUGHING (CREATING VOIDS)
// North must slough. North holds:
// Suit A (Hearts): 3♥, K♥, A♥ (powerhouse suit)
// Suit B (Diamonds): 7♦ (singleton!)
// Dumb AI would discard 3♥ because 3 < 7.
// Smart AI discards 7♦ to create an immediate void in Diamonds for future ruffing!
const sloughHand = [
  new Card('hearts', 14),
  new Card('hearts', 13),
  new Card('hearts', 3),
  new Card('diamonds', 7) // Singleton
];
const bestSlough = AIPlayer.pickBestSlough(sloughHand, false);
assert.strictEqual(bestSlough.suit, 'diamonds', `Must discard singleton 7♦ to create a void, NOT 3♥! Got: ${bestSlough.rankStr}${bestSlough.suitSymbol}`);
console.log('✓ 5C: Smart Sloughing (Creating Voids & Protecting Honors) verified');

// Test 5D: RETURNING PARTNER'S SUIT
// South previously led Clubs and won the trick.
// North gains the lead on a new trick. North holds low Clubs and low Diamonds.
// North MUST return Clubs to partner South!
engine.bids = { south: 3, north: 3, west: 3, east: 3 };
engine.completedTricks = [
  [
    { player: 'south', card: new Card('clubs', 14) }, // South led & won Clubs
    { player: 'west', card: new Card('clubs', 4) },
    { player: 'north', card: new Card('clubs', 2) },
    { player: 'east', card: new Card('clubs', 8) }
  ]
];
engine.currentTrick = [];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('clubs', 5),
  new Card('diamonds', 6),
  new Card('spades', 3)
];
const returnSuitPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(returnSuitPlay.suit, 'clubs', `Must return partner's established suit (Clubs)! Got: ${returnSuitPlay.suit}`);
assert.strictEqual(returnSuitPlay._reason, 'Returning Partner Suit');
console.log('✓ 5D: Returning Partner\'s Suit verified');

// Test 5E: NO BAG AVOIDANCE WHEN OPPONENTS CAN BE SET
// Team made bid (e.g. team bid 4, won 5).
// BUT opponents bid 6, and only have 3 tricks (need 3 more to make contract).
// North in 4th hand holds winning Queen vs opponent 8.
// North MUST WIN the trick to set the opponents, NOT throw the trick away!
engine.bids = { south: 2, north: 2, west: 3, east: 3 }; // Us: 4, Them: 6
engine.tricksTaken = { south: 3, north: 2, west: 2, east: 1 }; // Us: 5 (made!), Them: 3 (can be set!)
engine.bags = { us: 5, them: 2 };
engine.currentTrick = [
  { player: 'west', card: new Card('hearts', 4) },
  { player: 'south', card: new Card('hearts', 6) },
  { player: 'east', card: new Card('hearts', 8) } // East winning with 8
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 12), // Queen of Hearts (beats 8)
  new Card('hearts', 2)   // 2 of Hearts (loses)
];
const setOpponentPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(setOpponentPlay.value, 12, 'Must win trick with Queen to set opponents, NOT duck into bag avoidance!');
console.log('✓ 5E: Bag Avoidance Disabled When Opponents Can Be Set verified');

// -----------------------------------------------------------------------------
// 6. REGRESSION: PARTNER FIXES (Nov 9, 2026)
// -----------------------------------------------------------------------------

// Test 6A: 3RD HAND HIGH (Securing Trick & Touching Honors)
// Scenario 1: Opponent winning with 8♥. North holds 9♥, J♥, A♥.
// Must play Ace♥ to GUARANTEE winning the trick against 4th hand East (not a 9 or Jack that East beats)!
engine.bids = { south: 3, north: 3, west: 3, east: 3 };
engine.tricksTaken = { south: 0, north: 0, west: 0, east: 0 };
engine.bags = { us: 0, them: 0 };
engine.completedTricks = [];
engine.currentTrick = [
  { player: 'south', card: new Card('hearts', 4) },
  { player: 'west', card: new Card('hearts', 8) }
];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('hearts', 9),
  new Card('hearts', 11),
  new Card('hearts', 14),
  new Card('clubs', 3)
];
const trueThirdHandHigh = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(trueThirdHandHigh.value, 14, `3rd hand must play Ace♥ to guarantee winning trick against 4th hand, never throw a 9! Got: ${trueThirdHandHigh.rankStr}`);
assert.strictEqual(trueThirdHandHigh._reason, 'Third Hand High');

// Scenario 2: Touching honors K♥ and A♥. Must play King (lower of touching top honors)!
engine.hands.north = [
  new Card('hearts', 9),
  new Card('hearts', 13), // King
  new Card('hearts', 14), // Ace
  new Card('clubs', 3)
];
const touchingHonorsPlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(touchingHonorsPlay.value, 13, `3rd hand holding A-K must play King (lower of touching honors) to win while preserving Ace! Got: ${touchingHonorsPlay.rankStr}`);
console.log('✓ 6A: 3rd Hand High & Touching Honors verified');

// Test 6B: 2ND HAND RUFFS OPPONENT ACE / KING
// West leads A♥, North is void in hearts and holds 2♠ plus low clubs.
// North MUST ruff West's Ace with 2♠ to capture the opponent's master card!
engine.currentTrick = [{ player: 'west', card: new Card('hearts', 14) }];
engine.turnPlayer = 'north';
engine.hands.north = [
  new Card('spades', 2),
  new Card('clubs', 4),
  new Card('clubs', 7)
];
const ruffAcePlay = AIPlayer.chooseCard('north', engine, 5);
assert.strictEqual(ruffAcePlay.suit, 'spades', `2nd hand MUST ruff an opponent Ace lead with the deuce — capture the trick! Got: ${ruffAcePlay.rankStr}${ruffAcePlay.suitSymbol}`);
assert.strictEqual(ruffAcePlay._reason, 'Ruffing Opponent Honor');
console.log('✓ 6B: 2nd Hand Ruffs Opponent Honor verified');

// Test 6C: NO DOUBLE NIL
// South already bid Nil. North holds a Nil-safe hand. North must NOT also bid Nil.
const doubleNilBid = AIPlayer.calculateBid(safeNilHand, false, 0, null, 'north', 5);
assert.ok(doubleNilBid > 0, `Partner must not bid Nil when South already bid Nil (double Nil trap)! Got: ${doubleNilBid}`);
console.log('✓ 6C: No Double Nil verified');

console.log('\nAll Spades AI & Difficulty tests PASSED successfully!');

