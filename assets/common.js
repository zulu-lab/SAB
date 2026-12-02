/* Parti comuni a tutte le pagine: struttura dei dati del kit, controlli e piccole utilità. */
(function () {
  'use strict';

  var CONF = Object.assign(
    { numeroKit: 7, corso: '', unita: '', docente: '', edizione: 'corso', firebase: {} },
    window.KIT_CONFIG || {}
  );

  var ZONE = [
    { id: 'ingresso', nome: 'Ingresso', colore: '#F3CD5B' },
    { id: 'sala', nome: 'Sala', colore: '#9BC59D' },
    { id: 'banco', nome: 'Banco', colore: '#D9A066' },
    { id: 'cucina', nome: 'Cucina o laboratorio', colore: '#EE8E83' },
    { id: 'magazzino', nome: 'Magazzino', colore: '#A9A3D6' },
    { id: 'spogliatoio', nome: 'Spogliatoio', colore: '#C4CAD3' },
    { id: 'servizi', nome: 'Servizi igienici', colore: '#86C5DA' },
    { id: 'corridoio', nome: 'Corridoio', colore: '#E9E2CF' },
    { id: 'dehors', nome: 'Dehors', colore: '#CFE29A' },
    { id: 'muro', nome: 'Muro', colore: '#2B3445' }
  ];
  var ZONE_IDS = ZONE.map(function (z) { return z.id; });

  var TIPI_LOCALE = ['Bar', 'Caffetteria', 'Ristorante', 'Pizzeria', 'Tavola calda', 'Gelateria', 'Pub', 'Altro'];
  var FORMULE = ['Al banco', 'Al tavolo', 'Self-service', 'Asporto', 'Consegna a domicilio'];
  var STILI = ['Tradizionale', 'Moderno', 'Rustico', 'Elegante', 'Informale', 'A tema'];
  var POSIZIONI = ['Centro città', 'Quartiere residenziale', 'Zona uffici', 'Vicino a scuole o università', 'Località turistica',
    'Stazione o strada di passaggio', 'Centro commerciale', 'Paese'];
  var PREZZI = [{ v: '€', t: '€  Economico' }, { v: '€€', t: '€€  Nella media' }, { v: '€€€', t: '€€€  Alto' }];
  var CLIENTI = ['Lavoratori', 'Studenti', 'Famiglie con bambini', 'Turisti', 'Anziani', 'Giovani', 'Sportivi'];
  var MOMENTI = ['Colazione', 'Pranzo', 'Merenda', 'Aperitivo', 'Cena', 'Dopocena'];
  var COMODITA = ['Wi-Fi gratuito', 'Parcheggio vicino', 'Fermata dell\'autobus vicina', 'Accesso senza gradini',
    'Tavoli all\'aperto', 'Animali ammessi', 'Pagamento con carta', 'Angolo per bambini'];
  var GIORNI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  var SCENE = [
    { titolo: 'Il cliente che aspetta', testo: 'Un cliente al tavolo alza la mano spazientito: aspetta l\'ordinazione da 20 minuti e la sala è piena.' },
    { titolo: 'L\'ordine sbagliato', testo: 'Hai portato un panino al prosciutto a un cliente che l\'aveva chiesto vegetariano. Il cliente alza la voce.' },
    { titolo: 'La domanda sugli allergeni', testo: 'Un cliente chiede se il dolce contiene frutta a guscio. Tu non lo sai.' },
    { titolo: 'Il conto contestato', testo: 'Al momento di pagare, il cliente dice che sul conto c\'è un caffè in più.' },
    { titolo: 'Il collega in ritardo', testo: 'È l\'ora di punta, la coda è lunga e un collega arriva con 30 minuti di ritardo.' }
  ];

  function ripeti(n, fn) { var a = []; for (var i = 0; i < n; i++) a.push(fn()); return a; }

  function nuovaPersona() { return { nome: '', ruolo: '', contratto: '', giorni: ['', '', '', '', '', '', ''] }; }
  function nuovaFascia() { return { fascia: '', feriali: '', weekend: '' }; }
  function nuovoFornitore() { return { nome: '', prodotti: '', consegna: '', ordine: '', contatto: '', note: '' }; }
  function nuovoProdotto() { return { nome: '', fornitore: '', unita: '', consumo: '', giorni: '', sicurezza: '', giacenza: '' }; }
  function nuovaVoce() { return { testo: '', chi: '', fatto: false }; }
  function nuovaProcedura() { return { titolo: '', obiettivo: '', chi: '', quando: '', passi: ['', '', ''], risultato: '' }; }
  function nuovoReclamo() { return { data: '', problema: '', soluzione: '', esito: '' }; }
  function nuovaAttrezzatura() { return { nome: '', zona: '' }; }
  function nuovaScena() { return { fatto: '', meglio: '' }; }

  function nuovoKit() {
    return {
      v: 1,
      aggiornato: '',
      locale: {
        corsista: '', nome: '', slogan: '', formula: '', stile: '', servizio: [], prodotto: '', atmosfera: '',
        zona: '', comodita: [], clienti: [], momenti: [], clientela: '', prezzo: '', concorrenza: '',
        orari: '', chiusura: '', stagionalita: '',
        superficie: '', postiDentro: '', postiFuori: '', postiBanco: ''
      },
      piantina: {
        cols: 16, rows: 10, mq: 1,
        celle: ripeti(160, function () { return ''; }),
        percorsi: { clienti: '', personale: '', merce: '' },
        attrezzature: ripeti(3, nuovaAttrezzatura)
      },
      turni: { persone: ripeti(3, nuovaPersona), fabbisogno: ripeti(3, nuovaFascia), consegne: '' },
      scorte: { fornitori: ripeti(2, nuovoFornitore), prodotti: ripeti(3, nuovoProdotto) },
      checklist: { apertura: ripeti(3, nuovaVoce), chiusura: ripeti(3, nuovaVoce), procedure: [nuovaProcedura()] },
      clienti: {
        passi: { ascoltare: '', scusarsi: '', risolvere: '', verificare: '' },
        soluzioni: ['', '', ''],
        registro: [nuovoReclamo()],
        allenamento: ripeti(SCENE.length, nuovaScena),
        positiva: '', negativa: ''
      }
    };
  }

  // Schema usato per ripulire i dati letti da file o da internet.
  var VOCE = { testo: 'str', chi: 'str', fatto: 'bool' };
  var SCHEMA = {
    v: 'num', aggiornato: 'str',
    locale: {
      corsista: 'str', nome: 'str', slogan: 'str', formula: 'str', stile: 'str', servizio: ['str'], prodotto: 'str', atmosfera: 'str',
      zona: 'str', comodita: ['str'], clienti: ['str'], momenti: ['str'], clientela: 'str', prezzo: 'str', concorrenza: 'str',
      orari: 'str', chiusura: 'str', stagionalita: 'str',
      superficie: 'str', postiDentro: 'str', postiFuori: 'str', postiBanco: 'str'
    },
    piantina: {
      cols: 'num', rows: 'num', mq: 'num', celle: ['str'],
      percorsi: { clienti: 'str', personale: 'str', merce: 'str' },
      attrezzature: [{ nome: 'str', zona: 'str' }]
    },
    turni: {
      persone: [{ nome: 'str', ruolo: 'str', contratto: 'str', giorni: ['str'] }],
      fabbisogno: [{ fascia: 'str', feriali: 'str', weekend: 'str' }],
      consegne: 'str'
    },
    scorte: {
      fornitori: [{ nome: 'str', prodotti: 'str', consegna: 'str', ordine: 'str', contatto: 'str', note: 'str' }],
      prodotti: [{ nome: 'str', fornitore: 'str', unita: 'str', consumo: 'str', giorni: 'str', sicurezza: 'str', giacenza: 'str' }]
    },
    checklist: {
      apertura: [VOCE], chiusura: [VOCE],
      procedure: [{ titolo: 'str', obiettivo: 'str', chi: 'str', quando: 'str', passi: ['str'], risultato: 'str' }]
    },
    clienti: {
      passi: { ascoltare: 'str', scusarsi: 'str', risolvere: 'str', verificare: 'str' },
      soluzioni: ['str'],
      registro: [{ data: 'str', problema: 'str', soluzione: 'str', esito: 'str' }],
      allenamento: [{ fatto: 'str', meglio: 'str' }],
      positiva: 'str', negativa: 'str'
    }
  };

  function pulisci(schema, val, def) {
    if (schema === 'str') {
      if (typeof val === 'string') return val.slice(0, 5000);
      if (typeof val === 'number' && isFinite(val)) return String(val);
      return def !== undefined ? def : '';
    }
    if (schema === 'num') { var x = Number(val); return isFinite(x) && val !== '' && val !== null ? x : (def !== undefined ? def : 0); }
    if (schema === 'bool') return val === true;
    if (Array.isArray(schema)) {
      if (!Array.isArray(val)) return def !== undefined ? JSON.parse(JSON.stringify(def)) : [];
      return val.slice(0, 1000).map(function (it) { return pulisci(schema[0], it); });
    }
    var out = {};
    var v = val && typeof val === 'object' && !Array.isArray(val) ? val : {};
    Object.keys(schema).forEach(function (k) { out[k] = pulisci(schema[k], v[k], def ? def[k] : undefined); });
    return out;
  }

  function limita(x, min, max) { return Math.min(max, Math.max(min, x)); }

  function normalizza(dati) {
    var k = pulisci(SCHEMA, dati, nuovoKit());
    var p = k.piantina;
    p.cols = limita(Math.round(p.cols) || 16, 6, 30);
    p.rows = limita(Math.round(p.rows) || 10, 4, 30);
    p.mq = limita(p.mq || 1, 0.1, 100);
    var tot = p.cols * p.rows;
    p.celle = p.celle.slice(0, tot).map(function (c) { return ZONE_IDS.indexOf(c) >= 0 ? c : ''; });
    while (p.celle.length < tot) p.celle.push('');
    p.attrezzature.forEach(function (a) { if (a.zona && ZONE_IDS.indexOf(a.zona) < 0) a.zona = ''; });
    k.turni.persone.forEach(function (x) {
      x.giorni = x.giorni.slice(0, 7);
      while (x.giorni.length < 7) x.giorni.push('');
    });
    var l = k.locale;
    function ammessi(arr, lista) { return arr.filter(function (x, i) { return lista.indexOf(x) >= 0 && arr.indexOf(x) === i; }); }
    l.servizio = ammessi(l.servizio, FORMULE);
    l.comodita = ammessi(l.comodita, COMODITA);
    l.clienti = ammessi(l.clienti, CLIENTI);
    l.momenti = ammessi(l.momenti, MOMENTI);
    if (TIPI_LOCALE.indexOf(l.formula) < 0) l.formula = '';
    if (STILI.indexOf(l.stile) < 0) l.stile = '';
    if (POSIZIONI.indexOf(l.zona) < 0) l.zona = '';
    if (!PREZZI.some(function (p) { return p.v === l.prezzo; })) l.prezzo = '';
    var al = k.clienti.allenamento.slice(0, SCENE.length);
    while (al.length < SCENE.length) al.push(nuovaScena());
    k.clienti.allenamento = al;
    k.v = 1;
    return k;
  }

  function pieno(s) { return typeof s === 'string' && s.trim() !== ''; }
  function qualcuno(arr, fn) { return Array.isArray(arr) && arr.some(fn); }

  // Quali dei 5 strumenti sono stati iniziati.
  function progresso(k) {
    if (!k) return [false, false, false, false, false];
    var l = k.locale, p = k.piantina, t = k.turni, s = k.scorte, c = k.checklist, r = k.clienti;
    return [
      pieno(l.nome) || pieno(l.formula) || pieno(l.postiDentro) || qualcuno(p.celle, pieno),
      qualcuno(t.persone, function (x) { return pieno(x.nome) || qualcuno(x.giorni, pieno); }),
      qualcuno(s.prodotti, function (x) { return pieno(x.nome); }) || qualcuno(s.fornitori, function (x) { return pieno(x.nome); }),
      qualcuno(c.apertura, function (x) { return pieno(x.testo); }) || qualcuno(c.chiusura, function (x) { return pieno(x.testo); }) ||
        qualcuno(c.procedure, function (x) { return pieno(x.titolo); }),
      Object.keys(r.passi).some(function (key) { return pieno(r.passi[key]); }) || qualcuno(r.soluzioni, pieno) || pieno(r.positiva) || pieno(r.negativa)
    ];
  }

  // Intervalli orari scritti a mano: "7-14", "7:30-14", "7-11/17-21", "6:30–9:30 colazioni".
  function intervalli(s) {
    var re = /(\d{1,2})(?:[:.,](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[:.,](\d{2}))?/g;
    var m, out = [];
    s = String(s || '').toLowerCase();
    while ((m = re.exec(s)) !== null) {
      var a = Number(m[1]) + Number(m[2] || 0) / 60;
      var b = Number(m[3]) + Number(m[4] || 0) / 60;
      if (a > 24 || b > 24) continue;
      if (b <= a) b += 24;
      out.push([a, b]);
    }
    return out;
  }

  // Ore di un turno. R, F o vuoto = 0. Testo non capito = NaN.
  function oreTurno(s) {
    s = String(s || '').trim().toLowerCase();
    if (!s || /^(r|riposo|f|ferie|-|–|x)$/.test(s)) return 0;
    var iv = intervalli(s);
    if (!iv.length) return NaN;
    return iv.reduce(function (t, x) { return t + x[1] - x[0]; }, 0);
  }

  function orario(h) {
    var hh = Math.floor(h + 1e-9) % 24, mm = Math.round((h - Math.floor(h + 1e-9)) * 60);
    return hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  // Giorni di consegna scritti a mano: "Lun, mer, ven", "lun-ven", "tutti i giorni".
  var NOMI_GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
  function giorniConsegna(s) {
    var t = String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var esito = [false, false, false, false, false, false, false];
    if (/tutti i giorni|ogni giorno|tutta la settimana/.test(t)) return esito.map(function () { return true; });
    var re = /\b(lun|mar|mer|gio|ven|sab|dom)[a-z]*/g, m, trovati = [];
    while ((m = re.exec(t)) !== null) trovati.push({ g: NOMI_GIORNI.indexOf(m[1]), da: m.index, a: re.lastIndex });
    trovati.forEach(function (x, i) {
      esito[x.g] = true;
      var prossimo = trovati[i + 1];
      if (prossimo && /^\s*(-|–|al|a)\s*$/.test(t.slice(x.a, prossimo.da))) {
        for (var g = x.g; g !== prossimo.g; g = (g + 1) % 7) esito[g] = true;
      }
    });
    return esito;
  }

  function postiASedere(l) {
    var d = numero(l.postiDentro), f = numero(l.postiFuori);
    return (isFinite(d) ? d : 0) + (isFinite(f) ? f : 0);
  }
  function dimensione(posti) {
    if (!posti) return '';
    if (posti <= 30) return 'Piccolo';
    if (posti <= 80) return 'Medio';
    return 'Grande';
  }
  function icona(tipo) {
    if (tipo === 'Bar' || tipo === 'Caffetteria') return 'tazzina';
    if (tipo === 'Pizzeria') return 'pizza';
    if (tipo === 'Gelateria') return 'gelato';
    if (tipo === 'Pub') return 'boccale';
    if (tipo) return 'piatto';
    return '';
  }
  var DISEGNI = {
    tazzina: '<path d="M4 9h12v3.5A5.5 5.5 0 0 1 10.5 18h-1A5.5 5.5 0 0 1 4 12.5V9z"/><path d="M16 10.5h1.6a2.4 2.4 0 0 1 0 4.8H15"/><path d="M3 21h15"/><path d="M8 3.5c-.8 1 .8 1.8 0 3M12 3.5c-.8 1 .8 1.8 0 3"/>',
    pizza: '<path d="M12 3 3.5 19.5c5.6 2.4 11.4 2.4 17 0L12 3z"/><path d="M5 16.6c4.6 1.8 9.4 1.8 14 0"/><circle cx="11.5" cy="10.5" r="1.1"/><circle cx="13.6" cy="14.6" r="1.1"/><circle cx="9.6" cy="15" r="1.1"/>',
    gelato: '<path d="M7.5 11.5 12 22l4.5-10.5"/><path d="M7 11.5a5 5 0 0 1 10 0z"/><path d="M9.5 6.8a3 3 0 0 1 5 0"/>',
    boccale: '<path d="M5 7h10v12.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 19.5V7z"/><path d="M15 9.5h2.2a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2H15"/><path d="M5 7c-.6-2 1.4-3.6 3.2-2.6C9.4 2.6 12 2.6 13 4.4c1.6-.4 2.8 1 2 2.6"/><path d="M8.5 11v6.5M11.5 11v6.5"/>',
    piatto: '<circle cx="12.5" cy="12.5" r="6.5"/><circle cx="12.5" cy="12.5" r="3.6"/><path d="M3 4v4.5a1.5 1.5 0 0 0 3 0V4M4.5 9.5V21"/><path d="M21.5 4c-1.6.8-2.2 3-2.2 6.5h2.2V21"/>'
  };
  // Disegni fissi (non contengono testo inserito da chi usa il kit).
  function svgIcona(nome) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'icona-locale');
    svg.innerHTML = DISEGNI[nome] || '';
    return svg;
  }

  function numero(s) {
    if (typeof s === 'number') return s;
    var t = String(s || '').trim().replace(/\s/g, '').replace(',', '.');
    if (t === '') return NaN;
    return Number(t);
  }

  function fmt(n, dec) {
    if (!isFinite(n)) return '';
    var f = Math.pow(10, dec === undefined ? 1 : dec);
    return (Math.round(n * f) / f).toLocaleString('it-IT');
  }

  function dataOra(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) + ', ' +
      d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  }

  // Crea elementi HTML senza mai inserire testo come codice.
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'value') el.value = v;
        else if (k === 'checked') el.checked = !!v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) aggiungi(el, arguments[i]);
    return el;
  }
  function aggiungi(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { aggiungi(el, x); }); return; }
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }

  window.Kit = {
    conf: CONF,
    ZONE: ZONE, TIPI_LOCALE: TIPI_LOCALE, FORMULE: FORMULE, GIORNI: GIORNI, STILI: STILI, POSIZIONI: POSIZIONI,
    PREZZI: PREZZI, CLIENTI: CLIENTI, MOMENTI: MOMENTI, COMODITA: COMODITA, SCENE: SCENE,
    intervalli: intervalli, orario: orario, giorniConsegna: giorniConsegna, postiASedere: postiASedere,
    dimensione: dimensione, icona: icona, svgIcona: svgIcona,
    nuovoKit: nuovoKit, normalizza: normalizza, progresso: progresso,
    nuovaPersona: nuovaPersona, nuovaFascia: nuovaFascia, nuovoFornitore: nuovoFornitore,
    nuovoProdotto: nuovoProdotto, nuovaVoce: nuovaVoce, nuovaProcedura: nuovaProcedura,
    nuovoReclamo: nuovoReclamo, nuovaAttrezzatura: nuovaAttrezzatura,
    oreTurno: oreTurno, numero: numero, fmt: fmt, dataOra: dataOra, pieno: pieno, h: h
  };
})();
