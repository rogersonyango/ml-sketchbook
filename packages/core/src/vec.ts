/** A point or direction in two dimensions. Every sketch so far lives in 2D so it can be drawn. */
export type Vec2 = readonly [number, number];

export const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
export const scale = (k: number, a: Vec2): Vec2 => [k * a[0], k * a[1]];
export const norm = (a: Vec2): number => Math.hypot(a[0], a[1]);
export const isFiniteVec = (a: Vec2): boolean => Number.isFinite(a[0]) && Number.isFinite(a[1]);
