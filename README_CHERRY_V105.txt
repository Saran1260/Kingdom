Her Magical Kingdom · Dream Swing v105 · Cloudflare QA build

Open Cherry Park → Dream Swing → Ride the Dream Swing, or tap the 3D sign.
On a small embedded overview the Cherry Park button can cover the sign.
Use that menu or switch to World only and let the controls fade.

Changes
• Replaced Sakura Market at the first cottage site with a pink and gold
  flower swing. Seven attractions remain. Removed Cherry token pickups.
• The existing route leads to the landing. The princess steps on, turns
  and rides for four arcs back and forth. The bunny and fairy wait nearby.
  Includes a full view, 360° orbit, close-up and the existing photo tool.
  Exit and completion restore the selected checkpoint and camera.
• Kept the sakura ID and 0:sakura stamp. Previous stamps count, partial
  token records remain untouched and replay grants no duplicate reward.
• Restricted the legacy head shader mask to the original skinned meshes
  to prevent duplicate shader declarations on shared jewellery materials.
• Updated the v103 service-worker cache and v104 HTML entry URLs to v105.
  The ZIP has index.html at its root. No build step or deployment performed.

Verification
• JS syntax passed. Before and after checks covered all 85 circuit, laser
  and code solutions and transitions, key gating, IST boundaries, cooldown,
  lifelines, stamps and the two other token hunts. Existing art and licences
  were compared with v104. No bundled test suite was present.
• Local Chromium WebGL2 with SwiftShader. Verified the running app's
  service-worker activation, v105 cache entries, start and cancel. Simulated
  11:11 AM and PM IST while open, checked both overlays and toasts and used
  a mock granted Notification API. No closed-site push or OS delivery test.
• Browser tests with a controlled frame clock and selective rendering covered
  sign/menu entry, boarding, seat alignment, pet and pot clearance, camera
  restore, cancellation, replay, reload, PNG download, orbit, zoom, close-up,
  fallback model and completion events for the six remaining attractions.
  Inspected actual day and night renders in portrait and landscape.
  Separate geometry checks covered nine aspect ratios and the pendulum arc.

Limits
• The current GLB provides Idle, Walk and Run. The princess stands on the
  level cushion. No seated animation or model replacement. Internet access
  is required for external modules and the optional GLB.
• No hardware GPU, real phone, production Cloudflare, offline, sustained FPS
  or private access-control test. No paid services or credentials changed.
• QA still opens all 85 levels. Production needs live IST scheduling, daily
  enforcement and finalized personal questions. Current code permits five
  guesses per lock run and unlimited stage restarts. Three wrong personal
  answers trigger a 30-minute cooldown. Hints use 5/10/15 minutes of play.
