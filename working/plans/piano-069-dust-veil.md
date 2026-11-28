# Piano di Lavoro: DUST VEIL — nuovo algoritmo di Morphing

> **ID Piano**: `PIANO-069`  
> **Macrotask di Riferimento**: `MACRO-054`  
> **Data Creazione**: 2026-11-28  
> **Stato**: `IN_PROGRESS` — V1 consegnata, collaudo dal vivo da eseguire  
> **Autore/Agente**: Agente AI / Capo Supremo  

---

## 1. Obiettivo del Piano

Realizzare DUST VEIL: materia granulare-luminosa (punti, fibre, abrasioni)
sospesa nel nero, organizzata in masse oblique instabili, che si trasforma
per addensamento, dispersione, sfilacciamento e riorganizzazione.

Fonti: `team/briefs/brief-dust-veil-2026-11-28.md` (brief Visual),
`team/briefs/nota-vicario-dust-veil-2026-11-28.md` (nota del Vicario).

---

## 2. Prerequisiti e Contesto

- **Integrazione (nota §9, verificata dall'Ingegneria)**: il brief lo chiama
  «Morphing Brain», la nota «nuovo morphing autonomo». Si è seguito il
  precedente di PIANO-068, deciso dal Capo Supremo il 2026-11-28 («il
  morphing è un morphing, non c'entra con Brain»; scelta «Nuovi
  algoritmi»): DUST VEIL è un nuovo algoritmo del Morphing accanto a Liquid,
  Oniric, PsyHyp, Black Panel Reveal e Fluid Lattice Morph. Contratto
  `updateState` / `setOpacity` / `destroy`; il passaggio da e verso altri
  algoritmi resta il crossfade standard del Morphing. **Da confermare dal
  Capo Supremo** se lo voleva invece dentro Brain.
- **Raster sorgente (nota §9)**: il Morphing non ha immagini proprie; ogni
  configurazione è generata (lastre oblique porose). Nessun legame con
  raster di Brain.
- **Colore (nota §6)**: il Color State di default è rosa/rosso, che il brief
  §8 chiede di evitare. DUST VEIL non lo legge e non lo modifica; la palette
  fredda è fatta di costanti della sola grammatica, come le membrane di
  Fluid Lattice (nessun sottosistema cromatico nuovo). Il layer colore e il
  `Test flash` restano visibili sotto (blend `screen`). **Da validare.**
- **File coinvolti**: `src/renderer/output/dustVeilMorphingCanvas.ts`,
  `src/renderer/output/dustVeilMorphing.test.ts` (nuovi);
  `src/shared/types.ts`, `src/shared/morphingRotation.ts`,
  `src/renderer/output/OutputApp.tsx`,
  `src/renderer/control/components/VisualControls.tsx` (solo registrazione).
  Nessuna grammatica esistente modificata (nota §9).
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: DUST VEIL non entra nel mazzo
    dell'interludio 80/20 (resta Oniric e PsyHyp), verificato da test.
  - `DEP-002 — NON COINVOLTO`: nessun contatto con la generazione delle storie.

---

## 3. Regole e Vincoli

- [x] Check Camera: nessuna deroga. Le lastre non traslano, non ruotano,
  non scalano come blocco; si muove la grana dentro di esse (corsie oblique
  a velocità diverse, tremore, fibre). L'inclinazione è della materia.
- [x] Check Materia: la reattività è nella densità, nella grana e nel
  carattere delle fibre.
- [x] Check Silenzio: tutto in battiti (`musicalPosition`); senza ritmo
  attivo niente deriva, tremore, scintillio, passaggi di stato. La materia
  resta visibile e ferma (test).
- [x] Check Beatmatch: low = peso/compattezza dei nuclei; lowMid = deriva e
  trazione delle corsie; mid = riorientamento delle fibre; high = solo
  scintillio e nervosismo della grana, piccoli; beat = addensamento dei
  nuclei e contrazione della periferia, decadimento curvo (nota §5).
- [x] Check Transizione: un solo campo per A e B, nessuno stacco alla
  rinascita (test sul salto fra frame).
- [x] Check Costo: campo 160×90 (100×56 low power) composto per frame,
  grana 640×360 (400×225), pixel neri saltati, un `putImageData`, 30/20 fps.
  Misura in Node: ~4,7 ms per frame (640×360), ~1,5 ms (400×225).
- [x] `lowPowerMode` mantenuto; nessun DevTools; nessun debug attivo.
- [x] Autonomia: nessuna analisi o grammatica importata da altri renderer.

---

## 4. Fasi e Checklist

### Fase 1: Archivio e ricognizione
- [x] 1.1 Brief Visual e nota del Vicario archiviati in `team/briefs/`.
- [x] 1.2 Ricognizione del Morphing (contratto, rotazione, menu, colori).

### Fase 2: Grammatica
- [x] 2.1 Stati dichiarativi `latenza` / `emersione` / `tensione` /
  `disgregazione` (`advanceDustVeilPhase`, `dustVeilReveal`). LATENZA ed
  EMERSIONE solo all'avvio; poi il ciclo è TENSIONE → DISGREGAZIONE (la
  successiva emerge nello stesso campo) → TENSIONE della successiva.
- [x] 2.2 Continuità (nota §2): durante la disgregazione la materia di A si
  spezza in campi di densità, si disperde e migra verso il baricentro di B;
  B emerge per densità (prima i nuclei) arrivando dalla direzione di A. A e
  B sono composti in un solo campo che accende la stessa grana.
- [x] 2.3 Quattro varianti come pesi di una sola grammatica: Dust Slab
  (polvere), Fiber Cloud (nervature), Scar Surface (abrasioni incrociate),
  Veil Fragment (vuoti, bordi dissolti). Mai la stessa due volte di seguito;
  durante il passaggio il carattere della grana segue la materia che la
  porta.
- [x] 2.4 Cinque moti (brief §6): tremore a 1/8 di battito, deriva per
  corsie oblique, respiro dei nuclei, sfilacciamento dei bordi, migrazione
  delle fibre.
- [x] 2.5 Ripetitività: disposizione delle lastre, varianti e durate
  (±20%) diverse per configurazione; seme diverso a ogni avvio.

### Fase 3: Registrazione
- [x] 3.1 Tipo `dust-veil`, menu «Algoritmo» («Dust Veil»), preset unico
  `default`, rotazione automatica (peso 0,15), etichetta in Output.

### Fase 4: Verifica
- [x] 4.1 `pnpm test` (9 test nuovi, 1007 verdi), lint pulito.
- [x] 4.2 `pnpm typecheck`: nessun errore nei file del piano; resta un
  errore in `src/renderer/output/__psyProbe.ts`, file non tracciato di
  lavoro altrui, non toccato.
- [x] 4.3 Fotogrammi resi dal motore (latenza, tensione, disgregazione,
  varianti) controllati a vista; tarate fibre (più fitte e allineate) e
  palette (blu meno saturo, grigio freddo).
- [ ] 4.4 Resa nella finestra Output di Electron e `pnpm build`.
- [ ] 4.5 Collaudo del Capo Supremo dal vivo (nota §8): continuità,
  riconoscibilità delle varianti, nero, musicalità, ripetitività.
- [ ] 4.6 Stabilità e costo durante permanenze lunghe sulla macchina del live.

---

## 5. Scelte V1 da validare al collaudo

- Collocazione come algoritmo del Morphing (§2).
- Palette propria senza Color State (§2).
- La LATENZA compare solo all'avvio dell'algoritmo; il ciclo successivo
  passa da disgregazione a tensione attraverso l'emersione della nuova
  configurazione (brief §7, «il passaggio 4 → 2»).
- Grana a 640×360 scalata dal browser: da vicino i punti sono di circa 3 px
  su uno schermo 1920×1080.
