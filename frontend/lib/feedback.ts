export function describeMove(
  place: string,
  previousRank: number | null,
  newRank: number | null,
  movedCount: number,
): string {
  const moved = `${movedCount} ${movedCount === 1 ? "deal" : "deals"} changed position.`;
  if (newRank === null) {
    return previousRank === null
      ? `${place} isn't ranked. ${moved}`
      : `${place} is no longer ranked. ${moved}`;
  }
  if (previousRank === null) {
    return `${place} is now ranked #${newRank}. ${moved}`;
  }
  if (newRank === previousRank) {
    return `${place} stays at #${newRank}. ${moved}`;
  }
  return `${place} moved from #${previousRank} to #${newRank}. ${moved}`;
}
