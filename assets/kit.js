/* Pagina di un kit: i 5 strumenti, il salvataggio e le azioni del menu "Altro". */
(function () {
  'use strict';

  var K = window.Kit, h = K.h, Store = window.KitStore;
  var N = parseInt(document.body.getAttribute('data-kit'), 10) || 1;
  var app = document.getElementById('app');
  var stato = K.nuovoKit();
  var uid = 0;
  function nid(p) { uid += 1; return p + '-' + uid; }

  /* ---------------- Salvataggio ---------------- */

  var timer = null, inCorso = false, ancora = false, sporco = false;
  var elStato, elTitolo, elChi, elCarta, elIcona;

  // Parti della pagina che si aggiornano quando cambia qualcosa altrove (riepiloghi, idee, mappe).
  var ganci = [], gancioInAttesa = false;
  function aggancia(fn) { ganci.push(fn); fn(); }
  function avvisaCambio() {
    if (gancioInAttesa) return;
    gancioInAttesa = true;
    requestAnimationFrame(function () {
      gancioInAttesa = false;
      ganci.forEach(function (fn) { fn(); });
    });
  }

  function ora() { return new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }); }
  function mostraStato(tipo, testo) { if (!elStato) return; elStato.setAttribute('data-tipo', tipo); elStato.textContent = testo; }

  function modificato() {
    sporco = true;
    mostraStato('attesa', 'Modifiche da salvare');
    clearTimeout(timer);
    timer = setTimeout(salvaOra, Store.online ? 1500 : 600);
    aggiornaTitolo();
    avvisaCambio();
  }

  function salvaOra() {
    clearTimeout(timer);
    if (inCorso) { ancora = true; return Promise.resolve(); }
    inCorso = true;
    sporco = false;
    stato.aggiornato = new Date().toISOString();
    mostraStato('attesa', 'Salvataggio in corso');
    return Store.salva(N, stato).then(function (dove) {
      mostraStato('ok', dove === 'online' ? 'Salvato online alle ' + ora() : 'Salvato su questo dispositivo alle ' + ora());
    }).catch(function () {
      sporco = true;
      mostraStato('errore', Store.online
        ? 'Salvataggio online non riuscito: controlla la connessione. Una copia è su questo dispositivo.'
        : 'Non riesco a salvare su questo dispositivo. Usa Altro, poi Esporta file, per non perdere il lavoro.');
    }).then(function () {
      inCorso = false;
      if (ancora) { ancora = false; salvaOra(); }
    });
  }

  window.addEventListener('beforeunload', function () { if (sporco) Store.salva(N, stato).catch(function () {}); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && sporco) salvaOra(); });

  function aggiornaTitolo() {
    var l = stato.locale;
    if (elTitolo) elTitolo.textContent = l.nome.trim() || 'Il mio locale';
    if (elChi) elChi.textContent = (l.slogan.trim() ? '“' + l.slogan.trim() + '”  ' : '') +
      (l.corsista.trim() ? 'di ' + l.corsista.trim() : 'Scrivi il tuo nome nella prima scheda');
    if (elCarta) {
      var posti = K.postiASedere(l), mq = K.numero(l.superficie);
      var voci = [l.formula, l.stile, l.zona, posti ? posti + ' posti a sedere' : '', isFinite(mq) && mq > 0 ? K.fmt(mq) + ' m²' : '', l.prezzo];
      elCarta.replaceChildren();
      voci.forEach(function (v) { if (v) elCarta.append(h('li', { text: v })); });
      elCarta.hidden = !elCarta.children.length;
    }
    if (elIcona) {
      var ic = K.icona(l.formula);
      if (elIcona.getAttribute('data-icona') !== ic) {
        elIcona.setAttribute('data-icona', ic);
        elIcona.replaceChildren(ic ? K.svgIcona(ic) : '');
      }
    }
    document.title = 'Kit ' + N + (l.nome.trim() ? ' – ' + l.nome.trim() : '') + ' | Il kit del mio locale';
  }

  /* ---------------- Mattoncini dell'interfaccia ---------------- */

  function cresci(t) {
    if (!t.offsetParent) return;
    t.style.height = 'auto';
    t.style.height = (t.scrollHeight + 2) + 'px';
  }
  function cresciTutte(radice) { (radice || document).querySelectorAll('textarea').forEach(cresci); }

  // Campo di testo collegato a obj[key].
  function campo(obj, key, o) {
    o = o || {};
    var id = nid('c');
    var ctl = o.righe
      ? h('textarea', { id: id, rows: o.righe, placeholder: o.ph || null })
      : h('input', { id: id, type: 'text', placeholder: o.ph || null, inputmode: o.inputmode || null, autocomplete: 'off' });
    ctl.value = obj[key] || '';
    ctl.addEventListener('input', function () {
      obj[key] = ctl.value;
      if (o.righe) cresci(ctl);
      if (o.dopo) o.dopo();
      modificato();
    });
    if (!o.etichetta) { ctl.setAttribute('aria-label', o.aria || ''); return ctl; }
    return h('div', { class: 'campo' + (o.classe ? ' ' + o.classe : '') },
      h('label', { for: id, text: o.etichetta }),
      o.aiuto ? h('p', { class: 'aiuto', id: id + '-a', text: o.aiuto }) : null,
      ctl);
  }

  function haContenuto(x) {
    if (typeof x === 'string') return x.trim() !== '';
    if (Array.isArray(x)) return x.some(haContenuto);
    if (x && typeof x === 'object') return Object.keys(x).some(function (k) { return k !== 'fatto' && haContenuto(x[k]); });
    return false;
  }

  function sposta(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }

  function azioniRiga(arr, i, ridisegna, nome) {
    nome = nome || 'riga';
    return h('div', { class: 'azioni-riga' },
      h('button', { type: 'button', class: 'icona', 'aria-label': 'Sposta su', title: 'Sposta su', disabled: i === 0,
        onclick: function () { sposta(arr, i, -1); ridisegna(i - 1); modificato(); } }, '↑'),
      h('button', { type: 'button', class: 'icona', 'aria-label': 'Sposta giù', title: 'Sposta giù', disabled: i === arr.length - 1,
        onclick: function () { sposta(arr, i, 1); ridisegna(i + 1); modificato(); } }, '↓'),
      h('button', { type: 'button', class: 'icona elimina', 'aria-label': 'Elimina ' + nome, title: 'Elimina ' + nome,
        onclick: function () {
          if (haContenuto(arr[i]) && !window.confirm('Eliminare questa ' + nome + '?')) return;
          arr.splice(i, 1); ridisegna(Math.min(i, arr.length - 1)); modificato();
        } }, '×'));
  }

  function focusRiga(contenitore, i) {
    if (i === undefined || i === null || i < 0) return;
    var righe = contenitore.querySelectorAll('[data-riga]');
    var r = righe[i];
    if (!r) return;
    var ctl = r.querySelector('input[type=text], textarea, select');
    if (ctl) ctl.focus();
  }

  // Tabella modificabile.
  // colonne: { k, t, tipo: testo|num|calc|scelta|spunta, ph, w, get, set, calc, opzioni, list, controlla }
  function tabella(cfg) {
    var blocco = h('div', { class: 'tabella' });

    function valore(c, riga) { return c.get ? c.get(riga) : riga[c.k]; }
    function imposta(c, riga, v) { if (c.set) c.set(riga, v); else riga[c.k] = v; }

    function disegna(focus) {
      blocco.replaceChildren();
      var testa = h('tr', null,
        cfg.colonne.map(function (c) {
          return h('th', { scope: 'col', class: c.tipo === 'num' || c.tipo === 'calc' ? 'n' : null, style: c.w ? 'min-width:' + c.w : null, text: c.t });
        }),
        h('th', { class: 'az' }, h('span', { class: 'nascosto', text: 'Sposta o elimina' })));
      var corpo = h('tbody');
      var piede = h('tfoot');
      var aggiornaPiede = function () {
        if (!cfg.piede) return;
        piede.replaceChildren(h('tr', null, cfg.piede(cfg.righe).map(function (p) {
          return h(p.th ? 'th' : 'td', { colspan: p.span || null, class: p.cls || null, scope: p.th ? 'row' : null, text: p.testo });
        }), h('td')));
      };

      cfg.righe.forEach(function (riga, i) {
        var tr = h('tr', { 'data-riga': i });
        var calcolate = [];
        var ricalcola = function () {
          calcolate.forEach(function (x) {
            var r = x.c.calc(riga) || {};
            x.td.textContent = r.testo || '';
            x.td.className = 'calcolo n' + (x.c.cls ? ' ' + x.c.cls : '') + (r.cls ? ' ' + r.cls : '');
            if (r.titolo) x.td.title = r.titolo; else x.td.removeAttribute('title');
          });
          aggiornaPiede();
          if (cfg.dopo) cfg.dopo();
        };
        cfg.colonne.forEach(function (c) {
          var td;
          if (c.tipo === 'calc') {
            td = h('td', { class: 'calcolo n' });
            calcolate.push({ c: c, td: td });
          } else if (c.tipo === 'spunta') {
            var cb = h('input', { type: 'checkbox', 'aria-label': c.t, checked: !!valore(c, riga) });
            tr.classList.toggle('spuntata', !!valore(c, riga));
            cb.addEventListener('change', function () {
              imposta(c, riga, cb.checked);
              tr.classList.toggle('spuntata', cb.checked);
              ricalcola(); modificato();
            });
            td = h('td', { class: 'spunta' }, cb);
          } else if (c.tipo === 'scelta') {
            var sel = h('select', { 'aria-label': c.t },
              h('option', { value: '', text: '—' }),
              c.opzioni().map(function (o) { return h('option', { value: o.v, text: o.t }); }));
            sel.value = valore(c, riga) || '';
            sel.addEventListener('change', function () { imposta(c, riga, sel.value); ricalcola(); modificato(); });
            td = h('td', null, sel);
          } else {
            var inp = h('input', {
              type: 'text', autocomplete: 'off', 'aria-label': c.t,
              placeholder: i === 0 && c.ph ? c.ph : null,
              inputmode: c.tipo === 'num' ? 'decimal' : null,
              list: c.list || null,
              class: c.tipo === 'num' ? 'n' : null
            });
            inp.value = valore(c, riga) || '';
            var verifica = function () {
              var msg = c.controlla ? c.controlla(inp.value) : '';
              inp.classList.toggle('dubbio', !!msg);
              if (msg) inp.title = msg; else inp.removeAttribute('title');
            };
            verifica();
            inp.addEventListener('input', function () { imposta(c, riga, inp.value); verifica(); ricalcola(); modificato(); });
            td = h('td', null, inp);
          }
          tr.append(td);
        });
        tr.append(h('td', { class: 'az' }, azioniRiga(cfg.righe, i, disegna, cfg.nome)));
        corpo.append(tr);
        calcolate.forEach(function (x) {
          var r = x.c.calc(riga) || {};
          x.td.textContent = r.testo || '';
          if (r.cls) x.td.classList.add(r.cls);
          if (x.c.cls) x.td.classList.add(x.c.cls);
          if (r.titolo) x.td.title = r.titolo;
        });
      });

      aggiornaPiede();
      var tab = h('table', null,
        cfg.didascalia ? h('caption', { class: 'nascosto', text: cfg.didascalia }) : null,
        h('thead', null, testa), corpo, cfg.piede ? piede : null);
      blocco.append(
        h('div', { class: 'scorri' }, tab),
        h('button', { type: 'button', class: 'aggiungi', onclick: function () {
          cfg.righe.push(cfg.nuova()); disegna(cfg.righe.length - 1); modificato();
        } }, cfg.aggiungi || 'Aggiungi riga'));
      if (cfg.dopo) cfg.dopo();
      focusRiga(blocco, focus);
    }
    disegna();
    // Aggiunge una riga già compilata, usando la prima riga vuota se c'è.
    blocco.aggiungiRiga = function (parziale) {
      var vuota = -1;
      cfg.righe.some(function (r, i) { if (!haContenuto(r)) { vuota = i; return true; } return false; });
      if (vuota >= 0) Object.assign(cfg.righe[vuota], parziale);
      else { cfg.righe.push(Object.assign(cfg.nuova(), parziale)); vuota = cfg.righe.length - 1; }
      disegna();
      modificato();
    };
    return blocco;
  }

  // Elenco di frasi (array di stringhe).
  function lista(arr, o) {
    var blocco = h('div', { class: 'lista' });
    function disegna(focus) {
      blocco.replaceChildren();
      var el = h(o.ordinata ? 'ol' : 'ul', { class: 'voci' });
      arr.forEach(function (testo, i) {
        var inp = h('input', { type: 'text', autocomplete: 'off', 'aria-label': (o.aria || 'Voce') + ' ' + (i + 1), placeholder: i === 0 && o.ph ? o.ph : null });
        inp.value = testo || '';
        inp.addEventListener('input', function () { arr[i] = inp.value; modificato(); });
        el.append(h('li', { 'data-riga': i }, inp, azioniRiga(arr, i, disegna, 'voce')));
      });
      blocco.append(el, h('button', { type: 'button', class: 'aggiungi', onclick: function () {
        arr.push(''); disegna(arr.length - 1); modificato();
      } }, o.aggiungi || 'Aggiungi voce'));
      focusRiga(blocco, focus);
    }
    disegna();
    blocco.aggiungiVoce = function (testo) {
      var vuota = arr.findIndex(function (x) { return !String(x).trim(); });
      if (vuota >= 0) arr[vuota] = testo; else arr.push(testo);
      disegna();
      modificato();
    };
    return blocco;
  }

  // Menu a tendina collegato a obj[key].
  function scelta(obj, key, opzioni, etichetta, vuota) {
    var id = nid('c');
    var sel = h('select', { id: id }, h('option', { value: '', text: vuota || 'Scegli' }),
      opzioni.map(function (o) { return typeof o === 'string' ? h('option', { value: o, text: o }) : h('option', { value: o.v, text: o.t }); }));
    sel.value = obj[key] || '';
    sel.addEventListener('change', function () { obj[key] = sel.value; modificato(); });
    return h('div', { class: 'campo' }, h('label', { for: id, text: etichetta }), sel);
  }

  // Gettoni a scelta multipla collegati all'elenco obj[key].
  function gettoni(obj, key, opzioni, etichetta, aiuto) {
    return h('fieldset', { class: 'campo largo scelte' }, h('legend', { text: etichetta }),
      aiuto ? h('p', { class: 'aiuto', text: aiuto }) : null,
      h('div', { class: 'gettoni' }, opzioni.map(function (f) {
        var id = nid('g');
        var cb = h('input', { type: 'checkbox', id: id, checked: obj[key].indexOf(f) >= 0 });
        cb.addEventListener('change', function () {
          var pos = obj[key].indexOf(f);
          if (cb.checked && pos < 0) obj[key].push(f);
          if (!cb.checked && pos >= 0) obj[key].splice(pos, 1);
          modificato();
        });
        return h('label', { class: 'gettone', for: id }, cb, h('span', { text: f }));
      })));
  }

  // Bottoni "idea": un tocco e la voce entra nella tabella o nell'elenco.
  function idee(o) {
    var box = h('div', { class: 'idee' });
    function disegna() {
      var voci = o.voci().filter(function (v) { return !o.presente(v); }).slice(0, o.max || 14);
      box.replaceChildren();
      box.hidden = !voci.length;
      if (!voci.length) return;
      box.append(h('span', { class: 'idee-titolo', text: o.titolo || 'Idee da aggiungere' }));
      voci.forEach(function (v) {
        box.append(h('button', { type: 'button', class: 'idea', onclick: function () { o.scegli(v); } }, typeof v === 'string' ? v : v.t));
      });
    }
    aggancia(disegna);
    return box;
  }

  function stessoTesto(a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase(); }

  // Riquadro richiudibile con i consigli pratici di ogni strumento.
  function consigli(c) {
    return h('details', { class: 'consigli-banco' },
      h('summary', null, h('span', { class: 'titolo-consigli', text: 'Consigli dal banco' }), h('span', { class: 'quanti', text: c.si.length + ' consigli' })),
      h('div', { class: 'corpo-consigli' },
        h('ul', { class: 'si' }, c.si.map(function (t) { return h('li', { text: t }); })),
        c.no ? h('div', { class: 'errori' }, h('p', { class: 'etichetta', text: 'Errori da evitare' }),
          h('ul', { class: 'no' }, c.no.map(function (t) { return h('li', { text: t }); }))) : null));
  }

  function blocco(titolo, intro) {
    var s = h('section', { class: 'blocco' }, h('h3', { text: titolo }));
    if (intro) s.append(h('p', { class: 'intro', text: intro }));
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) s.append(arguments[i]);
    return s;
  }

  /* ---------------- 1. Locale e piantina ---------------- */

  function cartaIdentita() {
    var l = stato.locale;
    return blocco('Carta d\'identità', 'Chi sei, che locale è e che cosa lo rende riconoscibile.', h('div', { class: 'campi' },
      campo(l, 'corsista', { etichetta: 'Il tuo nome', ph: 'Nome e cognome' }),
      campo(l, 'nome', { etichetta: 'Nome del locale', ph: 'es. Bar Centrale' }),
      campo(l, 'slogan', { etichetta: 'Il locale in una frase', ph: 'es. Il caffè buono sotto casa', classe: 'largo' }),
      scelta(l, 'formula', K.TIPI_LOCALE, 'Tipo di locale'),
      scelta(l, 'stile', K.STILI, 'Stile'),
      gettoni(l, 'servizio', K.FORMULE, 'Formule di servizio'),
      campo(l, 'prodotto', { etichetta: 'Il prodotto forte', righe: 2, ph: 'Cosa ordinano tutti? Cosa ti distingue? es. Cappuccino con latte del territorio e brioche sfornate ogni mattina' }),
      campo(l, 'atmosfera', { etichetta: 'Atmosfera', righe: 2, ph: 'Luci, musica, arredi, profumi: cosa trova chi entra?' })));
  }

  function doveChi() {
    var l = stato.locale;
    return blocco('Dove si trova e chi ci viene', 'La posizione decide la clientela, e la clientela decide orari, turni e servizio.', h('div', { class: 'campi' },
      scelta(l, 'zona', K.POSIZIONI, 'Posizione'),
      scelta(l, 'prezzo', K.PREZZI, 'Fascia di prezzo'),
      gettoni(l, 'comodita', K.COMODITA, 'Comodità per i clienti'),
      gettoni(l, 'clienti', K.CLIENTI, 'Chi sono i clienti'),
      gettoni(l, 'momenti', K.MOMENTI, 'Momenti della giornata', 'Le fasce in cui lavori di più. Le ritrovi come idee nella scheda Turni.'),
      campo(l, 'clientela', { etichetta: 'Descrivi la clientela', righe: 2, classe: 'largo', ph: 'Chi arriva, a che ora, cosa chiede, quanto si ferma?' }),
      campo(l, 'orari', { etichetta: 'Orari di apertura', ph: 'es. 6:30–20:00' }),
      campo(l, 'chiusura', { etichetta: 'Giorno di chiusura', ph: 'es. lunedì' }),
      campo(l, 'stagionalita', { etichetta: 'Stagionalità', ph: 'Quando c\'è più o meno lavoro?' }),
      campo(l, 'concorrenza', { etichetta: 'Locali simili in zona', righe: 2, classe: 'largo', ph: 'Chi c\'è vicino a te? Cosa fai di diverso o di meglio?' })));
  }

  function misurePiantina() {
    var p = stato.piantina, tot = 0, sala = 0;
    p.celle.forEach(function (id) {
      if (!id || id === 'muro') return;
      tot += p.mq;
      if (id === 'sala') sala += p.mq;
    });
    return { tot: tot, sala: sala };
  }

  function grandezza() {
    var l = stato.locale;
    var conto = h('div', { class: 'conto', 'aria-live': 'polite' });
    var notaPiantina = h('p', { class: 'aiuto' });
    var usa = h('button', { type: 'button', class: 'testuale', onclick: function () {
      var m = misurePiantina();
      if (!m.tot) return;
      l.superficie = K.fmt(m.tot);
      inputSup.value = l.superficie;
      modificato();
    } }, 'Usa i m² della piantina');
    var campoSup = campo(l, 'superficie', { etichetta: 'Superficie totale (m²)', ph: 'es. 120', inputmode: 'decimal' });
    var inputSup = campoSup.querySelector('input');
    campoSup.append(notaPiantina, usa);

    function riga(etichetta, valore, cls) {
      return h('div', { class: 'riga-conto' + (cls ? ' ' + cls : '') }, h('span', { text: etichetta }), h('span', { class: 'n', text: valore }));
    }
    aggancia(function () {
      var m = misurePiantina();
      var sup = K.numero(l.superficie);
      var dentro = K.numero(l.postiDentro), fuori = K.numero(l.postiFuori), banco = K.numero(l.postiBanco);
      var sedere = K.postiASedere(l);
      var tutti = sedere + (isFinite(banco) ? banco : 0);
      notaPiantina.textContent = m.tot ? 'La piantina misura ' + K.fmt(m.tot) + ' m².' : 'Disegna la piantina qui sotto per confrontare le misure.';
      usa.hidden = !m.tot;
      conto.replaceChildren(h('p', { class: 'titolo-conto', text: 'La grandezza del locale' }));
      if (!sedere && !(sup > 0)) {
        conto.append(h('p', { class: 'vuota', text: 'Scrivi superficie e posti: qui compare il riepilogo.' }));
        return;
      }
      if (sup > 0) conto.append(riga('Superficie', K.fmt(sup) + ' m²'));
      if (isFinite(dentro)) conto.append(riga('Posti a sedere dentro', K.fmt(dentro, 0)));
      if (isFinite(fuori)) conto.append(riga('Posti a sedere fuori', K.fmt(fuori, 0)));
      if (isFinite(banco)) conto.append(riga('Persone al banco, in piedi', K.fmt(banco, 0)));
      conto.append(h('hr'));
      if (sedere) conto.append(riga('Posti a sedere in tutto', K.fmt(sedere, 0), 'forte'));
      if (tutti > sedere) conto.append(riga('Clienti serviti insieme', K.fmt(tutti, 0)));
      if (sedere) conto.append(riga('Dimensione', K.dimensione(sedere), 'forte'));
      if (m.sala && dentro > 0) conto.append(riga('m² di sala per posto dentro', K.fmt(m.sala / dentro, 1)));
      if (sup > 0 && m.tot && Math.abs(m.tot - sup) / sup > 0.15) {
        conto.append(h('p', { class: 'avviso', text: 'La piantina (' + K.fmt(m.tot) + ' m²) non corrisponde alla superficie: controlla i m² per quadretto.' }));
      }
    });

    return blocco('La grandezza', 'Quanto è grande il locale e quante persone può servire nello stesso momento.',
      h('div', { class: 'grandezza' },
        h('div', { class: 'campi' },
          campoSup,
          campo(l, 'postiDentro', { etichetta: 'Posti a sedere dentro', ph: 'es. 30', inputmode: 'numeric' }),
          campo(l, 'postiFuori', { etichetta: 'Posti a sedere fuori (dehors)', ph: 'es. 16', inputmode: 'numeric' }),
          campo(l, 'postiBanco', { etichetta: 'Persone al banco, in piedi', ph: 'es. 10', inputmode: 'numeric' })),
        conto),
      h('p', { class: 'aiuto nota-dimensione', text: 'Dimensione indicativa usata nel kit: fino a 30 posti a sedere piccolo, da 31 a 80 medio, oltre 80 grande.' }));
  }

  function piantina() {
    var p = stato.piantina;
    var mappa = {};
    K.ZONE.forEach(function (z) { mappa[z.id] = z; });
    var scelta = 'sala', cursore = 0, premuto = false;
    var celle = [];
    var nomeGruppo = nid('zona');

    function voce(id, nome, colore) {
      var rid = nid('z');
      var inp = h('input', { type: 'radio', name: nomeGruppo, id: rid, value: id, checked: id === scelta });
      inp.addEventListener('change', function () { if (inp.checked) scelta = id; });
      return h('label', { for: rid, class: 'zona' }, inp,
        h('span', { class: 'campione' + (id === '' ? ' gomma' : ''), style: colore ? '--c:' + colore : null }),
        h('span', { text: nome }));
    }
    var tavolozza = h('fieldset', { class: 'tavolozza' }, h('legend', { text: 'Zona da colorare' }),
      K.ZONE.map(function (z) { return voce(z.id, z.nome, z.colore); }), voce('', 'Gomma', null));

    var griglia = h('div', { class: 'griglia', tabindex: '0', role: 'application',
      'aria-label': 'Piantina. Con le frecce ti sposti, con la barra spaziatrice colori il quadretto con la zona scelta.' });
    var legenda = h('ul', { class: 'legenda', 'aria-live': 'polite' });

    function colora(d, id) { d.style.background = id ? mappa[id].colore : ''; d.setAttribute('data-z', id || ''); }
    function segnaCursore() { celle.forEach(function (d, i) { d.classList.toggle('cursore', i === cursore); }); }
    function disegna() {
      griglia.replaceChildren();
      celle = [];
      griglia.style.gridTemplateColumns = 'repeat(' + p.cols + ', 1fr)';
      for (var i = 0; i < p.cols * p.rows; i++) {
        var d = h('div', { class: 'cella', 'data-i': i });
        colora(d, p.celle[i]);
        celle.push(d);
        griglia.append(d);
      }
      if (cursore >= celle.length) cursore = 0;
      segnaCursore();
      aggiornaLegenda();
    }
    function dipingi(i) {
      if (i < 0 || i >= p.celle.length || p.celle[i] === scelta) return;
      p.celle[i] = scelta;
      colora(celle[i], scelta);
      aggiornaLegenda();
      modificato();
    }
    function aggiornaLegenda() {
      var conta = {}, tot = 0;
      p.celle.forEach(function (id) { if (id) conta[id] = (conta[id] || 0) + 1; });
      legenda.replaceChildren();
      K.ZONE.forEach(function (z) {
        if (!conta[z.id] || z.id === 'muro') return;
        var mq = conta[z.id] * p.mq;
        tot += mq;
        legenda.append(h('li', null, h('span', { class: 'campione', style: '--c:' + z.colore }),
          h('span', { text: z.nome }), h('span', { class: 'n', text: K.fmt(mq) + ' m²' })));
      });
      if (!tot) legenda.append(h('li', { class: 'vuota', text: 'Colora i quadretti: qui compaiono i metri quadri di ogni zona.' }));
      else legenda.append(h('li', { class: 'totale' }, h('span'), h('span', { text: 'Totale' }), h('span', { class: 'n', text: K.fmt(tot) + ' m²' })));
    }

    griglia.addEventListener('pointerdown', function (e) {
      var c = e.target.closest && e.target.closest('.cella');
      if (!c) return;
      premuto = true;
      try { griglia.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
      cursore = Number(c.getAttribute('data-i'));
      segnaCursore();
      dipingi(cursore);
      e.preventDefault();
    });
    griglia.addEventListener('pointermove', function (e) {
      if (!premuto) return;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var c = el && el.closest ? el.closest('.cella') : null;
      if (c && griglia.contains(c)) dipingi(Number(c.getAttribute('data-i')));
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      griglia.addEventListener(t, function () { premuto = false; });
    });
    griglia.addEventListener('keydown', function (e) {
      var c = p.cols, r = Math.floor(cursore / c), col = cursore % c, k = e.key;
      if (k === 'ArrowRight' && col < c - 1) cursore += 1;
      else if (k === 'ArrowLeft' && col > 0) cursore -= 1;
      else if (k === 'ArrowDown' && r < p.rows - 1) cursore += c;
      else if (k === 'ArrowUp' && r > 0) cursore -= c;
      else if (k === ' ' || k === 'Enter') dipingi(cursore);
      else if (k.indexOf('Arrow') !== 0) return;
      e.preventDefault();
      segnaCursore();
      if (e.shiftKey && k.indexOf('Arrow') === 0) dipingi(cursore);
    });

    function ridimensiona(nc, nr) {
      nc = Math.min(30, Math.max(6, Math.round(nc) || p.cols));
      nr = Math.min(30, Math.max(4, Math.round(nr) || p.rows));
      if (nc === p.cols && nr === p.rows) return;
      var nuove = [];
      for (var r = 0; r < nr; r++) for (var c = 0; c < nc; c++) nuove.push(r < p.rows && c < p.cols ? p.celle[r * p.cols + c] : '');
      p.celle.length = 0;
      Array.prototype.push.apply(p.celle, nuove);
      p.cols = nc; p.rows = nr;
      disegna();
      modificato();
    }

    var idC = nid('c'), idR = nid('c'), idM = nid('c');
    var inCol = h('input', { id: idC, type: 'number', min: '6', max: '30', value: String(p.cols) });
    var inRig = h('input', { id: idR, type: 'number', min: '4', max: '30', value: String(p.rows) });
    var inMq = h('input', { id: idM, type: 'text', inputmode: 'decimal', value: K.fmt(p.mq, 2) });
    inCol.addEventListener('change', function () { ridimensiona(Number(inCol.value), p.rows); inCol.value = p.cols; });
    inRig.addEventListener('change', function () { ridimensiona(p.cols, Number(inRig.value)); inRig.value = p.rows; });
    inMq.addEventListener('input', function () {
      var v = K.numero(inMq.value);
      if (isFinite(v) && v > 0 && v <= 100) { p.mq = v; aggiornaLegenda(); modificato(); }
    });

    var misure = h('div', { class: 'misure' },
      h('div', { class: 'campo corto' }, h('label', { for: idC, text: 'Colonne' }), inCol),
      h('div', { class: 'campo corto' }, h('label', { for: idR, text: 'Righe' }), inRig),
      h('div', { class: 'campo corto' }, h('label', { for: idM, text: 'm² per quadretto' }), inMq),
      h('button', { type: 'button', class: 'secondario', onclick: function () {
        if (!p.celle.some(Boolean) || window.confirm('Cancellare tutta la piantina?')) {
          for (var i = 0; i < p.celle.length; i++) p.celle[i] = '';
          disegna(); modificato();
        }
      } }, 'Svuota piantina'));

    disegna();
    return blocco('La piantina',
      'Scegli una zona, poi tocca o trascina sui quadretti per colorarli. Con la gomma cancelli.',
      tavolozza,
      h('div', { class: 'piantina' }, h('div', { class: 'foglio-griglia' }, griglia), legenda),
      misure);
  }

  function percorsi() {
    var pc = stato.piantina.percorsi;
    return blocco('Percorsi', 'Da dove entrano e dove si muovono clienti, personale e merce? Dove rischiano di incrociarsi?',
      h('div', { class: 'campi tre' },
        campo(pc, 'clienti', { etichetta: 'Clienti', righe: 3, ph: 'Dall\'ingresso al banco o al tavolo, ai servizi...' }),
        campo(pc, 'personale', { etichetta: 'Personale', righe: 3, ph: 'Dallo spogliatoio al banco, alla cucina...' }),
        campo(pc, 'merce', { etichetta: 'Merce', righe: 3, ph: 'Da dove arriva, dove si scarica, dove si mette...' })));
  }

  // Attrezzature tipiche per tipo di locale, con la zona dove di solito stanno.
  var ATTREZZI = {
    comuni: [['Lavastoviglie', 'cucina'], ['Frigorifero', 'magazzino'], ['Congelatore', 'magazzino'], ['Scaffali per il secco', 'magazzino'],
      ['Cassa e POS', 'banco'], ['Lavello', 'cucina']],
    caffe: [['Macchina del caffè', 'banco'], ['Macinadosatore', 'banco'], ['Lavabicchieri', 'banco'], ['Vetrina frigo', 'banco'],
      ['Fabbricatore di ghiaccio', 'banco'], ['Spremiagrumi', 'banco'], ['Frullatore', 'banco'], ['Piastra per panini', 'banco'], ['Fornetto per brioche', 'cucina']],
    cucina: [['Cucina a gas', 'cucina'], ['Forno combinato', 'cucina'], ['Abbattitore', 'cucina'], ['Friggitrice', 'cucina'], ['Affettatrice', 'cucina'],
      ['Tavolo da lavoro in acciaio', 'cucina'], ['Cappa aspirante', 'cucina']],
    caldo: [['Vetrina calda', 'banco'], ['Bagnomaria', 'banco'], ['Forno a microonde', 'cucina']],
    pizza: [['Forno per pizza', 'cucina'], ['Banco pizza refrigerato', 'cucina'], ['Impastatrice', 'cucina'], ['Frigo per i panetti', 'cucina'], ['Pale e spatole', 'cucina']],
    gelato: [['Mantecatore', 'cucina'], ['Vetrina per gelato', 'banco'], ['Abbattitore', 'cucina'], ['Pastorizzatore', 'cucina'], ['Frullatore', 'banco']],
    pub: [['Impianto per la birra alla spina', 'banco'], ['Frigo per bottiglie', 'banco'], ['Lavabicchieri', 'banco'], ['Fabbricatore di ghiaccio', 'banco'],
      ['Friggitrice', 'cucina'], ['Piastra', 'cucina']]
  };
  function attrezziPerTipo(tipo) {
    var gruppi = { Bar: ['caffe'], Caffetteria: ['caffe'], Ristorante: ['cucina'], Pizzeria: ['pizza', 'cucina'], 'Tavola calda': ['caldo', 'cucina'],
      Gelateria: ['gelato', 'caffe'], Pub: ['pub'], Altro: ['caffe', 'cucina'] }[tipo] || ['caffe', 'cucina'];
    var visti = {}, out = [];
    gruppi.concat(['comuni']).forEach(function (g) {
      ATTREZZI[g].forEach(function (a) { if (!visti[a[0]]) { visti[a[0]] = true; out.push({ t: a[0], zona: a[1] }); } });
    });
    return out;
  }

  function attrezzature() {
    var righe = stato.piantina.attrezzature;
    var tab = tabella({
      righe: righe, nuova: K.nuovaAttrezzatura, nome: 'riga', didascalia: 'Attrezzature',
      dopo: function () { avvisaCambio(); },
      colonne: [
        { k: 'nome', t: 'Attrezzatura', ph: 'es. Macchina del caffè', w: '16rem' },
        { k: 'zona', t: 'Zona', tipo: 'scelta', w: '11rem', opzioni: function () {
          return K.ZONE.filter(function (z) { return z.id !== 'muro'; }).map(function (z) { return { v: z.id, t: z.nome }; });
        } }
      ]
    });
    var spunti = idee({
      titolo: 'Idee per il tuo tipo di locale',
      voci: function () { return attrezziPerTipo(stato.locale.formula); },
      presente: function (v) { return righe.some(function (r) { return stessoTesto(r.nome, v.t); }); },
      scegli: function (v) { tab.aggiungiRiga({ nome: v.t, zona: v.zona }); }
    });
    return blocco('Attrezzature', 'Le attrezzature indispensabili per la tua formula, e in quale zona stanno.', spunti, tab);
  }

  /* ---------------- 2. Turni ---------------- */

  function orarioDubbio(v) { return isNaN(K.oreTurno(v)) ? 'Orario non riconosciuto: scrivi per esempio 7-14, 7-11/17-21, R o F' : ''; }

  var RUOLI = ['Titolare', 'Preposto', 'Barista', 'Cameriere', 'Cameriera', 'Addetto al banco', 'Cassiere', 'Cuoco', 'Aiuto cuoco',
    'Pizzaiolo', 'Gelatiere', 'Lavapiatti', 'Part-time', 'Stagionale'];
  var FASCE_MOMENTI = {
    Colazione: '6:30–10:00 colazioni', Pranzo: '12:00–14:30 pranzo', Merenda: '15:30–17:30 merenda',
    Aperitivo: '18:00–20:30 aperitivo', Cena: '19:30–22:30 cena', Dopocena: '22:00–24:00 dopocena'
  };

  // Mappa della settimana: quante persone ci sono in ogni mezz'ora, e dove ne mancano.
  function copertura(t) {
    var box = h('div', { class: 'copertura' });
    function aggiorna() {
      var perGiorno = K.GIORNI.map(function (g, d) { return t.persone.map(function (p) { return K.intervalli(p.giorni[d]); }); });
      var fasce = t.fabbisogno.map(function (f) {
        var iv = K.intervalli(f.fascia)[0];
        return iv ? { iv: iv, fer: K.numero(f.feriali), we: K.numero(f.weekend) } : null;
      }).filter(Boolean);
      var min = Infinity, max = -Infinity;
      perGiorno.forEach(function (pp) { pp.forEach(function (ivs) { ivs.forEach(function (x) { min = Math.min(min, x[0]); max = Math.max(max, x[1]); }); }); });
      fasce.forEach(function (f) { min = Math.min(min, f.iv[0]); max = Math.max(max, f.iv[1]); });
      box.replaceChildren();
      if (!isFinite(min)) {
        box.append(h('p', { class: 'vuota', text: 'Scrivi i turni: qui compare quante persone ci sono in ogni mezz\'ora, giorno per giorno.' }));
        return;
      }
      var inizio = Math.floor(min * 2) / 2, fine = Math.min(Math.ceil(max * 2) / 2, inizio + 24);
      var n = Math.round((fine - inizio) * 2);
      var testa = h('tr', null, h('th', { scope: 'col' }, h('span', { class: 'nascosto', text: 'Giorno' })));
      for (var i = 0; i < n; i++) {
        var o = inizio + i / 2;
        testa.append(h('th', { scope: 'col', class: o % 1 === 0 ? 'ora' : null }, o % 1 === 0 ? String(o % 24) : ''));
      }
      var corpo = h('tbody'), buchi = [];
      K.GIORNI.forEach(function (g, d) {
        var tr = h('tr', null, h('th', { scope: 'row', text: g }));
        var buco = null;
        // Il locale si considera aperto dall'inizio del primo turno alla fine dell'ultimo.
        var apre = Infinity, chiude = -Infinity;
        perGiorno[d].forEach(function (ivs) { ivs.forEach(function (x) { apre = Math.min(apre, x[0]); chiude = Math.max(chiude, x[1]); }); });
        for (var i = 0; i < n; i++) {
          var a = inizio + i / 2, mezzo = a + 0.25;
          var c = perGiorno[d].filter(function (ivs) { return ivs.some(function (x) { return mezzo > x[0] && mezzo < x[1]; }); }).length;
          var serve = 0;
          fasce.forEach(function (f) {
            var v = d < 5 ? f.fer : f.we;
            if (mezzo > f.iv[0] && mezzo < f.iv[1] && isFinite(v)) serve = Math.max(serve, v);
          });
          var manca = serve > 0 && c < serve && mezzo > apre && mezzo < chiude;
          tr.append(h('td', {
            class: 'l' + Math.min(c, 4) + (manca ? ' manca' : ''),
            title: g + ' ' + K.orario(a) + '–' + K.orario(a + 0.5) + ': ' + c + (c === 1 ? ' persona' : ' persone') + (serve ? ', ne servono ' + serve : '')
          }, c ? String(c) : ''));
          if (manca) {
            if (buco && buco.fine === a && buco.c === c && buco.serve === serve) buco.fine = a + 0.5;
            else { buco = { g: g, inizio: a, fine: a + 0.5, c: c, serve: serve }; buchi.push(buco); }
          } else buco = null;
        }
        corpo.append(tr);
      });
      box.append(
        h('div', { class: 'scorri' }, h('table', { class: 'mappa-ore' }, h('caption', { class: 'nascosto', text: 'Persone presenti ogni mezz\'ora' }), h('thead', null, testa), corpo)),
        h('ul', { class: 'legenda-ore', 'aria-hidden': 'true' },
          h('li', null, h('span', { class: 'quadro l1' }), '1 persona'),
          h('li', null, h('span', { class: 'quadro l2' }), '2'),
          h('li', null, h('span', { class: 'quadro l3' }), '3'),
          h('li', null, h('span', { class: 'quadro l4' }), '4 o più'),
          fasce.length ? h('li', null, h('span', { class: 'quadro manca' }), 'Meno persone del necessario') : null));
      if (!fasce.length) {
        box.append(h('p', { class: 'aiuto', text: 'Compila "Quante persone servono" per vedere dove mancano persone.' }));
      } else if (!buchi.length) {
        box.append(h('p', { class: 'esito-copertura ok', text: 'Tutte le fasce sono coperte con le persone che servono.' }));
      } else {
        box.append(h('div', { class: 'esito-copertura' }, h('p', { class: 'etichetta', text: 'Dove mancano persone' }),
          h('ul', null, buchi.slice(0, 8).map(function (b) {
            return h('li', { text: b.g + ' ' + K.orario(b.inizio) + '–' + K.orario(b.fine) + ': ' + b.c + ' su ' + b.serve });
          }), buchi.length > 8 ? h('li', { text: 'e altri ' + (buchi.length - 8) + ' momenti' }) : null)));
      }
    }
    aggancia(aggiorna);
    return box;
  }

  function turni() {
    var t = stato.turni;
    var idRuoli = nid('ruoli');
    var elencoRuoli = h('datalist', { id: idRuoli }, RUOLI.map(function (r) { return h('option', { value: r }); }));
    var colonne = [
      { k: 'nome', t: 'Nome', ph: 'es. Marco', w: '7rem' },
      { k: 'ruolo', t: 'Ruolo', ph: 'es. Barista', w: '8rem', list: idRuoli }
    ];
    K.GIORNI.forEach(function (g, i) {
      colonne.push({
        t: g, w: '6.2rem', ph: i === 0 ? '7-14' : (i === 2 ? '7-11/17-21' : (i === 6 ? 'R' : '')),
        get: function (r) { return r.giorni[i]; }, set: function (r, v) { r.giorni[i] = v; },
        controlla: orarioDubbio
      });
    });
    function oreSettimana(r) {
      var tot = 0, dubbi = false;
      r.giorni.forEach(function (g) { var o = K.oreTurno(g); if (isNaN(o)) dubbi = true; else tot += o; });
      return { tot: tot, dubbi: dubbi };
    }
    colonne.push(
      { t: 'Ore', tipo: 'calc', cls: 'forte', calc: function (r) {
        var o = oreSettimana(r);
        if (!o.tot && !o.dubbi) return { testo: '' };
        return { testo: K.fmt(o.tot, 2) + (o.dubbi ? '?' : ''), titolo: o.dubbi ? 'Un orario non è stato riconosciuto' : null };
      } },
      { k: 'contratto', t: 'Ore da contratto', tipo: 'num', w: '5rem' },
      { t: 'Differenza', tipo: 'calc', calc: function (r) {
        var c = K.numero(r.contratto);
        if (!isFinite(c)) return { testo: '' };
        var d = oreSettimana(r).tot - c;
        if (Math.abs(d) < 0.01) return { testo: '0', cls: 'giusto' };
        return { testo: (d > 0 ? '+' : '−') + K.fmt(Math.abs(d), 2), cls: d > 0 ? 'sopra' : 'sotto',
          titolo: d > 0 ? 'Più ore del contratto' : 'Meno ore del contratto' };
      } });

    var tab = tabella({
      righe: t.persone, nuova: K.nuovaPersona, nome: 'riga', aggiungi: 'Aggiungi una persona', didascalia: 'Turni della settimana',
      colonne: colonne,
      piede: function (righe) {
        var celle = [{ testo: 'Persone in turno', span: 2, th: true }];
        var totOre = 0;
        K.GIORNI.forEach(function (g, i) {
          var n = righe.filter(function (r) { return K.oreTurno(r.giorni[i]) > 0; }).length;
          celle.push({ testo: String(n), cls: 'n' });
        });
        righe.forEach(function (r) { r.giorni.forEach(function (g) { var o = K.oreTurno(g); if (o > 0) totOre += o; }); });
        celle.push({ testo: totOre ? K.fmt(totOre, 2) : '', cls: 'n forte' }, { testo: '' }, { testo: '' });
        return celle;
      }
    });

    var fabbisogno = tabella({
      righe: t.fabbisogno, nuova: K.nuovaFascia, nome: 'riga', aggiungi: 'Aggiungi una fascia oraria', didascalia: 'Persone necessarie per fascia oraria',
      colonne: [
        { k: 'fascia', t: 'Fascia oraria', ph: 'es. 6:30–9:30 colazioni', w: '14rem' },
        { k: 'feriali', t: 'Dal lunedì al venerdì', tipo: 'num', ph: '2', w: '6rem' },
        { k: 'weekend', t: 'Sabato e domenica', tipo: 'num', ph: '3', w: '6rem' }
      ]
    });

    var spuntiFasce = idee({
      titolo: 'Dai momenti della giornata che hai scelto',
      voci: function () { return stato.locale.momenti.map(function (m) { return FASCE_MOMENTI[m]; }).filter(Boolean); },
      presente: function (v) {
        var parola = new RegExp('\\b' + v.split(' ').pop().slice(0, 6), 'i');
        return t.fabbisogno.some(function (f) { return stessoTesto(f.fascia, v) || parola.test(f.fascia); });
      },
      scegli: function (v) { fabbisogno.aggiungiRiga({ fascia: v }); }
    });

    return [
      elencoRuoli,
      blocco('Quante persone servono', 'Dividi la giornata in fasce orarie e scrivi quante persone servono in ciascuna. Ti serve per costruire i turni.', spuntiFasce, fabbisogno),
      blocco('Turni della settimana',
        'Per ogni giorno scrivi l\'orario: 7-14 per un turno continuato, 7-11/17-21 per uno spezzato, R per il riposo, F per le ferie. Le ore si contano da sole.',
        tab),
      blocco('La settimana a colpo d\'occhio', 'Ogni quadretto è mezz\'ora e il numero dice quante persone sono in turno. I quadretti rossi sono le mezz\'ore con meno persone del necessario, dall\'inizio del primo turno alla fine dell\'ultimo di ogni giorno.', copertura(t)),
      blocco('Passaggio di consegne', null,
        campo(t, 'consegne', { etichetta: 'Cosa si dice a fine turno, e dove si scrive', righe: 4,
          ph: 'Prodotti finiti, ordini fatti, prenotazioni, guasti, clienti che aspettano qualcosa...' }))
    ];
  }

  /* ---------------- 3. Scorte e ordini ---------------- */

  function scorte() {
    var s = stato.scorte;
    var idLista = nid('fornitori');
    var elenco = h('datalist', { id: idLista });
    function aggiornaElenco() {
      elenco.replaceChildren();
      s.fornitori.forEach(function (f) { if (f.nome.trim()) elenco.append(h('option', { value: f.nome.trim() })); });
    }

    function scortaMinima(r) {
      var c = K.numero(r.consumo), g = K.numero(r.giorni), sic = K.numero(r.sicurezza);
      if (!isFinite(c) || !isFinite(g)) return NaN;
      return c * g + (isFinite(sic) ? sic : 0);
    }
    function daOrdinare(r) {
      var m = scortaMinima(r);
      if (!isFinite(m)) return NaN;
      var gi = K.numero(r.giacenza);
      return Math.max(0, Math.ceil(m - (isFinite(gi) ? gi : 0) - 1e-9));
    }

    var fornitori = tabella({
      righe: s.fornitori, nuova: K.nuovoFornitore, nome: 'riga', aggiungi: 'Aggiungi un fornitore', didascalia: 'Fornitori',
      dopo: aggiornaElenco,
      colonne: [
        { k: 'nome', t: 'Fornitore', ph: 'es. Latteria del Parco', w: '10rem' },
        { k: 'prodotti', t: 'Cosa fornisce', ph: 'Latte, panna, yogurt', w: '10rem' },
        { k: 'consegna', t: 'Giorni di consegna', ph: 'Lun, mer, ven', w: '8rem' },
        { k: 'ordine', t: 'Ordinare entro', ph: 'Il giorno prima alle 12', w: '9rem' },
        { k: 'contatto', t: 'Contatto', ph: 'Telefono o WhatsApp', w: '9rem' },
        { k: 'note', t: 'Note e valutazione', ph: 'Puntuale, prezzi buoni', w: '10rem' }
      ]
    });

    var prodotti = tabella({
      righe: s.prodotti, nuova: K.nuovoProdotto, nome: 'riga', aggiungi: 'Aggiungi un prodotto', didascalia: 'Prodotti e quantità da ordinare',
      colonne: [
        { k: 'nome', t: 'Prodotto', ph: 'es. Latte intero', w: '9rem' },
        { k: 'fornitore', t: 'Fornitore', ph: 'Scegli o scrivi', w: '9rem', list: idLista },
        { k: 'unita', t: 'Unità', ph: 'litri', w: '5rem' },
        { k: 'consumo', t: 'Consumo al giorno', tipo: 'num', ph: '12', w: '5rem' },
        { k: 'giorni', t: 'Giorni tra due consegne', tipo: 'num', ph: '2', w: '5rem' },
        { k: 'sicurezza', t: 'Scorta di sicurezza', tipo: 'num', ph: '6', w: '5rem' },
        { k: 'giacenza', t: 'In magazzino oggi', tipo: 'num', ph: '10', w: '5rem' },
        { t: 'Scorta minima', tipo: 'calc', calc: function (r) { var m = scortaMinima(r); return { testo: isFinite(m) ? K.fmt(m) : '' }; } },
        { t: 'Da ordinare', tipo: 'calc', cls: 'evidenza', calc: function (r) {
          var q = daOrdinare(r);
          if (!isFinite(q)) return { testo: '' };
          return { testo: q + (r.unita.trim() ? ' ' + r.unita.trim() : ''), cls: q === 0 ? 'zero' : null };
        } }
      ]
    });

    var uscita = h('textarea', { class: 'messaggio', rows: 8, readonly: true, 'aria-label': 'Messaggio d\'ordine' });
    var esito = h('span', { class: 'esito', role: 'status' });
    var areaMessaggio = h('div', { class: 'area-messaggio', hidden: true }, uscita,
      h('div', { class: 'riga-bottoni' },
        h('button', { type: 'button', class: 'secondario', onclick: function () {
          copia(uscita.value).then(function (ok) { esito.textContent = ok ? 'Messaggio copiato' : 'Seleziona il testo e copialo a mano'; });
        } }, 'Copia il messaggio'), esito));

    function preparaMessaggio() {
      var gruppi = {}, ordine = [];
      s.prodotti.forEach(function (r) {
        var q = daOrdinare(r);
        if (!isFinite(q) || q <= 0 || !r.nome.trim()) return;
        var f = r.fornitore.trim() || 'Fornitore da scegliere';
        if (!gruppi[f]) { gruppi[f] = []; ordine.push(f); }
        gruppi[f].push('- ' + r.nome.trim() + ': ' + q + (r.unita.trim() ? ' ' + r.unita.trim() : ''));
      });
      var oggi = new Date().toLocaleDateString('it-IT');
      var testa = 'Ordine del ' + oggi + (stato.locale.nome.trim() ? ' – ' + stato.locale.nome.trim() : '');
      if (!ordine.length) return testa + '\n\nNessun prodotto da ordinare: le scorte bastano fino alla prossima consegna.';
      return testa + '\n\n' + ordine.map(function (f) { return f + '\n' + gruppi[f].join('\n'); }).join('\n\n');
    }

    var settimana = h('div', { class: 'settimana' });
    aggancia(function () {
      var colonne = K.GIORNI.map(function () { return []; });
      s.fornitori.forEach(function (f) {
        if (!f.nome.trim()) return;
        K.giorniConsegna(f.consegna).forEach(function (si, i) { if (si) colonne[i].push(f.nome.trim()); });
      });
      settimana.replaceChildren();
      if (!colonne.some(function (c) { return c.length; })) {
        settimana.append(h('p', { class: 'vuota', text: 'Scrivi i giorni di consegna dei fornitori, per esempio "lun, mer, ven" o "tutti i giorni": qui compare la settimana.' }));
        return;
      }
      K.GIORNI.forEach(function (g, i) {
        settimana.append(h('div', { class: 'giorno' + (colonne[i].length ? '' : ' libero') }, h('p', { class: 'nome-giorno', text: g }),
          colonne[i].length ? h('ul', null, colonne[i].map(function (n) { return h('li', { text: n }); })) : h('p', { class: 'niente', text: 'Nessuna consegna' })));
      });
    });

    aggiornaElenco();
    return [
      elenco,
      blocco('Fornitori', 'Da chi compri, cosa ti porta e quando bisogna ordinare.', fornitori),
      blocco('La settimana delle consegne', 'Chi arriva e quando: utile per organizzare chi riceve la merce e per non programmare consegne nelle ore di punta.', settimana),
      blocco('Prodotti e ordini',
        'Scorta minima = consumo al giorno × giorni tra due consegne + scorta di sicurezza. Da ordinare = scorta minima − quello che hai in magazzino.',
        prodotti,
        h('div', { class: 'riga-bottoni' }, h('button', { type: 'button', class: 'primario', onclick: function () {
          uscita.value = preparaMessaggio();
          areaMessaggio.hidden = false;
          esito.textContent = '';
          cresci(uscita);
        } }, 'Prepara il messaggio d\'ordine')),
        areaMessaggio)
    ];
  }

  function copia(testo) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(testo).then(function () { return true; }, function () { return copiaVecchio(testo); });
    }
    return Promise.resolve(copiaVecchio(testo));
  }
  function copiaVecchio(testo) {
    var t = h('textarea', { style: 'position:fixed;opacity:0' });
    t.value = testo;
    document.body.append(t);
    t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }

  /* ---------------- 4. Check-list e procedure ---------------- */

  var VOCI_APERTURA = ['Disattivare l\'allarme e accendere le luci', 'Leggere il passaggio di consegne del giorno prima',
    'Accendere macchina del caffè, forni e vetrine', 'Ricevere e controllare la consegna del mattino', 'Rifornire banco e frigo',
    'Preparare la cassa con il fondo cassa', 'Sistemare tavoli, sedie e dehors', 'Controllare che i servizi igienici siano in ordine',
    'Accendere insegna e musica', 'Aprire la porta all\'orario esposto'];
  var VOCI_CHIUSURA = ['Spegnere e pulire le attrezzature', 'Rifornire banco e frigo per il giorno dopo',
    'Scrivere cosa manca e cosa ordinare', 'Portare fuori i rifiuti divisi per tipo', 'Ritirare tavoli e sedie del dehors',
    'Chiudere la cassa', 'Scrivere il passaggio di consegne', 'Controllare porte, finestre e rubinetti',
    'Spegnere luci e insegna, attivare l\'allarme'];
  var TITOLI_PROCEDURE = ['Preparare un cappuccino', 'Accogliere un cliente al tavolo', 'Ricevere una consegna',
    'Prendere una prenotazione al telefono', 'Apparecchiare un tavolo', 'Servire un aperitivo', 'Chiudere il locale la sera',
    'Gestire un cliente che chiede degli allergeni'];

  function checklist(arr, titolo) {
    var conta = h('p', { class: 'conta', 'aria-live': 'polite' });
    function aggiorna() {
      var voci = arr.filter(function (v) { return v.testo.trim(); });
      var fatte = voci.filter(function (v) { return v.fatto; }).length;
      conta.textContent = voci.length ? fatte + ' di ' + voci.length + ' fatte' : '';
    }
    var tab = tabella({
      righe: arr, nuova: K.nuovaVoce, nome: 'voce', aggiungi: 'Aggiungi voce', didascalia: titolo, dopo: aggiorna,
      colonne: [
        { k: 'fatto', t: 'Fatto', tipo: 'spunta' },
        { k: 'testo', t: 'Cosa fare', ph: titolo === 'Apertura' ? 'es. Accendere la macchina del caffè' : 'es. Spegnere e pulire la macchina del caffè', w: '15rem' },
        { k: 'chi', t: 'Chi', ph: 'Barista', w: '7rem' }
      ]
    });
    var spunti = idee({
      voci: function () { return titolo === 'Apertura' ? VOCI_APERTURA : VOCI_CHIUSURA; },
      presente: function (v) { return arr.some(function (r) { return stessoTesto(r.testo, v); }); },
      scegli: function (v) { tab.aggiungiRiga({ testo: v }); },
      max: 6
    });
    var s = h('section', { class: 'lista-controllo' },
      h('div', { class: 'testa-lista' }, h('h4', { text: titolo }), conta), spunti, tab,
      h('button', { type: 'button', class: 'testuale', onclick: function () {
        arr.forEach(function (v) { v.fatto = false; });
        tab.querySelectorAll('input[type=checkbox]').forEach(function (cb) { cb.checked = false; });
        tab.querySelectorAll('tr.spuntata').forEach(function (tr) { tr.classList.remove('spuntata'); });
        aggiorna(); modificato();
      } }, 'Togli tutte le spunte'));
    aggiorna();
    return s;
  }

  function procedure() {
    var arr = stato.checklist.procedure;
    var cont = h('div', { class: 'procedure' });
    function disegna(focus) {
      cont.replaceChildren();
      arr.forEach(function (pr, i) {
        var scheda = h('article', { class: 'procedura', 'data-riga': i },
          h('div', { class: 'campi' },
            campo(pr, 'titolo', { etichetta: 'Procedura', ph: 'es. Preparare un cappuccino', classe: 'largo titolo-procedura' }),
            campo(pr, 'obiettivo', { etichetta: 'Perché si fa', ph: 'es. Lo stesso cappuccino, chiunque sia al banco', classe: 'largo' }),
            campo(pr, 'chi', { etichetta: 'Chi la esegue', ph: 'es. Barista' }),
            campo(pr, 'quando', { etichetta: 'Quando', ph: 'es. Ogni volta che viene ordinato' })),
          h('div', { class: 'campo largo' }, h('p', { class: 'etichetta', text: 'Passaggi, nell\'ordine' }),
            lista(pr.passi, { ordinata: true, aria: 'Passaggio', ph: 'es. Macinare e pressare il caffè', aggiungi: 'Aggiungi passaggio' })),
          campo(pr, 'risultato', { etichetta: 'Risultato atteso', righe: 2, ph: 'Come deve essere il risultato, e in quanto tempo' }),
          h('button', { type: 'button', class: 'testuale pericolo', onclick: function () {
            if (haContenuto(pr) && !window.confirm('Eliminare questa procedura?')) return;
            arr.splice(i, 1); disegna(); modificato();
          } }, 'Elimina procedura'));
        cont.append(scheda);
      });
      cont.append(h('button', { type: 'button', class: 'aggiungi', onclick: function () {
        arr.push(K.nuovaProcedura()); disegna(arr.length - 1); modificato();
      } }, 'Aggiungi procedura'));
      focusRiga(cont, focus);
      requestAnimationFrame(function () { cresciTutte(cont); });
    }
    disegna();
    cont.aggiungiProcedura = function (titolo) {
      var vuota = arr.findIndex(function (pr) { return !haContenuto(pr); });
      if (vuota < 0) { arr.push(K.nuovaProcedura()); vuota = arr.length - 1; }
      arr[vuota].titolo = titolo;
      disegna();
      modificato();
    };
    return cont;
  }

  function schedaChecklist() {
    var c = stato.checklist;
    var schede = procedure();
    var spunti = idee({
      titolo: 'Procedure utili in quasi tutti i locali',
      voci: function () { return TITOLI_PROCEDURE; },
      presente: function (v) { return c.procedure.some(function (pr) { return stessoTesto(pr.titolo, v); }); },
      scegli: function (v) { schede.aggiungiProcedura(v); },
      max: 8
    });
    return [
      blocco('Liste di controllo', 'Le cose da fare, ogni giorno, all\'apertura e alla chiusura. Spunta le voci mentre le fai.',
        h('div', { class: 'impilate' }, checklist(c.apertura, 'Apertura'), checklist(c.chiusura, 'Chiusura'))),
      blocco('Procedure standard', 'Una procedura dice come si fa una cosa, passo per passo, perché venga uguale chiunque sia di turno.', spunti, schede)
    ];
  }

  /* ---------------- 5. Reclami e recensioni ---------------- */

  function schedaClienti() {
    var r = stato.clienti;
    var passi = [
      ['ascoltare', 'Ascoltare', 'Fermati, guarda il cliente, lascialo finire. Ripeti il problema con parole tue.', 'es. "Quindi il cappuccino è arrivato freddo."'],
      ['scusarsi', 'Scusarsi', 'Chiedi scusa per il disagio, senza dare la colpa a colleghi o cucina.', 'es. "Mi dispiace, ha ragione."'],
      ['risolvere', 'Risolvere', 'Proponi una soluzione concreta e veloce. Se non puoi decidere tu, chiama chi può.', 'es. "Glielo rifaccio subito."'],
      ['verificare', 'Verificare', 'Controlla che il cliente sia soddisfatto e scrivi il reclamo nel registro.', 'es. "Adesso va bene?"']
    ];
    var elenco = h('ol', { class: 'quattro-passi' }, passi.map(function (p) {
      return h('li', null, h('h4', { text: p[1] }), h('p', { class: 'aiuto', text: p[2] }),
        campo(r.passi, p[0], { etichetta: 'Cosa dico o faccio nel mio locale', righe: 3, ph: p[3] }));
    }));

    function consigli(arr) { return h('ul', { class: 'consigli' }, arr.map(function (t) { return h('li', { text: t }); })); }

    var allenamento = h('ol', { class: 'scene' }, K.SCENE.map(function (sc, i) {
      var a = r.allenamento[i];
      return h('li', { class: 'scena' },
        h('div', { class: 'copione' }, h('h4', { text: sc.titolo }), h('p', { text: sc.testo })),
        h('div', { class: 'campi' },
          campo(a, 'fatto', { etichetta: 'Cosa ho detto e fatto', righe: 2, ph: 'Le frasi e i gesti che hai usato' }),
          campo(a, 'meglio', { etichetta: 'Cosa farei meglio', righe: 2, ph: 'Cosa cambieresti la prossima volta' })));
    }));

    var soluzioni = lista(r.soluzioni, { aria: 'Soluzione', ph: 'es. Rifare subito il prodotto', aggiungi: 'Aggiungi soluzione' });
    var spuntiSoluzioni = idee({
      voci: function () {
        return ['Rifare subito il prodotto', 'Offrire un caffè o un dolce', 'Togliere il prodotto dal conto', 'Servire per primo chi ha aspettato',
          'Proporre un\'alternativa dal menu', 'Chiamare il titolare o il responsabile', 'Dare la precedenza alla prossima ordinazione'];
      },
      presente: function (v) { return r.soluzioni.some(function (x) { return stessoTesto(x, v); }); },
      scegli: function (v) { soluzioni.aggiungiVoce(v); },
      max: 7
    });

    return [
      blocco('I quattro passi per un reclamo', 'Scrivi le frasi e i gesti che userai nel tuo locale.', elenco),
      blocco('Allenamento: le scene del role playing', 'Dopo ogni scena scrivi cosa hai detto e fatto, e cosa cambieresti la prossima volta.', allenamento),
      blocco('Cosa posso offrire per rimediare', 'Le soluzioni che chi lavora può proporre subito, senza chiedere al titolare.', spuntiSoluzioni, soluzioni),
      blocco('Registro dei reclami', 'Annotare i reclami aiuta a capire cosa si ripete e cosa va cambiato.',
        tabella({
          righe: r.registro, nuova: K.nuovoReclamo, nome: 'riga', aggiungi: 'Aggiungi reclamo', didascalia: 'Registro dei reclami',
          colonne: [
            { k: 'data', t: 'Data', ph: '3/12', w: '5rem' },
            { k: 'problema', t: 'Cosa è successo', ph: 'Cappuccino tiepido', w: '13rem' },
            { k: 'soluzione', t: 'Come è stato risolto', ph: 'Rifatto subito', w: '13rem' },
            { k: 'esito', t: 'Com\'è finita', ph: 'Cliente soddisfatto', w: '11rem' }
          ]
        })),
      blocco('Risposte alle recensioni', 'Prepara una risposta tipo da adattare ogni volta.',
        h('div', { class: 'due' },
          h('div', null, h('h4', { text: 'Recensione positiva' }),
            consigli(['Ringrazia, usando il nome', 'Riprendi un dettaglio della recensione', 'Invita a tornare']),
            campo(r, 'positiva', { etichetta: 'La tua risposta', righe: 5, ph: 'Grazie Laura per le belle parole!...' })),
          h('div', null, h('h4', { text: 'Recensione negativa' }),
            consigli(['Ringrazia e chiedi scusa', 'Spiega in breve, senza discutere', 'Di\' cosa hai cambiato', 'Firma con il tuo nome']),
            campo(r, 'negativa', { etichetta: 'La tua risposta', righe: 5, ph: 'Gentile Paolo, grazie per averci scritto...' }))))
    ];
  }

  /* ---------------- Schede e pagina ---------------- */

  var CONSIGLI = {
    locale: {
      si: ['Dal banco si deve vedere l\'ingresso: chi entra va salutato subito.',
        'Macchina del caffè, lavabicchieri e vetrina vanno vicini: nelle ore di punta ogni passo in meno conta.',
        'La merce non dovrebbe attraversare la sala mentre ci sono clienti. Se non c\'è un ingresso sul retro, fissa orari di consegna precisi.',
        'Tra i tavoli servono passaggi comodi: chi serve deve passare con un vassoio senza urtare nessuno.',
        'Progetta il locale pensando all\'ora più piena, non a quando è vuoto.',
        'Il prodotto forte e l\'atmosfera sono il motivo per cui un cliente torna: scegline pochi e falli sempre bene.'],
      no: ['Magazzino lontano dal banco', 'Servizi igienici raggiungibili solo passando dietro al banco', 'Più posti a sedere di quanti se ne riescono a servire']
    },
    turni: {
      si: ['Parti dalle ore di punta: coprile per prime, poi completa il resto.',
        'Ad apertura e chiusura serve almeno una persona che conosce tutte le procedure.',
        'Un collega nuovo non va lasciato solo nei primi giorni: affiancalo a chi ha esperienza.',
        'Pubblica i turni con almeno una settimana di anticipo, in un posto che vedono tutti.',
        'Decidi prima chi chiamare se qualcuno si ammala.',
        'Orari, pause e riposi devono rispettare il contratto di lavoro.'],
      no: ['Turni cambiati all\'ultimo momento', 'Sempre le stesse persone nei turni più pesanti', 'Nessuno che sa aprire o chiudere il locale']
    },
    scorte: {
      si: ['Controlla la merce davanti al fornitore, prima di firmare il documento di trasporto.',
        'Prima entra, prima esce: la merce nuova va dietro a quella vecchia.',
        'Per i prodotti senza cui non puoi lavorare (caffè, latte, pane) tieni una scorta di sicurezza più alta.',
        'Segna subito quello che sta per finire: l\'ordine poi si fa in pochi minuti.',
        'Per i prodotti principali è utile avere un secondo fornitore, se il primo non consegna.',
        'Fai l\'inventario sempre nello stesso giorno della settimana.'],
      no: ['Ordinare "a occhio"', 'Riempire il magazzino più del necessario: la merce scade e occupa spazio', 'Firmare la consegna senza contare i colli']
    },
    checklist: {
      si: ['Una voce, un\'azione. Comincia con un verbo: accendere, controllare, rifornire.',
        'Metti le voci nell\'ordine in cui si fanno.',
        'Meglio 10 voci chiare che 30 confuse.',
        'Appendi la lista dove serve: vicino al banco o alla porta del magazzino.',
        'Una procedura funziona se un collega nuovo riesce a seguirla da solo.',
        'Quando cambia il modo di lavorare, aggiorna anche le procedure.'],
      no: ['Voci vaghe come "sistemare tutto"', 'Procedure che esistono solo nella testa del titolare', 'Liste mai aggiornate']
    },
    clienti: {
      si: ['Non discutere mai davanti agli altri clienti.',
        'Non promettere quello che non puoi mantenere.',
        'Un reclamo risolto bene spesso fa tornare il cliente.',
        'Se un cliente chiede degli allergeni e non sei sicuro, non tirare a indovinare: chiedi a chi lo sa.',
        'Rispondi alle recensioni entro pochi giorni, anche a quelle positive.',
        'Non scrivere una risposta quando sei arrabbiato: aspetta e rileggi.'],
      no: ['Dare la colpa alla cucina o ai colleghi', 'Rispondere a una recensione negativa con ironia', 'Ignorare i reclami che si ripetono']
    }
  };

  var SCHEDE = [
    { id: 'locale', nome: 'Locale e piantina', intro: 'La carta d\'identità del tuo locale: chi è, dove si trova, quanto è grande e com\'è fatto.',
      fn: function () { return [cartaIdentita(), doveChi(), grandezza(), piantina(), percorsi(), attrezzature()]; } },
    { id: 'turni', nome: 'Turni', intro: 'Chi lavora e quando. Le ore si contano da sole e la mappa mostra dove mancano persone.', fn: turni },
    { id: 'scorte', nome: 'Scorte e ordini', intro: 'Fornitori, consegne e prodotti: il kit calcola quanto ordinare e prepara il messaggio per il fornitore.', fn: scorte },
    { id: 'checklist', nome: 'Check-list e procedure', intro: 'Cosa fare all\'apertura e alla chiusura, e le procedure che tutti seguono allo stesso modo.', fn: schedaChecklist },
    { id: 'clienti', nome: 'Reclami e recensioni', intro: 'Cosa dire e fare quando un cliente si lamenta, le scene del role playing e le risposte alle recensioni.', fn: schedaClienti }
  ];
  var linguette = [], pannelli = [];

  function mostraScheda(id, focus) {
    var trovata = SCHEDE.some(function (s) { return s.id === id; }) ? id : SCHEDE[0].id;
    SCHEDE.forEach(function (s, i) {
      var attiva = s.id === trovata;
      linguette[i].setAttribute('aria-selected', attiva ? 'true' : 'false');
      linguette[i].tabIndex = attiva ? 0 : -1;
      pannelli[i].hidden = !attiva;
      if (attiva && focus) linguette[i].focus();
      if (attiva) requestAnimationFrame(function () { cresciTutte(pannelli[i]); });
    });
    if (location.hash.slice(1) !== trovata) history.replaceState(null, '', '#' + trovata);
  }

  function menuAltro() {
    var file = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var lettore = new FileReader();
      lettore.onload = function () {
        try {
          var d = JSON.parse(lettore.result);
          if (!d || typeof d !== 'object' || !(d.locale || d.turni || d.scorte)) throw new Error('formato');
          if (!window.confirm('Sostituire il contenuto del kit ' + N + ' con il file "' + f.name + '"?')) return;
          sostituisci(d);
        } catch (e) {
          window.alert('Questo file non è un kit. Scegli un file esportato da questa pagina (finisce con .json).');
        }
        file.value = '';
      };
      lettore.readAsText(f);
    });
    var menu = h('details', { class: 'menu' });
    function voce(testo, fn, cls) {
      return h('button', { type: 'button', class: cls || null, onclick: function () { menu.open = false; fn(); } }, testo);
    }
    menu.append(h('summary', null, 'Altro'), h('div', { class: 'voci-menu' },
      voce('Stampa o salva in PDF', function () { cresciTutte(); window.print(); }),
      voce('Esporta file', esporta),
      voce('Importa file', function () { file.click(); }),
      voce('Carica l\'esempio', function () {
        if (window.confirm('Sostituire tutto il contenuto del kit ' + N + ' con l\'esempio "Bar Centrale"?')) sostituisci(window.KIT_ESEMPIO);
      }),
      voce('Svuota il kit', function () {
        if (window.confirm('Cancellare tutto il contenuto del kit ' + N + '? Non si può annullare.')) sostituisci(K.nuovoKit());
      }, 'pericolo')), file);
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    return menu;
  }

  function esporta() {
    var nome = (stato.locale.nome || stato.locale.corsista || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var blob = new Blob([JSON.stringify(stato, null, 2)], { type: 'application/json' });
    var a = h('a', { href: URL.createObjectURL(blob), download: 'kit-' + N + (nome ? '-' + nome : '') + '.json' });
    document.body.append(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function sostituisci(dati) {
    var scheda = location.hash.slice(1);
    stato = K.normalizza(JSON.parse(JSON.stringify(dati)));
    disegnaPagina(scheda);
    salvaOra();
  }

  function disegnaPagina(schedaIniziale) {
    var conf = K.conf;
    ganci = [];
    elStato = h('p', { class: 'stato', role: 'status', 'aria-live': 'polite' });
    elTitolo = h('h1');
    elChi = h('p', { class: 'chi' });
    elCarta = h('ul', { class: 'carta', 'aria-label': 'Il locale in breve' });
    elIcona = h('span', { class: 'icona-testata' });

    var testata = h('header', { class: 'testata' },
      h('a', { class: 'indietro', href: 'index.html' }, 'Tutti i kit'),
      h('div', { class: 'identita' },
        h('p', { class: 'numero', 'aria-label': 'Kit ' + N }, h('span', { class: 'parola', text: 'Kit' }), h('span', { class: 'cifra', text: String(N) })),
        h('div', { class: 'nomi' }, h('div', { class: 'riga-titolo' }, elIcona, elTitolo), elChi, elCarta)),
      h('div', { class: 'comandi' }, elStato,
        h('button', { type: 'button', class: 'primario', onclick: function () { salvaOra(); } }, 'Salva'),
        menuAltro()));

    linguette = []; pannelli = [];
    var barra = h('div', { class: 'linguette', role: 'tablist', 'aria-label': 'Strumenti del kit' });
    var fogli = h('main', { class: 'foglio', id: 'contenuto' });
    SCHEDE.forEach(function (s, i) {
      var tab = h('button', { type: 'button', role: 'tab', id: 'tab-' + s.id, 'aria-controls': 'pan-' + s.id, class: 'linguetta' },
        h('span', { class: 'num', text: String(i + 1) }), h('span', { text: s.nome }));
      tab.addEventListener('click', function () { mostraScheda(s.id); });
      tab.addEventListener('keydown', function (e) {
        var j = i;
        if (e.key === 'ArrowRight') j = (i + 1) % SCHEDE.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + SCHEDE.length) % SCHEDE.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = SCHEDE.length - 1;
        else return;
        e.preventDefault();
        mostraScheda(SCHEDE[j].id, true);
      });
      var pan = h('section', { role: 'tabpanel', id: 'pan-' + s.id, 'aria-labelledby': 'tab-' + s.id, class: 'pannello', tabindex: '-1' },
        h('div', { class: 'testa-pannello' }, h('h2', null, h('span', { class: 'num', text: String(i + 1) }), s.nome), h('p', { text: s.intro })),
        consigli(CONSIGLI[s.id]),
        s.fn());
      linguette.push(tab); pannelli.push(pan);
      barra.append(tab); fogli.append(pan);
    });

    var piede = h('footer', { class: 'piede' },
      h('p', { text: [conf.corso, conf.unita].filter(Boolean).join(', ') }),
      h('p', { text: Store.online
        ? 'Questo kit si salva online: chi apre lo stesso link vede l\'ultima versione salvata.'
        : 'Questo kit si salva su questo dispositivo. Per continuare altrove usa Altro, poi Esporta file e Importa file.' }));

    app.replaceChildren(testata, h('div', { class: 'cornice' }, barra, fogli), piede);
    aggiornaTitolo();
    mostraScheda(schedaIniziale || location.hash.slice(1));
  }

  window.addEventListener('beforeprint', function () {
    pannelli.forEach(function (p) { p.hidden = false; });
    cresciTutte();
  });
  window.addEventListener('afterprint', function () { mostraScheda(location.hash.slice(1)); });
  window.addEventListener('hashchange', function () { if (linguette.length) mostraScheda(location.hash.slice(1)); });

  /* ---------------- Avvio ---------------- */

  app.replaceChildren(h('p', { class: 'caricamento', text: 'Apro il kit ' + N + '...' }));
  Store.carica(N).then(function (r) {
    stato = K.normalizza(r.dati || K.nuovoKit());
    disegnaPagina();
    var quando = K.dataOra(stato.aggiornato);
    if (r.avviso) mostraStato('errore', r.avviso);
    else if (r.fonte === 'file') mostraStato('ok', 'Versione pubblicata nel sito. Le modifiche si salvano da sole.');
    else if (r.fonte === 'nuovo') mostraStato('ok', 'Kit nuovo: il lavoro si salva da solo.');
    else mostraStato('ok', 'Ultimo salvataggio: ' + (quando || 'sconosciuto') + (r.fonte === 'online' ? ' (online)' : ''));
  });
})();
