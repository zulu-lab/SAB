/* Salvataggio dei kit.
   - Sempre: una copia nel browser (localStorage) di chi compila.
   - Se in config.js ci sono i dati Firebase: anche online, su Firestore, visibile a tutti.
   - Se esiste data/kit-N.json nel repository, viene mostrato come punto di partenza
     quando il kit non è ancora stato salvato. */
(function () {
  'use strict';

  var conf = window.Kit.conf;
  var fb = conf.firebase || {};
  var edizione = String(conf.edizione || 'corso').replace(/[^a-zA-Z0-9_-]/g, '-');
  var online = !!(fb.apiKey && fb.projectId);
  var base = online
    ? 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(fb.projectId) +
      '/databases/(default)/documents/kits/'
    : '';

  function chiaveLocale(n) { return 'kit:' + edizione + ':' + n; }
  function idOnline(n) { return edizione + '-kit-' + n; }
  function urlOnline(n) { return base + encodeURIComponent(idOnline(n)) + '?key=' + encodeURIComponent(fb.apiKey); }

  function leggiLocale(n) {
    try { var s = localStorage.getItem(chiaveLocale(n)); return s ? JSON.parse(s) : null; }
    catch (e) { return null; }
  }
  function scriviLocale(n, dati) {
    try { localStorage.setItem(chiaveLocale(n), JSON.stringify(dati)); return true; }
    catch (e) { return false; }
  }

  function leggiFile(n) {
    if (location.protocol === 'file:') return Promise.resolve(null);
    return fetch('data/kit-' + n + '.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function leggiOnline(n) {
    return fetch(urlOnline(n), { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().then(function (doc) {
        var s = doc && doc.fields && doc.fields.json && doc.fields.json.stringValue;
        return s ? JSON.parse(s) : null;
      });
    });
  }

  function scriviOnline(n, dati) {
    var corpo = {
      fields: {
        json: { stringValue: JSON.stringify(dati) },
        aggiornato: { timestampValue: new Date().toISOString() }
      }
    };
    var testo = JSON.stringify(corpo);
    return fetch(urlOnline(n), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: testo,
      keepalive: testo.length < 60000 // permette di finire il salvataggio anche se si chiude la pagina
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }

  // Restituisce { dati, fonte, avviso }. fonte: online | dispositivo | file | nuovo
  function carica(n) {
    if (online) {
      return leggiOnline(n).then(function (d) {
        if (d) { scriviLocale(n, d); return { dati: d, fonte: 'online' }; }
        var loc = leggiLocale(n);
        if (loc) return { dati: loc, fonte: 'dispositivo' };
        return leggiFile(n).then(function (f) { return f ? { dati: f, fonte: 'file' } : { dati: null, fonte: 'nuovo' }; });
      }).catch(function () {
        var loc = leggiLocale(n);
        return {
          dati: loc,
          fonte: loc ? 'dispositivo' : 'nuovo',
          avviso: 'Non riesco a leggere il salvataggio online.' + (loc ? ' Mostro la copia salvata su questo dispositivo.' : '')
        };
      });
    }
    var loc = leggiLocale(n);
    if (loc) return Promise.resolve({ dati: loc, fonte: 'dispositivo' });
    return leggiFile(n).then(function (f) { return f ? { dati: f, fonte: 'file' } : { dati: null, fonte: 'nuovo' }; });
  }

  // La copia locale viene scritta subito (anche se si chiude la pagina),
  // quella online subito dopo. Restituisce 'online' o 'dispositivo'.
  function salva(n, dati) {
    var okLocale = scriviLocale(n, dati);
    if (online) return scriviOnline(n, dati).then(function () { return 'online'; });
    return okLocale ? Promise.resolve('dispositivo') : Promise.reject(new Error('locale'));
  }

  window.KitStore = { online: online, carica: carica, salva: salva };
})();
