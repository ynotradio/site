const ADJACENT = 3;
const EDGE = ADJACENT * 2;

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Port of paginate() in _ondemand_display_helpers.php. `null` is a gap. */
export const pageNumbers = (page: number, last: number): (number | null)[] => {
  if (last < EDGE + 7) return range(1, last);
  if (page <= EDGE) return [...range(1, EDGE + 3), null, last - 1, last];
  if (page < last - EDGE) {
    return [1, 2, null, ...range(page - ADJACENT, page + ADJACENT), null, last - 1, last];
  }
  return [1, 2, null, ...range(last - EDGE - 2, last)];
};
