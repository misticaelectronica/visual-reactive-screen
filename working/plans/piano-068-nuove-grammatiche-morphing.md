# Piano di Lavoro: Nuove grammatiche di morphing — V1

> **ID Piano**: `PIANO-068`  
> **Macrotask di Riferimento**: `MACRO-053`  
> **Data Creazione**: 2026-11-28  
> **Stato**: `IN_PROGRESS` — V1 consegnata, collaudo a schermo da eseguire  
> **Autore/Agente**: Agente AI / Capo Supremo  

---

## 1. Obiettivo del Piano

V1 autorizzata dalla nota del Vicario (§10, §17): due nuove grammatiche,
**Black Panel Reveal** e **Fluid Lattice Morph**, collaudabili una per una.
Disattivare le date in sovrimpressione (nota §2).

Fonti: `team/briefs/brief-nuove-grammatiche-morphing-2026-11-28.md`,
`team/briefs/nota-vicario-nuove-grammatiche-morphing-2026-11-28.md`.

**Decisione del Capo Supremo (2026-11-28, in sessione)**: «il morphing è un
morphing, non c'entra con Brain»; alla domanda su che cosa diventino, ha
scelto **«Nuovi algoritmi»** del sistema Morphing, accanto a Liquid, Oniric e
PsyHyp. Un primo innesto nel passaggio fra fotogrammi di Brain (fatto prima
di questa decisione) è stato tolto per intero: Brain non è toccato da questo
piano, salvo la data di VARCO DOMINA (§4).

---

## 2. Prerequisiti e Contesto

- **Ricognizione (nota §3)**:
  - il Morphing è una famiglia di algoritmi Canvas che `OutputApp`
    crea con `createMorphingController`; contratto: `updateState`,
    `setOpacity`, `destroy`. Il passaggio fra algoritmi resta il crossfade
    standard di `updateMorphingTransition` (V1 non lo cambia);
  - il 2001 è già fuori da rotazione e scelta (`DISABLED_MORPHING_ALGORITHMS`);
  - rotazione automatica in `src/shared/morphingRotation.ts` (pesi per
    famiglia); l'interludio 80/20 usa un mazzo a parte (DEP-001);
  - il colore della materia viene dal Color State esistente
    (`basePinkColor`, `hotPinkColor`), come Liquid;
  - non esiste una libreria di sequenze nel Morphing: le micro-sequenze
    sono V3 e non si costruiscono ora (nota §10).
- **File coinvolti**: `src/renderer/output/blackPanelMorphingCanvas.ts`,
  `src/renderer/output/fluidLatticeMorphingCanvas.ts` (nuovi),
  `src/renderer/output/OutputApp.tsx`, `src/shared/types.ts`,
  `src/shared/morphingRotation.ts`,
  `src/renderer/control/components/VisualControls.tsx`,
  `src/renderer/output/brain/brainVarcoDominaCycle.ts`,
  `src/renderer/output/brain/brainController.ts` (solo la data DOMINA).
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: le nuove famiglie non entrano nel mazzo
    dell'interludio 80/20 (resta Oniric e PsyHyp), verificato da test.
  - `DEP-002 — NON COINVOLTO`: nessun contatto con la generazione delle storie.

---

## 3. Regole e Vincoli (da `agents.md` e nota §7)

- [x] Check Camera: si muovono pannelli e isole, mai il quadro. Nessuna deroga nuova.
- [x] Check Materia: la materia è la lastra generata dai colori correnti; i
  pannelli ne catturano frammenti, le isole nascono dai suoi bordi.
- [x] Check Silenzio: tutte le durate sono in battiti (`musicalPosition`);
  senza audio niente nuovi pannelli, scorrimento, torsione, gonfiore,
  scintillio o passaggio di stato. Il quadro resta visibile e fermo.
- [x] Check Beatmatch: beat per eventi (pannelli, linee di segnale, calore),
  `beatPhase` solo per fasi interne; il basso è strutturale, gli alti solo
  dettaglio (nota §8).
- [x] Check Costo: Black Panel poche `drawImage`, 60/30 fps; Fluid Lattice
  campo 192×108 (128×72 in low power), 30/20 fps, un `putImageData`.
- [x] `lowPowerMode` mantenuto; nessun DevTools; blend `screen` così il
  `Test flash` del layer colore resta visibile.
- [x] Nota §9: nessuna palette globale nuova; i colori dei bordi e delle
  membrane (cobalto, indaco, ambra, giallo acido solo come picco) sono
  della singola grammatica.
- [x] Nota §13: nessuna inferenza AI.

---

## 4. Fasi e Checklist

### Fase 1: Archivio e ricognizione
- [x] 1.1 Brief Visual e nota del Vicario archiviati in `team/briefs/`.
- [x] 1.2 Ricognizione Morphing (sopra).

### Fase 2: Disattivazioni (nota §2)
- [x] 2.1 2001: già disattivato in mattinata, nessun cambio.
- [x] 2.2 VARCO DOMINA: data in sovrimpressione sospesa con
  `DOMINA_DATE_OVERLAY_SUSPENDED = true` in `brainVarcoDominaCycle.ts`;
  calendario e formato restano nel codice. Il log tecnico conserva la
  destinazione (nota §2: i timestamp tecnici non sono cronologia
  diegetica). Nessuna impostazione salvata riattivava la data.
- [ ] 2.3 **Da decidere dal Capo Supremo**: «DOMINA SPACE-TIME CONNECTION
  ACTIVE» e «CONNECTION LOST IN mm:ss» non sono date; restano come erano
  finché non si decide se rientrano nella grammatica temporale sospesa.

### Fase 3: Algoritmi V1
- [x] 3.1 `black-panel-reveal`: nero dominante, pannelli con frammenti della
  lastra; apertura, scorrimento laterale (lowMid), ricomposizione (mid),
  collasso o copertura con rettangolo scuro, lampo solo sui colpi pieni,
  linee di segnale sul beat; passaggio di stato con un pannello portatore
  che cresce a metà passaggio mentre i vecchi cedono. Ritmo per
  `motionProfile` (techno 16+4 battiti, dub 24+6, ambient 40+12; pannelli
  3/2/1).
- [x] 3.2 `fluid-lattice`: isole dal bordo percettivo della lastra,
  membrane incandescenti, massa interna più scura a gradiente, liane di
  contorno; deformazione continua del campo A→B.
- [x] 3.2bis Disposizione del Capo Supremo dopo la prima resa: «deve fluire
  di più e pulsare di meno, deve avere forma dinamica infinita». Tolti gli
  stati fermi: la trasformazione A→B è lineare e senza soste, appena finita
  nasce la materia successiva (un ciclo ogni 20 battiti techno, 32 dub, 56
  ambient); flusso a più onde con fasi diverse e campionamento bilineare;
  bande levigate (nessun colpo cambia la forma); il beat scalda solo il
  colore delle membrane; tolta la fase che saltava a ogni battito. Nel
  silenzio il tempo musicale è fermo e il campo resta fermo.
- [x] 3.3 Registrazione: tipo `MorphingAlgorithm`, menu «Algoritmo», preset
  unico `default`, rotazione automatica (peso 0,15 ciascuno), etichette.

### Fase 4: Verifica
- [x] 4.1 `pnpm typecheck`, `pnpm lint`, `pnpm test` (7 test nuovi).
- [x] 4.2 Resa reale in Electron con ritmo simulato: entrambi gli algoritmi
  disegnano la loro grammatica (catture in scratchpad, immagini sintetiche).
- [x] 4.3 `pnpm build`.
- [ ] 4.4 Collaudo del Capo Supremo dal vivo (nota §15): le due grammatiche
  producono due esperienze percettive realmente diverse?
- [ ] 4.5 Misure di costo sulla macchina del live (nota §13).

---

## 5. Scelte V1 da validare al collaudo

- Lastre di materia generate (macchie e bande nei colori correnti): il
  Morphing non ha immagini proprie. Con i colori di default sono quasi
  monocrome rosa.
- Fluid Lattice a 192×108 scalato dal browser: membrane morbide, un poco
  sgranate da vicino.
- Passaggio fra un algoritmo e l'altro: resta il crossfade standard del
  Morphing (le grammatiche come transizioni fra morphing non sono state
  scelte).
- Osservabilità (nota §14): gli algoritmi del Morphing non hanno log per
  esecuzione, come Liquid/Oniric/PsyHyp; da aggiungere se il collaudo lo
  richiede.
