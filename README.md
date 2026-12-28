# ShadeShift

A local, illustrated planning exercise for UrbanForge. Four bus stops compete for two equal-cost canopies. Which pair leaves the fewest passenger-minutes in direct sunlight after accounting for building shade?

Open **index.html** directly in a modern browser. No build, installation, connection, account or API key is needed. Run `node test.js` from this directory to reproduce the checks.

## Try the decision

1. Start at **09:00**. Market and Gardens win. Select B to see why the busier Library loses to Gardens. Buildings shade Library at 10 of 12 samples.
2. Select **15:00**. Library and Arcade win. Market still has the most riders, but all 12 samples there are already shaded.
3. Select **Both hours** to make one permanent choice. The illustration keeps the last selected instant. The totals include both hours. The busiest pair wins here too.
4. Select **Test rider counts ±20%**. The chosen pair stays fixed while all 16 independent high/low combinations are compared with a fresh optimum. Both-hours defaults stay optimal in 12 cases. The largest loss is 30 passenger-minutes. This is a sensitivity check, not a probability.
5. Edit riders per hour (0–999). For example, set Library to 300 at 09:00. Its remaining exposure now justifies a roof over Gardens. Reset restores the original scenario.

| Window | Minimum-exposure pair | Before roofs | After chosen pair | After busiest first |
| --- | --- | ---: | ---: | ---: |
| 09:00–10:00 | A Market + C Gardens | 588 | 48 | 216 |
| 15:00–16:00 | B Library + D Arcade | 420 | 0 | 180 |
| Both hours | A Market + B Library | 1,008 | 396 | 396 |

Units are modelled uncovered passenger-minutes. These numbers are reproducible outputs of fictional inputs. There was no city deployment, passenger study or measurement of temperatures or health effects. Existing city shelter rankings are outside this exercise. No claim of inventing shelter prioritisation is made.

## Model and implementation

- `model.js` defines a 52 × 46 m schematic block, eight rectangular buildings, four point stops and hourly counts of 54, 48, 36 and 30. East is positive x and south is positive y. Hours use the same counts.
- The illustrative sun path uses azimuth `180 + 22(t − 12.5)` degrees clockwise from north and elevation `62 − 3(t − 12.5)²` degrees above the horizon. It is only used in the two example hours. It does not represent any date or location.
- For height h, azimuth A and elevation E, translate the roof footprint by `h × (−sin A, cos A) / tan E`. The convex hull of the footprint and translated corners is the ground shadow. Boundary points count as shaded. Overlaps count once.
- `atlas.js` draws the SVG city and these same shadow polygons at the displayed instant. `app.js` links the selection, rider edits, map, explanation and comparison. Each hour uses 12 midpoint samples, beginning two minutes and thirty seconds past the hour. A snapshot can differ from the hourly result.
- Passenger-minutes equal hourly riders × six minutes × fraction of samples in sun, summed across selected hours. This approximates uniform demand. Each canopy covers the entire wait at one point. The planner evaluates all six distinct pairs, preferring more combined riders and then earlier stop letters on ties. Busiest first ignores shadows and breaks ties by letter. Exactly two sites are listed even when fewer would remove all exposure.
- The stress check rounds each varied count to the nearest rider. It recomputes all six alternatives for each combination, including ties. The worst loss compares the fixed original choice against the best choice for that combination.

## Checks and limits

`test.js` independently shoots a ray towards the sun and intersects the x and y slabs of each building, with ray height bounded by ground and roof. All **768** checks (8 buildings × 4 stops × 24 midpoints) agreed with the polygon method, including 60 hits and 708 misses. Separate tests check shadow boundaries, default outcomes, changed counts, ties, sensitivity and all six pairs across 768 rider/window scenarios. This validates implementation consistency, not physical accuracy.

The key lesson is that the busiest stop can already have shade. Choosing one pair for both windows also changes the answer. Real planning would require measured queues and waits, local solar positions, obstacles, canopy geometry, access, costs, capacity and community priorities. Trees, vehicles, awnings, people and roof details are illustrations only. Reflected heat, terrain, cloud cover and the movement of passengers within a stop are excluded.

## AI contribution disclosure

Muhammad Ahmad requested the project campaign and set the design quality expectation. OpenAI Codex proposed the specific ShadeShift idea, scenario, design details and experiments. OpenAI Codex generated the visual design, original SVG illustration, HTML, CSS, JavaScript implementation, tests, interface text and documentation. Codex ran the software checks and inspected rendered layouts. The app itself uses deterministic geometry and arithmetic and runs no AI model. There are no third-party map tiles, external illustrations or live data feeds.
