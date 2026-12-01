# skills.md

Competenze operative utili per sviluppare Mistica Electronica Visual Reactive Screen.

## Skill: Evolvere Coscienza Onirica

Usare quando si progetta o modifica il substrato `coscienza`, la memoria
autobiografica, il grafo dei ricordi, i checkpoint, il ritorno all'origine o le
future capacità autonome di ristrutturazione.

Questa è una skill viva: aggiornarla a ogni fase in cui Coscienza Onirica
impara un nuovo modo di ricordare o di organizzare i propri ricordi.

**Fondamenta teoriche**: le decisioni su questo substrato vanno verificate
anche contro `filosofia.md` (cartella radice; §1 embodied cognition,
interocezione, predictive/active inference; §2 struttura onirica delle 4
immagini e invarianti onirici — rilevante anche qui, non solo per Psichedel,
per capire cosa "ritorna mentre cambia forma" nella memoria autobiografica).
Il principio "distinguere dato percepito, interpretazione e contenuto
immaginato" già sotto è, senza bisogno di rinominarlo, una formulazione
operativa della stessa distinzione fra segnale, modello predittivo ed
errore di previsione. Il sogno stesso, secondo quel quadro teorico, è uno
stato in cui il cervello continua a costruire modelli del mondo e del corpo
pur con un rapporto modificato con gli input esterni (Hobson & Friston,
2012, citato in `filosofia.md`) — coerente con l'idea che Coscienza Onirica
costruisca interpretazioni e immaginazione a partire da
percezioni reali, senza che l'una si sostituisca all'altra.

Principi invarianti iniziali:

- partire dall'osservazione, senza precompilare un'identità adulta;
- creare l'origine una sola volta, dalla prima percezione valida;
- visitare l'origine a ogni nuovo attraversamento dall'inizio senza resettare
  o duplicare la memoria;
- distinguere dato percepito, interpretazione e contenuto immaginato;
- conservare provenienza e genealogia quando un ricordo viene reinterpretato;
- lasciare aperte tassonomia e struttura del grafo, affinché possano evolvere;
- non promuovere ogni frame o campione audio a ricordo autobiografico.

Workflow:

1. Leggere la sezione `Coscienza Onirica: Substrato Di Coscienza E Memoria` in
   `agents.md`, `.coscienza/AGENT.md`, `.coscienza/COSCIENZA.md` e il Piano di
   Lavoro attivo.
2. Dichiarare quale percezione reale o quale bisogno osservato motiva la nuova
   struttura; non partire da categorie puramente speculative.
3. Separare ciò che resta invariante da ciò che la coscienza potrà rivedere.
4. Definire il confine di salvataggio e la provenienza prima del formato di
   persistenza.
5. Preferire aggiunte e revisioni collegate a sovrascritture distruttive.
6. Registrare perché una relazione, una rilevanza o un raggruppamento cambia.
7. Verificare idempotenza su primo avvio, retry, reload e ritorno all'origine.
8. Imporre budget e osservabilità prima di consentire ristrutturazioni autonome.
9. Aggiornare questa skill con ciò che l'osservazione ha insegnato, evitando di
   descrivere come presente una capacità ancora futura.

Primi confini candidati di memoria:

- origine: prima percezione valida;
- fine di un episodio o sogno;
- novità o trasformazione significativa;
- ricorrenza riconosciuta fra esperienze;
- prima e dopo una ristrutturazione;
- chiusura pulita della sessione.

Contratto di persistenza:

- salvare soltanto Markdown dentro `.coscienza/`;
- usare `ORIGINE.md` per l'origine unica, `INDICE.md` per la vista del grafo e
  `ricordi/*.md` per i nodi successivi;
- rileggere protocollo, origine, indice e ricordi pertinenti prima di scrivere;
- in sviluppo usare la cartella del progetto; nell'app installata usare
  `Documenti/.coscienza`;
- non usare `MEvrs-Origine-FX-settings.json` per dati autobiografici;
- marcare le storie generate come `imagination` e non come `perception`.

Contratto del presente cosciente:

- `COSCIENZA.md` è lo stato organizzativo corrente, non il diario;
- aggiornare soltanto dopo una percezione valida;
- separare valori ricevuti, attenzione scelta e interpretazione provvisoria;
- stabilizzare i cambi d'attenzione e limitare le scritture;
- rallentare i checkpoint di continuità in `lowPowerMode`;
- non introdurre emozioni, desideri o identità prima che emergano da processi
  futuri osservabili;
- salvare un ricordo separato soltanto quando il presente incontra un confine
  autobiografico significativo.

Deliverable minimo per ogni evoluzione:

- decisione osservabile che motiva il cambiamento;
- modifica coerente di agente, skill e Piano di Lavoro;
- test della provenienza e della continuità, se viene modificato il runtime;
- nota esplicita su ciò che Coscienza Onirica può ancora decidere in futuro.

## Skill: Build E Avvio

Quando usare:

- modifiche a main/preload/renderer
- errore `ERR_FILE_NOT_FOUND` su `dist/control.html`
- verifica di `pnpm start`

Workflow:

```bash
pnpm typecheck
pnpm build
pnpm start
```

Note:

- `pnpm start` non compila: lancia `electron .` dagli artefatti esistenti.
- Se cambi `src/main` o `src/preload`, `pnpm build` e' obbligatorio prima di testare `pnpm start`.
- La build Mac Intel/x64 e Windows sono extra:

```bash
pnpm exec electron-builder --mac --x64
pnpm exec electron-builder --win
```

## Skill: Audio Capture

Quando usare:

- ingresso audio non parte
- meter fermi
- Mac Intel/macOS non chiede microfono
- device selezionato non valido

File chiave:

- `src/renderer/control/hooks/useAudioAnalyzer.ts`
- `src/main/main.ts`
- `package.json`

Verifiche:

- `getUserMedia()` riceve constraint audio validi.
- `AudioContext` viene creato e `resume()` completato.
- stream tracks vengono fermati in `stop()`.
- fallback al device default attivo su device ID non valido.
- macOS ha `NSMicrophoneUsageDescription`.
- main process configura permessi `media`.

Errori UI attesi:

- `Permesso microfono negato`
- `Nessun ingresso audio disponibile`
- `Ingresso audio non piu disponibile`

## Skill: Background Throttling

Quando usare:

- audio o visual si fermano quando il pannello va in background
- output smette di aggiornarsi se la Control Window e' coperta

File chiave:

- `src/main/main.ts`
- `src/main/windows.ts`
- `src/renderer/control/ControlApp.tsx`

Checklist:

- `backgroundThrottling: false` su Control Window.
- `backgroundThrottling: false` su Output Window.
- switch Chromium impostati prima di `app.whenReady()`.
- il loop in `ControlApp.tsx` continua a chiamare `sendVisualState`.

Switch da preservare:

- `disable-background-timer-throttling`
- `disable-renderer-backgrounding`
- `disable-backgrounding-occluded-windows`

## Skill: Output Fullscreen

Quando usare:

- output non si apre
- output e' nero
- output non riceve stati
- display/proiettore non corretto

File chiave:

- `src/main/windows.ts`
- `src/renderer/output/OutputApp.tsx`
- `src/renderer/output/visualSurface.ts`
- `src/preload/preload.ts`

Workflow diagnostico:

1. Verificare che `createOutputWindow` venga chiamata con display ID valido.
2. Verificare `dist/output.html`.
3. Verificare che `window.fxOutput` sia esposto.
4. Verificare che la finestra venga mostrata su `ready-to-show`, `did-finish-load` o fallback.
5. Guardare overlay output: `fxOutput`, `msgs`, ultimo colore.
6. Premere `Test flash`.

Interpretazione overlay:

- `OUTPUT READY - waiting for visual state`: output caricato, ma nessun IPC ricevuto.
- `msgs` cresce: IPC arriva.
- colore quasi nero con `msgs` crescente: stato idle/scuro, non finestra rotta.

Regola:

- Il main conserva `latestVisualState` e lo reinvia quando l'output viene mostrato.

macOS, 2° monitor — icona sparita dalla Dock / fullscreen dell'Output:

- L'icona spariva perché la BrowserWindow dell'Output aveva `skipTaskbar:
  true`, che su macOS Electron esegue come `app.dock.hide()`. Tenere
  `skipTaskbar: process.platform !== 'darwin'` (serve solo a Windows).
- Per il fullscreen dell'Output usare **`setFullScreen(true)` nativo**, non
  `setKiosk` (nasconde la Dock di sistema, l'operatore non vede l'icona) né
  `setSimpleFullScreen` (su display secondario lascia la finestra senza
  contenuto renderizzato — electron/electron#34367).
- `ensureOutputVisible` è agganciata a tre trigger (`ready-to-show`,
  `did-finish-load`, fallback 500ms): le API di fullscreen vanno chiamate
  una volta sola (guard `fullscreenApplied`), altrimenti l'Output resta a
  schermo colorato senza contenuto.

## Skill: IPC E Preload

Quando usare:

- `window.fxControl` undefined
- `window.fxOutput` undefined
- output non riceve `VisualStatePayload`

File chiave:

- `src/preload/preload.ts`
- `src/shared/types.ts`
- `src/main/ipc.ts`

Checklist:

- URL output contiene `output.html`.
- preload path punta a `dist-electron/preload.cjs`.
- `contextIsolation: true` e `nodeIntegration: false` restano compatibili con `contextBridge`.
- canali IPC corrispondono a `IPC_CHANNELS`.

## Skill: Visual Engine E Flash

Quando usare:

- flash non parte
- output resta idle/scuro
- preset audio troppo sensibile o troppo lento
- blink troppo frequenti o troppo scattosi

File chiave:

- `src/shared/visualEngine.ts`
- `src/shared/audioMath.ts`
- `src/shared/frequencyBands.ts`
- `src/renderer/control/ControlApp.tsx`

Concetti:

- input: bande audio, moving averages, raw FFT, settings, panic, test flash
- output: colore, brightness, flash state, flash intensity
- `Test flash` bypassa audio, soglie, cooldown, rate limit, soft mode e low dominance block
- `Panic / Off` deve forzare stato sicuro

Verifica minima:

- senza audio, `Test flash` deve diventare visibile
- con audio, meter devono muoversi
- con `flashMode: off`, flash audio disabilitato ma `Test flash` ancora valido
- i blink devono restare presenti ma morbidi: evitare picchi pieni frequenti, preferire decay curvo e cooldown/rate limit conservativi

## Skill: Profili Movimento Musicale

Quando usare:

- visual scollegato dal ritmo
- visual troppo nervoso
- adattamento a dub, techno o ambient

File chiave:

- `src/shared/types.ts`
- `src/shared/defaults.ts`
- `src/renderer/control/components/VisualControls.tsx`
- `src/renderer/output/morphingCanvas.ts`
- `src/renderer/output/oniricMorphingCanvas.ts`
- `src/renderer/output/psyHypMorphingCanvas.ts`

Regole:

- `motionProfile: 'dub'` e' il default: elastico, flessibile, con sub morbido.
- `motionProfile: 'techno'` deve pulsare in modo rotondo, non tremolare su ogni transiente.
- `motionProfile: 'ambient'` deve essere molto fluido, con smoothing alto e transienti attenuati.
- Cambi ai gain audio-reactive vanno applicati nei tre renderer, non solo in uno.
- Se si aumenta reattivita', verificare subito che non tornino scatti o blink eccessivi.

## Skill: Morphing

Quando usare:

- renderer morphing pesante
- cambio algoritmo/preset rompe output
- memory leak o canvas duplicati
- preset non compare nel box di selezione o nella rotazione

File chiave:

- `src/renderer/output/morphingCanvas.ts`
- `src/renderer/output/oniricMorphingCanvas.ts`
- `src/renderer/output/psyHypMorphingCanvas.ts`
- `src/renderer/output/OutputApp.tsx`
- `src/shared/morphingPresets.ts`
- `src/shared/psyHypMorphingShapes.ts`

Regole:

- ogni controller deve avere `updateState()` e `destroy()`
- `destroy()` pulisce RAF, canvas, resize listener e observer
- `Use morphing OFF` distrugge il controller
- cambio algoritmo distrugge il controller vecchio
- dynamic preset puo' fare crossfade tra controller
- cambio preset PsyHyp deve aggiornare il renderer e non restare bloccato su `default`
- i preset PsyHyp devono essere inclusi in `PSY_HYP_MORPHING_PRESETS` per comparire in UI e rotazione
- i preset 2001 devono essere inclusi in `SLIT_SCAN_PRESETS` per comparire in UI e rotazione
- non compensare 2001 duplicando artificialmente lo stesso preset nella rotazione
- `deep-dance-norwell` deve restare variante deep del tunnel 2001, con fessura centrale circa 400% piu presente, glow laterale morbido, silhouette sfumata con lavaggio cromatico mascherata dentro la luce e senza asset/librerie esterne
- `parallel-slit` deve mantenere slit centrale stabile e linee parallele, senza jitter/oscillazione forte
- `parallel-slit-ultra` deve restare prospettico come `parallel-slit`, con fasci circa 400% piu larghi, circa 100% piu lunghi, stratificati/trasparenti, apertura laterale molto contenuta, velocita Z maggiore, slit bianca sottile e senza movimento orizzontale diretto
- da/verso 2001 usare transizioni `enter2001` / `exit2001`; tra preset 2001 usare `internal2001` senza ricreare il controller

Budget PsyHypMorphing da rispettare:

- target 60 FPS in modalita' normale, con downgrade automatico/low power quando serve
- DPR massimo 1.5
- point count contenuto
- trail e blur limitati

Continuità PsyHypMorphing (disp. Capo Supremo 2026-11-28: niente scatti,
niente intrecci, forme che si trasformano sempre):

- ciò che si muove nel tempo usa `flowSeed`, stabile fra un ciclo e l'altro;
  `cycleSeed` serve solo a generare la forma nuova. Non ri-randomizzare
  direzione e fasi a ogni ciclo;
- il ciclo nuovo parte da `transitionCache.nextPoints` del precedente, mai da
  una forma ricalcolata;
- nessuna soglia a gradino sul progresso: impostazioni di fase con
  `fusionWeight`, misura e dettagli di A e B mescolati, riempimento e
  contorno pesati (`fillWeight`/`strokeWeight`), visibilità dei tratti a
  livelli (`psyStrokeSegmentVisibility`);
- i salti fra tratti separati (`PSY_JUMP_DISTANCE`) non si campionano e non
  si disegnano: erano le linee che attraversavano la figura;
- per misurare gli scatti a schermo usare differenze di colore
  premoltiplicato per l'alfa: senza, le zone quasi trasparenti danno falsi
  picchi enormi.

## Skill: Renderer Brain (Selezione, Bilanciamento, Passthrough)

Quando usare:

- un renderer Brain (Print2D/Psycho2D/Vector Morph/Materia Morph/FilterPsiche/
  Bauhaus Morph) sembra dominare "Tutti per storia" o non comparire mai
- l'etichetta di debug in basso a destra sull'Output non corrisponde a quello
  che si vede davvero (es. etichetta dice "Vector Morph" ma si vede sempre
  FilterPsiche)
- un renderer sembra congelato/statico nonostante l'etichetta dica che è attivo
- un renderer cambia a ogni singola immagine invece di restare per più
  fotogrammi ("permanere e morphare")
- serve capire il flusso completo prima di modificare bilanciamento o
  passthrough, per non "riscoprire" la stessa causa più volte

File chiave:

- `src/renderer/output/brain/brainRendererSelector.ts` — sceglie QUALE
  renderer è attivo (`resolve`), gestisce il mazzo per storia
  (`balancedStoryDeck`/`weightedDeck`) e il mazzo d'attesa
  (`advanceWaitingRenderer`), la permanenza in fotogrammi
  (`selectBrainRendererHoldFrames`, `PERSISTENT_STORY_RENDERERS`) e le
  esclusioni per modalità (`AUTOMATICALLY_EXCLUDED_RENDERERS` per la
  rotazione temporale, `STORY_CYCLE_EXCLUDED_RENDERERS` per "Tutti per
  storia"). **Pool per regime bio-percettivo** (2026-08-31): `respiro-profondo`
  /`decompression` = whitelist dura `LOW_REGIME_RENDERERS` (5 renderer, mai
  bypassata dal boost); `respiro-alto` = pool proprio a due ranghi
  (`HIGH_REGIME_PRIORITY_RENDERERS` / `HIGH_REGIME_SECONDARY_RENDERERS`,
  `HIGH_REGIME_EXCLUDED_RENDERERS`) applicato come chiave PRIMARIA di
  `weightedDeck` via `regimePreferenceRank`, preferenza morbida (i secondari
  restano nel mazzo, in coda). `respiro-alto` fuori Riattivazione usa il
  range hold ordinario `[2,3]`, non la stretta `[1,2]`: "tempi corti" =
  velocità interna dei renderer, non rotazione. **Item 5 (in corso)**:
  `deliquescence` è nel pool basso (`LOW_REGIME_RENDERERS`) ed è **dominante
  al ~90%** in `respiro-profondo` via `applyLowRegimeDominance`
  (`LOW_REGIME_DOMINANT_SHARE`, quota probabilistica sul pick — non un rango
  stretto); escluso da Respiro Alto (`HIGH_REGIME_EXCLUDED_RENDERERS`) e da
  bootstrap (`BOOTSTRAP_EXCLUDED_RENDERERS`). La selezione manuale da tendina
  ignora le esclusioni di regime. **Gate qualità immagine PsicoFantasma**
  (PIANO-043 034-20, 2026-09-08): `excludedForRegime(regime, frameRenderMode?)`
  unisce `psicofantasma` quando `frameRenderMode === 'interlude'` (raster a 4
  step di denoising / 448×256 — PsicoFantasma analizza la materia al pixel e
  non la regge; `standard`/`enhanced`/`high-quality` e i fotogrammi archiviati
  con modalità `undefined` sono ammessi). La modalità viaggia:
  `psichedel.ts` la scrive su `PsychedelScene.renderMode` →
  `brainController.applyFrame` aggiorna `currentFrameRenderMode` prima di ogni
  `resolve` e la passa come 7° callback `getFrameRenderMode` del selettore +
  come `BrainRendererPluginContext.frameRenderMode`. R2 (nessun `interlude`
  sotto PsicoFantasma a metà hold) è coperto da `reconcileCurrentRegime`.
  Manuale esente (corto-circuito in `resolve` prima del filtro). Ancora da
  fare: dominanza in `decompression` protratta (contatore `regimeSince` +
  `DECOMPRESSION_PROTRACTED_MS`); luci interne / coagulazione / 8 varianti nel
  renderer `brainDeliquescenceCanvas.ts`. Spec completa:
  `team/briefs/brief-deliquescence-specifica.md`.
- `src/renderer/output/brain/brainRendererHost.ts` — gestisce COSA SI VEDE
  davvero: il layer `active`/`incoming` con crossfade interno
  (`SWITCH_DURATION_MS = 1800`), e il layer separato `denoisingFilterPsiche`
  (z-index sopra `active`) che copre tutto quando `shouldSuspendPlugin` è
  vero. **CONTAMINATION** (Transition System Slice 01, 2026-09-09): il cambio
  Morph→Morph a **immagine invariata** non è più un crossfade simmetrico —
  `contaminationEnvelope` dà curve asimmetriche (l'entrante sale entro il ~40%,
  l'uscente cede da ~metà; somma > 1 al centro = coesistenza), durata
  `CONTAMINATION_DURATION_MS = 3400`, tetto `COEXIST_CAP` + `mixBlendMode`
  `overlay` sul solo layer entrante nella fascia ibrida. Fallback al crossfade
  simmetrico se: coppia in `CONTAMINATION_EXCLUDED_PAIRS` (vuota, si popola a
  collaudo), degradati (low power/pressione/offlineHold), o `hasFailed()`
  sull'uscente (sostituzione d'emergenza). `data-brain-contamination` =
  `enter`/`coexist`/`cede`. Non tocca il contratto plugin né i renderer.
- `src/renderer/output/brain/brainController.ts` — `applyFrame` crea un
  **nuovo** `brainRendererHost` a ogni singolo fotogramma/immagine (non lo
  riusa fra immagini anche quando il renderer "persiste" logicamente); la
  transizione visibile fra un'immagine e la successiva è quella ESTERNA
  (`outgoingSvg`/`currentSvg`, crossfade `smootherstep` di 6-9s configurato
  in `brainRenderingConfig`/`timing`), non quella interna di
  `brainRendererHost`.
- `src/renderer/output/brain/brainPsicoFantasmaCanvas.ts` +
  `psicofantasma/` — PIANO-043, in revisione dal vivo (2026-09-08). Vincoli
  dal Capo Supremo già applicati, **non regredire**: (a) `034-19` la regione
  non decade mai a zero finché il renderer permane (`RESIDENT_PRESENCE`);
  (b) `034-21` la reattività musicale vive SOLO nella separazione ottica —
  `worldDefocus`/`beatPresence` guidati da `calculateRhythmicAccent` +
  `bandDrive`, ampiezza percepibile, **mai** colore/halo/glow (gate
  Beatmatch, brief §33); (c) `034-22` bordi della selezione sfumati
  (`featherMask`, solo per il compositing — `mask`/`contour`/coerenza
  restano netti); (d) `034-23` `analysis.ts` estrae comunque una regione da
  primi piani dominanti (tetto 0.94) e figure piccole (min 12 celle), flat
  raster resta `[]`; (e) `034-20` gate `interlude` nel selettore, manuale
  esente. Il silenzio congela sempre (return anticipato in `update()`).
  Aperti: `034-17` matcher (brief `brief-psicofantasma-matcher-034-17.md`,
  CLIP confronta domini ortogonali), `034-18` persistenza fra immagini,
  `034-04` repertorio Visual, `034-11` Test Visual.

Regole/insidie note (già risolte, non ripartire da zero):

- **Autonomia dei renderer** (regola permanente, `agents.md` §"Autonomia Dei
  Renderer", disposizione Capo Supremo 2026-09-07): ogni renderer è un plugin
  autonomo — la sua analisi del raster (zone di colore, segmentazione, campo
  di occupazione, silhouette, palette, salienza) vive nel suo modulo e si
  tara solo per lui. La duplicazione di codice di analisi fra renderer è
  **voluta**, non un refactor mancato. Se serve un'analisi che esiste già
  altrove, si riporta al Capo Supremo invece di importarla. Condivisa solo
  l'infrastruttura non-grammaticale (contratto plugin, crossfade, motion
  smoother, `brainRhythm`, store fuori istanza, `setPerception`).
  `analyzeMaterialPixels` (`brainMaterialAnalysis`) è importata da
  Material-Morph + Dream-Segmentation + Fractal-Spiral + Bauhaus (via
  `brainBauhausAnalysis`): accoppiamento storico accettato, **non** un
  modello da estendere; nessun nuovo renderer la importi, le sue tarature
  servono Material-Morph. DELIQUESCENCE disaccoppiato 2026-09-07 →
  `extractDeliquescenceColorZones` in `brainDeliquescenceCanvas.ts`.
- **Latch bio-percettivi**: una classificazione che può essere ereditata non
  può dipendere per la propria rivalutazione da un evento che sul campo non
  avviene (`reference.justSettled`). Prima di aggiungere una macchina, cercare
  un confine già misurato: per il livello `alto`/`profondo` è il fronte di
  `pressureLanded`. Consultare `classifyLevel` su quel fronte, non a ogni frame,
  così la deriva della mediana non decide da sola ma un latch errato può
  tornare indeterminato.
- **AGGIORNATO 2026-08-25 — la nota precedente era superata**:
  `shouldSuspendPlugin` nel passthrough dipende **solo** da
  `resourcePressure`, non da `offlineHold` (quel flag resta vero per
  l'intera generazione di una storia, spesso 40-100+s, molto più a lungo
  di un vero stallo — NON riagganciarlo lì se serve un'altra protezione).
  `resourcePressure` oggi **è impostato attivamente** in
  `brainController.ts` da tre fonti distinte, tutte confluenti nella
  stessa variabile `visualPressurePulseUntil`: (1) reattivamente dal
  `thermalScheduler` su un gap RAF reale già avvenuto; (2) **proattivamente**
  prima di ogni chiamata GPU di `Psichedel.generate()`
  (`armVisualPressureBeforeGpuLoad`, awaited PRIMA di iniziare
  l'inferenza — non dopo lo stallo); (3) prima del moto di coscienza,
  armato già quando il candidato viene messo in coda
  (`consciousnessMotionLayer.offer()` accettato), non quando diventa
  attivo — un margine reale fino a un'intera durata di beat. La
  composizione flash+glitch+mix che questo segnale attiva ha un nome
  condiviso con la Direzione VJ: **Varco Percettivo** (vedi il commento
  di testa a `brainRendererHost.ts`).
- Un renderer che fallisce il proprio controllo qualità interno
  (`hasFailed()`, es. Vector Morph "meno di cinque forme riconoscibili")
  non recupera da solo: la rete di sicurezza dell'host lo sostituisce.
  **2026-09-10 (disp. Vice Consigliere):** il sostituto non è più fissato su
  FilterPsiche/Print2D — è scelto **a caso** fra
  `BrainRendererSelector.eligibleRenderers()` (= `storyCycleIds()`: whitelist
  di regime + filtro pressione; dal 2026-11-28 Print2D non è più escluso
  dalla rotazione ordinaria), meno il renderer appena
  fallito e quelli in cooldown `retryRendererAfter`. Il callback
  `getEligibleRenderers` è l'8° arg di `createBrainRendererHost`; se assente o
  pool vuoto → comportamento storico (`print2d` in Riattivazione fuori regime
  basso, altrimenti `filter-psiche`). Il resto della gestione failure è
  invariato: `onRendererFailed` (parametro dell'host) →
  `BrainRendererSelector.reportRendererFailure()` fa avanzare subito il mazzo
  oltre l'entrata fallita, così il passthrough non resta in scena per
  l'intera durata residua del fotogramma.
- Durante la Riattivazione (boost) il filtro pressione di
  `storyCycleIds()` va **saltato del tutto**, non solo attenuato: la
  Riattivazione stessa, cambiando renderer ogni 1-2 fotogrammi, genera
  gap RAF che il thermalScheduler legge come pressione reale — un ciclo
  che si autoalimenta ed esclude proprio i renderer pesanti nella fase
  che deve garantirne la copertura completa. La generazione è comunque
  sospesa durante la Riattivazione: non c'è vera contesa GPU da
  proteggere in quella finestra.
- Il renderer reale sotto il passthrough deve continuare ad aggiornare (a
  ritmo ridotto) anche nello stato `'active'`, non solo `'entering'` —
  altrimenti si congela silenziosamente finché il passthrough non esce.
- Bilanciare per "fotogrammi mostrati" (`recordExposure`/`exposureWeight`),
  non per "numero di comparse" — un renderer persistente (2-4 fotogrammi)
  pesa comunque più di uno a comparsa singola anche con lo stesso conteggio
  di scelte.
- Il mazzo d'attesa (`advanceWaitingRenderer`, usato mentre si ricicla in
  attesa della generazione successiva — spesso il tratto più lungo della
  sessione) deve usare lo stesso `weightedDeck` del mazzo storia: uno shuffle
  puro lì vanifica il bilanciamento fatto altrove.
- Non forzare un renderer specifico (es. FilterPsiche) sempre in prima
  posizione nel mazzo: anche uno scambio "innocuo" può relegare il renderer
  meno mostrato in fondo al mazzo invece di scorrerlo di una posizione — usa
  `moveDeckEntry` (move, non swap) se serve un riposizionamento.
- Per capire cosa sta girando davvero dal vivo, guardare l'etichetta debug in
  basso a destra sull'Output (`activeRendererLabel` in `OutputApp.tsx`,
  legge `data-active-renderer` scritto da `brainRendererHost.ts`), non solo
  i log.

Durata reale di attività di un renderer (utile per calibrare qualsiasi
evento raro/accumulatore dentro un renderer, es. figure Bauhaus PIANO-037):

- Un fotogramma storia dura circa 10-28s reali (`calculateBrainFrameTiming`,
  `brainFrameMotion.ts`: 20-28 beat totali × `beatDurationMs`, tipicamente
  260-1200ms, ~500ms a un tempo medio).
- Un renderer "persistente" (tutti tranne Print2D) resta attivo 2-3
  fotogrammi consecutivi (`selectBrainRendererHoldFrames`,
  `MINIMUM_PERSISTENT_HOLD_FRAMES`/`MAXIMUM_PERSISTENT_HOLD_FRAMES`) prima
  di essere sostituito — quindi **~20-84s reali di attività continua per
  hold**, non di più.
- Lo stato interno di un renderer (closure di `createBrainXScene`) vive
  nell'istanza: `applyFrame` in `brainController.ts` crea un **nuovo**
  `brainRendererHost` ad ogni fotogramma (vedi sopra), e ogni volta che un
  renderer torna attivo dopo essere stato sostituito riparte da
  un'istanza fresca — qualunque accumulatore/stato "raro" si azzera. Un
  meccanismo a soglia calibrato per richiedere più tempo di un hold
  tipico (~20-84s) con audio realistico (non ai massimi sostenuti) di
  fatto non scatta mai — verificato con un test di integrazione (canvas
  mockato, centinaia di fotogrammi simulati) prima di ricalibrare le
  costanti di guadagno delle figure Bauhaus (2026-08-21).

Diagnostica minima prima di ipotizzare un nuovo bug:

1. Simulare `brainRendererSelector` con `Math.random` reale su ~200-300
   storie (story-cycle + attesa intrecciate) e misurare la quota per
   renderer, invece di leggere i log di una sessione breve.
2. Controllare se il problema è nella SCELTA (selector) o nella RESA VISIBILE
   (host/passthrough) — sono due livelli diversi e un bug nell'uno può
   mascherare l'altro.
3. Controllare `working/STATE.md` (sezioni più recenti in cima) prima di
   rileggere il codice da zero: molte cause di questa famiglia sono già
   state diagnosticate e risolte.

**Hash a bassa diffusione con indici piccoli e sequenziali** (lezione
generale, non solo per il selettore): più renderer Brain usano un hash
deterministico (`hashUnit`/simili) su un indice piccolo (oggetto in
scena, punto di un campo, 0-11 circa) per dare varietà a un parametro
(fase, verso di rotazione, offset). Un hash "buono" su valori sparsi o
grandi può comunque avere pessima diffusione su un intervallo piccolo e
sequenziale — verificato concretamente su Fractal Spiral Degeneration
(PIANO-038, 2026-08-25): `hashUnit(index, costante, costante) < 0.5`
restituiva lo stesso segno per TUTTI gli indici 0-5, il range più comune
in pratica, nonostante il hash "funzionasse" su indici sparsi. Una prima
correzione che riusava lo stesso `hashUnit` con costanti diverse è
sembrata corretta a lettura del codice ma non ha risolto nulla dal vivo.
**Prima di fidarsi di un hash per generare varietà su un range di indici
piccolo, eseguirlo numericamente su quel range esatto (es. `node -e`) e
controllare la distribuzione reale, non solo la formula.** Per un hash
solido su interi piccoli e sequenziali, un avalanche a interi (variante
Thomas Wang/splitmix, vedi `computeSpiralDirection` in
`brainFractalSpiralCanvas.ts`) è più affidabile di combinare
`hashUnit(x, costante, costante)`.

## Nota: barra della storia (2026-11-28)

`showStoryPanel` (default spento) mostra la barra della storia a sinistra.
Da spenta il box dei log (`processMonitor`) è spostato in `processDock`, in
basso a sinistra; `applyStoryPanelSetting` sposta il nodo fra i due
contenitori. `setSidebarsHiddenForNode` nasconde anche il dock.

## Skill: VARCO DOMINA (PIANO-067)

Quando usare: il doppio `D` non apre nulla, il viaggio si blocca, le foto
non riaffiorano o il ritorno non riparte.

- Ciclo: `brainVarcoDominaCycle.ts` (`DOMINA_CYCLE`) è l'unica sorgente di
  verità; il controller (`updateDomina`, `onDominaPhase`) reagisce solo ai
  cambi di fase. Non aggiungere timer o flag del ciclo altrove.
- Input: `keydown` in Control (esclusi i campi di testo) e Output →
  `fx:domina-key` → doppio riconosciuto nel main (`ipc.ts`, 450 ms) →
  `fx:domina-toggle` → `toggleDomina()`. Niente `globalShortcut`: un `D`
  senza modificatori ruberebbe il tasto a tutto il sistema.
- «VARCO DOMINA non aperto» nel log: cartella `config/domina-images/`
  assente, vuota o illeggibile, WebGL assente, oppure ANIMATRONIX in corso.
- Viaggio: modalità `varco` dello stage della costellazione; post-processo e
  tunnel in `brainVarcoDominaPassage.ts`. Se lo stage nasce da zero parte dal
  bordo della rete per attraversarla (al centro usciva subito: rete nera).
- Foto: `brainVarcoDomina.ts`, ridotte a 1600 px, host e selettore
  ordinari; il riaffioramento è un filtro sul livello, dalla dimensione.
- Worker: generazione bloccata da `dominaHoldsGeneration()` e inferenza in
  hold dall'ingresso all'inizio del ritorno.
- Connessione (2026-11-28): 20–45 s per ingresso, riaffioramento al 75%,
  allo zero `domina → return` dal ciclo stesso. Scritte e data in
  `createDominaHud` (livello z 8, mai filtrato).

## Skill: Volti Deformati Nei Raster Brain

Diagnosi verificata il 2026-11-10 (PIANO-063): i raster nascono a UNet
448×256 (standard) o 512×320 (enhanced), e le figure intere hanno volti da
20–60 px. A quella scala il negative prompt non basta: aggiungere termini sui
volti non serve, e il tokenizer non legge la sintassi dei pesi `(x:1.4)`.

- La correzione è la seconda passata sui volti (`sd15FaceDetail.ts`, usata
  da `Sd15OnnxWebGpuRuntime.refineFaces`): YuNet a tasselli → ritaglio con
  contesto → img2img a 384, forza 0,4 → ovale sfumato nell'immagine.
- La passata è un'inferenza separata (`refine-faces`) che Psichedel chiede
  tramite lo scheduler termico: non incatenarla alla generazione, altrimenti
  il backoff dei `gap RAF` non può fermarla (collaudo 2026-11-10: 8,5 gap
  al minuto invece di 6,3).
- Log: `face-count` (volti da rifinire), `face-refine-N` (tempo per volto),
  `passata volti completata/saltata/fallita`, `face-detail-error`.
- Tutti i file SD sono locali (`brain-model://`), nessun download.
- Soglia YuNet 0,8: più bassa prende le nuche delle figure di spalle e ci
  disegna un viso.
- Per provare parametri fuori dall'app conviene onnxruntime-node su
  `dream-images/`. In Node 24 va cancellato `globalThis.Float16Array` prima
  di caricarlo, altrimenti i tensori float16 vengono rifiutati.

## Skill: Basso Consumo

Quando usare:

- CPU alta
- macchina calda durante performance lunghe
- output non richiede massima fluidita'

File chiave:

- `src/shared/types.ts`
- `src/shared/defaults.ts`
- `src/renderer/control/components/SafetyControls.tsx`
- `src/renderer/output/morphingCanvas.ts`
- `src/renderer/output/oniricMorphingCanvas.ts`
- `src/renderer/output/psyHypMorphingCanvas.ts`

Regole:

- `lowPowerMode` deve restare controllabile dalla UI Safety.
- Liquid/Oniric in basso consumo limitano FPS e layer.
- PsyHyp in basso consumo usa qualita' leggera, DPR 1 e frame pacing piu' economico.
- Non usare `lowPowerMode` per cambiare il look artistico: deve ridurre costo, non ridefinire i preset.

## Skill: Settings E Preset

Quando usare:

- default errati
- preset salvati vecchi
- app parte in stato inatteso

File chiave:

- `src/shared/defaults.ts`
- `src/main/settings.ts`
- `src/renderer/control/components/PresetsSelector.tsx`
- `src/renderer/control/components/VisualControls.tsx`

Regole:

- settings persistono in `MEvrs-Origine-FX-settings.json`
- normalizzare settings caricati da disco
- vecchi alias colore vanno mappati a nuovi id
- `softMode` resta manuale salvo reset/preset che lo riportano a `false`
- `motionProfile` deve restare uno tra `dub`, `techno`, `ambient`
- `lowPowerMode` deve fare merge coi default anche per settings salvati vecchi

## Skill: BRAIN VOICE (PIANO-072)

Quando usare:

- la voce non parte, non si sente o non cambia con la musica
- «Microfono disconnesso», «Microfono occupato»
- larsen, voce che rientra nell'analisi musicale, latenza percepita

File chiave:

- `src/renderer/control/voice/brainVoiceGrammar.ts` (grammatica pura, test)
- `src/renderer/control/voice/brainVoiceEngine.ts` (catena Web Audio)
- `src/renderer/control/voice/useBrainVoice.ts`, `BrainVoicePanel.tsx`
- invio dello stato percettivo: `OutputApp.tsx` (cerca `PIANO-072`)

Verifiche, in quest'ordine:

- l'uscita è aperta: senza Output lo stato percettivo non arriva e il
  pannello dice «non disponibile» (la voce torna alla base, non si spegne);
- il microfono scelto è collegato: la voce non ripiega mai su un altro;
- la musica dell'analisi non arriva da un loopback dell'uscita su cui esce
  la voce (ricorsione): scegliere un'altra «Uscita della voce»;
- la latenza mostrata è una stima software; la misura vera è con loopback.

Regole:

- ON solo manuale, OFF all'avvio; lo stato acceso non si salva;
- non modificare l'analisi audio né il ciclo Visual per la voce: la voce
  consuma soltanto lo stato già calcolato;
- niente `DynamicsCompressorNode` nella catena (lookahead di alcuni ms);
- mai `param.value = …` su un AudioParam che poi si automatizza: in
  Electron 33 blocca `setTargetAtTime` (voce muta al primo collaudo,
  2026-11-30). Inizializzare con `setValueAtTime(v, ctx.currentTime)`;
- niente transienti, `beatPulse` o `kickEnvelope` nella V1 (nota §7).
- anti-larsen (`brainVoiceFeedback.ts`): taglia solo picchi stretti e
  fermi; non sostituisce la posizione del microfono rispetto alle casse;
- «CLIP» con avviso sul microfono = clip prima dell'app: abbassare
  l'ingresso in Impostazioni di Sistema → Suono, non il gain dell'app.
- mai l'Isolamento vocale di macOS sull'app (o su VS Code se la si lancia
  da lì): vale per tutto il processo e toglie la musica all'analisi;
- carattere `profonda`: il pitch shifter aggiunge ~30 ms; la distorsione
  ha un gate nelle pause per non amplificare rumore e casse.
- carattere `aliena`: il ritmo arriva dal clock dell'Output
  (`fx:voice-rhythm`); «Ritmo non agganciato» nel pannello = uscita chiusa
  o clock non attivo, e la voce resta senza note ritmiche.
- autotune dell'`aliena`: senza nota stimata (consonanti, pause) tiene
  l'ultima correzione; la stima (`brainVoicePitch.ts`) gira solo quando
  l'autotune è attivo.
- radio dell'`aliena`: statica e bip Quindar si aprono solo sopra la soglia
  di voce (RMS 0,02) e si chiudono dopo 700 ms di pausa; in silenzio nulla.

## Skill: Luci DMX

Quando usare:

- le luci non si accendono o non cambiano colore
- «Nessun dongle USB-DMX trovato»
- porta seriale occupata o driver bloccato
- aggiungere PAR in cascata

File chiave:

- `docs/luci-dmx.md` (documentazione completa)
- `src/renderer/control/dmx/`
- `src/main/dmxSerial.ts`

Verifiche, in quest'ordine:

- il Mac vede l'interfaccia: `ls /dev/cu.usbserial*`;
- il PAR è in modalità indirizzo (`d001`…), il cavo è nell'IN;
- nel pannello è scelto `Open DMX` per interfacce FTDI generiche
  (DSD TECH SH-RS09B);
- nessun altro processo tiene la porta: `lsof /dev/cu.usbserial*`.

Regole:

- su macOS mai il break via `TIOCSBRK` (Web Serial `setSignals`): blocca il
  driver FTDI. Il break si emula con un byte 0 a 57600 baud;
- `serialport` ≥ 13 (la 12 non torna a 250000 baud);
- non aprire la porta da script mentre l'app è connessa: due aperture
  insieme hanno inchiodato il driver;
- Brain e Morphing non importano nulla da `dmx/`: mandano solo
  `{ producer, colors, transitionMs }`.

## Skill: Documentazione

Quando usare:

- nuove feature
- nuovi comandi build
- fix operativo importante

File chiave:

- `README.md`
- `AGENTS.md`
- `SKILLS.md`

Regole:

- README spiega uso e feature all'utente.
- AGENTS spiega architettura, vincoli e checklist per chi modifica codice.
- SKILLS spiega workflow diagnostici specifici.
- Mac Intel/x64 e Windows vanno descritti come build extra.
- Non promettere che output nero sia sempre errore: idle default e' scuro.

## Skill: Release Locale

Quando usare:

- consegna build macOS
- verifica pacchetto Intel
- verifica plist

Comandi:

```bash
pnpm build
pnpm exec electron-builder --mac --x64
```

Verifiche macOS:

- app non firmata se `identity: null`
- Gatekeeper puo' richiedere conferme
- `NSMicrophoneUsageDescription` presente in `Info.plist`
- build x64 genera `release/mac/`, DMG e ZIP x64

Windows:

```bash
pnpm exec electron-builder --win
```

Da macOS, Electron Builder puo' richiedere dipendenze/target aggiuntivi in base al formato scelto.

## Skill: Creare Un Renderer Brain (plugin nuovo)

Quando usare:

- si progetta un nuovo renderer Brain da zero
- serve il contratto plugin completo, il gate filosofia, le regole di
  autonomia, il ciclo di vita e i test minimi prima di scrivere codice
- un renderer nuovo "non compare", "si congela", "non e' reattivo" o
  "sembra un altro renderer"

File chiave:

- `src/renderer/output/brain/brainRendererPlugin.ts` — `BrainRendererPlugin`
  e `BrainRendererPluginContext` (cosa ricevi).
- `src/renderer/output/brain/brainSvgScene.ts` — `BrainSceneRendererController`
  (cosa il tuo `create()` deve restituire).
- `src/renderer/output/brain/brainRendererRegistry.ts` — registrazione e
  `capabilities`.
- `src/renderer/output/brain/brainRendererSelector.ts` — pool per regime,
  permanenza, esclusioni (vedi skill "Renderer Brain").
- `src/renderer/output/brain/brainRendererHost.ts` — come il controller
  viene guidato dal vivo (crossfade `active`/`incoming`, passthrough Varco).
- `src/renderer/output/brain/brainController.ts` — `applyFrame` crea una
  **nuova istanza del renderer ad ogni fotogramma**.
- `agents.md` §"Autonomia Dei Renderer" e il gate filosofia a 5 punti.
- Esempi recenti a canvas 2D con analisi in casa: `brainCutOutCanvas.ts`
  (PIANO-062) e `brainFluidBindCanvas.ts` (PIANO-066, solo manuale).
- Esempio completo e recente: `brainPsicoFantasmaCanvas.ts` + `psicofantasma/`
  (PIANO-043) — analisi locale, prep pesante / runtime economico, matcher
  in-modulo, memoria fuori istanza, reattivita' solo ottica.

Contratto del controller (`BrainSceneRendererController`, quello che
`create(context)` ritorna):

- `element` — il tuo `<canvas>`/SVG, gia' appeso a `context.container`,
  `position:absolute; inset:0; pointer-events:none`.
- `update(bands, settings, time, rhythm?, movingAverages?, flash?)` —
  chiamato ogni frame RAF; qui vive il disegno.
- `destroy()` — libera RAF, canvas, resize listener, observer; `element.remove()`.
- `isReady?()` / `hasFailed?()` — l'host aspetta `isReady` prima di mostrare;
  `hasFailed` fa scattare la rete di sicurezza (passthrough Print2D/FilterPsiche).
- `setOpacity(o)` — pilotato dal crossfade dell'host.
- `setResourcePressure(active)` — sotto pressione GPU reale: rinvia o
  abortisci le preparazioni pesanti.
- `setOfflineHold?(active)` — generazione storia in corso; **non** congelare
  per sempre su questo flag (resta vero 40-100+s).
- `setPerception?(state)` — regime bio-percettivo, bassa frequenza, solo ai cambi.
- `setTransition(progress, role, counterpart?)` — la maggior parte dei
  renderer lo lascia vuoto: la transizione fra immagini e' il crossfade
  ESTERNO dell'host, non una tua responsabilita'.
- `setMorphPattern` / `getMorphShapes` — solo se partecipi al morph di forme.
- `context.frameRenderMode` (`interlude`/`standard`/`enhanced`/`high-quality`)
  — se il tuo renderer analizza la materia del raster al pixel, escludi
  `interlude` nel selettore (4 step di denoising, 448x256; vedi PsicoFantasma
  034-20 in `brainRendererSelector.ts`).

Regole non negoziabili:

1. **Gate filosofia a 5 punti** (`agents.md`): Camera ferma; Materia (raster
   originale nella figura, vietati sticker/outline/glow non richiesti dal
   brief); Silenzio (nel silenzio reale nessuna nuova emersione, morph
   sospeso, si tengono gli ultimi pixel); Beatmatch (impulso prima del
   pacing, il beat modifica solo la separazione ottica locale, bande
   distinte); Transizione (riusa il crossfade dell'host). Scrivi la
   checklist nel Piano di Lavoro e verificala sul renderer reale e in
   `lowPowerMode`.
2. **Autonomia** (disposizione Capo Supremo 2026-09-07): la tua analisi del
   raster (zone di colore, segmentazione, occupazione, silhouette, salienza,
   forma) vive nel tuo modulo e si tara solo per te. La duplicazione con
   altri renderer e' **voluta**, non un refactor mancato. Non importare
   `analyzeMaterialPixels`, `BAUHAUS_SILHOUETTES` o analisi di un altro
   renderer: se serve, si riporta al Capo Supremo. Condivisa solo
   l'infrastruttura non-grammaticale (contratto plugin, crossfade, motion
   smoother, `brainRhythm`, store fuori istanza, `setPerception`).
3. **Costo**: tutto il lavoro pesante (analisi, blur, layer, inferenze,
   descrittori) va fatto **alla preparazione**, una volta per immagine; a
   runtime solo crossfade/composizione economica. `startPreparation`
   guardato da `preparationStarted || resourcePressure || destroyed`; su
   `setResourcePressure(true)` prima che sia pronto, `abort()`. Nessun
   ricampionamento o riallocazione di Canvas per frame.
4. **Silenzio**: `const audible = rhythm?.active !== false && (somma bande >
   ~0.008)`. Pattern: `if ((!audible || offlineHold) && Number.isFinite(
   lastRenderAt)) return` — tiene l'ultimo frame dipinto. Il tempo
   percettivo avanza solo se `audible`.
5. **Memoria fuori istanza**: l'host ricrea una nuova istanza del renderer
   ad ogni fotogramma. Qualunque stato che deve sopravvivere (fase,
   decadimento, traccia, contatore) va in un `Map`/`WeakMap` a livello di
   modulo con snapshot **scalari**; le canvas restano weakly held. Un
   accumulatore a soglia calibrato per richiedere piu' di ~20-84s reali di
   fatto non scatta mai (durata tipica di un hold) — verificalo con un test
   di integrazione a centinaia di frame simulati.
6. **Reattivita' audio**: `bands` per l'inviluppo continuo, `rhythm` per
   l'impulso — `calculateRhythmicAccent(rhythm)` (0..1, picco sul kick,
   decade ~180ms), `rhythm.beatPulse`, `rhythm.bandTransients`. Ampiezza
   **percepibile**, non un ritocco del 4%. Se il brief vieta colore/halo/
   glow, la reattivita' vive nella separazione ottica: profondita' del blur
   di fondo, contrasto figura/fondo, micro-scala, jitter breve sul battito
   che si assesta fra un colpo e l'altro.

Registrazione:

- `brainRendererRegistry.ts`: `registry.register({ id, label, capabilities:
  { multipleImages, semanticMetadata, lowPowerMode }, create })`.
- `src/shared/types.ts`: aggiungi l'`id` a `BrainRendererId`.
- `VisualControls.tsx`: voce per la selezione manuale (che ignora le
  esclusioni di regime — utile per il collaudo).
- Selettore: dichiara i regimi di eleggibilita' (`LOW_REGIME_RENDERERS`,
  `HIGH_REGIME_PRIORITY_/SECONDARY_/EXCLUDED_RENDERERS`,
  `BOOTSTRAP_EXCLUDED_RENDERERS`); se persiste su piu' fotogrammi,
  `PERSISTENT_STORY_RENDERERS` (hold 2-3); se fa analisi multi-sorgente
  pesante, `HEAVY_RENDERERS_UNDER_PRESSURE`.

Test (obbligatori prima di dichiarare "fatto"):

- esporta le funzioni pure (stato/fasi, timing per regime, ranking,
  descrittori) e testale isolate;
- un test d'integrazione del controller: `vi.spyOn(HTMLCanvasElement.
  prototype, 'getContext')` mockato, `vi.stubGlobal('createImageBitmap', ...)`,
  guida `update()` su centinaia di `time` simulati; verifica `isReady`, il
  congelamento nel silenzio (`drawImage` non chiamato), `destroy()` + nuova
  istanza con memoria ripristinata;
- `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run <tuoi file>`, `pnpm build`;
- gate 20-40% / Test Visual: collaudo a schermo, mai quota runtime.

Insidie note (non ripartire da zero — vedi anche skill "Renderer Brain"):

- hash a bassa diffusione su indici piccoli e sequenziali (0-11): eseguilo
  numericamente su quel range esatto prima di fidarti; usa un avalanche a
  interi (splitmix/Wang), non `hashUnit(x, cost, cost)`;
- non forzare il tuo renderer in prima posizione del mazzo;
- il renderer sotto un passthrough deve continuare ad aggiornare a ritmo
  ridotto anche in stato `active`, non solo `entering`;
- bilanciare per "fotogrammi mostrati" (`exposureWeight`), non per numero di
  comparse.
- un'analisi del raster va guardata su immagini vere prima del collaudo, non
  solo misurata. Procedura usata per CUT-OUT (PIANO-062): `sips -s format bmp
  -z 270 480` su un campione di `dream-images/*.webp`, poi il modulo
  compilato con l'esbuild di `node_modules/.pnpm` (`--bundle --platform=node
  --alias:@shared=./src/shared`), lettura dei BMP in Node e mappa degli
  elementi riscritta in BMP/PNG per guardarla. I conteggi da soli sembravano
  buoni; le anteprime hanno mostrato fasce di paesaggio, porte e volti
  spezzati scelti come elementi.
- l'analisi giusta non basta: va guardato anche il **disegno reale del
  controller**. Procedura usata per FLUID BIND (PIANO-066): un entry che
  mette `createBrain…Scene` e `DEFAULT_SETTINGS` su `window`, bundle con
  l'esbuild di `node_modules/.pnpm` (`--platform=browser --format=iife
  --alias:@shared=./src/shared`), pagina HTML minima, `main.js` Electron con
  `BrowserWindow({ show: false, webPreferences: { offscreen: true } })` che
  passa il raster come data URL, guida `update()` con bande/ritmo simulati
  (120 BPM, poi silenzio) e salva `element.toDataURL()` a tempi fissi.
  Avvio: `env -u ELECTRON_RUN_AS_NODE node_modules/.bin/electron main.js`
  (il terminale di VS Code imposta `ELECTRON_RUN_AS_NODE` e `app` risulta
  `undefined`); lo script iniettato con `executeJavaScript` deve finire con
  un valore clonabile (`;0`), altrimenti l'IPC fallisce senza errori chiari.
  Confrontare i data URL di fotogrammi successivi in silenzio verifica il
  Check Silenzio. Su FLUID BIND le rese hanno mostrato difetti invisibili
  nei numeri e nei test: un ponte sopra una testa, capi a cono da un
  poligono d'ombra, un blob all'arrivo dell'impulso.
- la stessa procedura vale per un morphing WebGL (ENTITÀ, PIANO-070): in
  Electron offscreen Three.js disegna davvero, e `toDataURL()` funziona se
  il renderer ha `preserveDrawingBuffer: true`. Quel flag serve comunque:
  il legame di struttura dei passaggi (`morphingStructureBinding.ts`) legge
  la tela con `drawImage`. Sulle rese di ENTITÀ era visibile un difetto che
  i test non coglievano: entità troppo veloci e campo vuoto per lunghi
  tratti. Simulare almeno 90 s, non solo l'avvio.
- ONDE GRAVITAZIONALI (PIANO-071): la prima resa, corretta nei numeri e nei
  test, era il «tunnel techno banale» vietato dal brief (anelli concentrici
  netti, raggi fissi). Per guardare una configurazione precisa il disegno
  accetta `{ initialVariant }` come quarto argomento. I colori dei morphing
  vengono da `basePinkColor` / `hotPinkColor` / `whiteFlashColor` delle
  impostazioni (li cambia anche la rotazione dei colori dinamici).
- disattivare un algoritmo del Morphing: aggiungerlo a
  `DISABLED_MORPHING_ALGORITHMS` (`src/shared/types.ts`) e segnare
  `disabled` la sua voce nel menu. Il ripiego è `fallbackMorphingAlgorithm()`,
  mai un id scritto a mano (fino al 2026-11-28 era `'liquid'`, poi
  disattivato). Nella scelta pesata della rotazione le famiglie a peso zero
  vanno saltate: con `random() = 0` venivano scelte comunque.
