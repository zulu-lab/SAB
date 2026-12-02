/* Pagina iniziale: le comande dei kit appese al binario. */
(function () {
  'use strict';

  var K = window.Kit, h = K.h, conf = K.conf, Store = window.KitStore;
  var quanti = Math.max(1, Math.min(50, parseInt(conf.numeroKit, 10) || 7));
  var STRUMENTI = ['Locale e piantina', 'Turni', 'Scorte e ordini', 'Check-list e procedure', 'Reclami e recensioni'];

  document.getElementById('corso').textContent = [conf.corso, conf.unita].filter(Boolean).join(', ');
  document.getElementById('piede-testo').textContent =
    [conf.unita, conf.corso].filter(Boolean).join(', ') + (conf.docente ? '. A cura di ' + conf.docente + '.' : '');
  document.getElementById('nota-salvataggio').textContent = Store.online
    ? 'Ogni kit si salva online da solo: chi apre lo stesso kit, da qualsiasi dispositivo, vede l\'ultima versione salvata.'
    : 'Ogni kit si salva da solo sul dispositivo di chi lo compila. Per continuare su un altro dispositivo, nel kit usa Altro, poi Esporta file e Importa file.';

  var elenco = document.getElementById('comande');

  function contenuto(a, n, dati) {
    var l = dati ? dati.locale : null;
    var corsista = l && l.corsista.trim();
    var locale = l && l.nome.trim();
    var prog = K.progresso(dati);
    var fatti = prog.filter(Boolean).length;
    var quando = dati ? K.dataOra(dati.aggiornato) : '';
    var ic = l ? K.icona(l.formula) : '';
    var posti = l ? K.postiASedere(l) : 0;
    var dettagli = l ? [l.formula, posti ? posti + ' posti' : ''].filter(Boolean).join(', ') : '';
    a.replaceChildren(
      h('span', { class: 'molletta', 'aria-hidden': 'true' }),
      h('span', { class: 'intestazione' }, h('span', { class: 'parola', text: 'Kit' }), h('span', { class: 'cifra', text: String(n) }),
        ic ? K.svgIcona(ic) : null),
      h('span', { class: 'corsista' + (corsista ? '' : ' vuoto'), text: corsista || 'Da assegnare' }),
      h('span', { class: 'locale', text: locale || '' }),
      dettagli ? h('span', { class: 'dettagli', text: dettagli }) : null,
      h('span', { class: 'avanzamento', title: fatti + ' strumenti su 5 iniziati' },
        prog.map(function (ok, i) { return h('span', { class: 'tacca' + (ok ? ' piena' : ''), title: STRUMENTI[i] }); })),
      h('span', { class: 'quando', text: quando ? 'Aggiornato il ' + quando : 'Non ancora salvato' }));
    a.setAttribute('aria-label', 'Kit ' + n + (corsista ? ', ' + corsista : '') + (locale ? ', ' + locale : '') +
      '. ' + fatti + ' strumenti su 5 iniziati.');
  }

  for (var n = 1; n <= quanti; n++) {
    (function (n) {
      var a = h('a', { class: 'comanda', href: 'kit-' + n + '.html', style: '--i:' + (n - 1) });
      contenuto(a, n, null);
      elenco.append(h('li', { class: 'slot' }, a));
      Store.carica(n).then(function (r) {
        if (r.dati) contenuto(a, n, K.normalizza(r.dati));
      });
    })(n);
  }
})();
