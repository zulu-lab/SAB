# Il kit del mio locale

Sito per la UF5 *Organizzazione e gestione operativa* del corso *Somministrazione di alimenti e bevande*.

La pagina iniziale mostra 7 kit, uno per corsista più uno di riserva o da usare come esempio. Su ogni comanda compaiono il nome del corsista, il locale con il suo simbolo, il tipo e i posti, e quanti strumenti sono già iniziati.

Ogni kit contiene i cinque strumenti del corso:

1. **Locale e piantina**
   - Carta d'identità: nome, frase che descrive il locale, tipo, stile, formule di servizio, prodotto forte, atmosfera.
   - Posizione e clientela: zona, fascia di prezzo, comodità per i clienti, tipi di clienti, momenti della giornata, orari, stagionalità, locali simili in zona.
   - Grandezza: superficie, posti a sedere dentro e fuori, persone al banco. Lo "scontrino" calcola posti totali, dimensione (piccolo, medio, grande) e m² di sala per posto, e avvisa se la piantina non corrisponde alla superficie.
   - Piantina a quadretti con i metri quadri di ogni zona, percorsi, attrezzature con idee pronte per ogni tipo di locale.
2. **Turni**: persone necessarie per fascia oraria (con idee prese dai momenti della giornata), turni della settimana con conto delle ore e confronto con il contratto, mappa della settimana che mostra in rosso le mezz'ore con meno persone del necessario.
3. **Scorte e ordini**: fornitori, settimana delle consegne disegnata in automatico, prodotti con il calcolo della quantità da ordinare e il messaggio pronto per il fornitore.
4. **Check-list e procedure**: liste di apertura e chiusura da spuntare con voci suggerite, procedure standard passo per passo con titoli suggeriti.
5. **Reclami e recensioni**: i quattro passi per gestire un reclamo, le cinque scene del role playing da commentare, soluzioni suggerite, registro dei reclami, risposte tipo alle recensioni.

In ogni strumento ci sono i **Consigli dal banco**: indicazioni pratiche ed errori da evitare.

Ogni kit si salva da solo mentre si scrive. Dal menu **Altro** si può stampare o salvare in PDF, esportare e importare il file del kit, caricare l'esempio "Bar Centrale" o svuotare il kit.

Il sito è fatto solo di file HTML, CSS e JavaScript: non serve installare niente.

## File

| File | A cosa serve |
| --- | --- |
| `index.html` | Pagina iniziale con i 7 kit |
| `kit-1.html` … `kit-7.html` | Le pagine dei kit |
| `config.js` | Impostazioni: numero di kit, nome del corso, edizione, salvataggio online |
| `assets/` | Grafica e funzionamento del sito |
| `data/` | Versioni pubblicate dei kit (facoltative, vedi sotto) |

## Pubblicare il sito su GitHub Pages

1. Accedi a [github.com](https://github.com) (o crea un account gratuito).
2. In alto a destra scegli **+**, poi **New repository**. Dai un nome, per esempio `kit-sab-uf5`, lascia **Public** e crea il repository.
3. Nella pagina del repository scegli **uploading an existing file**. Trascina tutti i file e le cartelle che trovi dentro lo zip (non lo zip intero), poi premi **Commit changes**.
4. Vai in **Settings**, poi **Pages**. In *Build and deployment* scegli **Deploy from a branch**, ramo **main**, cartella **/ (root)**, e salva.
5. Dopo un paio di minuti il sito è online all'indirizzo `https://TUO-NOME-UTENTE.github.io/kit-sab-uf5/`.

I link da dare ai corsisti sono quelli della pagina iniziale, oppure direttamente `.../kit-1.html`, `.../kit-2.html` e così via.

Il file nascosto `.nojekyll` serve solo a evitare elaborazioni inutili da parte di GitHub: se il tuo computer non lo carica, il sito funziona lo stesso.

## Come si salvano i kit

### Sul dispositivo (impostazione iniziale)

Senza configurare niente, ogni kit si salva nel browser di chi lo compila. In alto compare "Salvato su questo dispositivo".

- Chi riapre lo stesso kit dallo stesso dispositivo e dallo stesso browser ritrova il lavoro.
- Su un altro dispositivo il kit appare vuoto. Per spostarlo: nel kit **Altro**, poi **Esporta file**; sull'altro dispositivo **Altro**, poi **Importa file**.
- Se si cancellano i dati di navigazione del browser, si cancella anche il kit. Conviene esportare il file a fine lezione.

### Online, condiviso da tutti (facoltativo e gratuito)

Collegando un database Firebase, il kit si salva online: chiunque apra lo stesso link, da qualsiasi dispositivo, vede l'ultima versione salvata. Il docente vede i kit dei corsisti dal proprio telefono, e un corsista può lavorare in aula e continuare da casa.

1. Vai su [console.firebase.google.com](https://console.firebase.google.com) con un account Google e crea un nuovo progetto (per esempio `kit-sab`). Google Analytics non serve.
2. Nel menu del progetto apri **Firestore Database** e crea il database. Scegli una posizione in Europa e la modalità di produzione; per il resto lascia le opzioni predefinite.
3. Apri la scheda **Regole** del database, sostituisci tutto il testo con le regole qui sotto e premi **Pubblica**.
4. Apri le **Impostazioni progetto** (l'ingranaggio), scheda *Generali*. In *Le tue app* aggiungi un'app web (icona `</>`), con un nome qualsiasi e senza Hosting. Firebase mostra un blocco di codice: copia i valori di `apiKey` e `projectId`.
5. Incollali in `config.js`, tra le virgolette di `apiKey` e `projectId`, e carica il file modificato su GitHub (nel repository apri `config.js`, icona della matita, incolla, **Commit changes**).

Regole da incollare:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /kits/{kitId} {
      allow read: if true;
      allow create, update: if kitId.size() < 80
        && request.resource.data.keys().hasOnly(['json', 'aggiornato'])
        && request.resource.data.json is string
        && request.resource.data.json.size() < 500000;
    }
  }
}
```

Da sapere:

- Chiunque abbia il link può leggere e modificare i kit. Nei kit vanno solo nomi e dati di esercitazione, niente dati personali delicati.
- La `apiKey` di Firebase per il web non è una password: è normale che stia nel codice pubblico. A proteggere il database sono le regole.
- Se due persone modificano lo stesso kit nello stesso momento, resta l'ultimo salvataggio. Per vedere le modifiche fatte da altri, ricarica la pagina.
- Una copia resta sempre anche sul dispositivo: se manca la connessione, il kit lo segnala in rosso e non si perde niente.
- Il piano gratuito di Firebase basta ampiamente per un'aula.

## Un nuovo corso

In `config.js` cambia il valore di `edizione` (per esempio da `sab-2026-12` a `sab-2027-03`). Tutti i kit ripartono vuoti; quelli del corso precedente restano salvati sotto il vecchio nome e tornano visibili rimettendo il valore di prima.

## Aggiungere un kit

1. Copia `kit-7.html` e chiama la copia `kit-8.html`.
2. Nella copia cambia il numero 7 in 8 nei tre punti in cui compare: `<title>Kit 7`, `data-kit="7"` e `Apro il kit 7`.
3. In `config.js` imposta `numeroKit: 8`.
4. Facoltativo: copia `data/kit-7.json` in `data/kit-8.json`.

## Mostrare un kit già compilato a tutti

Ogni kit ha **Altro**, poi **Carica l'esempio**, che riempie il kit con l'esempio "Bar Centrale".

Per pubblicare un tuo esempio anche senza il salvataggio online: compila un kit, esporta il file, rinominalo per esempio `kit-7.json` e mettilo al posto di `data/kit-7.json` nel repository. Chi apre il kit 7 senza averlo mai salvato vedrà quella versione.

## In aula

| Lezione | Strumento |
| --- | --- |
| 1, Il locale e i suoi spazi | 1, Locale e piantina |
| 2, Personale e turni | 2, Turni |
| 3, Acquisti, fornitori e magazzino | 3, Scorte e ordini |
| 4, Il servizio e le procedure standard | 4, Check-list e procedure |
| 5, Il cliente, role playing | 5, Reclami e recensioni |
| 6, Presentazione e verifica | Il kit completo: **Altro**, poi **Stampa o salva in PDF** |

La stampa mette i cinque strumenti uno dopo l'altro, uno per pagina, senza pulsanti né campi vuoti.
