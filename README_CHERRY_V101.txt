HER MAGICAL KINGDOM / Cherry Blossom v1.0.1
Cloudflare test edition; 85 levels open as before.
Only approved visual/performance scope. Second experience interpreted as Carousel.
8 Petal Gate pots, 4 Carousel pots, shader-based serial bulb cores/halos, procedural textured moon disc, animated spherical aurora, 260 twinkling stars, contrasting round stage numbers, six stylized birds (day flight/night roost), measured FPS label, adaptive-quality hysteresis and throttled shadow refresh.
Existing puzzles, progression, save schema, other world assets and princess model preserved.

VERIFICATION (not device GPU measurements):
PASS 1: Gate: eight pots, unique positions
PASS 2: Gate: central passage clear
PASS 3: Carousel: four pots outside ride
PASS 4: Decoration camera bounds
PASS 5: All 7 attractions: camera values across 7 aspect ratios and 3 progress points
PASS 6: Low frame rate adaptive downgrade
PASS 7: Fast frame rate recovery only after sustained samples
PASS 8: Adaptive hysteresis, no unnecessary changes
PASS 9: Tree strands geometry and bulb points finite
PASS 10: Canopy light strand outside nominal radius
PASS 11: 85 circuit solutions and transitions
PASS 12: 85 laser solutions and transitions
PASS 13: 85 code solutions and completion transitions
PASS 14: Gate floral meshes batched, all instance slots populated
PASS 15: Second attraction floral mesh batches
PASS 16: Moon disc transparency and varied surface details
PASS 17: Stars count, sky distribution and day/night
PASS 18: Bird models, daylight flight and night roost
PASS 19: Sky aurora is night-only and respects toggle
PASS 20: Round badges use contrasting sRGB texture, fog disabled
PASS 21: FPS measurement uses actual elapsed timestamps, not capped delta
PASS 22: Scene cleanup removes FPS label
TOTAL 22 distinct checks; tests of actual rendering require browser/GPU.
Night switching, aura, tree-light attachment, twinkle and geometry: all assertions passed (mock Three.js objects).

All JS parsed; old asset files byte-identical; cache paths verified.
Live Three.js shader rendering, device FPS, and visual approval require Cloudflare/device test. No claim of guaranteed 60 FPS or photorealism.
