# Registro Macrotask (`macrotasks.md`)

Questo file traccia le macro-funzionalità ed i moduli principali del progetto **Mistica Electronica Visual Reactive Screen**.

---

## 🟢 Macrotask Completati (Passati)

### `MACRO-032`: Sogni Elettronici su GitHub Pages
- **Descrizione**: pubblicare la pagina autonoma Sogni Elettronici con il video
  demo e il contatto ufficiale, mantenendola separata dal codice Electron.
- **Stato**: 🟢 COMPLETED — branch `gh-pages` pubblico e verificato via HTTPS
- **URL**: `https://misticaelectronica.github.io/visual-reactive-screen/`

### `MACRO-031`: Release Candidate 1
- **Descrizione**: consolidare il lavoro bio-percettivo, Varco e Riattivazione
  come `1.0.0-rc.1`, produrre la documentazione di rilascio e integrare su develop.
- **Stato**: 🟢 COMPLETED — merge locale su develop, validazione e pacchetti RC riusciti
- **Piano di Lavoro**: `working/plans/piano-041-release-candidate-rc1.md`

### `MACRO-030`: Soluzioni Denoising Stall
- **Descrizione**: Implementate la finestra di generazione offline e
  l'iniezione del wrapper di yield GPU approvate nel piano Antigravity.
- **Stato**: 🟢 COMPLETED — validazione automatica completa; prova live pendente
- **Piano di Lavoro**: `working/plans/piano-030-soluzioni-denoising-stall.md`

### `MACRO-029`: Ripristino Comportamenti Non Performance
- **Descrizione**: Ripristinati i sette comportamenti visuali e di continuità
  richiesti sul rollback sicuro, senza recuperare modifiche GPU o denoising.
- **Stato**: 🟢 COMPLETED — 50 file / 299 test, typecheck, lint e diff-check verdi
- **Piano di Lavoro**: `working/plans/piano-029-ripristino-comportamenti-non-performance.md`

### `MACRO-026`: Flusso Infinito Qwen+SD Live
- **Descrizione**: Esperimento di generazione continua immagini con Qwen+SD
  condividendo la GPU Electron con il compositore live. Include MACRO-027
  (FilterPsiche più presente) e MACRO-028 (flusso infinito + denoising
  cooperativo).
- **Moduli Coinvolti**: `brain/brainController.ts`, `brain/coscienzaOnirica.ts`,
  `brain/sd15OnnxWebGpu.ts`, `brain/brainStoryCycleRefill.ts`
- **Stato**: ⚪ ARCHIVED — rollback eseguito. Causa: Qwen monopolizza WebGPU
  9,6–17 s/step; 868 ms RAF stall, 22,6 s buco IPC, 5.211 pacchetti persi.
  Degenerazione semantica per loop autoreferenziale. Archivio: commit `8a88979`.
- **Piano di Lavoro**: `working/plans/piano-026-esperimento-causalita-narrativa-brain.md`,
  `working/plans/piano-028-flusso-infinito-e-denoising.md`

### `MACRO-023`: Rollback Prestazioni Renderer
- **Descrizione**: Ripristino dei budget visuali normali, rimozione della
  modalità FPS ridotti e della pressione grafica adattiva, mantenendo i Worker.
- **Moduli Coinvolti**: settings, UI e renderer Output/Brain
- **Stato**: 🟢 COMPLETED — validazione automatica completa; prova live pendente
- **Piano di Lavoro**: `working/plans/piano-025-rollback-prestazioni-renderer.md`

### `MACRO-022`: Isolamento Vettorializzazione dal Main
- **Descrizione**: SNIC/VTracer spostato in un Worker Node separato dal relay
  IPC. La protezione grafica adattiva provata insieme è stata rimossa.
- **Stato**: 🟢 COMPLETED — Worker confermato da log, smoke test e build
- **Piano di Lavoro**: `working/plans/piano-024-isolamento-vettorializzazione-main.md`

### `MACRO-021`: FPS Ridotti con Stessi Layer
- **Descrizione**: Esperimento di riduzione della sola cadenza dei renderer.
- **Stato**: ⚪ ARCHIVED — prova live negativa; implementazione rimossa
- **Piano di Lavoro**: `working/plans/piano-023-fps-ridotti-stessi-layer.md`

### `MACRO-018`: Documentazione Architettura Corrente
- **Descrizione**: Fotografia verificata dell'implementazione reale di Brain +
  Visual Reactive Screen: processi, flussi, preset, rendering, audio,
  dipendenze, performance e accoppiamenti.
- **Moduli Coinvolti**: intero runtime e `docs/`
- **Stato**: 🟢 COMPLETED
- **Piano di Lavoro**: `working/plans/piano-020-documentazione-architettura-corrente.md`

### `MACRO-001`: Architettura Base Electron & IPC Engine
- **Descrizione**: Realizzazione del processo Main Electron, della Control Window React, dell'Output Window fullscreen senza bordi, e dell'IPC bidirezionale con `backgroundThrottling: false`.
- **Moduli Coinvolti**: `src/main/`, `src/preload/`, `src/renderer/control/`, `src/renderer/output/`
- **Stato**: 🟢 COMPLETED

### `MACRO-002`: Motori di Morphing Visuale Canvas 2D
- **Descrizione**: Sviluppo degli algoritmi di rendering morphing reattivi all'audio:
  - Liquid Morphing (`morphingCanvas.ts`)
  - Oniric Morphing (`oniricMorphingCanvas.ts`)
  - PsyHyp Morphing (`psyHypMorphingCanvas.ts`)
  - 2001 Slit-Scan Morphing (`slitScanCanvas.ts`)
- **Moduli Coinvolti**: `src/renderer/output/`
- **Stato**: 🟢 COMPLETED

### `MACRO-003`: Brain AI Pipeline & Coscienza Onirica Integration
- **Descrizione**: Creazione del sistema di continuos dream via Worker AI, integrazione di `coscienzaOnirica.ts` e `psichedel.ts`, condivisione della rotazione dei morphing fra story Brain e riduzione del bias architettonico nelle immagini.
- **Moduli Coinvolti**: `src/renderer/output/brain/`, `src/shared/brain/`
- **Stato**: 🟢 COMPLETED (Commit: `caf80a2`, `6664868`, `af6e3b0`, `b47757b6`, `2e8aed2`)

### `MACRO-005`: Coalescenza IPC e Interpolazione Ritmica Locale (Fase 2)
- **Descrizione**: Coalescenza Main → Output con ACK, eliminazione del replay di stati audio e proiezione ritmica locale disaccoppiata dall'ingestione.
- **Moduli Coinvolti**: `src/main/`, `src/preload/`, `src/shared/`, `src/renderer/control/`, `src/renderer/output/brain/`
- **Stato**: 🟢 COMPLETED (verifica live manuale raccomandata)
- **Piano di Lavoro Riferimento**: `working/plans/piano-003-coalescenza-ipc-interpolazione-ritmica.md`

### `MACRO-006`: Ottimizzazione Performance Live & Low Power Tuning
- **Descrizione**: Scheduler termico single-flight, quattro immagini senza
  interludio, riuso del buffer e refill distribuito nella finestra di 120 s.
- **Moduli Coinvolti**: `src/main/`, `src/preload/`, `src/shared/brain/`,
  `src/renderer/control/`, `src/renderer/output/brain/`
- **Stato**: 🟢 COMPLETED — test manuale finale affidato al Capo Supremo
- **Piani di Lavoro**: `working/plans/piano-004-scheduler-termico-fase-3a.md`,
  `working/plans/piano-006-buffer-quattro-immagini-fase-3b.md`,
  `working/plans/piano-007-validazione-live-fase-3c.md`

---

## 🟡 Macrotask In Corso (Attivi)

### `MACRO-057`: BRAIN VOICE — METAMORPHOSIS
- **Descrizione**: la voce reale dal microfono trasformata dallo stato
  percettivo di Brain (CORPO, MATERIA, SPAZIO), modulo autonomo nella
  Control Window con ON/OFF manuale, microfono e uscita indipendenti.
- **Stato**: 🟡 IN PROGRESS — V1 consegnata (2026-11-30), misura di
  latenza reale, verifica routing e collaudo aperti.
- **Brief**: `team/briefs/brief-brain-voice-2026-11-30.md`,
  `team/briefs/nota-vicario-brain-voice-2026-11-30.md`
- **Piano di Lavoro**: `working/plans/piano-072-brain-voice.md`

### `MACRO-056`: VIAGGIO NELLE ONDE GRAVITAZIONALI
- **Descrizione**: nuovo algoritmo del Morphing (Three.js): un campo
  ondulatorio che è lo spazio attraversato, con strozzatura centrale, due ali,
  tre scale temporali e sei configurazioni continue (cinque del brief + una
  dalla foto). Colori dalle impostazioni. In sessione: Liquid Morphing
  disattivato con onore (non cancellato).
- **Stato**: 🟡 IN PROGRESS — V1 consegnata (2026-11-28), collaudo aperto.
- **Brief**: `team/briefs/brief-onde-gravitazionali-2026-11-28.md`,
  `team/briefs/nota-vicario-onde-gravitazionali-2026-11-28.md`
- **Piano di Lavoro**: `working/plans/piano-071-onde-gravitazionali.md`

### `MACRO-055`: ENTITÀ
- **Descrizione**: nuovo algoritmo del Morphing (Three.js). Da una a tre
  entità energetiche il cui corpo è un reticolo 3D di punti luminosi; si
  muovono attraverso la propria metamorfosi, con energia finita ed
  estensione fra il 40% e il 180%.
- **Stato**: 🟡 IN PROGRESS — V1 consegnata (2026-11-28), collaudo aperto.
- **Brief**: `team/briefs/brief-entita-2026-11-28.md`,
  `team/briefs/nota-vicario-entita-2026-11-28.md`
- **Piano di Lavoro**: `working/plans/piano-070-entita.md`

### `MACRO-054`: DUST VEIL
- **Descrizione**: nuovo algoritmo del Morphing — materia granulare-luminosa
  in masse oblique sul nero, quattro stati continui, quattro varianti.
- **Stato**: 🟡 IN PROGRESS — V1 consegnata (2026-11-28), collaudo aperto.
- **Brief**: `team/briefs/brief-dust-veil-2026-11-28.md`,
  `team/briefs/nota-vicario-dust-veil-2026-11-28.md`
- **Piano di Lavoro**: `working/plans/piano-069-dust-veil.md`

### `MACRO-053`: Nuove grammatiche di morphing
- **Descrizione**: sei grammatiche Visual come algoritmi del Morphing; V1
  Black Panel Reveal e Fluid Lattice Morph, V2 Signal Slice e Lumen Memory
  Bleed, V3 Thermal Edge Bloom, Occlusion Void e micro-sequenze.
- **Stato**: 🟡 IN PROGRESS — V1 consegnata (2026-11-28), collaudo aperto.
- **Brief**: `team/briefs/brief-nuove-grammatiche-morphing-2026-11-28.md`,
  `team/briefs/nota-vicario-nuove-grammatiche-morphing-2026-11-28.md`
- **Piano di Lavoro**: `working/plans/piano-068-nuove-grammatiche-morphing.md`

### `MACRO-052`: VARCO DOMINA — attraversamento e dimensione della memoria
- **Descrizione**: doppio `D` apre un viaggio (glitch, rete, fuga, buco
  nero, tunnel, data VHS) verso fotografie reali di `config/domina-images/`
  che riaffiorano attraverso i renderer ordinari; doppio `D` riporta alla
  rete neurale.
- **Stato**: 🟡 IN PROGRESS — prima consegna (2026-11-27), collaudo aperto.
- **Brief**: `team/briefs/brief-varco-domina-2026-11-27.md`,
  `team/briefs/nota-vicario-varco-domina-2026-11-27.md`
- **Piano di Lavoro**: `working/plans/piano-067-varco-domina.md`

### `MACRO-051`: FLUID BIND — connessioni fluide fra le forme del raster
- **Descrizione**: nuovo renderer Brain in cui le regioni del raster si
  collegano con materia fluida nata dai loro bordi, a musica; primo gate
  tecnico e percettivo disposto dal Vicario.
- **Stato**: 🟡 IN PROGRESS — prototipo consegnato (solo manuale), rivisto
  dopo il primo riscontro del Capo Supremo (fasci, tempi diversi, materia
  senza pattern); collaudo a schermo da eseguire.
- **Brief**: `team/briefs/brief-fluid-bind-2026-11-21.md`,
  `team/briefs/nota-vicario-avvio-fluid-bind-2026-11-21.md`
- **Piano di Lavoro**: `working/plans/piano-066-fluid-bind.md`

### `MACRO-050`: Nodi con animazione precostituita in STORY CONSTELLATION
- **Descrizione**: in 3 navigazioni su 5 la camera entra in un nodo che anima
  uno degli SVG di `config/animated-svg/` per 3–9 s, a ritmo, con filtri
  Filter Psiche e glitch Max Headroom.
- **Stato**: 🟡 IN PROGRESS — implementato; collaudo a schermo da eseguire.
- **Piano di Lavoro**: `working/plans/piano-065-nodi-svg-animati.md`

### `MACRO-049`: Glitch Max Headroom nel Varco Percettivo
- **Descrizione**: stutter a bande, frangia RGB, scanline e strisce al neon
  dentro i glitch che coprono le storie (Varco), stesso inviluppo.
- **Stato**: 🟡 IN PROGRESS — implementato; collaudo a schermo da eseguire.
- **Piano di Lavoro**: `working/plans/piano-064-varco-max-headroom.md`

### `MACRO-048`: Seconda passata sui volti
- **Descrizione**: img2img locale sui volti rilevati, per evitare volti
  deformati nei raster Brain.
- **Stato**: 🟡 IN PROGRESS — integrata nel worker; collaudo dal vivo da
  eseguire.
- **Piano di Lavoro**: `working/plans/piano-063-seconda-passata-volti.md`

### `MACRO-047`: CUT-OUT — animazione per elementi separati
- **Descrizione**: renderer Brain che scompone il raster in pochi elementi e
  li muove poco, uno alla volta, su eventi musicali, con lunghi tratti fermi.
- **Stato**: 🟡 IN PROGRESS — implementato; collaudo a schermo e decisione
  sul limite della segmentazione (A/B/C) da eseguire.
- **Brief**: `team/briefs/brief-cut-out-animation-2026-11-10.md`
- **Piano di Lavoro**: `working/plans/piano-062-cut-out-animation.md`

### `MACRO-046`: STORY CONSTELLATION
- **Descrizione**: rete 3D di nodi-storia (Three.js, baseline
  `webgl_buffergeometry_drawrange`) fra una storia e l'altra e all'avvio;
  colori e pulse a ritmo, poi target, navigazione camera, apertura e ritorno.
- **Stato**: 🟡 IN PROGRESS — fase 1 (colori e pulse) implementata, collaudo
  a schermo da eseguire.
- **Brief**: `team/briefs/brief-story-constellation-2026-11-06.md`
- **Piano di Lavoro**: `working/plans/piano-061-story-constellation.md`

### `MACRO-036`: Contesto delle quattro immagini
- **Stato**: IN PROGRESS — pipeline Visual Plan/invariante/qualità per fase
  reintegrata (PIANO-046); collaudo visivo reale sui raster e confronto
  risoluzione 512×512 ancora da eseguire dal vivo.
- **Piani**: `working/plans/piano-045-contesto-quattro-immagini.md`,
  `working/plans/piano-046-visual-plan-quattro-fasi.md`.
- **Evidenza**: `working/validation/piano-045/README.md`, quattro raster finali
  e confronti reali Electron/WebGPU (PIANO-045). Nessun cambio di guidance
  mode live.


### `MACRO-035`: Regime Audio Sperimentale
- **Descrizione**: costruire e confrontare un percorso Audio separato basato
  su entrainment e costrizione motoria, mantenendo congelata la baseline.
- **Stato**: 🟡 IN PROGRESS — impianto A/B e prima memoria runtime experimental
  completi; C03>C04 e C06>C04 verificati sulla prima rappresentazione della
  costrizione. Visual ancora scollegato. L'assestamento discriminante resta
  aperto: `test-1.mp3` conserva ricorrenza inter-ciclo alta e non è stata
  promossa alcuna classificazione finale.
- **Piano di Lavoro**: `working/plans/piano-044-regime-audio-sperimentale.md`

### `MACRO-034`: PsicoFantasma
- **Stato**: IN PROGRESS — matcher, persistenza e repertorio V2 da 120 sagome integrati; profiling simultaneo Psichedel completato. Resta il collaudo Visual 1–12 a schermo. CLIP ritirato.
- **Piano**: `working/plans/piano-043-psicofantasma.md`.
- **Priorità**: rotazione normale; nessuno slittamento DELIQUESCENCE.
- **Prova manuale**: PsicoFantasma selezionabile dall'elenco; con il
  repertorio approvato partecipa anche ai cicli automatici ammessi.


> **Chiusura registro (Consigliere, 2026-09-07):** gli otto piani renderer
> (Psycho2D, Materia Morph, Vector Morph, FilterPsiche, Bauhaus Morph, Dream
> Segmentation, Glitch Morph, Fractal Spiral Degeneration) sono marcati
> **implementati**. Nessuna campagna di collaudo unica: otto grammatiche
> giudicate nella stessa sessione non producono diagnosi. Si riaprono
> singolarmente quando qualcosa non va. Restano davvero attivi: `MACRO-009`
> e `MACRO-020` (blocco prestazioni), `MACRO-033` (Print2D, PIANO-042/039),
> PIANO-040 (bootstrap lungo ancora aperto). `MACRO-008`/PIANO-005
> parcheggiato.

### `MACRO-020`: Isolamento Inferenza Immagini
- **Descrizione**: Spostare caricamento e inferenza ONNX/WebGPU di Psichedel
  fuori dal thread JavaScript dell'Output, consegnando al renderer raster pronti.
- **Stato**: 🟡 IN PROGRESS — isolamento e build completati; profiling live
  comparativo pendente
- **Piano di Lavoro**: `working/plans/piano-022-isolamento-inferenza-immagini.md`

### `MACRO-019`: Riallineamento Beat Renderer
- **Descrizione**: Correggere clock, fronte d'attacco e budget dei renderer
  FilterPsiche, Materia Morph, Liquid e Oniric che risultano fuori tempo.
- **Stato**: 🟡 IN PROGRESS — correzione e validazione automatica completate;
  conferma percettiva fullscreen pendente
- **Piano di Lavoro**: `working/plans/piano-021-riallineamento-beat-renderer.md`

### `MACRO-017`: Bauhaus Morph — Renderer Brain Pittorico
- **Descrizione**: Tradurre progressivamente il raster di Coscienza Onirica in
  una composizione Bauhaus derivata da masse, piani, bordi, assi, spazio
  negativo e palette della sorgente.
- **Stato**: 🟢 IMPLEMENTATO (Consigliere, 2026-09-07) — V1 implementata e
  validata automaticamente. Si riapre singolarmente se qualcosa non va.
- **Piano di Lavoro**: `working/plans/piano-019-bauhaus-morph-brain.md`

### `MACRO-016`: Moti Di Coscienza Brain
- **Descrizione**: Trasformare ricordi salienti e pertinenti in brevi influenze
  dichiarate su storia, forme e colori, mostrate localmente e concluse sul beat
  prima della normale ripresa Brain.
- **Stato**: 🟡 IN PROGRESS — implementazione automatica completata; prova
  artistica fullscreen pendente
- **Piano di Lavoro**: `working/plans/piano-018-moti-di-coscienza.md`

### `MACRO-015`: Clock Ritmico Globale Output
- **Descrizione**: Unificare fase, pulse, kick e transienti nell'Output,
  quantizzare la regia e arrestare l'avanzamento geometrico in silenzio.
- **Stato**: 🟡 IN PROGRESS — implementazione automatica completata; resta prova live
- **Piano di Lavoro**: `working/plans/piano-017-clock-ritmico-globale-output.md`

### `MACRO-009`: Diagnosi Blocchi Live Continui
- **Descrizione**: Nuova baseline diagnostica con log pulito per correlare i
  blocchi percepiti con RAF Output, Canvas, IPC e inferenza WebGPU.
- **Fase completata più recente**: test batch UNet 1 a 448×256 e prova negativa
  della geometria 384×256, rimossa dopo il confronto live.
- **Prossima fase**: implementazione e prova live del passthrough grafico
  ultra-leggero durante il denoising; rollback se i gap restano oltre 150 ms.
- **Stato**: 🟡 IN PROGRESS — confermato attivo dal Capo Supremo (2026-09-07),
  parte del blocco prestazioni ancora aperto insieme a `MACRO-020`.
- **Piano di Lavoro**: `working/plans/piano-008-diagnosi-blocchi-live.md`
  e `working/plans/piano-010-modalita-grafica-ultra-leggera-denoising.md`

### `MACRO-008`: Origine, Memoria e Grafo di Coscienza Onirica
- **Descrizione**: Far emergere la memoria autobiografica di Coscienza Onirica
  dalla prima percezione valida, costruendo nel tempo un grafo revisionabile dei
  ricordi e delle loro relazioni. La Fase 0 definisce soltanto la costituzione
  minima in agente e skill; non introduce ancora persistenza runtime.
- **Fase completata più recente**: Fase 2B — `COSCIENZA.md` e primo ciclo
  percettivo con attenzione stabile e interpretazione provvisoria.
- **Prossima fase**: studiare la prima revisione live del presente, ora
  osservata, e decidere come far emergere continuità e nuove domande senza
  anticipare identità o autonomia. Solo dopo valutare la Fase 3 con
  provenienza, limiti e rollback.
- **Stato**: ⏸️ PARCHEGGIATO (Consigliere, 2026-09-07) — la ristrutturazione
  autonoma del grafo richiede una decisione esplicita non ancora presa. Si
  riapre solo con quella decisione.
- **Piano di Lavoro Riferimento**: `working/plans/piano-005-coscienza-onirica-origine-memoria.md`

## 🟡 Macrotask In Corso — Psycho2D

### `MACRO-010`: Psycho2D — Regia Semantica A Finestre
- **Descrizione**: Estendere la vita delle immagini di Coscienza Onirica con
  composizioni Canvas 2D/2.5D a finestre, crop e takeover guidati da metadati
  semantici minimi, separando Director e runtime grafico.
- **Stato**: 🟢 IMPLEMENTATO (Consigliere, 2026-09-07) — V1 e alternanza
  texture per banda in scena. Si riapre singolarmente se qualcosa non va.
- **Piano di Lavoro**: `working/plans/piano-009-psycho2d-regia-semantica.md`

### `MACRO-011`: Materia Morph — Renderer Brain Materico
- **Descrizione**: Nuovo plugin Brain Canvas 2D che trasforma i raster di
  Coscienza Onirica mediante regioni, pigmento, densità, bordi, membrane,
  erosione e sedimentazione, preservando soggetto e camera stabile.
- **Stato**: 🟢 IMPLEMENTATO (Consigliere, 2026-09-07) — V1 in scena. Si
  riapre singolarmente se qualcosa non va.
- **Piano di Lavoro**: `working/plans/piano-013-materia-morph-brain.md`

### `MACRO-012`: Vector Morph — Contorni Morbidi
- **Descrizione**: Correggere l'eccesso di spigoli del renderer vettoriale con
  una finitura geometrica comune a SNIC e VTracer, metriche di densità degli
  angoli e budget una tantum prima della cache.
- **Stato**: 🟢 IMPLEMENTATO (Consigliere, 2026-09-07) — implementazione e
  validazione automatica complete. Si riapre singolarmente se qualcosa non va.
- **Piano di Lavoro**: `working/plans/piano-014-vector-morph-contorni-morbidi.md`

### `MACRO-013`: Regia Casuale Brain e Morphing
- **Descrizione**: Distribuire casualmente i renderer sui fotogrammi di “Tutti
  per storia”, randomizzare la rotazione automatica e impedire che gli
  interludi esterni ripetano sempre famiglia o preset.
- **Stato**: 🟡 IN PROGRESS — implementazione automatica completata;
  validazione live pendente
- **Piano di Lavoro**: `working/plans/piano-015-regia-casuale-brain-morphing.md`

### `MACRO-014`: FilterPsiche — Renderer Brain Cromatico
- **Descrizione**: Nuovo plugin raster con inversioni, solarizzazioni, duotoni,
  flash e filtri psichedelici beat-matched, integrato nelle rotazioni Brain.
- **Stato**: 🟢 IMPLEMENTATO (Consigliere, 2026-09-07) — implementazione e
  test completi. Si riapre singolarmente se qualcosa non va.
- **Piano di Lavoro**: `working/plans/piano-016-filter-psiche-brain.md`

### `MACRO-038`: Anatomia dei corpi nei raster Brain
- **Descrizione**: guidance riattivata con negative prompt anatomico,
  livelli di qualità low/mid/high da pannello, pannello di controllo
  riordinato.
- **Stato**: ✅ DONE (2026-10-11) — collaudo superato, rilasciato in 1.0.0-rc.10.
- **Piano di Lavoro**: `working/plans/piano-050-anatomia-guidance-qualita-pannello.md`

## ⚪ Macrotask Pianificati (Futuri)

### `MACRO-045`: Diagnostica della decompressione experimental
- **Descrizione**: capire quali osservabili distinguono una struttura che si
  ripete da una che continua a trattenere il corpo; solo diagnostica, su
  autorizzazione dell'Analisi Audio.
- **Stato**: 🟡 IN_PROGRESS — Fasi 1 (marcature e replay) e 2 (gain sweep)
  completate; Fase 3 da avviare.
- **Piano di Lavoro**: `working/plans/piano-059-diagnostica-decompressione-experimental.md`

### `MACRO-044`: Direttive a Qwen per Metamorfosi, Condensazione ed Eco
- **Descrizione**: le tre fasi scritte da Qwen seguono le definizioni del
  Capo Supremo; la Soglia resta la riga degli scribacchini; correzione dei
  difetti misurati nei log (brief ricopiato, soggetto che cambia).
- **Stato**: 🟡 IN_PROGRESS — Fase 0 (pulizia del workflow) completata;
  D1–D5 attendono approvazione.
- **Piano di Lavoro**: `working/plans/piano-058-direttive-qwen-fasi-oniriche.md`

### `MACRO-043`: Vector Morph — conformità al Protocollo e budget
- **Descrizione**: togliere da Vector Morph camera, eco a quadro intero, fasi
  a orologio e moto nel silenzio; allineare la vettorializzazione al budget
  del renderer, perché le forme si muovano davvero.
- **Stato**: 🟡 IN_PROGRESS — PIANO-060 (contorni a livello di oggetto)
  implementato, collaudo a schermo da eseguire; PIANO-057 (moto) in bozza,
  attende approvazione.
- **Piano di Lavoro**: `working/plans/piano-057-vector-morph-conformita-e-budget.md`,
  `working/plans/piano-060-vector-morph-contorni-oggetto.md`

### `MACRO-042`: ANIMATRONIX senza morphing a spirale
- **Descrizione**: togliere il vortice ancora visibile nei passaggi di
  ANIMATRONIX, rimuovendo il morph a flusso e riusando la riserva radiale.
- **Stato**: ⚪ PLANNED — piano in bozza, attende approvazione.
- **Piano di Lavoro**: `working/plans/piano-056-animatronix-senza-vortici.md`

### `MACRO-041`: Nessun italiano nella generazione delle storie
- **Descrizione**: con base curata in inglese, storie, prompt immagine e
  continuità restano in inglese; tolti dal percorso «Questo sogno» gli innesti
  italiani che sprecano Qwen, traduttore e raster.
- **Stato**: ⚪ PLANNED — piano in bozza, attende approvazione.
- **Piano di Lavoro**: `working/plans/piano-055-storia-solo-inglese.md`

### `MACRO-040`: Riattivazione semplice e oblio progressivo
- **Descrizione**: Riattivazione semplificata e limitata; più una storia è
  lontana meno raster porta (3, 2, poi sempre 1), conservando i più
  significativi per fase onirica; nessuna storia sparisce del tutto.
- **Stato**: ⚪ PLANNED — piano in bozza, attende approvazione.
- **Piano di Lavoro**: `working/plans/piano-054-riattivazione-breve-oblio-progressivo.md`

### `MACRO-039`: Ogni riga degli scribacchini è una quartina
- **Descrizione**: righe curate usate direttamente come prompt raster (una
  riga, un fotogramma); Qwen riscrive solo le frasi della Sessione pubblica
  con le regole degli scribacchini, prima di scriverle in `brainPhrases.txt`.
- **Stato**: 🟢 IMPLEMENTATO (2026-10-19) — collaudo aperto.
- **Piano di Lavoro**: `working/plans/piano-051-righe-scribacchini-come-immagini.md`
- **Estensione**: PIANO-052 — protezione bambini presso scene esplicite
  configurabile da pannello, attiva di default.
- **Estensione completata**: PIANO-053 — vecchio ripristino testuale
  dismesso; nuovo interruttore d'emergenza che salta l'inferenza dei frame
  espliciti; libertà totale quando è spento; protezione bambini indipendente
  e limitata agli episodi della Sessione pubblica.

### `MACRO-037`: DMX Color Controller
- **Descrizione**: attuatore cromatico autonomo per luci DMX (USB-DMX → 4 PAR
  nella prima configurazione), indipendente da Brain e Morphing, con API di
  alto livello, ownership dei producer, failure isolation e pannello manuale.
- **Stato**: 🟡 IN PROGRESS — controller collaudato dal vivo (2026-10-11);
  integrazione Brain/Morphing pianificata in PIANO-049.
- **Brief**: `team/briefs/brief-dmx-color-controller-2026-10-10.md`
- **Piano di Lavoro**: `working/plans/piano-048-dmx-color-controller.md`
- **Piano integrazione producer**: `working/plans/piano-049-dmx-producer-brain-morphing.md` (BOZZA)

### `MACRO-007`: Preset Manager Avanzato & Snapshot Export
- **Descrizione**: Espansione del salvataggio dei preset colore/morphing e possibilità di importare/esportare profili live personalizzati.
- **Stato**: ⚪ PLANNED

## `MACRO-033`: PRINT2D — stato e memoria per regione
- **Stato**: IN PROGRESS — implementazione e validazione automatica completate;
  collaudo percettivo fullscreen pendente.
- **Piano**: `working/plans/piano-042-print2d-stato-regioni.md`.
- Correzione strutturale mirata, estensione di PIANO-039; nessun intervento sul Varco.
