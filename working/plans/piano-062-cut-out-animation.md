# Piano di Lavoro: CUT-OUT — animazione per elementi separati

> **ID Piano**: `PIANO-062`
> **Macrotask di Riferimento**: `MACRO-047`
> **Data Creazione**: 2026-11-10
> **Stato**: `IN_PROGRESS` — implementato; collaudo a schermo da eseguire
> **Autore/Agente**: Agente AI su richiesta del Capo Supremo

---

## 1. 🎯 Obiettivo del Piano

Nuovo renderer Brain `cut-out` dal brief
`team/briefs/brief-cut-out-animation-2026-11-10.md`. Il raster viene
scomposto in pochi elementi indipendenti e in una lastra di fondo
ricostruita; gli elementi si muovono poco, uno alla volta, con lunghi
tratti di immobilità.

Decisioni del Capo Supremo (2026-11-10, in sessione):

- **D1 — gesti a evento.** Un gesto parte solo su un evento musicale, muove
  un solo elemento, si ferma e tiene la posizione. Gran parte degli eventi
  non produce nulla. In silenzio non avanza nulla. Nessuna deroga al Check
  Silenzio.
- **D2 — riempimento locale.** Le parti coperte si ricostruiscono per
  diffusione dei pixel vicini in Canvas2D, una volta per immagine. Niente
  inpainting generativo.
- **D3 — selezione.** Mazzo ordinario «Tutti per storia» più pool dei regimi
  bassi (`respiro-profondo`/`decompression`). Nel Respiro Alto è
  compatibile ma non prioritario (interpretazione dell'Ingegneria di
  «mazzo ordinario», da confermare).

---

## 2. 📋 Prerequisiti e Contesto

- **File / Moduli Coinvolti**:
  - `src/renderer/output/brain/brainCutOutCanvas.ts` (nuovo) e il suo test
  - `src/shared/types.ts` (`BrainRendererId`, `BRAIN_RENDERER_IDS`)
  - `src/renderer/output/brain/brainRendererRegistry.ts`
  - `src/renderer/output/brain/brainRendererSelector.ts` (pool basso,
    secondari del Respiro Alto, persistenti)
  - `src/renderer/control/components/VisualControls.tsx` (voce manuale)
  - `src/renderer/output/OutputApp.tsx` (etichetta di debug)
- **Dipendenze Operative**: nessuna. Infrastruttura condivisa usata soltanto:
  contratto plugin, `brainRhythm` (tipo), `brainBioLocalMotionScale`,
  `brainLog`, `brainPerformanceMetrics`.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: l'alternanza 80/20 non sceglie renderer Brain.
  - `DEP-002 — NON COINVOLTO`: nessuna relazione con la generazione delle storie.

---

## 3. ⚠️ Regole e Vincoli di Sviluppo (da `agents.md`)

- [x] Nessuna modifica a main, preload, permessi, throttling.
- [x] `lowPowerMode`: 320×180, al massimo 3 elementi, passo 10 fps.
- [x] Nessun DevTools, nessun overlay di debug (solo `data-*` sul canvas).
- [x] **Autonomia**: segmentazione, perni, riempimento e tarature solo nel
  modulo. Non importa `analyzeMaterialPixels` né analisi di altri renderer.
- [x] **Sovrastrutturazione**: nessuna condizione a più requisiti nei gesti;
  i filtri di segmentazione sono indipendenti e motivati da misure (§6).

### Gate filosofia

1. **Camera**: nessuna trasformazione del quadro. Ogni elemento è al massimo
   il 14% del fotogramma, si estende al massimo sul 40% della larghezza e
   sul 70% dell'altezza, e se ne muove uno alla volta. Traslazione ≤ 1,1%
   della larghezza, rotazione ≤ 3,2°, scala ± 1,8%.
2. **Materia**: gli elementi sono ritagli del raster stesso. Il contorno al
   pixel segue il colore, non la griglia. Nessun alone, contorno o adesivo.
3. **Silenzio**: con `rhythm.active === false` o bande sotto 0,008 il tempo
   dei gesti non avanza e non si ridisegna nulla. Il gesto in corso resta
   sospeso dov'è.
4. **Beatmatch**: gli eventi si raccolgono a ogni `update`, prima del passo.
   Beat → elementi `low` (i più estesi); fronte del transiente → `lowMid`,
   `mid`, `high`. `mid`/`high` hanno ampiezza ridotta (0,65). `beatPhase`
   non è usata.
5. **Transizione**: crossfade esterno dell'host; ogni immagine parte dalla
   posa di riposo.
6. **Alternanza**: non coinvolta.
7. **Costo**: analisi una volta per raster (cache `WeakMap` per Blob), poi
   lastra + ≤ 5 `drawImage` solo quando la posa cambia. Senza gesti in corso
   non si disegna nulla.

---

## 4. 🛠️ Fasi di Implementazione e Checklist Task

### Fase 1: Analisi e preparazione
- [x] 1.1 Letti STATE, macrotask, DEPRECATED, filosofia.md, skill dei renderer.
- [x] 1.2 Decisioni D1–D3 chieste al Capo Supremo e registrate.
- [x] 1.3 Brief archiviato in `team/briefs/`.

### Fase 2: Sviluppo
- [x] 2.1 Segmentazione in casa: celle 80×45, k-means a 6 gruppi in uno
  spazio opponente con luminanza attenuata (0,25), componenti connesse, buchi
  interni riempiti, filtri su area, bordo, estensione e forma rettilinea,
  punteggio contrasto × √area × centralità.
- [x] 2.2 Perno: tratto di contorno condiviso con la zona confinante più
  estesa. Giunto `hinge` (ruota) se allungato e poco attaccato, altrimenti
  `slide` (scivola lungo l'asse, a volte con una minima variazione di scala).
- [x] 2.3 Alfa al pixel lungo il bordo delle celle, lastra con riempimento a
  cipolla (D2).
- [x] 2.4 Gesti a evento (D1): un gesto alla volta, pausa minima in beat per
  profilo (ambient 6, dub 4, techno 3), probabilità per banda, ritorno al
  riposo al 30% o oltre il 65% del limite, durata 1–2 beat (280–1.600 ms),
  posa campionata a passi (12 fps, limited animation).
- [x] 2.5 Registrazione: tipo, registro, selettore (D3), tendina, etichetta.

### Fase 3: Verifica
- [x] 3.1 `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run` (874 verdi),
  `vite build`.
- [x] 3.2 Misura su 24 raster di `dream-images/` (§6).
- [ ] 3.3 Collaudo a schermo del Capo Supremo, anche in `lowPowerMode` e in
  `respiro-profondo`.

---

## 5. 🧪 Strategia di Verifica e Validation Plan

- **Comandi**: `pnpm typecheck`, `pnpm lint`,
  `pnpm exec vitest run src/renderer/output/brain/brainCutOutCanvas.test.ts`.
- **Collaudo a schermo** (selezione manuale «Cut-Out — elementi separati»):
  - in silenzio l'immagine resta ferma;
  - con musica si muove un elemento alla volta, poi lunghi tratti fermi;
  - nessuna fascia di paesaggio, nessun volto spezzato, nessuna figura
    intera che trasla come un blocco;
  - il fondo ricostruito non si legge come una macchia durante i gesti;
  - `data-cut-out-elements` sul canvas elenca banda e giunto degli elementi.

---

## 6. 📝 Note e Registro Avanzamento

- **2026-11-10**: creazione, implementazione e misura.

### Misura su raster reali (fatto verificato)

24 raster di `dream-images/` (uno ogni quattro), 480×270, analisi eseguita
fuori dall'app con il modulo compilato. Anteprime controllate a occhio su
sei immagini (mappa degli elementi e posa al triplo dell'ampiezza).

| Variante | Elementi per immagine (n. immagini) | Problemi visti |
|---|---|---|
| RGB, scarto se ≥ 2 bordi | 0:1, 1:1, 2:1, 3:1, 4:2, 5:18 | fascia di montagne e albero ritagliati e ruotati |
| + scarto contatto bordo ed estensione | 0:2 … 5:7 | volto diviso in zone d'ombra; porte e vetri |
| + luminanza 0,25, scarto rettilineo, 1 bordo ammesso col perno sul bordo | 1:1 … 5:12 | pezzo di terreno; figura intera come blocco |
| **adottata**: come sopra ma nessun contatto col bordo | 0:3, 1:3, 2:8, 3:6, 4:3, 5:1 | strisce di parete in un interno |

Variante adottata: preparazione mediana 33 ms in Node (massimo 230 ms,
primo file), area ritagliata mediana 3,8% (massimo 16,9%).

### Limite noto (interpretazione dell'Ingegneria)

La segmentazione per colore non sa distinguere una parte articolabile di una
figura (gonna, top, capelli) da una zona d'ombra, da un pezzo di parete o da
una figura intera. I filtri riducono gli errori peggiori ma non li
eliminano. I casi migliori misurati sono capi d'abbigliamento ben
contrastati. I volti in primo piano restano a rischio.

Ho smesso di tarare dopo quattro varianti, come chiede la regola contro la
sovrastrutturazione. Le strade per superare il limite spettano al Capo
Supremo, perché toccano l'autonomia dei renderer o l'aggiunta di asset:

- **A** — accettare il limite e decidere al collaudo;
- **B** — un modello di segmentazione semantica (ONNX) dentro il modulo:
  nuovo asset e nuovo costo di preparazione;
- **C** — analisi già presenti altrove (regioni di PsicoFantasma, regioni
  SNIC di Vector Morph). Per agents.md vanno segnalate e non importate:
  duplicarle, adattarle o promuoverle è una scelta del Capo Supremo.

### Altre note

- Il brief cita «oscillazioni lente e irregolari». Con D1 non ci sono
  oscillazioni: ogni gesto è un passo che si ferma e tiene la posa.
- In `respiro-profondo` l'ampiezza è moltiplicata per 0,16
  (`brainBioLocalMotionScale`, contratto comune): i gesti diventano quasi
  invisibili. Coerente con il contratto; da verificare al collaudo, visto
  che D3 mette il renderer nel pool basso.
- Il renderer non è in `HEAVY_RENDERERS_UNDER_PRESSURE` (analizza una sola
  sorgente). Sotto pressione prepara alla risoluzione leggera e non apre
  gesti nuovi.
- Raster senza elementi ritagliabili: `hasFailed()` e sostituto scelto dalla
  rete di sicurezza dell'host (3 casi su 24 nella misura).

### Collaudi del Capo Supremo — 2026-11-10

- **Collaudo 1 — «non succede niente».** Fatto verificato nel log
  `session-2026-11-10-20-20-17.txt`: `resourcePressureRatio` a 1 durante la
  generazione, e io sotto pressione bloccavo ogni gesto nuovo; ampiezza in
  decompression intorno ai 2 px su 480. Correzione: gesti ammessi anche
  sotto pressione; limiti 2,4% / 6° / ±3%; probabilità e pause riviste; log
  «Cut-Out concluso».
- **Collaudo 2 — «sempre fermo».** Log `session-2026-11-10-20-37-23.txt`:
  eventi 0. Aggiunta la diagnostica degli ingressi (chiamate, udibili,
  cambi di beat, massimi).
- **Collaudo 3 — «sempre fermo, deve avere più dettaglio».** Log
  `session-2026-11-10-20-46-17.txt`: 6 e 5 gesti per fotogramma, 40 cambi di
  beat, ritmo sempre attivo. I gesti partivano ma non si vedevano: regime
  respiro-profondo (×0,16), al massimo 5 elementi piccoli, un gesto alla
  volta, e passthrough che riduceva le chiamate (83 in 22 s). Correzione:
  fino a 10 elementi (6 in low power), area minima 0,3%; fino a 3 gesti
  insieme (2 in low power), su elementi diversi, mai tutti; pausa fra
  inizi di gesto più corta del gesto; regime con soglia minima 0,6
  sull'ampiezza. **Scostamenti da registrare**: la soglia 0,6 si discosta
  dal contratto comune `brainBioLocalMotionScale` (0,16 in respiro
  profondo); i gesti contemporanei estendono D1 («un solo elemento»).
  Misura su 24 raster: elementi per immagine 0:2, 1:3, 2:3, 4:7, 5:4,
  6–10:5; preparazione mediana 26 ms.
- **Collaudo 4 — «non va male ma non segue il ritmo; sembra troppo
  PsicoFantasma e anche ANIMATRONIX».** Cause verificate: gesto di 1–2 beat
  con uscita morbida (il moto si spalmava fra i colpi); transiente massimo
  misurato 0,311 contro la soglia 0,32 (lowMid/mid/high mai attivi); beat
  letto in ritardo sotto passthrough. Correzione: gesto = scatto di un
  quarto/terzo/mezzo beat (techno/dub/ambient, 90–450 ms) che parte già
  avanzato del ritardo di lettura (`beatPhase` usata solo per misurarlo);
  soglie transiente 0,18/0,07; più gesti sullo stesso colpo, uno per
  evento. Per la somiglianza con ANIMATRONIX (interpretazione
  dell'Ingegneria, da confermare): tolta la variazione di scala (zoom),
  passo 8 pose/s lineare invece di 12 con uscita morbida (parallasse).
  Somiglianza con PsicoFantasma: chiesto al Capo Supremo cosa la produce.
- **Collaudo 5 — «deve fluttuare molto più secco, dare l'idea di movimento
  e stare sul beat».** Disposizione del Capo Supremo, eseguita: ogni beat
  muove sempre fino a 3 elementi del corpo (`low`/`lowMid`, 2 in low power),
  a rotazione, mai tutti; scatto istantaneo (nessuna transizione); ogni
  gesto porta l'elemento dall'altra parte della posa di riposo (fluttua, non
  deriva); i transienti `mid`/`high` muovono un dettaglio con probabilità
  0,5/0,4. Supera per disposizione il §4 del brief (lunghi intervalli di
  immobilità) e D1. In silenzio resta fermo.
