export function winShare(wins, starts) {
  if (!Number.isSafeInteger(wins) || !Number.isSafeInteger(starts) ||
      wins < 0 || starts < 0 || wins > starts) {
    throw new RangeError('Expected whole counts with 0 ≤ wins ≤ starts');
  }
  return starts === 0 ? null : wins / starts * 100;
}
