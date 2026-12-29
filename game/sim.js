// Pure curling simulation core — shared by index.html (classic script) and test_physics.mjs (Node).
// No network, no assets, deterministic given inputs.
(function (root) {
  'use strict';
  var R = 17;                 // stone radius px
  var FRICTION = 62;          // px/s^2 deceleration on pebbled ice
  var SWEEP_FACTOR = 0.52;    // sweeping polishes ice: friction multiplier
  var CURL = 13;              // lateral accel px/s^2 at full handle, scaled by speed
  var REST = 0.92;            // stone-stone restitution (granite is lively)
  var HOUSE = { x: 1010, y: 360, rings: [150, 105, 62, 26] };

  function speed(s) { return Math.hypot(s.vx, s.vy); }

  // Advance one stone dt seconds. opts: {sweep:bool, handle:-1|0|1}
  function stepStone(s, dt, opts) {
    opts = opts || {};
    var v = speed(s);
    if (v <= 0) return s;
    var ux = s.vx / v, uy = s.vy / v;
    // curl: lateral acceleration perpendicular to travel, fades as stone dies
    var handle = opts.handle || 0;
    var curlA = CURL * handle * Math.min(1, v / 220);
    s.vx += -uy * curlA * dt;
    s.vy += ux * curlA * dt;
    // friction along travel direction
    var dec = FRICTION * (opts.sweep ? SWEEP_FACTOR : 1);
    var nv = Math.max(0, v - dec * dt);
    if (nv === 0) { s.vx = 0; s.vy = 0; }
    else { var k = nv / speed(s); s.vx *= k; s.vy *= k; }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    return s;
  }

  // Elastic-ish collision between equal-mass stones; returns true if they touched.
  function collide(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var d2 = dx * dx + dy * dy, min = 2 * R;
    if (d2 >= min * min || d2 === 0) return false;
    var d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
    var overlap = (min - d) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap;
    b.x += nx * overlap; b.y += ny * overlap;
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rel = rvx * nx + rvy * ny;
    if (rel >= 0) return true;
    var imp = -(1 + REST) / 2 * rel;
    a.vx -= imp * nx; a.vy -= imp * ny;
    b.vx += imp * nx; b.vy += imp * ny;
    return true;
  }

  function distToButton(s) { return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y); }

  // Score an end: only the team with the closest stone scores, one per stone
  // closer than the opponent's best. Stones outside the house ring don't count.
  function scoreEnd(stones) {
    var inHouse = stones.filter(function (s) { return distToButton(s) <= HOUSE.rings[0] + R; });
    if (!inHouse.length) return { team: null, points: 0 };
    inHouse.sort(function (a, b) { return distToButton(a) - distToButton(b); });
    var winner = inHouse[0].team, pts = 0;
    for (var i = 0; i < inHouse.length; i++) {
      if (inHouse[i].team !== winner) break;
      pts++;
    }
    return { team: winner, points: pts };
  }

  var api = { R: R, FRICTION: FRICTION, SWEEP_FACTOR: SWEEP_FACTOR, CURL: CURL,
              REST: REST, HOUSE: HOUSE, speed: speed, stepStone: stepStone,
              collide: collide, distToButton: distToButton, scoreEnd: scoreEnd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CurlSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
