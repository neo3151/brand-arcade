(function (root) {
  'use strict';

  const GUIDES = {
    blockblast: {
      title: 'Block Blast',
      goal: 'Clear lines and keep the board open.',
      steps: ['Drag a shape from the tray onto the grid.', 'Complete a full row or column to clear it.', 'Place all available shapes before the board runs out of room.'],
      tip: 'Look for a placement that clears more than one line.'
    },
    solitaire: {
      title: 'Solitaire',
      goal: 'Move every card to its suit foundation, from Ace through King.',
      steps: ['Build tableau piles in descending rank, alternating red and black.', 'Move Aces to the foundations, then build each suit upward.', 'Draw from the stock when you need new cards; only a King can start an empty column.'],
      tip: 'Turn 1 and Turn 3 change how many cards you draw from the stock.'
    },
    sudoku: {
      title: 'Sudoku',
      goal: 'Fill every empty square with a digit from 1 to 9.',
      steps: ['Select an empty cell, then choose a digit.', 'Each row, column, and 3×3 box must contain each digit once.', 'Use Notes mode to track candidates when you are unsure.'],
      tip: 'Start with a row, column, or box that has only a few empty cells.'
    },
    nonogram: {
      title: 'Nonogram',
      goal: 'Reveal the hidden picture using the number clues.',
      steps: ['Each clue describes a run of filled cells in that row or column.', 'Tap or drag to fill cells; mark cells that must stay empty with an X.', 'The runs must appear in order, with at least one empty cell between runs.'],
      tip: 'A clue of 5 means five touching cells, not five cells anywhere in the line.'
    },
    minesweeper: {
      title: 'Minesweeper',
      goal: 'Open every safe square without uncovering a mine.',
      steps: ['A number shows how many mines touch that square, including diagonals.', 'Use Flag mode to mark squares you believe contain a mine.', 'Use the surrounding numbers together to narrow down safe squares.'],
      tip: 'A number is a clue about its neighbors, not the square itself.'
    },
    mahjong: {
      title: 'Mahjong Solitaire',
      goal: 'Clear the layout by matching identical free tiles.',
      steps: ['Choose two identical tiles that are free to play.', 'A tile is free when no tile covers it and at least one side is open.', 'Keep removing pairs until the layout is clear.'],
      tip: 'Check the top layers first; uncovering a tile can open new matches.'
    },
    codebreaker: {
      title: 'Codebreaker',
      goal: 'Deduce the hidden four-color code before attempts run out.',
      steps: ['Choose colors for the active row, then submit your guess.', 'Feedback shows exact matches and correct colors in the wrong position.', 'Use feedback from every row to narrow down the next guess.'],
      tip: 'Feedback pegs do not reveal which positions they refer to.'
    },
    wordsearch: {
      title: 'Word Search',
      goal: 'Find every word in the letter grid.',
      steps: ['Choose a word from the list.', 'Trace its letters in a straight line through the grid.', 'Words may run horizontally, vertically, or diagonally, forward or backward.'],
      tip: 'Use the first and last letters to scan the grid more quickly.'
    },
    spidersolitaire: {
      title: 'Spider Solitaire',
      goal: 'Clear the tableau by completing King-to-Ace runs in one suit.',
      steps: ['Build columns in descending rank.', 'A complete same-suit sequence from King down to Ace is removed.', 'Deal a new row from the stock when you need more cards; empty columns can hold any card or sequence.'],
      tip: 'Keeping cards in the same suit makes complete runs easier to move.'
    },
    spades: {
      title: 'Spades',
      goal: 'Work with your partner to meet your team’s bid in tricks.',
      steps: ['Bid how many tricks you expect your partnership to take.', 'Play one card each turn and follow the suit led when you can.', 'Spades are trump and can beat cards of other suits.'],
      tip: 'Track which high cards and spades have already been played.'
    }
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function renderList(items) {
    return '<ul>' + items.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') + '</ul>';
  }

  function fallbackCopy(text) {
    const field = root.document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    root.document.body.appendChild(field);
    field.select();
    const copied = root.document.execCommand && root.document.execCommand('copy');
    field.remove();
    return copied ? Promise.resolve() : Promise.reject(new Error('Clipboard unavailable'));
  }

  function copyText(text) {
    if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
      return root.navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }

  function boot() {
    const doc = root.document;
    if (!doc || !doc.documentElement || doc.documentElement.getAttribute('data-arcade-page') !== 'game') return;
    const game = doc.documentElement.getAttribute('data-arcade-game');
    const guide = GUIDES[game];
    const header = doc.querySelector('.game-header, .hud-bar, .game-top-bar');
    if (!guide || !header || doc.getElementById('arcade-how-to-play')) return;

    const trigger = doc.createElement('button');
    trigger.type = 'button';
    trigger.className = 'arcade-help-trigger';
    trigger.textContent = '?';
    trigger.setAttribute('aria-label', 'How to play ' + guide.title);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'arcade-how-to-play');
    const group = header.querySelector('.game-header__left, .hud-group, .game-header__right') || header;
    group.appendChild(trigger);

    const overlay = doc.createElement('div');
    overlay.className = 'arcade-help-overlay';
    overlay.id = 'arcade-how-to-play';
    overlay.hidden = true;
    overlay.innerHTML = [
      '<section class="arcade-help-panel" role="dialog" aria-modal="true" aria-labelledby="arcade-help-title" aria-describedby="arcade-help-goal">',
      '<header class="arcade-help-heading"><div><p class="arcade-help-kicker">QUICK GUIDE</p><h2 id="arcade-help-title">' + escapeHtml(guide.title) + '</h2></div>',
      '<button class="arcade-help-close" type="button" aria-label="Close how to play">×</button></header>',
      '<p class="arcade-help-goal" id="arcade-help-goal">' + escapeHtml(guide.goal) + '</p>',
      '<h3>How to play</h3>' + renderList(guide.steps),
      '<p class="arcade-help-tip"><strong>Tip</strong> ' + escapeHtml(guide.tip) + '</p>',
      '<div class="arcade-help-feedback"><p>Testing with TestFlight? Send feedback from TestFlight → Benchmark Arcade → <strong>Send Beta Feedback</strong>.</p>',
      '<button class="arcade-help-copy" type="button">Copy feedback note</button><span class="arcade-help-copy-status" aria-live="polite"></span></div>',
      '</section>'
    ].join('');
    doc.body.appendChild(overlay);

    const closeButton = overlay.querySelector('.arcade-help-close');
    const copyButton = overlay.querySelector('.arcade-help-copy');
    const copyStatus = overlay.querySelector('.arcade-help-copy-status');
    const manualNote = doc.createElement('textarea');
    manualNote.className = 'arcade-help-manual-note';
    manualNote.rows = 3;
    manualNote.readOnly = true;
    manualNote.hidden = true;
    manualNote.setAttribute('aria-label', 'Feedback note to copy manually');
    overlay.querySelector('.arcade-help-feedback').appendChild(manualNote);
    let previousFocus = null;

    function close() {
      overlay.hidden = true;
      doc.body.classList.remove('arcade-help-open');
      trigger.setAttribute('aria-expanded', 'false');
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    }

    function open() {
      previousFocus = doc.activeElement;
      overlay.hidden = false;
      doc.body.classList.add('arcade-help-open');
      trigger.setAttribute('aria-expanded', 'true');
      closeButton.focus();
    }

    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', open);
    closeButton.addEventListener('click', close);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });
    doc.addEventListener('keydown', function (event) {
      if (overlay.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === 'Tab') {
        const focusable = overlay.querySelectorAll('button:not([disabled]), a[href]');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    copyButton.addEventListener('click', function () {
      const note = 'Benchmark Arcade beta feedback\nGame: ' + guide.title + '\nWhat happened:\n';
      copyText(note).then(function () {
        manualNote.hidden = true;
        copyStatus.textContent = 'Copied. Paste it into TestFlight feedback.';
      }).catch(function () {
        manualNote.value = note;
        manualNote.hidden = false;
        manualNote.focus();
        manualNote.select();
        copyStatus.textContent = 'Copy the selected note, then paste it into TestFlight feedback.';
      });
    });
  }

  if (root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  root.ArcadeHowToPlay = { GUIDES: GUIDES, boot: boot };
})(typeof window !== 'undefined' ? window : globalThis);
