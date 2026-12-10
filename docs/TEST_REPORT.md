# Test report — PROJECT KABUTO

## Commands

| Command | Result |
| --- | --- |
| `npm test` | 9/9 physics unit tests pass |
| `npm run validate:assets` | Six STLs present |
| `npm run build` | Success (type-checked) |
| `npm run dev` | Served at `http://localhost:5174/` on this machine |

## Physics coverage

- Fixed-impulse pulse area conserved across Δt
- Triangular peak = 2× rectangular for matched J, Δt
- Smooth pulse normalized to J
- Work W = Fd analytic case
- Inch → mm conversions (8.75 in → ≈222 mm reported)
- Nominal pressure rejects non-positive area

## Visual verification

All 13 slides captured at 1440×900 with headless Chrome (`#/scene/<id>` deep links, reduced motion forced so transitions settle).

## Known limitations

- STL placements on the dome are presentation transforms, not metrology
- No photos of the current wrapped build yet
- Demonstration outcomes intentionally pending
