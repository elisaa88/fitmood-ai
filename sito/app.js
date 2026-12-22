/* FitMood AI – l'app (fasi 1-3): armadio con foto e video, outfit, meteo (Open-Meteo), valigia, profilo, privacy.
   Tutto resta sul telefono; l'AI è in ai.js. Mappa delle sezioni: docs/architettura/architettura.md */
(function () {
  "use strict";

  /* ---------- dati di esempio ---------- */
  var NEUTRI = ["bianco", "crema", "nero", "beige", "sabbia", "cammello", "grigio", "antracite", "denim", "blu notte", "cuoio", "marrone", "cioccolato"];
  /* le 4 stagioni dell'armocromia: i nomi dei colori sono quelli che l'app dà ai capi, così gli outfit li riconoscono */
  var STAGIONI = {
    primavera: { nome: "Primavera", frase: "Sottotono caldo e colori chiari e luminosi: ti valorizzano i toni caldi, freschi e allegri.",
      colori: [["#E8DCC4", "crema"], ["#E8C547", "giallo"], ["#E07B39", "arancione"], ["#3E8E5A", "verde"], ["#A9C3D9", "azzurro"], ["#E8A8B8", "rosa"], ["#C19A6B", "cammello"], ["#CDB58F", "beige"]],
      evita: [["#1C1C1C", "nero"], ["#6E1F2B", "bordeaux"], ["#4A4A4A", "antracite"]] },
    estate: { nome: "Estate", frase: "Sottotono freddo e contrasto morbido: ti valorizzano i toni freddi, polverosi e delicati.",
      colori: [["#A9C3D9", "azzurro"], ["#B9A2D0", "lilla"], ["#E8A8B8", "rosa"], ["#9A9A9A", "grigio"], ["#A3AA97", "salvia"], ["#4A6A8C", "denim"], ["#7B4B94", "viola"], ["#F4F3EF", "bianco"]],
      evita: [["#E07B39", "arancione"], ["#C9A23F", "senape"], ["#C19A6B", "cammello"]] },
    autunno: { nome: "Autunno", frase: "Sottotono caldo e colori intensi: ti valorizzano i toni caldi, profondi e polverosi.",
      colori: [["#C19A6B", "cammello"], ["#A3AA97", "salvia"], ["#A2472F", "mattone"], ["#C9A23F", "senape"], ["#45301F", "cioccolato"], ["#6B6B3A", "oliva"], ["#E8DCC4", "crema"], ["#8A5A3B", "cuoio"]],
      evita: [["#D63384", "fucsia"], ["#A9C3D9", "azzurro"], ["#9A9A9A", "grigio"]] },
    inverno: { nome: "Inverno", frase: "Sottotono freddo e contrasto alto: ti valorizzano i colori netti, intensi e freddi.",
      colori: [["#1C1C1C", "nero"], ["#F4F3EF", "bianco"], ["#2F55A4", "blu"], ["#D63384", "fucsia"], ["#6E1F2B", "bordeaux"], ["#C0392B", "rosso"], ["#24324A", "blu notte"], ["#4A4A4A", "antracite"]],
      evita: [["#CDB58F", "beige"], ["#C9A23F", "senape"], ["#E07B39", "arancione"]] }
  };
  var SILHOUETTE = {
    clessidra: { nome: "Clessidra", frase: "Detta anche a X. Spalle e fianchi simili, vita ben segnata.", consigli: ["Segna il punto vita: cinture, abiti a portafoglio, giacche avvitate.", "Tessuti morbidi che seguono le linee del corpo.", "Evita i capi molto larghi e senza forma."] },
    triangolo: { nome: "Pera", frase: "Detta anche triangolo o A. Fianchi più ampi delle spalle, vita definita.", consigli: ["Porta l'attenzione in alto: colli ampi, spalle strutturate, colori chiari sopra.", "Sotto tagli dritti o svasati e colori più scuri.", "Evita tasche e dettagli sui fianchi."] },
    "triangolo invertito": { nome: "Triangolo invertito", frase: "Detta anche a V. Spalle più ampie dei fianchi.", consigli: ["Dai volume sotto: pantaloni ampi, gonne svasate, colori chiari.", "Sopra scolli a V, linee semplici e colori più scuri.", "Evita spalline e dettagli sulle spalle."] },
    rettangolo: { nome: "Rettangolo", frase: "Detta anche a H o banana. Spalle, vita e fianchi simili, vita poco segnata.", consigli: ["Crea il punto vita: cinture, giacche avvitate, balze.", "Gioca con strati e tessuti che danno movimento.", "Puoi osare con le proporzioni: corto sopra e ampio sotto, o il contrario."] },
    ovale: { nome: "Mela", frase: "Detta anche ovale o O. Volume concentrato al centro del busto e sulla pancia.", consigli: ["Linee verticali e scolli a V che allungano la figura.", "Capi morbidi e fluidi, non aderenti in vita.", "Capispalla lunghi, portati aperti."] }
  };
  /* stessa versione per app.js e ai.js: dopo un aggiornamento il telefono non mescola file vecchi e nuovi */
  var VERSIONE = (function () { try { return new URL(document.currentScript.src).searchParams.get("v") || ""; } catch (e) { return ""; } })();
  var AI_URL = "./ai.js" + (VERSIONE && VERSIONE !== "__V__" ? "?v=" + VERSIONE : "");
  /* una sola analisi alla volta (due insieme possono esaurire la memoria del telefono) */
  var OCCUPATA = false;
  function conAI(fare) {
    if (OCCUPATA) { toast("Sto già analizzando una foto o un video: aspetta un momento."); return Promise.reject({ occupata: true }); }
    OCCUPATA = true;
    return import(AI_URL).then(fare).then(function (r) { OCCUPATA = false; return r; }, function (e) { OCCUPATA = false; throw e; });
  }
  /* messaggio d'errore chiaro per le analisi */
  function erroreAnalisi(e) {
    var n = e && e.name || "", m = e && e.message || "";
    if (m === "tempo") return "La connessione è lenta e l'AI non si è caricata. Riprova, meglio con il Wi-Fi.";
    if (n === "InvalidStateError" || n === "EncodingError" || n === "NotSupportedError") return "Non riesco a leggere questa foto: prova con una foto normale (JPG) o fanne un'altra.";
    if (n === "RangeError" || /memory|memoria/i.test(m)) return "Il telefono ha poca memoria libera: chiudi altre app e riprova.";
    return "Non sono riuscita ad analizzare qui. Controlla la connessione (la prima volta serve per preparare l'AI) e riprova.";
  }
  var PROFILO = leggi("fitmood.profilo", {});
  if (!PROFILO || typeof PROFILO !== "object") PROFILO = {};
  var PALETTE = STAGIONI.autunno;
  /* risultati salvati da una versione diversa (stagione o forma che non esiste più): si scartano */
  if (PROFILO.armocromia && !STAGIONI[PROFILO.armocromia.stagione]) delete PROFILO.armocromia;
  if (PROFILO.silhouette && !SILHOUETTE[PROFILO.silhouette.forma]) delete PROFILO.silhouette;
  function aggiornaPalette() { PALETTE = STAGIONI[PROFILO.armocromia && PROFILO.armocromia.stagione] || STAGIONI.autunno; }
  aggiornaPalette();
  var ESEMPI = [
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
  /* i capi dell'utente (salvati SOLO sul telefono); finché non ce ne sono, si vedono gli esempi */
  var MIEI = [];
  function armadio() { return MIEI.length ? MIEI : ESEMPI; }
  var FORMA_CAT = { top: "tshirt", pantaloni: "pantaloni", gonne: "gonna", abiti: "abito", capispalla: "giacca", scarpe: "scarpe", accessori: "borsa", casa: "cappotto" };
  var SINGOLARE = { top: "Top", pantaloni: "Pantaloni", gonne: "Gonna", abiti: "Abito", capispalla: "Capospalla", scarpe: "Scarpe", accessori: "Accessorio", casa: "Capo da casa" };
  /* tipi di capo: ognuno appartiene a una categoria (quella che usano gli outfit) e ha un disegno */
  var TIPI = [
    ["maglietta", "T-shirt", "top", "tshirt"], ["camicia", "Camicia", "top", "camicia"], ["camicetta", "Camicetta", "top", "camicia"],
    ["maglione", "Maglione", "top", "maglione"], ["felpa", "Felpa", "top", "maglione"], ["canotta", "Canotta", "top", "tshirt"], ["top", "Top", "top", "tshirt"],
    ["jeans", "Jeans", "pantaloni", "pantaloni"], ["pantaloni", "Pantaloni", "pantaloni", "pantaloni"], ["shorts", "Shorts", "pantaloni", "pantaloni"], ["leggings", "Leggings", "pantaloni", "pantaloni"],
    ["gonna", "Gonna", "gonne", "gonna"],
    ["abito", "Abito", "abiti", "abito"], ["tuta", "Tuta intera", "abiti", "abito"],
    ["giacca", "Giacca", "capispalla", "giacca"], ["blazer", "Blazer", "capispalla", "giacca"], ["cardigan", "Cardigan", "capispalla", "giacca"],
    ["giubbotto", "Giubbotto", "capispalla", "giacca"], ["cappotto", "Cappotto", "capispalla", "cappotto"],
    ["scarpe", "Scarpe", "scarpe", "scarpe"], ["sneakers", "Sneakers", "scarpe", "scarpe"], ["decollete", "Décolleté", "scarpe", "tacco"],
    ["stivali", "Stivali", "scarpe", "scarpe"], ["sandali", "Sandali", "scarpe", "scarpe"], ["mocassini", "Mocassini", "scarpe", "scarpe"],
    ["borsa", "Borsa", "accessori", "borsa"], ["sciarpa", "Sciarpa", "accessori", "foulard"], ["foulard", "Foulard", "accessori", "foulard"],
    ["cintura", "Cintura", "accessori", "borsa"], ["cappello", "Cappello", "accessori", "borsa"],
    ["pigiama", "Pigiama", "casa", "camicia"], ["vestaglia", "Vestaglia", "casa", "cappotto"]
  ];
  var TIPO = {}; TIPI.forEach(function (t) { TIPO[t[0]] = { nome: t[1], cat: t[2], forma: t[3] }; });
  var TIPO_BASE = { top: "top", pantaloni: "pantaloni", gonne: "gonna", abiti: "abito", capispalla: "giacca", scarpe: "scarpe", accessori: "borsa", casa: "pigiama" };
  /* "Camicia rossa", "Pantaloni neri": il colore si accorda con il capo */
  var GENERE = { maglietta: "f", camicia: "f", camicetta: "f", felpa: "f", canotta: "f", gonna: "f", tuta: "f", giacca: "f", borsa: "f", sciarpa: "f", cintura: "f",
    jeans: "mp", pantaloni: "mp", shorts: "mp", leggings: "mp", stivali: "mp", sandali: "mp", mocassini: "mp", vestaglia: "f",
    scarpe: "fp", sneakers: "fp", decollete: "fp" };
  var GENERE_CAT = { pantaloni: "mp", gonne: "f", scarpe: "fp" };
  function accorda(colore, g) {
    if (!/^(rosso|nero|bianco|giallo|grigio|azzurro|verde|marrone|arancione)$/.test(colore) || g === "m") return colore;
    var r = colore.slice(0, -1);
    if (colore.slice(-1) === "e") return g === "f" ? colore : r + "i";
    if (g === "f") return r + "a";
    if (/(c|g)o$/.test(colore) && colore !== "grigio") r += "h";
    if (colore === "grigio") r = "grig";
    return r + (g === "mp" ? "i" : "e");
  }
  function nomeCapo(tipo, cat, colore) {
    var g = GENERE[tipo] || (TIPO[tipo] ? "m" : GENERE_CAT[cat] || "m");
    return ((TIPO[tipo] ? TIPO[tipo].nome : SINGOLARE[cat]) + (colore ? " " + accorda(colore, g) : "")).slice(0, 40);
  }
  function nomeTipo(c) { return c.tipo && TIPO[c.tipo] ? TIPO[c.tipo].nome : SINGOLARE[c.cat] || c.cat; }
  /* menu a tendina dei tipi, divisi per categoria */
  function opzioniTipi(sel, vuoto) {
    return (vuoto ? '<option value=""' + (sel ? "" : " selected") + ">" + vuoto + "</option>" : "") + CATEGORIE.slice(1).map(function (c) {
      return '<optgroup label="' + c[1] + '">' + TIPI.filter(function (t) { return t[2] === c[0]; }).map(function (t) {
        return '<option value="' + t[0] + '"' + (t[0] === sel ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</optgroup>";
    }).join("");
  }
  var OCC_BASE = { top: ["tempo libero", "lavoro"], pantaloni: ["tempo libero", "lavoro"], gonne: ["tempo libero", "lavoro", "serata"], abiti: ["serata", "cerimonia"],
    capispalla: ["lavoro", "tempo libero", "serata"], scarpe: ["tempo libero", "lavoro"], accessori: ["lavoro", "tempo libero", "serata"], casa: ["casa"] };

  /* ---------- archivio sul telefono (IndexedDB) ---------- */
  var db = null;
  function apriDb() {
    return new Promise(function (ok, ko) {
      if (!window.indexedDB) return ko(new Error("archivio non disponibile"));
      var r = indexedDB.open("fitmood", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("capi", { keyPath: "id" }); };
      r.onsuccess = function () { db = r.result; ok(db); };
      r.onerror = function () { ko(r.error); };
    });
  }
  function archivio(modo, fare) {
    return new Promise(function (ok, ko) {
      var tx = db.transaction("capi", modo), st = tx.objectStore("capi"), r = fare(st);
      tx.oncomplete = function () { ok(r && r.result); }; tx.onerror = tx.onabort = function () { ko(tx.error); };
    });
  }
  /* capi salvati da versioni vecchie: si completano i campi mancanti, così la pagina non va mai in errore */
  function normalizza(c) {
    if (!c || !c.id) return null;
    if (!FORMA_CAT[c.cat]) c.cat = "top";
    if (!c.tipo || !TIPO[c.tipo]) c.tipo = TIPO_BASE[c.cat];
    if (!FORME[c.forma]) c.forma = TIPO[c.tipo].forma;
    if (!Array.isArray(c.occ) || !c.occ.length) c.occ = OCC_BASE[c.cat].slice();
    if (!Array.isArray(c.stili) || !c.stili.length) c.stili = ["casual"];
    if (!/^#[0-9A-Fa-f]{6}$/.test(c.hex || "")) c.hex = "#9A9A9A";
    if (typeof c.colore !== "string" || !/^[a-zà-ù ]{1,20}$/i.test(c.colore)) c.colore = "grigio";   // solo nomi di colore veri
    if (!c.nome) c.nome = nomeCapo(c.tipo, c.cat, c.colore);
    if (typeof c.creato !== "number") c.creato = 0;
    return c;
  }
  /* chiede al telefono di non cancellare l'armadio quando serve spazio (soprattutto iPhone) */
  function proteggiDati() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} }
  /* messaggi d'errore chiari: spazio pieno, incognito, formato della foto */
  function erroreSalva(e) {
    var n = e && e.name || "";
    if (!window.indexedDB || n === "InvalidStateError" || n === "SecurityError") return "Questo browser non permette di salvare (forse sei in navigazione in incognito).";
    if (n === "QuotaExceededError") return "Lo spazio sul telefono è pieno: libera un po' di spazio e riprova.";
    return "Non riesco a salvare sul telefono: riprova.";
  }
  function conUrl(c) { if (c.foto && !c.url) c.url = URL.createObjectURL(c.foto); return c; }
  function caricaMiei() {
    return apriDb().then(function () { return archivio("readonly", function (st) { return st.getAll(); }); })
      .then(function (tutti) { MIEI = (tutti || []).map(normalizza).filter(Boolean).sort(function (a, b) { return a.creato - b.creato; }).map(conUrl); })
      .catch(function () { MIEI = []; });
  }

  var CATEGORIE = [["", "Tutto"], ["top", "Top"], ["pantaloni", "Pantaloni"], ["gonne", "Gonne"], ["abiti", "Abiti"], ["capispalla", "Capispalla"], ["scarpe", "Scarpe"], ["accessori", "Accessori"], ["casa", "Casa e notte"]];
  var OCCASIONI = ["lavoro", "tempo libero", "serata", "cerimonia", "sport"];
  var STILI = ["classico", "casual", "minimal", "romantico", "sportivo"];
  /* ---------- meteo vero: Open-Meteo (gratuito, senza registrazione; dati CC BY 4.0).
     Si manda solo la posizione della città, nessun dato personale. ---------- */
  var CITTA_BASE = { nome: "Salerno", lat: 40.6824, lon: 14.7681 };
  var METEO = { citta: CITTA_BASE.nome, gradi: 15, cielo: "Meteo non ancora disponibile", icona: "🌤️", vero: false };
  var CIELO = [[0, "Sereno", "☀️"], [1, "Quasi sereno", "🌤️"], [2, "Poco nuvoloso", "⛅"], [3, "Nuvoloso", "☁️"], [48, "Nebbia", "🌫️"], [57, "Pioviggine", "🌦️"],
    [67, "Pioggia", "🌧️"], [77, "Neve", "🌨️"], [82, "Rovesci", "🌧️"], [86, "Rovesci di neve", "🌨️"], [99, "Temporale", "⛈️"]];
  function cielo(codice) { for (var i = 0; i < CIELO.length; i++) if (codice <= CIELO[i][0]) return CIELO[i]; return CIELO[CIELO.length - 1]; }
  function piove(codice) { return codice >= 51 && codice !== 71 && codice !== 73 && codice !== 75 && codice !== 77; }
  function leggi(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function scrivi(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { setTimeout(function () { toast("Non riesco a salvare sul telefono: spazio pieno o navigazione in incognito."); }, 0); return false; }
  }
  function citta() { return leggi("fitmood.citta", CITTA_BASE); }
  function scaricaJson(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  /** previsioni per una città: oggi (adesso) e i prossimi giorni (massime e minime) */
  function previsioni(c, giorni) {
    return scaricaJson("https://api.open-meteo.com/v1/forecast?latitude=" + c.lat + "&longitude=" + c.lon +
      "&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=" + (giorni || 1));
  }
  function aggiornaMeteo(forza) {
    var c = citta(), salvato = leggi("fitmood.meteo", null);
    if (salvato && salvato.citta === c.nome) { METEO = salvato; }
    if (!forza && salvato && salvato.citta === c.nome && Date.now() - salvato.ora < 30 * 60 * 1000) return Promise.resolve();
    return previsioni(c, 1).then(function (d) {
      var cc = cielo(d.current.weather_code);
      METEO = { citta: c.nome, gradi: Math.round(d.current.temperature_2m), max: Math.round(d.daily.temperature_2m_max[0]), min: Math.round(d.daily.temperature_2m_min[0]),
        cielo: cc[1], icona: cc[2], pioggia: piove(d.current.weather_code) || piove(d.daily.weather_code[0]), vero: true, ora: Date.now() };
      scrivi("fitmood.meteo", METEO);
      if (document.querySelector("main") && (STATO.pagina === "oggi" || STATO.pagina === "outfit")) mostra();
    }).catch(function () { /* senza rete resta l'ultimo meteo salvato (o quello d'esempio) */ });
  }
  function consiglioMeteo() {
    if (!METEO.vero) return "meteo non disponibile: uso " + METEO.gradi + "°";
    var t = METEO.pioggia ? "prendi l'ombrello" : METEO.gradi < 12 ? "copriti bene" : METEO.gradi < 18 ? "meglio qualcosa sopra" : METEO.gradi < 26 ? "clima mite" : "fa caldo: tessuti leggeri";
    return METEO.cielo + (METEO.max != null ? " · " + METEO.min + "°/" + METEO.max + "°" : "") + " · " + t;
  }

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
    if (c.url) return '<img src="' + c.url + '" alt="' + esc(c.nome) + '">';
    return '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(c.nome) + '"><path d="' + (FORME[c.forma] || FORME.tshirt) + '" fill="' + esc(c.hex) +
      '" stroke="rgba(24,24,24,.22)" stroke-width="1.2" stroke-linejoin="round"/>' + (EXTRA[c.forma] || "") + "</svg>";
  }

  /* ---------- piccoli aiuti ---------- */
  var $app = document.getElementById("app");
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; }
  function toast(msg) {
    var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function capo(id) { return MIEI.concat(ESEMPI).filter(function (c) { return c.id === id; })[0]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x]; }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var STATO = { pagina: "oggi", cat: "", occ: "lavoro", stile: "classico", proposta: 0, valigia: null, sez: "crea" };

  /* ---------- il "motore" degli outfit: regole di stile (niente AI a pagamento) ---------- */
  function elenco(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; }
  /* beige e sabbia vanno bene come neutri, ma non per chi li ha tra i colori da evitare (es. Inverno) */
  function inPalette(c) {
    if (PALETTE.evita.some(function (p) { return p[1] === c.colore || (c.colore === "sabbia" && p[1] === "beige"); })) return false;
    return PALETTE.colori.some(function (p) { return p[1] === c.colore; }) || c.colore === "beige" || c.colore === "sabbia";
  }
  function neutro(c) { return NEUTRI.indexOf(c.colore) >= 0; }
  function adatto(c, occ) { return c.occ.indexOf(occ) >= 0; }
  function punteggio(capi, stile, gradi) {
    var p = 0, colorati = capi.filter(function (c) { return !neutro(c); }).length;
    capi.forEach(function (c) { if (c.stili.indexOf(stile) >= 0) p += 2; if (inPalette(c)) p += 1.5; });
    if (colorati === 0) p += 1; else if (colorati === 1) p += 3; else p -= 2 * (colorati - 1);
    if (gradi < 15 && capi.some(function (c) { return c.caldo || c.cat === "capispalla"; })) p += 2;
    return p;
  }
  /* crea gli outfit con i capi dell'armadio. Se manca una categoria (es. niente scarpe) la salta;
     se per quell'occasione non c'è abbastanza, prova con tutti i capi (e lo segnala con "allargato"). */
  /* gli outfit si ricalcolano solo se cambia qualcosa (armadio, occasione, stile, meteo, palette) */
  var MEMO = {}, MODIFICHE = 0;
  function outfit(occ, stile, gradi, allargato) {
    var chiave = [occ, stile, gradi, !!allargato, PALETTE.nome, MODIFICHE, armadio().length, armadio().map(function (c) { return c.id; }).join(",")].join("|");
    if (MEMO.chiave !== chiave) { MEMO = { chiave: chiave, r: calcolaOutfit(occ, stile, gradi, allargato) }; }
    return MEMO.r;
  }
  function calcolaOutfit(occ, stile, gradi, allargato) {
    var ok = function (c) { return allargato || adatto(c, occ); };
    // con un armadio grande si tengono i migliori 8 capi per gruppo: le combinazioni restano poche e il telefono non si blocca
    var di = function (cats) {
      var l = armadio().filter(function (c) { return cats.indexOf(c.cat) >= 0 && ok(c); });
      if (l.length <= 8) return l;
      return l.map(function (c) { return { c: c, p: punteggio([c], stile, gradi) }; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 8).map(function (x) { return x.c; });
    };
    var tops = di(["top"]), sotto = di(["pantaloni", "gonne"]), scarpe = di(["scarpe"]), spalla = di(["capispalla"]), acc = di(["accessori"]);
    var basi = [];
    tops.forEach(function (t) { sotto.forEach(function (s) { basi.push([t, s]); }); });
    if (!sotto.length) tops.forEach(function (t) { basi.push([t]); });
    if (!tops.length) sotto.forEach(function (s) { basi.push([s]); });
    di(["abiti"]).forEach(function (a) { basi.push([a]); });
    var tutti = [];
    basi.forEach(function (b) {
      (scarpe.length ? scarpe : [null]).forEach(function (sc) {
        var capi = sc ? b.concat([sc]) : b.slice();
        if (gradi < 18 && spalla.length) {
          var migliore = spalla.slice().sort(function (x, y) { return punteggio(capi.concat([y]), stile, gradi) - punteggio(capi.concat([x]), stile, gradi); })[0];
          capi.push(migliore);
        }
        var a = acc.filter(function (x) { return x.stili.indexOf(stile) >= 0; })[0] || acc[0];
        if (a) capi.push(a);
        if (capi.length >= 2) tutti.push({ capi: capi, p: punteggio(capi, stile, gradi), allargato: !!allargato });
      });
    });
    if (!tutti.length && !allargato) return calcolaOutfit(occ, stile, gradi, true);
    tutti.sort(function (x, y) { return y.p - x.p; });
    return tutti.slice(0, 5);
  }
  /* cosa manca per avere outfit completi (spunto per lo "shopping intelligente") */
  function mancanti() {
    var c = {}; armadio().forEach(function (x) { c[x.cat] = 1; });
    var m = [];
    if (!c.top && !c.abiti) m.push("un top");
    if (!c.pantaloni && !c.gonne && !c.abiti) m.push("pantaloni o una gonna");
    if (!c.scarpe) m.push("delle scarpe");
    return m;
  }
  function perche(capi, occ, gradi) {
    var r = [], pal = capi.filter(inPalette).map(function (c) { return c.colore; });
    var colorati = capi.filter(function (c) { return !neutro(c); });
    if (pal.length) r.push(cap(elenco(pal.filter(function (x, i) { return pal.indexOf(x) === i; }))) + (pal.length > 1 ? " sono" : " è") + (PROFILO.armocromia ? " nella tua palette " : " nella palette d'esempio ") + PALETTE.nome + ".");
    if (colorati.length <= 1) r.push(colorati.length ? "Base neutra con un solo punto di colore: " + colorati[0].colore + "." : "Tutto su toni neutri: elegante e facile da abbinare.");
    if (gradi < 18 && capi.some(function (c) { return c.cat === "capispalla"; })) r.push("Ci sono " + gradi + "°: aggiungiamo un capospalla.");
    r.push("Adatto a: " + occ + ".");
    return r;
  }
  /* diario dei look: cosa hai indossato e quando (solo sul telefono) */
  var LOOKS = leggi("fitmood.look", []);
  function oggiData() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function capiDi(ids) { var tutti = MIEI.concat(ESEMPI); return ids.map(function (id) { return tutti.filter(function (c) { return c.id === id; })[0]; }).filter(Boolean); }
  function segnaLook(ids, foto) {
    var d = oggiData();
    LOOKS = LOOKS.filter(function (l) { return l.data !== d; });
    LOOKS.push({ data: d, ids: ids, foto: !!foto });
    LOOKS = LOOKS.slice(-60); scrivi("fitmood.look", LOOKS);
  }
  var PREFERITI = leggi("fitmood.preferiti", []);
  function chiaveOutfit(capi) { return capi.map(function (c) { return c.id; }).join(","); }
  function preferito(capi) { var k = chiaveOutfit(capi); return PREFERITI.some(function (p) { return p.ids.join(",") === k; }); }
  function lookDiOggi() { var d = oggiData(); var l = LOOKS.filter(function (x) { return x.data === d; })[0]; if (!l) return null; var c = capiDi(l.ids); return c.length ? { capi: c, foto: l.foto } : null; }
  function dataBella(s) { var p = s.split("-"); var d = new Date(+p[0], p[1] - 1, +p[2]); return d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); }

  function look(capi, grande) {
    return '<div class="look">' + capi.slice(0, 5).map(function (c, i) {
      return '<div class="tile"' + (i === 0 && grande ? "" : "") + ">" + disegno(c) + "</div>";
    }).join("") + "</div>";
  }

  function preferiti() {
    var l = PREFERITI.slice().reverse().map(function (p) { return { p: p, capi: capiDi(p.ids) }; }).filter(function (x) { return x.capi.length; });
    if (!l.length) return "";
    return '<section class="card stack"><div><p class="eyebrow">Preferiti</p><h2>Outfit che hai salvato ♥</h2></div>' + l.map(function (x) {
      return '<div class="stack" style="gap:6px"><b class="small">' + esc(cap(x.p.occ) + ", " + x.p.stile) + '</b><div class="row" style="gap:8px">' +
        x.capi.slice(0, 5).map(function (c) { return '<div class="tile" style="width:56px;flex:none">' + disegno(c) + "</div>"; }).join("") + "</div></div>";
    }).join("") + "</section>";
  }
  function diario() {
    var voci = LOOKS.slice().reverse().map(function (l) { return { data: l.data, capi: capiDi(l.ids) }; }).filter(function (l) { return l.capi.length; }).slice(0, 14);
    if (!voci.length) return '<section class="card stack"><div><p class="eyebrow">Diario dei look</p><h2>Cosa hai indossato</h2></div><p class="muted small" style="margin:0">Quando tocchi "Lo indosso" o fotografi il tuo look, me lo ricordo qui.</p></section>';
    return '<section class="card stack"><div><p class="eyebrow">Diario dei look</p><h2>Cosa hai indossato</h2></div>' + voci.map(function (l) {
      return '<div class="stack" style="gap:6px"><b class="small">' + cap(dataBella(l.data)) + '</b><div class="row" style="gap:8px">' +
        l.capi.slice(0, 5).map(function (c) { return '<div class="tile" style="width:56px;flex:none">' + disegno(c) + "</div>"; }).join("") + "</div></div>";
    }).join("") + "</section>";
  }

  /* ---------- schermate ---------- */
  var SCHERMATE = {
    oggi: function () {
      var lista = outfit("lavoro", "classico", METEO.gradi), o = lista[STATO.proposta % (lista.length || 1)];
      var badge = MIEI.length ? "" : '<span class="proto">Esempio</span>';
      return '<header class="top"><div class="logo">FitMood <i>AI</i></div>' + badge + "</header>" +
        '<div class="stack"><div><p class="eyebrow">Buongiorno</p><h1>Cosa indossi oggi?</h1></div>' +
        '<button class="card meteo" data-az="citta" aria-label="Meteo di ' + esc(METEO.citta) + ': tocca per cambiare città" style="width:100%;text-align:left">' +
        '<div style="font-size:34px" aria-hidden="true">' + METEO.icona + '</div><div class="gradi">' + METEO.gradi + '°</div>' +
        '<div style="flex:1"><b>' + esc(METEO.citta) + ' <span class="muted small" style="font-weight:600">· cambia</span></b><div class="muted small">' + esc(consiglioMeteo()) + "</div></div></button>" +
        (lookDiOggi() ? '<section class="card stack"><div><p class="eyebrow">Il tuo look di oggi</p><h2>' + (lookDiOggi().foto ? "Come ti sei vestita" : "L'outfit che hai scelto") + "</h2></div>" +
          look(lookDiOggi().capi, true) + '<p class="muted small" style="margin:0">Me lo ricordo: lo trovi in Outfit → 📔 Diario.</p>' +
          '<button class="btn light full" data-az="look-foto">📸 Rifai la foto del look</button></section>'
        : o ? '<section class="card stack"><div class="row between"><div><p class="eyebrow">Outfit del giorno</p><h2>' + (o.allargato ? "Con quello che hai" : "Lavoro, classico") + "</h2></div></div>" +
          look(o.capi, true) +
          '<ul class="why">' + perche(o.capi, o.allargato ? "un giorno qualunque" : "lavoro", METEO.gradi).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
          '<div class="cols2"><button class="btn light" data-az="altro">↻ Un altro</button><button class="btn" data-az="indossato">Lo indosso</button></div>' +
          '<button class="btn light full" data-az="look-foto">📸 Ti sei già vestita? Fotografa il look</button></section>'
        : '<section class="card stack"><p class="eyebrow">Outfit del giorno</p><h2>Ancora pochi capi</h2><p class="muted small" style="margin:0">Aggiungi almeno un top e un paio di pantaloni (o una gonna) per ricevere il primo outfit.</p>' +
          '<button class="btn full" data-az="aggiungi">Aggiungi un capo</button><button class="btn light full" data-az="look-foto">📸 Fotografa come sei vestita</button></section>') +
        '<button class="card row" data-pag="profilo" style="gap:14px;width:100%;text-align:left"><div class="swatches mini" aria-hidden="true">' + PALETTE.colori.slice(0, 3).map(function (p) { return '<div class="sw" style="background:' + p[0] + ';width:30px;height:30px"></div>'; }).join("") +
        "</div><div>" + (PROFILO.armocromia ? "<b>La tua palette: " + PALETTE.nome + '</b><div class="muted small">I tuoi colori e la tua silhouette</div>'
          : '<b>Scopri la tua palette</b><div class="muted small">Un selfie e ti diciamo i colori che ti valorizzano</div>') + "</div></button>" +
        '<button class="card row" data-sez="valigia" style="gap:14px;width:100%;text-align:left"><div style="font-size:30px" aria-hidden="true">🧳</div><div><b>Parti? Prepara la valigia</b><div class="muted small">Un outfit per ogni giorno, con il meteo del posto</div></div></button></div>';
    },
    armadio: function () {
      var capi = armadio().filter(function (c) { return !STATO.cat || c.cat === STATO.cat; });
      var m = MIEI.length ? mancanti() : [];
      return '<header class="top"><div><p class="eyebrow">Il tuo armadio</p><h1>' + armadio().length + (armadio().length === 1 ? " capo" : " capi") + "</h1></div>" +
        (MIEI.length ? "" : '<span class="proto">Esempio</span>') + "</header>" +
        (MIEI.length ? "" : '<div class="note" style="margin-bottom:14px"><span aria-hidden="true">✨</span><span>Questi sono <b>capi di esempio</b>. Aggiungi i tuoi con il pulsante <b>+</b>: da quel momento vedrai solo i tuoi.</span></div>') +
        (m.length ? '<div class="note" style="margin-bottom:14px"><span aria-hidden="true">🛍️</span><span>Per outfit completi aggiungi ' + m.join(", ") + ".</span></div>" : "") +
        '<div class="chips" role="group" aria-label="Categorie">' + CATEGORIE.map(function (c) {
          return '<button class="chip" data-cat="' + c[0] + '" aria-pressed="' + (STATO.cat === c[0]) + '">' + c[1] + "</button>";
        }).join("") + "</div>" +
        (capi.length ? '<div class="grid" style="margin-top:16px">' + capi.map(function (c) {
          return '<button class="item" data-capo="' + c.id + '"><div class="tile">' + disegno(c) + "</div><b>" + esc(c.nome) + "</b><span>" + esc(cap(c.colore) + " · " + c.occ.join(", ")) + "</span></button>";
        }).join("") + "</div>" : '<p class="muted" style="margin-top:20px">Nessun capo in questa categoria.</p>');
    },
    outfit: function () {
      var sez = STATO.sez;
      var tab = function (k, t) { return '<button data-sez="' + k + '" aria-pressed="' + (sez === k) + '">' + t + "</button>"; };
      var testa = '<header class="top"><div><p class="eyebrow">Outfit</p><h1>' + ({ crea: "Per quale occasione?", valigia: "Prepara la valigia", diario: "Cosa hai indossato" })[sez] + "</h1></div></header>" +
        '<div class="seg" role="group" aria-label="Sezioni degli outfit">' + tab("crea", "✨ Crea") + tab("valigia", "🧳 Valigia") + tab("diario", "📔 Diario") + "</div>";
      if (sez === "valigia") return testa + '<div class="stack">' +
        '<section class="card stack"><p class="muted small" style="margin:0">Scrivi dove vai e per quanti giorni: guardo il meteo vero di quei giorni e ti preparo un outfit per ogni giorno con i tuoi capi.</p>' +
        '<label class="field">Dove vai<input id="dove" value="Parigi"></label><label class="field">Quanti giorni<select id="giorni">' +
        [2, 3, 4, 5, 7].map(function (n) { return "<option" + (n === 3 ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" +
        '<button class="btn full" data-az="valigia">Prepara la valigia</button><div id="valigia"></div></section></div>';
      if (sez === "diario") return testa + '<div class="stack">' + preferiti() + diario() + "</div>";
      var lista = outfit(STATO.occ, STATO.stile, METEO.gradi);
      return testa + '<div class="stack">' +
        '<div class="chips" role="group" aria-label="Occasione">' + OCCASIONI.map(function (o) { return '<button class="chip" data-occ="' + o + '" aria-pressed="' + (STATO.occ === o) + '">' + cap(o) + "</button>"; }).join("") + "</div>" +
        '<div class="chips" role="group" aria-label="Stile">' + STILI.map(function (s) { return '<button class="chip" data-stile="' + s + '" aria-pressed="' + (STATO.stile === s) + '">' + cap(s) + "</button>"; }).join("") + "</div>" +
        '<p class="muted small" style="margin:0">' + METEO.icona + " " + esc(METEO.citta) + ", " + METEO.gradi + "° · " + lista.length + (lista.length === 1 ? " proposta" : " proposte") + (MIEI.length ? " con i capi del tuo armadio" : " con i capi di esempio") + "</p>" +
        (lista.length && lista[0].allargato ? '<div class="note"><span aria-hidden="true">ℹ️</span><span>Per questa occasione hai ancora pochi capi: ti propongo comunque qualcosa con quello che hai.</span></div>' : "") +
        (lista.length ? lista.slice(0, 3).map(function (o, i) {
          return '<section class="card stack"><div class="row between"><h3>Proposta ' + (i + 1) + '</h3><button class="chip" data-az="salva" data-i="' + i + '" aria-pressed="' + preferito(o.capi) + '">' + (preferito(o.capi) ? "♥ Salvato" : "♡ Salva") + "</button></div>" + look(o.capi, true) +
            '<ul class="why">' + perche(o.capi, STATO.occ, METEO.gradi).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
            '<button class="btn light full" data-az="prova">Prova virtuale <span class="fase">Fase 4</span></button></section>';
        }).join("") : '<div class="card">Nel tuo armadio mancano capi per questa occasione. <b>Shopping intelligente</b> ti suggerirà cosa aggiungere (Fase 4).</div>') + "</div>";
    },
    profilo: function () {
      var A = PROFILO.armocromia, S = PROFILO.silhouette;
      var scegli = function (titolo) {
        return '<p class="eyebrow" style="margin:6px 0 0">' + titolo + '</p><div class="chips" role="group" aria-label="Scegli la tua stagione" style="flex-wrap:wrap">' +
          ["primavera", "estate", "autunno", "inverno"].map(function (k) {
            return '<button class="chip" data-stagione="' + k + '" aria-pressed="' + (!!A && A.stagione === k) + '">' + STAGIONI[k].nome + "</button>"; }).join("") + "</div>";
      };
      var forme = function (titolo) {
        return '<p class="eyebrow" style="margin:6px 0 0">' + titolo + '</p><div class="chips" role="group" aria-label="Scegli la tua silhouette" style="flex-wrap:wrap">' +
          Object.keys(SILHOUETTE).map(function (k) {
            return '<button class="chip" data-forma="' + k + '" aria-pressed="' + (!!S && S.forma === k) + '">' + SILHOUETTE[k].nome + "</button>"; }).join("") + "</div>";
      };
      var sw = function (l) { return l.map(function (p) { return '<figure><div class="sw" style="background:' + p[0] + '"></div>' + p[1] + "</figure>"; }).join(""); };
      var armo = A
        ? '<section class="card stack"><div><p class="eyebrow">Armocromia</p><h2>' + PALETTE.nome + '</h2></div><p class="muted small" style="margin:0">' + STAGIONI[A.stagione].frase + "</p>" +
          '<div class="swatches">' + [[A.pelle, "pelle"], [A.capelli, "capelli"], [A.occhi, "occhi"]].filter(function (x) { return x[0]; }).map(function (x) { return '<figure><div class="sw" style="background:' + x[0] + '"></div>' + x[1] + "</figure>"; }).join("") + "</div>" +
          '<p class="small" style="margin:0">Sottotono <b>' + A.sottotono + "</b> · " + (A.manuale ? "<b>scelta da te</b>" : "contrasto <b>" + A.contrasto + "</b>") + "</p>" +
          '<p class="eyebrow" style="margin:6px 0 0">I tuoi colori</p><div class="swatches">' + sw(PALETTE.colori) + "</div>" +
          '<p class="eyebrow" style="margin:6px 0 0">Da evitare vicino al viso</p><div class="swatches">' + sw(PALETTE.evita) + "</div>" +
          (!A.manuale && A.sicurezza === "bassa" ? '<div class="note"><span aria-hidden="true">ℹ️</span><span>Risultato <b>incerto</b>: riprova vicino a una finestra, con luce naturale e senza filtri.</span></div>' : "") +
          (A.manuale ? "" : '<p class="muted small" style="margin:0">Risultato indicativo: non sostituisce una consulente d\'immagine.</p>') +
          scegli("Cambia stagione") +
          '<div class="cols2"><button class="btn light" data-az="viso-cam">📸 ' + (A.manuale ? "Selfie" : "Rifai") + '</button><button class="btn light" data-az="viso-gal">Dalla galleria</button></div></section>'
        : '<section class="card stack"><div><p class="eyebrow">Armocromia</p><h2>Scopri la tua palette</h2></div>' +
          '<p class="muted small" style="margin:0">Fai un selfie: l\'app guarda pelle, occhi e capelli e trova la tua stagione e i colori che ti valorizzano.</p>' +
          '<ul class="why"><li>Luce naturale, vicino a una finestra (niente lampade gialle).</li><li>Senza filtri e con poco trucco.</li><li>Viso dritto, capelli visibili.</li></ul>' +
          '<div class="cols2"><button class="btn" data-az="viso-cam">📸 Fai un selfie</button><button class="btn light" data-az="viso-gal">Dalla galleria</button></div>' +
          scegli("La conosci già? Sceglila tu") + "</section>";
      var sil = S
        ? '<section class="card stack"><div><p class="eyebrow">Silhouette</p><h2>' + SILHOUETTE[S.forma].nome + '</h2></div><p class="muted small" style="margin:0">' + SILHOUETTE[S.forma].frase + "</p>" +
          (S.manuale ? '<p class="small" style="margin:0"><b>Scelta da te</b></p>' : '<div class="stack" style="gap:8px" aria-label="Proporzioni misurate">' + [["Spalle", S.spalle], ["Vita", S.vita], ["Fianchi", S.fianchi]].map(function (x) {
            return '<div class="row small" style="gap:10px"><span style="width:60px">' + x[0] + '</span><span style="flex:1;height:10px;border-radius:99px;background:var(--soft);overflow:hidden"><span style="display:block;height:100%;width:' + x[1] + '%;background:var(--sage)"></span></span><span class="muted" style="width:38px;text-align:right">' + x[1] + "</span></div>";
          }).join("") + "</div>") +
          '<ul class="why">' + SILHOUETTE[S.forma].consigli.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>" +
          (S.manuale ? "" : '<p class="muted small" style="margin:0">Risultato indicativo: dipende molto dalla foto e dai vestiti che indossi.</p>') +
          forme("Cambia silhouette") +
          '<div class="cols2"><button class="btn light" data-az="corpo-cam">📷 ' + (S.manuale ? "Foto" : "Rifai") + '</button><button class="btn light" data-az="corpo-gal">Dalla galleria</button></div></section>'
        : '<section class="card stack"><div><p class="eyebrow">Silhouette</p><h2>Scopri la tua silhouette</h2></div>' +
          '<p class="muted small" style="margin:0">Una foto intera: l\'app misura le proporzioni di spalle, vita e fianchi e ti consiglia tagli e vestibilità.</p>' +
          '<ul class="why"><li>In piedi, di fronte, dalla testa almeno alle ginocchia.</li><li>Abiti aderenti e braccia un po\' staccate dal corpo.</li><li>Sfondo semplice. Puoi usare l\'autoscatto o fartela scattare.</li></ul>' +
          '<div class="cols2"><button class="btn" data-az="corpo-cam">📷 Scatta</button><button class="btn light" data-az="corpo-gal">Dalla galleria</button></div>' +
          forme("La conosci già? Sceglila tu") + "</section>";
      return '<header class="top"><div><p class="eyebrow">Profilo</p><h1>Il tuo stile</h1></div></header><div class="stack">' + armo + sil +
        '<section class="card stack"><div><p class="eyebrow">Misure · facoltative</p></div><div class="cols2">' +
        '<label class="field">Altezza (cm)<input id="pAlt" inputmode="numeric" maxlength="3" placeholder="165" value="' + esc((PROFILO.misure || {}).altezza || "") + '"></label>' +
        '<label class="field">Taglia<select id="pTag">' + ["", "XS", "S", "M", "L", "XL", "XXL"].map(function (t) {
          return '<option value="' + t + '"' + (((PROFILO.misure || {}).taglia || "") === t ? " selected" : "") + ">" + (t || "—") + "</option>"; }).join("") + "</select></label></div>" +
        '<p class="muted small" style="margin:0">Si salvano solo su questo telefono.</p></section>' +
        '<section class="card stack"><div><p class="eyebrow">Il tuo armadio al sicuro</p><h3>Copia di sicurezza</h3></div>' +
        '<p class="muted small" style="margin:0">I capi sono salvati solo su questo telefono. Ogni tanto scarica una copia: ti serve se cambi telefono o se il browser cancella i dati.</p>' +
        '<div class="note small"><span aria-hidden="true">📱</span><span>Su iPhone: tocca <b>Condividi → Aggiungi alla schermata Home</b>. Così Safari non cancella l\'armadio se non apri l\'app per qualche giorno.</span></div>' +
        '<div class="cols2"><button class="btn light" data-az="esporta">⬇️ Scarica copia</button><button class="btn light" data-az="importa">⬆️ Ripristina</button></div></section>' +
        '<section class="card stack"><div><p class="eyebrow">Privacy</p><h3>I tuoi dati sono tuoi</h3></div>' +
        '<div class="note"><span aria-hidden="true">🔒</span><span>Le foto di te vengono analizzate <b>sul tuo telefono</b> e poi buttate: <b>non vengono salvate</b> né condivise. Restano solo i risultati, e puoi cancellarli quando vuoi.</span></div>' +
        '<button class="btn light full" data-az="informativa">Leggi l\'informativa privacy</button>' +
        '<button class="btn light full" data-az="cancella">Cancella tutti i miei dati</button></section></div>';
    }
  };

  /* ---------- Fase 3: selfie (armocromia) e foto intera (silhouette) ---------- */
  var ERRORI_FOTO = {
    viso: "Non vedo un viso: fai un selfie di fronte, ben illuminato.",
    pelle: "Non riesco a leggere il colore della pelle: prova con più luce naturale.",
    persona: "Non trovo una persona nella foto.",
    intera: "Serve una foto intera, di fronte: dalla testa almeno alle ginocchia.",
    lontano: "La persona è troppo piccola nella foto: avvicinati o ritaglia la foto.",
    sfondo: "Non riesco a misurare il busto: prova con uno sfondo semplice.",
    braccia: "Non riesco a separare le braccia dal busto: tienile un po' staccate dal corpo."
  };
  function fotoProfilo(tipo, fotocamera) {
    var i = document.createElement("input");
    i.type = "file"; i.accept = "image/*";
    if (fotocamera) i.setAttribute("capture", tipo === "viso" ? "user" : "environment");
    i.addEventListener("change", function () { if (i.files && i.files[0]) analizzaProfilo(tipo, i.files[0]); });
    i.click();
  }
  function analizzaProfilo(tipo, file) {
    var v = foglio(tipo === "viso" ? "La tua palette" : "La tua silhouette",
      '<p class="note small" role="status" style="margin-top:12px"><span aria-hidden="true">⏳</span><span id="pStato">Analizzo la foto sul telefono… La prima volta preparo l\'AI: può volerci un minuto.</span></p>');
    conAI(function (ai) {
      return ai.caricaImmagine(file).then(function (cv) { return tipo === "viso" ? ai.analizzaViso(cv) : ai.analizzaCorpo(cv); })
        .then(function (r) { ai.liberaProfilo(); return r; });
    }).then(function (r) {
      if (!document.body.contains(v)) return;
      if (r.errore) { v.querySelector("#pStato").textContent = ERRORI_FOTO[r.errore] || "Non sono riuscita ad analizzare la foto."; return; }
      if (tipo === "viso") PROFILO.armocromia = r; else PROFILO.silhouette = r;
      PROFILO.quando = Date.now(); scrivi("fitmood.profilo", PROFILO); aggiornaPalette();
      v.remove(); STATO.pagina = "profilo"; mostra();
      toast(tipo === "viso" ? "La tua stagione: " + STAGIONI[r.stagione].nome : "La tua silhouette: " + SILHOUETTE[r.forma].nome);
    }).catch(function (e) {
      if (e && e.occupata) { v.remove(); return; }
      if (document.body.contains(v)) v.querySelector("#pStato").textContent = erroreAnalisi(e);
    });
  }

  /* ---------- il foglio "Aggiungi" ---------- */
  function foglio(titolo, corpo) {
    var v = h('<div class="velo" role="dialog" aria-modal="true" aria-label="' + esc(titolo) + '"><div class="foglio"><div class="row between"><h2>' + esc(titolo) + "</h2>" +
      '<button class="chip" data-chiudi aria-label="Chiudi">✕</button></div>' + corpo + "</div></div>").firstChild;
    v.addEventListener("click", function (e) { if (e.target === v || e.target.closest("[data-chiudi]")) v.remove(); });
    v._pulizia = [];   // cosa liberare quando il foglio si chiude (anteprime delle foto)
    document.body.appendChild(v);
    v.querySelector("[data-chiudi]").focus();
    return v;
  }
  new MutationObserver(function (cambi) {
    cambi.forEach(function (c) { c.removedNodes.forEach(function (n) { if (n._pulizia) { n._pulizia.forEach(function (f) { try { f(); } catch (e) {} }); n._pulizia = []; } }); });
  }).observe(document.body, { childList: true });
  function aggiungi() {
    var v = foglio("Aggiungi al tuo armadio",
      '<button class="opz" data-az="fotocapo"><span class="ic">📷</span><span><b>Scatta una foto</b><small>Appoggia il capo su un fondo chiaro: sfondo, colore e categoria li trova l\'app</small></span></button>' +
      '<button class="opz" data-az="galleria"><span class="ic">🖼️</span><span><b>Scegli dalla galleria</b><small>Una foto che hai già sul telefono</small></span></button>' +
      '<button class="opz" data-az="mano"><span class="ic">✍️</span><span><b>Aggiungi a mano</b><small>Senza foto: categoria, colore e occasioni</small></span></button>' +
      '<button class="opz" data-az="video"><span class="ic">🎥</span><span><b>Scansiona l\'armadio con un video</b><small>Riprendi i capi uno alla volta: li aggiunge tutti l\'app</small></span></button>');
    v.addEventListener("click", function (e) {
      var o = e.target.closest(".opz"); if (!o) return;
      v.remove();
      if (o.dataset.az === "fotocapo") scatta(true);
      else if (o.dataset.az === "galleria") scatta(false);
      else if (o.dataset.az === "mano") schedaCapo(null);
      else guidaVideo();
      e.stopPropagation();
    });
  }
  function scatta(fotocamera) {
    var i = document.createElement("input");
    i.type = "file"; i.accept = "image/*";
    if (fotocamera) i.setAttribute("capture", "environment");
    i.addEventListener("change", function () { if (i.files && i.files[0]) schedaCapo(i.files[0]); });
    i.click();
  }

  /* ---------- Fase 3: video dell'armadio → tanti capi in una volta ---------- */
  function guidaVideo() {
    var v = foglio("Scansiona l'armadio",
      '<ul class="why" style="margin:12px 0">' +
      "<li>Riprendi <b>un capo alla volta</b>: tienilo al centro, fermo, per <b>2-3 secondi</b>, poi passa al successivo.</li>" +
      "<li>Va benissimo appeso nell'armadio o steso sul letto, con buona luce.</li>" +
      "<li>Fino a 1 minuto di video. Il video resta sul telefono e non si salva: tengo solo le foto dei capi.</li>" +
      "<li>Cerca di non inquadrare persone: se lo sfondo non si toglie, la foto del capo resta intera.</li></ul>" +
      '<div class="stack" style="gap:10px"><button class="btn full" data-v="cam">🎥 Registra il video</button><button class="btn light full" data-v="gal">Scegli un video dalla galleria</button></div>');
    v.addEventListener("click", function (e) {
      var b = e.target.closest("[data-v]"); if (!b) return;
      var i = document.createElement("input"); i.type = "file"; i.accept = "video/*";
      if (b.dataset.v === "cam") i.setAttribute("capture", "environment");
      i.addEventListener("change", function () { if (i.files && i.files[0]) { v.remove(); analizzaVideo(i.files[0]); } });
      i.click();
    });
  }
  function guidaLook() {
    var v = foglio("Fotografa il tuo look",
      '<ul class="why" style="margin:12px 0">' +
      "<li>Foto <b>intera</b>, di fronte, dalla testa ai piedi: va bene anche allo specchio.</li>" +
      "<li>Buona luce e sfondo semplice.</li>" +
      "<li>L'app separa <b>sopra, sotto e scarpe</b>, li aggiunge al tuo armadio e si ricorda il look di oggi. La tua foto non si salva: tengo solo i vestiti.</li></ul>" +
      '<div class="stack" style="gap:10px"><button class="btn full" data-l="cam">📸 Scatta la foto</button><button class="btn light full" data-l="gal">Scegli dalla galleria</button></div>');
    v.addEventListener("click", function (e) {
      var b = e.target.closest("[data-l]"); if (!b) return;
      var i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
      if (b.dataset.l === "cam") i.setAttribute("capture", "environment");
      i.addEventListener("change", function () { if (i.files && i.files[0]) { v.remove(); analizzaLook(i.files[0]); } });
      i.click();
    });
  }
  var ERRORI_LOOK = {
    persona: "Non trovo una persona nella foto.",
    intera: "Serve una foto intera, di fronte: almeno fino alle ginocchia, meglio fino ai piedi (per le scarpe).",
    vestiti: "Non riesco a separare i vestiti: prova con più luce e uno sfondo semplice."
  };
  function analizzaLook(file) {
    var v = foglio("Il tuo look di oggi",
      '<p class="note small" role="status" style="margin-top:12px"><span aria-hidden="true">⏳</span><span id="lStato">Separo i vestiti sul telefono… La prima volta preparo l\'AI: può volerci un minuto.</span></p>');
    conAI(function (ai) { return ai.caricaImmagine(file).then(ai.analizzaLook).then(function (r) { ai.liberaProfilo(); return r; }); }).then(function (r) {
      if (!document.body.contains(v)) return;
      if (r.errore) { v.querySelector("#lStato").textContent = ERRORI_LOOK[r.errore]; return; }
      v.remove();
      rivediVideo(r.capi, { titolo: "Il tuo look di oggi", intro: "Ho separato i tuoi vestiti. Controlla il tipo (per esempio scegli «Abito» se è un vestito intero) e togli la spunta a quelli sbagliati.",
        abbina: true,
        dopo: function (capi, nuovi) { segnaLook(capi.map(function (c) { return c.id; }), true); STATO.pagina = "oggi"; mostra();
          toast(nuovi ? "Look salvato ✓ " + nuovi + (nuovi === 1 ? " capo nuovo aggiunto" : " capi nuovi aggiunti") + " all'armadio" : "Look salvato: me lo ricordo ✓"); } });
    }).catch(function (e) { if (e && e.occupata) { v.remove(); return; } if (document.body.contains(v)) v.querySelector("#lStato").textContent = erroreAnalisi(e); });
  }
  var ERRORI_VIDEO = {
    video: "Non riesco a leggere questo video sul telefono. Prova a registrarlo di nuovo dall'app.",
    corto: "Il video è troppo corto: riprendi ogni capo per 2-3 secondi.",
    nessuno: "Non ho trovato capi: tieni ogni capo fermo al centro per 2-3 secondi."
  };
  function analizzaVideo(file) {
    var v = foglio("Scansiona l'armadio",
      '<p class="note small" role="status" style="margin-top:12px"><span aria-hidden="true">⏳</span><span id="vStato">Preparo l\'AI… La prima volta può volerci un minuto.</span></p>' +
      '<div style="height:8px;border-radius:99px;background:var(--soft);overflow:hidden;margin-top:10px"><div id="vBar" style="height:100%;width:0;background:var(--ink);transition:width .2s"></div></div>');
    var stato = function (t, q) { var a = v.querySelector("#vStato"), b = v.querySelector("#vBar"); if (a) a.textContent = t; if (b) b.style.width = Math.round(q * 100) + "%"; };
    conAI(function (ai) {
      return ai.prepara().then(function () {
        return ai.scansionaVideo(file, function (fase, q) { stato(fase === "leggo" ? "Guardo il video…" : "Riconosco i capi…", fase === "leggo" ? q * 0.5 : 0.5 + q * 0.5); },
          function () { return !document.body.contains(v); });   // foglio chiuso = scansione annullata
      });
    }).then(function (r) {
      if (!document.body.contains(v) || r.errore === "annullato") return;
      if (r.errore) { stato(ERRORI_VIDEO[r.errore], 1); return; }
      v.remove(); rivediVideo(r.capi);
    }).catch(function (e) { if (e && e.occupata) { v.remove(); return; } if (document.body.contains(v)) stato(erroreAnalisi(e), 1); });
  }
  function rivediVideo(trovati, opz) {
    opz = opz || {};
    var lista = trovati.map(function (r, i) {
      return { i: i, ok: true, cat: r.categoria || "", tipo: r.categoria ? TIPO_BASE[r.categoria] : "", colore: r.colore, hex: r.hex, foto: r.foto, url: URL.createObjectURL(r.foto) };
    });
    var liberaAnteprime = function () { lista.forEach(function (c) { URL.revokeObjectURL(c.url); }); };
    /* nel look di oggi: un capo già nell'armadio (stesso tipo, colore molto simile) non si duplica; uno nuovo si aggiunge */
    var rgb = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); };
    var simile = function (a, b) { var x = rgb(a), y = rgb(b); return Math.sqrt(Math.pow(x[0] - y[0], 2) + Math.pow(x[1] - y[1], 2) + Math.pow(x[2] - y[2], 2)); };
    var abbina = function (c) {
      if (!opz.abbina || !c.cat || c.nuovo) { c.esiste = null; return; }
      var best = null, d = 1e9;
      MIEI.forEach(function (m) { if (m.cat !== c.cat || !m.hex) return; var x = simile(m.hex, c.hex); if (x < d) { d = x; best = m; } });
      c.esiste = d < 55 ? best : null;
    };
    var etichetta = function (c) {
      if (!opz.abbina) return "";
      return c.esiste ? '<span class="small" style="color:var(--sage);font-weight:700">✓ Già nel tuo armadio: ' + esc(c.esiste.nome) + "</span> " +
          '<button type="button" class="small" data-nuovo style="background:none;border:0;padding:4px 0;text-decoration:underline;font-weight:600;color:var(--ink)">No, è un capo nuovo</button>'
        : '<span class="small" style="font-weight:700">✨ Nuovo: lo aggiungo all\'armadio</span>';
    };
    lista.forEach(abbina);
    var opzioni = function (sel) { return opzioniTipi(sel, "Che capo è?"); };
    var v = foglio(opz.titolo || "Ho trovato " + lista.length + (lista.length === 1 ? " capo" : " capi"),
      '<p class="muted small" style="margin:10px 0">' + (opz.intro || "Controlla: togli la spunta a quelli sbagliati o doppi, e scegli il tipo se manca.") + "</p>" +
      '<div class="stack" style="gap:10px" id="vLista">' + lista.map(function (c) {
        return '<div class="card row" style="gap:12px;padding:10px" data-i="' + c.i + '">' +
          '<input type="checkbox" checked aria-label="Aggiungi questo capo" style="width:22px;height:22px;flex:none;accent-color:var(--ink)">' +
          '<div class="tile" style="width:64px;flex:none"><img src="' + c.url + '" alt=""></div>' +
          '<div class="stack" style="gap:6px;flex:1;min-width:0"><select class="vsel" aria-label="Tipo di capo">' + opzioni(c.tipo) + "</select>" +
          '<span class="row small" style="gap:8px"><span class="sw" style="width:16px;height:16px;background:' + c.hex + '"></span>' + cap(c.colore) + "</span>" +
          '<span class="stato-capo">' + etichetta(c) + "</span></div></div>";
      }).join("") + "</div>" +
      '<button class="btn full" id="vSalva" style="margin-top:14px">Aggiungi al mio armadio</button>');
    var $ = function (sel) { return v.querySelector(sel); };
    v._pulizia.push(liberaAnteprime);
    var conta = function () {
      var sc = lista.filter(function (c) { return c.ok; }), n = sc.length, nuovi = sc.filter(function (c) { return !c.esiste; }).length;
      $("#vSalva").textContent = !n ? "Nessun capo scelto" : opz.abbina ? (nuovi ? "Salva il look (" + nuovi + (nuovi === 1 ? " capo nuovo)" : " capi nuovi)") : "Salva il look") : "Aggiungi " + n + (n === 1 ? " capo" : " capi");
      $("#vSalva").disabled = !n;
    };
    v.querySelector("#vLista").addEventListener("click", function (e) {
      if (!e.target.closest("[data-nuovo]")) return;
      var riga = e.target.closest("[data-i]"), c = lista[+riga.dataset.i];
      c.nuovo = true; abbina(c); riga.querySelector(".stato-capo").innerHTML = etichetta(c); conta();
    });
    v.querySelector("#vLista").addEventListener("change", function (e) {
      var riga = e.target.closest("[data-i]"); if (!riga) return;
      var c = lista[+riga.dataset.i];
      if (e.target.type === "checkbox") c.ok = e.target.checked; else { c.tipo = e.target.value; c.cat = c.tipo ? TIPO[c.tipo].cat : ""; abbina(c); riga.querySelector(".stato-capo").innerHTML = etichetta(c); }
      conta();
    });
    conta();
    $("#vSalva").addEventListener("click", function () {
      var scelti = lista.filter(function (c) { return c.ok; });
      var senza = scelti.filter(function (c) { return !c.cat; });
      if (senza.length) { toast("Scegli il tipo per " + senza.length + (senza.length === 1 ? " capo" : " capi") + ", o togli la spunta."); return; }
      var b = $("#vSalva"); b.disabled = true; b.textContent = "Salvo…";
      var ora = Date.now();
      var gia = scelti.filter(function (c) { return c.esiste; }).map(function (c) { return c.esiste; });
      scelti = scelti.filter(function (c) { return !c.esiste; });
      var capi = scelti.map(function (c, k) {
        return { id: "u" + ora + "-" + k, nome: nomeCapo(c.tipo, c.cat, c.colore), cat: c.cat, tipo: c.tipo, forma: TIPO[c.tipo].forma, hex: c.hex, colore: c.colore,
          occ: OCC_BASE[c.cat].slice(), stili: ["casual"], caldo: c.cat === "capispalla" || c.tipo === "maglione" || c.tipo === "felpa", foto: c.foto, creato: ora + k };
      });
      (db ? Promise.resolve() : apriDb()).then(function () {
        return archivio("readwrite", function (st) { capi.forEach(function (c) { st.put(c); }); });
      }).then(function () {
        proteggiDati(); capi.forEach(function (c) { MIEI.push(conUrl(c)); });
        v.remove();
        if (opz.dopo) { opz.dopo(gia.concat(capi), capi.length); return; }
        STATO.pagina = "armadio"; STATO.cat = ""; mostra();
        toast(capi.length === 1 ? "1 capo aggiunto ✓" : capi.length + " capi aggiunti ✓");
      }).catch(function (e) { b.disabled = false; conta(); toast(erroreSalva(e)); });
    });
  }

  /* scheda del nuovo capo: con la foto l'app propone categoria e colore, l'utente controlla e salva */
  /* foto del capo rimpicciolita (lato lungo 640 px) su un canvas: pesa poco e perde i dati nascosti, come la posizione GPS */
  function riduciFoto(file) {
    return (window.createImageBitmap ? createImageBitmap(file, { imageOrientation: "from-image" }) : Promise.reject(new Error("no")))
      .then(function (img) {
        var k = Math.min(1, 640 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); img.close && img.close();
        return new Promise(function (ok, ko) { cv.toBlob(function (b) { cv.width = 0; b ? ok(b) : ko(new Error("foto")); }, "image/jpeg", 0.85); });
      });
  }
  function schedaCapo(file, es) {
    var NOMI_COL = [["bianco", "#F4F3EF"], ["crema", "#E8DCC4"], ["beige", "#CDB58F"], ["sabbia", "#D9C3A8"], ["cammello", "#C19A6B"], ["cuoio", "#8A5A3B"], ["marrone", "#6B4A33"],
      ["cioccolato", "#45301F"], ["grigio", "#9A9A9A"], ["antracite", "#4A4A4A"], ["nero", "#1C1C1C"], ["blu notte", "#24324A"], ["blu", "#2F55A4"], ["denim", "#4A6A8C"],
      ["azzurro", "#A9C3D9"], ["verde", "#3E8E5A"], ["salvia", "#A3AA97"], ["oliva", "#6B6B3A"], ["senape", "#C9A23F"], ["giallo", "#E8C547"], ["arancione", "#E07B39"],
      ["rosso", "#C0392B"], ["mattone", "#A2472F"], ["bordeaux", "#6E1F2B"], ["rosa", "#E8A8B8"], ["fucsia", "#D63384"], ["viola", "#7B4B94"], ["lilla", "#B9A2D0"]];
    var st = { cat: null, tipo: null, colore: null, hex: null, occ: [], stili: [], foto: null, nomeToccato: false };
    var anteprima = file ? URL.createObjectURL(file) : null;
    var v = foglio(es ? "Modifica capo" : "Nuovo capo",
      '<div style="max-height:78vh;overflow-y:auto;margin:10px -4px 0;padding:0 4px">' +
      '<div class="tile" id="nAnteprima" style="aspect-ratio:4/3;margin-bottom:12px">' + (es ? disegno(es) : anteprima ? '<img src="' + anteprima + '" alt="La foto scattata">' : '<span class="muted small">Nessuna foto</span>') + "</div>" +
      (file ? '<p class="note small" id="nStato" role="status"><span aria-hidden="true">⏳</span><span>Analizzo la foto… La prima volta preparo l\'AI (circa 25 MB): può volerci un minuto. Poi è velocissima.</span></p>' : "") +
      '<div class="stack" style="gap:14px;margin-top:12px">' +
      '<div><p class="eyebrow" style="margin:0 0 8px">Categoria</p><div class="chips" id="nCat" style="flex-wrap:wrap">' + CATEGORIE.slice(1).map(function (c) { return '<button class="chip" data-v="' + c[0] + '" aria-pressed="false">' + c[1] + "</button>"; }).join("") + "</div>" +
      '<div class="chips" id="nTipo" style="flex-wrap:wrap;margin-top:8px" aria-label="Che tipo di capo"></div></div>' +
      '<div><p class="eyebrow" style="margin:0 0 8px">Colore principale</p><div class="swatches" id="nCol">' + NOMI_COL.map(function (c) {
        return '<button class="sc" data-v="' + c[0] + '" data-hex="' + c[1] + '" aria-pressed="false" aria-label="' + c[0] + '" title="' + c[0] + '"><span class="sw" style="background:' + c[1] + '"></span></button>'; }).join("") + "</div>" +
      '<p class="small muted" id="nColNome" style="margin:6px 0 0"></p></div>' +
      '<label class="field">Nome<input id="nNome" maxlength="40" placeholder="Es. Maglia blu"></label>' +
      '<div><p class="eyebrow" style="margin:0 0 8px">Quando lo metti</p><div class="chips" id="nOcc" style="flex-wrap:wrap">' + OCCASIONI.map(function (o) { return '<button class="chip" data-v="' + o + '" aria-pressed="false">' + cap(o) + "</button>"; }).join("") + "</div></div>" +
      '<div><p class="eyebrow" style="margin:0 0 8px">Stile</p><div class="chips" id="nSti" style="flex-wrap:wrap">' + STILI.map(function (o) { return '<button class="chip" data-v="' + o + '" aria-pressed="false">' + cap(o) + "</button>"; }).join("") + "</div></div>" +
      '<label class="row small" style="gap:10px;font-weight:600"><input type="checkbox" id="nCaldo" style="width:22px;height:22px"> Capo pesante, da inverno</label>' +
      '<button class="btn full" id="nSalva">' + (es ? "Salva le modifiche" : "Salva nel mio armadio") + '</button></div></div>');
    var $ = function (sel) { return v.querySelector(sel); };
    function segna(box, valori) { box.querySelectorAll("[data-v]").forEach(function (b) { b.setAttribute("aria-pressed", valori.indexOf(b.dataset.v) >= 0 ? "true" : "false"); }); }
    function nomeAuto() { if (!st.nomeToccato && st.cat) $("#nNome").value = nomeCapo(st.tipo, st.cat, st.colore); }
    function scegliCat(c) {
      st.cat = c; st.tipo = TIPO_BASE[c]; segna($("#nCat"), [c]);
      $("#nTipo").innerHTML = TIPI.filter(function (t) { return t[2] === c; }).map(function (t) {
        return '<button class="chip" data-v="' + t[0] + '" aria-pressed="' + (t[0] === st.tipo) + '">' + t[1] + "</button>"; }).join(""); if (!st.occ.length) { st.occ = (OCC_BASE[c] || []).slice(); segna($("#nOcc"), st.occ); } nomeAuto(); }
    function scegliCol(n, hx) { st.colore = n; st.hex = hx; segna($("#nCol"), [n]); $("#nColNome").textContent = cap(n); nomeAuto(); }
    $("#nCat").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) scegliCat(b.dataset.v); });
    $("#nTipo").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (!b) return; st.tipo = b.dataset.v; segna($("#nTipo"), [st.tipo]); nomeAuto(); });
    $("#nCol").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) scegliCol(b.dataset.v, b.dataset.hex); });
    [["#nOcc", "occ"], ["#nSti", "stili"]].forEach(function (x) {
      $(x[0]).addEventListener("click", function (e) {
        var b = e.target.closest("[data-v]"); if (!b) return;
        var l = st[x[1]], i = l.indexOf(b.dataset.v); if (i >= 0) l.splice(i, 1); else l.push(b.dataset.v); segna($(x[0]), l);
      });
    });
    $("#nNome").addEventListener("input", function () { st.nomeToccato = true; });
    if (!st.stili.length) { st.stili = ["casual"]; segna($("#nSti"), st.stili); }
    if (es) {   // modifica: i campi partono dai valori del capo; la foto resta quella salvata
      scegliCat(es.cat); st.tipo = es.tipo; segna($("#nTipo"), [st.tipo]);
      scegliCol(es.colore, es.hex);
      st.occ = es.occ.slice(); segna($("#nOcc"), st.occ);
      st.stili = es.stili.slice(); segna($("#nSti"), st.stili);
      $("#nCaldo").checked = !!es.caldo; st.foto = es.foto || null;
      $("#nNome").value = es.nome;
      st.nomeToccato = es.nome !== nomeCapo(es.tipo, es.cat, es.colore);   // un nome scritto a mano non si tocca
    }

    if (anteprima) v._pulizia.push(function () { URL.revokeObjectURL(anteprima); });
    if (file) {
      // la foto originale non si salva mai: si salva la versione ridotta (o il ritaglio dell'AI)
      var bSalva = $("#nSalva"); bSalva.disabled = true; bSalva.textContent = "Preparo la foto…";
      riduciFoto(file).then(function (b) { if (!st.foto) st.foto = b; })
        .catch(function () { $("#nStato").innerHTML = '<span aria-hidden="true">ℹ️</span><span>Non riesco a leggere questa foto: il capo si salva senza foto. Prova con una foto JPG.</span>'; })
        .then(function () { bSalva.disabled = false; bSalva.textContent = "Salva nel mio armadio"; });
      conAI(function (ai) {
        return ai.caricaImmagine(file).then(function (cv) { return ai.analizza(cv); });
      }).then(function (r) {
        if (!document.body.contains(v)) return;
        st.foto = r.foto;
        var u = URL.createObjectURL(r.foto);
        v._pulizia.push(function () { URL.revokeObjectURL(u); });
        $("#nAnteprima").innerHTML = '<img src="' + u + '" alt="Il capo ritagliato">';
        var hx = (NOMI_COL.filter(function (c) { return c[0] === r.colore; })[0] || [0, r.hex])[1];
        scegliCol(r.colore, r.hex || hx);
        if (r.categoria) scegliCat(r.categoria);
        $("#nStato").innerHTML = '<span aria-hidden="true">✨</span><span>' + (r.scontornato ? "Sfondo tolto. " : "") + "Colore: <b>" + r.colore + "</b>. " +
          (r.categoria ? "Sembra: <b>" + SINGOLARE[r.categoria] + "</b>. Controlla e correggi se serve." : "Scegli tu la categoria: dalla foto non ne sono sicura.") + "</span>";
      }).catch(function (e) {
        if (!document.body.contains(v) || (e && e.occupata)) return;
        $("#nStato").innerHTML = '<span aria-hidden="true">ℹ️</span><span>' + esc(erroreAnalisi(e)) + " Intanto compila tu i campi: la foto si salva lo stesso.</span>";
      });
    }

    $("#nSalva").addEventListener("click", function () {
      if (!st.cat) { toast("Scegli la categoria del capo."); $("#nCat").scrollIntoView({ block: "center" }); return; }
      if (!st.colore) { toast("Scegli il colore principale."); $("#nCol").scrollIntoView({ block: "center" }); return; }
      if (!st.occ.length) { toast("Scegli almeno un'occasione."); return; }
      var c = { id: es ? es.id : "u" + Date.now(), nome: ($("#nNome").value.trim() || nomeCapo(st.tipo, st.cat, st.colore)).slice(0, 40), cat: st.cat, tipo: st.tipo, forma: (TIPO[st.tipo] || {}).forma || FORMA_CAT[st.cat],
        hex: st.hex, colore: st.colore, occ: st.occ.slice(), stili: st.stili.length ? st.stili.slice() : ["casual"], caldo: $("#nCaldo").checked, foto: st.foto || null, creato: es ? es.creato : Date.now() };
      if (es) c.url = es.url;
      var b = $("#nSalva"); b.disabled = true; b.textContent = "Salvo…";
      (db ? Promise.resolve() : apriDb()).then(function () { return archivio("readwrite", function (s) { return s.put(c); }); }).then(function () {
        proteggiDati();
        var i = es ? MIEI.indexOf(es) : -1;
        if (i >= 0) { MIEI[i] = c; MODIFICHE++; } else MIEI.push(conUrl(c));
        v.remove(); STATO.pagina = "armadio"; if (!es) STATO.cat = ""; mostra(); toast(es ? "Modifiche salvate ✓" : "Aggiunto al tuo armadio ✓");
      }).catch(function (e) { b.disabled = false; b.textContent = es ? "Salva le modifiche" : "Salva nel mio armadio"; toast(erroreSalva(e)); });
    });
  }

  /* scheda di un capo già nell'armadio */
  function dettaglio(c) {
    var mio = MIEI.indexOf(c) >= 0;
    var v = foglio(c.nome,
      '<div class="tile" style="aspect-ratio:4/3;margin:12px 0">' + disegno(c) + "</div>" +
      '<div class="row" style="gap:10px;margin-bottom:8px"><span class="sw" style="width:22px;height:22px;background:' + esc(c.hex) + '"></span><b>' + esc(cap(c.colore)) + "</b><span class=\"muted small\">· " + esc(nomeTipo(c)) + "</span></div>" +
      '<p class="small" style="margin:0 0 4px"><b>Occasioni:</b> ' + esc(c.occ.join(", ")) + "</p>" +
      '<p class="small" style="margin:0 0 14px"><b>Stile:</b> ' + esc(c.stili.join(", ")) + (c.caldo ? " · da inverno" : "") + "</p>" +
      (mio ? '<button class="btn full" id="dModifica" style="margin-bottom:8px">✏️ Modifica</button><button class="btn light full" id="dElimina">🗑️ Togli dall\'armadio</button>' : '<p class="muted small" style="margin:0">Questo è un capo di esempio.</p>'));
    if (!mio) return;
    v.querySelector("#dModifica").addEventListener("click", function () { v.remove(); schedaCapo(null, c); });
    v.querySelector("#dElimina").addEventListener("click", function () {
      var b = this; if (b.disabled) return;
      if (!confirm("Togliere \"" + c.nome + "\" dal tuo armadio? La foto viene cancellata dal telefono.")) return;
      b.disabled = true;
      archivio("readwrite", function (s) { return s.delete(c.id); }).then(function () {
        var i = MIEI.indexOf(c); if (i >= 0) MIEI.splice(i, 1); if (c.url) URL.revokeObjectURL(c.url); v.remove(); mostra(); toast("Tolto dall'armadio");
      }).catch(function () { b.disabled = false; toast("Non sono riuscita a toglierlo: riprova."); });
    });
  }
  function cancellaTutto() {
    if (!confirm("Cancellare da questo telefono tutti i tuoi capi e le foto, palette e silhouette, il diario dei look, misure, preferiti e la città del meteo? Non si può annullare.")) return;
    // 1) tutto quello che l'app ha salvato in localStorage (anche la città, che può contenere la posizione)
    try { Object.keys(localStorage).filter(function (k) { return k.indexOf("fitmood.") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    MIEI.forEach(function (c) { if (c.url) URL.revokeObjectURL(c.url); }); MIEI = [];
    PROFILO = {}; LOOKS = []; PREFERITI = []; aggiornaPalette();
    METEO = { citta: CITTA_BASE.nome, gradi: 15, cielo: "Meteo non ancora disponibile", icona: "🌤️", vero: false };
    // 2) l'archivio dei capi: si cancella del tutto (funziona anche se non era aperto)
    if (db) { try { db.close(); } catch (e) {} db = null; }
    new Promise(function (ok, ko) {
      if (!window.indexedDB) return ok();
      var r = indexedDB.deleteDatabase("fitmood");
      r.onsuccess = function () { ok(); }; r.onerror = function () { ko(r.error); }; r.onblocked = function () { ok(); };
    }).then(function () {
      mostra(); toast("Fatto: tutti i tuoi dati sono stati cancellati da questo telefono."); aggiornaMeteo(true);
    }).catch(function () {
      mostra(); toast("Profilo, diario e città cancellati. I capi no: chiudi e riapri l'app e riprova.");
    });
  }

  /* ---------- copia di sicurezza: un file con capi, foto e profilo, scaricato sul telefono ---------- */
  function blobInTesto(b) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; r.readAsDataURL(b); }); }
  function testoInBlob(t) {
    var m = /^data:([^;,]+);base64,(.*)$/.exec(t || ""); if (!m) return null;
    var bin = atob(m[2]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: m[1] });
  }
  function esporta() {
    if (!MIEI.length && !PROFILO.armocromia && !PROFILO.silhouette) { toast("Non c'è ancora niente da salvare."); return; }
    toast("Preparo la copia…");
    Promise.all(MIEI.map(function (c) {
      var x = {}; Object.keys(c).forEach(function (k) { if (k !== "url" && k !== "foto") x[k] = c[k]; });
      return (c.foto ? blobInTesto(c.foto) : Promise.resolve(null)).then(function (f) { x.foto = f; return x; });
    })).then(function (capi) {
      var dati = { app: "FitMood AI", versione: 1, data: new Date().toISOString(), capi: capi, profilo: PROFILO, look: LOOKS, preferiti: PREFERITI };
      var u = URL.createObjectURL(new Blob([JSON.stringify(dati)], { type: "application/json" }));
      var a = document.createElement("a"); a.href = u; a.download = "fitmood-armadio-" + oggiData() + ".json";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      toast("Copia scaricata: tienila nei tuoi file ✓");
    }).catch(function () { toast("Non sono riuscita a preparare la copia: riprova."); });
  }
  function importa() {
    var i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json";
    i.addEventListener("change", function () {
      var f = i.files && i.files[0]; if (!f) return;
      f.text().then(function (t) {
        var d = JSON.parse(t);
        if (!d || d.app !== "FitMood AI" || !Array.isArray(d.capi)) throw new Error("file");
        var gia = {}; MIEI.forEach(function (c) { gia[c.id] = 1; });
        var nuovi = d.capi.filter(function (c) { return c && c.id && !gia[c.id]; }).map(function (c) { c.foto = testoInBlob(c.foto); return normalizza(c); }).filter(Boolean);
        return (db ? Promise.resolve() : apriDb()).then(function () {
          return archivio("readwrite", function (st) { nuovi.forEach(function (c) { st.put(c); }); });
        }).then(function () {
          nuovi.forEach(function (c) { MIEI.push(conUrl(c)); });
          if (d.profilo && typeof d.profilo === "object") { PROFILO = d.profilo; if (PROFILO.armocromia && !STAGIONI[PROFILO.armocromia.stagione]) delete PROFILO.armocromia; if (PROFILO.silhouette && !SILHOUETTE[PROFILO.silhouette.forma]) delete PROFILO.silhouette; scrivi("fitmood.profilo", PROFILO); aggiornaPalette(); }
          if (Array.isArray(d.look)) { LOOKS = d.look.slice(-60); scrivi("fitmood.look", LOOKS); }
          if (Array.isArray(d.preferiti)) { PREFERITI = d.preferiti.slice(-50); scrivi("fitmood.preferiti", PREFERITI); }
          proteggiDati(); mostra(); toast("Ripristinato ✓ " + nuovi.length + (nuovi.length === 1 ? " capo" : " capi") + " aggiunti");
        });
      }).catch(function (e) { toast(e && e.message === "file" ? "Questo file non è una copia di FitMood." : erroreSalva(e)); });
    });
    i.click();
  }
  function informativa() {
    foglio("Informativa privacy",
      '<div class="stack small" style="gap:10px;margin-top:12px;max-height:70vh;overflow-y:auto">' +
      "<p style=\"margin:0\"><b>Dove stanno i tuoi dati.</b> Capi, foto dei capi, palette, silhouette, misure, diario e preferiti sono salvati <b>solo su questo telefono</b>, nel browser. Non abbiamo account né server: nessuno, nemmeno noi, li vede.</p>" +
      "<p style=\"margin:0\"><b>Le foto di te.</b> Selfie, foto intera e foto del look vengono analizzati dall'AI <b>dentro il telefono</b> e poi buttati. Restano solo i risultati (stagione, tre colori misurati, forma e proporzioni) e, per il look, i ritagli dei vestiti.</p>" +
      "<p style=\"margin:0\"><b>Foto dei capi.</b> Si salva una versione ridotta, senza dati nascosti come la posizione GPS. Controlla che nelle foto e nei video dei capi non ci siano persone.</p>" +
      "<p style=\"margin:0\"><b>Cosa esce dal telefono.</b> Solo il nome della città (o la posizione arrotondata a circa 1 km, se usi \"la mia posizione\") verso <b>Open-Meteo.com</b>, per il meteo. Il sito è ospitato da <b>GitHub Pages</b>. Come per ogni sito, questi servizi vedono l'indirizzo IP del telefono.</p>" +
      "<p style=\"margin:0\"><b>Cancellare.</b> In Profilo, \"Cancella tutti i miei dati\" cancella tutto da questo telefono. Puoi anche scaricare una copia per conservarla tu.</p>" +
      "<p class=\"muted\" style=\"margin:0\">Dati meteo: Open-Meteo.com (CC BY 4.0). Prototipo: testo da far rivedere prima dell'apertura al pubblico.</p></div>");
  }

  function cercaCitta(nome) {
    return scaricaJson("https://geocoding-api.open-meteo.com/v1/search?count=5&language=it&format=json&name=" + encodeURIComponent(nome))
      .then(function (d) { return (d.results || []).map(function (r) { return { nome: r.name, lat: r.latitude, lon: r.longitude, dove: [r.admin1, r.country].filter(Boolean).join(", ") }; }); });
  }
  function valigia() {
    var dove = (document.getElementById("dove").value || "").trim(), n = +document.getElementById("giorni").value, box = document.getElementById("valigia");
    if (!dove) { toast("Scrivi dove vai."); return; }
    box.innerHTML = '<p class="muted small">Guardo le previsioni per ' + esc(dove) + "…</p>";
    cercaCitta(dove).then(function (l) {
      if (!l.length) throw new Error("citta");
      return previsioni(l[0], Math.min(16, n)).then(function (d) { return { luogo: l[0], d: d }; });
    }).then(function (r) { disegnaValigia(r.luogo.nome, n, r.d.daily); }, function (e) {
      disegnaValigia(dove, n, null, e && e.message === "citta" ? "Non trovo «" + dove + "»: uso 15° per tutti i giorni." : "Previsioni non disponibili: uso 15° per tutti i giorni.");
    });
  }
  function disegnaValigia(dove, n, daily, avviso) {
    var occ = ["tempo libero", "tempo libero", "serata", "tempo libero", "lavoro", "tempo libero", "serata"];
    var usati = {}, giorni = "";
    for (var i = 0; i < n; i++) {
      var tmax = daily && daily.temperature_2m_max[i] != null ? Math.round(daily.temperature_2m_max[i]) : 15;
      var ic = daily && daily.weather_code[i] != null ? cielo(daily.weather_code[i])[2] : "";
      var l = outfit(occ[i % occ.length], "casual", tmax), o = l[i % (l.length || 1)];
      if (!o) { giorni = '<p class="muted small">Servono più capi nel tuo armadio per preparare la valigia.</p>'; break; }
      o.capi.forEach(function (c) { usati[c.id] = c; });
      giorni += '<div class="day"><b style="width:64px">Giorno ' + (i + 1) + '<br><span class="muted small" style="font-weight:600">' + ic + " " + tmax + "°</span></b><div class=\"mini\">" +
        o.capi.slice(0, 4).map(function (c) { return '<div class="tile">' + disegno(c) + "</div>"; }).join("") + '</div><span class="muted small">' + cap(occ[i % occ.length]) + "</span></div>";
    }
    var tot = Object.keys(usati).length;
    document.getElementById("valigia").innerHTML = (avviso ? '<div class="note" style="margin-top:8px"><span aria-hidden="true">ℹ️</span><span>' + esc(avviso) + "</span></div>" : "") +
      '<p class="small" style="margin:8px 0">Per ' + n + " giorni a " + esc(dove) + " ti bastano <b>" + tot + " capi</b>, combinati in modi diversi.</p>" + giorni +
      (daily ? '<p class="muted small">Previsioni: Open-Meteo.com' + (n > 16 ? " (solo i primi 16 giorni)" : "") + "</p>" : "");
  }

  /* scegliere la città del meteo */
  function sceltaCitta() {
    var v = foglio("La tua città",
      '<p class="muted small" style="margin:6px 0 12px">Il meteo serve a proporti outfit adatti. Inviamo al servizio meteo solo la città, nessun dato personale.</p>' +
      '<div class="row"><input id="cNome" class="field" style="flex:1;border:1px solid var(--line);border-radius:14px;padding:12px 14px;min-height:48px;background:var(--white)" placeholder="Es. Salerno" aria-label="Città">' +
      '<button class="btn" id="cCerca">Cerca</button></div><div id="cRis" style="margin-top:8px"></div>' +
      '<button class="opz" id="cPos"><span class="ic">📍</span><span><b>Usa la mia posizione</b><small>Il telefono ti chiederà il permesso</small></span></button>' +
      '<p class="muted small" style="margin:12px 0 0">Dati meteo: Open-Meteo.com</p>');
    var ris = v.querySelector("#cRis");
    function scegli(c) { scrivi("fitmood.citta", c); v.remove(); METEO.citta = c.nome; mostra(); aggiornaMeteo(true).then(function () { toast("Meteo di " + c.nome + " ✓"); }); }
    var ultima = 0;
    function cerca() {
      var q = v.querySelector("#cNome").value.trim(); if (!q) return;
      var mia = ++ultima;
      ris.innerHTML = '<p class="muted small">Cerco…</p>';
      cercaCitta(q).then(function (l) {
        if (mia !== ultima) return;   // è arrivata una ricerca più recente
        ris.innerHTML = l.length ? "" : '<p class="muted small">Nessuna città trovata.</p>';
        l.forEach(function (c) {
          var b = h('<button class="opz"><span class="ic">🏙️</span><span><b>' + esc(c.nome) + "</b><small>" + esc(c.dove) + "</small></span></button>").firstChild;
          b.addEventListener("click", function () { scegli({ nome: c.nome, lat: c.lat, lon: c.lon }); });
          ris.appendChild(b);
        });
      }).catch(function () { if (mia === ultima) ris.innerHTML = '<p class="muted small">Ricerca non disponibile: controlla la connessione.</p>'; });
    }
    v.querySelector("#cCerca").addEventListener("click", cerca);
    v.querySelector("#cNome").addEventListener("keydown", function (e) { if (e.key === "Enter") cerca(); });
    v.querySelector("#cPos").addEventListener("click", function () {
      if (!navigator.geolocation) { toast("Questo telefono non dà la posizione."); return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        scegli({ nome: "La tua posizione", lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100 });
      }, function () { toast("Posizione non disponibile: cerca la città."); }, { timeout: 10000, maximumAge: 600000 });
    });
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
    var html;
    try { html = SCHERMATE[STATO.pagina](); }
    catch (e) { html = '<div class="card stack" style="margin-top:20px"><h2>Qualcosa non va</h2><p class="muted small" style="margin:0">Ricarica la pagina. Se succede ancora, vai in Profilo e usa "Cancella tutti i miei dati".</p></div>'; }
    $app.innerHTML = "";
    $app.appendChild(h("<main>" + html + "</main>" + barra()));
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

  document.addEventListener("change", function (e) {
    if (e.target.id !== "pAlt" && e.target.id !== "pTag") return;
    var alt = (document.getElementById("pAlt").value || "").replace(/\D/g, "").slice(0, 3);
    PROFILO.misure = { altezza: alt, taglia: document.getElementById("pTag").value };
    if (scrivi("fitmood.profilo", PROFILO)) toast("Misure salvate su questo telefono ✓");
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.pag) { STATO.pagina = t.dataset.pag; mostra(); return; }
    if (t.dataset.cat !== undefined) { STATO.cat = t.dataset.cat; mostra(); return; }
    if (t.dataset.occ) { STATO.occ = t.dataset.occ; mostra(); return; }
    if (t.dataset.stile) { STATO.stile = t.dataset.stile; mostra(); return; }
    if (t.dataset.stagione) {
      var k = t.dataset.stagione;
      PROFILO.armocromia = { stagione: k, sottotono: k === "primavera" || k === "autunno" ? "caldo" : "freddo", manuale: true };
      PROFILO.quando = Date.now(); scrivi("fitmood.profilo", PROFILO); aggiornaPalette(); mostra();
      toast("La tua stagione: " + STAGIONI[k].nome); return;
    }
    if (t.dataset.forma) {
      PROFILO.silhouette = { forma: t.dataset.forma, manuale: true };
      PROFILO.quando = Date.now(); scrivi("fitmood.profilo", PROFILO); mostra();
      toast("La tua silhouette: " + SILHOUETTE[t.dataset.forma].nome); return;
    }
    if (t.dataset.sez) { STATO.pagina = "outfit"; STATO.sez = t.dataset.sez; mostra(); window.scrollTo(0, 0); return; }
    if (t.dataset.capo) { dettaglio(capo(t.dataset.capo)); return; }
    switch (t.dataset.az) {
      case "inizia": mostra(); break;
      case "aggiungi": aggiungi(); break;
      case "altro": STATO.proposta++; mostra(); break;
      case "indossato": (function () {
        var lista = outfit("lavoro", "classico", METEO.gradi), o = lista[STATO.proposta % (lista.length || 1)];
        if (o) { segnaLook(o.capi.map(function (c) { return c.id; }), false); mostra(); toast("Segnato nel diario dei look ✓"); }
      })(); break;
      case "look-foto": guidaLook(); break;
      case "salva": (function () {
        var o = outfit(STATO.occ, STATO.stile, METEO.gradi)[+t.dataset.i]; if (!o) return;
        var k = chiaveOutfit(o.capi);
        if (preferito(o.capi)) { PREFERITI = PREFERITI.filter(function (p) { return p.ids.join(",") !== k; }); toast("Tolto dai preferiti"); }
        else { PREFERITI.push({ ids: o.capi.map(function (c) { return c.id; }), occ: STATO.occ, stile: STATO.stile, data: oggiData() }); PREFERITI = PREFERITI.slice(-50); toast("Salvato nei preferiti: lo trovi in Outfit → Diario ♥"); }
        scrivi("fitmood.preferiti", PREFERITI); mostra();
      })(); break;
      case "esporta": esporta(); break;
      case "importa": importa(); break;
      case "informativa": informativa(); break;
      case "prova": toast("La prova virtuale arriva nella Fase 4: per ora è un collage."); break;
      case "viso-cam": fotoProfilo("viso", true); break;
      case "viso-gal": fotoProfilo("viso", false); break;
      case "corpo-cam": fotoProfilo("corpo", true); break;
      case "corpo-gal": fotoProfilo("corpo", false); break;
      case "cancella": cancellaTutto(); break;
      case "valigia": valigia(); break;
      case "citta": sceltaCitta(); break;
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var v = document.querySelector(".velo"); if (v) v.remove(); } });

  aggiornaMeteo(false);
  caricaMiei().then(function () { if (MIEI.length) mostra(); else benvenuto(); });
})();
