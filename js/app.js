// Elementi del DOM
const resultSpan = document.getElementById('result');
const savedList = document.getElementById('savedList');

// Riferimento al database Firebase
const dbRef = database.ref('scannedCodes');

// Funzione: aggiungi codice a Firebase se non esiste
function addCodeToFirebase(code) {
  dbRef.orderByValue().equalTo(code).once('value', (snapshot) => {
    if (snapshot.exists()) {
      // Già presente
      console.log('Già presente:', code);
    } else {
      // Aggiungi nuovo codice
      const newKey = dbRef.push().key;
      dbRef.child(newKey).set(code);
    }
  });
}

// Aggiorna la lista quando i dati cambiano
dbRef.on('value', (snapshot) => {
  const data = snapshot.val();
  const codes = Object.values(data || {});
  displayList(codes);
});

// Mostra i codici nell'elenco
function displayList(codes) {
  savedList.innerHTML = '';
  codes.forEach(code => {
    const li = document.createElement('li');
    li.textContent = code;
    savedList.appendChild(li);
  });
}

// Cancella tutto da Firebase
function clearAll() {
  if (confirm("Vuoi davvero cancellare TUTTI i codici dal cloud?")) {
    dbRef.remove()
      .then(() => alert("Tutti i codici cancellati!"))
      .catch(err => alert("Errore: " + err.message));
  }
}

// Inizializza lo scanner
function initScanner() {
  const codeReader = new ZXing.BrowserMultiFormatReader();

  codeReader.decodeFromVideoDevice(undefined, 'preview', (result, err) => {
    if (result) {
      const code = result.getText();
      resultSpan.textContent = code;
      addCodeToFirebase(code);
    }
    if (err && !(err instanceof ZXing.NotFoundException)) {
      console.error(err);
    }
  });
}

// Avvia tutto
window.onload = function () {
  initScanner();
};
