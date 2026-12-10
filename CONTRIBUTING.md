# Contributing

1. Keep narrative and measurements in the content/data layer.
2. Add new photos under `public/assets/photos/` and reference them from `src/data/evidence.json`.
3. Fill `src/data/experiment.json` only with teacher-approved observations; leave unused fields as `null`.
4. Run `npm test` after changing `src/physics/*`.
5. Do not add attack choreography, human-head testing instructions, or invented material strengths.
