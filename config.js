// Impostazioni del sito.
// Modifica solo i valori tra virgolette (o i numeri), poi salva il file.

window.KIT_CONFIG = {
  // Quanti kit mostra la pagina iniziale.
  // Devono esistere i file kit-1.html, kit-2.html ... fino a questo numero.
  numeroKit: 7,

  // Testi mostrati nelle pagine.
  corso: "Somministrazione di alimenti e bevande",
  unita: "UF5 – Organizzazione e gestione operativa",
  docente: "", // facoltativo: compare in fondo alla pagina iniziale

  // Nome dell'edizione del corso. Cambialo quando inizi un nuovo corso:
  // i kit ripartono vuoti e quelli vecchi restano salvati a parte.
  edizione: "sab-2026-12",

  // Salvataggio condiviso online (facoltativo).
  // Se lasci vuoti questi due campi, ogni kit si salva solo sul dispositivo
  // di chi lo compila. Se li compili, il kit si salva online e chiunque apra
  // il link vede l'ultima versione salvata.
  // Istruzioni nel file README.md, sezione "Salvataggio condiviso".
  firebase: {
    apiKey: "",
    projectId: ""
  }
};
