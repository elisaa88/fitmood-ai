/* FitMood AI – prototipo (Fase 1): schermate navigabili con dati di esempio, nessun servizio esterno. */
(function () {
  "use strict";

  /* ---------- dati di esempio ---------- */
  var NEUTRI = ["bianco", "nero", "beige", "sabbia", "cammello", "grigio", "denim", "blu notte", "cuoio", "marrone"];
  var PALETTE = { nome: "Autunno caldo", colori: [["#C19A6B", "cammello"], ["#A3AA97", "salvia"], ["#A2472F", "mattone"], ["#C9A23F", "senape"], ["#6B4A33", "cioccolato"], ["#3F5A3B", "oliva"], ["#E8DCC4", "crema"], ["#8A5A3B", "cuoio"]],
    evita: [["#FF4FA3", "fucsia"], ["#00B3E6", "azzurro ghiaccio"], ["#C0C0C0", "argento"]] };
  var ARMADIO = [
    { id: "t1", nome: "T-shirt bianca", cat: "top", forma: "tshirt", hex: "#FFFFFF", colore: "bianco", occ: ["tempo libero", "lavoro"], stili: ["casual", "minimal"] },
    { id: "t2", nome: "Camicia azzurra", cat: "top", forma: "camicia", hex: "#A9C3D9", colore: "azzurro", occ: ["lavoro", "serata"], stili: ["classico"] },
    { id: "t3", nome: "Maglione cammello", cat: "top", forma: "maglione", hex: "#C19A6B", colore: "cammello", occ: ["lavoro", "tempo libero"], stili: ["classico", "minimal", "casual"], caldo: true },
    { id: "t4", nome: "Blusa nera", cat: "top", forma: "camicia", hex: "#1E1E1E", colore: "nero", occ: ["serata", "lavoro", "cerimonia"], stili: ["romantico", "classico", "minimal"] },
    { id: "t5", nome: "Felpa grigia", cat: "top", forma: "maglione", hex: "#9A9A9A", colore: "grigio", occ: ["sport", "tempo libero"], stili: ["sportivo", "casual"], caldo: true },
    { id: "b1", nome: "Jeans dritti", cat: "pantaloni", forma: "pantaloni", hex: "#3F5A7A", colore: "denim", occ: ["tempo libero", "lavoro"], stili: ["casual", "minimal"] },
    { id: "b2", nome: "Pantaloni sartoriali sabbia", cat: "pantaloni", forma: "pantaloni", hex: "#D9C3A8", colore: "sabbia", occ: ["lavoro", "cerimonia"], stili: ["classico", "minimal"] },
    { id: "b3", nome: "Gonna midi salvia", cat: "gonne", forma: "gonna", hex: "#A3AA97", colore: "salvia", occ: ["tempo libero", "serata", "lavoro"], stili: ["romantico", "minimal"] },
    { id: "b4", nome: "Pantaloni neri", cat: "pantaloni", forma: "pantaloni", hex: "#232323", colore: "nero", occ: ["serata", "lavoro"], stili: ["classico", "minimal"] },
    { id: "b5", nome: "Leggings neri", cat: "pantaloni", forma: "pantaloni", hex: "#202020", colore: "nero", occ: ["sport"], stili: ["sportivo"] },
    { id: "d1", nome: "Abito mattone", cat: "abiti", forma: "abito", hex: "#A2472F", colore: "mattone", occ: ["serata", "cerimonia"], stili: ["romantico", "classico"] },
    { id: "o1", nome: "Trench beige", cat: "capispalla", forma: "cappotto", hex: "#CDB58F", colore: "beige", occ: ["lavoro", "tempo libero", "serata"], stili: ["classico", "minimal"] },
    { id: "o2", nome: "Blazer nero", cat: "capispalla", forma: "giacca", hex: "#262626", colore: "nero", occ: ["lavoro", "serata", "cerimonia"], stili: ["classico", "minimal"] },
    { id: "o3", nome: "Piumino blu notte", cat: "capispalla", forma: "cappotto", hex: "#24324A", colore: "blu notte", occ: ["tempo libero", "sport"], stili: ["casual", "sportivo"], caldo: true },
    { id: "s1", nome: "Sneakers bianche", cat: "scarpe", forma: "scarpe", hex: "#F2F2F2", colore: "bianco", occ: ["tempo libero", "sport", "lavoro"], stili: ["casual", "sportivo", "minimal"] },
    { id: "s2", nome: "Mocassini cioccolato", cat: "scarpe", forma: "scarpe", hex: "#6B4A33", colore: "marrone", occ: ["lavoro", "tempo libero"], stili: ["classico"] },
    { id: "s3", nome: "Décolleté nere", cat: "scarpe", forma: "tacco", hex: "#151515", colore: "nero", occ: ["serata", "cerimonia"], stili: ["romantico", "classico"] },
    { id: "a1", nome: "Borsa in cuoio", cat: "accessori", forma: "borsa", hex: "#8A5A3B", colore: "cuoio", occ: ["lavoro", "tempo libero", "serata"], stili: ["classico", "casual", "minimal"] },
    { id: "a2", nome: "Foulard senape", cat: "accessori", forma: "foulard", hex: "#C9A23F", colore: "senape", occ: ["lavoro", "tempo libero"], stili: ["romantico", "classico"] }
  ];
  var CATEGORIE = [["", "Tutto"], ["top", "Top"], ["pantaloni", "Pantaloni"], ["gonne", "Gonne"], ["abiti", "Abiti"], ["capispalla", "Capispalla"], ["scarpe", "Scarpe"], ["accessori", "Accessori"]];
  var OCCASIONI = ["lavoro", "tempo libero", "serata", "cerimonia", "sport"];
  var STILI = ["classico", "casual", "minimal", "romantico", "sportivo"];
  var METEO = { citta: "Milano", gradi: 12, cielo: "Nuvoloso", icona: "☁️" };

  /* ---------- disegni dei capi (SVG) ---------- */
  var FORME = {
    tshirt: "M30 18 L42 12 Q50 19 58 12 L70 18 L85 33 L74 43 L68 37 L68 87 L32 87 L32 37 L26 43 L15 33 Z",
    camicia: "M30 16 L42 11 L50 20 L58 11 L70 16 L84 66 L75 69 L68 40 L68 88 L32 88 L32 40 L25 69 L16 66 Z",
    maglione: "M30 16 L42 12 Q50 18 58 12 L70 16 L86 70 L76 73 L68 40 L68 88 L32 88 L32 40 L24 73 L14 70 Z",
    pantaloni: "M30 10 L70 10 L75 90 L57 90 L50 38 L43 90 L25 90 Z",
    gonna: "M35 14 L65 14 L80 86 L20 86 Z",
    abito: "M39 8 L44 8 Q50 15 56 8 L61 8 L63 33 L58 40 L77 90 L23 90 L42 40 L37 33 Z",
    cappotto: "M32 10 L44 8 L50 28 L56 8 L68 10 L84 28 L82 82 L73 82 L70 44 L70 94 L30 94 L30 44 L27 82 L18 82 L16 28 Z",
    giacca: "M32 12 L44 10 L50 32 L56 10 L68 12 L84 30 L82 74 L73 74 L70 44 L70 82 L30 82 L30 44 L27 74 L18 74 L16 30 Z",
    scarpe: "M8 66 L8 52 L24 52 Q28 61 42 63 L44 72 L8 72 Z M52 66 L52 52 L68 52 Q72 61 86 63 L88 72 L52 72 Z",
    tacco: "M10 70 L14 48 Q20 46 24 50 Q32 62 44 64 L45 70 L22 70 L20 78 L17 78 L18 70 Z M52 70 L56 48 Q62 46 66 50 Q74 62 86 64 L87 70 L64 70 L62 78 L59 78 L60 70 Z",
    borsa: "M22 40 L78 40 L82 86 L18 86 Z",
    foulard: "M18 28 L82 28 L50 84 Z"
  };
  var EXTRA = {
    camicia: '<path d="M50 20 L50 88" stroke="rgba(24,24,24,.18)" stroke-width="1.2"/><circle cx="50" cy="34" r="1.4" fill="rgba(24,24,24,.3)"/><circle cx="50" cy="50" r="1.4" fill="rgba(24,24,24,.3)"/><circle cx="50" cy="66" r="1.4" fill="rgba(24,24,24,.3)"/>',
    cappotto: '<path d="M50 28 L50 94" stroke="rgba(24,24,24,.2)" stroke-width="1.2"/>',
    giacca: '<path d="M50 32 L50 82" stroke="rgba(24,24,24,.2)" stroke-width="1.2"/>',
    borsa: '<path d="M36 40 Q36 18 50 18 Q64 18 64 40" fill="none" stroke="rgba(24,24,24,.55)" stroke-width="3"/>',
    pantaloni: '<path d="M30 16 L70 16" stroke="rgba(24,24,24,.15)" stroke-width="1.2"/>'
  };
  function disegno(c) {
    return '<svg viewBox="0 0 100 100" role="img" aria-label="' + c.nome + '"><path d="' + FORME[c.forma] + '" fill="' + c.hex +
      '" stroke="rgba(24,24,24,.22)" stroke-width="1.2" stroke-linejoin="round"/>' + (EXTRA[c.forma] || "") + "</svg>";
  }

  /* ---------- piccoli aiuti ---------- */
  var $app = document.getElementById("app");
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; }
  function toast(msg) {
    var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function capo(id) { return ARMADIO.filter(function (c) { return c.id === id; })[0]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var STATO = { pagina: "oggi", cat: "", occ: "lavoro", stile: "classico", proposta: 0, valigia: null };

  /* ---------- il "motore" degli outfit: regole di stile (niente AI a pagamento) ---------- */
  function elenco(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; }
  function inPalette(c) { return PALETTE.colori.some(function (p) { return p[1] === c.colore; }) || c.colore === "beige" || c.colore === "sabbia"; }
  function neutro(c) { return NEUTRI.indexOf(c.colore) >= 0; }
  function adatto(c, occ) { return c.occ.indexOf(occ) >= 0; }
  function punteggio(capi, stile, gradi) {
    var p = 0, colorati = capi.filter(function (c) { return !neutro(c); }).length;
    capi.forEach(function (c) { if (c.stili.indexOf(stile) >= 0) p += 2; if (inPalette(c)) p += 1.5; });
    if (colorati === 0) p += 1; else if (colorati === 1) p += 3; else p -= 2 * (colorati - 1);
    if (gradi < 15 && capi.some(function (c) { return c.caldo || c.cat === "capispalla"; })) p += 2;
    return p;
  }
  function outfit(occ, stile, gradi) {
    var tops = ARMADIO.filter(function (c) { return c.cat === "top" && adatto(c, occ); });
    var sotto = ARMADIO.filter(function (c) { return (c.cat === "pantaloni" || c.cat === "gonne") && adatto(c, occ); });
    var scarpe = ARMADIO.filter(function (c) { return c.cat === "scarpe" && adatto(c, occ); });
    var spalla = ARMADIO.filter(function (c) { return c.cat === "capispalla" && adatto(c, occ); });
    var acc = ARMADIO.filter(function (c) { return c.cat === "accessori" && adatto(c, occ); });
    var basi = [];
    tops.forEach(function (t) { sotto.forEach(function (s) { basi.push([t, s]); }); });
    ARMADIO.filter(function (c) { return c.cat === "abiti" && adatto(c, occ); }).forEach(function (a) { basi.push([a]); });
    var tutti = [];
    basi.forEach(function (b) {
      scarpe.forEach(function (sc) {
        var capi = b.concat([sc]);
        if (gradi < 18 && spalla.length) {
          var migliore = spalla.slice().sort(function (x, y) { return punteggio(capi.concat([y]), stile, gradi) - punteggio(capi.concat([x]), stile, gradi); })[0];
          capi.push(migliore);
        }
        var a = acc.filter(function (x) { return x.stili.indexOf(stile) >= 0; })[0];
        if (a) capi.push(a);
        tutti.push({ capi: capi, p: punteggio(capi, stile, gradi) });
      });
    });
    tutti.sort(function (x, y) { return y.p - x.p; });
    return tutti.slice(0, 5);
  }
  function perche(capi, occ, gradi) {
    var r = [], pal = capi.filter(inPalette).map(function (c) { return c.colore; });
    var colorati = capi.filter(function (c) { return !neutro(c); });
    if (pal.length) r.push(cap(elenco(pal.filter(function (x, i) { return pal.indexOf(x) === i; }))) + (pal.length > 1 ? " sono" : " è") + " nella tua palette " + PALETTE.nome + ".");
    if (colorati.length <= 1) r.push(colorati.length ? "Base neutra con un solo punto di colore: " + colorati[0].colore + "." : "Tutto su toni neutri: elegante e facile da abbinare.");
    if (gradi < 18 && capi.some(function (c) { return c.cat === "capispalla"; })) r.push("Ci sono " + gradi + "°: aggiungiamo un capospalla.");
    r.push("Adatto a: " + occ + ".");
    return r;
  }
  function look(capi, grande) {
    return '<div class="look">' + capi.slice(0, 5).map(function (c, i) {
      return '<div class="tile"' + (i === 0 && grande ? "" : "") + ">" + disegno(c) + "</div>";
    }).join("") + "</div>";
  }

  /* ---------- schermate ---------- */
  var SCHERMATE = {
    oggi: function () {
      var o = outfit("lavoro", "classico", METEO.gradi)[STATO.proposta % 5];
      return '<header class="top"><div class="logo">FitMood <i>AI</i></div><span class="proto">Prototipo</span></header>' +
        '<div class="stack"><div><p class="eyebrow">Buongiorno</p><h1>Cosa indossi oggi?</h1></div>' +
        '<div class="card meteo"><div style="font-size:34px" aria-hidden="true">' + METEO.icona + '</div><div class="gradi">' + METEO.gradi + '°</div>' +
        '<div><b>' + METEO.citta + '</b><div class="muted small">' + METEO.cielo + " · meglio qualcosa sopra</div></div></div>" +
        '<section class="card stack"><div class="row between"><div><p class="eyebrow">Outfit del giorno</p><h2>Lavoro, classico</h2></div></div>' +
        look(o.capi, true) +
        '<ul class="why">' + perche(o.capi, "lavoro", METEO.gradi).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        '<div class="cols2"><button class="btn light" data-az="altro">↻ Un altro</button><button class="btn" data-az="indossato">Lo indosso</button></div></section>' +
        '<section class="card row" style="gap:14px"><div class="swatches mini" aria-hidden="true">' + PALETTE.colori.slice(0, 3).map(function (p) { return '<div class="sw" style="background:' + p[0] + ';width:30px;height:30px"></div>'; }).join("") +
        '</div><div><b>La tua palette: ' + PALETTE.nome + '</b><div class="muted small">Scopri i colori che ti valorizzano</div></div></section></div>';
    },
    armadio: function () {
      var capi = ARMADIO.filter(function (c) { return !STATO.cat || c.cat === STATO.cat; });
      return '<header class="top"><div><p class="eyebrow">Il tuo armadio</p><h1>' + ARMADIO.length + ' capi</h1></div><span class="proto">Esempio</span></header>' +
        '<div class="chips" role="group" aria-label="Categorie">' + CATEGORIE.map(function (c) {
          return '<button class="chip" data-cat="' + c[0] + '" aria-pressed="' + (STATO.cat === c[0]) + '">' + c[1] + "</button>";
        }).join("") + "</div>" +
        '<div class="grid" style="margin-top:16px">' + capi.map(function (c) {
          return '<button class="item" data-capo="' + c.id + '"><div class="tile">' + disegno(c) + "</div><b>" + c.nome + "</b><span>" + cap(c.colore) + " · " + c.occ.join(", ") + "</span></button>";
        }).join("") + "</div>";
    },
    outfit: function () {
      var lista = outfit(STATO.occ, STATO.stile, METEO.gradi);
      return '<header class="top"><div><p class="eyebrow">Crea outfit</p><h1>Per quale occasione?</h1></div></header><div class="stack">' +
        '<div class="chips" role="group" aria-label="Occasione">' + OCCASIONI.map(function (o) { return '<button class="chip" data-occ="' + o + '" aria-pressed="' + (STATO.occ === o) + '">' + cap(o) + "</button>"; }).join("") + "</div>" +
        '<div class="chips" role="group" aria-label="Stile">' + STILI.map(function (s) { return '<button class="chip" data-stile="' + s + '" aria-pressed="' + (STATO.stile === s) + '">' + cap(s) + "</button>"; }).join("") + "</div>" +
        '<p class="muted small" style="margin:0">' + METEO.icona + " " + METEO.citta + ", " + METEO.gradi + "° · " + lista.length + " proposte con i capi del tuo armadio</p>" +
        (lista.length ? lista.slice(0, 3).map(function (o, i) {
          return '<section class="card stack"><div class="row between"><h3>Proposta ' + (i + 1) + '</h3><button class="chip" data-az="salva">♡ Salva</button></div>' + look(o.capi, true) +
            '<ul class="why">' + perche(o.capi, STATO.occ, METEO.gradi).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
            '<button class="btn light full" data-az="prova">Prova virtuale <span class="fase">Fase 4</span></button></section>';
        }).join("") : '<div class="card">Nel tuo armadio mancano capi per questa occasione. <b>Shopping intelligente</b> ti suggerirà cosa aggiungere (Fase 4).</div>') +
        '<section class="card stack"><div><p class="eyebrow">In viaggio?</p><h2>Valigia AI</h2></div>' +
        '<div class="cols2"><label class="field">Dove vai<input id="dove" value="Parigi"></label><label class="field">Quanti giorni<select id="giorni">' +
        [2, 3, 4, 5, 7].map(function (n) { return "<option" + (n === 3 ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label></div>" +
        '<button class="btn full" data-az="valigia">Prepara la valigia</button><div id="valigia"></div></section></div>';
    },
    profilo: function () {
      return '<header class="top"><div><p class="eyebrow">Profilo</p><h1>Il tuo stile</h1></div></header><div class="stack">' +
        '<section class="card row" style="gap:16px"><div class="avatar" aria-hidden="true">E</div><div class="stack" style="gap:8px"><b>La tua foto</b>' +
        '<span class="muted small">Serve per armocromia e silhouette. Resta sul tuo telefono.</span><button class="btn light" data-az="foto">Carica una foto <span class="fase">Fase 3</span></button></div></section>' +
        '<section class="card stack"><div><p class="eyebrow">Armocromia</p><h2>' + PALETTE.nome + "</h2></div>" +
        '<p class="muted small" style="margin:0">Pelle calda, occhi nocciola, capelli castani. Ti valorizzano i colori caldi e polverosi.</p>' +
        '<div class="swatches">' + PALETTE.colori.map(function (p) { return '<figure><div class="sw" style="background:' + p[0] + '"></div>' + p[1] + "</figure>"; }).join("") + "</div>" +
        '<p class="eyebrow" style="margin:6px 0 0">Da evitare vicino al viso</p><div class="swatches">' + PALETTE.evita.map(function (p) { return '<figure><div class="sw" style="background:' + p[0] + '"></div>' + p[1] + "</figure>"; }).join("") + "</div>" +
        '<p class="muted small" style="margin:0">Risultato indicativo: non sostituisce una consulente d\'immagine.</p></section>' +
        '<section class="card stack"><div><p class="eyebrow">Silhouette</p><h2>Clessidra</h2></div><ul class="why">' +
        "<li>Segna il punto vita: cinture, abiti a portafoglio, blazer avvitati.</li><li>Tessuti morbidi che seguono le curve.</li><li>Evita i capi molto larghi e senza forma.</li></ul></section>" +
        '<section class="card stack"><div><p class="eyebrow">Misure · facoltative</p></div><div class="cols2">' +
        '<label class="field">Altezza (cm)<input inputmode="numeric" placeholder="165"></label><label class="field">Taglia<select><option>XS</option><option>S</option><option selected>M</option><option>L</option><option>XL</option></select></label></div></section>' +
        '<section class="card stack"><div><p class="eyebrow">Privacy</p><h3>I tuoi dati sono tuoi</h3></div>' +
        '<div class="note"><span aria-hidden="true">🔒</span><span>Foto e misure vengono analizzate <b>sul tuo telefono</b> e non vengono condivise. Puoi cancellare tutto quando vuoi.</span></div>' +
        '<button class="btn light full" data-az="cancella">Cancella tutti i miei dati</button></section></div>';
    }
  };

  /* ---------- il foglio "Aggiungi" ---------- */
  function aggiungi() {
    var v = h('<div class="velo" role="dialog" aria-modal="true" aria-label="Aggiungi"><div class="foglio"><div class="row between"><h2>Aggiungi al tuo armadio</h2>' +
      '<button class="chip" data-chiudi aria-label="Chiudi">✕</button></div>' +
      '<button class="opz" data-az="video"><span class="ic">🎥</span><span><b>Scansiona l\'armadio</b><span class="fase">Fase 3</span><small>Riprendi l\'armadio: riconosciamo i capi visibili</small></span></button>' +
      '<button class="opz" data-az="fotocapo"><span class="ic">📷</span><span><b>Foto di un capo</b><span class="fase">Fase 2</span><small>Scatta: categoria e colore si compilano da soli</small></span></button>' +
      '<button class="opz" data-az="mano"><span class="ic">✍️</span><span><b>Aggiungi a mano</b><span class="fase">Fase 2</span><small>Nome, categoria, colore e occasioni</small></span></button></div></div>').firstChild;
    v.addEventListener("click", function (e) {
      if (e.target === v || e.target.closest("[data-chiudi]")) { v.remove(); return; }
      if (e.target.closest(".opz")) { v.remove(); toast("Nel prototipo non è ancora attivo: arriva nella fase indicata."); }
    });
    document.body.appendChild(v);
    v.querySelector("[data-chiudi]").focus();
  }

  function valigia() {
    var dove = (document.getElementById("dove").value || "il viaggio").trim(), n = +document.getElementById("giorni").value;
    var occ = ["tempo libero", "tempo libero", "serata", "tempo libero", "lavoro", "tempo libero", "serata"];
    var usati = {}, giorni = "";
    for (var i = 0; i < n; i++) {
      var o = outfit(occ[i], "casual", 15)[i % 3];
      o.capi.forEach(function (c) { usati[c.id] = c; });
      giorni += '<div class="day"><b style="width:64px">Giorno ' + (i + 1) + '</b><div class="mini">' + o.capi.slice(0, 4).map(function (c) { return '<div class="tile">' + disegno(c) + "</div>"; }).join("") +
        '</div><span class="muted small">' + cap(occ[i]) + "</span></div>";
    }
    var tot = Object.keys(usati).length;
    document.getElementById("valigia").innerHTML = '<p class="small" style="margin:8px 0">Per ' + n + " giorni a " + dove.replace(/[<>&"]/g, "") + " ti bastano <b>" + tot + " capi</b>, combinati in modi diversi.</p>" + giorni +
      '<p class="muted small">Nel prototipo il meteo è di esempio (15°).</p>';
  }

  /* ---------- navigazione ---------- */
  var ICONE = {
    oggi: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    armadio: '<svg viewBox="0 0 24 24"><path d="M12 6a2 2 0 1 1 2 2c-1 .4-2 1-2 2v1M3 18l9-6 9 6H3z"/></svg>',
    outfit: '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7z"/></svg>',
    profilo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>'
  };
  function barra() {
    function b(k, nome) { return '<button data-pag="' + k + '"' + (STATO.pagina === k ? ' aria-current="page"' : "") + ">" + ICONE[k] + nome + "</button>"; }
    return '<nav class="bar" aria-label="Sezioni"><div class="in">' + b("oggi", "Oggi") + b("armadio", "Armadio") +
      '<button data-az="aggiungi" aria-label="Aggiungi al tuo armadio"><span class="plus"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></button>' +
      b("outfit", "Outfit") + b("profilo", "Profilo") + "</div></nav>";
  }
  function mostra() {
    $app.innerHTML = "";
    $app.appendChild(h("<main>" + SCHERMATE[STATO.pagina]() + "</main>" + barra()));
    window.scrollTo(0, 0);
  }
  function benvenuto() {
    var esempi = ["t3", "b3", "o1", "d1", "s2", "a2"].map(capo);
    $app.innerHTML = "";
    $app.appendChild(h('<div class="benvenuto"><div><div class="logo">FitMood <i>AI</i></div><div class="mosaico">' +
      esempi.map(function (c) { return '<div class="tile">' + disegno(c) + "</div>"; }).join("") + "</div>" +
      '<p class="eyebrow">Your wardrobe. Your style.</p><h1>Il tuo armadio.<br><i>Infiniti outfit.</i></h1>' +
      '<p class="muted">Il tuo personal stylist nel telefono: abbinamenti con i capi che hai già, i colori che ti valorizzano e acquisti più consapevoli.</p></div>' +
      '<div class="stack" style="gap:10px"><button class="btn full" data-az="inizia">Inizia</button><p class="muted small" style="text-align:center;margin:0">Prototipo · i dati sono di esempio</p></div></div>'));
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.pag) { STATO.pagina = t.dataset.pag; mostra(); return; }
    if (t.dataset.cat !== undefined) { STATO.cat = t.dataset.cat; mostra(); return; }
    if (t.dataset.occ) { STATO.occ = t.dataset.occ; mostra(); return; }
    if (t.dataset.stile) { STATO.stile = t.dataset.stile; mostra(); return; }
    if (t.dataset.capo) { var c = capo(t.dataset.capo); toast(c.nome + " · " + c.occ.join(", ")); return; }
    switch (t.dataset.az) {
      case "inizia": mostra(); break;
      case "aggiungi": aggiungi(); break;
      case "altro": STATO.proposta++; mostra(); break;
      case "indossato": toast("Segnato! Domani ti proponiamo qualcosa di diverso."); break;
      case "salva": t.textContent = "♥ Salvato"; t.setAttribute("aria-pressed", "true"); break;
      case "prova": toast("La prova virtuale arriva nella Fase 4: per ora è un collage."); break;
      case "foto": toast("Analisi della foto: arriva nella Fase 3."); break;
      case "cancella": toast("Nel prototipo non ci sono dati da cancellare."); break;
      case "valigia": valigia(); break;
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var v = document.querySelector(".velo"); if (v) v.remove(); } });

  benvenuto();
})();
