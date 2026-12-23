/* PlisPiquants — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, K = J.JOKER;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(c, x, at, v) {
    var n = c === K ? '★' : c, f = c === K ? 'jok' : 'f' + Math.min(4, Math.floor((c - 1) / 11));
    return '<' + (at ? 'button' : 'div') + ' class="c ' + f + ' ' + (x || '') + '"' + (at || '') + '>' + n + (c === K && v != null ? '<span class="p">vaut ' + v + '</span>' : '') + '</' + (at ? 'button' : 'div') + '>';
  }
  function dos(x, at) { return '<' + (at ? 'button aria-label="Carte cachée"' : 'div') + ' class="c dos ' + (x || '') + '"' + (at || '') + '>?</' + (at ? 'button' : 'div') + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, k = R.m.k, o = '', t = '', msg = '', mine = '', ac = '', S = c.S;
    G.seats.forEach(function (s, p) {
      if (p === me) return;
      var voit = (k === 'visibles' && R.phase !== 'paris') || (k === 'front' && !c.plateau && R.paris[me] == null);
      o += '<div class="opp' + (c.attend.indexOf(p) >= 0 ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>🌶 ' + G.totals[p] + '</em></div><div class="inf">' + (R.paris[p] == null ? 'pas encore parié' : R.pris[p] + ' pli' + (R.pris[p] > 1 ? 's' : '') + ' sur ' + R.paris[p]) + (R.extra[p] ? ' · +' + R.extra[p] + '🌶' : '') + '</div>' +
        (voit ? '<div class="mini">' + R.main[p].map(function (x) { return carte(x); }).join('') + '</div>' : '') + '</div>';
    });
    t = '<div class="encart contrainte"><small>Contrainte · ' + R.c + ' carte' + (R.c > 1 ? 's' : '') + '</small><b>' + R.m.t + '</b></div>';
    var pli = R.pli.length ? R.pli : (R.der && R.phase !== 'over' ? R.der.pli : []), der = !R.pli.length && R.der;
    if (pli.length) t += '<div class="rang' + (der ? ' ancien' : '') + '">' + pli.map(function (x) { return '<div class="pose">' + (k === 'simultane' && !der && x.p !== me ? dos() : carte(x.c, der && R.der.w === x.p ? 'neuf' : '', '', x.v)) + '<small>' + c.nom(x.p) + '</small></div>'; }).join('') + '</div>' + (der ? '<small class="doux">Dernier pli</small>' : '');
    var qui = R.phase === 'over' ? '' : c.nom(c.attend[0]);
    if (R.phase === 'over') msg = 'Manche terminée';
    else if (!c.actif) msg = c.attend.length > 1 ? 'On attend les autres…' : 'Au tour de ' + qui + '…';
    else msg = { regard: S.vu ? 'Retiens tes cartes !' : 'Prêt ? Tu auras 3 secondes', paris: 'Combien de plis vas-tu gagner ?', donner: 'Choisis ' + R.m.q + ' carte' + (R.m.q > 1 ? 's' : '') + ' à donner', designe: 'Qui désignes-tu ?', plis: 'Choisis ta carte', troc: S.q == null ? 'Avec qui échanges-tu ?' : 'Quelle carte donnes-tu ?', troc2: c.nom(R.troc && R.troc.a) + ' échange avec toi : quelle carte rends-tu ?' }[R.phase];
    if (me >= 0) {
      var cache = (R.phase === 'regard' && !(S.vu && c.actif)) || (k === 'aveugle' && R.paris[me] == null) || (k === 'front' && R.paris[me] == null) || (k === 'nuit' && R.phase !== 'regard');
      var ok = R.phase === 'plis' && c.actif ? J.jouables(G, me) : [], cl = c.actif && (R.phase === 'plis' || R.phase === 'donner' || R.phase === 'troc2' || (R.phase === 'troc' && S.q != null));
      mine = '<div class="titreMain">Ton pari : <b>' + (R.paris[me] == null ? '–' : R.paris[me]) + '</b> · plis gagnés : <b>' + R.pris[me] + '</b> · piments : <b>' + G.totals[me] + '</b></div><div class="main">' + R.main[me].map(function (x) {
        var can = cl && (R.phase !== 'plis' || ok.indexOf(x) >= 0), on = S.c === x || (S.l || []).indexOf(x) >= 0, cls = (can ? 'can ' : '') + (on ? 'on ' : '') + (cl && !can ? 'non' : ''), at = can ? Se('c:' + x) : '';
        return cache ? dos(cls, at) : carte(x, cls, at);
      }).join('') + '</div>';
      if (c.actif) {
        if (R.phase === 'regard' && !S.vu) ac = '<button class="btn sun"' + Se('vu') + '>Regarder mes cartes</button>';
        if (R.phase === 'paris') { var po = J.parisOk(G, me); for (var i = 0; i <= R.c; i++) ac += '<button class="btn sun pari"' + (po.indexOf(i) < 0 ? ' disabled' : '') + A({ t: 'pari', v: i }) + '>' + i + '</button>'; }
        if (R.phase === 'donner') ac = '<button class="btn sun"' + ((S.l || []).length === R.m.q ? '' : ' disabled') + A({ t: 'donne', c: S.l || [] }) + '>Donner</button>';
        if (R.phase === 'designe') G.seats.forEach(function (s, p) { if (p !== me) ac += '<button class="btn ghost"' + A({ t: 'designe', q: p }) + '>' + c.nom(p) + ' (pari ' + R.paris[p] + ')</button>'; });
        if (R.phase === 'troc' && S.q == null) G.seats.forEach(function (s, p) { if (p !== me) ac += '<button class="btn ghost"' + Se('q:' + p) + '>' + c.nom(p) + '</button>'; });
        if (S.c != null) {
          if (R.phase === 'plis') ac = S.c === K && k !== 'nuit' ? '<button class="btn sun"' + A({ t: 'carte', c: K, v: 56 }) + '>Joker à 56 (gagner)</button><button class="btn ghost"' + A({ t: 'carte', c: K, v: 0 }) + '>Joker à 0 (perdre)</button>' : '<button class="btn sun"' + A({ t: 'carte', c: S.c, v: 56 }) + '>Jouer ' + (k === 'nuit' ? 'cette carte' : 'le ' + S.c) + '</button>';
          if (R.phase === 'troc') ac = '<button class="btn sun"' + A({ t: 'troc', q: S.q, c: S.c }) + '>Donner cette carte à ' + c.nom(S.q) + '</button>';
          if (R.phase === 'troc2') ac = '<button class="btn sun"' + A({ t: 'rend', c: S.c }) + '>Rendre cette carte</button>';
        }
      }
    }
    var bilan = R.phase === 'over' ? '<ul>' + G.seats.map(function (s, p) { return '<li>' + c.nom(p) + ' : pari ' + R.paris[p] + ', ' + R.pris[p] + ' pli' + (R.pris[p] > 1 ? 's' : '') + ' → <b>' + (R.gain[p] > 0 ? '+' : '') + R.gain[p] + ' 🌶</b></li>'; }).join('') + '</ul>' : '';
    return { sous: 'Fin à ' + G.opt.limite + ' piments', opps: o, table: t, msg: msg, mine: mine, actions: ac, bilan: bilan };
  }
  window.Vue = { masquable: true, rend: rend,
    chrono: function (c) { return c.R.phase === 'regard' && c.S.vu ? { cle: 'v' + c.G.roundNo, s: 3, a: { t: 'vu' } } : null; },
    sel: function (S, s, c) {
      if (s === 'vu') { S.vu = 1; return; }
      var v = +s.slice(2); if (s[0] === 'q') { S.q = v; return; }
      if (c.R.phase === 'donner') { S.l = S.l || []; var i = S.l.indexOf(v); if (i >= 0) S.l.splice(i, 1); else { S.l.push(v); if (S.l.length > c.R.m.q) S.l.shift(); } } else S.c = S.c === v ? null : v;
    },
    hero: function () { return [7, 21, 34, 55, K].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Deviner exactement combien de plis tu vas gagner. Chaque pli d\'écart coûte un piment. Dès qu\'un joueur atteint la limite, la partie s\'arrête : celui qui a le moins de piments gagne.</p><h4>Une manche</h4><ul><li>Une contrainte est révélée : elle fixe le nombre de cartes et ajoute une règle.</li><li>Le donneur parie en premier. La somme des paris ne peut pas être égale au nombre de cartes : le dernier doit s\'adapter.</li><li>Le donneur entame. Chacun joue la carte qu\'il veut, la plus forte remporte le pli et son propriétaire entame le suivant.</li></ul><h4>Les cartes</h4><p>De 1 à 55, une seule fois chacune, plus un joker. En jouant le joker, tu décides s\'il vaut 0 ou 56.</p>' };
})();
