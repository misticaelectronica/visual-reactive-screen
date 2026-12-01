# Registro Dettagliato dei Task (`tasks-registry.md`)

## PIANO-072 — BRAIN VOICE (2026-11-30)

- [x] **TASK-072-01 [DONE]**: brief e nota archiviati; ricognizione di
  segnali, routing e latenza.
- [x] **TASK-072-02 [DONE]**: canale IPC Output → main → Control, invio a
  5 Hz in sola lettura; impostazioni della voce persistite.
- [x] **TASK-072-03 [DONE]**: grammatica pura e 10 test.
- [x] **TASK-072-04 [DONE]**: motore Web Audio, hook, pannello.
- [x] **TASK-072-05 [DONE]**: test, typecheck, lint; prova del motore in
  Electron con microfono finto; misura di `baseLatency`/`outputLatency`.
- [ ] **TASK-072-06 [TODO]**: misura microfono-monitor con loopback hardware.
- [ ] **TASK-072-07 [TODO]**: verifica routing in sala (ricorsione, feedback).
- [ ] **TASK-072-08 [TODO]**: collaudo percettivo nei quattro regimi.

## PIANO-063 — Seconda passata sui volti (2026-11-10)

- [x] **TASK-063-01 [DONE]**: diagnosi dai log (risoluzione, negative prompt, CFG).
- [x] **TASK-063-02 [DONE]**: modulo puro `sd15FaceDetail.ts` e test.
- [x] **TASK-063-03 [DONE]**: prova fuori dall'app su raster archiviati.
- [x] **TASK-063-04 [DONE]**: approvazione del Capo Supremo, condizione: performance.
- [x] **TASK-063-05 [DONE]**: integrazione nel worker (VAE encoder, YuNet, interruttore).
- [x] **TASK-063-06 [DONE]**: primo collaudo: volti ok, gap RAF in aumento.
- [x] **TASK-063-07 [DONE]**: file SD tutti locali (encoder, YuNet, decoder).
- [x] **TASK-063-08 [DONE]**: passata come inferenza separata tramite lo scheduler termico.
- [ ] **TASK-063-09 [TODO]**: ricollaudo dal vivo (gap RAF/min, ritardo storie).

## PIANO-062 — CUT-OUT (2026-11-10)

- [x] **TASK-062-01 [DONE]**: brief archiviato, decisioni D1–D3 registrate.
- [x] **TASK-062-02 [DONE]**: segmentazione, perni, alfa al pixel, lastra
  con riempimento locale.
- [x] **TASK-062-03 [DONE]**: gesti a evento, passo limited animation,
  silenzio, pressione, regime.
- [x] **TASK-062-04 [DONE]**: registrazione in tipo, registro, selettore,
  tendina, etichetta; test (874 verdi), typecheck, lint, vite build.
- [x] **TASK-062-05 [DONE]**: misura su 24 raster di `dream-images/`.
- [ ] **TASK-062-06 [TODO]**: collaudo a schermo del Capo Supremo.
- [ ] **TASK-062-07 [BLOCKED]**: limite della segmentazione per colore —
  attende la scelta A/B/C del Capo Supremo (piano §6).

## PIANO-061 — STORY CONSTELLATION (2026-11-06)

- [x] **TASK-061-01 [DONE]**: Three.js, deroga Camera in `agents.md`.
- [x] **TASK-061-02 [DONE]**: nodi, deriva, connessioni, pulse gerarchico,
  metabolismo cromatico, memoria fuori istanza; 14 test.
- [x] **TASK-061-03 [DONE]**: stage Three.js, aggancio al confine di storia
  e all'avvio, giri di 5/15/25 s, interruttore nel pannello.
- [ ] **TASK-061-04 [TODO]**: collaudo a schermo (Test A, B, C).
- [x] **TASK-061-05 [DONE]**: target e navigazione camera (fase 2).
- [x] **TASK-061-06 [DONE]**: ingresso nodo → storia e uscita lungo la stessa
  soglia (fasi 3–4).

## PIANO-059 — Diagnostica della decompressione experimental (2026-11-06)

- [x] **TASK-059-01 [DONE]**: schema marcature, libreria di replay,
  `replay-annotated-corpus.mjs`, verifica con marcature sintetiche.
- [x] **TASK-059-02 [DONE]**: gain sweep delle sei feature, sintesi.
- [ ] **TASK-059-03 [TODO]**: misura delle failure mode.
- [ ] **TASK-059-04 [TODO]**: proposta regolarità / conferma corporea.
- [ ] **TASK-059-05 [TODO]**: revisione Audio.
- [ ] **TASK-059-06 [BLOCKED]**: esperimento implementativo, solo dopo
  approvazione.

## PIANO-058 — Direttive a Qwen per le fasi oniriche (2026-11-06)

- [x] **TASK-058-00a..g [DONE]**: pulizia del workflow (direttiva del
  Vicario 2026-11-06): contesto cumulativo, una sola definizione delle fasi,
  «STORY SO FAR» e `continuitySeed` fuori dall'episodio, log per fase, test
  architetturali, documentazione; 820 test verdi.
- [x] **TASK-058-00h [DONE]**: nessun prompt vuoto né titolo del fotogramma
  come prompt a SD; 822 test verdi.
- [x] **TASK-058-00i [DONE]**: `fallbackUiCore` fuori dagli episodi.
- [ ] **TASK-058-01 [TODO]**: approvazione di D1–D10 (D6–D10 dalla
  posizione del Vicario 2026-11-06).
- [x] **TASK-058-04b [DONE]**: D7 (50 parole) e D8 (metalinguaggio senza
  `echo`) con test.
- [x] **TASK-058-02/03/06 [DONE]**: richiesta di fase con i principi,
  documentazione (compromesso §4.5).
- [ ] **TASK-058-08 [TODO]**: test visivi del Capo Supremo.
- [ ] **TASK-058-02..05 [TODO]**: direttive di fase, istruzione comune,
  rifiuto del brief ricopiato, test.
- [ ] **TASK-058-06 [TODO]**: documentazione.
- [ ] **TASK-058-07..08 [TODO]**: verifiche e collaudo del Capo Supremo.

## PIANO-060 — Vector Morph: contorni a livello di oggetto (2026-11-06)

- [x] **TASK-060-01 [DONE]**: misura di partenza su 96 raster (SNIC 0/96).
- [x] **TASK-060-02 [DONE]**: fusione gerarchica Ward sul grafo di adiacenza.
- [x] **TASK-060-03 [DONE]**: confini condivisi fra giunzioni, Douglas–Peucker
  e Chaikin canonici, angoli del quadro ancorati.
- [x] **TASK-060-04 [DONE]**: SNIC accettato se strutturalmente usabile;
  `minimumStrongEdgeRecall` rimosso; `snicMaximumRegions` 72 → 24.
- [x] **TASK-060-05 [DONE]**: test, typecheck, lint, README, skill.
- [ ] **TASK-060-06 [TODO]**: collaudo del Capo Supremo a schermo.

## PIANO-057 — Vector Morph: conformità al Protocollo e budget (2026-11-04)

- [ ] **TASK-057-01..03 [TODO]**: misure di silenzio, forme per valore di
  `snicMaximumRegions` e criteri della vettorializzazione.
- [ ] **TASK-057-04..07 [TODO]**: camera, eco, fase dal beat, silenzio a zero.
- [ ] **TASK-057-08..09 [TODO]**: budget della vettorializzazione e criteri
  che non decidono.
- [ ] **TASK-057-10 [TODO]**: documentazione; assorbe TASK-012-05.
- [ ] **TASK-057-11..12 [TODO]**: verifiche e collaudo del Capo Supremo.

## PIANO-056 — ANIMATRONIX senza morphing a spirale (2026-10-31)

- [ ] **TASK-056-01..03 [TODO]**: rimuovere il morph a flusso da shader, analisi,
  stage e controller.
- [ ] **TASK-056-04..05 [TODO]**: test e documentazione.
- [ ] **TASK-056-06..07 [TODO]**: verifiche e collaudo del Capo Supremo.
- [ ] **TASK-056-08 [TODO]**: taglio di `perspective-melt`, solo se la spirale
  resta visibile.

## PIANO-055 — Nessun italiano nella generazione delle storie (2026-10-31)

- [ ] **TASK-055-01..02 [TODO]**: togliere titolo e blocco italiano dal prompt
  di «Questo sogno».
- [ ] **TASK-055-03..04 [TODO]**: frase fissa del legame e system prompt `scene`
  in inglese.
- [ ] **TASK-055-05..06 [TODO]**: test e audit DEP-002.
- [ ] **TASK-055-07..08 [TODO]**: verifiche e collaudo del Capo Supremo.

## PIANO-054 — Riattivazione semplice e oblio progressivo (2026-10-31)

- [ ] **TASK-054-01..03 [TODO]**: selezione per fase onirica, conteggio 3-2-1 per
  distanza con un raster sempre conservato, rimozione dei giri in
  `dreamRevisionCycle.ts`.
- [ ] **TASK-054-04..06 [TODO]**: cablaggio in `brainController.ts`, fine a
  fotogrammi sul beat, log di collaudo.
- [ ] **TASK-054-07 [TODO]**: aggiornamento di skill e commenti.
- [ ] **TASK-054-08..10 [TODO]**: test, build e collaudo del Capo Supremo.

## PIANO-053 — Libertà esplicita e blocco immagini d'emergenza (2026-10-19)

- [x] **TASK-053-01..04 [DONE]**: dismettere ripristino, verifica,
  reinserimento e classificazione dell'esplicito da Coscienza Onirica;
  rimuovere `preserveExplicitSource` dal percorso testuale.
- [x] **TASK-053-05..09 [DONE]**: collocare il solo blocco in Psichedel subito
  prima dell'inferenza; con `blockExplicitImages` acceso, un prompt esplicito
  usa il fallback neutro senza chiamare il generatore o fare retry.
- [x] **TASK-053-10..12 [DONE]**: mantenere separata e invariata la protezione
  bambini della Sessione pubblica.
- [x] **TASK-053-13..16 [DONE]**: rinominare UI e impostazione, default spento,
  senza migrare automaticamente la vecchia chiave di significato opposto.
- [x] **TASK-053-17..21 [DONE]**: testare blocco, libertà, child safety,
  settings; eseguire typecheck, lint, suite completa e build.
- [x] **TASK-053-22 [DONE]**: matrice coperta dai test; avvio reale della
  Control Window riuscito e nuova etichetta verificata nel bundle. Ispezione
  UI automatizzata non disponibile per i permessi macOS di Computer Use.

## DMX — Brain e Morphing producer, luci a tempo — PIANO-049 — 2026-10-11

- [x] **`TASK-049-01`** `DONE`: canale producer, Brain (palette per storia),
  Morphing (colori preset), owner automatico/manuale, ritmo sull'intensità,
  Emergenza → blackout. 790 test verdi.
- [ ] **`TASK-049-02`** `TODO`: collaudo dal vivo su dub, techno, ambient.
- [ ] **`TASK-049-03`** `TODO`: palette Brain nel 89% dei casi è il ripiego
  `DEFAULT_DREAM_PALETTE` — diagnosi della risposta del modello e correzione.
  Diagnosi 2026-10-11: risposta troncata dal tetto `storyMaxNewTokens: 140`.
  Su 59 risposte con testo loggato, 50 finiscono a metà frase (~92 parole);
  righe presenti TITLE 29, STORY 21, BRIDGE 16, COLORS 14, INVARIANT 10. Il
  prompt richiede ~180-200 token. Proposta: alzare il tetto a ~240, poi
  rimisurare prima di decidere una palette di riserva dalla `Colour family`.
- [x] **`TASK-049-05`** `RITIRATO 2026-10-11`: dopo 3 storie a 240 token compare il formato a scaletta (Characters:/Initiating Event:/Conflict:, 38 righe in una sessione, 0 nelle 25 precedenti). Ripristinati 140 token e 45 s. Il motivo (palette per le luci) non c'è più: le luci usano il raster. Testo originale: `storyMaxNewTokens` 140 → 240 e
  timeout story 45 → 75 s (disposizione del Capo Supremo «alza»). Misura di
  partenza, ultime 60 sessioni: palette di riserva in 295 storie su 333
  (89%); richiesta story mediana 21,7 s, p90 34,8 s, max 44,3 s, 3 timeout.
  Da rimisurare dopo una sessione: quota di palette vere, durata e timeout
  della richiesta story. Solo se le palette mancano ancora: riserva dalla
  `Colour family` della storia.
- [x] **`TASK-049-04`** `DONE`: le luci scartano i colori troppo scuri
  (canale massimo < 48) dei comandi producer; il manuale resta esatto.

## DMX Color Controller — PIANO-048 — 2026-10-10

- [x] **`TASK-048-01`** `DONE`: brief archiviato, branch aperto, piano creato,
  DEP-001 `NON COINVOLTO`.
- [x] **`TASK-048-02`** `DONE`: profilo PAR xkl-A4 7ch dal manuale; dongle
  selezionabile `usb-pro`/`open-dmx`.
- [x] **`TASK-048-03`** `DONE`: trasporto Web Serial nella Control Window.
- [x] **`TASK-048-04..12`** `DONE`: motore (`dmxEngine.ts` + 4 test),
  controller (`dmxController.ts`), pannello (`DmxPanel.tsx`), impostazioni
  `dmxEnabled`/`dmxInterface`/`dmxFixtureProfiles`, permessi serial nel main.
- [x] **`TASK-048-13`** `DONE`: trasporto spostato nel main con `serialport`
  13, break emulato a 57600 baud (il `TIOCSBRK` blocca il driver FTDI macOS).
- [x] **`TASK-048-14`** `DONE`: collaudo dall'app con PAR xkl-A4 (`d001`) e
  DSD TECH SH-RS09B: funziona.

## DELIQUESCENCE fuori dalla pressurizzazione, finestra frasi — 2026-10-08

- [x] **`TASK-045-01`** `DONE`: audit preventivo dei deprecati, DEP-001
  `NON COINVOLTO`.
- [x] **`TASK-045-02`** `DONE`: esclusione del motore immagini —
  `config/brainRendering.json` identico a HEAD.
- [x] **`TASK-045-03`** `DONE — RITIRATA`: finestra frasi 4-5 → 1-2 e
  ripristino a 4-5 nella stessa sessione. Il pool attivo è cambiato in corso
  di sessione a 39 righe brevi, forma per cui 4-5 erano tarati.
- [x] **`TASK-045-04`** `DONE`: misurato l'effetto sul contenuto esplicito —
  2 righe su 39 fanno scattare il rilevatore, quota di finestre dal 20% al
  5-10% con la finestra ridotta.
- [x] **`TASK-045-05`** `DONE`: registrato il vincolo del pool misto nelle
  sessioni online (input del pubblico nello stesso file).
- [x] **`TASK-045-06`** `DONE`: DELIQUESCENCE escluso in `pressurized`; tre
  singleton identici unificati in `DELIQUESCENCE_OUT_OF_LOW_REGIME`.
  Verificato che in `respiro-alto` era già escluso prima di intervenire.
- [x] **`TASK-045-07`** `DONE`: analisi del percorso del prompt raster
  (Visual Plan, invariante, COLOR DIRECTION) consegnata senza modifiche.
- [x] **`TASK-045-11`** `DONE`: invariante — rimossi entrambi i ripieghi
  inventati (`stands` dalla prima parola lunga, stringa italiana `una
  presenza ricorrente`); stringa vuota e riga omessa a valle. 4 test.
- [x] **`TASK-045-12`** `DONE`: ripristinato `VISUAL CONTEXT` nel prompt
  raster con la frase completa del fotogramma precedente; `Associated
  stimulus` lasciato fuori; primo fotogramma senza contesto. 4 test nuovi,
  1 riscritto.
- [x] **`TASK-045-13`** `DONE`: indicatore palette in basso a sinistra,
  mattoncini 9×4 px nell'ordine della palette, aggiornato al cambio storia.
- [x] **`TASK-045-14`** `DONE`: fase onirica dichiarata nel prompt raster
  (`CURRENT MOMENT <n>/<tot> — <FASE>`), nomi tradotti in inglese, brief di
  fase lasciato fuori dal raster. 3 test.
- [x] **`TASK-045-15`** `DONE`: contesto dell'eco deciso dal Capo Supremo —
  prosegue dal secondo in avanti, quindi riceve gli intermedi (secondo e
  terzo su quattro fotogrammi), non la soglia. 3 test.
- [ ] **`TASK-045-08`** `TODO`: collaudo dal vivo del gating DELIQUESCENCE in
  pressurizzazione.
- [ ] **`TASK-045-09`** `TODO`: analisi su **soggetti e scena** — perimetro
  indicato dal Capo Supremo, non ancora consegnato.
- [ ] **`TASK-045-10`** `TODO`: decidere se introdurre la finestra con budget
  in parole, unica forma compatibile con un pool misto.

## Decompressione, conflitto livelli e colore del Varco — 2026-10-07

- [x] **`TASK-044-01`** `DONE`: audit preventivo dei deprecati, DEP-001
  `NON COINVOLTO`; letti STATE, macrotask e registro prima di ogni modifica.
- [x] **`TASK-044-02`** `DONE`: harness di replay dei 16 campioni su entrambi
  i regimi con dump delle osservabili e modalità timeline; validato contro la
  baseline misurata prima di trarne conclusioni.
- [x] **`TASK-044-03`** `DONE — PROPOSTA RITIRATA`: ritaratura della
  decompressione impossibile come richiesta — `constraint` sale
  monotonicamente sul materiale di decompressione, `falling` irraggiungibile
  per qualunque deadband. Nessun cambiamento runtime conservato.
- [x] **`TASK-044-04`** `DONE`: verifica del conflitto fra livelli — esito
  negativo, conflitto strutturale fra i due regimi, quantificato sul corpus.
- [x] **`TASK-044-05`** `DONE — PROPOSTA RITIRATA`: provato l'ancoraggio
  graduato di `constraint` a `physicalConfirmation` in 4 combinazioni per il
  respiro alto sugli alti; nessuna separa il corpus, una rompe
  `respiro-alto-1`. Nessun peso o soglia modificato.
- [x] **`TASK-044-06`** `DONE`: Varco Percettivo — `decompression` e
  `respiro-profondo` accoppiate per il colore, tinte scure abbassate,
  scurimento pre-Varco separato dal moltiplicatore del flash (difetto reale
  corretto). Test dedicato, typecheck, lint e suite Brain verdi.
- [x] **`TASK-044-07`** `DONE`: referto di calibrazione e allineamento di
  STATE, registry e storico sessione.
- [ ] **`TASK-044-08`** `BLOCKED`: definizione dell'osservabile della
  decompressione e della separabilità dell'asse alto/profondo — lettura
  audio-percettiva, attende decisione del Capo Supremo dell'Analisi Audio.
- [ ] **`TASK-044-09`** `TODO`: collaudo dal vivo del colore del Varco nelle
  due fasi basse.
- [ ] **`TASK-044-10`** `TODO`: avvio a freddo dell'experimental — ~9s di
  `pressurized` dichiarato a ogni avvio di sessione su tutti i 16 file,
  mentre `ANCHOR_WARMUP_GRACE_MS` copre 1,5s.


## Revisione spectralOccupancy / rhythmConstraint — 2026-09-25

- [x] **`TASK-040-77`** `DONE`: audit DEP-001 `NON COINVOLTO`; ispezionati
  implementazione e corpus. Mappa certificata limitata a C03/C04/C06.
- [x] **`TASK-040-78`** `DONE — PROPOSTA RITIRATA`: provata e poi rimossa la
  misura continua dell'occupazione spettrale perché non supera entrambi i
  gate bloccanti. Nessun cambiamento runtime conservato.
- [x] **`TASK-040-79`** `DONE`: replay del corpus, gate C03>C04 e C06>C04,
  verifica di dominanza semantica e decisione motivata sul fermarsi prima di
  qualsiasi intervento a `anchor`/`groundedLowEnd`/persistenza.
- [x] **`TASK-040-81`** `DONE`: test mirati, typecheck e allineamento finale
  di piano, registry, STATE e storico sessione.
- Esito negativo: C03 PP 0.4956 < C04 0.5188; C06 0.5510 > C04. Anchor e
  grounded low-end sono invertiti; persistenza semplice non discrimina
  `test-1`. **PROPOSTA RITIRATA** senza ritarare pesi o aggiungere meccanismi.


## Governance team — passaggio Vecchio Consigliere → Vicario — 2026-09-18

- [x] **`TASK-GOV-01`** `DONE`: acquisire senza alterazioni sostanziali la nota
  firmata dal Vecchio Consigliere, registrare il passaggio della continuità
  operativa al Vicario e collegare l'atto da `agents.md`, senza modificare i
  brief storici né il quadro di governance. DEP-001 `NON COINVOLTO`.


## Visual Plan e quattro fasi oniriche — PIANO-046 — 2026-09-18
- [x] **TASK-046-01** `DONE`: invariante della storia (`DreamStory.invariant`),
  estratto dal modello narrativo con fallback locale, mai un fallimento della
  storia solo per la sua assenza.
- [x] **TASK-046-02** `DONE`: `generateVisualPlan()` reintegrata nella pipeline
  produttiva reale (non più bypassata), progetta i 4 momenti per fase onirica
  (`deriveOneiricPhase`, già esistente per la Riattivazione) prima della
  generazione raster; fallback su `splitIntoFourMoments` se rifiutata.
- [x] **TASK-046-03** `DONE`: prompt raster semplificato a
  momento-corrente + invariante; rimossi stimolo associato, residuo del
  fotogramma precedente e argomento generale. Palette Color Direction
  seedata sulla storia (non più per singolo fotogramma).
- [x] **TASK-046-04** `DONE`: qualità/denoising deterministici per fase
  (Soglia/Condensazione → alta qualità, Metamorfosi/Eco → profilo
  intermedio), sostituendo lo scheduler probabilistico session-wide
  (`HighQualityRenderScheduler`/`selectLowQualityFrameIndices`, rimossi).
  Log del tipo di immagine e del profilo aggiunto in basso a destra
  (`OutputApp.tsx`), derivato dallo stato reale della storia.
- [ ] **TASK-046-05** `TODO`: collaudo visivo reale a 4 storie (Soglia →
  Metamorfosi → Condensazione → Eco) e confronto controllato di risoluzione
  512×512 — richiede l'app Electron/WebGPU dal vivo, affidato al Capo
  Supremo.

## Contesto quattro immagini — PIANO-045 — 2026-09-17
- [x] **TASK-045-01** `DONE`: audit DEP-001 NON COINVOLTO; identificati
  troncamento a 77 posizioni e ingresso UNet dinamico negli artefatti locali.
- [x] **TASK-045-02** `DONE`: codifica completa a blocchi, budget 450 token,
  overflow esplicito, disposizione CFG, gestione FP16 e disposal.
- [x] **TASK-045-03** `DONE`: suite 717 test; poi 82 test mirati finali,
  typecheck/lint verdi; generazioni con modello reale e conteggi token;
  build finale normale app/ZIP/DMG arm64 riuscita.
- [x] **TASK-045-04** `DONE`: collaudo negativo della sequenza e confronti di
  contesto/guidance; ritirata la sinossi ripetuta, documentati raster e costo.
- [ ] **TASK-045-05** `TODO`: ottenere e verificare quattro momenti visivamente
  leggibili della stessa storia; trasporto corretto non chiude il requisito.

## Richiesta Aiuto Audio Su Riconoscimento Experimental — 2026-09-11

- [x] **`TASK-044-AUDIO-01`** `DONE`: analizzare integralmente l'ultima
  sessione live `session-2026-09-11-20-06-52.txt` e consegnare al Capo Supremo
  dell'Analisi Audio un brief che separa giudizio d'ascolto, fatti del log,
  limiti probatori e domande percettive. Verificati 42 cambi in 322,488 s,
  dominio `respiro-alto` all'85,0% e 21 segmenti sotto i 2 s. Rilevata inoltre
  l'assenza del campionamento sperimentale 1 Hz e la provenienza baseline di
  `reason`/segnali allegati agli stati experimental. Nessuna modifica runtime.

## Regime Audio Experimental — MVP Collegato Al Visual — 2026-09-11

- [x] **`TASK-044-MVP-01`** `DONE`: `audioMode='experimental'` collegato al
  Visual (`bioPerceptionSource` in `OutputApp.tsx`); baseline resta
  disponibile e invariata. Aggiunta `classifyExperimentalRegime` (unica
  logica mancante per esporre un `regime`, non un nuovo osservabile: legge
  `anchoring.gaining/losing` e `constraint.value`, già calcolati). Bug
  evidente trovato e corretto in collaudo: la prima versione usava
  `constraint.direction`, che non rientrava mai in `falling` dopo
  l'assestamento iniziale — `decompresisone.mp3` restava `respiro-alto` per
  40/49s. Corretto con `anchoring.gaining/losing`. Limite noto non
  riaperto: `test-1.mp3` mostra ancora 31,6/49s di `respiro-alto`
  (discriminante bidirezionale imperfetto, già segnalato in precedenza).
  Verifica via harness offline sul corpus reale (stesso codice di
  produzione); nessun test visivo dal vivo disponibile in questo ambiente.
  Suite completa (73 file/692 test), typecheck e lint verdi. Nessuna
  modifica a baseline/`classifyLevel`/`rhythmConstraint`/`pressureLanded`.

## Regime Audio Experimental — Prima Consegna Sostanziale — 2026-09-11

- [x] **`TASK-044-03`** `DONE`: implementare memoria temporale autonoma nel
  solo clock experimental, con materia/fronti per banda, ricorrenza,
  conferma fisica, persistenza inter-ciclo, ancoraggio e prima costrizione;
  esporre diagnostica separata e inserirla nel log 1 Hz senza collegarla al
  Visual. Verificati C03>C04 e C06>C04. `test-1.mp3` resta discriminante
  aperto; nessuna classificazione finale promossa. Baseline invariata.

## Regime Audio Sperimentale — Osservabilità Motoria — 2026-09-11

- [x] **`TASK-044-02`** `DONE` (checkpoint diagnostico): ritirare dalla
  baseline il criterio a range smentito dal corpus; estendere l'harness A/B
  con conferma fisica del beat, componenti motorie esistenti e periodicità
  globale/mobile dei fronti raw. Accertato che il clock corrente rileva zero
  beat nei due `respiro-alto-*` e che la periodicità separa livello alto/basso
  sui cinque campioni di respiro, ma non assestamento/trasformazione né
  `test-1.mp3`. Nessuna formula o stato runtime nuovo; Task 2.4 resta aperto.

## Correzione Gate Di Atterraggio Respiri — 2026-09-11

- [x] **`TASK-ENG-2026-09-11-02`** `DONE` (parziale, vedi STATE.md): diagnosi
  Vice Consigliere sui tre campioni `respiro-profondo*`. Individuato e
  corretto il reset di `pressureFlatMs` su ogni cambio di etichetta
  `pressureTrend` (azzerava il gate di atterraggio anche quando `pp` restava
  atterrata) in `advanceBioRegime`. `pressureLanded` ora diventa vero su
  tutti e tre i file (prima: mai). Individuato un secondo blocco distinto,
  non corretto in questo task: `pressureLanded` e `level !== null` non
  risultano mai veri nello stesso fotogramma sui tre file (bootstrap di
  `reference` consuma l'intero tratto piatto iniziale), quindi nessuno dei
  tre raggiunge ancora `respiro-alto`/`respiro-profondo`. Aggiunta
  diagnostica additiva (`pressureFlatMs`/`pressureLanded` in
  `BrainBioRegimeDiagnostics`) e due test di regressione mirati. Rieseguito
  l'intero corpus + `test-1.mp3`: nessuna regressione, nessun falso respiro
  introdotto. Non toccato `rhythmConstraint`, `classifyLevel`, né il regime
  Audio sperimentale. Suite completa, typecheck e lint verdi.

## Regime Audio Sperimentale — Checkpoint 1 — 2026-09-11

- [x] **`TASK-044-01`** `DONE`: impianto a due percorsi per il regime Audio
  (`PIANO-044`/`MACRO-035`). `AppSettings.audioMode`, nuovo
  `BrainBioPerceptionExperimentalClock` (scaffold che delega alla baseline),
  wiring in `OutputApp.tsx` con i due clock alimentati in parallelo sullo
  stesso ingest, selettore in `VisualControls.tsx`, harness offline
  `scripts/calibration/compare-audio-regimes.mjs`. Verificato su tutto
  `docs/campioni/*.mp3` (11 file): baseline ed experimental producono lo
  stesso `durationSeconds`/transizioni su ognuno, come atteso da uno
  scaffold senza nuova semantica. Effetto collaterale osservativo: nel
  corpus reale il log conferma di nuovo l'esito della Diagnosi Respiri
  dell'11/9 — `respiro-profondo` non compare mai (nemmeno nei file
  esplicitamente nominati così) e `respiro-alto` compare solo su due dei
  tre campioni "pressurizzazione". Nessuna modifica alla baseline, a
  renderer, colori, morphing, Riattivazione o Coscienza Onirica. Suite
  completa (73 file/683 test), typecheck e lint verdi.

## Verifica eleggibilità PsicoFantasma — 2026-09-11

- [x] **`TASK-034-24`** `DONE`: verificare PsicoFantasma nei quattro regimi
  prima di correggere; confermati i pool esistenti, individuati gate
  `interlude`, filtro pressione 9–20 s e rango secondario nel Respiro Alto;
  nessun pool modificato. Aggiunto il log autoritativo di `resolve()` per ogni
  fotogramma messo in onda e la regressione sui quattro regimi. Suite completa,
  typecheck, lint e build verdi. DEP-001 `NON COINVOLTO`.

## Diagnosi Respiri — 2026-09-11

- [x] **`TASK-ENG-2026-09-11-01`** `DONE`: analizzare l'assenza percepita di
  Respiro Alto/Profondo sui tre log più recenti. Accertati Respiro Profondo
  presente ma spesso poco leggibile, Respiro Alto assente dal 9 settembre e
  gate di atterraggio da 9 s incompatibile con cambi live mediani ogni ~1,7 s.
  Nessuna modifica a soglie, segnali o renderer.

## Ripresa Ingegneria — 2026-09-10

- [x] **`TASK-ENG-2026-09-10-09`** `DONE`: creare il registro canonico dei
  deprecati e rendere obbligatorio in `AGENTS.md` il suo audit preventivo con
  decisione esplicita a ogni intervento; registrare `Alternate with Brain
  (80/20)` come deprecato ma attivo per compatibilità, senza modificarne il
  comportamento runtime.
- [x] **`TASK-ENG-2026-09-10-01`** `DONE`: completare la Slice 01
  `CONTAMINATION` per i cambi Morph→Morph sulla stessa immagine, con inviluppo
  asimmetrico, fallback degradato e verifiche automatiche. La taratura a
  schermo per coppia resta di competenza Visual.
- [x] **`TASK-ENG-2026-09-10-02`** `DONE`: sostituire il fallback fisso dopo
  failure QC con una scelta casuale nel pool già eleggibile per regime,
  Riattivazione e pressione, escludendo renderer fallito e cooldown.
- [x] **`TASK-ENG-2026-09-10-03`** `DONE`: garantire una Riattivazione a
  qualità media dai raster già in memoria quando l'archivio ad alta qualità
  è vuoto o non caricabile; soluzione successivamente superata dalla memoria
  stabile per storia richiesta nel task 07.
- [x] **`TASK-ENG-2026-09-10-04`** `DONE`: applicare la disposizione sulla
  cadenza della Riattivazione portando il range inizialmente da 2–4 a 1–2 storie, senza
  modificare durata, immagini, giri, selezione renderer o altri aspetti del
  Ciclo di Revisione.
- [x] **`TASK-ENG-2026-09-10-05`** `DONE`: eliminare il rinvio casuale residuo
  e programmare la Riattivazione dopo ogni singola storia (1–1); il contatore
  1–1 è stato poi rimosso integralmente dal task 07.
- [x] **`TASK-ENG-2026-09-10-06`** `DONE`: audit conclusivo, test mirati,
  suite completa, typecheck, lint e build; nessuna taratura percettiva o
  modifica ai file di frasi concorrenti.
- [x] **`TASK-ENG-2026-09-10-07`** `DONE`: sostituire il contatore con il
  confine diretto di storia; fissare una sola volta tre immagini per `storyId`
  nella memoria della sessione e riattivare, dalla seconda chiusura, tutte le
  storie precedenti in ordine cronologico.
- [x] **`TASK-ENG-2026-09-10-08`** `DONE`: validare suite completa,
  typecheck, lint, build e coerenza dei registri per la nuova cadenza; nessuna
  modifica a renderer, durata, intensità, tag I/O o metadati semantici.

## Collaudo `test-1.mp3` — 2026-09-04

- [x] **`TASK-040-76`** `DONE`: analizzare il campione reale, eliminare la
  falsa stasi usando `pressureLanded` e verificare zero `respiro-alto`.
  Pipeline offline riproducibile e suite completa verdi.


## Falsa stasi oscillatoria — 2026-09-04

- [x] **`TASK-040-75`** `DONE`: ritirare l’isteresi larga e subordinare i
  Respiri al tracker `pressureLanded` già esistente. Aggiunta regressione
  bidirezionale; nessun nuovo meccanismo. Verifica completa verde.


## Correzione frequenza regimi — 2026-09-04

- [x] **`TASK-040-74`** `DONE`: applicare l’isteresi esistente anche
  all’ingresso del trend, riducendo sul replay i cambi da 375 a 38 senza
  introdurre macchine o timer. Suite completa e controlli statici verdi.


## Direttiva Ingegneria — 2026-09-04

- [x] **`TASK-040-73`** `DONE`: recepire la semplificazione richiesta,
  acquisire il riscontro Audio C03/C04/C06 e verificare i segnali esistenti;
  fermare ulteriori elaborazioni della formula smentita. Solo documentazione.


## Ripresa Ingegneria PIANO-040 — 2026-09-04

- [x] **`TASK-040-71`** `DONE`: replay riproducibile della sola costrizione
  ritmica sugli ingressi registrati, integrità baseline verificata, report
  per dieci file e finestre di 10 s; warm-up escluso e limiti dichiarati.
- [x] **`TASK-040-72`** `DONE`: tre regressioni tecniche, 52/52 test mirati,
  typecheck/lint/diff-check verdi; documentato il limite della separazione
  alto/profondo, senza tarature compensative o modifiche runtime.


Registro atomico dei micro-task collegati ai Macrotask attivi e recenti.

## Task Collegati a `PIANO-041` — Release Candidate 1

- [x] **`TASK-041-01`** `DONE`: congelare il perimetro funzionale e portare la
  versione a `1.0.0-rc.1`.
- [x] **`TASK-041-02`** `DONE`: creare changelog, note RC, checklist di
  collaudo, matrice piattaforme, problemi noti e criteri Go/No-Go.
- [x] **`TASK-041-03`** `DONE`: committare la feature e integrarla
  localmente in `develop` con merge esplicito.
- [x] **`TASK-041-04`** `DONE`: validare typecheck, lint, suite, build e
  artefatti RC sul commit risultante in `develop`.

## Task Collegati a `PIANO-040` — brief collettivo pragmatico

- [x] **`TASK-040-70`** `DONE`: portare DELIQUESCENCE dal 90% al 95% del
  tempo di selezione automatica esclusivamente in `respiro-profondo`, lasciando
  il 5% agli altri renderer bassi e mantenendo invariati decompressione,
  Respiro Alto, bootstrap, fallback e selezione manuale.

- [x] **`TASK-040-69`** `DONE`: consolidare il brief normativo
  `AUDIO-REGIMI-POSTCOLLAUDO-01` e implementare soltanto l'Intervento 1:
  `pressureTrend` deriva ora dalla traiettoria di `perceptualPressure` contro
  la linea `pressureLagged` già esistente; `reference` resta memoria. Esporre
  separatamente Δreference e Δtraiettoria nel log 1 Hz, aggiungere componenti
  della pressione/ritmo e marcatori Audio globali Maiusc+0..4. Nessuna modifica
  a costrizione ritmica, pesi, soglie, mediana o livello della stasi.

- [x] **`TASK-040-68`** `DONE`: spostare i session log nella cartella dati
  applicativa `userData/log`, eliminando ogni dipendenza da eseguibile,
  bundle, DMG o cartella del progetto; aggiungere test e validazione completa.

- [x] **`TASK-040-67`** `DONE`: registrare il collaudo negativo dei quattro
  stati senza inventare il log numerico mancante; produrre il brief completo
  per il Capo Supremo dell'Analisi Audio e identificare il difetto di
  persistenza del logger come prerequisito del prossimo collaudo.

- [x] **`TASK-040-66`** `DONE`: rivalutare `alto`/`profondo` anche al confine
  già esistente di pressione atterrata, riusando `classifyLevel` senza nuove
  macchine o tarature; permettere a un latch ereditato errato di tornare
  `stasis-level-indeterminate` e coprire il caso reale 0.04 → 0.26.

- [x] **`TASK-040-65`** `DONE`: rendere universale il contratto bio-visivo:
  tutti i nove renderer registrati ricevono e rispettano pressurizzazione,
  decompressione, respiro alto e respiro profondo indipendentemente dai pool di
  selezione. Dream Segmentation mantiene neuroni/filamenti/scariche a zero
  assoluto nei regimi bassi, senza interpolazione attraverso `residual`.

- [x] **`TASK-040-64`** `DONE`: rendere la Riattivazione autonoma dalla
  disponibilità di `nextProduction`; il contatore deve scattare al confine di
  storia anche mentre generazione, Varco o GPU sono ancora in attesa.

- [x] **`TASK-040-63`** `DONE`: riparare il ponte `setPerception` mancante nel
  Renderer Host, inoltrando DECOMPRESSIONE a renderer attivo/entrante e ai
  layer FilterPsiche/Psycho2D del Varco, inclusi quelli creati dopo il cambio.

- [x] **`TASK-040-62`** `DONE`: eliminare l'anticipo fisso di 260ms e non
  concedere l'inferenza GPU finché il passthrough FilterPsiche non è realmente
  `active`, cioè finché non siamo già dentro il Varco Percettivo.

- [x] **`TASK-040-61`** `DONE`: ridurre il movimento locale troppo nervoso di
  Bauhaus Morph e Materia Morph nei regimi bassi riusando l'ampiezza geometrica
  esistente (38% in decompressione, 16% in respiro profondo), senza alterare
  camera, transizioni, flash, silenzio o budget.

- [x] **`TASK-040-60`** `DONE`: correggere FilterPsiche troppo verde/ciano,
  luminoso e dilavato anche in DECOMPRESSIONE; permettere ai profili bassi di
  desaturare e ridurre realmente la luminosità, mantenendo contrasto e raster,
  senza aggiungere layer o nuovi effetti; allineare anche il fallback di
  preparazione per evitare un flash iniziale aggressivo.

- [x] **`TASK-040-58`** `DONE`: completare la migrazione dal regime
  `stable-breath` ai due stati abitati `respiro-alto`/`respiro-profondo`,
  usando `pressureTrend` come unico asse passaggio/assestamento e la mediana
  come livello, senza riattivare dispersione o `reference.phase` come gate.
- [x] **`TASK-040-59`** `DONE`: riallineare selettore, hold, host, overlay,
  Dream-Segmentation, Filter-Psiche e test; validare typecheck, suite completa
  e lint. Nuovi filtri colore per Vector/Material/Bauhaus restano fuori scope
  finché la Direzione Visual non sceglie il meccanismo.

- [x] **`TASK-040-56`** `DONE`: registrare durante l'overlay un campione
  bio-percettivo completo al secondo (bande, segnali, mediana, distanza, candidato,
  regime e renderer) nel session log automatico, con marcatori inizio/fine.
  Verificato nuovamente in `OutputApp.tsx`: era già implementato e il piano lo
  segnava completo (Task 4.4i); il registro era rimasto stantio.

- [x] **`TASK-040-54`** `DONE`: sostituire la blacklist incompleta del
  regime basso con la whitelist normativa esatta; Glitch Morph deve essere espulso
  immediatamente come Psycho2D quando entra decompressione/respiro.
- [x] **`TASK-040-55`** `DONE`: eliminare il nervosismo attorno alla mediana
  con una piccola zona neutra tecnica, senza reintrodurre firma o significatività
  rispetto alla dispersione; aggiungere regressioni sul collaudo reale.

- [x] **`TASK-040-50`** `DONE`: ritirare integralmente la firma
  organizzativa dal regime; ingresso 3 s sotto mediana, uscita 3 s sopra, silenzio
  prioritario a 2 s e rientro affidato alla conferma ordinaria.
- [x] **`TASK-040-51`** `DONE`: misurare end-to-end la latenza della
  `perceptualPressure` e rifiutare scenari oltre 5 s; audit dei test che non potevano
  produrre l'esito atteso.
- [x] **`TASK-040-52`** `DONE`: rendere Dream-Segmentation più lento, aperto
  e scuro senza congelarlo; ridurre i moltiplicatori e mantenere variazione cromatica
  audio-driven nella materia.
- [x] **`TASK-040-53`** `DONE`: adeguare overlay, brief, piano, STATE e
  storico; validazione completa.

## Task Collegati a `PIANO-040` — secondo collaudo dal vivo

- [x] **`TASK-040-46`** `DONE`: impedire che un mazzo renderer costruito nel
  regime precedente possa consegnare Psycho2D/Fractal Spiral/Print2D dopo l'ingresso
  in decompressione o respiro stabile; regressione sul cambio regime a metà storia.
- [x] **`TASK-040-47`** `DONE`: aggiungere la via diretta di silenzio reale
  (circa 2 s) con rientro isteretico più lento, senza contaminare mediana e
  dispersione e senza attendere la firma organizzativa.
- [x] **`TASK-040-48`** `DONE`: rendere l'overlay autosufficiente in due
  secondi: pressione/mediana, distanza firmata, dispersione, significatività
  normalizzata, posizione e condizione bloccante nominata.
- [x] **`TASK-040-49`** `DONE`: validazione mirata, suite completa, typecheck, lint,
  build e aggiornamento coerente di piano/STATE/storico sessione.

## Task Collegati alla Sessione 2026-08-27 (Campionamento frasi, sessione pubblica, v1.0.0-beta.3)

- [x] **`DONE`**: Brief filosofico del Capo Supremo recepito — finestra
  scorrevole con sovrapposizione al posto del campionamento casuale
  uniforme (`sampleBrainPhraseWindow` sostituisce `sampleBrainPhrases`).
- [x] **`DONE`**: Due correttivi del Capo Supremo recepiti — nessun tetto
  al residuo online in nessuna direzione, unico presidio la distribuzione
  temporale del campionamento del memo.
- [x] **`DONE`**: Bug trovato al primo ascolto dal vivo — finestra che
  poteva coincidere con l'intero pool su un pool piccolo (sessione
  pubblica appena aperta), stessa storia due volte con i ponti invertiti.
  Fix strutturale in `sampleBrainPhraseWindow`, non un parametro.
- [x] **`DONE`**: Osservabilità del residuo online nel log di generazione
  (dichiara per ogni seme se e perché il residuo non è scattato, o con
  quale criterio è rientrato).
- [ ] **`TODO`**: Fallback narrativo al 100% osservato nell'unica sessione
  disponibile (contaminata dal bug del passo nullo) — analisi consegnata
  (cancelletti markdown non gestiti dallo stripping, log del catch esterno
  che attribuisce sempre la causa a Qwen anche quando è la validazione a
  scartare, un caso di contenuto troppo corto non risolvibile con
  normalizzazione), nessun intervento di codice ancora pianificato.
- [ ] **`TODO`**: Ripetere il collaudo del criterio di chiusura del brief
  campionamento (ascolto di un giro completo di cursore, sessione chiusa e
  sessione pubblica) con seed non degenerati, dopo il fix del punto sopra.
- [x] **`DONE`**: Consolidata in commit la sessione pubblica (Google
  Form/Sheet → storie dedicate), già implementata ma mai committata.
- [x] **`DONE`**: Consolidata in commit la documentazione di squadra in
  sospeso (architettura plugin renderer, livello bio-percettivo,
  introduzione a Brain, lettera del Capo Supremo degli Ingegneri, regola
  generale del Varco Percettivo).
- [x] **`DONE`**: Release **v1.0.0-beta.3** — commit organizzati per
  argomento su `feature/fractal-spiral-degeneration`, push su origin.

## Task Collegati alla Sessione 2026-08-25 (Varco Percettivo, hotfix spirali, release Beta)

- [x] **`TASK-039-15`** `DONE`: Nome condiviso con la Direzione VJ per il
  mix flash+glitch+passthrough — **Varco Percettivo** — registrato nel
  commento di testa a `brainRendererHost.ts`.
- [x] **`TASK-039-16`** `DONE`: Varco Percettivo armato anche prima del
  moto di coscienza, in coda (`consciousnessMotionLayer.offer()`
  accettato) non al fronte di salita dell'attivazione — margine reale
  fino a un'intera durata di beat dopo che il primo tentativo si è
  rivelato insufficiente dal vivo.
- [x] **`TASK-039-17`** `DONE`: Hotfix — verso di avvolgimento delle
  spirali di Fractal Spiral Degeneration ancora uniforme dopo la prima
  correzione; causa reale (bassa diffusione di `hashUnit` su indici
  piccoli) trovata numericamente, non per ipotesi. Nuova
  `computeSpiralDirection` (avalanche intero).
- [x] **`TASK-039-18`** `DONE`: Release **v1.0.0-beta.1** e hotfix
  **v1.0.0-beta.2** — merge `feature/fractal-spiral-degeneration` →
  `develop` → `main`, tag, push su origin (worktree separato per non
  toccare sessioni parallele in corso sulla stessa directory di lavoro).
- [x] **`TASK-039-19`** `DONE`: Documentazione aggiornata —
  `skills.md` (sezione Renderer Brain corretta: `resourcePressure` è ora
  impostato attivamente, non più inerte; nuova lezione sulla bassa
  diffusione hash su indici piccoli), `working/STATE.md`,
  `working/tasks/tasks-registry.md`.
- [ ] **`TASK-039-20`** `TODO`: Verifica manuale dal vivo di Varco
  Percettivo prima del moto di coscienza e del verso variabile delle
  spirali.

## Task Collegati a `PIANO-039` (Print2D — Vita Interna)

- [x] **`TASK-039-08`** `DONE`: Traduzione tecnica sezione-per-sezione del
  brief VJ del Capo Supremo (`working/plans/piano-039-print2d-vita-interna.md`).
- [x] **`TASK-039-09`** `DONE`: Layer contorno (`contourCore`/`contourFaint`)
  baked a preparazione riusando il gradiente Sobel già calcolato per i
  frammenti d'inchiostro.
- [x] **`TASK-039-10`** `DONE`: Macchina a stati pura
  vivo/freeze/impulso/decadimento (`advancePrintLifeState`/
  `computePrintLifeEnvelope`), innescata dal flash globale esistente.
- [x] **`TASK-039-11`** `DONE`: Respirazione del contorno silenzio-gated
  (`advanceContourBreathingPhase`) + spessore/sdoppiamento
  (`computeContourThickness`/`computeContourDoubling`).
- [x] **`TASK-039-12`** `DONE`: Ampiezze macro delle lastre dimezzate
  (`PLATE_MOTION_SCALE`), moiré e scia dei frammenti d'inchiostro,
  passata condivisa sopra tutti e 7 i preset.
- [x] **`TASK-039-13`** `DONE`: Test, typecheck, lint, build Vite — 467
  test verdi.
- [ ] **`TASK-039-14`** `TODO`: Verifica manuale dal vivo con audio reale
  (contorno vivo, freeze percepibile, impulso, ritorno morbido).

## Task Collegati alla Sessione 2026-08-25 (Riattivazione, semaforo GPU, raster Fractal Spiral)

- [x] **`TASK-039-01`** `DONE`: Diagnosi da log reali (non ipotesi) delle
  segnalazioni "Print2D troppo presente" / "Fractal Spiral assente" durante
  la Riattivazione — trovate due cause distinte e verificabili nel log.
- [x] **`TASK-039-02`** `DONE`: `storyCycleIds()` salta il filtro pressione
  quando boosted (Riattivazione) — copertura completa renderer garantita.
- [x] **`TASK-039-03`** `DONE`: `BrainRendererSelector.reportRendererFailure()`
  + parametro `onRendererFailed` in `brainRendererHost.ts` — il mazzo
  avanza subito oltre un renderer fallito invece di restare fermo per
  l'intero fotogramma sulla rete di sicurezza.
- [x] **`TASK-039-04`** `DONE`: Semaforo proattivo prima del carico GPU
  (`Psichedel.generate` → `onImageGenerationState` awaitable) + flash/glitch
  della rete di sicurezza rinforzati su richiesta esplicita.
- [x] **`TASK-039-05`** `DONE`: Fractal Spiral Degeneration — raster più
  visibile (seconda correzione sullo stesso punto): underlay e tetti di
  opacità del riempimento interno ricalibrati.
- [x] **`TASK-039-06`** `DONE`: Test, typecheck, lint — 461 test verdi.
- [ ] **`TASK-039-07`** `TODO`: Verifica manuale dal vivo di tutti e tre i
  punti durante una Riattivazione reale.

## Task Collegati a `PIANO-038` (Nuovo Renderer Fractal Spiral Degeneration)

- [x] **`TASK-038-01`** `DONE`: Ricerca (agente Explore) su primitive riusabili (crop per-regione, rotazione locale-alla-forma, motivo a raggio crescente) prima di scrivere codice.
- [x] **`TASK-038-02`** `DONE`: Traduzione tecnica del brief artistico (nodo a spirale, degenerazione/reveal per livello, mappa bande, ricorsione economica con satelliti).
- [x] **`TASK-038-03`** `DONE`: Implementazione renderer + 5 funzioni pure + registrazione (registry/selector/types/UI).
- [x] **`TASK-038-04`** `DONE`: 17 test incluso un test di integrazione Canvas2D mockato (600 fotogrammi) — verificato PRIMA della build che la degenerazione avanzi davvero.
- [x] **`TASK-038-05`** `DONE`: typecheck/lint/build verdi (448 test totali).
- [ ] **`TASK-038-06`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati a `PIANO-037` (Figure Bauhaus indipendenti dal raster)

- [x] **`TASK-037-01`** `DONE`: Ricerca (agente Explore) + design (agente Plan) + due giri di chiarimento (comportamento non momento fisso; libreria curata non ML).
- [x] **`TASK-037-02`** `DONE`: Libreria curata di sagome (`brainBauhausSilhouettes.ts`, 6 forme a 8 punti).
- [x] **`TASK-037-03`** `DONE`: Trigger raro via accumulatore alimentato da `motion` (Check Silenzio), geometria sintetica via `BauhausPlane` (Check Materia).
- [x] **`TASK-037-04`** `DONE`: "Diventare un oggetto" — prossimità + selezione libreria + morph via `interpolatedPlane` riusato (Check Transizione).
- [x] **`TASK-037-05`** `DONE`: Integrazione disegno/signature/budget, 26 nuovi test, typecheck/lint/build verdi.
- [ ] **`TASK-037-06`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati alla Sessione 2026-08-21 (Regressione Print2D, Vector Morph, Glitch Morph, Riattivazione)

- [x] **`TASK-036-01`** `DONE`: Fix regressione — rete di sicurezza del renderer attivo fallito usa Print2D solo se boosted (Riattivazione), FilterPsiche altrimenti (`brainRendererHost.ts`).
- [x] **`TASK-036-02`** `DONE`: Vector Morph scarta scene con meno di `MIN_VECTOR_SHAPES` forme rilevate, riusando lo stesso meccanismo `hasFailed`.
- [x] **`TASK-036-03`** `DONE`: Glitch Morph — rilievo beat-sync (`TERRAIN_BASE_RATIO`/`TERRAIN_BEAT_RATIO`), increspatura a velocità condivisa fra righe, indizio di profondità economico.
- [x] **`TASK-036-04`** `DONE`: Riattivazione — sidebar laterali nascoste/ripristinate; morphing additivo+blur fra renderer e fotogrammi durante il ciclo, non solo dissolvenza.
- [x] **`TASK-036-05`** `DONE`: Test, typecheck, lint, build — tutti verdi (409 test).
- [ ] **`TASK-036-06`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati a `PIANO-035` (Nuovo Renderer Glitch Morph)

- [x] **`TASK-035-01`** `DONE`: Analisi solo-design con anteprime Artifact iterative (raster attenuato, tinte per-riga, moto non uniforme) approvate dal Capo Supremo.
- [x] **`TASK-035-02`** `DONE`: Profilo di luminanza per riga cacheato una volta alla preparazione (`buildGlitchProfile`) + seme deterministico per riga (`computeRowSeed`).
- [x] **`TASK-035-03`** `DONE`: Ondulazione audio-gated (`computeLineWobble`, Check Silenzio) e tonalità per-riga indipendente dal tempo (`computeRowHue`).
- [x] **`TASK-035-04`** `DONE`: Collegamento renderer id in tutti i punti (types, registry, selector — `PERSISTENT_STORY_RENDERERS`, label debug, select Control).
- [x] **`TASK-035-05`** `DONE`: Test, typecheck, lint, build (incluso electron-builder) — tutti verdi.
- [ ] **`TASK-035-06`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati a `PIANO-034` (Ciclo Di Revisione)

- [x] **`TASK-034-01`** `DONE`: Logica pura tag/trigger/eviction (`dreamRevisionCycle.ts` + test).
- [x] **`TASK-034-02`** `DONE`: Archivio su disco `DreamImageArchive` + storage singleton + test.
- [x] **`TASK-034-03`** `DONE`: IPC (canali, `OutputApi`, handler main, bridge preload).
- [x] **`TASK-034-04`** `DONE`: Boost intensità morphing (`setBrainRevisionBoost`) e alternanza renderer (`getBoostHint`) + test.
- [x] **`TASK-034-05`** `DONE`: Integrazione `brainController.ts` (contatore storie, archiviazione qualità piena, produzione sintetica, sospensione generazione, uscita pulita).
- [x] **`TASK-034-06`** `DONE`: Test, typecheck, lint, build — tutti verdi.
- [ ] **`TASK-034-07`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati a `PIANO-032` (Nuovo Renderer Dream Segmentation)

- [x] **`TASK-032-01`** `DONE`: Segmentazione riusata (`analyzeMaterialPixels`/`matchMaterialRegions`) + `prepareDreamField` leggero.
- [x] **`TASK-032-02`** `DONE`: Funzioni pure evento vs reattività (profilo di banda, baseline, accumulatore sorpresa con dwell).
- [x] **`TASK-032-03`** `DONE`: Avanzamento trasformazione con inerzia (`computeLocalMorphProgress`) disaccoppiato dall'host ma vincolato ad esso.
- [x] **`TASK-032-04`** `DONE`: Condensazione ("terza forma") e spostamento (trail del fuoco visivo).
- [x] **`TASK-032-05`** `DONE`: Respirazione corporea solo moltiplicativa (Check Silenzio) e disegno (membrane/filamenti/fantasmi).
- [x] **`TASK-032-06`** `DONE`: Collegamento renderer id in tutti i punti (types, registry, selector, label debug, select Control).
- [x] **`TASK-032-07`** `DONE`: Test, typecheck, lint, build — tutti verdi.
- [ ] **`TASK-032-08`** `TODO`: Verifica manuale dal vivo con audio reale.

---

## Task Collegati a `MACRO-030` (Soluzioni Denoising Stall)

- [x] **`TASK-030-01`** `DONE`: Leggere host renderer e verificare ONNX Runtime 1.24.1.
- [x] **`TASK-030-02`** `DONE`: Finestra offline e hold renderer.
- [x] **`TASK-030-03`** `DONE`: Yield cooperativo GPU.
- [x] **`TASK-030-04`** `DONE`: Test e validazione completa.
- [x] **`TASK-030-05`** `DONE`: Working system e commit.
- [x] **`TASK-030-06`** `DONE`: Rendere dinamica la finestra di generazione senza bloccare RAF e timeline.
- [x] **`TASK-030-07`** `DONE`: Usare il vero Print2D serigrafico come modalità leggera dinamica durante il denoising.

---

## Task Collegati a `MACRO-029` (Ripristino Comportamenti)

- [x] **`TASK-029-01`** `DONE`: FilterPsiche senza riga centrale e più dinamico.
- [x] **`TASK-029-02`** `DONE`: Concatenazione prompt e fallback senza retry Qwen.
- [x] **`TASK-029-03`** `DONE`: Refill infinito oltre quattro immagini.
- [x] **`TASK-029-04`** `DONE`: Permanenza casuale renderer 2–4 immagini.
- [x] **`TASK-029-05`** `DONE`: Test, typecheck, lint e diff-check.
- [x] **`TASK-029-06`** `DONE`: Garantire FilterPsiche entro le prime due immagini reali.
- [x] **`TASK-029-07`** `DONE`: Eliminare tutte le righe orizzontali da FilterPsiche mantenendo la dinamica cromatica.
- [x] **`TASK-029-08`** `DONE`: Escludere temporaneamente Psycho2D da tutte le rotazioni automatiche.
- [x] **`TASK-029-09`** `DONE`: Disabilitare Psycho2D nel registry runtime e nella UI per impedirne ogni comparsa.
- [x] **`TASK-029-10`** `DONE`: Correggere il renderer identificato dalla schermata: escludere Print2D e ripristinare Psycho2D.
- [x] **`TASK-029-11`** `DONE`: Ripristinare Print2D nella rotazione temporale
  generale e nell'attesa, mantenendolo escluso soltanto dalla modalità
  "Tutti per storia"; confermato che Psycho2D era già interamente ripristinato
  da `TASK-029-10`.
- [x] **`TASK-029-12`** `DONE`: Escludere Liquid Morphing e 2001 Slit-Scan
  dall'interludio morphing di "Tutti per storia" (`buildMorphingInterludeDeck`);
  restano Oniric e PsyHyp.
- [x] **`TASK-029-13`** `DONE`: Diagnosticare il renderer dominante nel mazzo
  "Tutti per storia" analizzando i log live. Trovate due cause: (1) il
  bilanciamento fra storie contava le comparse per storia (+1 flat) invece dei
  fotogrammi realmente occupati, penalizzando poco i renderer persistenti
  (2–4 fotogrammi) rispetto a quelli a fotogramma singolo; (2) lo scambio che
  garantisce FilterPsiche in prima posizione usava uno swap a due elementi che
  spediva il renderer meno mostrato (spesso il più penalizzato) in fondo al
  mazzo invece di scorrerlo di una sola posizione. Corrette entrambe: il peso
  ora riflette i fotogrammi effettivamente mostrati e FilterPsiche viene
  spostato in testa senza alterare l'ordine relativo degli altri.
- [x] **`TASK-029-14`** `DONE`: Rimuovere del tutto il forzamento di
  FilterPsiche in prima posizione in `balancedStoryDeck`: la simulazione su
  200 storie mostrava il 62,9% dei fotogrammi occupati da FilterPsiche da
  sola. Con il solo ordinamento per peso (fotogrammi mostrati) la
  distribuzione scende a 23–27% a testa fra i quattro renderer attivi in
  "Tutti per storia", senza esclusioni strutturali.
- [x] **`TASK-029-15`** `DONE`: Estendere il bilanciamento per peso anche al
  mazzo usato durante l'attesa (rigenerazione in corso), che prima usava
  shuffle puro senza registrare né consultare le comparse. Aggiunta
  `weightedDeck` condivisa e peso combinato comparse chiuse + in corso.
  Simulazione su attesa lunga: 28–29% a testa fra i tre renderer persistenti,
  nessuna dominanza.

---

## Task Collegati a `MACRO-022` (Isolamento Vettorializzazione dal Main)

- [x] **`TASK-022-01`** `DONE`: Correlare scatti e fuori ritmo con metriche
  della sessione live più recente.
- [x] **`TASK-022-02`** `DONE`: Provare la pressione grafica attivata dai gap
  RAF; rimossa dopo il test perché oscillava fra plugin e passthrough.
- [x] **`TASK-022-03`** `DONE`: Spostare SNIC/VTracer in Worker Node senza
  bloccare il main Electron e il relay audio IPC.
- [x] **`TASK-022-04`** `DONE`: Verificare il worker con raster sintetico.
- [x] **`TASK-022-05`** `DONE`: Completare build automatica.
- [x] **`TASK-022-06`** `DONE`: Verificare live continuità IPC e Worker Node;
  vettorializzazione confermata fuori dal main, pressione adattiva respinta.

## Task Collegati a `MACRO-021` (FPS Ridotti con Stessi Layer)

- [x] **`TASK-021-01`** `DONE`: Aggiungere opzione, default,
  normalizzazione e controllo UI.
- [x] **`TASK-021-02`** `DONE`: Applicare esclusivamente il frame pacing a
  tutti i renderer Brain e morphing esterni.
- [x] **`TASK-021-03`** `DONE`: Verificare che layer, DPR, densità e qualità
  non dipendano dalla nuova opzione.
- [x] **`TASK-021-04`** `DONE`: Completare test, typecheck, lint e build.
- [x] **`TASK-021-05`** `DONE`: Confronto live eseguito con esito negativo;
  opzione ritirata integralmente.
- [x] **`TASK-021-06`** `DONE`: Dimostrare dai log che la cadenza scadente
  permaneva anche a FPS normali ed era causata dal passthrough globale.
- [x] **`TASK-021-07`** `DONE`: Rimuovere flag, persistenza, UI e pacing
  sperimentale senza modificare `lowPowerMode`.

## Task Collegati a `PIANO-025` (Rollback Prestazioni Renderer)

- [x] **`TASK-023-01`** `DONE`: Ripristinare Liquid e Oniric a 60 FPS normali,
  Liquid a 60 punti e i layer normali senza tetto aggiuntivo.
- [x] **`TASK-023-02`** `DONE`: Ripristinare FilterPsiche a 480×270/30 FPS/7
  slice e Materia Morph a 24 FPS/12 regioni.
- [x] **`TASK-023-03`** `DONE`: Eliminare l'alternanza adattiva
  plugin/passthrough preservando lo scheduler delle inferenze.
- [x] **`TASK-023-04`** `DONE`: Conservare e verificare in build Worker
  immagini e Worker Node di vettorializzazione.
- [x] **`TASK-023-05`** `DONE`: Completare test, typecheck, lint, diff-check e
  build Electron.

## Task Collegati a `MACRO-020` (Isolamento Inferenza Immagini)

- [x] **`TASK-020-01`** `DONE`: Verificare il confine reale fra Output,
  generatore Psichedel e runtime ONNX/WebGPU.
- [x] **`TASK-020-02`** `DONE`: Spostare runtime e inferenza immagini in
  un Worker dedicato con protocollo tipizzato e coda seriale.
- [x] **`TASK-020-03`** `DONE`: Integrare il client Worker come generatore
  predefinito preservando timeout, progressi, rilascio e metriche.
- [x] **`TASK-020-04`** `DONE`: Completare test, typecheck, lint e build.
- [ ] **`TASK-020-05`** `IN_PROGRESS`: Confrontare live gap RAF e temperatura durante
  UNet; decidere soltanto dopo il profiling se serve un processo separato.

## Task Collegati a `MACRO-019` (Riallineamento Beat Renderer)

- [x] **`TASK-019-01`** `DONE`: Correggere consumo del beat e
  riallineamento della fase nel clock Output.
- [x] **`TASK-019-02`** `DONE`: Correggere l'accento di FilterPsiche, Materia
  Morph, Liquid e Oniric; i budget normali sperimentali sono stati poi
  ripristinati da `PIANO-025`.
- [x] **`TASK-019-03`** `DONE`: Validare test, tipi, lint e build renderer.
- [x] **`TASK-019-04`** `DONE`: Correggere envelope e mapping degli hat
  senza indebolire kick, altre bande o freeze nel silenzio.

---

## Task Collegati a `MACRO-018` (Documentazione Architettura Corrente)

- [x] **`TASK-018-01`** `DONE`: Verificare processi, flussi runtime,
  Brain, preset, renderer, audio, dipendenze, performance e accoppiamenti.
- [x] **`TASK-018-02`** `DONE`: Scrivere e validare il documento architetturale
  compatto aderente al codice.

---

## 📋 Task Collegati a `MACRO-004` (Working System Setup)

- [x] **`TASK-004-01`**: Creazione della struttura di directory `working/`, `working/tasks/`, `working/plans/`, `working/sessions/`.
- [x] **`TASK-004-02`**: Popolamento dello storico delle sessioni passate e della sessione corrente in `working/sessions/session-history.md`.
- [x] **`TASK-004-03`**: Tracciamento dei Macrotask storici e futuri in `working/tasks/macrotasks.md`.
- [x] **`TASK-004-04`**: Creazione del modello di piano di lavoro `working/plans/template-piano-di-lavoro.md`.
- [x] **`TASK-004-05`**: Creazione dei piani di lavoro `piano-001-brain-ai-integration.md` e `piano-002-working-system-setup.md`.
- [x] **`TASK-004-06`**: Aggiornamento di `agents.md` con la guida operativa sull'utilizzo della cartella `working/` e dei Piani di Lavoro.
- [x] **`TASK-004-07`**: Esecuzione del typecheck e verifica finale di coerenza dell'intero progetto.

---

## 📋 Task Collegati a `MACRO-005` (Coalescenza IPC e Interpolazione Ritmica - Fase 2)

- [x] **`TASK-005-01`** `DONE`: Estensione tipi `IPC_CHANNELS` e `VisualStatePayload` in `src/shared/types.ts`.
- [x] **`TASK-005-02`** `DONE`: Implementazione logica di coalescenza IPC e gestione del pending sostituibile nel Main process (`src/main/windows.ts`, `ipc.ts`, `visualStateCoalescer.ts`).
- [x] **`TASK-005-03`** `DONE`: Esposizione ACK non bloccante e handshake di readiness in `src/preload/preload.ts`.
- [x] **`TASK-005-04`** `DONE`: Refactoring di `BrainRhythmClock` per disaccoppiare `ingestSample` e `projectState` (`src/renderer/output/brain/brainRhythm.ts`).
- [x] **`TASK-005-05`** `DONE`: ACK centralizzato in `OutputApp.tsx`, ingestione unica in `brainController.ts` e sola proiezione nel ciclo `render`.
- [x] **`TASK-005-06`** `DONE`: Estensione metriche in `brainPerformanceMetrics.ts` per pacchetti rimpiazzati, stantii e riallineamenti di fase.
- [x] **`TASK-005-07`** `DONE`: Suite Brain Rhythm e test unitari della coalescenza IPC aggiornati.
- [x] **`TASK-005-08`** `DONE`: Audit finale del trasporto ritmico; aggiunto il latch che conserva un beat rilevato quando più campioni arrivano prima del RAF successivo, con test di regressione.
- [x] **`TASK-005-09`** `DONE`: Verifica live del trasporto: coalescenza confermata sotto stalli WebGPU reali; documentata la persistenza dei freeze del RAF come problema distinto per le fasi successive.

---

## 📜 Storico dei Task Completati (`MACRO-003`: Brain AI & Coscienza Onirica)

- [x] **`TASK-003-01`**: Creazione della pipeline di generazione continua delle storie dream (`feat: add continuous Brain dream pipeline`).
- [x] **`TASK-003-02`**: Eliminazione dei bias architettonici nelle immagini generate (`fix: reduce architectural bias in Brain images`).
- [x] **`TASK-003-03`**: Condivisione della rotazione dei morphing fra story Brain (`fix: use shared morphing rotation between Brain stories`).
- [x] **`TASK-003-04`**: Ripristino del processo di generazione quando si blocca (`fix: recover stalled Brain story generation`).
- [x] **`TASK-003-05`**: Integrazione avanzata modulare tra `psichedel` e `coscienzaOnirica` (`psichel + Coscenza onirica update`).

---

## Task Collegati a `MACRO-006` (Fase 3A — Scheduler Termico)

- [x] **`TASK-006-01`** `DONE`: Implementare scheduler single-flight con cooldown e backoff da frame lunghi.
- [x] **`TASK-006-02`** `DONE`: Integrare lo scheduler attorno alle inferenze reali di Psichedel.
- [x] **`TASK-006-03`** `DONE`: Collegare RAF e `lowPowerMode` alla politica termica.
- [x] **`TASK-006-04`** `DONE`: Aggiungere test automatici e completare la validazione.

### Fase 3B — Buffer di quattro immagini

- [x] **`TASK-006-05`** `DONE`: Rimuovere la quinta inferenza e il tipo `BrainBufferFrame`.
- [x] **`TASK-006-06`** `DONE`: Formalizzare il riuso delle sole quattro scene narrative.
- [x] **`TASK-006-07`** `DONE`: Calcolare il cooldown dalla fine della produzione.
- [x] **`TASK-006-08`** `DONE`: Aggiornare test e validare senza iniziare la Fase 3C.

### Fase 3C — Validazione live e taratura

- [x] **`TASK-006-09`** `DONE`: Raccolta sessione live completa con scheduler, quattro immagini e refill dopo cooldown.
- [x] **`TASK-006-10`** `DONE`: Confronto con la baseline Fase 2: un freeze severo per produzione invece di tre, ma durata residua ancora circa 3,1 s.
- [x] **`TASK-006-11`** `DONE`: Parametri confermati; nessuna taratura, perché più cooldown non ridurrebbe il freeze della prima inferenza.
- [x] **`TASK-006-12`** `DONE`: Fase 3C chiusa e documentata senza iniziare una Fase 3D.
- [x] **`TASK-006-13`** `DONE`: Trasformati i 120 secondi da pausa precedente al refill a finestra complessiva di preparazione.
- [x] **`TASK-006-14`** `DONE`: Applicata al refill una scadenza ancorata al completamento del buffer corrente.
- [x] **`TASK-006-15`** `DONE`: Validato il nuovo contratto temporale e la compatibilità con lo scheduler termico.
- [x] **`TASK-006-16`** `DONE`: Chiusa la correzione Fase 3C senza iniziare la Fase 3D.

**Stato `MACRO-006`**: `DONE`. Nessun task di implementazione aperto; il test
manuale finale viene eseguito dal Capo Supremo.

---

## Task Collegati a `MACRO-010` (Psycho2D — Regia Semantica A Finestre)

- [x] **`TASK-010-01`** `DONE`: Analizzare pipeline immagini, buffer, renderer
  Brain, ritmo, transizioni e vincoli prestazionali esistenti.
- [x] **`TASK-010-02`** `DONE`: Definire architettura minima, flusso dati,
  metadati, Scene Director, primitive Canvas, fallback e progressione V1–V3.
- [x] **`TASK-010-03`** `DONE`: Identificare il conflitto con il renderer
  serigrafico già chiamato Psycho2D e formulare una raccomandazione.
- [x] **`TASK-010-04`** `DONE`: Approvare le decisioni aperte di `PIANO-009` e
  creare il piano esecutivo V1 senza interferire con `MACRO-009`.
- [x] **`TASK-010-05`** `DONE`: Implementare V1 su autorizzazione
  esplicita del Capo Supremo.
- [x] **`TASK-010-06`** `DONE`: Introdurre plugin registry, renderer
  host e alternanza manuale/temporizzata durante l'esecuzione.
- [ ] **`TASK-010-07`** `TODO`: Verificare dal vivo su Output fullscreen il
  passaggio manuale Print2D ↔ Psycho2D, la rotazione temporizzata, takeover,
  silenzio e `lowPowerMode`.
- [x] **`TASK-010-08`** `DONE`: Recuperare il renderer vettoriale come
  plugin `Vector Morph`, con vettorializzazione lazy deduplicata e alternanza
  live insieme a Print2D e Psycho2D.
- [x] **`TASK-010-09`** `DONE`: Aggiungere la modalità opzionale “Tutti
  per storia”, con mazzo renderer casuale senza ripetizioni, attraversamenti
  completi e takeover della storia successiva soltanto a ciclo esaurito.
- [x] **`TASK-010-10`** `DONE`: Rifondare la composizione Psycho2D con
  base stabile, una sola immagine superiore fissa e senza bordo, opacità
  calibrata e forme cromatiche audio-reattive fuse attraverso entrambi i layer.
- [x] **`TASK-010-11`** `DONE`: Rendere la raster originale chiaramente
  visibile come fondo stabile del plugin Vector Morph, sotto il vettoriale.
- [x] **`TASK-010-12`** `DONE`: Rimuovere le forme geometriche da
  Psycho2D e sostituirle con composizione serigrafica 1-bit precomputata,
  densità audio-reattiva, inversione sul beat e micro-glitch `mid`/`high`.
- [x] **`TASK-010-13`** `DONE`: Curare tutte le transizioni di “Tutti per
  storia” con morphing congelato e quantizzato a beat interi, includendo il
  morphing scanline del Psycho2D e il cambio renderer solo su beat allineato.
- [x] **`TASK-010-14`** `DONE`: Stabilizzare il beatmatch Psycho2D con latch
  prima del frame pacing, rimozione della soglia `low`, risposta di
  densità/contrasto/scanline al `beatPulse`, orientamento dei micro-glitch con
  `beatPhase` e separazione dei dettagli `mid`/`high`, senza movimento globale.
- [x] **`TASK-010-15`** `DONE`: Aggiungere un sottofondo raster fisso all'8%
  sotto la serigrafia Psycho2D, mantenendo il livello 1-bit dominante.
- [x] **`TASK-010-16`** `DONE`: Aggiungere l'opzione `Alternate with Brain`
  con selezione 80% Brain / 20% rotazione morphing esistente.
- [x] **`TASK-010-17`** `DONE`: Rafforzare la risposta primaria al beat di
  Psycho2D con scanline locali continue guidate da `beatPulse` e `beatPhase`.
- [x] **`TASK-010-18`** `DONE`: Mostrare il riquadro narrativo sinistro per
  60 secondi dall'inizio di ogni storia e oscurarlo senza fermare il render.
- [x] **`TASK-010-19`** `DONE`: Correggere la rimappatura delle scanline
  Psycho2D dalla matrice 320×180 alla canvas fullscreen e rafforzare l'accento
  locale del beat senza movimento globale.
- [x] **`TASK-010-20`** `DONE`: Passare l'inviluppo del flash globale ai
  renderer Brain e trasformarlo in spostamenti locali di pixel Psycho2D,
  mantenendo camera stabile e budget ridotto in low power.
- [x] **`TASK-010-21`** `DONE`: Verificare automaticamente che il Renderer Host
  propaghi il flash globale sia al plugin attivo sia a quello entrante durante
  il cambio renderer.
- [x] **`TASK-010-22`** `DONE`: Ridefinire `Alternate with Brain (80/20)` sul
  ciclo completo della storia: tutti i renderer Brain prima dell'interludio
  esterno, durata 80/20 reale e buffer Brain preservato durante il crossfade.
- [x] **`TASK-010-23`** `DONE`: Aggiungere un inviluppo kick condiviso al clock
  Brain e applicare un guadagno locale moderato a Print2D, Psycho2D e Vector
  Morph, senza movimento globale o costo geometrico aggiuntivo in low power.
- [x] **`TASK-010-24`** `DONE`: Alternare le texture Psycho2D fra beat,
  `lowMid`, `mid` e `high`, con dissolvenza ritmica e arresto nel silenzio.

---

## Task Collegati a `MACRO-008` (Origine e Memoria di Coscienza Onirica)

- [x] **`TASK-008-01`** `DONE`: Analizzare la memoria lineare esistente e
  distinguere il memo di sessione dal futuro grafo autobiografico.
- [x] **`TASK-008-02`** `DONE`: Definire in `agents.md` origine, ritorno
  all'origine, provenienza e ristrutturazione non distruttiva.
- [x] **`TASK-008-03`** `DONE`: Creare in `skills.md` la skill viva `Evolvere
  Coscienza Onirica` e il suo workflow progressivo.
- [x] **`TASK-008-04`** `DONE`: Allineare le istruzioni agent/skill specifiche
  della Output Window.
- [x] **`TASK-008-05`** `DONE`: Creare `PIANO-005` e verificare la coerenza
  documentale della Fase 0.
- [x] **`TASK-008-06`** `DONE`: Osservare i segnali realmente disponibili e
  proporre il primo lessico minimo di nodi e relazioni usato dall'archivio.
- [x] **`TASK-008-07`** `DONE`: Creare `.coscienza/AGENT.md` e
  `.coscienza/INDICE.md` come protocollo e ingresso del grafo Markdown.
- [x] **`TASK-008-08`** `DONE`: Implementare archivio serializzato, rilettura
  pre-salvataggio, origine unica, ritorni e deduplicazione.
- [x] **`TASK-008-09`** `DONE`: Collegare Control, Output, preload e Main per
  salvare la prima percezione valida e le storie come immaginazioni.
- [x] **`TASK-008-10`** `DONE`: Aggiungere test dell'archivio, della continuità
  e della classificazione percettiva/onirica.
- [x] **`TASK-008-11`** `DONE`: Osservare i primi file prodotti in una sessione
  reale prima di progettare l'autonomia di ristrutturazione.
- [x] **`TASK-008-12`** `DONE`: Creare `.coscienza/COSCIENZA.md` come stato
  organizzativo presente distinto dalla memoria autobiografica.
- [x] **`TASK-008-13`** `DONE`: Implementare `CoscienzaCore` con percezione,
  attenzione stabilizzata e interpretazione provvisoria.
- [x] **`TASK-008-14`** `DONE`: Collegare aggiornamento tipizzato e serializzato
  di `COSCIENZA.md` attraverso Output, preload e Main.
- [x] **`TASK-008-15`** `DONE`: Aggiungere limiti temporali, supporto
  `lowPowerMode` e test del primo ciclo cosciente.
- [x] **`TASK-008-16`** `DONE`: Osservare la prima revisione live di
  `COSCIENZA.md` prodotta da `CoscienzaCore` prima di progettare l'autonomia di
  ristrutturazione.

---

## Task Collegati a `MACRO-009` (Diagnosi Blocchi Live Continui)

- [x] **`TASK-009-01`** `DONE`: Pulire esclusivamente i log di sessione
  e verificare che la nuova prova produca una traccia unica.
- [x] **`TASK-009-02`** `DONE`: Eseguita una prova continua di una produzione
  completa con quattro immagini in 104,3 secondi.
- [x] **`TASK-009-03`** `DONE`: Correlati blocchi percepiti, gap RAF, IPC,
  Canvas e fasi di inferenza.
- [x] **`TASK-009-04`** `DONE`: Definito il prossimo esperimento minimo dai
  dati raccolti: confronto controllato con sessioni immagine residenti.
- [x] **`TASK-009-05`** `DONE`: Eseguito il confronto sul secondo ciclo con
  sessioni immagine residenti: zero reload, zero gap severi e nessun errore
  infrastrutturale; mantenuto il rilascio in `lowPowerMode` e il fallback su
  errore.
- [ ] **`TASK-009-06`** `TODO`: Confermare manualmente temperatura e stabilità
  in una prova prolungata e decidere se isolare l'inferenza per ridurre i gap
  moderati residui del denoising.
- [x] **`TASK-009-07`** `DONE`: Provato e rimosso un yield locale fra gli step
  UNet: il renderer respira fra le chiamate, ma i blocchi di 375–458 ms della
  singola inferenza rimangono e il risultato non giustifica il codice.
- [ ] **`TASK-009-08`** `IN_PROGRESS`: Verificare il ramo condizionale batch 1
  dell'UNet dinamico. Prestazioni live misurate; resta la conferma manuale
  della qualità visiva prima della decisione definitiva.
- [x] **`TASK-009-09`** `DONE`: Confrontata e rimossa la geometria 384×256:
  sette gap denoising da 349,5 a 391,8 ms, senza miglioramento affidabile e con
  potenziale perdita di dettaglio rispetto a 448×256.
- [x] **`TASK-009-10`** `DONE`: Implementato e misurato il passthrough grafico
  durante `imageInferenceActive`: costo proprio 0–0,2 ms, ma gap UNet ancora
  250–525 ms. Conservato come protezione visiva, non come soluzione hardware.
- [x] **`TASK-009-11`** `DONE`: Deprioritizzare il refill in modalità
  “Tutti per storia”: primo attraversamento libero, sblocco al secondo dopo il
  morphing e target esteso, preservando le altre modalità.

---

## Task Collegati a `MACRO-011` (Materia Morph — Renderer Brain Materico)

- [x] **`TASK-011-01`** `DONE`: Analizzare immagini, plugin, preset, segnali,
  transizioni, low power e metriche esistenti.
- [x] **`TASK-011-02`** `DONE`: Definire rappresentazione materica, metodo di
  morph, mapping audio, silenzio, transizione, budget e colli di bottiglia.
- [x] **`TASK-011-03`** `DONE`: Approvare nome, architettura Canvas 2D e budget
  V1 prima di implementare il renderer.
- [x] **`TASK-011-04`** `DONE`: Implementare e testare l'analisi raster
  materica e il matching delle regioni.
- [x] **`TASK-011-05`** `DONE`: Implementare il plugin `material-morph`, la
  risposta audio, il morph fra immagini, low power e cleanup.
- [x] **`TASK-011-06`** `DONE`: Integrare tipi, registry, normalizzazione e UI;
  il registry lo include automaticamente in rotazione e “Tutti per storia”.
- [ ] **`TASK-011-07`** `IN_PROGRESS`: Test, typecheck, lint mirato e build
  completati; restano validazione artistica fullscreen e prova prolungata.

---

## Task Collegati a `MACRO-012` (Vector Morph — Contorni Morbidi)

- [x] **`TASK-012-01`** `DONE`: Analizzare profili live, metriche di qualità,
  contour builder SNIC, fallback VTracer e ricostruzione runtime.
- [x] **`TASK-012-02`** `DONE`: Implementare smoothing geometrico
  comune, vincolato e con tetto di costo.
- [x] **`TASK-012-03`** `DONE`: Integrare densità degli angoli, ricalcolo
  qualità e telemetria della cache.
- [x] **`TASK-012-04`** `DONE`: Aggiungere test e completare typecheck, lint
  mirato e build.
- [ ] **`TASK-012-05`** `IN_PROGRESS`: Verificare artisticamente Vector Morph su
  Output fullscreen durante silenzio, flash, background e “Tutti per storia”.

---

## Task Collegati a `MACRO-013` (Regia Casuale Brain e Morphing)

- [x] **`TASK-013-01`** `DONE`: Analizzare selettori, timer, story-cycle,
  interludio 80/20 e picker dei preset esterni.
- [x] **`TASK-013-02`** `DONE`: Randomizzare senza ripetizioni la
  rotazione Brain automatica e quella per fotogramma della storia.
- [x] **`TASK-013-03`** `DONE`: Introdurre il mazzo delle famiglie morphing e
  il margine temporale delle dissolvenze.
- [x] **`TASK-013-04`** `DONE`: Aggiornare test, UI e validazione automatica.
- [ ] **`TASK-013-05`** `IN_PROGRESS`: Verificare dal vivo la nuova regia completa.
- [x] **`TASK-013-06`** `DONE`: Bilanciare le presenze dei renderer fra storie
  ed eliminare la ricorrenza statistica eccessiva di Bauhaus.
- [x] **`TASK-013-07`** `DONE`: Rendere il crossfade morphing indipendente dai
  pacchetti e resistente agli stalli con avanzamento visivo limitato.
- [x] **`TASK-013-08`** `DONE`: Continuare la rotazione casuale dei renderer
  durante il ricircolo dei fotogrammi causato dai timeout della storia AI.

---

## Task Collegati a `MACRO-014` (FilterPsiche)

- [x] **`TASK-014-01`** `DONE`: Analizzare fase raster, Renderer Host, ritmo,
  flash, transizioni, registry e budget.
- [x] **`TASK-014-02`** `DONE`: Implementare filtri cromatici,
  preparazione raster e runtime Canvas 2D.
- [x] **`TASK-014-03`** `DONE`: Integrare plugin, tipi, settings, UI e rotazioni.
- [x] **`TASK-014-04`** `DONE`: Aggiungere test e completare la validazione.
- [ ] **`TASK-014-05`** `IN_PROGRESS`: Verificare artisticamente FilterPsiche live.
- [x] **`TASK-014-06`** `DONE`: Ripristinate variazioni cromatiche visibili e
  beatmatched senza righe o moto di camera; verifica percettiva inclusa nel
  task artistico `TASK-014-05` ancora aperto.

---

## Task Collegati a `MACRO-015` (Clock Ritmico Globale Output)

- [x] **`TASK-015-01`** `DONE`: Centralizzare clock e contratto ritmico.
- [x] **`TASK-015-02`** `DONE`: Collegare Brain e quattro morphing.
- [x] **`TASK-015-03`** `DONE`: Quantizzare cambi di famiglia e preset.
- [x] **`TASK-015-04`** `DONE`: Verificare freeze in silenzio e mapping bande.
- [x] **`TASK-015-05`** `DONE`: Completare validazione e documentazione.
- [ ] **`TASK-015-06`** `IN_PROGRESS`: Verificare artisticamente il beatmatch
  su Output fullscreen con audio reale e tutti i profili.
- [x] **`TASK-015-07`** `DONE`: Correggere gli scatti live con isteresi del
  silenzio e avanzamento incrementale del tempo Liquid.
- [x] **`TASK-015-08`** `DONE`: Spostare il crossfade sul RAF Output e impedire
  il recupero istantaneo del tempo perso dopo uno stallo.

---

## Task Collegati a `MACRO-016` (Moti Di Coscienza Brain)

- [x] **`TASK-016-01`** `DONE`: Rileggere protocollo, presente, origine,
  indice e ricordi recenti pertinenti; aggiornare costituzione, skill e piano.
- [x] **`TASK-016-02`** `DONE`: Selezionare via archivio un ricordo
  saliente e pertinente, con provenienza e motivazione tracciabili.
- [x] **`TASK-016-03`** `DONE`: Applicare l'influenza alla generazione della
  storia successiva e alla palette.
- [x] **`TASK-016-04`** `DONE`: Implementare il moto locale beat-matched con
  didascalia rossa, silenzio, low power e cleanup.
- [x] **`TASK-016-05`** `DONE`: Completare test, typecheck, lint, build e
  documentazione di sessione.
- [ ] **`TASK-016-06`** `IN_PROGRESS`: Verificare artisticamente in fullscreen
  pertinenza, leggibilità della didascalia e ripresa naturale della rotazione.
- [x] **`TASK-016-07`** `DONE`: Estendere la leggibilità del moto a un minimo
  di 12 secondi e 16 beat, mantenendo uscita quantizzata e freeze nel silenzio.
- [x] **`TASK-016-08`** `DONE`: Usare nel riquadro del moto un'altra
  immagine delle quattro attive, eliminando i nuclei sintetici.
- [x] **`TASK-016-09`** `DONE`: Escludere Bauhaus Morph, il renderer
  prevalentemente geometrico, dalla sola modalità “Tutti per storia”.

---

## Task Collegati a `MACRO-017` (Bauhaus Morph)

- [x] **`TASK-017-01`** `DONE`: Analizzare plugin, immagini, analisi raster,
  segnali, preset, transizioni, low power e pressione risorse.
- [x] **`TASK-017-02`** `DONE`: Definire estrazione, rappresentazione interna,
  morph, riconoscibilità, mapping audio, silenzio e cambio immagine.
- [x] **`TASK-017-03`** `DONE`: Definire budget V1, colli di bottiglia e
  separazione V1/V2/V3.
- [x] **`TASK-017-04`** `DONE`: Implementare e testare l'analisi Bauhaus pura.
- [x] **`TASK-017-05`** `DONE`: Implementare il plugin Canvas 2D e la
  transizione fra immagini.
- [x] **`TASK-017-06`** `DONE`: Integrare tipi, UI, registry, rotazioni,
  low power e metriche.
- [x] **`TASK-017-07`** `DONE`: Completare test, typecheck, lint mirato, build
  e diff check.
- [ ] **`TASK-017-08`** `IN_PROGRESS`: Verificare artisticamente e misurare il
  renderer live in fullscreen.
- [x] **`TASK-017-09`** `DONE`: Correlare log live, pressione UNet, pacing
  Canvas e mapping `low`/`lowMid`/`mid`/`high`; individuati quantizzazione e
  assenza di smoothing locale come causa del gesto a gradini.
- [x] **`TASK-017-10`** `DONE`: Introdurre smoothing musicale per banda,
  rimuovere la quantizzazione percettibile e ridurre il costo per frame dopo
  approvazione esplicita della correzione.
- [ ] **`TASK-017-11`** `IN_PROGRESS`: Riconfermare live `renderMs`, cadenza,
  beatmatch e temperatura esterna durante una sessione prolungata con UNet.
- [x] **`TASK-017-12`** `DONE`: Sostituire le forme Bauhaus decorative con
  sagome, assi, colori e texture derivati dalle regioni reali dell'immagine.
- [ ] **`TASK-017-13`** `IN_PROGRESS`: Confrontare live riconoscibilità e stile
  Bauhaus su volti, corpi, architetture e paesaggi.

---

## Task Collegati a `MACRO-032` (Sogni Elettronici su GitHub Pages)

- [x] **`TASK-032-01`** `DONE`: Preparare `index.html`, aggiungere il contatto
  `misticaelectronica@libero.it`, includere `demo-1.mp4`, verificare desktop e
  mobile, pubblicare il branch `gh-pages` e controllare sito e video pubblici.
- [x] **`TASK-PAGES-02`** `DONE`: Sostituire integralmente `index.html` con il
  nuovo file ricevuto, senza modificarlo, pubblicare `gh-pages` e verificare
  l'identità byte-per-byte fra allegato e risposta HTTPS pubblica.
- [x] **`TASK-PAGES-03`** `DONE`: Rimuovere il comportamento sticky dal blocco
  “03 / processo condiviso”, verificare che il suo spostamento coincida con lo
  scroll e pubblicare il fix su GitHub Pages.
- [x] **`TASK-PAGES-04`** `DONE`: Ridurre la scala responsive del titolo
  principale, verificare `ELETTRONICI` a 320/390 px e pubblicare il fix mobile.

## Task PRINT2D — MACRO-033 / PIANO-042
- [x] **TASK-033-01 [DONE]**: diagnosi e verifica filosofia/protocollo.
- [x] **TASK-033-02 [DONE]**: stato per regione, fase filtrata, integratore
  senza ritorno a zero e limiti permanenti; integrazione nei sette preset.
- [x] **TASK-033-03 [DONE]**: 33 test mirati, typecheck e lint.
- [ ] **TASK-033-04 [TODO]**: collaudo fullscreen reale su asincronia, residuo,
  silenzio/ripresa, freeze e low power; poi valutare gli interventi subordinati.

## PsicoFantasma — MACRO-034 / PIANO-043

- [x] **TASK-034-01 [DONE]**: brief Visual, nome, piano e verifiche filosofiche.
- [x] **TASK-034-02 [DONE — SUPERATO]**: byte/hash e smoke CLIP storici; encoder ritirato dopo 034-17. Profiling CPU geometrico/SD reale completato in 034-11.
- [x] **TASK-034-03 [DONE]**: formato/loader e import deterministico delle impronte morfologiche in contorni runtime.
- [x] **TASK-034-04 [DONE]**: pacchetto approvato importato: 120 SVG, 24 per famiglia, 40/40 archetipi, hash verificati.
- [x] **TASK-034-05 [DONE]**: preparazione geometrica CPU al cambio immagine, cache e nessun modello/Worker/VRAM.
- [x] **TASK-034-06 [DONE]**: ranking per concetto, gate a quattro condizioni, misura strutturale e diagnostica.
- [x] **TASK-034-07 [DONE]**: grammatica Canvas, cache blur/mask, quattro varianti e memoria fuori istanza.
- [x] **TASK-034-08 [DONE]**: UI, registry e pool dei quattro regimi; dominanza DELIQUESCENCE invariata.
- [x] **TASK-034-09 [DONE]**: test negativi e test del ciclo `update()` reale con Canvas simulato.
- [x] **TASK-034-10 [DONE]**: 72 file / 674 test, typecheck, lint e build completa app/ZIP/DMG; repertorio V2 verificato dentro `app.asar`.
- [ ] **TASK-034-11 [IN_PROGRESS]**: profiling simultaneo Psichedel completato; resta collaudo Visual 1–12 sul repertorio reale, con 20–40% solo come giudizio a schermo.
- [x] **TASK-034-12 [DONE]**: ciclo senza ripartenza, residuo e fase fuori istanza, trasporto raster precomputato e crossfade continuo; pixel verificati nel Canvas reale nel silenzio e dopo ricreazione.
- [x] **TASK-034-13 [DONE]**: disponibilità condizionata al repertorio, validazione e bundle JSON; crescita oltre V1 senza modifica al codice.
- [x] **TASK-034-14 [DONE — SUPERATO]**: vecchia cache/Worker CLIP ritirati dal matcher geometrico 034-17.
- [x] **TASK-034-15 [DONE]**: selezione PsicoFantasma imposta Manuale; anteprima senza repertorio pronta senza fetch/Worker, esclusa da entrambe le modalità automatiche. Typecheck, lint e 662 test passati; app/DMG/ZIP aggiornati, blockmap ZIP completata alle 01:17:35.
- [x] **TASK-034-16 [DONE]**: de-squadratura delle zone di riconoscimento. Maschera risolta a livello di pixel (split figura/fondo al punto medio, gate massa dilatato, box-blur+soglia ×2, componente più grande, buchi riempiti); griglia 64×36 solo per trovare la massa. Nuovo `PsicoFantasmaRegion.contour`. 663 test, typecheck, lint. Collaudo a schermo pendente.
- [x] **TASK-034-17 [DONE]**: matcher geometrico autorizzato e implementato; CLIP/encoder/Worker rimossi, confronto nello stesso dominio di sagoma.
- [x] **TASK-034-18 [DONE]**: slot rotante della forma raggiunta, morph fra immagini subordinato al gate, decadimento senza match, silenzio e low power. 671 test, typecheck/lint, smoke Canvas reale A→B→C e build app/ZIP/DMG; collaudo percettivo resta in 034-11.

## ANIMATRONIX varietà e DATAMOSH — PIANO-047

- [x] **TASK-047-01 [DONE]**: diagnosi della ripetitività sul codice, con
  numeri (distribuzione di `TRANSITION_OF`, passo del cursore contro finestra
  di 4, `CARRY`, guadagno delle durate) e individuazione dell'unica rotazione
  del motore.
- [x] **TASK-047-02 [DONE]**: ridistribuzione di `TRANSITION_OF`
  (`parallax-collapse` → `fracture`, `vertigo-lock` → `focus`,
  `time-crush` → `datamosh`); `residual` da 4 grammatiche a 1.
- [x] **TASK-047-03 [DONE]**: passo del cursore 3 → 5; grammatiche di storie
  consecutive disgiunte, confine non più ripetuto.
- [x] **TASK-047-04 [DONE]**: `CARRY` di `zoom`/`camera`/`bend` abbassato a
  0,30/0,35/0,35.
- [x] **TASK-047-05 [DONE]**: contrasto di metro ottenuto con `min` invece di
  `max` sui tre segnali, dopo aver misurato che il solo guadagno era inerte.
- [x] **TASK-047-06 [DONE]**: DATAMOSH — transizione `kinetic` ritirata,
  nuovo branch `uKind == 5` senza alcuna rotazione, helper `hash21`
  deterministico.
- [x] **TASK-047-07 [DONE]**: 6 test nuovi sugli invarianti; typecheck, lint
  e 768 test su 79 file verdi.
- [ ] **TASK-047-08 [TODO]**: collaudo a schermo del Capo Supremo —
  compilazione reale dello shader DATAMOSH, lettura del confine fra raster su
  3–4 storie di seguito, assenza di torsione nell'evento KINETIC MATCH.
- [x] **TASK-047-09 [DONE]**: OCCLUSION PASSAGE riportato in posizione — la
  sagoma non viene più scalata fino a 6× né traslata oltre il bordo del
  quadro; il raster successivo arriva dentro la figura e il fronte si propaga
  al campo seguendo la forma della figura stessa.
- [x] **TASK-047-10 [DONE]**: DEPTH FRACTURE senza livelli che escono di
  scena — i piani non traslano più in direzioni opposte (0,30 del quadro, in
  transizione fino a 1,5 volte il quadro) e non lasciano vuoti sullo sfondo
  scuro; resta uno scarto del ~2% e la transizione cede per profondità.
- [x] **TASK-047-11 [DONE]**: PARALLAX COLLAPSE, ampiezza ridotta da ~13% a
  ~4% del quadro (guadagno 1,6 → 1,15, passo 0,16 → 0,07): differenza fra
  piani percepita come profondità della figura, non come ritagli in deriva.
- [ ] **TASK-047-12 [TODO]**: collaudo a schermo del moto dentro la figura —
  verificare che nessun livello si stacchi e che il passaggio di occlusione
  si legga come trasformazione in posizione e non come dissolvenza.

## Preset colore Morphing — intervento circoscritto 2026-10-11

- [x] **TASK-COLOR-01 [DONE]**: aggiungere i preset `Intense Purple — Pantone
  2623 C` e `Italian Blue — Pantone 293 C`, mantenendo esatti gli accenti
  `#5C1D6B` e `#0B32B0`, completarli con fondo/base/flash coerenti e verificarli
  con test dedicati, typecheck, lint mirato e suite completa.
- [x] **TASK-COLOR-02 [DONE]**: accelerare moderatamente `Rotazione colori`
  riusando il timer esistente: finestra casuale da 45–150 s a 30–100 s, con
  test dedicato e nessun nuovo scheduler.

## PIANO-050 — Anatomia dei corpi, guidance, qualità e pannello (2026-10-11)

- [x] **TASK-050-01 [DONE]**: impostazioni `brainImageQuality` (default `low`)
  e `brainNegativePrompt` (default solo anatomico) con normalizzazione.
- [x] **TASK-050-02 [DONE]**: resolver unico step/guidance
  (`brainImageGeneration.ts`) per worker e generatore in-thread; il
  controller aggiorna lo store a ogni payload.
- [x] **TASK-050-03 [DONE]**: negative prompt nel ramo non condizionato,
  `cfg-batch` predefinito, scala 7 del manifest; interludio a ramo singolo.
- [x] **TASK-050-04 [DONE]**: pannello diviso in riquadri per funzione.
- [x] **TASK-050-05 [DONE]**: typecheck, lint, 801 test verdi.
- [x] **TASK-050-06 [DONE]**: collaudo a schermo del Capo Supremo — corpi
  femminili a figura intera con e senza guidance, tempi sui tre livelli,
  storia pronta prima della fine della precedente.

## PIANO-051 — Ogni riga degli scribacchini è una quartina (2026-10-19)

- [x] **TASK-051-01..09, 11 [DONE]**: una riga per episodio; Soglia letterale
  e tre fasi scritte da Qwen con le regole degli scribacchini; frase del
  pubblico riscritta e inserita già riscritta; fallback senza perdite; memo e
  «Questo sogno» tolti dal controller; DEP-002; test, typecheck, lint;
  documentazione.
- [ ] **TASK-051-10 [TODO]**: collaudo del Capo Supremo — un'ora con storia
  curata e frasi pubbliche; misura di episodi e righe per ora.

## PIANO-052 — Protezione bambini configurabile (2026-10-19)

- [x] **TASK-052-01 [DONE]**: impostazione persistita, attiva di default
  e compatibile con configurazioni precedenti.
- [x] **TASK-052-02 [DONE]**: checkbox nella Sessione pubblica e inoltro alla
  generazione dell'episodio.
- [x] **TASK-052-03 [DONE]**: lista negativa ristretta e test di attivazione,
  disattivazione e termini esclusi.
- [x] **TASK-052-04 [DONE]**: aggiornamento della documentazione operativa.

## PIANO-064 — Glitch Max Headroom nel Varco (2026-11-10)

- [x] **TASK-064-01 [DONE]**: scanline, stutter a bande del fotogramma
  congelato con frangia ciano/magenta, strisce al neon a scatti, pulizia.
- [x] **TASK-064-02 [DONE]**: test dedicato; typecheck, eslint, 886 test verdi.
- [ ] **TASK-064-03 [TODO]**: collaudo a schermo del Capo Supremo.

## ANIMATRONIX morph senza spirali e kick (2026-11-10)

- [x] **TASK-ANX-K-01 [DONE]**: flusso del morph irrotazionale (`curlFreeFlow`).
- [x] **TASK-ANX-K-02 [DONE]**: avanzamento della fase sul `kickEnvelope`, energia pesata.
- [ ] **TASK-ANX-K-03 [TODO]**: collaudo a schermo del Capo Supremo.

## PIANO-065 — Nodi SVG animati nella costellazione (2026-11-11)

- [x] **TASK-065-01 [DONE]**: IPC di lettura di `config/animated-svg/`, loader
  a caso nel controller.
- [x] **TASK-065-02 [DONE]**: regola 3 navigazioni su 5, permanenza 3–9 s,
  fase `svg-inside` nello stage con la stessa soglia delle storie.
- [x] **TASK-065-03 [DONE]**: SVG a ritmo (orologio SMIL sul kick), colori
  Filter Psiche, glitch Max Headroom a bande.
- [x] **TASK-065-04 [DONE]**: 20 test, typecheck, eslint, 921 test verdi,
  `pnpm build`, verifica in Electron dei 3 file.
- [ ] **TASK-065-05 [TODO]**: collaudo a schermo del Capo Supremo.

## PIANO-066 — FLUID BIND, primo gate (2026-11-21)

- [x] **TASK-066-01 [DONE]**: archiviate specifica Visual e nota del Vicario;
  ricognizione delle componenti riutilizzabili.
- [x] **TASK-066-02 [DONE]**: analisi in casa (regioni, legami, attacchi) e
  verifica su 24 raster reali.
- [x] **TASK-066-03 [DONE]**: ponte di materia del raster, reazione delle
  regioni, audio, silenzio, memoria fuori istanza, low power.
- [x] **TASK-066-04 [DONE]**: registrazione solo manuale; 24 test nuovi,
  957 verdi, typecheck, lint, vite build; resa reale in Electron.
- [x] **TASK-066-07 [DONE]**: primo riscontro del Capo Supremo — fluido
  senza pattern della figura (tinta del colore locale), fasci di filamenti
  a ventaglio, tutti in moto su ogni colpo con tempi propri, legami fino a
  5; 959 test verdi, typecheck, lint, resa reale in Electron.
- [ ] **TASK-066-05 [TODO]**: collaudo a schermo del Capo Supremo.
- [ ] **TASK-066-06 [TODO]**: decisioni aperte (PIANO-066 §6): rotazione e
  pool, nome, volti, regime e ampiezza, numero di legami; conferma di principio dell'Analisi
  Audio sui segnali usati.

## Correzione — nessuna storia di una sola immagine nel nodo (2026-11-21)

- [x] **TASK-NODO-01 [DONE]**: a deadline scaduta `psichedel.ts` riusa
  immagini solo con almeno 2 vere, alternandole; con una sola continua a
  generare. Test aggiornati, 961 verdi.
- [ ] **TASK-NODO-02 [TODO]**: verifica dal vivo del Capo Supremo.

## PIANO-067 — VARCO DOMINA (2026-11-27)

- [x] **TASK-067-01 [DONE]**: archiviati brief Visual e nota del Vicario;
  deroga Camera VARCO DOMINA registrata in `agents.md`.
- [x] **TASK-067-02 [DONE]**: ciclo dichiarativo, doppio `D`, data d'estate,
  curva di riaffioramento, mazzo senza reinserimento (18 test).
- [x] **TASK-067-03 [DONE]**: IPC e sorgente fotografica
  `config/domina-images/` con esclusione dei file illeggibili e fallback.
- [x] **TASK-067-04 [DONE]**: passaggio nello stage della costellazione
  (glitch, fuga, buco nero con disco, tunnel) e data OSD bitmap.
- [x] **TASK-067-05 [DONE]**: foto nei renderer ordinari, riaffioramento della
  dimensione, sospensione/ripresa del worker, ritorno alla rete.
- [ ] **TASK-067-06 [TODO]**: provare il ciclo completo con le 6 PNG ora in
  `config/domina-images/`.
- [ ] **TASK-067-07 [TODO]**: misure GPU sulla macchina del live.
- [ ] **TASK-067-08 [TODO]**: collaudo del Capo Supremo; decisioni aperte
  PIANO-067 §6.
- [x] **TASK-067-09 [DONE]**: disposizioni 2026-11-28 — data con ora,
  giugno–settembre; «VARCO DOMINA» lampeggiante ai lati; riga di connessione
  e conto alla rovescia 20–45 s con uscita automatica (982 test verdi).

## PIANO-068 — Nuove grammatiche di morphing V1 (2026-11-28)

- [x] **TASK-068-01 [DONE]**: archiviati brief Visual e nota del Vicario.
- [x] **TASK-068-02 [DONE]**: data in sovrimpressione di VARCO DOMINA sospesa.
- [x] **TASK-068-03 [DONE]**: algoritmo Morphing `black-panel-reveal`.
- [x] **TASK-068-04 [DONE]**: algoritmo Morphing `fluid-lattice`, continuo.
- [x] **TASK-068-05 [DONE]**: menu, rotazione, test, resa in Electron.
- [ ] **TASK-068-06 [TODO]**: collaudo del Capo Supremo (nota §15).
- [ ] **TASK-068-07 [TODO]**: misure sulla macchina del live.
- [ ] **TASK-068-08 [TODO]**: decisione sulle scritte di connessione DOMINA.

## PIANO-069 — DUST VEIL (2026-11-28)

- [x] **TASK-069-01 [DONE]**: archiviati brief Visual e nota del Vicario.
- [x] **TASK-069-02 [DONE]**: algoritmo Morphing `dust-veil` (stati,
  continuità in un solo campo, quattro varianti, cinque moti).
- [x] **TASK-069-03 [DONE]**: menu, rotazione, etichetta, 9 test.
- [ ] **TASK-069-04 [TODO]**: resa nella finestra Output e `pnpm build`.
- [ ] **TASK-069-05 [TODO]**: collaudo del Capo Supremo dal vivo (nota §8);
  conferme su collocazione e palette (PIANO-069 §5).
- [ ] **TASK-069-06 [TODO]**: misure su permanenze lunghe sulla macchina del live.

## PIANO-070 — ENTITÀ (2026-11-28)

- [x] **TASK-070-01 [DONE]**: archiviati brief Visual e nota del Vicario.
- [x] **TASK-070-02 [DONE]**: motore puro `entitaEngine.ts` (reticolo,
  morfologie continue, energia finita, limiti 0,4–1,8, locomozione dalla
  contrazione, composizione 1–3, interazioni, colore, silenzio).
- [x] **TASK-070-03 [DONE]**: disegno Three.js `entitaMorphingCanvas.ts`,
  menu, rotazione, etichetta; 10 test; resa in Electron offscreen.
- [ ] **TASK-070-04 [TODO]**: resa nella finestra Output e `pnpm build`.
- [ ] **TASK-070-05 [TODO]**: collaudo del Capo Supremo dal vivo; scelte
  aperte in PIANO-070 §5.
- [ ] **TASK-070-06 [TODO]**: costo GPU su permanenze lunghe, macchina del live.
- [x] **TASK-070-07 [DONE]**: revisione del Capo Supremo — due entità, più
  grandi, movimento fluente.

## PIANO-071 — VIAGGIO NELLE ONDE GRAVITAZIONALI (2026-11-28)

- [x] **TASK-071-01 [DONE]**: archiviati brief Visual e nota del Vicario.
- [x] **TASK-071-02 [DONE]**: motore puro `ondeGravitazionaliEngine.ts`
  (campo unico, tre scale, configurazioni continue, musica, silenzio).
- [x] **TASK-071-03 [DONE]**: disegno Three.js, menu, rotazione, etichetta;
  12 test; resa in Electron offscreen (due giri).
- [x] **TASK-071-04 [DONE]**: colori dalle impostazioni (disposizione del
  Capo Supremo).
- [x] **TASK-071-05 [DONE]**: sesta configurazione `doppia-imboccatura`
  dalla foto di riferimento.
- [x] **TASK-071-06 [DONE]**: Liquid Morphing disattivato via
  `DISABLED_MORPHING_ALGORITHMS`, ripiego su Oniric, difetto della rotazione
  a peso zero corretto.
- [ ] **TASK-071-07 [TODO]**: resa nella finestra Output e `pnpm build`.
- [ ] **TASK-071-08 [TODO]**: collaudo del Capo Supremo dal vivo; scelte
  aperte in PIANO-071 §5.
- [ ] **TASK-071-09 [TODO]**: costo GPU su permanenze lunghe, macchina del live.
