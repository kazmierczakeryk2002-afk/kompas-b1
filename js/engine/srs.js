import { getAllCards } from '../data/curriculum.js';
import { getState, updateState } from './state.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export function getCardRecord(cardId) {
  const state = getState();
  return (
    state.srs[cardId] || {
      reps: 0,
      intervalDays: 0,
      ease: 2.3,
      dueAt: 0,
      lastRating: null
    }
  );
}

export function previewNextInterval(cardId, rating) {
  const rec = getCardRecord(cardId);
  if (rating === 'again') return 'Dziś (10 min)';
  if (rating === 'hard') {
    const days = rec.reps === 0 ? 1 : Math.max(1, Math.round(rec.intervalDays * 1.2));
    return days === 1 ? 'Za 1 dzień' : `Za ${days} dni`;
  }
  // 'good'
  let days;
  if (rec.reps === 0) days = 3;
  else if (rec.reps === 1) days = 7;
  else days = Math.min(45, Math.round(rec.intervalDays * rec.ease));
  return days === 1 ? 'Za 1 dzień' : `Za ${days} dni`;
}

export function rateCard(cardId, rating) {
  const state = getState();
  const prev = getCardRecord(cardId);
  const now = Date.now();

  let reps = prev.reps;
  let intervalDays = prev.intervalDays;
  let ease = prev.ease || 2.3;
  let dueAt;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0;
    ease = Math.max(1.5, ease - 0.2);
    dueAt = now + 10 * 60 * 1000; // returns in 10 minutes
  } else if (rating === 'hard') {
    reps = Math.max(1, prev.reps + 1);
    intervalDays = prev.reps === 0 ? 1 : Math.max(1, Math.round(prev.intervalDays * 1.2));
    ease = Math.max(1.6, ease - 0.1);
    dueAt = now + intervalDays * DAY_MS;
  } else {
    // 'good'
    reps = prev.reps + 1;
    if (prev.reps === 0) intervalDays = 3;
    else if (prev.reps === 1) intervalDays = 7;
    else intervalDays = Math.min(45, Math.round(prev.intervalDays * ease));
    ease = Math.min(2.7, ease + 0.08);
    dueAt = now + intervalDays * DAY_MS;
  }

  updateState({
    srs: {
      ...state.srs,
      [cardId]: {
        reps,
        intervalDays,
        ease,
        dueAt,
        lastRating: rating,
        updatedAt: now
      }
    }
  });
}

/**
 * Returns cards due for review across started/active modules (up to activeModuleId).
 * Prioritizes overdue/due cards first, then introduces up to 4 unseen cards from active module.
 */
export function getDueQueue(maxCards = 10) {
  const state = getState();
  const now = Date.now();
  const all = getAllCards();

  // Consider cards from modules <= activeModuleId OR already seen cards from any module
  const eligible = all.filter((c) => c.moduleId <= state.activeModuleId || Boolean(state.srs[c.id]));

  const dueReviewed = [];
  const unseenActive = [];
  const unseenEarlier = [];

  for (const card of eligible) {
    const rec = state.srs[card.id];
    if (rec) {
      if (rec.dueAt <= now) {
        dueReviewed.push({ card, dueAt: rec.dueAt });
      }
    } else if (card.moduleId === state.activeModuleId) {
      unseenActive.push(card);
    } else {
      unseenEarlier.push(card);
    }
  }

  dueReviewed.sort((a, b) => a.dueAt - b.dueAt);

  const queue = [
    ...dueReviewed.map((x) => x.card),
    ...unseenActive.slice(0, 6),
    ...unseenEarlier.slice(0, 3)
  ];

  return queue.slice(0, maxCards);
}

export function getDueCount() {
  return getDueQueue(30).length;
}
