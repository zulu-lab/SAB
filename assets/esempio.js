/* Kit di esempio: "Bar Centrale". Si carica da qualsiasi kit con Altro > Carica l'esempio. */
(function () {
  'use strict';

  var COLS = 16, ROWS = 10;
  var celle = [];
  for (var i = 0; i < COLS * ROWS; i++) celle.push('');
  function zona(id, r1, r2, c1, c2) {
    for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) celle[r * COLS + c] = id;
  }
  zona('muro', 0, 0, 0, 9);
  zona('banco', 1, 2, 2, 9);
  zona('sala', 3, 9, 0, 5);
  zona('sala', 3, 7, 6, 9);
  zona('ingresso', 8, 9, 6, 8);
  zona('sala', 8, 9, 9, 9);
  zona('cucina', 0, 2, 10, 13);
  zona('magazzino', 0, 2, 14, 15);
  zona('corridoio', 3, 7, 10, 12);
  zona('spogliatoio', 3, 4, 13, 15);
  zona('servizi', 5, 7, 13, 15);
  zona('dehors', 8, 9, 10, 15);
  zona('sala', 1, 2, 0, 1);

  window.KIT_ESEMPIO = {
    v: 1,
    locale: {
      corsista: 'Esempio',
      nome: 'Bar Centrale',
      slogan: 'Il caffè buono sotto casa',
      formula: 'Bar',
      stile: 'Informale',
      servizio: ['Al banco', 'Al tavolo', 'Asporto'],
      prodotto: 'Il cappuccino con il latte della latteria del quartiere e le brioche sfornate ogni mattina. Il sabato sera, l\'aperitivo con stuzzichini fatti in casa.',
      atmosfera: 'Luci calde, banco in legno, giornali del giorno. La mattina musica bassa, all\'aperitivo più vivace.',
      zona: 'Quartiere residenziale',
      prezzo: '€',
      comodita: ['Wi-Fi gratuito', 'Fermata dell\'autobus vicina', 'Tavoli all\'aperto', 'Pagamento con carta'],
      clienti: ['Lavoratori', 'Studenti', 'Famiglie con bambini', 'Anziani'],
      momenti: ['Colazione', 'Pranzo', 'Merenda', 'Aperitivo'],
      clientela: 'La mattina lavoratori e studenti per la colazione veloce, a pranzo panini e insalate, il pomeriggio famiglie e pensionati, dalle 18 aperitivo.',
      concorrenza: 'Nella stessa via ci sono un bar più economico e una caffetteria più elegante. Noi puntiamo sulla velocità la mattina e sul dehors all\'aperitivo.',
      orari: 'Da lunedì a sabato 6:30–20:00 (sabato fino alle 22:00), domenica 7:00–13:00',
      chiusura: 'Domenica pomeriggio',
      stagionalita: 'Più lavoro da maggio a settembre, quando si apre il dehors.',
      superficie: '150',
      postiDentro: '28',
      postiFuori: '16',
      postiBanco: '10'
    },
    piantina: {
      cols: COLS, rows: ROWS, mq: 1,
      celle: celle,
      percorsi: {
        clienti: 'Entrano dall\'ingresso, ordinano al banco o si siedono in sala. Raggiungono i servizi dal corridoio senza passare dietro al banco.',
        personale: 'Dallo spogliatoio al banco e al laboratorio passando dal corridoio. Il laboratorio è dietro al banco: si passa senza attraversare la sala.',
        merce: 'Non c\'è un ingresso sul retro: le consegne arrivano dall\'ingresso principale, quindi vanno fatte prima delle 9 o nelle ore calme, e la merce va portata subito in magazzino.'
      },
      attrezzature: [
        { nome: 'Macchina del caffè a 2 gruppi', zona: 'banco' },
        { nome: 'Macinadosatore', zona: 'banco' },
        { nome: 'Lavastoviglie e lavabicchieri', zona: 'banco' },
        { nome: 'Vetrina frigo per brioche e panini', zona: 'banco' },
        { nome: 'Fabbricatore di ghiaccio', zona: 'banco' },
        { nome: 'Forno e piastra per panini', zona: 'cucina' },
        { nome: 'Frigorifero e congelatore', zona: 'magazzino' },
        { nome: 'Scaffali per bevande e secco', zona: 'magazzino' }
      ]
    },
    turni: {
      persone: [
        { nome: 'Giulia', ruolo: 'Titolare', contratto: '', giorni: ['6:30-14:30', '6:30-14:30', '6:30-14:30', '6:30-14:30', '6:30-14:30', '16-22', 'R'] },
        { nome: 'Marco', ruolo: 'Barista', contratto: '40', giorni: ['14-20', '14-20', 'R', '14-20', '14-20', '6:30-14:30', '7-13'] },
        { nome: 'Sara', ruolo: 'Cameriera', contratto: '24', giorni: ['6:30-10:30', '6:30-10:30', '6:30-10:30', '6:30-10:30', '6:30-10:30', '18-22', 'R'] },
        { nome: 'Luca', ruolo: 'Barista', contratto: '24', giorni: ['11:30-14:30', '11:30-14:30', '12-20', '11:30-14:30', '11:30-14:30', '18-22', 'R'] },
        { nome: 'Elena', ruolo: 'Stagionale', contratto: '14', giorni: ['R', 'R', 'R', 'R', 'R', '6:30-10/12-16:30', '7-13'] }
      ],
      fabbisogno: [
        { fascia: '6:30–9:30 colazioni', feriali: '2', weekend: '2' },
        { fascia: '9:30–12:00', feriali: '1', weekend: '1' },
        { fascia: '12:00–14:30 pranzo veloce', feriali: '2', weekend: '2' },
        { fascia: '14:30–18:00', feriali: '1', weekend: '1' },
        { fascia: '18:00–20:00 aperitivo (sabato fino alle 22)', feriali: '1', weekend: '3' }
      ],
      consegne: 'A fine turno si scrive sul quaderno vicino alla cassa e si dice a voce a chi arriva: prodotti finiti o quasi finiti, ordini fatti, prenotazioni, guasti, clienti che aspettano qualcosa.'
    },
    scorte: {
      fornitori: [
        { nome: 'Latteria del Parco', prodotti: 'Latte, panna, yogurt', consegna: 'Lun, mer, ven', ordine: 'Il giorno prima entro le 12', contatto: 'Telefono o WhatsApp', note: 'Puntuale, consegna alle 7' },
        { nome: 'Panificio Sole', prodotti: 'Brioche, pane per panini', consegna: 'Tutti i giorni alle 6', ordine: 'Il giorno prima entro le 18', contatto: 'WhatsApp', note: 'Brioche buone, a volte ritarda il sabato' },
        { nome: 'Torrefazione Aurora', prodotti: 'Caffè in grani, zucchero, cacao', consegna: 'Giovedì, ogni due settimane', ordine: 'Entro il martedì', contatto: 'Agente di zona', note: 'Fornisce anche la macchina del caffè' },
        { nome: 'Bevande Rossi', prodotti: 'Acqua, bibite, birra', consegna: 'Martedì', ordine: 'Entro il lunedì', contatto: 'Sito o telefono', note: 'Minimo d\'ordine 20 casse' }
      ],
      prodotti: [
        { nome: 'Latte intero', fornitore: 'Latteria del Parco', unita: 'litri', consumo: '12', giorni: '2', sicurezza: '6', giacenza: '10' },
        { nome: 'Brioche', fornitore: 'Panificio Sole', unita: 'pezzi', consumo: '60', giorni: '1', sicurezza: '10', giacenza: '0' },
        { nome: 'Caffè in grani', fornitore: 'Torrefazione Aurora', unita: 'kg', consumo: '1,2', giorni: '14', sicurezza: '2', giacenza: '8' },
        { nome: 'Acqua naturale 50 cl', fornitore: 'Bevande Rossi', unita: 'bottiglie', consumo: '24', giorni: '7', sicurezza: '24', giacenza: '96' },
        { nome: 'Bibite in lattina', fornitore: 'Bevande Rossi', unita: 'lattine', consumo: '15', giorni: '7', sicurezza: '12', giacenza: '130' }
      ]
    },
    checklist: {
      apertura: [
        { testo: 'Disattivare l\'allarme, accendere le luci', chi: 'Titolare', fatto: false },
        { testo: 'Accendere la macchina del caffè e controllare la pressione', chi: 'Barista', fatto: false },
        { testo: 'Ricevere pane e brioche e controllare la consegna', chi: 'Barista', fatto: false },
        { testo: 'Riempire la vetrina e il frigo delle bibite', chi: 'Barista', fatto: false },
        { testo: 'Preparare la cassa con il fondo cassa', chi: 'Titolare', fatto: false },
        { testo: 'Sistemare tavoli e sedie, accendere la musica', chi: 'Cameriera', fatto: false },
        { testo: 'Aprire la porta alle 6:30', chi: 'Titolare', fatto: false }
      ],
      chiusura: [
        { testo: 'Pulire e spegnere la macchina del caffè', chi: 'Barista', fatto: false },
        { testo: 'Rifornire banco e frigo per domani mattina', chi: 'Barista', fatto: false },
        { testo: 'Scrivere sul quaderno cosa manca e cosa è da ordinare', chi: 'Chi chiude', fatto: false },
        { testo: 'Portare fuori i rifiuti divisi per tipo', chi: 'Cameriera', fatto: false },
        { testo: 'Chiudere la cassa', chi: 'Titolare', fatto: false },
        { testo: 'Spegnere le luci, attivare l\'allarme e chiudere', chi: 'Titolare', fatto: false }
      ],
      procedure: [
        {
          titolo: 'Preparare un cappuccino',
          obiettivo: 'Lo stesso cappuccino, chiunque sia al banco.',
          chi: 'Barista e chi aiuta al banco',
          quando: 'Ogni volta che viene ordinato',
          passi: [
            'Macinare, dosare e pressare il caffè',
            'Erogare l\'espresso nella tazza calda (circa 25 secondi)',
            'Montare 100 ml di latte freddo fino a una crema lucida',
            'Versare il latte sull\'espresso e servire con piattino e cucchiaino',
            'Pulire subito la lancia del vapore'
          ],
          risultato: 'Cappuccino caldo con crema compatta, servito entro 3 minuti dall\'ordine.'
        },
        {
          titolo: 'Accogliere un cliente al tavolo',
          obiettivo: 'Nessun cliente resta senza essere salutato.',
          chi: 'Chi è in sala',
          quando: 'Appena un cliente entra e si siede',
          passi: [
            'Salutare entro 30 secondi, anche solo con un cenno se si è occupati',
            'Indicare un tavolo libero e pulito',
            'Portare il listino e chiedere se desidera acqua',
            'Tornare per l\'ordinazione entro 3 minuti'
          ],
          risultato: 'Il cliente sa di essere stato visto e ordina senza dover chiamare.'
        }
      ]
    },
    clienti: {
      passi: {
        ascoltare: 'Mi fermo, guardo il cliente e lo lascio parlare senza interromperlo. Ripeto il problema: "Quindi il cappuccino è arrivato freddo."',
        scusarsi: '"Mi dispiace, ha ragione." Mi scuso per il disagio anche se non è colpa mia, senza dare la colpa alla cucina o ai colleghi.',
        risolvere: 'Propongo subito una soluzione: "Glielo rifaccio subito." Se non posso decidere io, chiamo la titolare.',
        verificare: 'Quando porto il nuovo prodotto chiedo: "Adesso va bene?". A fine turno scrivo il reclamo nel registro.'
      },
      soluzioni: ['Rifare subito il prodotto', 'Offrire un caffè o un dolce', 'Togliere il prodotto dal conto', 'Servire per primo il tavolo che ha aspettato'],
      registro: [
        { data: '2/12', problema: 'Cappuccino servito tiepido nell\'ora di punta', soluzione: 'Rifatto subito e offerto un biscotto', esito: 'Soddisfatta, è tornata il giorno dopo' },
        { data: '29/11', problema: 'Sabato sera 25 minuti di attesa per l\'aperitivo', soluzione: 'Scuse e patatine offerte', esito: 'Ha lasciato una recensione negativa' }
      ],
      allenamento: [
        { fatto: 'Mi sono avvicinata subito, ho chiesto scusa per l\'attesa e ho preso l\'ordinazione. Ho detto: "Glielo porto per primo."',
          meglio: 'Anche se sono di corsa, salutare con un cenno chi si siede: così sa che l\'ho visto.' },
        { fatto: '', meglio: '' }, { fatto: '', meglio: '' }, { fatto: '', meglio: '' }, { fatto: '', meglio: '' }
      ],
      positiva: 'Grazie Laura per le belle parole! Siamo contenti che la colazione ti sia piaciuta. Ti aspettiamo presto al Bar Centrale. Giulia',
      negativa: 'Gentile Paolo, grazie per averci scritto. Ci dispiace per l\'attesa di sabato sera: eravamo in pochi e non è il servizio che vogliamo offrire. Da questa settimana il sabato sera siamo in tre al banco. Speriamo di rivederti per un aperitivo. Giulia, titolare'
    }
  };
})();
