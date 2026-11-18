/* ==========================================================================
   ai-player.js — Grandmaster Partnership Spades AI with Dynamic Difficulty
   Royal Spades (Standard & 2's Wild)
   ========================================================================== */

(function(window) {
  'use strict';

  // Seat navigation helpers
  const PARTNERS = { south: 'north', north: 'south', west: 'east', east: 'west' };
  const OPPONENTS = {
    south: ['west', 'east'],
    north: ['west', 'east'],
    west: ['south', 'north'],
    east: ['south', 'north']
  };
  const TEAMS = { south: 'us', north: 'us', west: 'them', east: 'them' };

  // 5 Themed Opponent Difficulty Tiers
  const DIFFICULTY_TIERS = {
    1: {
      level: 1,
      name: 'Rookies',
      subtitle: 'Backyard Beginners',
      badge: 'Lv. 1 Rookies',
      icon: '🐣',
      west: { name: 'Barnaby', title: 'Rookie', avatar: '🦔' },
      east: { name: 'Chester', title: 'Novice', avatar: '🐶' },
      mistakeRate: 0.35,
      description: 'Backyard beginners with frequent blunders, naive bids, and greedy plays.'
    },
    2: {
      level: 2,
      name: 'Hustlers',
      subtitle: 'Saloon Grinders',
      badge: 'Lv. 2 Hustlers',
      icon: '🤠',
      west: { name: 'Wild Wyatt', title: 'Saloon Boss', avatar: '🦊' },
      east: { name: 'Dusty Dan', title: 'Card Sharp', avatar: '🦝' },
      mistakeRate: 0.20,
      description: 'Solid casual card play, conservative bidding, rarely tracks voids.'
    },
    3: {
      level: 3,
      name: 'Card Sharks',
      subtitle: 'Club Competitors',
      badge: 'Lv. 3 Sharks',
      icon: '🦈',
      west: { name: 'Slick Vance', title: 'Card Shark', avatar: '🐆' },
      east: { name: 'Roxy Ace', title: 'Club Pro', avatar: '🦅' },
      mistakeRate: 0.06,
      description: 'Competitive card counting, positional leads, and 3rd hand high.'
    },
    4: {
      level: 4,
      name: 'The Syndicate',
      subtitle: 'High Rollers',
      badge: 'Lv. 4 Syndicate',
      icon: '🎩',
      west: { name: 'Lord Sterling', title: 'Syndicate', avatar: '🐺' },
      east: { name: 'Lady Raven', title: 'The Baroness', avatar: '🦉' },
      mistakeRate: 0.01,
      description: 'Advanced memory, active bag avoidance, and strategic ruffing.'
    },
    5: {
      level: 5,
      name: 'Grandmasters',
      subtitle: 'Royal Spades Elite',
      badge: 'Lv. 5 Royals',
      icon: '👑',
      west: { name: 'GM Silas', title: 'Spades King', avatar: '🦁' },
      east: { name: 'Queen Vesper', title: 'Grandmaster', avatar: '👑' },
      mistakeRate: 0.00,
      description: 'Flawless Spades mastery, deep void tracking, Nil trapping, and endgame precision.'
    }
  };

  const PARTNER_PROFILE = {
    name: 'Sir Arthur',
    title: 'Master Partner',
    avatar: '🎩'
  };

  const AIPlayer = {
    DIFFICULTY_TIERS,
    PARTNER_PROFILE,

    tagCard(card, reason) {
      if (card) {
        card._reason = reason;
      }
      return card;
    },

    /**
     * Sophisticated Bid Calculation based on honor combinations, length protection,
     * side-suit ruffing potential, Nil safety, table position, score/bags context,
     * and difficulty scaling.
     */
    calculateBid(hand, isTwosWild = false, partnerBid = null, engine = null, player = null, difficulty = 3) {
      if (!hand || hand.length === 0) return 2;

      const diffNum = parseInt(difficulty, 10) || 3;
      const isOpponent = (player === 'west' || player === 'east');

      // Rookie Level 1 Opponent Naive Bid: just counts high cards roughly
      if (isOpponent && diffNum === 1) {
        let rookieTricks = 0;
        for (const c of hand) {
          if (c.value === 14) rookieTricks += 1.0;
          else if (c.value === 13) rookieTricks += 0.75;
          else if (c.value === 12) rookieTricks += 0.5;
          else if (isTwosWild && c.value === 2) rookieTricks += 1.0;
        }
        // Small random rookie variance
        const variance = (Math.random() < 0.3) ? (Math.random() < 0.5 ? -1 : 1) : 0;
        return Math.max(1, Math.min(10, Math.round(rookieTricks) + variance));
      }

      let estimatedTricks = 0;

      // Group cards by effective suit
      const suitGroups = {
        spades: [],
        hearts: [],
        clubs: [],
        diamonds: []
      };

      for (const card of hand) {
        const effSuit = card.getEffectiveSuit(isTwosWild);
        if (suitGroups[effSuit]) {
          suitGroups[effSuit].push(card);
        }
      }

      // 1. Evaluate Trumps (Spades + Wild 2s)
      const trumps = suitGroups.spades;
      const trumpCount = trumps.length;

      const hasTrumpAce = trumps.some(c => c.value === 14);
      const hasTrumpKing = trumps.some(c => c.value === 13);

      for (const card of trumps) {
        if (isTwosWild && card.value === 2) {
          // Wild 2 is the supreme trump hierarchy (virtually guaranteed trick)
          estimatedTricks += 1.0;
        } else if (card.value === 14) {
          estimatedTricks += 1.0; // Ace of Spades is 100% solid
        } else if (card.value === 13) {
          // King of Spades: protected if 2+ trumps, else vulnerable to Ace
          estimatedTricks += (trumpCount >= 2) ? 0.90 : 0.45;
        } else if (card.value === 12) {
          // Queen of Spades
          if (hasTrumpAce && hasTrumpKing) {
            estimatedTricks += 0.85;
          } else if (trumpCount >= 3) {
            estimatedTricks += 0.65;
          } else if (trumpCount === 2) {
            estimatedTricks += 0.35;
          } else {
            estimatedTricks += 0.10;
          }
        } else if (card.value === 11 && trumpCount >= 4) {
          estimatedTricks += 0.30;
        }
      }

      // Bonus for long trump holding (ruffing / cutting power beyond 3 cards)
      if (trumpCount >= 4) {
        estimatedTricks += (trumpCount - 3) * 0.60;
      }

      // 2. Evaluate Off-Suits (Hearts, Clubs, Diamonds)
      for (const suit of ['hearts', 'clubs', 'diamonds']) {
        const cards = suitGroups[suit];
        const count = cards.length;

        const hasAce = cards.some(c => c.value === 14);
        const hasKing = cards.some(c => c.value === 13);
        const hasQueen = cards.some(c => c.value === 12);

        if (hasAce) {
          // Ace: solid if length <= 4; if 5+ cards, risk of getting cut on 2nd/3rd round
          estimatedTricks += (count <= 4) ? 0.95 : 0.75;
        }

        if (hasKing) {
          if (hasAce) {
            estimatedTricks += (count <= 4) ? 0.90 : 0.70;
          } else if (count >= 2 && count <= 4) {
            estimatedTricks += 0.70; // Guarded King
          } else if (count === 1) {
            estimatedTricks += 0.30; // Stiff King easily captured by Ace
          } else {
            estimatedTricks += 0.45; // Long King risk
          }
        }

        if (hasQueen) {
          if (hasAce && hasKing) {
            estimatedTricks += 0.75;
          } else if ((hasAce || hasKing) && count >= 3) {
            estimatedTricks += 0.50;
          } else if (count >= 3 && count <= 5) {
            estimatedTricks += 0.25;
          }
        }

        // Off-suit short-suit ruffing bonus (if holding trump cutting power)
        if (trumpCount >= 3) {
          if (count === 0) {
            estimatedTricks += 0.95; // Void: can cut immediately
          } else if (count === 1 && !hasAce && !hasKing) {
            estimatedTricks += 0.50; // Singleton: can cut on round 2
          } else if (count === 2 && !hasAce && !hasKing && !hasQueen) {
            estimatedTricks += 0.20; // Doubleton: can cut on round 3
          }
        }
      }

      // 3. Strict Nil Qualification
      const hasWildTwos = isTwosWild && hand.some(c => c.value === 2);
      const highHonors = hand.filter(c => c.value >= 13); // Aces and Kings
      const queens = hand.filter(c => c.value === 12);
      const highTrumps = trumps.filter(c => c.value >= 9);

      // To bid Nil safely:
      // - Absolutely NO Aces, NO Kings, NO Wild 2s
      // - No high trumps (9+) and <= 3 trumps total
      // - Queens only allowed if deeply guarded by at least 3 lower cards in same suit
      let safeForNil = (!hasWildTwos && highHonors.length === 0 && highTrumps.length === 0 && trumpCount <= 3);
      if (safeForNil && queens.length > 0) {
        for (const q of queens) {
          const suitCards = suitGroups[q.getEffectiveSuit(isTwosWild)];
          const lowerCards = suitCards.filter(c => c.value < 12);
          if (lowerCards.length < 3) {
            safeForNil = false;
            break;
          }
        }
      }

      // Never bid Nil when partner already bid Nil — double Nil is a trap:
      // both partners must take zero tricks while opponents feed them winners.
      if (safeForNil && partnerBid !== 0) {
        return 0; // Bid Nil!
      }

      // 4. Partner Synergy Adjustments
      if (partnerBid === 0) {
        // Partner bid Nil: We must carry the round and protect partner with control
        estimatedTricks = Math.max(4, estimatedTricks + 1.25);
      } else if (typeof partnerBid === 'number' && partnerBid >= 5) {
        // Partner already has a high bid: temper marginal tricks so team isn't set
        estimatedTricks -= 0.35;
      }

      // 5. Engine & Table Context Adjustments (if available)
      if (engine && player) {
        const team = TEAMS[player];
        const teamBags = engine.bags ? (engine.bags[team] || 0) : 0;

        // If team is sitting on 7, 8, or 9 bags, avoid razor-thin bids that invite bags
        if (teamBags >= 8) {
          estimatedTricks += 0.25;
        }

        // Position awareness: if player is bidding last (4th bidder)
        const bidsPlaced = Object.values(engine.bids).filter(b => b !== null);
        if (bidsPlaced.length === 3) {
          const totalTableBids = bidsPlaced.reduce((sum, b) => sum + b, 0);
          if (totalTableBids <= 8) {
            estimatedTricks += 0.40;
          } else if (totalTableBids >= 12) {
            estimatedTricks -= 0.40;
          }
        }
      }

      const finalBid = Math.round(estimatedTricks);
      return Math.max(1, Math.min(10, finalBid));
    },

    /**
     * Build rich memory state from played tricks and current hand:
     * - Played cards
     * - Known suit voids for each player
     * - Highest unplayed card per suit (Boss cards)
     * - Remaining trumps in circulation
     * - Contract progress and bag pressure
     */
    buildMemory(player, engine, difficulty = 5) {
      const isTwosWild = engine.isTwosWild;
      const partner = PARTNERS[player];
      const opponents = OPPONENTS[player];
      const team = TEAMS[player];
      const oppTeam = (team === 'us') ? 'them' : 'us';

      const completedTricks = engine.completedTricks || [];
      const currentTrick = engine.currentTrick || [];

      const playedCards = [];
      const knownVoids = {
        south: new Set(),
        west: new Set(),
        north: new Set(),
        east: new Set()
      };

      const allTricksToAnalyze = [...completedTricks];
      if (currentTrick.length > 0) {
        allTricksToAnalyze.push(currentTrick);
      }

      // If difficulty >= 3, track played cards and voids
      if (difficulty >= 3 || player === 'north') {
        for (const trick of allTricksToAnalyze) {
          if (!trick || trick.length === 0) continue;
          const leadCard = trick[0].card;
          const leadEffSuit = leadCard.getEffectiveSuit(isTwosWild);

          for (let i = 0; i < trick.length; i++) {
            const entry = trick[i];
            playedCards.push(entry.card);

            if (i > 0) {
              const playedEffSuit = entry.card.getEffectiveSuit(isTwosWild);
              // If player did not follow the lead suit, they are 100% VOID in that suit!
              if (playedEffSuit !== leadEffSuit) {
                knownVoids[entry.player].add(leadEffSuit);
              }
            }
          }
        }
      }

      // Build Set of played card IDs for fast lookup (ONLY cards played on table, NOT own hand!)
      const playedCardKeys = new Set(playedCards.map(c => `${c.suit}_${c.value}`));
      const myHand = engine.hands[player] || [];

      // Determine Boss (highest remaining unplayed) card for each suit
      const bossCards = {
        spades: null,
        hearts: null,
        clubs: null,
        diamonds: null
      };

      for (const suit of ['spades', 'hearts', 'clubs', 'diamonds']) {
        if (suit === 'spades' && isTwosWild) {
          const wildOrder = [
            { suit: 'hearts', val: 2 },
            { suit: 'clubs', val: 2 },
            { suit: 'diamonds', val: 2 },
            { suit: 'spades', val: 2 }
          ];
          let foundWild = null;
          for (const w of wildOrder) {
            if (!playedCardKeys.has(`${w.suit}_${w.val}`)) {
              foundWild = { suit: w.suit, value: w.val, isTrumpPower: true };
              break;
            }
          }
          if (foundWild) {
            bossCards.spades = foundWild;
          } else {
            for (let v = 14; v >= 3; v--) {
              if (!playedCardKeys.has(`spades_${v}`)) {
                bossCards.spades = { suit: 'spades', value: v };
                break;
              }
            }
          }
        } else {
          const minRank = (isTwosWild) ? 3 : 2;
          for (let v = 14; v >= minRank; v--) {
            if (!playedCardKeys.has(`${suit}_${v}`)) {
              bossCards[suit] = { suit, value: v };
              break;
            }
          }
        }
      }

      // Count remaining trumps held by opponents and partner
      let trumpsPlayedCount = playedCards.filter(c => c.isTrump(isTwosWild)).length;
      let myTrumpsCount = myHand.filter(c => c.isTrump(isTwosWild)).length;
      const totalTrumpsInDeck = isTwosWild ? 16 : 13;
      const remainingUnseenTrumps = Math.max(0, totalTrumpsInDeck - trumpsPlayedCount - myTrumpsCount);

      const opp1VoidTrump = knownVoids[opponents[0]].has('spades');
      const opp2VoidTrump = knownVoids[opponents[1]].has('spades');
      const opponentsOutTrumps = (opp1VoidTrump && opp2VoidTrump) || (remainingUnseenTrumps === 0);

      // Contract and Bag calculations
      const pBid = engine.bids[partner];
      const myBid = engine.bids[player];
      const partnerIsNil = (pBid === 0);
      const partnerNilFailed = partnerIsNil && (engine.tricksTaken[partner] > 0);

      let teamBidTotal = 0;
      if (myBid && myBid > 0) teamBidTotal += myBid;
      if (pBid && pBid > 0) teamBidTotal += pBid;

      const teamWonTotal = (engine.tricksTaken[player] || 0) + (engine.tricksTaken[partner] || 0);
      const teamTricksNeeded = Math.max(0, teamBidTotal - teamWonTotal);
      const teamMadeBid = (teamBidTotal > 0 && teamWonTotal >= teamBidTotal);

      const teamBags = (engine.bags && engine.bags[team]) ? engine.bags[team] : 0;

      // Opponent status and contract analysis
      const opp1 = opponents[0];
      const opp2 = opponents[1];
      const opp1Bid = engine.bids[opp1];
      const opp2Bid = engine.bids[opp2];
      const oppNilPlayer = (opp1Bid === 0) ? opp1 : (opp2Bid === 0) ? opp2 : null;
      const oppNilFailed = oppNilPlayer ? (engine.tricksTaken[oppNilPlayer] > 0) : false;

      const oppBidTotal = (opp1Bid !== null && opp1Bid > 0 ? opp1Bid : 0) + (opp2Bid !== null && opp2Bid > 0 ? opp2Bid : 0);
      const oppWonTotal = (engine.tricksTaken[opp1] || 0) + (engine.tricksTaken[opp2] || 0);
      const oppMadeBid = (oppBidTotal > 0 && oppWonTotal >= oppBidTotal);
      const oppCanBeSet = !oppMadeBid;

      // Smart Bag Avoidance:
      // If teamMadeBid is true:
      // - If opponents CANNOT be set (they already made their bid), taking ANY extra trick is a pure sandbag!
      //   So bag avoidance activates immediately to prevent taking free bags.
      // - If opponents CAN still be set, we keep fighting to set them unless we are in danger of 10-bag penalty (8+ bags).
      const bagAvoidanceActive = teamMadeBid && (!oppCanBeSet || teamBags >= 8);

      // Track suits that partner led OR won with an honor (to return partner's suit!)
      const partnerStrongSuits = new Set();
      const partnerLedSuits = [];
      for (const trick of completedTricks) {
        if (!trick || trick.length === 0) continue;
        if (trick[0].player === partner) {
          const s = trick[0].card.getEffectiveSuit(isTwosWild);
          if (s !== 'spades' && !partnerLedSuits.includes(s)) {
            partnerLedSuits.push(s);
          }
        }
        const winner = engine.evaluateTrickWinner(trick);
        if (winner.player === partner) {
          const effS = winner.card.getEffectiveSuit(isTwosWild);
          if (effS !== 'spades') {
            partnerStrongSuits.add(effS);
          }
        }
      }

      return {
        isTwosWild,
        player,
        partner,
        opponents,
        team,
        oppTeam,
        playedCards,
        knownVoids,
        bossCards,
        remainingUnseenTrumps,
        opponentsOutTrumps,
        partnerIsNil,
        partnerNilFailed,
        teamBidTotal,
        teamWonTotal,
        teamTricksNeeded,
        teamMadeBid,
        teamBags,
        bagAvoidanceActive,
        oppNilPlayer,
        oppNilFailed,
        partnerStrongSuits,
        partnerLedSuits
      };
    },

    /**
     * Choose the optimal card based on positional strategy (1st, 2nd, 3rd, 4th hand)
     * and active difficulty.
     */
    chooseCard(player, engine, difficulty = 3) {
      const legal = engine.getLegalCards(player);
      if (!legal || legal.length === 0) return null;
      if (legal.length === 1) return this.tagCard(legal[0], 'Only Legal Play');

      const isPartner = (player === 'north');
      const diffNum = isPartner ? 5 : (parseInt(difficulty, 10) || 3);
      const tier = DIFFICULTY_TIERS[diffNum] || DIFFICULTY_TIERS[3];

      // Blunder/Mistake simulation for lower difficulty opponents (North never blunders)
      if (!isPartner && tier.mistakeRate > 0 && Math.random() < tier.mistakeRate) {
        if (diffNum === 1) {
          // Rookie play: completely random or greedy
          const randIdx = Math.floor(Math.random() * legal.length);
          return this.tagCard(legal[randIdx], 'Rookie Play');
        } else if (diffNum === 2) {
          // Saloon misstep: plays lowest card without checking 4th hand
          return this.tagCard(legal[0], 'Casual Play');
        }
      }

      const memory = this.buildMemory(player, engine, diffNum);
      const trickPosition = engine.currentTrick.length; // 0 = 1st, 1 = 2nd, 2 = 3rd, 3 = 4th

      switch (trickPosition) {
        case 0:
          return this.chooseLeadCard(player, legal, memory, engine, diffNum);
        case 1:
          return this.chooseSecondHandCard(player, legal, memory, engine, diffNum);
        case 2:
          return this.chooseThirdHandCard(player, legal, memory, engine, diffNum);
        case 3:
          return this.chooseFourthHandCard(player, legal, memory, engine, diffNum);
        default:
          return this.tagCard(legal[0], 'Standard Play');
      }
    },

    // =========================================================================
    // POSITION 1: LEADING THE TRICK (1st Hand)
    // =========================================================================
    chooseLeadCard(player, legal, memory, engine, difficulty = 5) {
      const isTwosWild = memory.isTwosWild;
      const partner = memory.partner;
      const nonTrumps = legal.filter(c => !c.isTrump(isTwosWild));
      const trumps = legal.filter(c => c.isTrump(isTwosWild));

      // Strategy 1: Partner bid Nil (protect partner at all costs)
      if (memory.partnerIsNil && !memory.partnerNilFailed) {
        // A. Lead Boss cards in side suits where partner can follow safely under our winner
        for (const card of nonTrumps) {
          const suit = card.getEffectiveSuit(isTwosWild);
          if (this.isBossCard(card, memory)) {
            const oppVoid = memory.opponents.some(opp => memory.knownVoids[opp].has(suit));
            if (!oppVoid || memory.opponentsOutTrumps) {
              return this.tagCard(card, 'Boss Card (Protecting Nil)');
            }
          }
        }

        // B. If partner has a known void, lead that suit so partner can slough high danger cards!
        for (const suit of ['hearts', 'clubs', 'diamonds']) {
          if (memory.knownVoids[partner].has(suit)) {
            const suitCards = nonTrumps.filter(c => c.getEffectiveSuit(isTwosWild) === suit);
            if (suitCards.length > 0) {
              const bossInVoid = suitCards.find(c => this.isBossCard(c, memory));
              if (bossInVoid) return this.tagCard(bossInVoid, 'Boss Lead (Partner Void)');
              suitCards.sort((a, b) => a.value - b.value);
              return this.tagCard(suitCards[0], 'Leading Partner Void');
            }
          }
        }

        // C. If no boss cards and no partner voids:
        // NEVER lead a 2, 3, 4 into Nil partner! Lead high/medium cards so opponents take the trick!
        if (nonTrumps.length > 0) {
          nonTrumps.sort((a, b) => b.value - a.value);
          return this.tagCard(nonTrumps[0], 'High Exit (Partner Nil)');
        }

        trumps.sort((a, b) => b.getTrumpPower(isTwosWild) - a.getTrumpPower(isTwosWild));
        return this.tagCard(trumps[0], 'High Trump Exit (Partner Nil)');
      }

      // Strategy 2: Opponent bid Nil (attack opponent Nil if difficulty >= 3)
      if (difficulty >= 3 && memory.oppNilPlayer && !memory.oppNilFailed) {
        const nilOpp = memory.oppNilPlayer;
        const attackSuits = ['hearts', 'clubs', 'diamonds', 'spades'].filter(s => !memory.knownVoids[nilOpp].has(s));
        for (const s of attackSuits) {
          const matching = legal.filter(c => c.getEffectiveSuit(isTwosWild) === s);
          if (matching.length > 0) {
            matching.sort((a, b) => a.value - b.value);
            return this.tagCard(matching[0], 'Attacking Opponent Nil');
          }
        }
      }

      // Strategy 3: Lead to Partner Ruff (Partner known void in side-suit & holds trumps)
      if (!memory.partnerIsNil && memory.teamTricksNeeded > 0 && !memory.bagAvoidanceActive) {
        const partnerVoidTrump = memory.knownVoids[partner].has('spades');
        if (!partnerVoidTrump) {
          for (const suit of ['hearts', 'clubs', 'diamonds']) {
            if (memory.knownVoids[partner].has(suit)) {
              const suitCards = nonTrumps.filter(c => c.getEffectiveSuit(isTwosWild) === suit);
              if (suitCards.length > 0) {
                suitCards.sort((a, b) => a.value - b.value);
                return this.tagCard(suitCards[0], 'Leading Partner Ruff');
              }
            }
          }
        }
      }

      // Strategy 4: Return Partner's Established Winning Suit or Led Suit!
      if (!memory.partnerIsNil && !memory.bagAvoidanceActive) {
        const suitsToReturn = [...(memory.partnerLedSuits || [])];
        if (memory.partnerStrongSuits) {
          for (const s of memory.partnerStrongSuits) {
            if (!suitsToReturn.includes(s)) suitsToReturn.push(s);
          }
        }

        for (const s of suitsToReturn) {
          const matching = nonTrumps.filter(c => c.getEffectiveSuit(isTwosWild) === s);
          if (matching.length > 0) {
            const oppVoid = memory.opponents.some(opp => memory.knownVoids[opp].has(s));
            if (!oppVoid || memory.opponentsOutTrumps) {
              const boss = matching.find(c => this.isBossCard(c, memory));
              if (boss) return this.tagCard(boss, 'Returning Partner Suit');

              // If holding 2 cards, return high (high-low echo). If 3+, return low.
              matching.sort((a, b) => a.value - b.value);
              const cardToReturn = (matching.length === 2) ? matching[1] : matching[0];
              return this.tagCard(cardToReturn, 'Returning Partner Suit');
            }
          }
        }
      }

      // Strategy 5: Bag Avoidance Mode
      if (memory.bagAvoidanceActive) {
        if (nonTrumps.length > 0) {
          nonTrumps.sort((a, b) => a.value - b.value);
          return this.tagCard(nonTrumps[0], 'Bag Avoidance');
        }
        trumps.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));
        return this.tagCard(trumps[0], 'Bag Avoidance');
      }

      // Strategy 6: Standard Lead

      // 6A. Cash Touching Honors (e.g., A & K of same suit)
      for (const s of ['hearts', 'clubs', 'diamonds']) {
        const suitCards = nonTrumps.filter(c => c.getEffectiveSuit(isTwosWild) === s);
        const hasAce = suitCards.some(c => c.value === 14);
        const hasKing = suitCards.some(c => c.value === 13);
        const oppVoid = memory.opponents.some(opp => memory.knownVoids[opp].has(s));
        if (hasAce && hasKing && (!oppVoid || memory.opponentsOutTrumps)) {
          const ace = suitCards.find(c => c.value === 14);
          return this.tagCard(ace, 'Cashing Winner');
        }
      }

      // 6B. Cash Boss Non-Trump Cards (Aces) early if opponents are not void
      const bossNonTrumps = nonTrumps.filter(c => this.isBossCard(c, memory));
      for (const boss of bossNonTrumps) {
        const suit = boss.getEffectiveSuit(isTwosWild);
        const oppVoid = memory.opponents.some(opp => memory.knownVoids[opp].has(suit));
        if (!oppVoid || memory.opponentsOutTrumps) {
          return this.tagCard(boss, 'Cashing Winner');
        }
      }

      // 6C. Draw Trumps ONLY if we hold overwhelming trump power (4+ trumps and boss trump)
      // BUT do NOT draw trumps if partner has a known void that can be ruffed for a trick!
      const partnerHasRuff = ['hearts', 'clubs', 'diamonds'].some(s =>
        memory.knownVoids[partner].has(s) && nonTrumps.some(c => c.getEffectiveSuit(isTwosWild) === s)
      );
      if (!partnerHasRuff && engine.spadesBroken && trumps.length >= 4 && !memory.opponentsOutTrumps && memory.remainingUnseenTrumps > 0) {
        const bossTrump = trumps.find(c => this.isBossCard(c, memory));
        if (bossTrump) {
          return this.tagCard(bossTrump, 'Pulling Trumps');
        }
      }

      // 6D. Lead low from longest non-trump suit (prioritizing suits opponents are NOT void in)
      if (nonTrumps.length > 0) {
        const safeNonTrumps = nonTrumps.filter(c => {
          const s = c.getEffectiveSuit(isTwosWild);
          return !memory.opponents.some(opp => memory.knownVoids[opp].has(s));
        });

        const pool = safeNonTrumps.length > 0 ? safeNonTrumps : nonTrumps;
        const suitCounts = {};
        for (const c of pool) {
          const s = c.getEffectiveSuit(isTwosWild);
          suitCounts[s] = (suitCounts[s] || 0) + 1;
        }

        pool.sort((a, b) => {
          const countDiff = suitCounts[b.getEffectiveSuit(isTwosWild)] - suitCounts[a.getEffectiveSuit(isTwosWild)];
          if (countDiff !== 0) return countDiff;
          return a.value - b.value;
        });

        return this.tagCard(pool[0], 'Developing Suit');
      }

      trumps.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));
      return this.tagCard(trumps[0], 'Trump Lead');
    },

    // =========================================================================
    // POSITION 2: SECOND HAND (Opponent Led)
    // =========================================================================
    chooseSecondHandCard(player, legal, memory, engine, difficulty = 5) {
      const isTwosWild = memory.isTwosWild;
      const leadCard = engine.currentTrick[0].card;
      const leadEffSuit = leadCard.getEffectiveSuit(isTwosWild);
      const isFollowing = legal.some(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);

      if (isFollowing) {
        const matching = legal.filter(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);
        matching.sort((a, b) => a.value - b.value);

        // Protect partner Nil if opponent led honor
        if (memory.partnerIsNil && !memory.partnerNilFailed && leadCard.value >= 10) {
          const winning = matching.filter(c => c.value > leadCard.value);
          if (winning.length > 0) {
            return this.tagCard(winning[winning.length - 1], 'Protecting Partner Nil');
          }
        }

        // If holding touching top honors (e.g. Ace & King, or King & Queen):
        // Win with the lower honor rather than ducking and giving 3rd hand an easy win
        if (!memory.bagAvoidanceActive) {
          const hasAce = matching.some(c => c.value === 14);
          const hasKing = matching.some(c => c.value === 13);
          const hasQueen = matching.some(c => c.value === 12);
          if (hasAce && hasKing) {
            const king = matching.find(c => c.value === 13);
            return this.tagCard(king, 'Securing Trick (A-K)');
          } else if (hasKing && hasQueen && leadCard.value < 12) {
            const queen = matching.find(c => c.value === 12);
            return this.tagCard(queen, 'Covering (Touching Honors)');
          }
        }

        // Cover an honor with an honor (10, J, Q, K)
        if (leadCard.value >= 10 && !memory.bagAvoidanceActive) {
          const higher = matching.filter(c => c.value > leadCard.value);
          if (higher.length > 0) {
            return this.tagCard(higher[0], 'Covering Honor');
          }
        }

        // "Second Hand Low" rule
        return this.tagCard(matching[0], 'Second Hand Low');
      }

      // Void in Lead Suit
      const trumps = legal.filter(c => c.isTrump(isTwosWild));

      if (memory.bagAvoidanceActive) {
        return this.tagCard(this.pickBestSlough(legal, isTwosWild, memory), 'Bag Avoidance');
      }

      // If opponent led an Honor (10, J, Q, K, A), RUFF IT to capture their master card!
      // A 2♠ or 3♠ killing an opponent's Ace or King is a massive winning trade.
      if (trumps.length > 0 && memory.teamTricksNeeded > 0) {
        trumps.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));

        if (leadCard.value >= 10) {
          return this.tagCard(trumps[0], 'Ruffing Opponent Honor');
        }

        // If opponent led a low card, partner South in 4th hand (the hammer) might hold Ace/King!
        // Cut with trump if North has 3+ trumps or team urgently needs tricks:
        if (trumps.length >= 3 || memory.teamTricksNeeded >= 2) {
          return this.tagCard(trumps[0], 'Trump Cut');
        }
      }

      return this.tagCard(this.pickBestSlough(legal, isTwosWild, memory), 'Sloughing');
    },

    // =========================================================================
    // POSITION 3: THIRD HAND (Partner Led OR Opponent Led & Partner Played 2nd)
    // =========================================================================
    chooseThirdHandCard(player, legal, memory, engine, difficulty = 5) {
      const isTwosWild = memory.isTwosWild;
      const trick = engine.currentTrick;
      const partner = memory.partner;
      const leadCard = trick[0].card;
      const leadEffSuit = leadCard.getEffectiveSuit(isTwosWild);
      const currentWinner = engine.evaluateTrickWinner(trick);
      const isPartnerWinning = currentWinner.player === partner;
      const partnerLed = trick[0].player === partner;
      const isFollowing = legal.some(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);

      // --- SUBCASE 3A: Partner is currently winning ---
      if (isPartnerWinning) {
        // If partner bid Nil: MUST overtake partner to rescue them!
        if (memory.partnerIsNil && !memory.partnerNilFailed) {
          const beatCards = legal.filter(c => window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));
          if (beatCards.length > 0) {
            beatCards.sort((a, b) => {
              const aT = a.isTrump(isTwosWild);
              const bT = b.isTrump(isTwosWild);
              if (aT && !bT) return 1;
              if (!aT && bT) return -1;
              return a.value - b.value;
            });
            return this.tagCard(beatCards[0], 'Overtaking Partner Nil');
          }
        }

        // 1. Partner has confirmed boss card: duck safely!
        if (this.isBossCard(currentWinner.card, memory)) {
          return this.tagCard(this.pickLowestCard(legal, leadEffSuit, isTwosWild, memory), 'Ducking (Partner Boss)');
        }

        // 2. Partner is winning with an HONOR (10, J, Q, K, A) or a TRUMP:
        // NEVER OVERTAKE PARTNER'S WINNING HONOR OR TRUMP!
        // Duck with our lowest card so partner's winner stands!
        const winCard = currentWinner.card;
        if (winCard.value >= 10 || winCard.isTrump(isTwosWild)) {
          return this.tagCard(this.pickLowestCard(legal, leadEffSuit, isTwosWild, memory), 'Ducking (Partner Honor)');
        }

        // 3. Partner led a low card (< 10) and 2nd seat played lower:
        // 4th hand opponent hasn't played yet and could easily steal the trick!
        // Play Third Hand High (or touching honors) to secure the trick:
        if (partnerLed && isFollowing && !memory.bagAvoidanceActive) {
          const matching = legal.filter(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);
          const topPlay = this.getThirdHandHighCard(matching);
          if (topPlay && window.doesCardBeat(topPlay, winCard, leadEffSuit, isTwosWild)) {
            return this.tagCard(topPlay, 'Third Hand High');
          }
        }

        // Default: Duck safely
        return this.tagCard(this.pickLowestCard(legal, leadEffSuit, isTwosWild, memory), 'Ducking (Partner Leading)');
      }

      // --- SUBCASE 3B: Opponent is currently winning ---
      if (memory.bagAvoidanceActive) {
        return this.tagCard(this.pickLowestCard(legal, leadEffSuit, isTwosWild, memory), 'Bag Avoidance');
      }

      const winningCards = legal.filter(c => window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));
      if (winningCards.length > 0) {
        const winningInSuit = winningCards.filter(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);
        if (winningInSuit.length > 0) {
          // In 3rd hand, East in 4th hand hasn't played yet!
          // Play Third Hand High (or lowest of touching top honors):
          const topPlay = this.getThirdHandHighCard(winningInSuit);
          return this.tagCard(topPlay, 'Third Hand High');
        }

        // Void in lead suit: cut with lowest winning trump
        winningCards.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));
        return this.tagCard(winningCards[0], 'Trump Cut');
      }

      // Cannot beat opponent: slough smart loser
      return this.tagCard(this.pickBestSlough(legal, isTwosWild, memory), 'Sloughing');
    },

    // =========================================================================
    // POSITION 4: FOURTH HAND (The Hammer — All other cards visible!)
    // =========================================================================
    chooseFourthHandCard(player, legal, memory, engine, difficulty = 5) {
      const isTwosWild = memory.isTwosWild;
      const trick = engine.currentTrick;
      const partner = memory.partner;
      const leadCard = trick[0].card;
      const leadEffSuit = leadCard.getEffectiveSuit(isTwosWild);
      const currentWinner = engine.evaluateTrickWinner(trick);
      const isPartnerWinning = currentWinner.player === partner;

      // Case 1: Partner has already won the trick!
      if (isPartnerWinning) {
        if (memory.partnerIsNil && !memory.partnerNilFailed) {
          const beatCards = legal.filter(c => window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));
          if (beatCards.length > 0) {
            beatCards.sort((a, b) => {
              const aT = a.isTrump(isTwosWild);
              const bT = b.isTrump(isTwosWild);
              if (aT && !bT) return 1;
              if (!aT && bT) return -1;
              return a.value - b.value;
            });
            return this.tagCard(beatCards[0], 'Rescuing Partner Nil');
          }
        }

        // Partner has already won: NEVER play high, NEVER trump partner!
        // Duck with absolute lowest card / slough smart loser!
        return this.tagCard(this.pickLowestCard(legal, leadEffSuit, isTwosWild, memory), 'Ducking (Partner Won)');
      }

      // Case 2: Opponent is currently winning
      const oppWinner = currentWinner.player;

      // Force Nil opponent to take trick if possible!
      if (memory.oppNilPlayer === oppWinner && !memory.oppNilFailed) {
        const losingCards = legal.filter(c => !window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));
        if (losingCards.length > 0) {
          losingCards.sort((a, b) => a.value - b.value);
          return this.tagCard(losingCards[0], 'Failing Opponent Nil');
        }
      }

      // Bag Avoidance
      if (memory.bagAvoidanceActive) {
        const losingCards = legal.filter(c => !window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));
        if (losingCards.length > 0) {
          losingCards.sort((a, b) => a.value - b.value);
          return this.tagCard(losingCards[0], 'Bag Avoidance');
        }
      }

      // We want to win the trick: Win as CHEAPLY as possible!
      const winningCards = legal.filter(c => window.doesCardBeat(c, currentWinner.card, leadEffSuit, isTwosWild));

      if (winningCards.length > 0) {
        const winningInSuit = winningCards.filter(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);
        if (winningInSuit.length > 0) {
          winningInSuit.sort((a, b) => a.value - b.value);
          return this.tagCard(winningInSuit[0], 'Taking Trick Cheaply');
        }

        // Cut with lowest winning trump
        winningCards.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));
        return this.tagCard(winningCards[0], 'Trump Cut');
      }

      // Cannot win trick: slough smart loser
      return this.tagCard(this.pickBestSlough(legal, isTwosWild, memory), 'Sloughing');
    },

    // =========================================================================
    // UTILITIES & EVALUATION HELPERS
    // =========================================================================

    /**
     * Finds the optimal card to play in 3rd hand:
     * - If holding touching top honors (e.g. A-K, K-Q, Q-J, J-10), plays the LOWER
     *   of the touching honors (e.g. King from A-K, Queen from K-Q) to win while
     *   preserving the higher honor.
     * - If no sequence at the top, plays the HIGHEST winning card (true Third Hand High)
     *   to secure the trick against 4th hand.
     */
    getThirdHandHighCard(matchingCards) {
      if (!matchingCards || matchingCards.length === 0) return null;
      if (matchingCards.length === 1) return matchingCards[0];

      // Sort ascending by value
      const sorted = [...matchingCards].sort((a, b) => a.value - b.value);
      const topCard = sorted[sorted.length - 1];

      // If top card is an honor (10+), check for contiguous touching honors down from top
      let lowestOfTopSequence = topCard;
      if (topCard.value >= 10) {
        for (let i = sorted.length - 2; i >= 0; i--) {
          if (sorted[i].value === lowestOfTopSequence.value - 1) {
            lowestOfTopSequence = sorted[i];
          } else {
            break;
          }
        }
      }

      return lowestOfTopSequence;
    },

    isBossCard(card, memory) {
      if (!card || !memory || !memory.bossCards) return false;
      const isTwosWild = memory.isTwosWild;
      const effSuit = card.getEffectiveSuit(isTwosWild);
      const boss = memory.bossCards[effSuit];
      if (!boss) return false;

      if (effSuit === 'spades' && isTwosWild) {
        return card.getTrumpPower(isTwosWild) >= (boss.value === 2 ? 100 : boss.value);
      }
      return card.value >= boss.value;
    },

    pickLowestCard(legal, leadEffSuit, isTwosWild, memory = null) {
      const matching = legal.filter(c => c.getEffectiveSuit(isTwosWild) === leadEffSuit);
      if (matching.length > 0) {
        matching.sort((a, b) => a.value - b.value);
        return matching[0];
      }
      return this.pickBestSlough(legal, isTwosWild, memory);
    },

    pickBestSlough(legal, isTwosWild, memory = null) {
      const nonTrumps = legal.filter(c => !c.isTrump(isTwosWild));
      if (nonTrumps.length === 0) {
        const trumps = [...legal];
        trumps.sort((a, b) => a.getTrumpPower(isTwosWild) - b.getTrumpPower(isTwosWild));
        return trumps[0];
      }

      // Count suit lengths in hand to identify short suits (singletons, doubletons)
      const suitCounts = {};
      for (const c of nonTrumps) {
        const s = c.getEffectiveSuit(isTwosWild);
        suitCounts[s] = (suitCounts[s] || 0) + 1;
      }

      function evaluateSloughScore(card) {
        const s = card.getEffectiveSuit(isTwosWild);
        const count = suitCounts[s] || 1;
        let score = 0;

        // When actively avoiding bags, dumping HIGH cards (Aces, Kings) is desirable
        // so they don't get trapped into winning unwanted bags later!
        if (memory && memory.bagAvoidanceActive) {
          score += card.value * 10;
          return score;
        }

        // 1. Prefer discarding from short suits (singletons, doubletons) to CREATE VOIDS!
        if (count === 1) score += 60; // Discarding creates an immediate VOID!
        else if (count === 2) score += 35; // One card away from void
        else score += 10;

        // 2. Strongly protect high cards / boss cards from being wasted as sloughs
        if (card.value === 14) score -= 100; // Never discard Ace!
        else if (card.value === 13) score -= 75; // Never discard King!
        else if (card.value === 12) score -= 50; // Guard Queen
        else if (card.value >= 10) score -= 25; // Guard 10/Jack

        // 3. Lower values are better discards within the suit
        score += (14 - card.value) * 2;

        return score;
      }

      nonTrumps.sort((a, b) => evaluateSloughScore(b) - evaluateSloughScore(a));
      return nonTrumps[0];
    }
  };

  window.AIPlayer = AIPlayer;
})(typeof window !== 'undefined' ? window : global);
