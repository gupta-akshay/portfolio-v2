/** Spacing of the dot grid painted on <body> in globals.scss */
export const CELL = 24;

const REACH = 110;
const RING_REACH = 420;
const RING_WIDTH = 30;
const RING_SPEED = 900;
const FADE_SECONDS = 0.5;
/** Packs row and column into one number; pages are far narrower than this */
const COLUMNS = 4096;

type Point = { x: number; y: number };

export interface Field {
  /** Cell key to level, 0 to 1. Cells at rest are absent. */
  cells: Map<number, number>;
  rings: (Point & { radius: number })[];
}

export const cellCentre = (key: number): Point => ({
  x: ((key % COLUMNS) + 0.5) * CELL,
  y: (Math.floor(key / COLUMNS) + 0.5) * CELL,
});

const raise = (
  cells: Map<number, number>,
  { x, y }: Point,
  reach: number,
  levelAt: (distance: number) => number
) => {
  const first = (value: number) =>
    Math.max(0, Math.floor((value - reach) / CELL));
  const last = (value: number) => Math.floor((value + reach) / CELL);

  for (let row = first(y); row <= last(y); row++) {
    for (let column = first(x); column <= last(x); column++) {
      const key = row * COLUMNS + column;
      const centre = cellCentre(key);
      const level = levelAt(Math.hypot(centre.x - x, centre.y - y));
      if (level > (cells.get(key) ?? 0)) cells.set(key, level);
    }
  }
};

/**
 * Moves the field on by `seconds`, in page coordinates: cells near the pointer
 * are held up, the rest fade, rings travel outwards. Returns whether anything
 * is still moving, so the caller can stop drawing once it is not.
 */
export const advance = (
  field: Field,
  pointer: Point | null,
  seconds: number
): boolean => {
  const held = new Map<number, number>();
  if (pointer) raise(held, pointer, REACH, (distance) => 1 - distance / REACH);

  let moving = false;
  for (const [key, level] of field.cells) {
    const faded = level - seconds / FADE_SECONDS;
    if (faded > (held.get(key) ?? 0)) {
      held.set(key, faded);
      moving = true;
    }
  }

  field.rings = field.rings
    .map((ring) => ({ ...ring, radius: ring.radius + RING_SPEED * seconds }))
    .filter((ring) => ring.radius < RING_REACH);
  for (const ring of field.rings) {
    const strength = 1 - ring.radius / RING_REACH;
    raise(held, ring, ring.radius + RING_WIDTH, (distance) =>
      Math.abs(distance - ring.radius) < RING_WIDTH ? strength : 0
    );
    moving = true;
  }

  field.cells = held;
  return moving;
};
