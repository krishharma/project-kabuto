/** Damped animation channels shared between the director and helmet components (mutated per frame). */
export const anim = {
  intro: 0,
  wrap: 1,
  concept: 1,
  section: 0,
  systems: 0,
  explode: 0,
  geo: 0,
  idle: 1,
  hotspotPulse: 0, laptop: 0,
  impulseRig: 0,
  energyRig: 0,
  geoRig: 0,
  proofRig: 0,
  systemsRig: 0,
  /** 1 on the limitation slide, while the caliper is in frame. */
  limitsRig: 0,
  /** 1 while the build-process slide drives the helmet. */
  build: 0,
  /** CAD hologram visibility and print progress of the ornaments during the build sequence. */
  cad: 1,
  print: 1,
  /** Growth of the cardboard stripes from rim to crown. */
  stripes: 1,
  /** Cardboard rear neck plates (as-built). */
  neck: 1,
  /** Load-spread arrows on the shell (design-intent slide). */
  loadRig: 0,
  /** Closing tableau: ensō stroke, crimson sun, sakura. */
  finale: 0,
}

export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}
