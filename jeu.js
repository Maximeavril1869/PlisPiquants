/* PlisPiquants — moteur pur (sans écran), testable sous Node. Jeu de plis à paris avec une contrainte par manche. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  var JOKER = 99;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  /* Contraintes : c = cartes distribuées ; x = expertes (option « Toutes ») ; min = joueurs minimum */
  var M = [
    { k: 'donner', q: 1, d: 1, c: 4, t: 'Après les paris, donne 1 carte à ton voisin de gauche' }, { k: 'donner', q: 1, d: -1, c: 5, t: 'Après les paris, donne 1 carte à ton voisin de droite' },
    { k: 'donner', q: 2, d: 1, c: 5, t: 'Après les paris, donne 2 cartes à ton voisin de gauche' }, { k: 'donner', q: 2, d: -1, c: 6, t: 'Après les paris, donne 2 cartes à ton voisin de droite' },
    { k: 'interdit', v: 0, c: 4, t: 'Interdit de parier 0' }, { k: 'interdit', v: 1, c: 5, t: 'Interdit de parier 1' }, { k: 'interdit', v: 0, c: 6, t: 'Interdit de parier 0' },
    { k: 'main', d: 1, c: 4, t: 'Après les paris, donne toute ta main à ton voisin de gauche' }, { k: 'main', d: -1, c: 5, t: 'Après les paris, donne toute ta main à ton voisin de droite' },
    { k: 'piocher', c: 4, t: 'Après les paris, chacun pioche une carte de plus' }, { k: 'piocher', c: 5, t: 'Après les paris, chacun pioche une carte de plus' },
    { k: 'visibles', c: 5, t: 'Après les paris, toutes les mains sont visibles' }, { k: 'visibles', c: 6, t: 'Après les paris, toutes les mains sont visibles' },
    { k: 'aveugle', c: 3, t: 'Parie avant d\'avoir vu tes cartes' }, { k: 'aveugle', c: 5, t: 'Parie avant d\'avoir vu tes cartes' },
    { k: 'simultane', c: 5, t: 'À chaque pli, tout le monde joue en même temps' }, { k: 'simultane', c: 6, t: 'À chaque pli, tout le monde joue en même temps' },
    { k: 'reussi', c: 5, t: 'Pari réussi : tu défausses autant de piments que ton pari' }, { k: 'reussi', c: 6, t: 'Pari réussi : tu défausses autant de piments que ton pari' },
    { k: 'inverse', c: 5, t: 'Valeurs inversées : le 1 est la plus forte, le 55 la plus faible' }, { k: 'inverse', c: 6, t: 'Valeurs inversées : le 1 est la plus forte, le 55 la plus faible' },
    { k: 'regard', c: 5, x: 1, t: '3 secondes pour regarder tes cartes avant de parier' }, { k: 'regard', c: 6, x: 1, t: '3 secondes pour regarder tes cartes avant de parier' },
    { k: 'premier', c: 5, x: 1, t: 'Qui remporte le premier pli prend un piment' }, { k: 'dernier', c: 5, x: 1, t: 'Qui remporte le dernier pli prend un piment' }, { k: 'bouts', c: 6, x: 1, t: 'Qui remporte le premier ou le dernier pli prend un piment' },
    { k: 'front', c: 1, x: 1, t: 'Cartes sur le front : tu vois celles des autres, pas les tiennes, jusqu\'à ton pari' }, { k: 'front', c: 3, x: 1, t: 'Cartes sur le front : tu vois celles des autres, pas les tiennes, jusqu\'à ton pari' },
    { k: 'copie', c: 5, x: 1, t: 'Interdit de copier le pari du joueur précédent' }, { k: 'copie', c: 6, x: 1, t: 'Interdit de copier le pari du joueur précédent' },
    { k: 'echange', c: 5, x: 1, t: 'Qui gagne un pli échange une carte avec le joueur de son choix' }, { k: 'echange', c: 6, x: 1, t: 'Qui gagne un pli échange une carte avec le joueur de son choix' },
    { k: 'extreme', c: 5, x: 1, t: 'Tu ne peux jouer que ta carte la plus forte ou la plus faible' }, { k: 'extreme', c: 6, x: 1, t: 'Tu ne peux jouer que ta carte la plus forte ou la plus faible' },
    { k: 'nuit', c: 4, x: 1, t: '3 secondes pour regarder tes cartes, puis paris et plis se font à l\'aveugle' },
    { k: 'numeros', c: 5, x: 1, v: [10, 20, 30, 40, 50], t: 'Un pli contenant 10, 20, 30, 40 ou 50 coûte un piment' }, { k: 'numeros', c: 6, x: 1, v: [11, 22, 33, 44, 55], t: 'Un pli contenant 11, 22, 33, 44 ou 55 coûte un piment' }, { k: 'numeros', c: 6, x: 1, v: [7, 17, 27, 37, 47], t: 'Un pli contenant 7, 17, 27, 37 ou 47 coûte un piment' },
    { k: 'designe', c: 5, x: 1, min: 3, t: 'Après les paris, désigne un joueur : tu prends aussi ses piments' }, { k: 'designe', c: 6, x: 1, min: 3, t: 'Après les paris, désigne un joueur : tu prends aussi ses piments' }
  ];
  var LIBRE = { k: 'libre', c: 5, t: 'Pas de contrainte' };
  function suiv(G, p, d) { return (p + (d || 1) + G.n) % G.n; }

  function newRound(G) {
    var m = LIBRE, d;
    if (G.opt.contraintes !== 'sans') {
      if (!G.mem.pile || !G.mem.pile.length) G.mem.pile = melange(serie(M.length).filter(function (i) { return (G.opt.contraintes === 'toutes' || !M[i].x) && (M[i].min || 2) <= G.n; }));
      m = M[G.mem.pile.pop()];
    }
    d = melange(serie(55).map(function (i) { return i + 1; }).concat(JOKER));
    var don = G.mem.don == null ? rnd(G.n) : suiv(G, G.mem.don); G.mem.don = don;
    G.R = { phase: 'paris', turn: don, don: don, m: m, c: m.c, plis: m.c, no: 0, paris: G.seats.map(function () { return null; }), pris: G.seats.map(function () { return 0; }),
      extra: G.seats.map(function () { return 0; }), choix: G.seats.map(function () { return null; }), pli: [], der: null, vues: [], main: G.seats.map(function () { return tri(d.splice(0, m.c)); }), pio: d };
    if (m.k === 'regard' || m.k === 'nuit') G.R.phase = 'regard';
  }
  function tri(a) { return a.sort(function (x, y) { return x - y; }); }
  function attend(G) {
    var R = G.R, all = serie(G.n);
    if (R.phase === 'regard' || R.phase === 'donner' || R.phase === 'designe') return all.filter(function (p) { return R.choix[p] == null; });
    if (R.phase === 'plis' && R.m.k === 'simultane') return all.filter(function (p) { return !R.pli.some(function (c) { return c.p === p; }); });
    if (R.phase === 'troc2') return [R.troc.b];
    return R.phase === 'over' ? [] : [R.turn];
  }
  function parisOk(G, p) {
    var R = G.R, a = serie(R.c + 1), mis = R.paris.filter(function (x) { return x != null; }), s = mis.reduce(function (x, y) { return x + y; }, 0);
    if (mis.length === G.n - 1) a = a.filter(function (b) { return s + b !== R.c; });
    if (R.m.k === 'interdit') a = a.filter(function (b) { return b !== R.m.v; });
    if (R.m.k === 'copie') { var av = R.paris[suiv(G, p, -1)], z = a.filter(function (b) { return b !== av; }); if (av != null && z.length) a = z; }
    return a;
  }
  function jouables(G, p) {
    var h = G.R.main[p];
    if (G.R.m.k !== 'extreme') return h.slice();
    var n = h.filter(function (c) { return c !== JOKER; }), o = h.indexOf(JOKER) >= 0 ? [JOKER] : [];
    return n.length ? o.concat(n[0], n.length > 1 ? n[n.length - 1] : []) : o;
  }
  function force(G, v) { return G.R.m.k === 'inverse' ? -v : v; }
  function meneur(G) { return G.R.pli.reduce(function (a, b) { return !a || force(G, b.v) > force(G, a.v) ? b : a; }, null); }
  function retire(h, c) { h.splice(h.indexOf(c), 1); }
  function apresParis(G) {
    var R = G.R, k = R.m.k, z;
    R.choix = R.choix.map(function () { return null; });
    if (k === 'donner') { R.phase = 'donner'; return; }
    if (k === 'designe') { R.phase = 'designe'; return; }
    if (k === 'main') { z = R.main.slice(); G.seats.forEach(function (s, p) { R.main[suiv(G, p, R.m.d)] = z[p]; }); }
    if (k === 'piocher') { R.main.forEach(function (h) { h.push(R.pio.pop()); tri(h); }); R.plis++; }
    R.phase = 'plis'; R.turn = R.don;
  }
  function finPli(G) {
    var R = G.R, w = meneur(G).p, k = R.m.k;
    R.pris[w]++; R.no++; R.der = { w: w, pli: R.pli }; R.pli = []; R.turn = w;
    if ((R.no === 1 && (k === 'premier' || k === 'bouts')) || (R.no === R.plis && (k === 'dernier' || k === 'bouts'))) R.extra[w]++;
    if (k === 'numeros' && R.der.pli.some(function (c) { return R.m.v.indexOf(c.c) >= 0; })) R.extra[w]++;
    G.note = G.seats[w].name.replace(/[<&]/g, '') + ' remporte le pli.';
    if (R.no === R.plis) finManche(G);
    else if (k === 'echange') R.phase = 'troc';
  }
  function finManche(G) {
    var R = G.R, base = R.paris.map(function (b, p) { return Math.abs(b - R.pris[p]) + R.extra[p]; });
    R.gain = base.map(function (b, p) {
      var g = b;
      if (R.m.k === 'designe') g += base[R.choix[p]];
      if (R.m.k === 'reussi' && R.paris[p] === R.pris[p]) g = -Math.min(G.totals[p], R.paris[p]);
      return g;
    });
    G.totals = G.totals.map(function (t, p) { return t + R.gain[p]; }); G.rounds.push(R.gain.slice());
    G.over = Math.max.apply(null, G.totals) >= G.opt.limite; R.phase = 'over'; G.note = '';
  }
  function act(G, p, a) {
    var R = G.R;
    if (!a) return false;
    if (R.phase === 'regard' && a.t === 'vu') { R.choix[p] = 1; if (!attend(G).length) { R.phase = 'paris'; R.turn = R.don; } return true; }
    if (R.phase === 'paris' && a.t === 'pari') {
      if (parisOk(G, p).indexOf(a.v) < 0) return false;
      R.paris[p] = a.v; R.turn = suiv(G, p); if (R.paris.indexOf(null) < 0) apresParis(G); return true;
    }
    if (R.phase === 'donner' && a.t === 'donne') {
      if (!a.c || a.c.length !== R.m.q || a.c[0] === a.c[1] || a.c.some(function (c) { return R.main[p].indexOf(c) < 0; })) return false;
      R.choix[p] = a.c.slice();
      if (!attend(G).length) {
        G.seats.forEach(function (s, q) { R.choix[q].forEach(function (c) { retire(R.main[q], c); }); });
        G.seats.forEach(function (s, q) { var v = suiv(G, q, R.m.d); R.main[v] = tri(R.main[v].concat(R.choix[q])); });
        R.phase = 'plis'; R.turn = R.don;
      }
      return true;
    }
    if (R.phase === 'designe' && a.t === 'designe') {
      if (a.q === p || !G.seats[a.q]) return false;
      R.choix[p] = a.q; if (!attend(G).length) { R.phase = 'plis'; R.turn = R.don; } return true;
    }
    if (R.phase === 'plis' && a.t === 'carte') {
      if (jouables(G, p).indexOf(a.c) < 0) return false;
      var v = a.c === JOKER ? (a.v === 0 ? 0 : 56) : a.c;
      if (R.pli.length === 0) G.note = '';
      retire(R.main[p], a.c); R.vues.push(a.c); R.pli.push({ p: p, c: a.c, v: v }); R.turn = suiv(G, p);
      if (R.pli.length === G.n) finPli(G);
      return true;
    }
    if (R.phase === 'troc' && a.t === 'troc') {
      if (a.q === p || !R.main[a.q] || R.main[p].indexOf(a.c) < 0) return false;
      R.troc = { a: p, b: a.q, c: a.c }; R.phase = 'troc2'; return true;
    }
    if (R.phase === 'troc2' && a.t === 'rend') {
      if (R.main[p].indexOf(a.c) < 0) return false;
      retire(R.main[p], a.c); retire(R.main[R.troc.a], R.troc.c); R.main[p].push(R.troc.c); R.main[R.troc.a].push(a.c);
      tri(R.main[p]); tri(R.main[R.troc.a]); R.turn = R.troc.a; R.troc = null; R.phase = 'plis'; return true;
    }
    return false;
  }
  /* ---------- Ordinateur : ne lit que ce qu'un joueur verrait ---------- */
  function proba(G, c) { var v = c === JOKER ? 56 : c; if (G.R.m.k === 'inverse' && c !== JOKER) v = 56 - v; return Math.pow(v / 56.5, Math.max(1, (G.n - 1) * .8)); }
  /* Niveau fort : essaie chaque coup sur des distributions tirées au sort parmi les cartes qu'il n'a pas vues. */
  function simule(G, p, coups, nb) {
    var R = G.R, inc = serie(55).map(function (i) { return i + 1; }).concat(JOKER).filter(function (c) { return R.main[p].indexOf(c) < 0 && R.vues.indexOf(c) < 0; }), pts = coups.map(function () { return 0; }), i, base = JSON.stringify(G);
    for (i = 0; i < nb; i++) {
      melange(inc); var d = inc.slice(), mains = R.main.map(function (h, q) { return q === p || R.m.k === 'visibles' ? h.slice() : tri(d.splice(0, h.length)); });
      coups.forEach(function (a, k) {
        var g = JSON.parse(base), n = 0; g.R.main = mains.map(function (h) { return h.slice(); }); g.R.pio = d.slice(); g.seats.forEach(function (s) { s.bot = 2; });
        act(g, p, a); while (g.R.phase !== 'over' && n++ < 200) { var q = attend(g)[0]; act(g, q, bot(g, q)); }
        g.R.gain.forEach(function (x, q) { pts[k] += q === p ? -x : x / (g.n - 1) * .35; });
      });
    }
    return coups[pts.indexOf(Math.max.apply(null, pts))];
  }
  function bot(G, p) {
    var k = G.R.m.k, ph = G.R.phase;
    if (G.seats[p].bot === 3 && ph === 'paris' && k !== 'aveugle' && k !== 'front') return simule(G, p, parisOk(G, p).map(function (v) { return { t: 'pari', v: v }; }), 14);
    if (G.seats[p].bot === 3 && ph === 'plis' && k !== 'simultane' && G.R.main[p].length > 1) { var l = []; jouables(G, p).forEach(function (c) { l.push({ t: 'carte', c: c, v: 56 }); if (c === JOKER) l.push({ t: 'carte', c: c, v: 0 }); }); if (l.length > 1) return simule(G, p, l, 14); }
    return simple(G, p);
  }
  function simple(G, p) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p], k = R.m.k;
    if (R.phase === 'regard') return { t: 'vu' };
    if (R.phase === 'paris') {
      var ok = parisOk(G, p), e = R.c / G.n;
      if (k !== 'aveugle' && k !== 'front' && k !== 'main') e = h.reduce(function (s, c) { return s + proba(G, c); }, 0);
      if (k === 'front') { var o = []; R.main.forEach(function (m, q) { if (q !== p) o = o.concat(m); }); e = R.c * Math.max(0, 1 - Math.max.apply(null, o.map(function (c) { return Math.min(c, 56); })) / 56); }
      if (niv === 1) e += Math.random() * 3 - 1.5; else if (niv === 2) e += Math.random() - .5;
      return { t: 'pari', v: ok.reduce(function (a, b) { return Math.abs(b - e) < Math.abs(a - e) ? b : a; }) };
    }
    var veut = R.paris[p] - R.pris[p], parForce = h.slice().sort(function (a, b) { return proba(G, a) - proba(G, b); });
    if (R.phase === 'donner') { var att = h.reduce(function (s, c) { return s + proba(G, c); }, 0); return { t: 'donne', c: att > veut ? parForce.slice(-R.m.q) : parForce.slice(0, R.m.q) }; }
    if (R.phase === 'designe') { var au = serie(G.n).filter(function (q) { return q !== p; }).sort(function (a, b) { return R.paris[a] - R.paris[b]; }); return { t: 'designe', q: niv === 1 ? au[rnd(au.length)] : au[0] }; }
    if (R.phase === 'troc' || R.phase === 'troc2') {
      var cx = veut > 0 ? parForce[0] : parForce[parForce.length - 1];
      if (R.phase === 'troc2') return { t: 'rend', c: cx };
      var qs = serie(G.n).filter(function (q) { return q !== p; }); return { t: 'troc', c: cx, q: qs[rnd(qs.length)] };
    }
    var j = jouables(G, p).sort(function (a, b) { return proba(G, a) - proba(G, b); }), m = R.m.k === 'simultane' ? null : meneur(G), der = R.pli.length === G.n - 1, c;
    if ((niv === 1 && Math.random() < .35) || k === 'nuit' && niv === 1) c = j[rnd(j.length)];
    else {
      var gagne = j.filter(function (x) { return !m || x === JOKER || force(G, x) > force(G, m.v); }), perd = j.filter(function (x) { return gagne.indexOf(x) < 0 || x === JOKER; });
      if (veut > 0) c = gagne.length ? (der ? gagne[0] : gagne[gagne.length - 1]) : j[0];
      else c = perd.length ? perd[perd.length - 1] : j[0];
      if (veut > 0 && !der && niv === 3 && gagne.length && h.length > veut && proba(G, c) < .35 && perd.length) c = perd[0];
    }
    var haut = veut > 0; if (R.m.k === 'inverse') haut = !haut;
    return { t: 'carte', c: c, v: haut ? 56 : 0 };
  }
  return { id: 'plispiquants', nom: 'PlisPiquants', format: 1, JOKER: JOKER, CONTRAINTES: M,
    bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6]; }, botsDefaut: function (m) { return m === 'solo' ? 3 : 2; },
    texteSolo: '2 à 8 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux',
    options: [{ k: 'contraintes', titre: 'Contraintes de manche', choix: [['sans', 'Sans'], ['normales', 'Normales'], ['toutes', 'Toutes']], def: 'normales', aide: '« Sans » pour apprendre. « Toutes » ajoute les expertes.' },
      { k: 'limite', titre: 'Fin de partie', choix: [[6, '6 piments'], [7, '7 piments']], def: 6 }],
    newRound: newRound, attend: attend, act: act, bot: bot, parisOk: parisOk, jouables: jouables, meneur: meneur,
    winners: function (G) { var m = Math.min.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
