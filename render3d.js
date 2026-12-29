/* Emberfall Tales - 3D view (Three.js r149 classic build, local in vendor/). World px / 20 = 3D units. */
(function () {
  var T = THREE, S = 20, ED = Emberfall.ED, R3 = window.R3 = {};
  var scene, cam, ren, g, W, H, yaw = 0.6, pitch = 0.9, dist = 20, ents = {}, fxs = [], marker, tring, lookAt = new T.Vector3(), ray = new T.Raycaster(), gplane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  var sphG = new T.SphereGeometry(1, 8, 6), boxG = new T.BoxGeometry(1, 1, 1), coneG = new T.ConeGeometry(1, 1, 6), cylG = new T.CylinderGeometry(1, 1, 1, 8), dodG = new T.DodecahedronGeometry(1), icoG = new T.IcosahedronGeometry(1);
  var lam = {}; function L(c, em) { var k = c + (em || ''); return lam[k] || (lam[k] = new T.MeshLambertMaterial({ color: c, emissive: em || 0x000000 })); }
  function mesh(geo, mat, sx, sy, sz, x, y, z) { var m = new T.Mesh(geo, mat); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.position.set(x || 0, y || 0, z || 0); return m; }
  var jobCol = { WAR: 0xc0563a, WHM: 0xe8e8f0, BLM: 0x6a5acd, THF: 0x4a9a6a };

  function human(col, kind) {
    var gr = new T.Group(), body = mesh(kind === 'healer' ? coneG : cylG, L(col), 0.42, 1.0, 0.42, 0, 0.75, 0);
    gr.add(body); gr.userData.body = body;
    gr.add(mesh(sphG, L(0xe8c39a), 0.26, 0.26, 0.26, 0, 1.5, 0));
    if (kind === 'tank') { gr.add(mesh(sphG, L(0x9a9aaa), 0.22, 0.22, 0.22, 0.45, 1.15, 0)); gr.add(mesh(sphG, L(0x9a9aaa), 0.22, 0.22, 0.22, -0.45, 1.15, 0)); gr.add(mesh(boxG, L(0x6a6a7a), 0.1, 0.8, 0.6, -0.55, 0.8, 0.1)); gr.add(mesh(boxG, L(0xbbbbcc), 0.08, 0.08, 0.9, 0.5, 0.9, 0.3)); }
    else if (kind === 'healer') { gr.add(mesh(cylG, L(0xb08850), 0.04, 1.7, 0.04, 0.5, 0.85, 0.15)); gr.add(mesh(sphG, L(0xffe890, 0x806020), 0.12, 0.12, 0.12, 0.5, 1.75, 0.15)); }
    else if (kind === 'mage') { gr.add(mesh(coneG, L(0x40307a), 0.3, 0.6, 0.3, 0, 1.95, 0)); gr.add(mesh(cylG, L(0x8a6a40), 0.04, 1.5, 0.04, 0.5, 0.8, 0.15)); gr.add(mesh(sphG, L(0xc080ff, 0x603090), 0.12, 0.12, 0.12, 0.5, 1.6, 0.15)); }
    else { gr.add(mesh(boxG, L(0xc8c8d0), 0.08, 0.08, 0.8, 0.45, 1.0, 0.35)); }
    return gr;
  }
  function monster(m) {
    var k = m.kind, r = m.r / S, gr = new T.Group();
    if (k === 'hare') { gr.add(mesh(sphG, L(0xe0803a), r, r * 0.85, r * 1.3, 0, r * 0.9, 0)); gr.add(mesh(boxG, L(0xf0a060), 0.12, r * 1.2, 0.12, -0.2, r * 2, 0.4)); gr.add(mesh(boxG, L(0xf0a060), 0.12, r * 1.2, 0.12, 0.2, r * 2, 0.4)); gr.add(mesh(sphG, L(0xffd060, 0xaa6000), 0.07, 0.07, 0.07, -0.18, r * 1.1, 0.85)); gr.add(mesh(sphG, L(0xffd060, 0xaa6000), 0.07, 0.07, 0.07, 0.18, r * 1.1, 0.85)); }
    else if (k === 'gnasher') {
      gr.add(mesh(dodG, L(0x5a7a3a), r, r * 0.8, r * 1.3, 0, r * 0.85, 0));
      for (var i = 0; i < 6; i++) { var sp = mesh(coneG, L(0x3a4a22), 0.18, 0.6, 0.18, (i % 3 - 1) * 0.4, r * 1.6, -0.5 + (i > 2 ? 0.5 : 0)); gr.add(sp); }
      gr.add(mesh(coneG, L(0xffffff), 0.07, 0.3, 0.07, -0.25, r * 0.5, r * 1.3)); gr.add(mesh(coneG, L(0xffffff), 0.07, 0.3, 0.07, 0.25, r * 0.5, r * 1.3));
      gr.add(mesh(sphG, L(0xff3030, 0xaa0000), 0.08, 0.08, 0.08, -0.22, r * 1.1, r * 1.2)); gr.add(mesh(sphG, L(0xff3030, 0xaa0000), 0.08, 0.08, 0.08, 0.22, r * 1.1, r * 1.2));
    } else {
      gr.add(mesh(icoG, L(0x601808, 0x300800), r, r, r, 0, r * 1.05, 0));
      gr.add(mesh(coneG, L(0x1a1a1a), 0.3, 1.3, 0.3, -0.8, r * 2.0, 0.1)); gr.add(mesh(coneG, L(0x1a1a1a), 0.3, 1.3, 0.3, 0.8, r * 2.0, 0.1));
      gr.add(mesh(sphG, L(0xffe060, 0xffaa00), 0.16, 0.16, 0.16, -0.5, r * 1.3, r * 0.9)); gr.add(mesh(sphG, L(0xffe060, 0xffaa00), 0.16, 0.16, 0.16, 0.5, r * 1.3, r * 0.9));
      for (var j = 0; j < 7; j++) { var a = j / 7 * 6.283; var fl = mesh(coneG, L(0xff7a20, 0xff4000), 0.3, 1.0, 0.3, Math.cos(a) * r * 0.9, r * 1.7, Math.sin(a) * r * 0.9); gr.add(fl); gr.userData['f' + j] = fl; }
    }
    return gr;
  }

  /* ---------- effects ---------- */
  function add(o, life, upd) { scene.add(o); fxs.push({ o: o, t: 0, life: life, upd: upd }); }
  function bm(col, op) { return new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op == null ? 1 : op, depthWrite: false }); }
  function spark(p, col, n, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      var geo = o.geo || sphG, m = new T.Mesh(geo, bm(col)), sz = (o.size || 0.1) * (0.6 + Math.random() * 0.8), a = Math.random() * 6.283, sp = (o.spread == null ? 2 : o.spread) * Math.random();
      m.position.set(p.x + Math.cos(a) * (o.r || 0) * Math.random(), (p.y || 0) + (o.h || 0.8) + Math.random() * (o.vh || 0.3), p.z + Math.sin(a) * (o.r || 0) * Math.random());
      var v = new T.Vector3(Math.cos(a) * sp, (o.up == null ? 2 : o.up) * (0.5 + Math.random()), Math.sin(a) * sp);
      if (o.toward) { v.set((o.toward.x - m.position.x) * 1.5, 1.5, (o.toward.z - m.position.z) * 1.5); }
      m.scale.set(sz, o.geo ? sz * 3 : sz, sz);
      (function (m, v, sz) { add(m, o.life || 0.8, function (t, dt) { m.position.addScaledVector(v, dt); v.y -= (o.grav == null ? 4 : o.grav) * dt; m.material.opacity = 1 - t; if (o.geo) { m.rotation.x += dt * 6; m.rotation.z += dt * 4; } }); })(m, v, sz);
    }
  }
  function ring(p, col, r0, r1, life, y, thick, rise) {
    var m = new T.Mesh(new T.TorusGeometry(1, thick || 0.06, 6, 28), bm(col)); m.rotation.x = Math.PI / 2; m.position.set(p.x, y == null ? 0.1 : y, p.z);
    add(m, life, function (t) { var s = r0 + (r1 - r0) * t; m.scale.set(s, s, s); m.position.y = (y == null ? 0.1 : y) + (rise || 0) * t; m.material.opacity = 1 - t; });
  }
  function flash(p, col, r, life, h) {
    var m = new T.Mesh(sphG, bm(col, 0.8)); m.position.set(p.x, h == null ? 1 : h, p.z);
    add(m, life || 0.4, function (t) { var s = r * (0.3 + t * 0.9); m.scale.set(s, s, s); m.material.opacity = 0.8 * (1 - t); });
  }
  function proj(a, b, col, time, done) {
    var m = new T.Mesh(sphG, bm(col)); m.scale.set(0.25, 0.25, 0.25);
    add(m, time, function (t) { m.position.set(a.x + (b.x - a.x) * t, 1.3 + Math.sin(t * 3.14) * 0.4, a.z + (b.z - a.z) * t); if (t > 0.92 && done) { done(); done = null; } });
  }
  var zTex; function zTexture() {
    if (zTex) return zTex; var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.fillStyle = '#bfe0ff'; x.strokeStyle = '#2a4a8a'; x.lineWidth = 4; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.strokeText('Z', 32, 50); x.fillText('Z', 32, 50); return (zTex = new T.CanvasTexture(c));
  }
  function slash(p) {
    var m = new T.Mesh(new T.TorusGeometry(1, 0.07, 5, 18, Math.PI * 0.85), bm(0xffffff)); m.position.set(p.x, 1.2, p.z); m.rotation.set(0, Math.random() * 6.28, 0.6); var base = m.rotation.y;
    add(m, 0.35, function (t) { var s = 0.9 + t * 0.9; m.scale.set(s, s, s); m.rotation.z = 0.6 + t * 1.6; m.material.opacity = 1 - t * t; });
    var m2 = m.clone(); m2.material = bm(0xffffff, 0.7); m2.position.y = 1.0; m2.rotation.set(1.4, Math.random() * 6.28, -0.4); add(m2, 0.3, function (t) { var s = 0.7 + t * 0.8; m2.scale.set(s, s, s); m2.rotation.z = -0.4 + t * 1.8; m2.material.opacity = 0.7 * (1 - t); });
  }
  var P = { ember: 0xff7a20, frost: 0x70c8ff, gale: 0x70ff90, stone: 0xc09050 };
  function p3(e) { return { x: e.x / S, z: e.y / S }; }
  R3.event = function (e) {
    var s = e.s ? p3(e.s) : null, d = e.d ? p3(e.d) : s, k = e.k;
    if (!s || !d) return;
    if (k === 'hit') spark(d, 0xffeeaa, 4, { size: 0.07, spread: 1.5, up: 1.5, life: 0.4, h: 1 });
    else if (k === 'fire') proj(s, d, 0xff7a20, 0.3, function () { flash(d, 0xff6010, 1.6, 0.45); spark(d, 0xff9a30, 28, { size: 0.16, spread: 3, up: 3.5, life: 0.8 }); spark(d, 0xffd060, 12, { size: 0.1, spread: 2, up: 4, life: 0.6 }); ring(d, 0xff8030, 0.3, 2.4, 0.5); });
    else if (k === 'blizzard') proj(s, d, 0x80d8ff, 0.3, function () { flash(d, 0xaee8ff, 1.2, 0.35); spark(d, 0x9ee0ff, 16, { geo: coneG, size: 0.1, spread: 2.5, up: 3.5, life: 0.9, grav: 7 }); spark(d, 0xffffff, 10, { size: 0.07, spread: 2, up: 2, life: 0.6 }); ring(d, 0x80d0ff, 0.3, 2, 0.5); });
    else if (k === 'cure') { spark(d, 0x60ff80, 26, { size: 0.09, spread: 0.2, r: 0.7, up: 2.2, grav: -0.5, life: 1.1, h: 0.1, vh: 0.4 }); ring(d, 0x70ff90, 0.8, 0.8, 1, 0.1, 0.05, 1.8); flash(d, 0x60ff80, 1.0, 0.5); }
    else if (k === 'protect') (g.party()).forEach(function (m) { var q = p3(m); ring(q, 0x70d0ff, 0.9, 0.9, 1.2, 0.1, 0.07, 2); var sh = new T.Mesh(sphG, bm(0x60c0ff, 0.35)); sh.position.set(q.x, 1, q.z); add(sh, 1.2, function (t) { var sc = 1.3 + Math.sin(t * 10) * 0.05; sh.scale.set(sc, sc * 1.2, sc); sh.material.opacity = 0.35 * (1 - t); sh.position.set(m.x / S, 1, m.y / S); }); });
    else if (k === 'sleep') { for (var i = 0; i < 3; i++) (function (i) { var sp = new T.Sprite(new T.SpriteMaterial({ map: zTexture(), transparent: true, depthWrite: false })); sp.position.set(d.x, 2.2, d.z); add(sp, 1.8, function (t) { var sc = 0.6 + i * 0.25; sp.scale.set(sc, sc, 1); sp.position.set(d.x + Math.sin(t * 5 + i * 2) * 0.4, 2.2 + t * 1.8 + i * 0.3, d.z); sp.material.opacity = t < 0.1 ? t * 10 : 1 - (t - 0.1) / 0.9; }); })(i); spark(d, 0x9a8aff, 14, { size: 0.08, r: 0.8, spread: 0.3, up: 0.8, grav: -0.3, life: 1 }); ring(d, 0x9a8aff, 0.2, 1.6, 0.7); }
    else if (k === 'provoke') { ring(d, 0xff3030, 0.3, 2.2, 0.6, 1.2, 0.08); ring(d, 0xff3030, 0.2, 1.6, 0.8, 1.2, 0.06); ring(s, 0xff5050, 0.3, 1.4, 0.5); spark(d, 0xff4040, 12, { size: 0.1, up: 1.5, spread: 1.5, life: 0.6 }); }
    else if (k === 'berserk') { spark(s, 0xff4020, 24, { size: 0.12, r: 0.5, spread: 0.2, up: 3, grav: -1, life: 0.9, h: 0.2 }); ring(s, 0xff4020, 0.5, 1.5, 0.7); }
    else if (k === 'sneak') { spark(s, 0x555566, 16, { size: 0.2, r: 0.5, spread: 0.6, up: 0.8, grav: -0.2, life: 0.9, h: 0.3 }); }
    else if (k === 'steal') { spark(d, 0xffd040, 22, { size: 0.09, spread: 1, up: 2.5, life: 0.9, toward: s }); spark(d, 0xfff0a0, 8, { size: 0.07, spread: 1.5, up: 2, life: 0.7 }); }
    else if (k === 'ws') { slash(d); spark(d, 0xffffff, 10, { size: 0.07, spread: 3, up: 1.5, life: 0.4, h: 1 }); ring(s, 0xffffff, 0.3, 1.1, 0.4); }
    else if (k === 'chain') {
      var c = P[e.x.props[0]], c2 = P[e.x.props[1]];
      flash(d, c, 3.4, 0.7, 1.2); flash(d, c2, 2.2, 0.55, 1.2); ring(d, c, 0.5, 4.5, 0.8, 0.2, 0.1); ring(d, c2, 0.3, 3, 0.9, 0.5, 0.08, 1.2);
      spark(d, c, 30, { size: 0.15, spread: 4, up: 4, life: 1 }); spark(d, c2, 24, { size: 0.12, spread: 3, up: 5, life: 1.1 });
    }
    else if (k === 'burst') { ring(d, 0xe0a0ff, 0.5, 3.6, 0.7, 0.4, 0.12); ring(d, 0xffffff, 0.3, 2.6, 0.6, 1.4, 0.08); flash(d, 0xd090ff, 2.2, 0.5, 1.4); spark(d, 0xf0d0ff, 24, { size: 0.1, spread: 3, up: 5, life: 0.9 }); }
    else if (k === 'monmove') { if (e.x && e.x.aoe) { ring(s, 0xff5020, 0.5, e.x.aoe / S, 0.9, 0.2, 0.15); ring(s, 0xffb040, 0.3, e.x.aoe / S * 0.7, 0.8, 0.3, 0.1); flash(s, 0xff6020, 3, 0.5, 1); spark(s, 0xff8030, 36, { size: 0.18, spread: 6, up: 5, life: 1 }); } else { ring(d, 0xff8030, 0.3, 2, 0.5); spark(d, 0xffb060, 14, { size: 0.12, spread: 2.5, up: 3, life: 0.6 }); } }
  };
  var castCol = { fire: 0xff7a20, blizzard: 0x70c8ff, cure: 0x60ff80, protect: 0x70d0ff, sleep: 0x9a8aff };

  /* ---------- scene ---------- */
  R3.init = function (canvas, game) {
    g = game; W = canvas.width; H = canvas.height;
    ren = new T.WebGLRenderer({ canvas: canvas, antialias: true }); ren.setSize(W, H, false); ren.setClearColor(0x6a8a9a);
    scene = new T.Scene(); scene.fog = new T.Fog(0x6a8a9a, 35, 90);
    cam = new T.PerspectiveCamera(50, W / H, 0.1, 200);
    scene.add(new T.AmbientLight(0xbfc8d8, 0.75)); var sun = new T.DirectionalLight(0xfff0d0, 0.85); sun.position.set(30, 50, 20); scene.add(sun);
    var gw = ED.W / S, gh = ED.H / S;
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.fillStyle = '#2f4a28'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#365430'; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
    var tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(gw / 3, gh / 3); tex.magFilter = T.NearestFilter;
    var ground = new T.Mesh(new T.PlaneGeometry(gw, gh), new T.MeshLambertMaterial({ map: tex })); ground.rotation.x = -Math.PI / 2; ground.position.set(gw / 2, 0, gh / 2); scene.add(ground);
    var burn = new T.Mesh(new T.PlaneGeometry(330 / S, 400 / S), new T.MeshLambertMaterial({ color: 0x4a2e1c })); burn.rotation.x = -Math.PI / 2; burn.position.set(1335 / S, 0.02, 450 / S); scene.add(burn);
    var seed = 7; function rr() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 90; i++) {
      var tx = rr() * gw, tz = rr() * gh, sc = 0.7 + rr() * 0.8; if (Math.hypot(tx * S - ED.camp.x, tz * S - ED.camp.y) < 130) continue; if (tx > 57 && tz > 12 && tz < 33) continue;
      scene.add(mesh(cylG, L(0x5a3a22), 0.18 * sc, 1.2 * sc, 0.18 * sc, tx, 0.6 * sc, tz)); scene.add(mesh(coneG, L(0x1f5a2a), 0.9 * sc, 2.2 * sc, 0.9 * sc, tx, 2 * sc, tz)); scene.add(mesh(coneG, L(0x287040), 0.65 * sc, 1.6 * sc, 0.65 * sc, tx, 3 * sc, tz));
    }
    for (var j = 0; j < 40; j++) { var rx = rr() * gw, rz = rr() * gh, rs = 0.3 + rr() * 0.5; if (Math.hypot(rx * S - ED.camp.x, rz * S - ED.camp.y) < 100) continue; var rk = mesh(dodG, L(0x7a7a80), rs * 1.2, rs, rs, rx, rs * 0.5, rz); rk.rotation.y = rr() * 6; scene.add(rk); }
    var cp = ED.camp, cr = cp.r / S, cpx = cp.x / S, cpz = cp.y / S;
    var cring = new T.Mesh(new T.TorusGeometry(cr, 0.07, 6, 48), new T.MeshBasicMaterial({ color: 0xffb060 })); cring.rotation.x = Math.PI / 2; cring.position.set(cpx, 0.08, cpz); scene.add(cring);
    scene.add(mesh(coneG, L(0x8a5a30), 1.3, 2, 1.3, cpx - 1.5, 1, cpz - 1)); scene.add(mesh(sphG, L(0xff7a20, 0xff5000), 0.35, 0.35, 0.35, cpx + 1.2, 0.4, cpz + 0.8));
    var fire = new T.PointLight(0xff8030, 1.2, 14); fire.position.set(cpx + 1.2, 1.2, cpz + 0.8); scene.add(fire); R3.fire = fire;
    marker = new T.Mesh(new T.TorusGeometry(0.4, 0.05, 6, 20), new T.MeshBasicMaterial({ color: 0xffffff })); marker.rotation.x = Math.PI / 2; marker.visible = false; scene.add(marker);
    tring = new T.Mesh(new T.TorusGeometry(1, 0.06, 6, 28), new T.MeshBasicMaterial({ color: 0xffe040 })); tring.rotation.x = Math.PI / 2; tring.visible = false; scene.add(tring);
  };
  function ensure(e) {
    var o = ents[e.id]; if (o) return o;
    var gr = e.team === 'm' ? monster(e) : e.isPlayer ? human(jobCol[g.sv.main], 'player') : human(ED.trusts.filter(function (t) { return t.id === e.tid; })[0].col.replace('#', '0x') * 1, e.tid);
    if (e.isPlayer) gr.add(mesh(new T.TorusGeometry(1, 0.05, 5, 20), new T.MeshBasicMaterial({ color: 0xffffff }), 0.55, 0.55, 0.55, 0, 0.06, 0)).rotation.x = Math.PI / 2;
    var cr = new T.Mesh(new T.TorusGeometry(1, 0.06, 6, 24), new T.MeshBasicMaterial({ color: 0xffffff })); cr.rotation.x = Math.PI / 2; cr.position.y = 0.12; cr.visible = false; gr.add(cr);
    gr.userData.mon = e.team === 'm' ? e : null; gr.userData.castRing = cr; scene.add(gr);
    return (ents[e.id] = { g: gr, lx: e.x, ly: e.y, ph: Math.random() * 6, job: g.sv.main, e: e });
  }
  R3.frame = function (dt, frozen, skip) {
    var all = [g.p].concat(g.trusts, g.mons), live = {};
    all.forEach(function (e) {
      var o = ensure(e), gr = o.g; live[e.id] = 1; gr.visible = !e.dead;
      var mvx = e.x - o.lx, mvy = e.y - o.ly, moving = Math.hypot(mvx, mvy) > 0.05; o.lx = e.x; o.ly = e.y;
      if (moving) o.fa = Math.atan2(mvx, mvy);
      else if (e.team === 'm') { var pl = g.p; o.fa = Math.atan2(pl.x - e.x, pl.y - e.y); }
      else if (!e.isPlayer && e.tgtv) o.fa = Math.atan2(e.tgtv.x - e.x, e.tgtv.y - e.y);
      else if (e.isPlayer && e.engaged && e.tgt) o.fa = Math.atan2(e.tgt.x - e.x, e.tgt.y - e.y);
      if (o.fa != null) { var d = o.fa - gr.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); gr.rotation.y += d * Math.min(1, dt * 12); }
      o.ph += moving ? dt * 12 : 0; gr.position.set(e.x / S, moving ? Math.abs(Math.sin(o.ph)) * 0.12 : 0, e.y / S);
      if (e.isPlayer && o.job !== g.sv.main) { o.job = g.sv.main; gr.userData.body.material = L(jobCol[o.job]); }
      if (e.kind === 'boss') for (var j = 0; j < 7; j++) { var f = gr.userData['f' + j]; if (f) f.scale.y = 1 + Math.sin(g.t * 8 + j) * 0.3; }
      var cr = gr.userData.castRing; cr.visible = !!e.cast; if (e.cast) { cr.material.color.setHex(castCol[e.cast.id] || 0xffffff); var q = 0.9 + Math.sin(g.t * 12) * 0.12; cr.scale.set(q * 1.3, q * 1.3, q * 1.3); }
    });
    Object.keys(ents).forEach(function (id) { if (!live[id]) { scene.remove(ents[id].g); delete ents[id]; } });
    var t = g.p.tgt; if (t && !t.dead) { tring.visible = true; tring.position.set(t.x / S, 0.15, t.y / S); var sc = t.r / S + 0.5 + Math.sin(g.t * 6) * 0.06; tring.scale.set(sc, sc, sc); tring.material.color.setHex(g.p.engaged ? 0xff4040 : 0xffe040); } else tring.visible = false;
    if (marker.visible) { marker.scale.setScalar(1 + Math.sin(g.t * 8) * 0.15); if (!g.p.dest) marker.visible = false; }
    if (!frozen) for (var i = fxs.length - 1; i >= 0; i--) { var f = fxs[i]; f.t += dt; var u = f.t / f.life; if (u >= 1) { scene.remove(f.o); if (f.o.material && f.o.material.opacity != null && f.o.material.dispose) f.o.material.dispose(); if (f.o.geometry && f.o.geometry !== sphG && f.o.geometry !== coneG && f.o.geometry !== boxG) f.o.geometry.dispose(); fxs.splice(i, 1); } else f.upd(u, dt); }
    R3.fire.intensity = 1.1 + Math.sin(g.t * 11) * 0.25;
    var px = g.p.x / S, pz = g.p.y / S; lookAt.x += (px - lookAt.x) * Math.min(1, dt * 8); lookAt.z += (pz - lookAt.z) * Math.min(1, dt * 8);
    cam.position.set(lookAt.x + Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, lookAt.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(lookAt.x, 1, lookAt.z);
    if (!skip) ren.render(scene, cam);
  };
  R3.snap = function () { lookAt.set(g.p.x / S, 0, g.p.y / S); };
  R3.rotate = function (d) { yaw += d; };
  R3.tilt = function (d) { pitch = Math.max(0.35, Math.min(1.35, pitch + d)); };
  R3.zoom = function (d) { dist = Math.max(8, Math.min(45, dist + d)); };
  R3.yaw = function () { return yaw; };
  R3.mark = function (x, z) { marker.position.set(x, 0.12, z); marker.visible = true; };
  R3.pick = function (cx, cy) {
    ray.setFromCamera({ x: cx / W * 2 - 1, y: -(cy / H) * 2 + 1 }, cam);
    var groups = []; Object.keys(ents).forEach(function (id) { if (ents[id].e.team === 'm' && !ents[id].e.dead) groups.push(ents[id].g); });
    var hits = ray.intersectObjects(groups, true);
    if (hits.length) { var o = hits[0].object; while (o && !o.userData.mon) o = o.parent; if (o) return { mon: o.userData.mon }; }
    var pt = new T.Vector3(); if (ray.ray.intersectPlane(gplane, pt)) return { ground: { x: pt.x, z: pt.z } };
    return {};
  };
  R3.project = function (x, y, z) { var v = new T.Vector3(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, vis: v.z < 1 }; };
})();
