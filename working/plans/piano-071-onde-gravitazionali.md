# Piano di Lavoro: VIAGGIO NELLE ONDE GRAVITAZIONALI — nuovo algoritmo di Morphing

> **ID Piano**: `PIANO-071`  
> **Macrotask di Riferimento**: `MACRO-056`  
> **Data Creazione**: 2026-11-28  
> **Stato**: `IN_PROGRESS` — V1 consegnata, collaudo dal vivo da eseguire  
> **Autore/Agente**: Agente AI / Capo Supremo  

---

## 1. Obiettivo del Piano

Realizzare «Viaggio nelle Onde Gravitazionali»: un campo ondulatorio
simmetrico, luminoso e profondo che si contrae, si espande e si lascia
attraversare. Il campo è lo spazio attraversato (nota §1), non un tunnel con
dentro delle onde.

Fonti: `team/briefs/brief-onde-gravitazionali-2026-11-28.md` (brief Visual),
`team/briefs/nota-vicario-onde-gravitazionali-2026-11-28.md` (nota del
Vicario, che dispone l'avvio dello sviluppo). Disposizioni del Capo Supremo
in sessione (2026-11-28): colori dalle impostazioni; sesta configurazione
dalla foto di riferimento; Liquid Morphing disattivato (§4ter).

---

## 2. Prerequisiti e Contesto

- **Collocazione**: grammatica autonoma (nota §1). Nuovo algoritmo del
  Morphing `onde-gravitazionali` accanto a ENTITÀ e Dust Veil, stesso
  contratto (`updateState` / `setOpacity` / `destroy`) e stesso passaggio
  (crossfade standard più legame di struttura).
- **Three.js** (accettato il 2026-11-06): il campo è una superficie 3D vista
  in prospettiva da una camera fissa.
- **Immagine di riferimento**: non arrivata con il brief; poi consegnata dal
  Capo Supremo in sessione e usata per la sesta configurazione (§4bis).
- **Segnali audio (nota §6)**: tutti esistenti. Bande dal payload; `beat`,
  `beatPulse` e `musicalPosition` da `brainRhythm`; regime percettivo =
  `perceptualPressure` (`bioPerceptionSource`), come ENTITÀ.
- **File**: nuovi `src/renderer/output/ondeGravitazionaliEngine.ts` (motore
  puro), `src/renderer/output/ondeGravitazionaliMorphingCanvas.ts` (disegno),
  `src/renderer/output/ondeGravitazionali.test.ts`. Registrazione in
  `src/shared/types.ts`, `src/shared/morphingRotation.ts`,
  `src/renderer/output/OutputApp.tsx`, `VisualControls.tsx`. Nessuna
  grammatica esistente modificata, nessuna analisi importata.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: il nuovo algoritmo non entra nel mazzo
    dell'interludio 80/20 (Oniric e PsyHyp); la disattivazione di Liquid non
    lo tocca, perché Liquid non era nel mazzo.
  - `DEP-002 — NON COINVOLTO`: nessun contatto con le storie.

---

## 3. Regole e Vincoli

- [x] **Check Camera** (nota §2, nessuna deroga): camera all'origine, mai
  spostata, ruotata o zoomata. Il viaggio è propagazione della fase lungo la
  superficie. La respirazione nasce alla strozzatura e si propaga alle ali
  con ritardo, e su l'imboccatura vicina (bordi dello schermo) vale zero
  (`ondeBreathEnvelope`, test). Il beat non scala il quadro: micro-stretta
  al centro e onda di luce. Il passaggio alla disposizione laterale è una
  metamorfosi dei vertici, non una rotazione rigida (da guardare dal vivo).
- [x] **Check Materia**: creste, increspatura, nebbia luminosa e flussi di
  luce derivano dalla stessa fase d'onda.
- [x] **Check Silenzio** (nota §7): nessun beat simulato. Tempo interno a
  0,02 battiti/s dopo un rallentamento con costante 6 s. Attraversamento
  residuo 0,003 onde/s, luce residua 0,32. La configurazione resta (test). La
  luce scorre ancora a 0,01/s: è la «minima attività interna» della nota.
  Le rese in silenzio quindi non sono identiche fotogramma per fotogramma.
- [x] **Check Beatmatch**: tempo interno = posizione musicale; impulso del
  battito come accelerazione inseguita (nessuno stacco, test) e onda dal
  centro; `mid`/`high` solo curvatura e finitura.
- [x] **Check Transizione**: le sei configurazioni sono pesi continui (test:
  nessun frame sposta un parametro strutturale oltre l'1% della sua
  escursione); colori inseguiti in ~1,2 s; passaggio fra algoritmi standard.
- [x] **Check Costo**: mesh 240×144 (140×84 in low power), 420 punti (180),
  una texture 64×1, fondo; nessun attributo riscritto per frame; 60 fps
  (30 in low power), DPR ≤ 1,5 (1).
- [x] `lowPowerMode`, nessun DevTools, nessun debug attivo; autonomia dei
  renderer rispettata.

---

## 4. Fasi e Checklist

### Fase 1: Archivio
- [x] 1.1 Brief Visual e nota del Vicario archiviati in `team/briefs/`.

### Fase 2: Motore (`ondeGravitazionaliEngine.ts`)
- [x] 2.1 Invarianti (nota §3): asse, strozzatura deformabile, due regioni di
  espansione, superficie continua, simmetria bilaterale non rigida (ellitticità,
  squilibrio fra le ali, torsione speculare).
- [x] 2.2 Tre scale (nota §4) in battiti interni: breve 1–4 (luce, archi,
  slittamento), media 8–32 (avanzamento/sospensione, compressione), lunga
  64–256 (configurazione; metamorfosi in 24–48 battiti). Bersagli casuali
  interpolati con smootherstep; confini mai coincidenti (`avoidCoincidence`,
  test).
- [x] 2.3 Cinque configurazioni (nota §5) come vettori di parametri dello
  stesso campo; mai la stessa due volte di seguito.
- [x] 2.4 Musica (nota §6): low → storia della compressione + addensamento
  delle onde; lowMid → densità, spessore, tensione; mid → torsione,
  slittamento, taglio della fase, ali; high → definizione, scintillio,
  brillantezza; beat → onda e accelerazione; pressione → intensità.
- [x] 2.5 Silenzio e ripresa senza reset (test).

### Fase 3: Disegno e registrazione
- [x] 3.1 Superficie additiva vista dall'interno, geometria nel vertex
  shader. Creste antialiasate che sfumano nella loro media dove si
  addensano. Archi che viaggiano con l'onda, flussi di luce a pacchetti,
  pulviscolo, bagliore della strozzatura.
- [x] 3.2 Tipo, menu («Onde Gravitazionali»), rotazione (peso 0,15),
  etichetta in Output.

### Fase 4: Verifica
- [x] 4.1 12 test del motore + test della rotazione.
- [x] 4.2 `pnpm typecheck`, `pnpm lint`, suite completa (1034 verdi).
- [x] 4.3 Resa in Electron offscreen. Prima resa: anelli concentrici netti e
  raggi fissi, cioè proprio il «tunnel techno banale» che il brief vieta, e
  l'ala lontana non si vedeva. Corretto con: ala lontana più aperta e meno
  nebbia, asse inclinato fisso in verticale (0,11), creste morbide spezzate
  in archi, flussi senza raggi fissi.
- [ ] 4.4 Resa nella finestra Output e `pnpm build`.
- [ ] 4.5 Collaudo del Capo Supremo dal vivo (nota §10).
- [ ] 4.6 Costo GPU su permanenze lunghe, macchina del live.

---

## 4bis. Disposizioni del Capo Supremo in sessione — 2026-11-28

- [x] **Colori**: «i colori devono seguire i colori dinamici e le
  impostazioni che vengono date a livello alto». `basePinkColor` → corpo,
  `hotPinkColor` → creste, `whiteFlashColor` → picchi, inseguiti in ~1,2 s.
  Supera la monocromia fredda fissa della nota §8. Le tinte delle ali
  (`farTint`/`nearTint`) ora tendono al colore intenso o al base.
- [x] **Variante dalla foto**: sesta configurazione `doppia-imboccatura`
  (`side = 1`). L'asse è orizzontale davanti all'osservatore e la strozzatura
  quasi puntiforme al centro. I due imbuti si aprono verso l'osservatore a V
  (~49°), così si guarda dentro: anelli ellittici annidati che convergono nel
  punto luminoso centrale. Entra nella stessa rotazione lunga delle altre,
  con metamorfosi continua (test).

## 4ter. Liquid Morphing disattivato con onore — 2026-11-28

Disposizione del Capo Supremo: «disattiva liquid morphing perché non è più
all'altezza, ringraziamolo per il grande servizio reso e disattiviamolo via
opzione, senza cancellarlo».
- [x] `liquid` in `DISABLED_MORPHING_ALGORITHMS`, come il 2001. Codice,
  preset e transizioni restano.
- [x] Ripiego: prima era `liquid` per ogni algoritmo disattivato o non
  valido. Ora è `fallbackMorphingAlgorithm()`, il primo attivo dell'elenco,
  cioè Oniric, che condivide i preset di Liquid. Vale in Output e nella
  normalizzazione delle impostazioni. Default nuovo `oniric` con lo stesso
  preset `ritual-drift`. Le impostazioni salvate con `liquid` restano valide e
  si vedono come Oniric.
- [x] Menu: «Liquid Morphing (disattivato)», non selezionabile.
- [x] Corretto un difetto latente della rotazione: con `random() = 0` la
  scelta pesata cadeva sulla prima famiglia anche a peso zero. Con Liquid
  vuoto avrebbe restituito `undefined`. Test nuovi.

## 5. Scelte V1 da validare al collaudo

- **Disposizione laterale**: la metamorfosi fra asse lungo lo sguardo e asse
  orizzontale sposta tutti i vertici in 24–48 battiti. È continua, ma va
  guardata dal vivo rispetto al Check Camera.
- **Bordi verticali** nella disposizione laterale: dove la superficie passa
  vicino alla camera si vede un bordo netto (sfumatura vicina). Da ammorbidire
  se disturba.
- **Silenzio**: la luce continua a scorrere molto lentamente (§3).
- **Tempi**: scale e metamorfosi sono riferimenti iniziali (nota §11).
- **Ripiego Oniric** per Liquid: scelta tecnica dell'Ingegneria, revocabile.
