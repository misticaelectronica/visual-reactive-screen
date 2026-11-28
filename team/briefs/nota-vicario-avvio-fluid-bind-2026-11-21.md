# NOTA DEL VICARIO — AVVIO DELLO SVILUPPO DI FLUID BIND

> **Destinatario**: Capo Supremo degli Ingegneri.
> **Provenienza**: consegnata in sessione il 2026-11-21 insieme alla
> specifica Visual (`brief-fluid-bind-2026-11-21.md`). Testo integrale qui
> sotto, non rielaborato.
>
> Piano di Lavoro: `working/plans/piano-066-fluid-bind.md`.

---

# AL CAPO SUPREMO DEGLI INGEGNERI
## BRAIN (MeRS) — FLUID BIND
**Nota del Vicario — Avvio dello sviluppo**

**Mittente:** Vicario del Capo Supremo  
**Stato:** autorizzazione all'avvio della ricognizione tecnica e dello sviluppo, subordinata alla verifica di fattibilità  
**Riferimento:** specifica del Capo Supremo del Visual Design

### 1. Decisione

Si accoglie la specifica Visual del nuovo renderer, con nome operativo **FLUID BIND**.

Il principio fondamentale è:

**Le forme presenti nel raster stabiliscono relazioni attraverso materia fluida che nasce dai loro stessi bordi e modifica le regioni collegate.**

Questa identità deve essere preservata durante lo sviluppo.

### 2. Primo obiettivo tecnico

Prima di implementare l'intero repertorio, dimostrare su un raster reale che:

1. vengono individuate poche regioni significative;
2. vengono identificati punti di attacco stabili;
3. una connessione materiale nasce fra due regioni;
4. i bordi e le masse reagiscono alla connessione;
5. il movimento risponde ai segnali musicali reali;
6. in assenza di stimolo musicale il movimento si arresta progressivamente, conservando la configurazione raggiunta.

**Questo costituisce il primo gate tecnico e percettivo.**

Non occorre implementare contemporaneamente tutte le varianti SOFT, VEIN, MELT, TOPO e PRESSURE.

### 3. Integrazione Audio

Il renderer deve utilizzare i segnali già disponibili in Brain, distinguendo:

- scala rapida: beat, transienti e modulazioni locali;
- scala lenta: pressione percettiva, regimi e andamento generale.

L'Ingegneria si coordini con il Capo Supremo dell'Analisi Audio per verificare disponibilità, significato e comportamento temporale dei segnali.

Le associazioni fra bande sonore e caratteristiche materiali contenute nella specifica Visual sono **direzioni da sperimentare**, non mapping universali obbligatori.

Non introdurre una nuova architettura Audio.

### 4. Vincoli inderogabili

- Camera globale stabile.
- Movimento interno alla materia.
- Nessuna oscillazione decorativa autonoma.
- Connessioni originate da elementi realmente presenti nel raster.
- Deformazione reciproca delle regioni collegate.
- Persistenza delle connessioni quando musicalmente appropriata.
- Quiete progressiva nel silenzio reale.
- Numero limitato di legami leggibili.
- Ingresso e uscita coerenti con il protocollo Transizione.
- Nessuna interferenza con le grammatiche degli altri renderer.

L'eventuale animazione di un impulso lungo una connessione deve derivare da un evento musicale reale; la sua propagazione fisica può proseguire per la durata dell'inviluppo conseguente.

### 5. Verifiche architetturali

Prima delle scelte definitive, verificare:

- infrastrutture esistenti per analisi di regioni, contorni e salienza;
- possibilità di riutilizzare parti di Material-Morph, Dream-Segmentation e DELIQUESCENCE senza accoppiarne le grammatiche;
- stabilità temporale delle regioni individuate;
- costo della deformazione materiale;
- gestione GPU mentre Brain genera immagini;
- comportamento con raster complessi, poveri di contrasto o privi di regioni facilmente distinguibili.

**Riusare prima, estendere dopo, riscrivere soltanto davanti a un limite verificato.**

### 6. Color State

Rispettare il sistema cromatico esistente.

Le famiglie suggerite dal Visual sono riferimenti iniziali per il collaudo, non una palette obbligatoria.

Nessun nuovo Color State globale e nessuna corrispondenza fissa fra frequenza sonora e colore.

### 7. Primo collaudo

Il primo test deve mostrare:

**Due regioni del raster che si riconoscono, sviluppano un collegamento materiale, si modificano reciprocamente e trasferiscono un impulso generato dalla musica.**

Il comportamento deve risultare distinguibile da:

- una linea disegnata sopra l'immagine;
- un overlay luminoso;
- un effetto blob;
- Material-Morph con filamenti aggiunti.

Se la relazione materiale non è percettivamente leggibile, il primo gate non è superato.

### 8. Consegna dell'Ingegneria

Si richiede:

1. ricognizione delle componenti riutilizzabili;
2. proposta di implementazione minima;
3. stima qualitativa del costo GPU;
4. primo prototipo funzionante;
5. test tecnici su movimento, silenzio, persistenza e transizione;
6. segnalazione esplicita dei limiti;
7. materiale visuale per il collaudo del Capo Supremo.

Le varianti e gli affinamenti percettivi verranno affrontati dopo il primo gate.

### 9. Competenza e decisione finale

L'Ingegneria mantiene autonomia sulle soluzioni tecniche.

La Direzione Visual mantiene autorità sulla grammatica percettiva.

L'Analisi Audio mantiene autorità sul significato dei segnali.

Il Capo Supremo conserva la decisione finale sugli eventuali cambiamenti di perimetro.

Non aggiungere effetti, sistemi autonomi o nuove strutture non richieste per compensare eventuali debolezze del prototipo.

---

**Disposizione del Vicario: procedere con FLUID BIND, iniziando dalla relazione materiale fra due regioni di un raster reale.**

**Vicario del Capo Supremo — Brain (MeRS)**
