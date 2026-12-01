# Stato Globale del Progetto (`STATE.md`)

## BRAIN VOICE — METAMORPHOSIS — PIANO-072 — 2026-11-30

**Aggiornamento in sessione**: voce muta corretta (`setValueAtTime`, verificato
col microfono reale), anti-larsen, spia CLIP microfono/gain, carattere
`profonda` (pitch −5 st, saturazione forte, ring fino al 50%) e `aliena`
(cavernosa, autotune duro su tonica La 110 Hz con figura sul ritmo, metallo
robotico, flanger ed eco con ritorno a tempo, il tutto come trasmissione
radio dallo spazio: banda stretta, statica e bip Quindar solo con la voce) su disposizione del Capo Supremo. Non usare l'Isolamento vocale di macOS: toglie la musica
all'analisi.

**FATTO, collaudo dal vivo da eseguire (MACRO-057).** Brief Audio
`AUDIO-VOICE-001` e nota del Vicario in `team/briefs/`. La voce reale dal
microfono cambia natura con lo stato percettivo di Brain.
- Modulo autonomo nella Control Window (`src/renderer/control/voice/`):
  grammatica pura, motore Web Audio con `AudioContext` proprio, pannello.
  Pulsante BRAIN VOICE ON/OFF, OFF all'avvio, microfono e uscita propri,
  livello, CLIP, gain, volume, VOICE INTENSITY.
- Stato percettivo: l'Output invia a 5 Hz, in sola lettura, regime e
  segnali già calcolati (`fx:bio-perception` → `fx:bio-perception-push`).
  Musica assente = `silenceAuthorized` già esistente: nessun segnale nuovo.
  Analisi audio e ciclo Visual non toccati.
- CORPO con **filtri risonanti, non formant shifting reale** (dichiarato,
  nota §9); MATERIA ring modulation parallela; SPAZIO due convoluzioni
  miscelate per un decay continuo, con ducking mentre si parla.
- **Latenza**: catena senza blocchi, ma Chromium sul Mac di sviluppo
  dichiara 5,8 ms di buffer + 22–28 ms d'uscita: il 5–10 ms non si
  raggiunge con l'uscita interna. Ripiego del brief §11: monitor diretto
  dall'interfaccia, voce trasformata al pubblico.
1044 test verdi (10 nuovi), typecheck, lint; motore provato in Electron
con microfono finto; `pnpm build` ok. Da fare: misura con loopback, verifica routing in
sala (ricorsione, feedback), collaudo nei quattro regimi. DEP-001 e
DEP-002 `NON COINVOLTO`.

## VIAGGIO NELLE ONDE GRAVITAZIONALI — PIANO-071 — 2026-11-28

**FATTO, collaudo dal vivo da eseguire (MACRO-056).** Brief Visual e nota
del Vicario in `team/briefs/`. Nuovo algoritmo del Morphing
`onde-gravitazionali` («Onde Gravitazionali» nel menu, rotazione con peso
0,15), in Three.js. Motore puro (`ondeGravitazionaliEngine.ts`) separato dal
disegno (`ondeGravitazionaliMorphingCanvas.ts`).
- Una sola superficie di rivoluzione vista dall'interno: imboccatura vicina
  attorno all'osservatore, strozzatura al centro, ala lontana che si riapre.
  Le onde sono linee di uguale fase di un'unica funzione: anello,
  increspatura e luce vengono dalla stessa fase.
- Camera fissa (nessuna deroga): il viaggio è propagazione della fase; la
  respirazione nasce al centro e si propaga, nulla ai bordi dello schermo.
- Tre scale (1–4 / 8–32 / 64–256 battiti) con confini mai coincidenti; sei
  configurazioni continue: le cinque del brief più **«Doppia Imboccatura»
  dalla foto** del Capo Supremo (asse orizzontale, imbuti a V verso
  l'osservatore).
- **Colori dalle impostazioni** (base/intenso/flash, inseguiti), per
  disposizione del Capo Supremo: supera la monocromia fissa della nota §8.
- Silenzio secondo la nota §7: rallentamento fino alla sospensione, luce
  residua, configurazione conservata, ripresa senza reset.

**Liquid Morphing disattivato con onore** (disposizione del Capo Supremo):
in `DISABLED_MORPHING_ALGORITHMS` come il 2001, nulla cancellato. Il ripiego
per algoritmi disattivati/non validi passa da Liquid al primo attivo
(Oniric, `fallbackMorphingAlgorithm`); default `oniric`. Corretto un difetto
della rotazione con famiglia a peso zero.

1034 test verdi (14 nuovi), typecheck, lint; resa reale in Electron
offscreen. Da fare: resa nell'app, `pnpm build`, collaudo. DEP-001 e DEP-002
`NON COINVOLTO`.

## ENTITÀ — PIANO-070 — 2026-11-28

**Revisione del Capo Supremo** («più grande, muoversi fluente, vanno bene 2
entità»): sempre due entità; corpi quasi doppi e più vicini alla camera,
reticolo 40×60; spinta distribuita in ~0,8 s, attrito anisotropo, virate
morbide (test di fluidità nuovo). Resa in Electron rivista. Collaudo dal
vivo da eseguire.

**FATTO, collaudo dal vivo da eseguire (MACRO-055).** Brief Visual e nota
del Vicario in `team/briefs/`. Nuovo algoritmo del Morphing `entita`
(«Entità» nel menu, rotazione con peso 0,15), in Three.js. Il motore puro
(`entitaEngine.ts`) è separato dal disegno (`entitaMorphingCanvas.ts`).
- Da una a tre entità; il corpo è un reticolo di punti luminosi a topologia
  fissa. Le sette morfologie della nota sono pesi continui, mai stacchi.
- Energia finita: la contrazione concentra la luce, l'onda di distensione
  redistribuisce a somma nulla. Estensione effettiva sempre in [0,4; 1,8].
- La locomozione nasce dal getto della contrazione e dal `lowMid`; virate
  graduali, coda che si piega. Entrate e uscite solo da fuori campo; orbite
  temporanee e attraversamenti come campi.
- Segnali tutti esistenti: bande, beat e posizione musicale, pressione
  percettiva (`bioPerceptionSource`) come regime.
- Silenzio secondo la nota §10: niente beat simulati, rallentamento per
  inerzia fino a una deriva residua minima, ripresa senza reset.
  **Tensione segnalata** con la regola generale «movimento quasi nullo».
1020 test verdi (10 nuovi), typecheck, lint; resa reale in Electron
offscreen. Da fare: resa nell'app, `pnpm build`, collaudo. L'immagine di
riferimento del brief non è arrivata all'Ingegneria. DEP-001 e DEP-002
`NON COINVOLTO`.

## VARCO DOMINA: pulsante in console, data VHS, foto subito nette — 2026-11-28

**FATTO, verifica a schermo da eseguire.** Disposizioni del Capo Supremo:
- **Pulsante «Varco Domina»** nella barra della Control Window: un clic vale
  il doppio `D` (canale `fx:domina-button`, main → `dominaToggle`). Attivo
  solo con l'uscita aperta; con Brain non attivo l'Output lo ignora come il
  doppio `D`.
- **Data VHS ripristinata** in basso a sinistra dentro DOMINA (a destra nel
  tunnel): `DOMINA_DATE_OVERLAY_SUSPENDED = false`. Supera per decisione del
  Capo Supremo la sospensione della nota del Vicario (§2).
- **Foto all'opacità piena prima e più nette**: la comparsa 10–15 s agiva
  solo fra una foto e l'altra; lo strato seguiva il riaffioramento legato
  alla connessione (opacità piena fino a ~28 s). Ora il riaffioramento
  (opacità, nitidezza, colore) non è mai più lento della comparsa della
  prima foto (`createDominaTrack`).
- **VHS più leggero**: righe, vignetta, frangia, grana, cambio testine,
  sfocatura minima e tono ridotti circa a metà.
- **Secondo giro** («si deve vedere bene il raster», «togli un po' di vhs»,
  «aumenta la forchetta di 30 secondi»): riaffioramento più rapido (opacità
  piena a 0,6 del tratto, nitidezza a 0,7, colore a 0,6); VHS ancora
  ridotto, senza sfocatura minima e a saturazione piena; connessione 50–75 s
  (prima 20–45), interpretato come +30 s su entrambi gli estremi.
- **Renderer che cambiano come nella storia**: in DOMINA il selettore non
  avanzava mai (nessuna chiamata a `advanceStoryRenderer`), quindi un solo
  renderer per tutta la connessione. Ora ogni quattro foto sono una storia
  (`domina:<ingresso>:<gruppo>`): fra una foto e l'altra il renderer avanza
  come fra i fotogrammi, a ogni quarta foto riparte un mazzo nuovo
  (`advanceDominaRenderer` in `brainController.ts`). Ritmo delle foto
  invariato (comparsa 10–15 s).
Typecheck, lint, test DOMINA e Control, `pnpm build`. DEP-001 e DEP-002
`NON COINVOLTO`.

## VARCO DOMINA: comparsa delle foto più lunga — 2026-11-28

**FATTO.** Disposizione del Capo Supremo: il tempo in cui una foto di DOMINA
arriva all'opacità piena sale leggermente, casuale fra 10 e 15 s, mai oltre
(prima 6–9 s come i fotogrammi delle storie, che restano invariati).
`pickDominaPhotoTransitionMs` in `brainVarcoDominaCycle.ts`, a battiti
interi; la durata totale della foto si allunga di conseguenza. Test nuovo.

## VARCO DOMINA: ripresa VHS leggera sulle foto — 2026-11-28

**FATTO, verifica a schermo da eseguire.** Disposizione del Capo Supremo:
«nel varco domina le foto e i raster e i renderer devono stare dietro un
filtro che simula anche leggermente la ripresa con VHS». Sullo strato delle
foto di DOMINA (che passano dai renderer ordinari) il filtro del
riaffioramento ora aggiunge morbidezza minima, saturazione un poco più bassa
e tono caldo; sopra lo strato un velo con righe di scansione, rumore
orizzontale, vignetta, frangia cromatica ai bordi e banda del cambio testine
in basso (`createDominaVhsVeil` in `brainVarcoDomina.ts`). Il rumore si
rinnova solo con la musica. Decisione esplicita del Capo Supremo, che supera
per DOMINA la sospensione del VHS diegetico della nota del Vicario (§2).
Resa reale in Electron su immagine sintetica.

## VARCO DOMINA: tolta la scritta laterale — 2026-11-28

**FATTO.** Disposizione del Capo Supremo: «togli la scritta varco domina».
Il display di DOMINA non disegna più «VARCO DOMINA» lampeggiante ai lati
durante il viaggio (`brainVarcoDomina.ts`). Restano la riga di connessione e
il conto alla rovescia; la data resta sospesa. Typecheck, lint, test DOMINA.

**Glitch sui rallentamenti del varco** («ogni tanto il varco rallenta, puoi
glitchare anche lì»): nello stage del viaggio i fermi (frame oltre 45 ms)
accendono il glitch al massimo, che poi decade; se la media dei frame supera
40 ms il glitch resta acceso a 0,3. Nelle fasi glitch/rete/fuga/buco nero
passa dallo shader del varco, nel tunnel da fasce ridisegnate spostate
(`brainStoryConstellationStage.ts`, `brainVarcoDominaPassage.ts`). Verifica
a schermo durante un vero rallentamento da eseguire.

## Rotazione morphing corretta, passaggi legati, PsyHyp senza onde verticali — 2026-11-28

**FATTO, verifica a schermo da eseguire.** Tre disposizioni del Capo Supremo:
- **Rotazione** («controlla se funziona»): funzionava a catena. Ogni
  rotazione riavviava l'effetto in `ControlApp.tsx`, che ruotava di nuovo
  senza attesa (3–10 cambi di fila, «No Morphing» di un istante). Ora un
  cambio ogni 18–36 s (45–85 con PsyHyp) e la pausa senza morphing dura un
  intervallo intero; verificato montando il Control in un test con timer
  finti (`ControlApp.rotation.test.ts`). Tutti gli algoritmi attivi sono in
  rotazione (Liquid, Oniric, PsyHyp, Black Panel, Fluid Lattice, Dust Veil);
  il 2001 mai (test in `morphingRotation.test.ts`).
- **PsyHyp senza onde verticali**: radice a rami dritti, sentiero a una curva,
  frattura a crepa irregolare, tolta la guida a zig-zag centrale.
- **Passaggi fra morphing legati alle strutture** e più lunghi (9–15 s invece
  di 4,5–7,5): `morphingStructureBinding.ts`, il nuovo affiora dentro le
  strutture luminose del vecchio e poi il vecchio dentro quelle del nuovo.
  Esclusi Brain e 2001. Resa reale in Electron (PsyHyp → Fluid Lattice).
1009 test verdi, typecheck, lint. Test DUST VEIL «senza stacchi» instabile
nella suite completa (passa da solo), non toccato. DEP-001 `NON COINVOLTO`
(passaggi dell'interludio invariati: Brain escluso dal legame), DEP-002
`NON COINVOLTO`.

## DUST VEIL — PIANO-069 — 2026-11-28

**FATTO, collaudo dal vivo da eseguire (MACRO-054).** Brief Visual e nota
del Vicario in `team/briefs/`. Nuovo algoritmo del Morphing
(`dustVeilMorphingCanvas.ts`), collocato come Black Panel e Fluid Lattice
per il precedente di PIANO-068 — da confermare. Materia di punti, fibre e
abrasioni in lastre oblique sul nero; stati dichiarativi latenza /
emersione / tensione / disgregazione; la disgregazione migra nella
configurazione successiva dentro un solo campo di grana (nessuna doppia
dissolvenza); varianti Dust Slab, Fiber Cloud, Scar Surface, Veil Fragment.
Palette fredda propria, Color State non letto né modificato — da validare.
Menu «Algoritmo», rotazione (peso 0,15). 1007 test verdi (9 nuovi), lint
pulito; typecheck pulito salvo un errore in `__psyProbe.ts` (file non
tracciato altrui). Da fare: resa in Electron, `pnpm build`, collaudo.
DEP-001 e DEP-002 `NON COINVOLTO`.

## PsyHypMorphing più sinuoso, senza scatti né intrecci — 2026-11-28

**FATTO, collaudo a schermo da eseguire.** Disposizione del Capo Supremo:
meno intrecci, più sinuoso, niente scatti, forme che si trasformano sempre.
Cause trovate e tolte in `psyHypMorphingCanvas.ts`: il seme del ciclo
cambiava rotazione, centro, zoom e deformazione a ogni forma nuova; la forma
di partenza veniva ricalcolata; impostazioni di fase, misura, dettagli,
riempimento e contorno cambiavano a gradino; i salti fra tratti separati
venivano disegnati come linee attraverso la figura; colpo, torsione e
bagliore seguivano i transienti grezzi; il passaggio si fermava ai capi.
Aggiunto un rilassamento a metà passaggio che scioglie i grovigli in curve.
Misura in Electron (differenza fra frame, colore premoltiplicato): picco
massimo da 70–124 a 23–30, scatti netti da 6–11 a 0–2 per prova. 1007 test
verdi (5 nuovi), typecheck, lint. DEP-001 `NON COINVOLTO` (l'interludio usa
PsyHyp ma la sua programmazione non cambia), DEP-002 `NON COINVOLTO`.

## Print2D più presente, DELIQUESCENCE solo nel Respiro Profondo — 2026-11-28

**FATTO.** Disposizioni del Capo Supremo: «dobbiamo fare vedere di più
print2d» (scelta: rotazione ordinaria + Respiro Alto) e «delisquence solo in
respiro profondo». In `brainRendererSelector.ts`: Print2D esce
dall'esclusione story-cycle (prima compariva solo in Riattivazione) ed entra
fra i compatibili non prioritari del Respiro Alto; resta fuori dal pool dei
regimi bassi e resta non persistente (hold 1). DELIQUESCENCE è escluso dalla
`decompression` (`DECOMPRESSION_EXCLUDED_RENDERERS`); nel `respiro-profondo`
resta dominante al 95%. Test del selettore aggiornati alla nuova regola,
860 test brain verdi, lint pulito; typecheck con 2 errori preesistenti in
`brainTransitionGrammar.ts` (file non tracciato, lavoro in corso altrui).
DEP-001 e DEP-002 `NON COINVOLTO`.

## Nuove grammatiche di morphing V1 — PIANO-068 — 2026-11-28

**FATTO, collaudo a schermo da eseguire (MACRO-053).** Brief Visual e nota
del Vicario in `team/briefs/`. Per decisione del Capo Supremo («il morphing
è un morphing, non c'entra con Brain»; scelta: «Nuovi algoritmi») le due
grammatiche V1 sono nuovi algoritmi del Morphing accanto a Liquid, Oniric e
PsyHyp: **Black Panel Reveal** (`blackPanelMorphingCanvas.ts`, nero
dominante, pannelli-soglia con frammenti della materia) e **Fluid Lattice
Morph** (`fluidLatticeMorphingCanvas.ts`, isole dai bordi della materia,
membrane incandescenti, forma che si trasforma senza soste — disp. «fluire
di più e pulsare di meno»). Nel menu «Algoritmo» e nella rotazione
automatica; colori dal Color State esistente. Brain non toccato, salvo la
data di VARCO DOMINA sospesa (nota §2, `DOMINA_DATE_OVERLAY_SUSPENDED`).
Typecheck, lint, test, resa reale in Electron con ritmo simulato.
Da decidere: le scritte di connessione e conto alla rovescia di DOMINA
(PIANO-068 §4, 2.3). DEP-001 e DEP-002 `NON COINVOLTO`.

## Morphing 2001 disattivato, non cancellato — 2026-11-28

**FATTO.** Disposizione del Capo Supremo: «Morphing Algoritmo 2001 da
disattivare non togliere», «non si cancella nessun morphing». Elenco
`DISABLED_MORPHING_ALGORITHMS = ['2001']` in `src/shared/types.ts`: il 2001
esce dalla rotazione automatica, nel menu resta visibile come «2001
(disattivato)» non selezionabile, e una configurazione salvata col 2001 si
apre in Liquid senza essere riscritta. Codice, preset, transizioni e
documentazione del 2001 restano; per riattivarlo basta togliere l'id
dall'elenco. Calendario VARCO DOMINA (1997–2001) non toccato. 986 test verdi
(2 nuovi), typecheck, lint. DEP-001 `NON COINVOLTO` (il mazzo dell'interludio
80/20 usa già solo Oniric e PsyHyp), DEP-002 `NON COINVOLTO`. Il mega brief
Visual del 28/11 (sei grammatiche) è arrivato troncato al §22 e non è ancora
archiviato né pianificato.

## Barra della storia disattivabile — 2026-11-28

**FATTO, verifica a schermo da eseguire.** Disposizione del Capo Supremo:
togliere la barra di sinistra con la storia, con opzione spenta di default,
lasciando solo il box in basso dei log (`BRAIN // PROCESSO`). Nuova
impostazione `showStoryPanel` (default `false`, normalizzata in
`settings.ts`, casella «Barra della storia» nel pannello). Da spenta il box
dei log vive staccato in basso a sinistra, sempre visibile (opacità 0,4),
nascosto solo dentro i nodi e in DOMINA come prima; da accesa tutto torna
com'era. 984 test verdi, typecheck, lint. DEP-001 e DEP-002 `NON COINVOLTO`.

## Nodi animati: fondo nero invariato — PIANO-065 — 2026-11-28

**FATTO, collaudo a schermo da eseguire (MACRO-050).** Il nero degli SVG di
`config/animated-svg/` non cambia più: filtro Filter Psiche senza effetto
sul nero, niente lampo d'inversione, contrasto ≥ 1, fondo `#000000`.
Dettagli in PIANO-065. DEP-001 e DEP-002 `NON COINVOLTO`.

## VARCO DOMINA — data, scritte, connessione — PIANO-067 — 2026-11-28

**FATTO, collaudo a schermo da eseguire (MACRO-052).** Disposizioni del
Capo Supremo: data `15.06.1999 - 01:37` (giugno–settembre 1997–2001, ora
fissa per ingresso, sempre notturna 22:00–04:59); «VARCO DOMINA» lampeggiante ai lati durante il
viaggio; dentro DOMINA «DOMINA SPACE-TIME CONNECTION ACTIVE» in basso e a
destra «CONNECTION LOST IN mm:ss» da 20–45 s; allo zero ritorno automatico
nella rete, riaffioramento al 75% della connessione. Sotto pressione delle
risorse le foto glitchano col Varco Percettivo come i raster ordinari. 982 test verdi,
typecheck, lint, resa reale delle scritte in Electron. Interpretazioni da
confermare (stile «nirvana cyberpunk», lati): PIANO-067 §7. DEP-001 e
DEP-002 `NON COINVOLTO`.

## VARCO DOMINA — PIANO-067 — 2026-11-27

**PRIMA CONSEGNA, collaudo a schermo da eseguire (MACRO-052, branch
`feat/varco-domina`).** Brief Visual e nota del Vicario in `team/briefs/`.
`D` `D` (Control fuori dai campi di testo, oppure Output) apre il varco:
glitch → rete neurale esistente → fuga attraverso la rete → buco nero
(lente, disco di materia) → tunnel iperveloce → data VHS `GG.MM.AA` in
basso a destra → foto di `config/domina-images/` che riaffiorano in 50 s
nei renderer ordinari, data in basso a sinistra. `D` `D` di nuovo: le foto
perdono presa, ritorno nella rete, storia pronta o vagare (mai la storia
interrotta). Ciclo dichiarativo unico (`brainVarcoDominaCycle.ts`);
generazione sospesa dall'ingresso al ritorno. Deroga Camera VARCO DOMINA
registrata in `agents.md`. Cartella vuota/illeggibile → varco non aperto,
motivo nel log. Verificato: 979 test verdi (18 nuovi), typecheck, lint,
resa reale in Electron di passaggio, data e riaffioramento (foto di prova,
non in `config/`). Durante la sessione sono comparse 6 PNG in `config/domina-images/`, non
ancora provate nel ciclo completo. **Mancano**: misure GPU sulla macchina del live,
collaudo del Capo Supremo. Scelte V1 da validare: PIANO-067 §6. DEP-001 e
DEP-002 `NON COINVOLTO`.

## Nessuna storia di una sola immagine dentro un nodo — 2026-11-21

**FATTO, da verificare dal vivo.** Segnalazione del Capo Supremo: sessioni
con UNA immagine sola dentro un nodo, mentre si vedevano finire altri
denoising. Causa verificata nel log `session-2026-11-21-15-23-23.txt`
(14:28:40 e 14:32:12): la generazione della storia successiva, rallentata
dalle pause d'inferenza, arrivava alla deadline con una sola immagine e
`psichedel.ts` copiava quella nelle altre 3 posizioni; la storia «completa»
entrava nel nodo e i denoising seguenti andavano alla storia dopo. Ora a
deadline scaduta si riusa solo con almeno 2 immagini vere (soglia di
ingresso nel nodo), alternandole; con una sola si continua a generare. Vale
anche per la copia durante l'inferenza. Test aggiornato in
`brainPipeline.test.ts` (fissava il vecchio comportamento), 2 nuovi in
`psichedel.test.ts`; 961 verdi, typecheck, lint. DEP-001 e DEP-002
`NON COINVOLTO`.

## FLUID BIND — riscontro del Capo Supremo — PIANO-066 — 2026-11-21

**FATTO, collaudo a schermo da eseguire (MACRO-051).** Riscontro: il fluido
non deve ripetere il disegno della figura; molte più parti in moto,
all'unisono e con tempi diversi. Ora la materia è a tinta piena nel colore
locale della regione (nessun pixel copiato); ogni legame è un fascio fino a
5 filamenti a ventaglio (3 in low power) con attacchi propri; ogni colpo
muove tutti i filamenti dei legami chiusi, ciascuno con ritardo (fino a
mezzo battito) e durata propri; legami fino a 5 (3 in low power) —
segnalato in PIANO-066 §6.2 punto 6. Silenzio: fermo in ~3 s. 959 test
verdi, typecheck, lint. Dettagli in PIANO-066 Fase 4. DEP-001 e DEP-002
`NON COINVOLTO`.

## FLUID BIND — nuovo renderer Brain, primo gate — PIANO-066 — 2026-11-21

**PROTOTIPO CONSEGNATO, collaudo a schermo da eseguire (MACRO-051).**
Specifica del Capo Supremo del Visual Design e nota del Vicario archiviate in
`team/briefs/`. Renderer `fluid-bind` (`brainFluidBindCanvas.ts`), **solo
selezione manuale**: rotazione e pool di regime da decidere dopo il collaudo.
Regioni salienti in casa (gruppi di colore, niente fondo né strisce); 1–3
legami fra masse separate da un vuoto senza bordi; il ponte è fatto dei
pixel delle due regioni, il colore migra; il bordo si protende, si gonfia
all'arrivo dell'impulso. Beat → un impulso su un legame; lowMid → crescita
e nascite; low → spessore; mid/high brevi; pressione → tensione. In
silenzio niente nasce né cresce, dopo ~2 s nessun ridisegno, il legame
resta. Verificato su 24 raster reali e con resa reale in Electron; **limite**:
10 raster su 24 senza legami (l'host sostituisce). 957 test verdi,
typecheck, lint, vite build. Materiale in `working/validation/piano-066/`.
Questioni aperte per il Capo Supremo e per l'Analisi Audio: PIANO-066 §6.
DEP-001 e DEP-002 `NON COINVOLTO`.

## CUT-OUT: più elementi, più moto, filamenti slime — 2026-11-19

**FATTO, collaudo a schermo da eseguire (MACRO-047).** Richieste del Capo
Supremo: «non anima, troppo pochi oggetti»; filamenti più opachi, slime,
col colore dominante della zona reso psichedelico. Causa verificata su 24
raster: il filtro visi scartava quasi tutto (7 immagini senza elementi,
mediana 2). Filtro visi a 0,5, 10 gruppi di colore, area minima 0,15%,
fino a 16 elementi e 5 gesti per colpo, ampiezza 3,5% / 9°; dopo: 1
immagine a 0, mediana 7. Slime opaco (0,95) da 2 px con goccia e riflesso,
tinta dominante del pezzo a saturazione piena (dettagli in PIANO-062 §6).
933 test verdi, typecheck, eslint. DEP-001 e DEP-002 `NON COINVOLTO`.

## Nodi animati senza glitch; CUT-OUT sfumato con colata di colore — 2026-11-15

**FATTO, collaudo a schermo da eseguire (MACRO-050, MACRO-047).** Richieste
del Capo Supremo: (1) togliere o attenuare il glitch entrando nei nodi con
gli SVG animati, troppo forte — tolto del tutto (nodo e rete durante
l'ingresso verso un nodo animato); (2) CUT-OUT: contorni più sfumati e una
colata di colore psichedelica dal contorno vecchio al nuovo a ogni gesto,
per dare fluidità (dettagli in PIANO-062 §6 e PIANO-065 §4). Secondo
giro: colata senza lampo sul colpo, più tenue e lenta («colla»); SVG nei
nodi dal 75% al 50%. Terzo giro: la colla non esce dalla sagoma del pezzo;
filamenti colorati collegano contorno vecchio e nuovo. Quarto giro: nessun
elemento mobile su pelle/visi (stima in casa); fili più fitti e sfrangiati. Typecheck,
eslint, 929 test verdi. DEP-001 e DEP-002 `NON COINVOLTO`.

## STORY CONSTELLATION: nodi con SVG animati — PIANO-065 — 2026-11-11

**FATTO, collaudo a schermo da eseguire (MACRO-050).** Richiesta del Capo
Supremo: ogni tanto, e quando c'è da aspettare, entrare in un nodo e animare
uno dei 3 SVG di `config/animated-svg/`; almeno 3 navigazioni su 5, non
spesso; 3–9 s; animazione e colori a ritmo con filtri Filter Psiche e glitch
Max Headroom. Fatto: blocchi di 5 navigazioni con 3 visite (prima quelle in
cui a fine giro non c'è una storia pronta, obbligatoria quando le navigazioni
rimaste bastano appena); stessa soglia d'ingresso/uscita delle storie;
orologio SMIL a spinte sul kick, fermo in silenzio; variante Filter Psiche come
filtro SVG + dinamiche colore di Filter Psiche; bande strappate con frangia,
scanline e neon su beat forte a inizio battuta. Aggiornamenti stesso giorno: permanenza verificata 3–9 s su
orologio reale (dissolvenza compresa); dopo 20–35 s senza ingressi si entra in
un nodo animato; fondo sempre scuro, SVG al 75%, solo varianti che lasciano
scuro il buio; sidebar sempre nascoste dentro i nodi. Nuovo IPC di lettura (serve `pnpm build`, fatto). 927 test
verdi, typecheck, eslint. DEP-001 e DEP-002
`NON COINVOLTO`.

## ANIMATRONIX: morph senza spirali, avanzamento sul kick — 2026-11-10

**FATTO, collaudo a schermo da eseguire.** Richiesta del Capo Supremo:
nel morph fra un raster e l'altro si vedevano ancora movimenti a spirale;
ANIMATRONIX deve seguire di più la musica. Diagnosi (fatto verificato in
test): fra raster di scene diverse il block matching di `computeMorphFlow`
dà corrispondenze quasi casuali; levigate formano vortici (rapporto
rotazione/gradiente 0,32). Fatto: del flusso si tiene solo la parte
irrotazionale (`curlFreeFlow`, Helmholtz su 32×32), rapporto ora < 0,05.
Musica: con segnale attivo il tempo della fase avanza a spinte sul
`kickEnvelope` (45% fra i colpi, fino a 205% sul colpo), integrato nel tempo
quindi senza scatti; peso dell'energia da ±15% a ±30%, bande pesate
low/lowMid > mid/high. Silenzio invariato (piano minimo 0,3, nessuna spinta).
Typecheck, eslint, 900 test verdi. DEP-001 e DEP-002 `NON COINVOLTO`.

## Glitch Max Headroom nel Varco — PIANO-064 — 2026-11-10

**FATTO, collaudo a schermo da eseguire (MACRO-049).** Richiesta del Capo
Supremo: glitch tipo Max Headroom nei glitch sulle storie. Interpretati come
il Varco Percettivo (`brainRendererHost.ts`). Stesso armo, inviluppo e
moltiplicatori di regime; cambia la grammatica: bande del fotogramma congelato
strappate di lato a scatti (12 fps, 8 in low power; 5 bande, 3 in low power)
con frangia ciano/magenta, scanline, strisce al neon con deriva a scatti.
Senza un canvas leggibile (WebGL/SVG) restano scanline e strisce. 886 test
verdi, typecheck, eslint. `glitch-morph` non toccato. DEP-001 e DEP-002
`NON COINVOLTO`.

## Seconda passata sui volti — PIANO-063 — 2026-11-10

**INTEGRATA, collaudo dal vivo da eseguire (MACRO-048).** Aggiornamento
stesso giorno: il Capo Supremo ha approvato la prova («molto meglio») a
condizione di non perdere performance. Passata nel worker, al massimo 2
volti, volti oltre 140 px saltati, mai sull'interludio, spenta in
`lowPowerMode`, casella nel pannello (default accesa). Primo collaudo: volti
ok, ma un volto costa circa 12 s di GPU e i `gap RAF` salgono da 6,3 a 8,5
al minuto. Ora la passata è un'inferenza separata regolata dallo scheduler
termico (cooldown e backoff dei gap RAF), e la scena esce già rifinita.
Tutti i file SD sono locali (anche il VAE decoder, prima scaricato).
Restano in rete: tokenizer CLIP, Qwen, opus-mt. Da ricollaudare. Diagnosi: tutti i raster a UNet 448×256, volti di
20–60 px; il negative prompt contiene già `distorted faces` e non basta.
Scelta del Capo Supremo: seconda passata solo sul viso. Nuovo modulo puro
`sd15FaceDetail.ts` (11 test): YuNet a tasselli, ritaglio con contesto,
img2img a forza 0,4, ovale sfumato, media di colore. Prova con
onnxruntime-node su raster veri con prompt e seed dal log: volti piccoli e
medi nettamente ricostruiti, nessuna cucitura visibile; soglia YuNet 0,8
perché a 0,72–0,75 prendeva nuche per volti. App non modificata. DEP-001 e
DEP-002 `NON COINVOLTO`.

## CUT-OUT — nuovo renderer Brain — PIANO-062 — 2026-11-10

**FATTO, collaudo a schermo da eseguire (MACRO-047).** Brief del Capo
Supremo archiviato in `team/briefs/brief-cut-out-animation-2026-11-10.md`.
Decisioni del Capo Supremo: gesti a evento (nessuna deroga al Silenzio),
riempimento locale delle parti nascoste, mazzo ordinario più pool basso.
Fatto: renderer `cut-out` (`brainCutOutCanvas.ts`). Segmentazione per colore
in casa; lastra con fondo ricostruito; al massimo 5 elementi (3 in low
power), ognuno ≤ 14% del quadro. Un gesto alla volta, solo su beat (elementi
`low`) o transiente di banda, poi la posa resta; passo a 12 fps; in silenzio
nulla avanza. Registrato in tipo, registro, selettore, tendina ed etichetta.
874 test verdi, typecheck, lint, vite build. **Limite misurato su 24
raster**: la segmentazione per colore prende bene capi ben contrastati, ma
a volte anche strisce di parete, e spezza i volti in primo piano. Strade A/B/C
da decidere (piano §6). DEP-001 e DEP-002 `NON COINVOLTO`.
Collaudi dello stesso giorno: «fermo» → corretti blocco sotto pressione,
ampiezze, numero di elementi (fino a 10) e gesti contemporanei (fino a 3); il
regime ha una soglia minima 0,6 sull'ampiezza (scostamento dal contratto
comune, da confermare). Dettagli nel piano §6.

## Linee guida delle storie: scribacchini e Qwen separati — 2026-11-06

**FATTO, solo documento.** `docs/linee-guida-storie-brain.md` riscritto su
richiesta del Capo Supremo: chi fa cosa (scribacchini / Qwen 0.5B / Stable
Diffusion), cosa vede Qwen (solo la riga), regole della storia separate da
quelle della riga. Nuove regole della riga: autosufficiente, secondari
descritti o senza nome, scena ferma nel primo assetto, materiale nominato
(le ultime due da verificare al collaudo). Nessun codice. DEP-001 e DEP-002
`NON COINVOLTO`.

## STORY CONSTELLATION — PIANO-061 — 2026-11-06

**FASE 1 FATTA, collaudo a schermo da eseguire (MACRO-046).** Branch
`feature/story-constellation`. Decisioni del Capo Supremo: Three.js accettato,
deroga Camera per STORY CONSTELLATION accettata (in `agents.md`), costellazione
anche all'avvio senza raster, giri di 5/15/25 s a caso. Fatto: 48 nodi-storia
su `Points` + `LineSegments` come l'esempio Three.js; pulse a evento che
parte dal nodo fuoco e attraversa gli archi (fuoco > vicini > periferia);
colore come metabolismo del regime bio-percettivo; residuo di memoria sul
nodo della storia conclusa. Ciclo: STORIA → ANIMATRONIX → COSTELLAZIONE →
confine di storia. Interruttore `STORY CONSTELLATION` nel pannello, default
spento. Aggiornamento stesso giorno: la camera naviga dentro la rete in giri
da 5/15/25 s, cerca il nodo della storia pronta, ci entra (nodo → massa →
campo → raster per soglia di luminanza), la storia scorre tutta, poi esce
dallo stesso nodo lungo la stessa soglia e cerca altre storie. Con la
costellazione attiva, se la storia successiva non è pronta si resta nella
rete invece della Riattivazione. Revisione: velocità di navigazione
costante (150 u/s) con virata limitata, nessuno scatto ai cambi di meta;
partenza dal centro della rete; colore di nodi e linee che ruota a ogni
beat; pixel ratio 0,75, niente antialias. 855 test verdi, typecheck, lint, vite build.
DEP-001 e DEP-002 `NON COINVOLTO`.

## Vector Morph: contorni a livello di oggetto — PIANO-060 — 2026-11-06

**FATTO, collaudo a schermo da eseguire (MACRO-043).** Disposizione del Capo
Supremo: contorni meno dettagliati e frammentati. Misurato su 96 raster: il
motore SNIC veniva scartato sempre e a schermo arrivava VTracer (mediana 59
forme, max 227). Ora la fusione delle regioni è gerarchica (Ward sul grafo di
adiacenza: i frammenti cadono prima dei contorni degli oggetti), ogni confine
fra due forme è semplificato e arrotondato una sola volta (niente fessure) e
SNIC passa se strutturalmente usabile. Dopo: SNIC 96/96, mediana 23 forme,
max 24, mediana 272 ms invece di 941. `snicMaximumRegions` 72 → 24;
`minimumStrongEdgeRecall` rimosso. Il moto (PIANO-057) non è toccato. DEP-001
e DEP-002 `NON COINVOLTO`.

## Immagini nuove prima delle vecchie — 2026-11-06

**FATTO, collaudo dal vivo da eseguire.** Disposizione del Capo Supremo: con
immagini nuove pronte si va a quelle, senza attendere le vecchie. Verificato
nel codice: con la storia successiva già pronta la Riattivazione partiva
comunque e la tratteneva per tutta la durata (≥ ~70 s). Ora: storia pronta al
confine → nessuna Riattivazione; storia pronta durante la Riattivazione →
interruzione al primo beat. In entrambi i casi, e all'uscita dal ricircolo,
morph rapido dall'immagine a schermo alla nuova (`firstFrameTransitionMs`,
2,5 s). ANIMATRONIX non cambia. PIANO-054 (bozza) va rivalutato: la
Riattivazione ora gira solo mentre la storia nuova non è pronta. DEP-001 e
DEP-002 `NON COINVOLTO`.

## Decompressione: replay di `decompressione-8` e `-9` — 2026-11-06

**DIAGNOSI, nessun codice modificato.** Richiesta del Capo Supremo: usare i
nuovi campioni per tarare la decompressione. Il regime experimental emette
`decompression` su 0 file su 7 (compresi `-7`, `-8` e `-9`). Sui nuovi
campioni bande, griglia e volume sono piatti: sale soltanto l'ancoraggio
all'avvio, quindi si legge `pressurized`. Il calo massimo di `constraint`
è 0,005–0,009, contro un deadband di 0,07, e nessuna taratura lo rende
raggiungibile. Misurato fuori dal motore: in `-8`/`-9` lo spettro si chiude
dall'alto (centroide 3.790→2.395 Hz e 1.900→1.056 Hz) a volume costante, una
forma assente dai tre `decompresisone*`. In `-8` la chiusura cade dentro i
9,5 s di avvio `unresolved`. Da decidere (Analisi Audio): quale osservabile
definisce la decompressione; servono campioni ≥ 40 s. Dettagli in
`working/calibration-v1/decompressione-8-9-replay-2026-11-06.md`. Brief al
Capo Supremo dell'Analisi Audio con le decisioni D1–D6:
`team/briefs/brief-ingegneria-decompressione-non-tarabile-2026-11-06.md`.
**Risposta dell'Analisi Audio** archiviata in
`team/briefs/brief-audio-decisioni-decompressione-2026-11-06.md`: taratura di
pesi, soglie, bande e classificazione della decompressione sospesa;
regolarità ≠ costrizione; chiusura spettrale da sola non è decompressione;
`-8`/`-9` positivi da riverificare all'ascolto; marcatura temporale
obbligatoria; robustezza al guadagno obbligatoria. Autorizzata solo
diagnostica. Verifica D5 eseguita: l'ipotesi saturazione su `-8`/`-9` è
smentita (basse con pochi attacchi, escursione 7–8 dB). La misura +12 dB su
`decompresisone-1` (0,64→0,35) è superata da PIANO-059: era in clipping
reale.
In attesa: marcatura `mm:ss` dei campioni; chi la esegue lo stabilisce il
Capo Supremo.
DEP-001 e DEP-002 `NON COINVOLTO`.

## Direttive a Qwen per le fasi oniriche — PIANO-058 — 2026-11-06

**IN_PROGRESS (MACRO-044).** Fase 0 completata su direttiva vincolante del
Vicario: workflow cumulativo Soglia → Qwen(Soglia) → Qwen(Soglia +
Metamorfosi) → Qwen(Soglia + Metamorfosi + Condensazione), una sola
definizione delle fasi, «STORY SO FAR» ritirato, log per fase; 820 test
verdi. DEP-002 `AGGIORNARE` solo per isolamento. Disposizione del Capo Supremo:
Soglia = riga degli scribacchini; Metamorfosi, Condensazione ed Eco con
direttive a Qwen, che crea i prompt di Stable Diffusion. Misurato nei log
dal 19 al 31 ottobre: 151 fasi accettate su 186, di cui 22 ricopiano il
brief di fase; osservati cambi di genere, luogo e vestito. Da decidere D1–D5,
fra cui quale immagine richiama l'Eco. Posizione del Vicario acquisita
(`team/briefs/brief-vicario-fasi-qwen-materia-distintiva-2026-11-06.md`):
descrizione della persona sempre nel prompt raster, nessun metalinguaggio,
fasi distinte, materia distintiva trasformata e non sostituita, poi +10%
parole; mappata come D6–D10. Il metalinguaggio nasce dal nostro prompt a
Qwen («IMAGE 1 (THRESHOLD)», direttive con «image n»). Eseguite D7 (50
parole) e D8 (rifiuto del metalinguaggio, `echo` escluso), 824 test verdi.
Banco locale (§4.3 del piano): l'estrazione di persona/luogo/azione/oggetti
non regge con Qwen 0.5B; i principi di filosofia.md §2 nella richiesta di
fase portano le fasi senza materia da 38/48 a 3/24. Provati NSFW-3.2-1B e
LFM2.5-2.6B: entrambi negativi. **Compromesso pronto per i test visivi**
(§4.5): Qwen 0.5B, richiesta di fase con i principi, workflow cumulativo,
D6 e D2 di compromesso da confermare. Aperti: persona alla lettera rara,
cambi di genere. DEP-001 `NON COINVOLTO`.

## Vector Morph: conformità e budget — PIANO-057 — 2026-11-04

**BOZZA, attende approvazione (MACRO-043).** Richiesta del Capo Supremo: un
piano serio per migliorare Vector Morph. Verificato nei log (8–31 ottobre):
346 scene, mediana 51 forme, il 67% nel regime ultra pesante, dove si
deformano al massimo 10 geometrie. Verificato nel codice: camera con
parallasse coordinata, eco a quadro intero, fasi a orologio e pavimenti di
moto nel silenzio, in contrasto con il Protocollo. Proposte: togliere camera,
eco, orologio e pavimenti; abbassare `snicMaximumRegions` al valore misurato
sui raster archiviati. Nessun codice modificato. DEP-001 e DEP-002 `NON COINVOLTO`.

## Brief del Vicario: Riattivazione compatta e sequenze raster — 2026-11-02

**ACQUISITO, nessun piano aperto e nessun codice modificato.** Testo integrale
in `team/briefs/brief-riattivazione-compatta-sequenze-raster-2026-11-02.md`.
Punti in attesa di decisione del Capo Supremo: la durata di 6–12 s (limite 15 s)
non è compatibile con PIANO-054, che prevede ~34 s con una storia conclusa e
nessun tetto, né con un raster per ogni storia in ogni Riattivazione; la
successione semplice di raster del brief §8 confligge con il Check Transizione
e va chiarita per il Check Silenzio. DEP-001 e DEP-002 `NON COINVOLTO` per ora;
da rivalutare nel piano delle sequenze.

## ANIMATRONIX senza morphing a spirale — PIANO-056 — 2026-10-31

**BOZZA, attende approvazione (MACRO-042).** Segnalazione del Capo Supremo: il
morphing a spirale è ancora visibile. Verificato: la rotazione ritirata con
PIANO-047 non esiste più in sorgente e bundle. Ipotesi non misurata: il vortice
viene dal morph a flusso del 2026-09-24, attivo su 26 passaggi su 32 nella
sessione del 2026-10-31. Proposta: rimuoverlo e riusare la riserva radiale, con
il rischio di passaggi più piatti. Nessun codice modificato. DEP-001 e DEP-002
`NON COINVOLTO`.

## Nessun italiano nella generazione delle storie — PIANO-055 — 2026-10-31

**BOZZA, attende approvazione (MACRO-041).** Segnalazione del Capo Supremo:
base curata in inglese, ma storia a video in italiano. Verificato sul log del
2026-10-31: le righe base restano inglesi; l'italiano nasce solo nelle storie
«Questo sogno» (percorso DEP-002, 2 su 9), entra nei prompt di Stable Diffusion
(8 raster su 36) e si propaga a continuità e memoria lunga. Il prompt contiene
tre innesti italiani; che ne siano la causa è dedotto, non provato. Nessun
codice modificato. DEP-001 `NON COINVOLTO`; DEP-002 `AGGIORNARE`.

## Riattivazione semplice e oblio progressivo — PIANO-054 — 2026-10-31

**BOZZA, attende approvazione (MACRO-040).** Disposizione del Capo Supremo:
semplificare le Riattivazioni e ridurre progressivamente i raster più vecchi,
conservando i più significativi del sogno. Il divieto di ripetere un raster è
stato ritirato lo stesso giorno. Decisa dal Capo Supremo la significatività per
fase onirica (eco → metamorfosi → soglia → condensazione) e un raster sempre
conservato per ogni storia, anche la più vecchia. Proposte da approvare:
valori 3 e 2 per le due storie più vicine (D2); un solo passaggio con fine a
fotogrammi sul beat (D3). Nessun codice modificato. DEP-001 e DEP-002 `NON COINVOLTO`.

## Libertà esplicita e blocco immagini d'emergenza — PIANO-053 — 2026-10-19

**COMPLETATO.** Precisazione vincolante del Capo
Supremo: il vecchio checkbox `Emergenza: ripristina il testo esplicito delle
frasi` va rifatto. Non deve più ripristinare, conservare, verificare o
riscrivere testo: quando acceso deve soltanto impedire l'inferenza dei frame
il cui prompt immagine è riconosciuto esplicito; quando spento il modello è
libero. Il nuovo nome pianificato è `blockExplicitImages`, default spento; la
vecchia chiave non viene migrata automaticamente perché aveva significato
opposto. Il vecchio ripristino, i suoi rilevatori in Coscienza Onirica e i
fallback di reinserimento sono stati rimossi.

Il controllo indipendente della Sessione pubblica resta
`Evita bambini nelle immagini vicine a scene esplicite`, con semantica,
vicinanza, termini e default attuali. PIANO-053 riusa il punto di confine
prima di `imageGenerator.generate` e `RASTER_FALLBACK_SVG`: nessuna
riscrittura alternativa e nessuna nuova AI. DEP-001 `NON COINVOLTO`;
DEP-002 `AGGIORNARE` per rimuovere il vecchio ripristino anche dal percorso
compatibile «Questo sogno».

Il rilevatore del blocco usa soltanto azioni sessuali esplicite. I criteri
larghi storici (`finger(s)`, `pleasure`, `intimacy`) restano confinati alla
protezione bambini e non possono bloccare immagini innocue.

Verifica: test mirati 104/104, suite completa 816/816, typecheck e lint verdi;
build completa app/ZIP/DMG verde. Avvio reale della Control Window riuscito.
L'ispezione automatizzata della finestra non era disponibile per i permessi
macOS di Computer Use; la nuova etichetta è presente nel bundle compilato.

## Bambini evitati vicino alle scene esplicite — 2026-10-19

**CONSEGNATO**, disposizione del Capo Supremo: negli episodi nati da una frase
del pubblico, se la scena, la precedente o la successiva sono esplicite
(`containsExplicitAdultContent`), quella immagine riceve nel negative prompt
`CHILD_SAFETY_NEGATIVE_TERMS` (`childSafetyNegativePrompt`, `psichedel.ts`).
Ritirato il filtro precedente che scartava le frasi (`brainMinorProtection`).
PIANO-052: la protezione è attivabile dal checkbox nel riquadro Sessione
pubblica, resta attiva di default anche per impostazioni precedenti e usa
soltanto `child, children, kid, young girl, young boy`; rimossi `minor`,
`teenager`, `schoolgirl`, `schoolboy`, `baby`. Riscrittura delle frasi del
pubblico legata alla sola ultima riga di contesto. La codifica CLIP completa
il prompt con blocchi vuoti quando il negative prompt è più lungo (prima
falliva). 810 test verdi; typecheck e lint verdi.
Build completa app/ZIP/DMG verde.

## Righe degli scribacchini come immagini — 2026-10-19

**IMPLEMENTATO — PIANO-051 (MACRO-039)**, collaudo aperto. Vecchia catena
storia Qwen / Visual Plan / «Questo sogno» registrata come DEP-002. Disposizione del Capo Supremo: le righe
curate diventano direttamente i prompt delle immagini; Qwen riscrive solo le
frasi della Sessione pubblica, con le regole degli scribacchini, prima di
scriverle in `brainPhrases.txt`. Integrazioni dello stesso giorno: concetti del
Visual Plan mantenuti nella scrittura in quartine (soglia, metamorfosi,
condensazione, eco); ogni frase pubblica genera una quartina legata agli
elementi principali della storia in corso. Riprogettato: ogni riga
degli scribacchini è una quartina (riga letterale = Soglia, Qwen scrive
Metamorfosi, Condensazione, Eco); frase pubblica riscritta in riga legata
alla storia; opzione «testo esplicito» per tutti; nessuna frase del pubblico
persa. Aperta D3.
Corretto nello stesso giorno il parser delle etichette (`canonicalEnvelopeLabels`):
`### STORY`, `**BRIDGE**`, `Bridge` e `---` non entrano più nei prompt.

## 1.0.0-rc.10 — Brain pronto per l'esordio in pubblico — 2026-10-11

Collaudo del Capo Supremo: «test ok», «Brain pronto per l'esordio in
pubblico». Rilascio `1.0.0-rc.10` dal branch `feature/dmx-color-controller`:
PIANO-050 (guidance, negative prompt anatomico, qualità low/mid/high,
pannello riordinato), prompt raster libero («chi sogna non è Stable
Diffusion»), preset Pantone e rotazione colori 30–100 s, DMX Color
Controller (PIANO-048). Nota alla squadra in
`team/briefs/nota-complimenti-rc10-2026-10-11.md`.

Restano aperti: percezione dei propri raster da parte di Brain e della
coscienza (principio stabilito, non implementato, in attesa di decisione);
integrazione DMX con Brain/Morphing (PIANO-049, bozza).

## Chi sogna non è Stable Diffusion — 2026-10-11

**CONSEGNATO**, disposizione del Capo Supremo (testo originale nel commento
di `buildPsychedelImagePrompt`). Segnalazione: la generazione produce coppie
di fotogrammi simili (1≈2, 3≈4). Dal prompt raster sono stati ritirati
`VISUAL CONTEXT` (testo dei fotogrammi precedenti, 2026-10-08) e l'etichetta
`CURRENT MOMENT n/4 — FASE` (2026-10-08): passavano concetti fra immagini
dentro il generatore. Ora il prompt è: momento corrente + `INVARIANT`
(soggetto ad alto livello). Visual Plan, brief di fase e qualità per fase
invariati. Che le coppie spariscano è un'ipotesi da confermare a schermo.
796 test verdi, typecheck e lint verdi. DEP-001 `NON COINVOLTO`.

Principio del Capo Supremo (2026-10-11, testo originale): «è BRAIN e la sua
coscienza guardano quelle immagini, SONO loro che devono dare la
continuità». **Fatto verificato**: oggi non lo fanno — Coscienza Onirica
riceve solo percezioni audio (`audioPrimed`); storia, Visual Plan e memoria
lavorano sui testi scritti da Brain, non sui raster generati; nessun modulo
descrive o percepisce l'immagine prodotta. **Aperto, in attesa di
decisione**: se e come dare a Brain la percezione dei propri raster (nuovo
meccanismo: costo GPU, modifica della costituzione di Coscienza Onirica).

## Corpi deformati: guidance e negative prompt — 2026-10-11

**IMPLEMENTATO — PIANO-050 (MACRO-038)**, disposizione del Capo Supremo sui
corpi deformati, soprattutto femminili. Causa: generazione senza
classifier-free guidance (`single-conditional`, MACRO-009). Ora `cfg-batch`
con la scala 7 del manifest e negative prompt solo anatomico, modificabile dal pannello;
livello di qualità `low` (default: 8/10/14 step), `mid` (10/13/19), `high`
(step di `config/brainRendering.json`). Interludio a ramo singolo; lo zoom
annidato tiene i suoi 22 step e con la guidance costa il doppio. Pannello
diviso in riquadri per funzione. 801 test verdi, typecheck e lint verdi.
DEP-001 `MANTENERE` (spostato in «Avanzate», comportamento invariato).
**Aperto**: collaudo a schermo (TASK-050-06).

Checkpoint: il codice usa PornMaster (verificato con gli hash); la
sostituzione con Realistic Vision di `skills.md` non era mai entrata nel
codice. Documentazione allineata; per disposizione si resta su PornMaster.

## Grammatica narrativa e formato della risposta — 2026-10-11

**CONSEGNATO — brief del Vicario** (`team/briefs/brief-correzione-grammatica-narrativa-2026-10-11.md`):
«Connect the source prompts causally» e «exactly 4-6 complete chronological
sentences» sostituite alla lettera.

**CONSEGNATO — COLORS non si chiede più al modello**, su valutazione chiesta
dal Capo Supremo («se obsoleto, togliamolo»). TITLE (21 usi), STORY, BRIDGE
(continuità fra storie) e INVARIANT (prompt raster, Visual Plan) sono
attivi; COLORS no: la palette non entra nella generazione (filosofia.md
§2.2), le luci usano il raster, il modello la scriveva nell'11% delle
storie. Formato a 4 righe; il parser accetta ancora COLORS se compare;
i renderer ricevono la palette di riserva come già nell'89% dei casi.
Tolto anche «and the five-color palette» dal moto di coscienza. Il
riferimento a Color Direction nella nota del Vicario è superato (rimosso
lo stesso giorno). 794 test verdi.

## Prompt storia secondo il manuale kubrickiano — 2026-10-11

Manuale di sceneggiatura e nota del Vicario archiviati in
`team/briefs/manuale-sceneggiatura-kubrickiana-2026-10-11.md`. Applicate
alla lettera le due righe proposte dal Vicario: sostituiscono «Use a named
adult protagonist … initiating event, conflict, transformation and
conclusion» e la riga di libertà del 2026-10-10 (ramo non di emergenza).
Il ramo di emergenza (`preserveExplicitSource`) resta invariato. 794 test
verdi. Segnalati al Capo Supremo, non toccati: conflitto fra «no headings
or labels» e le cinque righe etichettate richieste dal formato; «Connect
the source prompts causally» e «chronological sentences» contro ellissi e
cause parzialmente inferibili; la nota cita Color Direction, già rimosso.

## Ripristino esplicito: opzione di emergenza, default spento — 2026-10-11

Disposizione del Capo Supremo: il ripristino del testo esplicito delle frasi
(`preserveExplicitSourceContent`, dal 2026-07-29) diventa un'opzione da
pannello, **spenta di default**, da usare in emergenza; altrimenti il modello
è libero. Impostazione `preserveExplicitSource`. Spenta: niente incolla del
paragrafo sorgente e niente istruzione «Preserve the explicit physical
actions literally» (il prompt usa il ramo libero del 2026-10-10). 794 test
verdi. DEP-001 `NON COINVOLTO`.

Segnalato e non toccato: la scaletta «Initiating Event:/Conflict:/
Transformation:/Conclusion:» viene dalla riga del prompt storia «Use a named
adult protagonist, one concrete place, an initiating event, conflict,
transformation and conclusion», presa dal modello come titoli di sezione.

## Nessuna ingerenza cromatica sulla generazione — 2026-10-11

Disposizione del Capo Supremo, fissata in `filosofia.md` §2.2: la
generazione delle immagini non riguarda il regime bio-percettivo; il regime
riguarda il lavoro cromatico dei renderer a runtime; nessuna ingerenza
cromatica sulla generazione. DEP-001 `NON COINVOLTO`.

**CONSEGNATO.** Rimosso il blocco `COLOR DIRECTION` dal prompt raster
(`brainColorState.ts` e test dismessi) e la parola `color` dal divieto del
Visual Plan. Verificato: nessun modulo di generazione (`psichedel.ts`,
`coscienzaOnirica.ts`, `sd15OnnxWebGpu.ts`, `brainImageWorker.ts`,
`psychedelImageGenerator.ts`) legge il regime bio-percettivo. 793 test verdi.

## Preset Pantone e rotazione colori più rapida — 2026-10-11

**CONSEGNATO.** Aggiunti alla normale selezione e rotazione dinamica colori i
preset `Intense Purple — Pantone 2623 C` e
`Italian Blue — Pantone 293 C`. I colori richiesti `#5C1D6B` e `#0B32B0`
sono gli accenti caldi esatti; ciascun preset completa il contratto del motore
con fondo, base e flash nella stessa famiglia cromatica. Nessuna nuova
meccanica visuale o costo per frame. La finestra casuale di `Rotazione colori`
è stata ridotta da 45–150 s a 30–100 s (attesa media: 65 s). DEP-001
`NON COINVOLTO`. Typecheck, lint mirato e suite completa verdi: 794 test su
83 file.

## DMX Color Controller aperto — 2026-10-10

Brief del Vicario archiviato in
`team/briefs/brief-dmx-color-controller-2026-10-10.md`. Branch
`feature/dmx-color-controller` aperto da `1.0.0-rc.9`. Piano PIANO-048
(MACRO-037) IN_PROGRESS. DEP-001 `NON COINVOLTO`.

**IMPLEMENTATO** il modulo `src/renderer/control/dmx/` (Web Serial, profilo
PAR xkl-A4 7ch e RGB 3ch, cascata a indirizzi consecutivi, dissolvenza
lineare senza salti, master separato, blackout), attivabile da
`dmxEnabled` e caricato solo se attivo. Typecheck e 787 test verdi.

**COLLAUDATO 2026-10-11** con PAR xkl-A4 (`d001`) e DSD TECH SH-RS09B
(FTDI FT232R): funziona dall'app. Trasporto nel main
(`src/main/dmxSerial.ts`, `serialport` 13): il break via `TIOCSBRK` blocca
il driver FTDI di macOS, si emula con un byte 0 a 57600 baud.

**Prossimi passi**: PAR in cascata (indirizzi d008, d015, d022); poi
integrazione Brain (palette nominale della storia) e Morphing come producer.
**PIANO-049 IMPLEMENTATO**: Brain manda la palette della storia (8 s),
Morphing i colori del preset (4 s), la musica muove l'intensità (pavimento
per `motionProfile`), Emergenza spegne anche le luci. Collaudo dal vivo
pendente. Da fare dopo: palette Brain nel 89% delle storie è il ripiego
fisso (TASK-049-03).

## ANIMATRONIX: il moto torna dentro la figura — 2026-10-09

Rilievo diretto del Capo Supremo dal vivo: in ANIMATRONIX non devono esserci
livelli che si staccano e si muovono fuori scena — è un'animazione **della
figura**, alla quale dare l'idea del moto, non un'animazione della schermata.
DEP-001 `NON COINVOLTO`.

**CONSEGNATO.** Tre traslazioni rigide di piani e sagome, trovate nello
shader, sono state riscritte dentro la figura (PIANO-047, Fase 4):
OCCLUSION PASSAGE non scala più la sagoma fino a 6× né la trasla oltre il
bordo del quadro — il raster successivo arriva dentro la figura e il fronte
si propaga al campo seguendo la forma della figura stessa; DEPTH FRACTURE non
separa più i tre piani in direzioni opposte (fino a una volta e mezza il
quadro in transizione) e non apre vuoti sullo sfondo scuro — resta uno scarto
del ~2% e la transizione cede per profondità, prima il primo piano poi il
fondo; PARALLAX COLLAPSE scende da ~13% a ~4% di scorrimento fra piani.
Nessun meccanismo nuovo: due meccanismi di traslazione **rimossi**, e riusati
segnali già presenti. Costo in calo (un campionamento di profondità invece di
tre nella frattura). Suite 782 test su 79 file verdi. Collaudo a schermo
aperto, affidato al Capo Supremo dal vivo (TASK-047-12).

**Fuori perimetro, preesistente**: `brainFrameMotion.ts:392` non compila
(`REVISION_CYCLE_FRAME_SPEED_FACTOR` non importato, `speedFactor` mai letto) —
lavoro in corso d'opera di un'altra sessione, non toccato; typecheck e lint
restano rossi solo per questo.

## DELIQUESCENCE fuori dalla pressurizzazione, finestra frasi ritirata — 2026-10-08

Sessione su rilievi diretti del Capo Supremo. DEP-001 `NON COINVOLTO`.

**CONSEGNATO — contesto visivo per fotogramma ripristinato.** Il prompt
raster è ora `CURRENT MOMENT:` / `VISUAL CONTEXT:` / `INVARIANT:` /
`COLOR DIRECTION:`. `VISUAL CONTEXT` porta la frase completa del fotogramma
immediatamente precedente, come memoria visiva locale. Dei due livelli che
PIANO-046 aveva rimosso insieme rientra **solo** questo: `Associated
stimulus` resta fuori per disposizione esplicita. Il primo fotogramma non ha
un precedente e non riceve alcun contesto — nessun contesto artificiale.
Fuori perimetro e non toccati: Visual Plan, riscrittura in 18-30 parole,
logica dell'invariante, palette, qualità, seed, step, checkpoint, struttura
della storia. Sette test nuovi (ordine dei blocchi, primo fotogramma senza
contesto, solo il precedente immediato, fotogramma estraneo alla storia); il
test che fissava l'assenza del residuo è stato riscritto, non cancellato.

**CONSEGNATO — fase onirica dichiarata nel prompt raster.** Richiamo del
Capo Supremo: le fasi oniriche non vanno dimenticate. Verificato che la fase
(`deriveOneiricPhase`, filosofia.md §2) era presente in quattro posti — brief
del Visual Plan, profilo di qualità per fase (`frameRenderModeForPhase`:
soglia e condensazione in alta qualità, metamorfosi ed eco in intermedio),
`root.dataset.framePhase`, ciclo di revisione — **ma non nel prompt raster**.
Ora la prima riga è `CURRENT MOMENT <n>/<tot> — <FASE>:`. Due scelte
esplicite: i nomi di fase sono tradotti in inglese (THRESHOLD, METAMORPHOSIS,
CONDENSATION, ECHO) perché gli identificativi interni sono italiani e non
devono entrare in CLIP — stesso difetto corretto su `inferInvariant` lo
stesso giorno; e il brief di fase (`ONEIRIC_PHASE_BRIEF`) resta istruzione
del Visual Plan e **non** entra nel raster, perché è lingua meta ("story",
"moment", "invariant") che Stable Diffusion proverebbe a disegnare. Tre test
dedicati, compreso quello che vieta i nomi italiani e il brief nel raster.

**Contesto dell'eco risolto dal Capo Supremo.** L'ultimo fotogramma **non**
torna al momento di soglia: *prosegue dal secondo in avanti*. Riceve quindi
tutti gli intermedi in ordine cronologico — su quattro fotogrammi il secondo
e il terzo. Il brief di fase del Visual Plan ("return something recognizable
from the threshold moment") resta un'indicazione su come **scrivere** il
momento, non sulla scelta del contesto raster: le due cose non sono in
conflitto, sono due livelli diversi. Regola finale del contesto: fotogramma
1 nessun contesto; intermedi il precedente immediato; ultimo gli intermedi
dal secondo in avanti. Tre test dedicati.

**CONSEGNATO — indicatore palette.** In basso a sinistra, i colori della
palette della storia corrente come mattoncini rettangolari affiancati
(9×4 px, gap 2 px), nell'ordine originale, senza testo, bordo, etichetta o
box contenitore. Si aggiorna in `startProduction`, cioè al cambio storia e
non per fotogramma. Elemento statico: nessuna reazione all'audio, nessun
ciclo di movimento, nessun costo nel budget RAF. Mostra la palette nominale
della storia; la dissolvenza cromatica DMX resta indipendente e non viene
letta. `zIndex: 4` perché il pannello storia occupa lo stesso angolo finché
non dissolve a 0 all'avvio della visualizzazione.

**CONSEGNATO — invariante: nessuna invenzione.** `inferInvariant` non tira
più a indovinare. Aveva due ripieghi, entrambi falsi: la prima parola della
sinossi lunga almeno 5 lettere — su una sinossi reale del corpus di
validazione restituiva `stands`, un verbo, riattaccato a tutti e quattro i
prompt — e la stringa italiana `una presenza ricorrente` dentro un prompt
inglese. **Precisazione sul rilievo iniziale**: la stringa italiana era
raggiungibile solo con una sinossi priva di parole di 5 lettere, quindi quasi
mai; il difetto che si vedeva dal vivo era il primo. Ora restituisce stringa
vuota e a valle la riga viene omessa (`buildPsychedelImagePrompt` già la
guardava, `generateVisualPlan` ora anche). Resta non toccata la stringa
italiana `invariant: 'un ricordo già immaginato'` della Riattivazione
(`brainController.ts`): quella storia riusa raster già generati e non passa
dal prompt, quindi è inerte — segnalata, non corretta.

**CONSEGNATO — DELIQUESCENCE non è più eleggibile in `pressurized`.**
In `respiro-alto` e in `unresolved` era già escluso; `pressurized` era l'unico
regime senza alcuna esclusione (trattato come un passaggio e non come uno
stato con un pool proprio), quindi DELIQUESCENCE poteva esservi scelto o
restare in scena attraversandola. I tre singleton identici di esclusione sono
ora un solo insieme, `DELIQUESCENCE_OUT_OF_LOW_REGIME`: la regola è che
DELIQUESCENCE vive solo nel regime basso. Nessun altro renderer cambia pool.
`reconcileCurrentRegime` espelle già l'attivo quando il regime lo esclude, e
la selezione manuale resta fuori dal filtro come prima.

**RITIRATA — modifica alla finestra delle frasi.** `phraseSampleMinCount` e
`phraseSampleMaxCount` erano stati portati da 4-5 a 1-2 nella stessa sessione
e sono stati **riportati a 4-5**. Motivo: il pool attivo è cambiato in corso
di sessione da 5 paragrafi da ~115 parole a 39 righe da 7-39 parole (media
21), che è la forma per cui 4-5 erano tarati. Con 1-2 righe la sorgente
scende a 21-42 parole contro una sinossi richiesta di 55-80: il modello
inventa più di metà della storia e produce riempitivo generico. Due effetti
collaterali misurati sullo stesso pool: le righe che fanno scattare
`containsExplicitAdultContent` sono 2 su 39, quindi la quota di storie che
conservano il contenuto esplicito scendeva dal 20% al 5-10%; e nei giri di
`sessionSynthesis` la finestra scendeva a 1 riga contro 3 memo.

**Vincolo registrato, da cui dipendono le scelte future:** durante le
sessioni online l'input del pubblico viene inserito **nello stesso
`brainPhrases.txt`** al cursore corrente (`insertPhraseAtCursor`,
`writeBrainPhrasesFile`). Il pool dal vivo è quindi misto per costruzione —
paragrafi curati lunghi e righe brevi del pubblico interlacciati — e **non
esiste un valore per riga corretto per entrambi**. Il difetto misurato sulle
basi a paragrafi resta reale ma non si corregge con quei due numeri: serve
una finestra con budget in parole. Non implementata, non richiesta.

**Analisi consegnata, nessuna modifica:** ciò che arriva a Stable Diffusion è
`<18-30 parole di soli sostantivi letterali>` + `Invariant: <2-6 parole>` +
il blocco COLOR DIRECTION. Il Visual Plan vieta per istruzione
*meaning, mood, artistic style, color, symbolism*, quindi la scena arriva
senza colore né luce; le 6 famiglie di palette in `brainColorState.ts` usano
10 parole tutte scure e desature; la chiave è `story.id`, quindi i 4
fotogrammi condividono una sola famiglia. È identità visiva (chiusura Vice
Consigliere 2026-09-17 §7/§11): riportato, non modificato. Il Capo Supremo ha
indicato che il problema è di **soggetti e scena**, non di colore.

Typecheck, lint e 768 test su 79 file verdi.

`brainAnimatronix.ts` e `brainAnimatronixGl.ts` hanno modifiche non
committate estranee a questa sessione; la sparizione e ricomparsa di
ANIMATRONIX segnalata dal vivo non è stata indagata.

## Decompressione, conflitto livelli e colore del Varco — 2026-10-07

Richiesta del Capo Supremo: nuovo campione `decompressione-5.mp3`, ritarare
la decompressione, verificare il conflitto fra livelli, correggere il respiro
alto che «parte troppo spesso quando ci sono lavori con gli alti»; in corso di
sessione, Varco più scuro in decompressione e respiro profondo.
DEP-001 `NON COINVOLTO` (l'alternanza non partecipa a direzione, costrizione,
livello o colore del Varco).

**CONSEGNATO — Varco Percettivo, fasi basse più scure.**
`decompression` e `respiro-profondo` condividono ora il colore del Varco,
usando l'accoppiamento già presente nello stesso file per il passthrough
(`regimeAllowsPsycho2d`/`regimeAllowsPrint2d`), senza criteri nuovi. Tinte
del glitch del set scuro per entrambe e abbassate verso il nero; scurimento
pre-Varco con un proprio moltiplicatore (1.35) invece di essere moltiplicato
per quello del flash — **correzione di un difetto reale**: con `flash` a 0 nel
respiro profondo lo scurimento risultava spento, cioè il Varco era meno scuro
proprio nella fase che deve esserlo di più. Nella decompressione il flash
scende (0.35) ma non si azzera: è un passaggio, non una stasi, e deve ancora
mascherare lo stallo. Typecheck, lint e 662 test verdi (62 file), test
dedicato aggiunto.

**PROPOSTA RITIRATA — nessuna modifica al runtime audio.** Il replay dei 16
campioni mostra che la decompressione **non è taratile** così com'è definita:
`decompression` è emessa su 0 file su 4, e su entrambi i file lunghi
`constraint` sale monotonicamente per l'intera durata (0,021→0,407 e
0,044→0,420) senza mai scendere. `classifyExperimentalRegime` richiede
`falling`: nessun valore di `CONSTRAINT_TREND_DEADBAND` può produrlo su un
ingresso che sale — l'osservabile si muove nella direzione opposta al
fenomeno. Il conflitto fra livelli è confermato e **strutturale**: il baseline
vede la decompressione (presente 4 su 4, dominante 2 su 4) ma il suo
`pressureTrend` è `stable` ≈ 0 % del corpus, quindi azzera i respiri;
l'experimental si assesta nei respiri ma non vede i passaggi. Il respiro alto
sugli alti è riprodotto: `ALTO_CONSTRAINT_THRESHOLD` su `constraint` funziona
di fatto come rilevatore di banda `high`, perché `eventActivity` e
`recurrence` pesano le quattro bande uguali. Provato l'ancoraggio graduato a
`physicalConfirmation` (già calcolata, mai usata) in 4 combinazioni: nessuna
produce `decompression`, nessuna separa l'asse alto/profondo, una rompe
`respiro-alto-1`. Nessun peso, soglia, banda, detector o `classifyLevel`
modificato. Referto:
`working/calibration-v1/decompressione-conflitto-livelli-2026-10-07.md`.

Rilievi aperti per l'Analisi Audio: (1) serve un osservabile che *scenda*
quando la materia è sottratta; (2) `decompressione-5.mp3` dura 20,9s, meno
della finestra di memoria più l'avvio a freddo — 45,6 % `unresolved` e il
`pressurized` 46,4 % è l'ancoraggio che esce dal proprio avvio, non il
materiale: non certifica una taratura; (3) lo stesso avvio a freddo fa
dichiarare `pressurized` per ~9s a ogni avvio di sessione su tutti i 16 file,
mentre `ANCHOR_WARMUP_GRACE_MS` copre 1,5s.

## Revisione audio spectralOccupancy / rhythmConstraint completata — 2026-09-25

Ripreso PIANO-040 con perimetro stretto: rendere `spectralOccupancy` continua
e meno dipendente dal salto del floor, poi rieseguire il corpus prima di
valutare qualunque altro meccanismo. `classifyLevel`, soglie, bande, detector
e pesi restano congelati. Ordine probatorio: replay → gate C03>C04/C06>C04 →
dominanza semantica di `rhythmConstraint`; `anchor`, `groundedLowEnd` e
persistenza si toccano solo se i dati lo rendono necessario. Mappa certa:
C03=`respiro-alto-0`, C04=`respiro-profondo`, C06=`respiro-alto-1`;
C05/C08/C09 non certificabili dal repository e non attribuiti. DEP-001
`NON COINVOLTO`.

**PROPOSTA RITIRATA**: `spectralOccupancy` continua è stata provata usando
esclusivamente floor e pesi esistenti, poi rimossa dal runtime. Replay sui 15
file: C03 PP 0,4956 < C04 0,5188; C06 0,5510 >
C04. La ritmica baseline è a sua volta invertita C03/C04 (0,0108/0,0502):
anchor e grounded low-end non correggono il dato. La persistenza semplice
ordina i tre casi ma resta alta su `test-1` (0,8822); non è stata promossa.
La periodicità utile è già nel clock experimental e non è stata duplicata:
il suo constraint ordina C03/C06 sopra C04 ma resta 0,2915 su `test-1`,
quindi non è stato trapiantato nella pressione. Il gate Audio richiede entrambi
i confronti: nessuna modifica runtime è accettata. Nessun peso, soglia, banda,
detector o `classifyLevel` modificato. Report sperimentale:
`working/calibration-v1/spectral-occupancy-replay-2026-09-25.md`.
Dopo il ritiro: 56 test bio-percettivi mirati, typecheck e lint verdi.

## ANIMATRONIX validato dal vivo — 2026-09-24

Comunicato del Vicario (`team/briefs/comunicato-esito-collaudo-animatronix-2026-09-24.md`):
collaudo dal vivo **positivo**. Chiuso il primo gate percettivo; ANIMATRONIX
passa da "implementazione da verificare" a **componente validato dal vivo**
ed entra nel linguaggio operativo di Brain. La deroga Camera è confermata
dal risultato. Restano separati e non rimettono in discussione il principio:
affinamenti e taratura delle singole grammatiche (HYPNOTIC ZOOM, HYPNOTIC
ZOOM ANNIDATO e le altre). Le limitazioni note nelle risposte Ingegneria
(morph a bassa risoluzione, ricircolo senza immagini nuove appena pronte)
restano aperte come affinamenti.

## Storia pronta: si parte subito — 2026-09-24

Nel ricircolo in attesa la nuova storia entrava solo al confine del
fotogramma ricircolato (~14s dopo essere pronta, log 09:54:16 → 09:54:29).
Ora `advanceTimeline` la avvia subito dal primo fotogramma appena
`nextProduction` esiste, senza attendere fotogramma né beat, salvo durante
ANIMATRONIX e Riattivazione (che non si interrompono). Se una Riattivazione
è dovuta, parte prima di lei come al solito.

## ANIMATRONIX: transizioni senza scatti e morph vero — 2026-09-24

Le transizioni fra raster scattavano e non morphavano. Provato con lo shader
vero in Electron (`scripts/animatronix-check/`): render di transizioni su
raster sintetici e scarto medio fra fotogrammi consecutivi (mediana ~0,1).
Costo GPU basso (0,6-2,6 ms/fotogramma): non era la GPU, erano **discontinuità
dello shader**, con scarti di 5-60 su un solo fotogramma:

- `fractureWorld`: al superare la soglia di `fracture` la scurita dei piani
  medio/lontano (x0,94/x0,88) entrava a scatto; e il raster successivo
  sostituiva lo sfondo scuro nelle fessure a scatto all'inizio della
  transizione. Ora entrambi in dissolvenza.
- KINETIC MATCH e FOCUS INVERSION campionavano l'immagine grezza ignorando
  lo stato accumulato: salto a inizio transizione (e KINETIC MATCH finiva
  mostrando ancora A fuori dal disco: salto di 61 al confine). Ora partono
  da cA e finiscono in cB.
- OCCLUSION PASSAGE: stessa cosa sulla massa. Ora parte da cA.
- RESIDUAL (tracce): le ombre entravano a piena forza al primo fotogramma.
  Ora fade-in di 700 ms.

Dopo le correzioni nessun fotogramma isolato fuori scala; i confini fra
segmenti restano entro ~0,4 (uno a 2,5, time-crush → parallax-collapse).

**Morph vero.** Prima era un richiamo verso il punto di fuga + crossfade.
Ora un flusso di corrispondenza A→B (block matching 32×32, patch 5×5,
ricerca ±8, penalità di spostamento, levigato: `computeMorphFlow`,
calcolato in `prepareAnimatronix` un frame alla volta prima del confine,
~50 ms a coppia). Nello shader al tempo t un pixel pesca A a q−tF e B a
q+(1−t)F, poi le fonde: le forme di A scivolano verso quelle di B; a t=0 e
t=1 il warp è identità (nessuno scatto). Si applica a morph (traversal,
perspective-melt, hypnotic-zoom) e, al 70%, a fracture/residual/focus.
Limite: block matching su luma a bassa risoluzione, non un vero
optical flow; su immagini molto diverse il flusso è approssimativo.

## ANIMATRONIX rifatto sui log reali (prova visiva negativa) — 2026-09-24

Prova dal vivo negativa su rc.7. Letti i log reali delle sessioni
(`~/Library/Application Support/mevrs-origine-fx/log/`), non ipotesi:

- In 4 finestre ANIMATRONIX su 5 (sessione 23/09) giravano **denoising SD**
  (fino a 13s di inferenza) DENTRO la fase; in tutte partiva anche la
  **generazione narrativa LLM** (`ciclo associazioni narrative avviato`,
  `generazione storia avviata`) — l'`inferenceHold` copriva solo lo
  scheduler SD, non l'LLM. Stesso lag: `long-frame` fino a 1,2s.
- I **renderer sotto l'overlay** giravano a pieno ritmo, più il passthrough
  del Varco (`denoising-filter-psiche: active` durante la fase).
- Il **moto di coscienza** partiva 0,5s dopo la fine della fase, durante la
  dissolvenza d'uscita (z-index 4 sopra l'overlay z-index 2): `pauseMs`
  12634 nel log.
- Al primo fotogramma `start` creava contesto WebGL2, linkava lo shader
  fuso a 11 grammatiche e caricava/mipmap-pava 4 texture sul main thread.

Corretto: `generateNext` sospeso durante ANIMATRONIX (come la
Riattivazione); avvio della fase differito fino a 15s se un'inferenza SD è
già in corso; renderer sotto fermi e `visibility:hidden` + Varco spento
mentre l'overlay copre (`isCovering`); `warmUp` del contesto/shader/texture
in `prepareAnimatronix`, prima del confine; moto di coscienza vietato anche
durante la dissolvenza d'uscita e per 6s dopo la fase, e un moto già attivo
si chiude subito. Più animazioni: ogni raster ha ora una seconda animazione
(`handoff`) che entra oltre il 40% del tratto mentre la principale cala
(8 animazioni a storia invece di 4; non sulle due tratte annidate).

Limite: nessuna verifica visiva mia (serve GPU, audio e modelli); la
generazione della storia successiva ora parte dopo la fase, quindi l'attesa
del ricircolo può allungarsi.

## ANIMATRONIX: GPU libera durante la fase, transizione morph non dissolvenza — 2026-09-24

Due richieste del Capo Supremo.

**GPU libera durante ANIMATRONIX.** `BrainThermalScheduler` (già usato per
serializzare le inferenze SD e far respirare la GPU fra un'inferenza e
l'altra) ha un nuovo `setInferenceHold(active)`: mentre attivo,
`waitForPermit()` non lascia mai partire una nuova inferenza (ricontrolla
ogni `WAIT_SLICE_MS`). `brainController.ts` lo attiva quando
`beginAnimatronixIfEnabled` avvia davvero la fase, lo disattiva quando
`animatronixStage.update()` segnala `finished`. Non interrompe
un'inferenza già in corso — la pipeline in background continua a generare
le storie in anticipo, solo la GPU non viene contesa da una NUOVA
inferenza mentre lo shader ANIMATRONIX gira.

**Transizione `morph`, non `dissolve`.** La dissolvenza piatta introdotta
ieri per sostituire l'iride "buco della serratura" (TRAVERSAL, PERSPECTIVE
MELT, HYPNOTIC ZOOM) leggeva come un crossfade, non una trasformazione.
Corretto in `brainAnimatronixGl.ts`: durante la transizione, i punti
campionati di A e B convergono ciascuno verso il proprio punto di fuga
(`uWA.vp`/`uWB.vp`) con intensità crescente insieme a `uTrans`, poi si
sfumano l'uno nell'altro — le due immagini si tirano verso l'interno
invece di limitarsi a sovrapporsi. Stesso costo della dissolvenza piatta:
cambia solo il punto campionato prima delle due `renderWorld` già
esistenti, nessuna chiamata aggiuntiva. Rinominata la transizione
`AnimatronixTransition` da `'dissolve'` a `'morph'` ovunque (tipo, mappe,
shader `KIND_INDEX`) per coerenza.

**Limite onesto**: non è un morph con corrispondenza di forma reale (nessun
optical flow, nessun matching di feature fra A e B) — è un richiamo
convergente verso il punto di fuga più una sfumatura, pensato per leggersi
come trasformazione senza il costo di un vero morph con corrispondenza.
Un morph "vero" fra due fotografie arbitrarie servirebbe un'infrastruttura
nuova (stima di corrispondenza), non tentata qui.

Verifica: suite (754 test, +1 su `setInferenceHold`) verde, typecheck e
lint verdi. Nessun collaudo dal vivo su nessuno dei due punti.

## ANIMATRONIX collegato a Sensibilità — 2026-09-23

Segnalato dal Capo Supremo mentre verificava "preset e livelli" del
pannello controlli: ANIMATRONIX era l'unico renderer Brain completamente
scollegato dallo slider globale **Sensibilità** (`settings.sensitivity`).
Verificato file per file: nessun riferimento a `sensitivity`,
`brainPresetMotionTuning` o `motionProfile` in `brainAnimatronix.ts`,
`brainAnimatronixGl.ts`, `brainAnimatronixStage.ts`.

Corretto in `brainController.ts`: l'`energy` passato ad
`animatronixStage.update()` (media dei bandEnergies grezzi) è ora scalato
da `brainPresetMotionTuning(settings).movementScale` — lo stesso helper già
usato da Vector Morph e altri renderer, non una taratura nuova. Nota: oltre
a Sensibilità, questo porta con sé anche `motionProfile` (techno/ambient) e
`dynamicPresetEnabled` — coerenza con lo stesso bundle già usato altrove,
non un collegamento mirato alla sola Sensibilità.

**Correzione di percorso durante l'indagine**: prima affermazione errata
("Vector Morph non legge mai `settings.sensitivity`") — falsa, la legge
indirettamente via `brainPresetMotionTuning` dentro `brainSvgScene.ts`. Il
grep iniziale cercava solo riferimenti letterali nel file di Vector Morph e
mancava il percorso indiretto.

**Preset genere/colore/dinamici e Soglie** (pannello "Preset dinamici"):
verificato che appartengono esclusivamente al motore flash legacy
(`visualEngine.ts`, `PresetsSelector.tsx`) — zero riferimenti a Brain in
quei file. Non collegati a Brain, disposizione esplicita del Capo Supremo
di lasciarli così (nessuna mappatura genere→comportamento Brain).

Verifica: suite (753 test) verde, typecheck e lint verdi. Nessun collaudo
dal vivo.

## HYPNOTIC ZOOM ANNIDATO: "non viene mai generato" — 2026-09-23

Segnalato dal Capo Supremo. Controllato tutto il percorso — tagging della
storia (`storyGenerationCount`, mai resettato/duplicato), propagazione
dell'oggetto `story` (stessa istanza dalla generazione fino a
`currentProduction.story`, nessuna clonazione che perda i campi extra),
ordine ANIMATRONIX→Riattivazione — nessun bug di cablaggio trovato.

Causa più probabile: `applyNestedZoomTargets` richiede che **sia** A **sia**
B superino la soglia di leggibilità del dettaglio (`anchor.score`), a
differenza di KINETIC MATCH che ha quattro occasioni indipendenti per
storia (una qualsiasi delle quattro immagini). Con la soglia a 0.15 (stessa
di KINETIC MATCH) la probabilità che ENTRAMBI i punteggi la superino è
quella singola al quadrato — su raster reali morbidi/pittorici, plausibilmente
vicina a zero anche quando KINETIC MATCH la supera regolarmente altrove
nella stessa storia. Soglia abbassata a 0.05 in `brainAnimatronix.ts`
(`NESTED_ZOOM_MIN_ANCHOR_SCORE`).

Aggiunta visibilità a schermo richiesta esplicitamente: nuovi log dedicati
in `beginAnimatronixIfEnabled` (`brainController.ts`) — `brainLog`
"HYPNOTIC ZOOM ANNIDATO in corso" quando scatta davvero, `brainWarn`
"HYPNOTIC ZOOM ANNIDATO saltato" con `fallbackReason` quando no — entrambi
compaiono nel monitor di processo a schermo (`processHeader`/`processBody`,
alimentato da `subscribeBrainLog`), non solo in console.

Verifica: suite (753 test) verde, typecheck e lint verdi. **Non ancora
osservato dal vivo se la soglia abbassata basta** — resta da confermare
alla prossima sessione con lo schermo sotto osservazione.

## Vector Morph: "solo il raster" al fallimento QC, cambio più rapido — 2026-09-22

Segnalato dal Capo Supremo: "ogni tanto in vector morph c'è solo il
raster". Meccanismo già noto e già in parte mitigato (vedi commento in
`brainRendererHost.ts`): quando Vector Morph respinge la propria
vettorializzazione (< `MIN_VECTOR_SHAPES` forme, `brainVectorMorphScene.ts`),
`inner` non viene mai creato — resta visibile solo `rasterBackground` a
piena opacità. L'host rileva `hasFailed()` e chiede subito un sostituto, ma
il crossfade verso di lui usava comunque `SWITCH_DURATION_MS` (1800ms) o
perfino `CONTAMINATION_DURATION_MS` (3400ms) — un renderer che non ha MAI
mostrato nulla di reale non ha nulla da preservare con un crossfade lungo.

Nuovo `FAILED_BEFORE_READY_SWITCH_DURATION_MS` (250ms): quando il renderer
uscente ha `hasFailed()===true` **e** non è mai stato `isReady()` (mai
mostrato contenuto vero, non solo "fallito dopo aver funzionato"), il
cambio verso la rete di sicurezza usa questa durata invece delle due sopra.
Non tocca il caso di un renderer che ha funzionato e fallisce più tardi
(quello mantiene il crossfade normale).

Verifica: suite (753 test, +1 su questo percorso) verde, typecheck e lint
verdi. Nessun collaudo dal vivo.

## Moto di coscienza: mai durante ANIMATRONIX/Riattivazione, cooldown più lungo — 2026-09-22

Disposizione del Capo Supremo: il moto di coscienza non deve mai attivarsi
durante ANIMATRONIX o Riattivazione, e deve partire meno spesso in
generale.

`consciousnessMotionLayer.update()` (`brainConsciousnessMotion.ts`) prende
un nuovo parametro opzionale `allowActivation` (default vero, per
compatibilità con i test esistenti): quando falso, un candidato già in
coda resta in coda — non passa mai da "in coda" ad "attivo" — finché non
torna vero. Un moto già attivo prima dell'inizio della fase non viene
interrotto, solo la nuova attivazione è bloccata. `brainController.ts`
passa `!animatronixRunning && !revisionCycleActive`.

`MOTION_COOLDOWN_MS` 75s → 180s: meno frequente in generale, non solo
durante le due fasi escluse.

Verifica: suite (752 test, +1 sul nuovo gate) verde, typecheck e lint
verdi. Nessun collaudo dal vivo.

## ANIMATRONIX / HYPNOTIC ZOOM ANNIDATO — 2026-09-22

Prima implementazione (minimo intervento, dietro flag `animatronixEnabled`
già esistente) del brief `team/briefs/brief-animatronix-hypnotic-zoom-annidato-2026-09-22.md`.

Ogni 8 storie generate (`storyGenerationCount % 8 === 0`,
`brainController.ts`, mai casualizzato): `story.nestedZoomStory = true`,
`story.denoisingStepsOverride = 22`. Non introdotto un secondo generatore
narrativo: nessuna modifica a `coscienzaOnirica.ts`. I due dettagli target
A1/B1 **riusano** l'euristica `anchor` già esistente in `AnimatronixStructure`
(rilevazione di una struttura locale saliente e compatta, già usata da
KINETIC MATCH/VERTIGO LOCK) — il dettaglio di A è l'`anchor` del raster A,
quello di B è l'`anchor` del raster B. Nessuna nuova analisi visiva.

Nuova funzione pura `applyNestedZoomTargets(plan, structures)` in
`brainAnimatronix.ts`: forza i primi due segmenti a HYPNOTIC ZOOM con
`zoomTarget: 'anchor'` riusando `withForcedGrammars` (nessuna logica di piano
duplicata); il quarto segmento (ECO/uscita) resta quello scelto dal planner
ordinario, come richiesto dal brief. FAILURE: se meno di tre raster o se
`anchor.score` di A o B è sotto soglia (0.15, stessa scala di VIABILITY
'kinetic-match'), il piano resta quello ordinario e riporta
`fallbackReason` — mai una sequenza annidata incompiuta.

Shader: nuovo uniform `uZoomUsesAnchor` — `zoomMap` (HYPNOTIC ZOOM) zooma
verso `mix(W.vp, W.anchor, uZoomUsesAnchor)` invece che sempre verso il
punto di fuga. Zero verso 0 di default (uso ordinario di HYPNOTIC ZOOM
invariato).

Step di denoising: nuovo `DreamStory.denoisingStepsOverride`, opzionale,
sostituisce lo step count derivato da `ImageRenderMode` nei tre
implementatori di `PsychedelImageGenerator` (`ExplicitPsychedelImageGenerator`,
`BrainImageWorkerClient`/`createBrainImageGenerateRequest` — il percorso
reale via worker ONNX — e ignorato dal percorso legacy
`LocalPsychedelImageGenerator`, che non ha un concetto di step). Nessuna
modifica alla geometria d'inferenza.

Log aggiunti a `brainLog('animatronix', 'fase ANIMATRONIX avviata', ...)`
quando `nestedZoomStory`: `storyOrdinal`, `denoisingSteps`, `targetA`,
`targetB`, `transitionAtoB`, `transitionBtoC`, `fallbackReason`. Log dedicato
alla generazione della storia speciale in `brainController.ts`.

Confini rispettati: nessun nuovo modello generativo, nessuna depth
inference/ControlNet/img2img, nessuna modifica alla Riattivazione, nessuna
modifica ai renderer ordinari, nessuna nuova semantica Audio, nessun
refactor della pipeline Psichedel.

Verifica: suite (751 test, +3 su `applyNestedZoomTargets`) verde, typecheck
e lint verdi. **Nessun collaudo visivo dal vivo**: non verificato se la
percezione "contenuto in" richiesta dal brief (vs. "sto guardando una
fotografia ingrandita") sia effettivamente raggiunta — dipende da quanto
`anchor` individua davvero un dettaglio leggibile sui raster reali e da come
il crossfade `dissolve` copre il momento in cui la distinzione si perde. Il
collaudo percettivo finale resta alla Direzione Designer/Visual VJ, come
indicato dal brief.

## ANIMATRONIX — via i "buco della serratura", HYPNOTIC ZOOM, fase più lunga — 2026-09-22

Disposizione del Capo Supremo, stesso giorno del Wave 2 sotto: via **ogni**
effetto a rivelazione a foro/iride. Rimossa **RECURSIVE PORTAL** (zoom nel
`portal` interno del raster poi reveal — l'esempio più letterale di "buco
della serratura"). TRAVERSAL e PERSPECTIVE MELT, che aprivano la stessa
iride centrata sul punto di fuga come propria transizione d'uscita, ora
dissolvono a piena inquadratura (nuovo `kind` `dissolve`) invece di aprire
un varco. Undici grammatiche restano undici: al posto di RECURSIVE PORTAL,
**HYPNOTIC ZOOM** — zoom continuo e ininterrotto verso il punto di fuga
(nuovo canale di stato `zoom`, irreversibile come gli altri, accumulo lento
apposta per restare percepibile sui 26–40s della fase), dissolvenza fluida
verso il raster successivo. Nessun requisito strutturale (VIABILITY 0):
funziona su qualunque raster, fotografico o vettoriale — non ha bisogno di
un varco o di una massa da leggere. `AnimatronixStructure.portal` e
`findPortal` rimossi (erano usati solo da RECURSIVE PORTAL).

Fase estesa: `ANIMATRONIX_MIN_TOTAL_MS`/`MAX_TOTAL_MS`/`BASE_TOTAL_MS`
26–40s (`BASE` 32s), erano 18–28s (`BASE` 23s) — più spazio per uno zoom
ipnotico da percepire, non solo attraversarlo.

Brief di direzione per il Vicario Capo Visual in
`team/briefs/brief-animatronix-hypnotic-zoom-2026-09-22.md`.

Verifica: suite Brain (648 test) verde, typecheck e lint verdi. Nessun
collaudo visivo dal vivo di HYPNOTIC ZOOM o della dissolvenza `dissolve` —
da fare come per le grammatiche precedenti.

## ANIMATRONIX Wave 2 — cinque grammatiche ad alta salienza — 2026-09-22

Branch `feature/animatronix-v1-grammatiche`. Aggiunte le cinque grammatiche
del brief Wave 2, ad alta salienza percettiva: **KINETIC MATCH, VERTIGO
LOCK, RECURSIVE PORTAL, TIME CRUSH, FOCUS INVERSION**. Undici grammatiche
totali ora disponibili (sei V1 + cinque Wave 2).

Vincoli del brief rispettati nel planner: al più **due** grammatiche ad alta
salienza per storia (`ANIMATRONIX_MAX_HIGH_SALIENCE_PER_STORY`); nessuna di
quelle usate nella storia precedente può ripresentarsi nella successiva
(`avoidHighSalience`/`usedHighSalience`, propagato dal controller). Le undici
grammatiche vivono in un unico ciclo interfogliato (`ANIMATRONIX_CYCLE`); il
planner cammina sul ciclo scegliendo fino a quattro grammatiche distinte,
saltando quelle non praticabili sulla struttura del raster.

Analisi raster estesa con due nuovi punti: `anchor` (struttura locale
saliente e compatta — volto, ruota, apertura — via picco di densità di
bordo) per KINETIC MATCH e VERTIGO LOCK; `portal` (regione interna compatta,
non a contatto col bordo, con soglie di percentile multiple per non perdere
macchie piccole) per RECURSIVE PORTAL.

Shader WebGL2: tre nuovi `kind` di transizione (kinetic, recursive, focus) e
due modificatori continui (`vertigo`, applicato come deformazione a piani
attorno a un'ancora bloccata — mai per-pixel sulla depth map grezza, altrimenti
diventa un liquify; `crush`, che scala la magnitudine di flight/camera per
piano di profondità, innestato su un flusso simile al TRAVERSAL perché senza
un vettore proprio non ci sarebbe nulla da "schiacciare" nel tempo).

Verifica: suite (750 test) verde, typecheck e lint verdi. Collaudo visivo
su raster reali con lo stesso banco di prova Electron del V1: KINETIC MATCH
mostra l'inserto circolare bloccato dentro il turbine che rivela il raster
successivo; RECURSIVE PORTAL zoom-in nel dettaglio poi reveal; VERTIGO LOCK
tenuto su piani quantizzati (non sulla depth grezza) per restare un dolly
zoom leggibile e non un liquify; FOCUS INVERSION sposta LOD/saturazione fra
primo piano e sfondo; TIME CRUSH è un'approssimazione onesta — un'immagine
statica non ha "tempo" proprio, quindi modula la velocità del warp spaziale
per piano invece di una vera desincronizzazione temporale.

Limiti noti aggiuntivi: `anchor`/`portal` sono euristiche non tarate su un
corpus, come le altre; nessun collaudo dal vivo in Electron con audio reale.

## ANIMATRONIX V1 — sei grammatiche cinetiche — 2026-09-22

Branch `feature/animatronix-v1-grammatiche`. La V0 (pan/zoom/deriva) è stata
sostituita dalle sei grammatiche del brief Ingegneria V1: **TRAVERSAL,
DEPTH FRACTURE, PERSPECTIVE MELT, PARALLAX COLLAPSE, OCCLUSION PASSAGE,
RESIDUAL SPACE**. Pan/zoom/scala esistono solo dentro le grammatiche.

Invarianti di sistema: flag `animatronixEnabled`, **default OFF**; posizione
nel ciclo `STORIA → ANIMATRONIX → RIATTIVAZIONE → STORIA SUCCESSIVA`; usa
**esclusivamente i raster già prodotti**, nessuna nuova inferenza immagini;
ingresso e uscita come overlay sopra il renderer attivo; deroga Camera in
`agents.md`. Silenzio, Beatmatch e Transizione restano applicati.

Moduli: `brainAnimatronix.ts` (analisi spaziale del raster: punto di fuga,
proxy di profondità a tre piani, massa occludente; piano di storia: quattro
eventi, uno per raster e nell'ordine originale delle immagini, quattro
grammatiche diverse per storia, una per immagine, scelte da una rotazione di
tre quaterne bilanciate (storie consecutive ne condividono due; una
grammatica non praticabile sulla struttura viene sostituita dalla successiva
del ciclo), nessun A→B→A, contaminazione fra raster vicini, una transizione
anche sull'ultimo raster; orologio con stato irreversibile
ereditato in parte al cambio di raster; silenzio congela lo stato),
`brainAnimatronixGl.ts` (renderer WebGL2: un passaggio di mondo con le sei
grammatiche e uno di composizione per le tracce residue) e
`brainAnimatronixStage.ts` (overlay, canvas nuovo a ogni fase, degrada a
"fase saltata" senza WebGL2). Aggancio in `brainController.ts`.
Dopo ANIMATRONIX riparte il confine di storia normale: Riattivazione, poi
storia successiva. Ogni confine fra raster è una transizione fisica (portale, frattura,
occlusione, traccia residua), mai un fade puro; l'audio modula solo il
metabolismo, non sceglie la grammatica e non muove la camera a tempo.

Verifica: suite verde, typecheck e lint verdi. Collaudo visivo su raster reali
(`dream-images`) con banco di prova Electron fuori repo: ogni grammatica è
leggibile e una storia pianificata coerente (massa che scorre con il raster
successivo dietro, poi traccia residua). Costo misurato su questa GPU a
1280×720: mediana 0,8 ms, 95° percentile 1,7 ms per fotogramma — da
riconfermare sull'hardware di palco.

Limiti noti: nessuna depth map reale, il proxy di profondità è euristico e i
piani hanno bordi morbidi non oggetto-per-oggetto; soglie d'analisi non tarate
su un corpus; PARALLAX COLLAPSE e DEPTH FRACTURE risentono di questo proxy;
nessun collaudo dal vivo in Electron reale con audio; aperto: lettura A della
regola DELIQUESCENCE 95%.

## BrainPhrasesBaseStory di Sessione — 2026-09-18

Ordine del Capo Supremo: durante la Sessione pubblica la storia principale
curata (`brainPhrasesBaseStory.txt`) deve continuare ad avanzare paragrafo
per paragrafo, non restare ferma. Prima: all'apertura sessione
`brainPhrases.txt` veniva svuotato del tutto e ripopolato solo dalle frasi
del pubblico; un input online veniva sempre accodato in fondo al file
(mai inserito al punto reale della sequenza) e un meccanismo separato
("residuo online") lo reiniettava più tardi, a caso, in una finestra
ordinaria — nessuna delle due cose rispettava la posizione vera dell'input.

Corretto: all'apertura sessione `brainPhrases.txt` riparte da una copia
fresca di `brainPhrasesBaseStory.txt` (riusa `resetBrainPhrasesToBase()`,
già esistente); un input online arrivato durante la sessione si inserisce
ora esattamente al cursore della sequenza (`insertPhraseAtCursor`, nuova
funzione pura in `brainPhrases.ts`) — non più in coda al file — e il
cursore avanza di conseguenza, così la storia base riprende dal paragrafo
successivo senza saltarlo né rileggerlo. Il renderer (unico luogo dove vive
il cursore) possiede ora anche la scrittura del file di sessione tramite
un nuovo canale IPC (`writeBrainPhrasesFile`); main non scrive più
`brainPhrases.txt` per gli input online, si limita a notificarli. Rimosso
del tutto il meccanismo del "residuo online" (ridondante e potenzialmente
duplicante, dato che l'input è già seduto al suo posto esatto nella
sequenza).

Suite 77 file / 718 test, typecheck e lint verdi. Nessuna verifica dal
vivo della Sessione pubblica reale in questa sessione (richiede Electron +
un CSV pubblicato) — resta da collaudare dal vivo dal Capo Supremo.

## Riattivazione — correzione esclusione consciousnessInfluence — 2026-09-18

Segnalato dal Capo Supremo dopo un test dal vivo con Sessione pubblica attiva
(log reale ispezionato: 14 chiusure di storia in 30 minuti, `moto di
coscienza preparato` su 13 di esse, Riattivazione scattata una sola volta):
l'esclusione in `rememberCompletedStory` (`brainController.ts`) scartava
dalla memoria di Riattivazione l'INTERA storia quando questa portava
`consciousnessInfluence`, mentre l'ordine originale del Capo Supremo
(disposizione 2026-09-17) riguardava una sola IMMAGINE, non la storia
intera. Verificato che l'architettura attuale non marca alcun fotogramma
specifico come "quello" del moto di coscienza — `consciousnessInfluence` è
un campo a livello di storia che tinge la palette di tutti e 4 i fotogrammi
(`applyConsciousnessPalette`). Confermato dal Capo Supremo: nessuna delle 4
immagini va esclusa. Rimossa la riga `if
(production.story.consciousnessInfluence) return false`; le storie con
moto di coscienza partecipano ora normalmente alla Riattivazione come
qualunque altra storia. Nessun test dedicato esisteva su questo guard
(`brainController.ts` non ha un file di test). Suite 77 file / 716 test,
typecheck e lint verdi.


## Quattro immagini — PIANO-046 — 2026-09-18

Chiuso il lavoro residuo di PIANO-045 (TASK-045-05) sulla lettera del Vice
Consigliere: `generateVisualPlan()` reintegrata nella pipeline produttiva
reale (prima esisteva ma non veniva mai chiamata); i 4 fotogrammi sono ora
associati esplicitamente a Soglia/Metamorfosi/Condensazione/Eco tramite
`deriveOneiricPhase` (già esistente in `dreamRevisionCycle.ts` per la
Riattivazione, riusato invece di un enum duplicato). Aggiunto un invariante
di storia (`DreamStory.invariant`, estratto dal modello narrativo con
fallback locale) e ricostruito il prompt raster attorno a
"momento corrente + invariante", rimuovendo stimolo associato/residuo del
fotogramma precedente/argomento generale (materiale narrativo concorrente).
Palette Color Direction seedata sulla storia intera (`story.id`), non più
per singolo fotogramma. Qualità/denoising ora deterministici per fase (Soglia
e Condensazione → profilo alta qualità; Metamorfosi ed Eco → profilo
intermedio), sostituendo lo scheduler probabilistico session-wide
(`HighQualityRenderScheduler`/`selectLowQualityFrameIndices`, rimossi). Log
del tipo di immagine e del profilo qualità aggiunto in basso a destra
(`OutputApp.tsx`), derivato dallo stato reale della storia via dataset già
usato per la Riattivazione.

Costo GPU aumentato intenzionalmente (2 fotogrammi ad alta qualità garantiti
per storia invece della vecchia media probabilistica ~1 ogni 2-5 disegni);
le uniche valvole di sicurezza rimaste sono pressione GPU reale e
disattivazione dopo OOM, non un nuovo throttling — da verificare in sessione
prolungata. **Nessuna generazione raster reale eseguita in questa sessione**
(niente Electron/GPU disponibile): il collaudo visivo a 4 storie e il
confronto controllato di risoluzione 512×512 (TASK-046-05) restano aperti e
richiedono il Capo Supremo dal vivo, con la stessa procedura già usata in
PIANO-045. Suite 77 file / 716 test, typecheck e lint verdi.
Dettagli: `working/plans/piano-046-visual-plan-quattro-fasi.md`.

## Governance team — passaggio Vecchio Consigliere → Vicario — 2026-09-18

Acquisita la nota firmata dal Vecchio Consigliere: il suo incarico operativo
si conclude e la continuità del lavoro corrente passa al Vicario. Decisioni,
principi e brief consolidati restano acquisiti; ruoli, responsabilità e
autonomie del progetto non cambiano. Il Vecchio Consigliere resta richiamabile
esclusivamente come memoria storica del ramo precedente. Atto canonico:
`team/nota-passaggio-vecchio-consigliere-vicario-2026-09-18.md`, collegato da
`agents.md`. I documenti storici non sono stati riscritti. Nessuna modifica al
runtime. Audit deprecati: DEP-001 `NON COINVOLTO`.


## Quattro immagini — PIANO-045 — 2026-09-17

Corretto il troncamento CLIP nel runtime SD1.5: fino a 450 token in sei
blocchi da 77 posizioni, tutti consegnati all'UNet; overflow esplicito,
log token/blocchi/costo, ordine CFG e FP16 verificati. Color Direction
preservato senza cambiarne la grammatica. DEP-001 NON COINVOLTO.
**Criterio visivo NON raggiunto**: 4 raster reali generati in Electron
WebGPU non restituiscono una progressione narrativa affidabile. Ritirata
l'aggiunta della sinossi integrale per immagine; CFG provato ma non promosso.
Nessuna modifica a step, seed, modello o scheduler di produzione.
Misure finali calde 11.244–11.448 s vs riferimento 10.874 s; prova breve,
non termica/live. Suite 717 test verde, verifica mirata finale 82 test,
typecheck/lint verdi; build finale app/ZIP/DMG arm64 riuscita dopo la
conclusione delle modifiche concorrenti al Renderer Host.
Resoconto e immagini: `working/validation/piano-045/README.md`.
Prossimo passo aperto: descrizioni dei quattro momenti autosufficienti e
coerenti nella generazione narrativa esistente, con accettazione sui raster;
non confondere trasporto integro con risultato artistico riuscito.

## Regime Audio experimental — ritarato il deadband della direzione, corretto artefatto di warmup residuo — 2026-09-13

Segnalato: "troppo in respiro alto, ritara gli altri stati basandoti sui
campioni". Nel ritarare trovata un'inconsistenza fra i due strumenti di
calibrazione: `compare-audio-regimes.mjs` istanziava l'experimental clock
PRIMA del warmup di rumore rosa (non dopo, come già corretto in
`assert-regime-corpus.mjs` due round fa) — la storia usata dal confronto a
lungo raggio (`constraintHistory`) veniva quindi contaminata da 40s di
rumore, dando numeri diversi (e sbagliati) fra i due script sullo stesso
codice. Corretto anche qui: experimental clock istanziato solo all'inizio
del contenuto reale.

Con numeri ora affidabili, `CONSTRAINT_TREND_DEADBAND` ritarato da 0,09 a
0,07 sull'intero corpus (non solo i 5 file respiro-alto-*): a 0,09 la
direzione quasi non usciva mai da "stable" sui file transitivi
(`decompression` praticamente assente ovunque tranne rari casi); a 0,05
(troppo sensibile) rompeva `respiro-profondo.mp3` (da 47s a 13,6s
dominante) e `respiro-alto-3.mp3`. A 0,07: tutti i 5 campioni
respiro-alto-*.mp3 restano verdi, i file profondo restano dominanti
(`respiro-profondo-1`/`respirto-profondo-3` 80,8%, `respiro-profondo.mp3`
57,9% con transizioni reali verso pressurized/decompression invece di
restare piatto), e i file transitivi mostrano ora varietà reale fra tutti
gli stati (`pressurizzazione-2.mp3`: pressurized 7,1s, profondo 22,8s,
alto 4,1s, decompression 5,6s — prima quasi solo alto).

Limite residuo confermato ancora presente e non peggiorato:
`decompresisone.mp3` e `test-1.mp3` non mostrano `decompression` — limite
noto della metrica `constraint` (non del deadband), già documentato.

Suite (73 file / 696 test), typecheck e lint verdi.

## Regime Audio experimental — riscritta la classificazione secondo la semantica dell'Analisi Audio — 2026-09-13

Risposta dell'Analisi Audio al brief del 12/9
(`team/briefs/brief-audio-richiesta-aiuto-riconoscimento-experimental-sessione-2026-09-11.md`)
stabilisce un disallineamento concettuale nell'implementazione corrente,
indipendente dal giudizio sulla sessione specifica:

1. `pressurized`/`decompression` devono derivare dalla **direzione della
   costrizione**, non da una variazione locale dell'ancoraggio
   ("una variazione dell'anchoring può essere evidenza utile, non è
   semanticamente sufficiente da sola per determinare lo stato").
2. `respiro-alto`/`respiro-profondo` richiedono un **vero assestamento**
   (persistenza della configurazione), non solo il valore di `constraint`
   ("un valore di constraint alto, da solo, non autorizza respiro-alto").
3. Falsa stasi: un'oscillazione a direzione media nulla non è
   automaticamente assestamento (caso di riferimento: `test-1.mp3`).

Riscritto `classifyExperimentalRegime`:
- Rimossi `anchoring.gaining/losing/recovered` (basati sul delta
  dell'ancoraggio) e il vecchio calcolo di `constraint.direction` via
  `trajectoryDelta` (EMA-vs-EMA, soglia 0,035 — mai in `falling` dopo
  l'assestamento iniziale, bug noto da settimane).
- `constraint.direction` ora calcolato con lo stesso confronto a lungo
  raggio già validato per `anchor` (`CONSTRAINT_TREND_LAG_MS=6000`,
  `CONSTRAINT_TREND_DEADBAND=0,09` dopo taratura su 0,05/0,07/0,09) e
  guida direttamente pressurized/decompression.
- Alto/profondo richiedono ora `settlement.evidence >=
  SETTLEMENT_EVIDENCE_THRESHOLD=0,5` e `!oscillatingTransformation`
  (entrambi già calcolati, mai usati prima) oltre alla soglia di
  `constraint.value` — altrimenti `unresolved`. Soglia evidence
  deliberatamente permissiva (misurata 0,62-0,84 su tutto il corpus, non
  discrimina bene): fa da pavimento, non da criterio fine, come richiesto
  esplicitamente dal brief ("non trasformo questa definizione in una lista
  tecnica di requisiti").

Verificato: tutti i 5 campioni respiro-alto-*.mp3 passano (minShare
abbassato a 0,5 solo per `respiro-alto-3.mp3`, dopo aver verificato a mano
che il suo ~35% di tempo in pressurized è un'intro reale di 10s su un
file di 29s, non un difetto — timeline: 0-9s avvio a freddo, 10-18s
attacco genuino, 19-28s stabile). I 3 file respiro-profondo restano
dominanti (2 a zero transizioni). Limite residuo, pre-esistente e non
introdotto da questa modifica: `decompresisone.mp3` non mostra mai
`decompression` — misurato che il suo `constraint` sale e resta stabile
per l'intero file (calo massimo su 6s: 0,025), la metrica non cattura
questo tipo di decompressione percettiva. Fuori scope per questo
intervento (riguarda l'estrazione delle feature, non il collegamento
semantico richiesto dal brief).

Suite (73 file / 696 test), typecheck e lint verdi.

## Regime Audio experimental — rilevamento dei passaggi graduali (confronto a lungo raggio) — 2026-09-12

Segnalato dal vivo, con l'overlay diagnostico ora finalmente affidabile
(fix precedente): "resta troppo in respiro-alto, salta pressurizzazione e
decompressione del tutto". Log 1Hz confermato dal Capo Supremo: la musica
stava davvero cambiando in quel tratto (36+ secondi), ma `anchor` si
muoveva in modo GRADUALE (misurato: 0,564→0,50 in 7s, poi →0,54 in 20s) —
un vero passaggio, ma con un delta per singolo passo (500ms) troppo
piccolo per superare qualunque deadband ragionevole tarata sui passaggi
bruschi già visti nel corpus.

Causa: `anchoring.gaining/losing` confrontava `anchor` solo col campione
immediatamente precedente (500ms fa). Un cambiamento reale ma lento non ha
mai un delta-per-passo grande, anche se il cambiamento cumulativo è
enorme — lo stesso limite, in scala diversa, del deadband a campione
singolo già corretto due volte in precedenza (respiro-alto-2, poi
respiro-alto-3/4).

Corretto: `anchor` ora si confronta col proprio valore di
`ANCHOR_TREND_LAG_MS=6000` fa (una storia [timestamp, valore] tracciata
nella classe), non col campione precedente. La stessa deriva letta su una
finestra di 6s somma i piccoli passi in un segnale chiaro, mentre il
rumore campione-a-campione (non direzionale) non si accumula.
`ANCHOR_TREND_DEADBAND` ritarato di conseguenza per il nuovo dominio di
confronto (0,08, dopo aver provato 0,04 e 0,06 — il primo rompeva 3 dei 5
campioni respiro-alto, il secondo introduceva transizioni spurie su
`respiro-profondo.mp3`, genuinamente a bassa costrizione).

Verificato: tutti i 5 campioni respiro-alto-*.mp3 restano verdi; i 3 file
respiro-profondo restano dominanti nel proprio stato (2 a zero
transizioni, 1 all'86%); i file transitivi (`pressurizzazione-2.mp3`,
`decompresisone.mp3`) mostrano ora una distribuzione più ricca e
sfumata fra tutti gli stati, coerente con l'obiettivo di catturare anche
i passaggi lenti. Suite (73 file / 695 test), typecheck e lint verdi.

## Regime Audio experimental — bug evidente: l'overlay diagnostico leggeva sempre la baseline — 2026-09-12

Trovato analizzando `session-2026-09-12-02-11-19.txt` (overlay Shift+B attivo
per la prima volta): il log dei cambi di stato (`regime bio-percettivo`,
alimentato da `bioPerceptionSource`, la stessa fonte dei renderer) mostrava
`respiro-alto` stabile per 65s consecutivi — ma il campione diagnostico 1Hz,
nello stesso intervallo, mostrava `decompression`. Le due fonti
disaccordavano sullo stesso istante.

Causa: `OutputApp.tsx` — l'overlay a schermo (`setBioOverlayState`), il
campione 1Hz e il conteggio dei cambi (`previousBioRegimeRef`,
`bioRegimeChangeCount`) leggevano tutti `bioPerceptionState` (la baseline
sempre, letteralmente) invece di `bioPerceptionSource()` (che sceglie fra
baseline ed experimental secondo `audioMode`, già usata correttamente dai
renderer). Deliberato quando l'overlay è nato (PIANO-040, prima che
experimental esistesse: "Overlay e log 1Hz restano sulla baseline anche
quando `audioMode='experimental'` è selezionato"), diventato un bug evidente
ora che experimental pilota davvero il Visual: chi guardava il pannello per
verificare un fix vedeva sempre il regime della baseline, molto più mobile
per costruzione (15-32 transizioni per file contro le 2-5 di experimental
dopo le correzioni dei giorni scorsi) — mai il proprio.

Questo spiega la segnalazione "alternanza senza senso di pressurizzazione e
decompressione" di questa sessione e con ogni probabilità gran parte delle
segnalazioni precedenti: tutte le correzioni fatte a `experimental`
(deadband, transitorio d'avvio, conferma per persistenza, tracciamento del
periodo) erano corrette e verificate sul segnale reale dei renderer, ma il
pannello che si guardava per giudicarle non le mostrava mai.

Corretto: overlay, campione 1Hz e conteggio cambi ora leggono tutti
`bioPerceptionSource()`. Aggiunto anche `audioMode` al campione 1Hz per
prevenire in futuro questa stessa classe di confusione. Suite (73 file /
695 test), typecheck e lint verdi.

## Regime Audio experimental — stabilizzato il rilevamento del periodo (root cause) — 2026-09-12

Il Capo Supremo ha chiesto una revisione d'impianto e di documentarsi
online. Ricerca bibliografica: Müller, "Fundamentals of Music Processing",
tempogram ad autocorrelazione
(audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S2_TempogramAutocorrelation.html).
Confermata l'ipotesi: scegliere il lag di correlazione massima assoluta a
ogni finestra di analisi, senza inerzia verso il periodo già riconosciuto,
è una tecnica nota per essere instabile quando due candidati hanno forza
simile (tipicamente per ambiguità di ottava — il doppio o la metà del
periodo vero correla quasi altrettanto su materiale molto periodico). Le
tecniche raccomandate in letteratura: filtraggio mediano nel tempo, vincoli
di persistenza fra finestre successive, "peak tracking" (inerzia verso il
picco già seguito).

Misurato empiricamente su `pressurizzazione-2.mp3`: `periodMs` saltava fra
1075, 750, 1025, 375, 275ms nel giro di pochi secondi pur senza che il
materiale cambiasse — la causa a monte dell'oscillazione fra `pressurized`
e `decompression` segnalata dal vivo (la conferma per persistenza del
fix precedente mitigava il sintomo finale, non la sua causa).

Implementato "peak tracking" in `analyzeExperimentalTemporalWindow`:
riceve ora il periodo precedente (`previousPeriodBins`, tracciato nella
classe) e lo mantiene se la sua correlazione resta entro
`PERIOD_SWITCH_MARGIN=0.08` dal nuovo massimo assoluto, invece di saltare
sempre al candidato più forte in valore assoluto. Verificato di nuovo su
`pressurizzazione-2.mp3`: il periodo ora resta stabile per intervalli di
5-14 secondi (750ms per 8-12s, 1025ms per 13-22s, ecc.) invece di cambiare
quasi a ogni finestra da 500ms.

Nessuna soglia di ampiezza toccata, nessun nuovo segnale osservato: usa
esclusivamente la correlazione già calcolata sul periodo già scelto in
precedenza. Corpus: tutti i 5 campioni respiro-alto-*.mp3 restano verdi
(stessi valori). Aggiunto test dedicato (ambiguità di ottava). Suite (73
file / 695 test), typecheck e lint verdi.

## Regime Audio experimental — dwell sostituito con conferma per persistenza — 2026-09-12

Verificato sul log della sessione live successiva al dwell (2s):
`session-2026-09-12-01-48-03.txt`. I cambi di stato cadevano quasi tutti
esattamente sul bordo dei 2s (gap: 2.000, 2.166, 2.000, 2.500, 2.017, 2.000,
2.014s) — il Capo Supremo ha fatto notare correttamente che alzare il
numero (provato: 5s) non è un metodo, è solo un timer più lungo che
comunque accetta alla cieca qualunque candidato capiti nell'istante in cui
scade, senza verificare nulla sul candidato stesso.

Sostituito con una vera conferma per persistenza (`REGIME_CONFIRM_MS =
2000`): il regime cambia solo quando lo stesso candidato si ripete
stabilmente per tutta la finestra, non quando scade un timer indipendente.
Stesso principio già in uso nella baseline per `reference`
(`REFERENCE_CONFIRM_MS`). Se il candidato continua a oscillare (come nel
log), non si conferma mai nulla e si resta nello stato corrente — a
differenza del dwell puro, che prima o poi lasciava comunque passare
qualunque valore istantaneo.

Verificato sul corpus: tutti i 5 campioni respiro-alto-*.mp3 ancora verdi
(71-91% sul tempo risolto); transizioni scese ulteriormente sui file
transitivi (`decompresisone.mp3` 2→1, `pressurizzazione-2.mp3` 7→5); i 3
file respiro-profondo restano a 0 transizioni, 100% corretto. Suite (73
file / 694 test), typecheck e lint verdi.

## Regime Audio experimental — permanenza minima di stato (dwell) — 2026-09-12

Il Capo Supremo ha riportato dal vivo: "il ritmo si alza e lui sta ancora in
decompressione, poi inizia a cambiare velocemente tra pressurizzazione e
decompressione troppo velocemente, senza dare tempo all'ipotetico corpo di
capire". Corrisponde esattamente ai fatti già osservabili nel log
`session-2026-09-11-20-06-52.txt` citato dal brief qui sotto: 42 cambi in
322s, 21 segmenti su 43 sotto i 2s, 12 sotto 1s.

Causa: `classifyExperimentalRegime` veniva rivalutato a ogni singola analisi
(ogni 500ms) senza alcun tempo minimo di permanenza — un solo campione oltre
il deadband dell'ancoraggio bastava a cambiare etichetta. Non è un problema
di ampiezza (già tarata sul corpus in più round): è l'assenza di un tempo
minimo di permanenza, indipendente dalla sorgente audio e quindi dalla
periferica hardware usata in collaudo dal vivo.

Aggiunta permanenza minima di stato (`REGIME_MIN_DWELL_MS = 2000`,
`resolveRegime` in `BrainBioPerceptionExperimentalClock`): una volta emesso
un regime, il prossimo cambio resta sospeso finché non sono passati 2s
(eccetto l'uscita iniziale da `unresolved`, che non deve aspettare) — stesso
principio delle finestre di conferma già in uso nella baseline
(`PRESSURE_SETTLE_CONFIRM_MS`, `REFERENCE_CONFIRM_MS`), applicato qui al
cambio di etichetta. Nessuna nuova soglia di ampiezza, nessun nuovo segnale
osservato.

Effetto misurato sul corpus (stesso metodo offline, `compare-audio-regimes.mjs`):
transizioni dimezzate o più su quasi tutti i file (`decompresisone.mp3`
8→4, `respiro-profondo.mp3` 9→1, `pressurizzazione-2.mp3` 15→9), nessuna
categoria dominante cambiata. Tutti i 5 campioni respiro-alto-*.mp3 restano
verdi su `assert-regime-corpus.mjs` (stessi valori di prima: 82-96% sul
tempo risolto). Aggiunto test dedicato in
`brainBioPerceptionExperimental.test.ts` che verifica la permanenza minima
con materiale volutamente oscillante. Suite (73 file / 694 test), typecheck
e lint verdi.

Non tocca il tentativo di soglia adattiva (`anchorVolatility`) discusso e
ritirato in precedenza, né la richiesta di lettura percettiva del brief qui
sotto — resta valida e non ancora risposta.

## Regime Audio experimental — richiesta di aiuto all'Analisi Audio — 2026-09-11

Il Consigliere riferisce che il riconoscimento nella sessione live più recente
è «tutto sbagliato». Analizzato integralmente
`session-2026-09-11-20-06-52.txt`: modalità `experimental` confermata, 42 cambi
in 322,488 s, `respiro-alto` per l'85,0% del tempo e 21 segmenti sotto i 2 s.
La sessione non contiene marcatori manuali né diagnostica experimental a 1 Hz;
inoltre i `reason` e i segnali allegati ai cambi provengono dalla baseline e
non spiegano le etichette experimental. Creato
`team/briefs/brief-audio-richiesta-aiuto-riconoscimento-experimental-sessione-2026-09-11.md`.
Nessuna modifica runtime: classificazione e retarature sospese in attesa della
lettura del Capo Supremo dell'Analisi Audio. DEP-001 `NON COINVOLTO`.

## Regime Audio experimental — respiro-alto-4.mp3, nessuna modifica necessaria — 2026-09-11

Nuovo campione corpus `docs/campioni/respiro-alto-4.mp3` (aggiunto e tracciato).
Verificato con `scripts/calibration/assert-regime-corpus.mjs`: già soddisfa il
requisito col codice esistente, nessuna modifica. 86,4% respiro-alto sul
tempo risolto, zero respiro-profondo, zero decompression, 4 transizioni.
Aggiunto alle 4 attese esistenti (ora 5 campioni respiro-alto-*.mp3 in
regressione, tutti verdi).

## Regime Audio experimental — respiro-alto-3.mp3, deadband retarato e transitorio d'avvio corretto — 2026-09-11

Nuovo campione corpus `docs/campioni/respiro-alto-3.mp3` (aggiunto e tracciato).
Requisito esplicito: mai `respiro-profondo`, mai `decompression`, sempre
dominante `respiro-alto`.

Due correzioni:

1. `ANCHOR_TREND_DEADBAND` (0,012 → 0,02): il valore precedente, tarato solo
   sui primi 3 campioni respiro-alto, non bastava sul 4°. Retarato
   sull'insieme dei 4 file; nessuna regressione misurata sul resto del
   corpus.

2. Bug evidente nel transitorio d'avvio: appena la memoria di 8s diventa
   `ready`, `anchor`/`constraint` sono ancora vicini a zero per
   costruzione (nessun ciclo confermato) — letto come un falso
   `respiro-profondo` invece che come "ancora in costruzione". Aggiunto
   `anchoring.warmedUp` (bug evidente, non nuova metrica: usa `readyAt`,
   il momento in cui `ready` è diventato vero, già implicito nello stato
   della classe) — per `ANCHOR_WARMUP_GRACE_MS=1500` dopo `ready`,
   `classifyExperimentalRegime` restituisce `pressurized` (ancora in
   costruzione) invece di valutare la soglia alto/profondo. Prima
   correzione tentata (gate sul VALORE di `anchor` invece che sul tempo)
   si è rivelata sbagliata in verifica: sopprimeva `respiro-profondo` per
   l'intera durata dei file genuinamente a bassa costrizione
   (`respiro-profondo-1.mp3`, `respirto-profondo-3.mp3` — il loro anchor
   non supera mai la soglia usata, per definizione). Ritirata subito,
   sostituita con il gate temporale.

Trovato anche un artefatto del metodo di collaudo, non della produzione:
`scripts/calibration/assert-regime-corpus.mjs` prependeva 40s di rumore
rosa prima del contenuto reale (stessa convenzione di tutti gli script di
questo corpus, per stabilizzare rhythmClock), ma la finestra di 8s
dell'experimental clock diventa `ready` già a 8s di rumore rosa — molto
prima che il contenuto reale inizi a 40s. Il transitorio d'avvio
(`ANCHOR_WARMUP_GRACE_MS`) risultava quindi già esaurito nel momento in cui
iniziava il materiale reale, mascherando l'effetto della correzione al
punto 2 (risultati identici prima/dopo nello script di verifica). Corretto
istanziando l'experimental clock solo all'inizio del contenuto reale in
`assert-regime-corpus.mjs` — non esiste dal vivo, dove non c'è rumore rosa
prima del materiale. `scripts/calibration/compare-audio-regimes.mjs`
(diagnostica generale, non regressione di accettazione) non è stato
toccato: continua a mostrare pochi secondi residui di questo stesso
artefatto sui file respiro-alto-*, da tenere presente leggendo i suoi
output.

`scripts/calibration/assert-regime-corpus.mjs` esteso: soglia di dominanza
ora calcolata sul tempo risolto (esclude `unresolved`, l'8s strutturale di
avvio a freddo — stessa logica già in uso nel progetto per il tempo di
Varco, altrimenti un file corto fallisce solo per il costo fisso della
finestra); aggiunto supporto per stati vietati (`forbidden`). Tutti e 4 i
campioni respiro-alto-*.mp3 passano: dominanza ≥0,82 sul tempo risolto,
zero `respiro-profondo`, zero `decompression`.

Suite (73 file / 693 test), typecheck e lint verdi dopo la modifica.

## Regime Audio experimental — corretta oscillazione ingestibile su respiro-alto-2.mp3 — 2026-09-11

Nuovo campione corpus `docs/campioni/respiro-alto-2.mp3` (aggiunto e tracciato).
Con il regime experimental risultava DIFFORME dall'etichetta: solo 65% del
tempo in `respiro-alto`, il resto spezzato in `pressurized`/`decompression`
spuri (25 transizioni in 76s). Causa: `anchoring.gaining`/`losing`
(`brainBioPerceptionExperimental.ts`) usavano un deadband di 0,005 sul
delta campione-a-campione di `anchor` — più stretto del rumore naturale di
`anchor` in un tratto stabile (misurato fino a ~0,011 su questo file),
quindi ogni micro-oscillazione veniva letta come passaggio reale. Le
transizioni reali sullo stesso file restano ≥0,012.

Corretto alzando il deadband a 0,012 (nuova costante `ANCHOR_TREND_DEADBAND`,
nessuna nuova metrica: stesso segnale `anchor` già calcolato). Risultato:
`respiro-alto-2.mp3` passa a 88% respiro-alto, 13 transizioni (era 25).
Nessuna regressione misurata sul resto del corpus (`respiro-alto-0/1.mp3`
restano rispettivamente 79%/90% respiro-alto; gli altri file non
cambiano di categoria dominante). `decompresisone.mp3` perde una quota di
decompression già marginale (0,74s su 49s, sotto la vecchia soglia) — non
una regressione nuova: quel file non arrivava già a mostrare decompression
come regime dominante, limite pre-esistente e fuori scope MVP (come
`test-1.mp3`).

Aggiunto `scripts/calibration/assert-regime-corpus.mjs`: regressione mirata
(non nella suite vitest — richiede ffmpeg e decodifica reale, fuori posto
in unit test veloci) che decodifica i tre campioni `respiro-alto-*.mp3` con
lo stesso codice di produzione e fallisce se la quota dominante di
`respiro-alto` scende sotto 0,6. Uso:
`node scripts/calibration/assert-regime-corpus.mjs`.

Suite (73 file / 692 test), typecheck e lint verdi dopo la modifica.

## Regime Audio experimental — collegato al Visual, MVP chiuso — 2026-09-11

`audioMode='experimental'` pilota ora i renderer (`bioPerceptionSource` in
`OutputApp.tsx` sceglie fra i due clock); `baseline` resta il default e
resta disponibile e invariata. Aggiunta la sola classificazione mancante
per esporre un `regime` (`classifyExperimentalRegime` in
`brainBioPerceptionExperimental.ts`): `anchoring.gaining`/`losing` (già
calcolati) fanno da passaggio, `constraint.value` (già calcolato) decide
alto/profondo sopra/sotto 0,18 — soglia presa dall'evidenza già misurata
(C04=0,109, C06=0,252), non da una nuova formula.

Bug evidente trovato e corretto in collaudo, prima di dichiarare l'MVP
chiuso: la prima versione usava `constraint.direction`, che non rientra mai
in `falling` dopo l'assestamento iniziale (doppio smoothing) — risultato,
`decompresisone.mp3` restava `respiro-alto` per 40 dei 49s osservati,
comportamento palesemente invertito. Sostituito con
`anchoring.gaining`/`losing`, reattivi sample a sample.

Limite noto, non riaperto in questa fase (già segnalato nella consegna
precedente): `test-1.mp3` mostra ancora una quota rilevante di
`respiro-alto` (31,6s su 49s) — il discriminante bidirezionale resta
imperfetto. Nessuna nuova metrica introdotta per inseguirlo, per
disposizione esplicita di questa fase.

Verifica: harness offline sull'intero corpus (stesso codice di produzione,
non un test visivo dal vivo — non disponibile in questo ambiente):
respiro-alto-0/1 e pressurizzazione.mp3 restano dominati da respiro-alto
coerente; i tre respiro-profondo* passano da "sempre profondo, zero
transizioni" (bug) a maggioranza profondo con passaggi reali; decompresisone*
guadagna una quota di decompression prima assente. Suite completa (73
file/692 test, 3 nuovi test sul classificatore), typecheck e lint verdi.
Nessuna modifica a `classifyLevel`, `rhythmConstraint`, `pressureLanded`,
baseline.

## Regime Audio experimental — prima consegna sostanziale — 2026-09-11

Recepita la direttiva del Vice Consigliere. La baseline e il lavoro aperto su
`pressureLanded` restano presenti ma accantonati; nessun file baseline è
stato modificato. DEP-001 `NON COINVOLTO`.

`BrainBioPerceptionExperimentalClock` dispone ora di una memoria propria da
8 s: conserva materia e fronti separati per banda in celle da 25 ms, stima la
ricorrenza multibanda, verifica la conferma low/lowMid allo stesso periodo,
confronta sei cicli completi e mantiene attacco, perdita e recupero
dell'ancoraggio. Produce diagnostica separata per organizzazione,
entrainment, ancoraggio, prima costrizione, traiettoria e assestamento. Il log
1 Hz registra questi dati; il Visual continua a ricevere solo la baseline.

Corpus reale: C03=`respiro-alto-0` produce costrizione media 0,351,
C04=`respiro-profondo` 0,109, C06=`respiro-alto-1` 0,252. Sono soddisfatti i
due confronti verificabili `C03 > C04` e `C06 > C04`. La mappa C02/C08/C09
non è conservata e non è stata ricostruita per congettura.

Limite aperto: `test-1.mp3` conserva ricorrenza e persistenza inter-ciclo
alte anche nel nuovo osservatore; non è ancora discriminato come
trasformazione bidirezionale. Nessuna soglia o classificazione finale è
stata quindi promossa. Risposta completa in
`team/briefs/risposta-ingegneria-regime-audio-experimental-prima-consegna-2026-09-11.md`.

Validazione: 73 file / 689 test, typecheck e lint verdi; build Vite/Electron e
ZIP arm64 riusciti. Il solo DMG non è stato rigenerato: `hdiutil create`
fallisce sul sistema host dopo i retry automatici (16 GiB liberi, nessuna
immagine montata). Il DMG rc.4 già presente è quello delle 00:47 e non include
questa consegna.

## Regime Audio sperimentale — osservabili motori, criterio a range ritirato — 2026-09-11

Ripreso l'intervento sospeso sul gate dei Respiri. Il criterio a escursione
min/max di `pressureLagged` è stato **ritirato**: non riconosceva nessuno dei
tre `respiro-profondo*`, modificava la baseline che PIANO-044 dichiara
congelata e aggiungeva stato (`settleFloor`/`settleCeiling`) senza rispondere
alla domanda. Restano conservate qui le misure che lo hanno smentito:
l'escursione minima di `perceptualPressure` su 9 s è 0.059–0.106 nei tre
campioni profondi, 0.070 in `test-1.mp3`, ma soltanto 0.016–0.017 in due
campioni di trasformazione. Nessuna soglia sulla sola ampiezza della
traiettoria separa quindi stasi e trasformazione nel corpus.

Proseguita invece PIANO-044/Fase 2 nel solo harness A/B. Il confronto ora
registra, senza cambiare il runtime, gli osservabili già disponibili
(`pulse`, `lowEnd`, `gridDensity`, `rhythmConstraint`, persistence/change),
la conferma fisica sui beat del clock e la periodicità dei fronti reali di
banda, globale e su finestre scorrevoli da 8 s.

**Evidenza misurata:** il clock corrente rileva 0 beat in entrambi i file
`respiro-alto-*`; non può quindi essere l'autorità esclusiva
dell'entrainment sperimentale. L'autocorrelazione dei fronti raw recupera
organizzazione periodica nei due file alti (correlazione globale 0.26/0.24;
media mobile 0.72/0.50) e resta bassa nei tre profondi (globale 0.05–0.09;
media mobile 0.17–0.23). Ma la stessa periodicità resta forte nei file di
pressurizzazione/decompressione e in `test-1.mp3` (globale 0.43, media mobile
0.68, periodo stabile): prova diretta che **periodicità/entrainment distingue
il livello motorio, non l'assestamento**. Non è stata promossa alcuna formula
di regime; il prossimo passo resta trovare, nel percorso sperimentale, la
persistenza inter-ciclo che separi una relazione ripetuta da una migrazione
fra configurazioni.

Baseline di produzione nuovamente invariata. Audit DEP-001: `NON COINVOLTO`.

## Respiri — ricostruzione temporale del secondo blocco — 2026-09-11 (aggiornamento)

Ricostruita la timeline evento-per-evento (`scripts/calibration/
timeline-respiro-profondo.mjs`) su tutti e tre i file. Correzione alla
diagnosi precedente in questa stessa pagina: l'ipotesi "il bootstrap
consuma il tratto piatto iniziale" era sbagliata — il lungo `pressureFlatMs`
osservato all'inizio era un artefatto del riscaldamento sintetico
dell'harness (40s di rumore rosa, stazionario per costruzione), non un
tratto piatto del brano reale: si rompe entro ~100ms dall'inizio del
contenuto vero, in tutti e tre i file. Da lì fino alla fine del file,
`pressureLanded` **non torna mai vero, nemmeno una volta**, su nessuno dei
tre. Il livello (`gatedLevel`) diventa comunque noto più avanti, ma solo
via `reference.justSettled` (non via `pressureJustLanded`, che non rifiora
mai) — e a quel punto `pressureLanded` è già permanentemente falso, quindi
`classifyRawBioRegime` riceve sempre `null` al posto del livello
(`pressureLanded ? gatedLevel : null`). Non è un disallineamento episodico
fra due gate: è che il gate di atterraggio, sul contenuto musicale reale di
questi tre file, non si soddisfa mai dopo l'avvio — stessa causa già
descritta nella prima voce Diagnosi Respiri (2026-09-10/11): `pressureTrend`
(quindi `landingNow`, stessa soglia 0.02) cambia con cadenza troppo fitta
per accumulare 9s continui. `everPromoted`/bootstrap non blocca nulla dopo
essersi promosso una prima volta (resta vero per sempre): non è la causa.
Nessuna modifica al codice di produzione in questo aggiornamento oltre a
diagnostica additiva (`referencePhase`, `referenceJustSettled` in
`BrainBioRegimeDiagnostics`; `classifyLevel` esportata, invariata).

## Respiri — corretto il reset del gate di atterraggio, resta un secondo blocco — 2026-09-11

Diagnosi Vice Consigliere, verificata su `respiro-profondo.mp3`,
`respiro-profondo-1.mp3`, `respirto-profondo-3.mp3` (harness
`scripts/calibration/diagnose-respiro-profondo.mjs`, riusa il modulo di
produzione reale).

**Difetto 1 (corretto)**: in `advanceBioRegime`, `pressureFlatMs` si
azzerava a ogni cambio dell'ETICHETTA `pressureTrend`, anche quando `pp`
restava continuamente entro `PRESSURE_SETTLE_EPSILON` dalla propria linea
ritardata (`landingNow` vero). `REFERENCE_PRESSURE_DEADBAND` e
`PRESSURE_SETTLE_EPSILON` sono lo stesso valore per costruzione: l'ingresso
in rising/falling da 'stable' coincide già con la perdita di `landingNow`,
quindi quella protezione non serviva; l'isteresi in USCITA da rising/falling
lasciava invece che l'etichetta cambiasse ben dopo che `pp` aveva già
smesso di muoversi, e ogni micro-rientro azzerava il conteggio. Sul segnale
reale l'etichetta cambia con cadenza mediana ~1.7s (Diagnosi Respiri
2026-09-10/11), sempre sotto ai 9s richiesti: `pressureLanded` non
diventava mai vero. Corretto: il reset dipende ora solo da `landingNow`.
Verificato: `pressureLanded` ora diventa vero su tutti e tre i file
(prima: mai, su nessuno). Due test di regressione aggiunti in
`brainBioPerception.test.ts` per il meccanismo esatto.

**Difetto 2 (non corretto, in attesa di indicazione)**: anche con
`pressureLanded` vero, nessuno dei tre file raggiunge `respiro-profondo`.
Causa: i tre campioni iniziano con un tratto lungo e piatto (l'intro reale
più il riscaldamento di rumore rosa che lo precede nell'harness) che
consuma quasi per intero il bootstrap di `reference` (`everPromoted` resta
falso finché il mondo non viene confermato) — `gatedLevel` resta forzato
`null` per tutta quella finestra anche se `pressureJustLanded` scatta,
perché il gate `everPromoted ? settledLevel : null` lo azzera in bootstrap.
Il livello viene poi effettivamente classificato (via
`reference.justSettled`, non via `pressureJustLanded`) solo quando il
tratto piatto sta già finendo: sui tre file, `pressureLanded` e
`level !== null` non sono MAI risultati veri nello stesso fotogramma
(misurato direttamente, zero secondi di sovrapposizione su tutti e tre).
Il regime resta quindi `pressurized`/`decompression` per l'intero file:
nessuno dei tre raggiunge `respiro-alto`/`respiro-profondo` nemmeno dopo
la correzione del Difetto 1.

**Regressione**: rieseguito l'intero corpus (`compare-audio-regimes.mjs`,
11 file) e `test-1.mp3` (`analyze-sample.mjs`, gate storico
"`respiro-alto` deve restare 0" — verde). Nessun file già classificato
correttamente ha guadagnato un respiro spurio; unico cambiamento osservato,
un incremento di pochi decimi di secondo del tempo già in `respiro-alto` su
`pressurizzazione.mp3`/`pressurizzazione1.mp3` (dove era già presente prima
della correzione). Suite completa (73 file/685 test), typecheck e lint
verdi. `audioMode='experimental'` (PIANO-044) eredita lo stesso
comportamento perché in questa fase delega integralmente alla baseline
(scaffold, nessuna semantica propria ancora) — non è stato toccato nulla
nel file `brainBioPerceptionExperimental.ts`.

## PsicoFantasma — eleggibilità verificata e log per fotogramma — 2026-09-11

Verificato il §36 del brief Visual prima di intervenire: PsicoFantasma è già
eleggibile nei quattro regimi. È nella whitelist di decompressione/Respiro
Profondo, nel pool generale di pressurizzazione e fra i compatibili secondari
del Respiro Alto. Nessuna correzione dei pool applicata.

I motivi operativi che possono produrre zero permanenza sono trasversali al
regime: il gate `interlude` e il filtro `HEAVY_RENDERERS_UNDER_PRESSURE`. Il
selettore alimenta quest'ultimo con `longFrameBlockedUntil` (9–20 s dopo un gap
RAF); PsicoFantasma viene quindi tolto dai nuovi mazzi mentre quel filtro è
attivo. Nel Respiro Alto ordinario, inoltre, il rango secondario cade oltre la
capienza tipica di una storia da quattro fotogrammi.

`brainController.applyFrame` registra ora
`brainRendererSelector.resolve per fotogramma` una volta per ogni immagine
messa in onda, con sequenza, storia/fotogramma, renderer, superficie, regime,
qualità, filtro pressione, Riattivazione, durata prevista e istante di avvio.
Le percentuali di permanenza possono essere ricostruite dai marker reali di
messa in onda, senza usare i marker asincroni di preparazione come proxy.

Regressione esplicita sui quattro regimi aggiunta. Validazione: test selettore
55/55, suite completa **72 file / 681 test**, typecheck, lint e build completa
app/ZIP/DMG verdi. Audit deprecati: DEP-001 `NON COINVOLTO`.

## Diagnosi Respiri — gate quasi invalicabile nel segnale live — 2026-09-11

Analizzati i tre log più recenti (`00-13-49`, `00-18-21`, `00-29-01`). Il
Respiro Profondo non è assente: compare 10 volte; nell'ultima sessione il
tratto iniziato alle 22:34:08 UTC resta l'ultimo regime loggato almeno fino
alle 22:35:49, con Deliquescence già attivo. Il Respiro Alto compare zero
volte nei log del 9–11 settembre.

Causa a monte dei renderer:
- `pressureTrend` cambia regime con intervallo mediano 1,68–1,73 s;
- il 94–98% degli intervalli è inferiore ai 9 s richiesti da
  `PRESSURE_SETTLE_CONFIRM_MS`;
- ogni cambio di trend azzera `pressureFlatMs`, quindi una stasi musicale
  ordinaria quasi mai raggiunge il gate;
- il Profondo conserva una via diretta dopo 2 s di silenzio; l'Alto non ha
  una via simmetrica e dipende dall'atterraggio di 9 s o dalla lenta
  ri-promozione di `reference`;
- i test end-to-end raggiungono l'Alto con blocchi artificiali di 60 s a
  bande/transienti costanti, non con traiettorie musicali reali.

Conclusione: non è una taratura dei renderer. Il criterio di stasi continuo
non descrive il segnale live e non va semplicemente abbassato; secondo la
regola anti-sovrastrutturazione va prima rivalutato o ritirato usando i
segnali già presenti. Nessuna modifica runtime applicata in questa diagnosi.

## Deprecati — audit preventivo obbligatorio — 2026-09-10

Creato [`working/DEPRECATED.md`](DEPRECATED.md) come registro canonico. Ogni
intervento deve leggerlo integralmente prima del piano e decidere per ciascun
elemento: `NON COINVOLTO`, `MANTENERE`, `AGGIORNARE` o `DISMETTERE`.

`Alternate with Brain (80/20)` è `DEPRECATO — ATTIVO PER COMPATIBILITÀ`:
default spento, configurazioni salvate ancora rispettate, nessuna nuova
estensione. Audit corrente: `MANTENERE` fino a una dismissione completa con
migrazione di impostazioni, UI, runtime, test e documentazione.
Typecheck, lint e build completa app/ZIP/DMG verdi.

## Riattivazione — memoria stabile dopo ogni storia — 2026-09-10

La cadenza variabile 2–4, poi provvisoriamente 1–2 e 1–1, è stata sostituita
con una relazione diretta. La chiusura della storia è l'unica autorità del
Ciclo di Riattivazione; contatore, estrazione casuale della cadenza e reset
del contatore sono stati rimossi dal runtime.

Implementazione corrente:
- alla chiusura di ogni storia ordinaria vengono scelte una sola volta le tre
  immagini con la qualità di generazione effettiva più alta già disponibile;
  il ranking non introduce classificatori o metadati semantici;
- una `RevisionSessionMemory` conserva in RAM l'associazione stabile
  `storyId → 3 raster` fino alla distruzione del controller, cioè per l'intera
  sessione Brain;
- la prima storia fissa la propria terna ma non ha un passato da riattivare;
  dalla seconda storia ogni chiusura avvia una Riattivazione con tutte le
  terne delle storie precedenti;
- storie e immagini sono riprodotte nell'ordine cronologico originale, senza
  rimescolamento fra i giri già previsti dal ciclo;
- l'archivio su disco continua a essere alimentato dalla pipeline esistente,
  ma non decide più la cadenza né la selezione del ciclo della sessione;
- renderer, durata per fotogramma, intensità, numero di giri, tag I/O,
  metadati semantici e criteri narrativi non sono stati modificati.

Conseguenza prevista dal brief: i raster trattenuti e la durata complessiva
della Riattivazione crescono linearmente con il numero di storie concluse.
Validazione finale: **72 file / 680 test**, typecheck, lint e build completa
app/ZIP/DMG verdi; nessun vecchio simbolo di cadenza rimasto in `src/`.

## Rete di sicurezza al failure — scelta casuale fra gli eleggibili — 2026-09-10

Disposizione Vice Consigliere. Al failure del QC di un renderer, `brainRendererHost`
non fissava più il sostituto su `filter-psiche` (o `print2d` in Riattivazione):
ora lo sceglie **a caso fra i renderer eleggibili per lo stato/regime corrente**.

- Nuovo `BrainRendererSelector.eligibleRenderers()` — espone `storyCycleIds()`
  (whitelist di regime + esclusione story-cycle di Print2D + filtro pressione GPU),
  la stessa base con cui il selettore costruisce i mazzi. Nessun pool nuovo.
- `createBrainRendererHost` accetta un 8° callback opzionale `getEligibleRenderers`;
  `brainController` gli passa `() => brainRendererSelector.eligibleRenderers()`.
- Nel ramo failure: `eligibleFallback = eligibili − {renderer appena fallito} −
  {in cooldown `retryRendererAfter`}`; `safetyNetId = pick casuale`. Se il
  callback manca o il pool è vuoto → comportamento storico (`print2d`/`filter-psiche`).
- Gestione del failure invariata per il resto (`retryRendererAfter += 30 s`,
  `requestRenderer`, `onRendererFailed` → `reportRendererFailure`).
- 2 test nuovi (host: pick casuale ≠ fallito ≠ sempre filter-psiche; selettore:
  `eligibleRenderers` rispetta whitelist/print2d/pressione). 678 test verdi.

`psicofantasma` poco selezionato nella finestra automatica del 2026-09-10:
**nessun bug**. Eleggibilità corretta (`LOW_REGIME_RENDERERS` +
`HIGH_REGIME_SECONDARY_RENDERERS`, `isPsicoFantasmaBundled()` = true confermato
da una comparsa reale). Cause coerenti con l'architettura: apertura manuale di
140 s che ha impostato `activeId` (primo mazzo story-cycle lo evita a pos. 0);
storie da 4 fotogrammi + hold persistente 2-3 → ~2 renderer per storia;
`HEAVY_RENDERERS_UNDER_PRESSURE` (psicofantasma incluso, come bauhaus/material/
dream-seg) tolto dai mazzi quando `getPressureHint()` è vero, sessione
pressure-heavy; gate `interlude` 034-20; regime mai salito in `respiro-alto`/
`respiro-profondo`; campione piccolo (~8,8 min). Fermati e riportato, nessuna
ritaratura.

## Transition System — Slice 01 «CONTAMINATION» — 2026-09-09

Via libera del Consigliere. Prima e unica Slice di questa fase (§25 del brief
Visual in vigore: nient'altro del Transition System si implementa ora).

Ambito: **Morph → Morph sulla stessa immagine** (cambio renderer, raster
invariato) — livello interno di `brainRendererHost.ts` (`active`/`incoming`).
Image→Image, cambio raster, INHERITANCE, maschere, compositing nuovo: **fuori**.

Fatto, solo `brainRendererHost.ts` (nessun tocco al contratto plugin né ai
renderer):
- **Curve di opacità asimmetriche** (`contaminationEnvelope`): l'entrante sale
  entro ~il 40% della transizione, l'uscente resta pieno fino a ~metà poi cede;
  nella fascia centrale la somma supera 1 (coesistenza). Non più un crossfade
  simmetrico.
- **Durata** `CONTAMINATION_DURATION_MS = 3400` (entro il tetto tecnico 2.5–4 s,
  dentro la `holdMs` del fotogramma) contro i 1800 ms del crossfade simmetrico.
- **Leve di taratura a vista, per coppia** (autorizzate, meccanismi CSS già
  presenti): tetto di opacità in coesistenza `CONTAMINATION_COEXIST_CAP = 0.82`
  (blend morbido ai bordi della fascia, nessuno scatto) + `mixBlendMode`
  `overlay` sul **solo** layer entrante durante la coesistenza, `normal` fuori.
- **Fallback al crossfade simmetrico** quando: coppia in
  `CONTAMINATION_EXCLUDED_PAIRS` (costante **vuota**, si popola solo al
  collaudo — §24: non si esclude per prudenza); degradati (low power /
  pressione / offline hold); l'uscente ha fallito il QC (`hasFailed` →
  sostituzione d'emergenza, deve restare rapida).
- Osservabilità: `data-brain-contamination` = `enter` / `coexist` / `cede`.
- 2 test nuovi in `brainRendererHost.test.ts` (asimmetria + fascia ibrida +
  blend + promozione pulita; fallback degradato). 676 test, typecheck, lint,
  build puliti.

Da tarare a schermo: `CONTAMINATION_DURATION_MS` (2.5–4 s), `COEXIST_CAP`,
`COEXIST_BLEND`, popolamento di `CONTAMINATION_EXCLUDED_PAIRS` — tutti valori
di collaudo, per coppia (Test Visual 1–7 del brief Slice 01).

## PsicoFantasma — PIANO-043 / MACRO-034 — 2026-09-08

Matcher geometrico già autorizzato e implementato in 034-17: CLIP, encoder e
Worker ritirati. I numeri CLIP nei resoconti precedenti sono storici.

**Repertorio V2 approvato e integrato:** 120 SVG, 24 per famiglia, 40/40
archetipi guida. Hash e file corrispondono al manifest; il normalizzatore
deterministico produce contorni runtime dalle impronte 32×32 consegnate.
Il bundle rende PsicoFantasma disponibile anche nella rotazione normale.

Completato tecnicamente **034-18, persistenza fra immagini**: uno slot rotante
fuori istanza conserva la deformazione raggiunta, silhouette, bbox,
completamento e decadimento. L'immagine successiva mantiene la traccia;
se il nuovo gate passa, parte un morph fra forme preparato al cambio immagine.
Senza match la traccia decade in 12 secondi percettivi, senza ritornare alla
foto precedente. Silenzio e hold congelano i pixel. Le istanze uscenti non
possono riscrivere lo slot dell'immagine nuova. Rimane separato il checkpoint
della stessa immagine per ricreazione dell'istanza.

Budget continuità: un passaggio ereditato, massimo 18 stadi 480×270
(9 in lowPowerMode), precomputati. Lo slot trattiene due stadi già esistenti;
a runtime solo compositing, senza analisi o riallocazioni. Gate, reattività
034-19/21, feather 034-22, regioni 034-23 e gate qualità 034-20 invariati.
DELIQUESCENCE e lavori concorrenti non modificati.

Verifiche precedenti: **71 file / 671 test**, typecheck e lint. Canvas reale Electron
con fixture tecniche: match A → match B, traccia su C senza regione, decadimento
completo, silenzio con pixel identici; B/C in lowPowerMode. Sono prove
tecniche, non curatela o taratura Visual. Build finale completa: app, ZIP e DMG.

034-04 è completato. Ranking reale: 120/120 descrittori finiti e coerenza
strutturale esatta; 115 sagome esatte passano il gate, 5 collisioni vengono
rifiutate correttamente per margine zero. Profiling simultaneo reale:
PsicoFantasma CPU 44,6 ms/~1,7 MB heap mentre Psichedel WebGPU completa in
34,301 s (riferimento caldo 34,840 s), senza impatto misurabile e senza VRAM.
Validazione finale: **72 file / 674 test**, typecheck, lint e build completa
app/ZIP/DMG. Il JSON dentro `app.asar` contiene 120 sagome e coincide per hash
con il file normalizzato (`141978d9…`).

**Ancora aperto:** parte percettiva 034-11, Test Visual 1–12 e giudizio a
schermo sul 20–40%. È criterio di collaudo, non quota runtime. Piano attivo,
non dichiarato completato.

Diagnosi log live 2026-09-09: il matcher PsicoFantasma è attivo e ha prodotto
49 decisioni con candidati reali in due finestre (8 settembre 23:00–23:06 e
9 settembre 14:34–14:40 CEST), ma **0 riconoscimenti accettati**. Rifiuti:
24 affinità, 17 margine, 8 coerenza; persistenza sempre maturata. Il dato
osservato è 0%, sotto il criterio Visual 20–40%. Nessuna taratura applicata.

## Chiusura piani + `1.0.0-rc.3` — 2026-09-07

- Disposizione del Consigliere: commit del working tree in unità separate
  (Varco / Print2D / presenza del raster — bio-percettivo era già in rc.2),
  chiusura del registro, avanzamento a release candidate. Nessun push
  (deciso dal Capo Supremo: commit + tag locali).
- **Commit**: `feat(varco)`, `feat(brain)` presenza raster, `feat(print2d)`
  stato per regione, `chore(registry)` chiusura piani, `chore(release)`
  rc.3. Tag locale `v1.0.0-rc.3`.
- **Registro**: otto piani renderer marcati implementati (riapertura
  singola, nessuna campagna di collaudo unica). Attivi: `MACRO-009` +
  `MACRO-020` (blocco prestazioni), `MACRO-033` (Print2D PIANO-042/039),
  PIANO-040 (bootstrap lungo). `MACRO-008`/PIANO-005 **parcheggiato**
  (ristrutturazione autonoma del grafo richiede decisione esplicita).
  PIANO-011 **archiviato** in PIANO-015. PIANO-008 confermato **attivo**
  dal Capo Supremo. Allineati gli header di PIANO-017/018/021/024 ai
  rispettivi macrotask.
- Validazione: typecheck + lint puliti, 66 file / 629 test.

## PRINT2D — correzione strutturale per regione — 2026-09-07

- MACRO-033 / PIANO-042: implementazione completata, collaudo fullscreen pendente.
- Dodici stati (sei lastre, quattro frammenti, due contorni): fase circolare
  filtrata, velocità smorzata, posizione accumulata senza attrazione all'origine.
- Limiti locali fissi; silenzio conserva il residuo, freeze sospende lo stato.
  Eliminati offset globali, armoniche ×2/×4 e inversioni geometriche al beat.
- Identità, palette, retino, transizioni e pacing low power conservati.
- 33 test mirati, typecheck e lint verdi; Canvas simulato, nessuna prova live.
- Prossimo passo: collaudare asincronia e memoria leggera prima di wash-out,
  impulso locale e lock leggibile. Altro lavoro su Varco escluso dall'intervento.

## Presenza del raster — Bauhaus / Fractal / DELIQUESCENCE — 2026-09-07

- Disposizione del Capo Supremo: il raster di fondo deve leggersi di più
  sotto la grammatica del renderer, senza toccare la grammatica. Tre delle
  quattro decisioni eseguite qui; **Print2D è rimandato al round PRINT2D**
  (già in corso in questo tree — `brainPrint2dRegionMotion.ts`): leva nuova
  autorizzata = passaggio di raster pieno tenue ~0.12–0.18 sotto le lastre,
  da fare insieme agli offset per regione. Print2D si tocca una volta sola.
- **Bauhaus-Morph** ([`brainBauhausMorphCanvas.ts`](../src/renderer/output/brain/brainBauhausMorphCanvas.ts)):
  `UNDERLAY_CEILING` 0.24 → **0.44** (secondo giro "raster ancora più
  visibile"), `UNDERLAY_FLOOR` 0.08 → 0.16. `UNDERLAY_HARD_CEILING` 0.45 è
  ora imposto sull'output finale (respiro del beat incluso) — è il limite
  invalicabile del Capo Supremo, **siamo al tetto**: altri aumenti = nuova
  disposizione. Terzo giro ("dissoluzione più lenta"):
  `UNDERLAY_REVEAL_PHASE_END` 0.40 → 0.55 — il raster resta al soffitto più
  a lungo prima di ritirarsi (solo tempistica, non tocca il tetto).
  Leva = opacità underlay in `computeBauhausUnderlayOpacity`.
- **Fractal Spiral Degeneration** ([`brainFractalSpiralCanvas.ts`](../src/renderer/output/brain/brainFractalSpiralCanvas.ts)):
  `UNDERLAY_FLOOR` 0.55 → 0.70, `FILL_ALPHA_CEILING` 0.32 → 0.26,
  `ARM_ALPHA_BASE` 0.40 → 0.32, `ARM_ALPHA_DETAIL` 0.25 → 0.20. Se serve
  altro margine, contenere il layer di degenerazione `lighter` prima di
  alzare ancora l'underlay. Dissoluzione più lenta ("più in presenza"):
  `computeUnderlayOpacity` ora tiene il soffitto finché
  `degenerationProgress` ≤ `UNDERLAY_HOLD_UNTIL` (0.35), poi scende al
  pavimento con curva dolce — invece di calare lineare da subito.
- **DELIQUESCENCE** ([`brainDeliquescenceCanvas.ts`](../src/renderer/output/brain/brainDeliquescenceCanvas.ts)):
  **difetto aperto** (figura/contorno quasi neri su nero) mai corretto dal
  rework. `deliquescenceTonemap`: pavimenti neri 10/12/18 → 26/24/34, gate
  luminanza `0.7 + lum·0.3` → `0.8 + lum·0.2`. Span invariati, collasso
  della forma invariato. Test: grigio medio ora stacca dal fondo `#0a0812`
  (min > 30).
- Validazione: typecheck + lint puliti, 66 file / 628 test. Collaudo live da
  fare. Precedenza `unresolved` invariata.

## Output su 2° monitor (macOS): icona sparita dalla Dock + fullscreen — 2026-09-07

- Sintomo (macOS, desktop esteso): appena si apre la finestra Output
  l'icona dell'applicazione scompare dalla Dock.
- **Causa**: la finestra Output in [`windows.ts`](../src/main/windows.ts)
  era creata con `skipTaskbar: true`. Su macOS Electron lo esegue come
  `app.dock.hide()` — l'app sparisce dalla Dock nel momento in cui l'Output
  viene creato. `skipTaskbar` serviva solo a evitare una seconda voce in
  taskbar su Windows.
- **Correzione applicata** (3 modifiche minime in `ensureOutputVisible` /
  opzioni della BrowserWindow):
  - `skipTaskbar: process.platform !== 'darwin'` — niente più
    `app.dock.hide()` su macOS.
  - `setKiosk` / `setVisibleOnAllWorkspaces` → **`setFullScreen(true)`
    nativo** su tutte le piattaforme. Il kiosk macOS nasconde la Dock a
    livello di sistema (l'operatore non vede l'icona); `setSimpleFullScreen`
    su display secondario lascia l'Output senza contenuto renderizzato
    ([electron/electron#34367](https://github.com/electron/electron/issues/34367)).
    `setAlwaysOnTop('screen-saver')` resta solo fuori da darwin.
  - guard `fullscreenApplied`: `ensureOutputVisible` è agganciata a tre
    trigger (`ready-to-show`, `did-finish-load`, fallback 500ms) — le API di
    fullscreen vanno chiamate una volta sola, altrimenti la finestra resta
    a schermo colorato senza contenuto.
- Esito collaudato dal vivo su due monitor: icona presente nella Dock +
  Output a schermo intero col contenuto. `typecheck` + `lint` puliti.
- **Non committato** in questo giro: `brainController.ts` e
  `docs/varco-percettivo.md` (latch `imageInferenceActive` del Varco) —
  modifiche non originate qui, lasciate al proprio autore.

## `unresolved` per mancanza di contrasto — eredita il livello precedente — 2026-09-05

- Ordine del Capo Supremo in risposta alla diagnosi (sotto): quando
  `classifyLevel` non trova contrasto pressione/mediana e un livello
  precedente valido esiste, quel livello viene mantenuto invece di
  ricadere su `null`/`unresolved`.
- **Causa del bug**: al fronte di atterraggio (`pressureJustLanded`),
  `advanceBioRegime` chiamava `classifyLevel(pp, median, null)` — il
  terzo argomento era forzato a `null` invece di `previous.level`. In
  zona neutra `classifyLevel` restituisce il suo terzo argomento: con
  `null` forzato, un livello ereditato valido veniva azzerato anche senza
  alcuna nuova evidenza. Quello zero restava poi "sticky" (i tick
  successivi ripropongono `previous.level`, cioè lo stesso `null`) per
  l'intera stasi piatta che seguiva — da qui i tratti di 82,6s/23,1s/15s
  osservati nel log.
- **Correzione**: un solo argomento, da `null` a `previous.level`, in
  [`brainBioPerception.ts`](../src/renderer/output/brain/brainBioPerception.ts)
  (`advanceBioRegime`, calcolo di `settledLevel`). Nessun meccanismo,
  segnale o soglia nuovi. `unresolved` per livello mancante resta possibile
  solo senza alcun livello precedente da ereditare (avvio sessione,
  bootstrap) — coperto da un test dedicato.
- Bootstrap (98,8s contro 37-45s attesi) registrato come secondo bersaglio,
  non toccato in questo giro.
- **Validazione**: 2 test aggiornati/aggiunti (uno riscritto per il nuovo
  comportamento, uno nuovo per il caso "nessun livello da ereditare").
  64 file / 609 test, typecheck e lint puliti.
- Per il prossimo collaudo live: overlay 1 Hz (Maiusc+B) da accendere,
  altrimenti `pressureMedian`/`referencePressure` restano fuori dal log.

## Diagnosi tratti `unresolved` dal log live — nessuna correzione — 2026-09-05

- Richiesta del Consigliere: estrarre dal log dell'ultima sessione live
  (`session-2026-09-04-23-54-15.txt`, 21:55:01→22:02:20 UTC, 160 cambi di
  regime) `reason`, durata e pressione di ogni tratto rimasto `unresolved`.
  Nessuna correzione applicata: solo lettura del log esistente.
- **12 tratti `unresolved`, 240,1 s totali.** Due cause, già distinte dal
  log senza toccare codice:
  - `reason: bootstrap` — **1 solo tratto, 98,8 s** (21:55:27→21:57:06,
    inizio sessione). Non 2min19s come stimato a voce nel giro precedente:
    quel numero era una lettura approssimata a mano, questo viene dal
    parsing esatto dei timestamp. Resta comunque ben oltre i 37-45s
    documentati come tipici.
  - `reason: stasis-level-indeterminate` — **11 tratti, 141,0 s**, da 0,1 s
    a **82,6 s** (21:57:22, 21:58:11, 21:58:15, 21:59:10, 21:59:59,
    22:00:59, 22:01:29, 22:02:04, 22:02:20 UTC), distribuiti per tutta la
    sessione, anche a decine di minuti dal bootstrap.
- **Prevale `stasis-level-indeterminate`**: per tempo totale (141,0 s contro
  99,1 s) e soprattutto perché **ricorre** (11 volte, per l'intera durata
  osservata) mentre il bootstrap è per costruzione un evento singolo a
  inizio sessione. È questo il caso che corrisponde alla segnalazione del
  Capo Supremo: la configurazione viene riconosciuta assestata
  (`persistence` fra 0,80 e 0,99 nei tratti più lunghi) ma il livello non
  viene attribuito per mancanza di contrasto pressione/mediana.
- **Dato mancante**: `pressureMedian` e `referencePressure` non sono nel
  log — la registrazione diagnostica 1 Hz (overlay Maiusc+B) non è stata
  attivata in questa sessione, il log di regime porta solo
  `perceptualPressure`, `pressureTrend`, `persistence`, `change`. Servirà
  riattivare l'overlay per avere mediana e reference nello stesso file.
- Nessuna modifica a codice, soglie o formula: in attesa di lettura
  dell'Audio su questa distinzione, come richiesto.

### Nota a verbale — isteresi anticipata dalla fase conclusiva del piano

- `TREND_HYSTERESIS` (ingresso+uscita, cambi da 375 a 38 su un log
  registrato) apparteneva alla fase conclusiva del piano ed è stata
  anticipata per il comportamento live. I valori raccolti da questo punto
  in avanti (inclusa la sessione sopra) **non sono confrontabili** con la
  baseline di calibrazione (`working/calibration-v1/*`, precedente
  all'anticipo). Da tenere presente prima di attribuire a `rhythmConstraint`
  un effetto che può venire dall'isteresi.

## `test-1.mp3` — falsa stasi eliminata sul campione reale — 2026-09-04

- Eseguito `test-1.mp3` nella pipeline offline con i clock Brain reali.
- Prima della correzione: `respiro-alto` per 7,55 s. Dopo: 0 s.
- Correzione minima: `pressureLanded` deve permanere 9 s, oltre il ciclo
  bloccante 7,5–8 s. Nei brevi punti neutri conserva l’ultimo passaggio.
- Esito: 0,84 s iniziali unresolved, poi sola alternanza
  decompression/pressurized (15 transizioni complessive).
- Nessun nuovo segnale o stato. 64 file / 608 test, typecheck, lint e diff-check verdi.


## Falsa stasi oscillatoria — correzione completata — 2026-09-04

- Il riscontro Audio su `test-1.mp3` invalida l’allargamento dell’isteresi:
  riduceva i cambi trasformando l’oscillazione in falsa stabilità. Ritirato.
- Un Respiro ora richiede anche `pressureLanded`, verifica di assestamento già
  esistente. Trend rising/falling restano immediati; nei brevi punti neutri di
  un’oscillazione l’esito è `unresolved`, mai un falso Respiro.
- Nessun nuovo segnale, stato, timer o soglia. `test-1.mp3` non è presente nel
  workspace, quindi la verifica è una regressione sulla traiettoria descritta.
- Validazione: 64 file / 608 test, typecheck e lint verdi. Resta collaudo live.


## Regimi troppo frequenti — isteresi d’ingresso corretta — 2026-09-04

- Il cambio circa ogni secondo proveniva dall’ingresso del `pressureTrend`:
  bastava superare il deadband 0,02; l’isteresi esistente proteggeva soprattutto l’uscita.
- La stessa isteresi ora filtra anche l’ingresso. Nessun nuovo stato o timer.
- Sul log registrato, a parità di traiettoria, i cambi scendono da 375 a 38.
  I passaggi ampi restano riconosciuti. Conferma live ancora necessaria.
- Validazione: 64 file / 607 test, typecheck, lint e diff-check verdi.


## Direttiva di semplicità e riscontro Audio — 2026-09-04

- Semplificare e arrestare gli approfondimenti di soluzioni smentite;
  direttiva permanente registrata nel mandato Ingegneria.
- Audio conferma C03=respiro-alto-0, C04=respiro-profondo,
  C06=respiro-alto-1 e il maggiore vincolo motorio di C03/C06 rispetto a C04.
  Il pulse attuale non rappresenta adeguatamente questa proprietà.
- Verifica minima del codice: i transienti misurano emergenza locale;
  beatPulse/kickEnvelope includono previsione. Il clock conserva già gli
  intervalli dei beat rilevati, ma anche il detector usa gli stessi transienti.
  Quindi riusare gli intervalli non dimostra da solo di risolvere l'inversione.
- Fase 1 aperta. Nessuna nuova formula, soglia o modifica a spectralOccupancy.
  Prossima verifica: conferme fisiche ricorrenti rispetto alla fase già
  disponibile. I log attuali non conservano beatPhase né distinguono i beat
  rilevati dai previsti: il replay esistente non certifica questa relazione.


## Ripresa Ingegneria — replay rhythmConstraint completato — 2026-09-04

- Riprodotto il confronto isolato su tutti i dieci file del log warmed con
  `scripts/replay-rhythm-constraint.mjs`, usando il modulo runtime reale.
  Report: `working/calibration-v1/rhythm-constraint-replay.md` (hash ingressi
  e sorgente, mediane e finestre temporali di 10 s).
- Baseline ricostruita con errore zero. Warm-up non registrato: esclusi i
  primi 20 s globali; errore lowEnd/gridDensity residuo < 4.3e-8.
- Esito parziale negativo per la separazione suggerita dai nomi file:
  respiro-alto-0 PP=0.4530 resta sotto respiro-profondo-1=0.4690 e
  respiro-profondo=0.4859. Non è dimostrata una scala pronta per soglie assolute.
- Non disponibili mappa C01–C09 né harness FFT originale: non dichiarati
  verificati quei confronti o il collaudo percettivo live. Nessun regime
  ricalcolato; altre componenti della pressione mantenute alla baseline.
- 52/52 test bio-percettivi, typecheck, lint e diff-check verdi. Tre nuove
  regressioni: basso steady con clock predetto, articolazione/release,
  indipendenza dall'ampiezza del beat predetto. Nessuna modifica runtime.
- Prossimo passo: l'Audio verifica la corrispondenza dei campioni e valuta
  l'insufficienza della formula sul corpus prima di altre modifiche.
  `classifyLevel`, pesi e soglie restano congelati.


## `alto`/`profondo`: decisione Audio — livello assoluto, non più relativo alla mediana — 2026-09-04

- L'Analisi Audio ha confermato l'architettura `perceptualPressure` (livello
  assoluto) + `pressureTrend` (verso) come corretta e non richiede nuovi
  segnali: nessuna modifica di codice in questo giro.
- Decisione semantica (NON ANCORA IMPLEMENTATA, in attesa di calibrazione):
  `RESPIRO ALTO`/`RESPIRO PROFONDO` non devono più essere definiti dalla
  posizione di `perceptualPressure` rispetto alla `median` di serata
  (`classifyLevel` in `brainBioPerception.ts`, oggi lo fa). La mediana
  descrive il contesto della serata, non ridefinisce quanto il corpo sia
  vincolato ora — un mondo molto costrittivo non diventa "profondo" solo
  perché la serata è stata ancora più pressata, e viceversa.
- Vincolo esplicito: **nessuna soglia assoluta provvisoria** (niente `0.3`,
  `0.5`, `0.7` o simili) finché `perceptualPressure` non è calibrata
  empiricamente sul corpus Audio — prima va verificato che la scala ordini
  correttamente configurazioni a costrizione diversa, poi si definiscono
  zone/soglie/deadband/isteresi assolute fra `alto` e `profondo`.
- `classifyLevel` resta quindi INVARIATO per ora (richiesta esplicita
  dell'Audio, punto 3 del brief): la dipendenza dalla mediana è dichiarata
  "non più definitiva", non ancora sostituita.
- Verificata la strumentazione richiesta (punto 5 del brief, "predisporre il
  sistema a registrare integralmente perceptualPressure e le sue
  componenti"): già soddisfatta dal log 1Hz introdotto in
  AUDIO-REGIMI-POSTCOLLAUDO-01 (`getRegimeDiagnostics()` espone già
  `pressureComponents` — energia/spettrale/temporale/ritmica — e
  `rhythmConstraintComponents` — pulse/lowEnd/gridDensity — dentro il campo
  `diagnostics` del log). Nessuna modifica necessaria.
- Prossimo passo: attendere l'esito della calibrazione empirica
  dell'Audio prima di toccare `classifyLevel`.

## DELIQUESCENCE al 95% del Respiro Profondo — 2026-09-01

- `LOW_REGIME_DOMINANT_SHARE` portato da 0.90 a 0.95: durante la selezione
  automatica in `respiro-profondo`, DELIQUESCENCE occupa circa il 95% del
  tempo; il restante 5% conserva gli altri renderer bassi come variazione.
- Perimetro invariato: nessuna dominanza in decompressione, Respiro Alto o
  bootstrap; selezione manuale, fallback, hold, renderer e budget intatti.
- Specifica DELIQUESCENCE aggiornata; test mirato selettore **48/48** verde con
  finestra statistica 92–98%. Suite completa **64 file / 604 test**, typecheck,
  lint e build verdi con app, DMG, ZIP e blockmap.

## AUDIO-REGIMI-POSTCOLLAUDO-01 — direzione separata dalla memoria — 2026-09-01

- Consolidato il brief normativo definitivo in
  `team/briefs/brief-audio-regimi-postcollaudo-01.md`; aggiornati i rimandi
  Audio e dichiarato il superamento delle formulazioni incompatibili.
- Completato soltanto l'Intervento 1: `pressureTrend` non usa più la posizione
  rispetto a `reference.pressure`. Usa il segno di
  `perceptualPressure − pressureLagged`, riutilizzando la linea breve già
  presente nel tracker di atterraggio. `reference` resta memoria; Δreference
  resta osservabilità.
- Il log 1 Hz nella cartella applicativa espone ora separatamente Δreference e
  Δtraiettoria, componenti energetica/spettrale/temporale/ritmica,
  `kickEnvelope`, `beatPulse`, low-end, densità griglia e marcatore Audio.
  Marcatori globali: Maiusc+1/+2/+3/+4; Maiusc+0 cancella; Maiusc+B delimita la
  registrazione.
- Non toccati costrizione ritmica, pesi, occupancy, soglie, isteresi, mediana,
  classificazione o ereditarietà del livello. Il prossimo gate è il Collaudo 1
  esclusivamente `PRESSURIZED ↔ DECOMPRESSION`.
- Test mirato **49/49**, suite completa **64 file / 604 test**, typecheck, lint
  e build completi e verdi; prodotti app, DMG, ZIP e blockmap.

## Session log spostato nella cartella dati applicativa — 2026-09-01

- Corretto `sessionLogDirectory`: non usa più `process.execPath`, il bundle,
  il DMG o la radice del progetto. Usa sempre
  `app.getPath('userData')/log`, cioè la cartella applicativa persistente e
  scrivibile del profilo utente.
- Nessuna scrittura sulla Scrivania. Il nome file resta
  `session-YYYY-MM-DD-HH-MM-SS.txt`; il percorso completo continua a essere
  dichiarato nel log di avvio del Main.
- Aggiunto test puro del percorso applicativo. Validazione completa:
  `pnpm typecheck`, `pnpm lint`, **64 file / 604 test** e `pnpm build` verdi;
  prodotti app, DMG, ZIP e blockmap.

## Collaudo quattro stati negativo, log numerico non persistito — 2026-09-01

- Riscontro del Capo Supremo: DECOMPRESSIONE e RESPIRO PROFONDO vengono letti
  anche come PRESSURIZZATO; RESPIRO ALTO troppo frequente; nuovo
  `stasis-level-indeterminate` molto frequente.
- Nessun `session-*.txt` recuperabile dopo ricerca in progetto, build,
  Applicazioni, Documenti, Download, Scrivania, temporanei e volumi montati.
  Vietato inventare dati mancanti: il brief distingue osservazioni, codice
  certo e ipotesi.
- Brief completo per il Capo Supremo dell'Analisi Audio:
  `team/briefs/brief-audio-collaudo-negativo-quattro-stati-2026-08-31.md`.
- Blocco principale sottoposto all'Audio: `pressureTrend` usa la posizione di
  pp rispetto a `reference.pressure` come direzione; il collaudo mostra che le
  due cose divergono. Restano aperti pulse/griglia, scala pratica e neutralità
  frequente del livello.
- Prima del prossimo collaudo: rendere il log certamente scrivibile, mostrarne
  il path e salvare campioni 1 Hz con marcatori Audio dei quattro intervalli.

## Livello bio-percettivo rivalutato all'atterraggio — 2026-08-31

- Corretto il difetto dimostrato nel collaudo: `alto`/`profondo` non dipende
  più esclusivamente da `reference.justSettled` (zero occorrenze nelle sessioni
  osservate). `classifyLevel` viene ora consultata anche quando il tracker già
  esistente rileva il confine `pressureJustLanded`.
- Nessuna nuova macchina, soglia o taratura: riusati `pressureFlatMs`,
  `PRESSURE_SETTLE_CONFIRM_MS` e la `classifyLevel` esistente. Al confine di
  rivalutazione la classificazione riparte da `null`, quindi un livello
  ereditato può tornare davvero `stasis-level-indeterminate` quando la pressione
  atterrata non è distinguibile dalla mediana.
- L'ereditarietà entra ora sul singolo confine di atterraggio e solo quando la
  rivalutazione concorda con la direzione (`alto` in salita, `profondo` in
  discesa); la persistenza anti-flicker resta invariata dopo l'ingresso.
- Non toccati occupancy, pulse, deadband, isteresi, derivazione del trend o
  DELIQUESCENCE. Regressione sul caso reale 0.04 → 0.26 con mediana 0.26 e
  `justSettled=false`.
- Validazione: `pnpm typecheck`, `pnpm lint`, **64 file / 603 test** e
  `pnpm build` completi e verdi (app, DMG, ZIP e blockmap).

## `perceptualPressure` ridefinita — costrizione corporea al movimento — 2026-08-31

Brief definitivo Audio. **La modifica sostanziale**: `perceptualPressure` non
misura più "quanto suono c'è" ma **quanto la configurazione costringe il
corpo a mantenere un movimento**. La leggibilità della griglia ritmica entra
nella pressione. **Nessun segnale pubblico nuovo** (niente `danceability` /
`rhythmicPressure` / ecc.).

- **`calculatePerceptualPressure`** ha ora 4 componenti: energia (peso
  0.30), occupazione spettrale (0.20), occupazione temporale (0.18),
  **`rhythmConstraint` (0.32)** — la quota singola maggiore. Energia e
  occupazione restano ma non esauriscono la pressione.
- **`advanceBioRhythmConstraint`** (nuovo, stateful, inviluppi SOSTENUTI):
  - `pulse` = inviluppo lento di `max(kickEnvelope, beatPulse)` dal clock
    ritmico (tau 1.8s) — affidabilità della pulsazione;
  - `lowEnd` = inviluppo di `low*0.55 + lowMid*0.45` raw (tau 1.2s) —
    presenza del basso corporeo;
  - `gridDensity` = inviluppo della media di `bandTransients` × 4 (tau 1.5s)
    — hat/perc/subdivisioni; un letto steady (dopo il gate sul lift in
    `brainRhythm.ts`) contribuisce ~0.
  Tutti sostenuti: la perdita di un kick singolo o un fill normale non li
  muove — conta la perdita della capacità di sostenere il passo (§4).
- **Threading**: `ingestSample(bands, now, transients?, rhythm?)` — `rhythm`
  = `{kickEnvelope, beatPulse, active}` da `rhythmState` in `OutputApp.tsx`.
  Opzionale (default → pulse 0) per i chiamanti che non lo passano.
- **Nuova baseline** (§14): la scala numerica di `perceptualPressure` è
  cambiata. La prima sessione dopo la modifica è baseline nuova — i valori
  assoluti precedenti NON sono confrontabili. `TREND_HYSTERESIS` (0.016),
  `REFERENCE_PRESSURE_DEADBAND` (0.02), `TRANSIENT_LIFT_FLOOR/SPAN`,
  `PRESSURE_SETTLE_EPSILON` (0.02) sono da riverificare contro la nuova
  scala al collaudo — non toccati speculativamente.
- **NON toccata la derivazione del regime** (come da ordine del brief §13):
  `advanceBioRegime`, `classifyPressureTrend`, `classifyLevel`, deadband,
  isteresi restano. Prima il collaudo, poi il giudizio sull'incidenza del
  Respiro Profondo (casi A/B del §13).
- **Bug d'interazione trovato e corretto**: la componente ritmica è lenta,
  quindi al rientro dal silenzio `pp` risale lentamente e resta sotto
  `reference.pressure` per ~4-5s → `pressureTrend` legge `falling` mentre
  `pp` sta CRESCENDO → l'ereditarietà inglobava erroneamente `respiro-
  profondo`. Aggiunto un **latch di direzione** `pressureDescending` (da
  `pp − pressureLagged`, sticky in zona piatta): l'ereditarietà a Respiro
  Profondo scatta solo se `pp` è davvero SCESA; al Respiro Alto solo se è
  salita. Verificato: rientro dal silenzio → `respiro-alto` a ~4.7s;
  discesa udibile dense→sparse → `decompression` immediato,
  `respiro-profondo` (ereditato) a ~5.1s.
- Vite build OK; typecheck + lint puliti; **64 file / 602 test verdi**.

## Revisione modello bio-percettivo Item 1–4 + latenza + specifica DELIQUESCENCE — 2026-08-31

Lavoro non ancora committato. `pnpm typecheck` + `pnpm lint` puliti, suite
**63 file / 585 test verdi**.

- **Item 1 — `reference`/`change`**: `reference` non rappresentava mai il
  presente (nasceva corto verso il mondo vecchio, non convergeva — 10 min su
  un mondo immobile → 0.168 di distanza). Causa: la promozione
  `awaiting-confirmation → stable` catturava `mid` mentre ancora in corsa.
  Corretto con un gate di convergenza di `mid` (`confirmAnchorMid`,
  `REFERENCE_CONFIRM_MID_STABLE_EPSILON = 0.02`) + soglia di invalidità
  0.22 → 0.24 (non deve più compensare la misura falsata). Cold-start
  assestamento ~37 s. Verificato in simulazione sui 7 scenari.
- **Item 2 — deriva mediana**: il livello `alto`/`profondo` si valuta SOLO
  alla promozione di una stasi, dalla `reference.pressure` contro la mediana
  di quell'istante; fra due promozioni resta congelato. La mediana continua
  ad aggiornarsi (nessun fattore di dimenticanza), cambia solo dove viene
  letta — `holdCenter` agganciato a `referenceEverPromoted`. Bootstrap gate:
  ~37–45 s in cui i due respiri non sono dichiarabili (`BOOTSTRAP`),
  distinto da `LIVELLO INDETERMINATO`. `BrainBioRegimeReason` su ogni cambio
  di stato, nel log 1 Hz + nel log event-driven (`bioRegimeReasonSource`).
  Per costruzione non esiste `reason` `median-drift`.
- **Item 3 — Respiro Profondo**: era già in piedi dopo Item 1/2. Overlay:
  `bioRegimeDisplayLabel` mostra i cinque nomi (BOOTSTRAP incluso), non più
  un flag. Ripulite le costanti `STABLE_BREATH_*` → `RESPIRO_PROFONDO_*` in
  `brainRendererHost.ts`.
- **Item 4 — Respiro Alto**: `selectBrainRendererHoldFrames` — `respiro-alto`
  fuori Riattivazione torna al range persistente `[2,3]` (era `[1,2]`: la
  trance è permanenza dentro l'intensità, "tempi corti" = velocità interna
  dei renderer). Pool proprio strutturalmente distinto:
  `HIGH_REGIME_PRIORITY_RENDERERS` (psycho2d, fractal-spiral, glitch-morph,
  vector-morph, filter-psiche) + `HIGH_REGIME_SECONDARY_RENDERERS` (material,
  bauhaus, dream-seg) + `HIGH_REGIME_EXCLUDED_RENDERERS` (vuoto, in attesa di
  DELIQUESCENCE). `regimePreferenceRank` come chiave primaria in
  `weightedDeck` solo per `respiro-alto`.
- **Misura di latenza** (rifatta da capo): `perceptualPressure` non è mai
  stata il collo di bottiglia — calo netto a terra in ~1.5–2.7 s,
  `decompression` in 0.1 s. L'ipotesi "inviluppo lento" era sbagliata; il
  vecchio collaudo negativo era la macchina `reference`.
- **Gate latenza §2 — livello ereditato**: l'ingresso in `respiro-profondo`
  dopo una decompressione richiedeva la ri-promozione di `reference` (~40 s).
  Corretto: un tracker di "pressione atterrata" indipendente da `reference`
  (`pressureLagged` τ 800 ms, conferma 1 s, `|pp − lagged| < 0.02`, reset a
  ogni cambio di `pressureTrend`) → una `decompression` atterrata diventa
  `respiro-profondo` con livello ereditato (`stasis-inherited-profondo`);
  simmetrico `pressurized` → `respiro-alto`. Anti-flicker sticky, handoff
  pulito alla ri-promozione. Numeri: 2 s (silenzio vero) / 5–11 s (letto
  residuo / dissolvenza lunga), era 38–43 s. `decompression` resta immediato.
  Due bug corretti in corso d'opera (falso positivo su discesa graduale;
  falso positivo al rientro dal silenzio — `landingNow` deve essere
  `|delta| < eps`, non `delta >= -eps`).
- **Specifica DELIQUESCENCE (Item 5)**: consolidata in
  `team/briefs/brief-deliquescence-specifica.md` — direzione artistica,
  vincoli Audio, fattibilità Canvas2D, wiring pool/regime.
- **Item 5 — DELIQUESCENCE, primo passo** (Capo Supremo, 2026-08-31 —
  "mettilo nell'elenco, selezionabile da tendina, 90% della rotazione in
  respiro profondo"): id `deliquescence` in `BrainRendererId` /
  `BRAIN_RENDERER_IDS` / registry / tendina `VisualControls.tsx` /
  `LOW_REGIME_RENDERERS` / `PERSISTENT_STORY_RENDERERS`. Renderer minimo
  reale `brainDeliquescenceCanvas.ts` (nucleo minimo spec §10 passi 2-3:
  raster mappato-palette scura come substrato sempre presente, mesh-warp
  lento su griglia 16×10, erosione del bordo lungo stima grezza della
  figura, marea da `residual`, fase congelata in silenzio; stato metabolico
  fuori istanza `metabolismStore`). Luci interne, coagulazione multi-centro
  e le 8 varianti sono passi successivi. **Dominanza 90%**: quota
  probabilistica `LOW_REGIME_DOMINANT_SHARE = 0.9` applicata al pick in
  `respiro-profondo` (`applyLowRegimeDominance`), non un rango stretto —
  gli altri quattro del pool basso restano il ~10%, texture. `HIGH_REGIME_
  EXCLUDED_RENDERERS` ora contiene `deliquescence` (escluso dal Respiro
  Alto) e `BOOTSTRAP_EXCLUDED_RENDERERS` lo esclude da `unresolved` (bootstrap
  — esclusione minima esplicita; la restrizione completa del pool conservativo
  resta voce di collaudo). Selezione **manuale** da tendina: sempre valida,
  ignora le esclusioni di regime (come gli altri renderer). `decompression`
  protratta: **non ancora** — serve il contatore `regimeSince` +
  `DECOMPRESSION_PROTRACTED_MS`, prossimo passo. Build renderer OK
  (`vite build`); typecheck + lint puliti; **64 file / 594 test verdi**.
- **Item 5 — correzione Visual + renderer riscritto attorno al campo di
  occupazione** (2026-08-31): la Direzione Visual ha corretto la gerarchia —
  **il bordo è il protagonista**, non la materia interna. Verifica di
  fattibilità (spec §3bis): il "bordo a topologia variabile" va scritto
  attorno a un **campo di occupazione a media risoluzione** (96×54)
  deformato da una griglia di **nodi con offset persistente** (24×14), NON
  attorno a una polilinea né al mesh-warp del raster — strozzatura / perdita
  di segmenti / fusione emergono come topologia dalla soglia del campo,
  senza ri-triangolazione. Costo nell'ordine di Materia Morph. **Fatto**:
  `brainDeliquescenceCanvas.ts` riscritto. `advanceCollapseNodes` (cedimenti:
  sostegno che decade → give di scatto → conseguenza che resta, primo give
  ~3 s; nodi vicino a un attrattore riportano l'offset a 0 = l'attrattore
  resiste; frozen in silenzio), `warpOccupation` (advezione pull-back del
  campo, meno il campo di erosione reversibile), `estimateOccupationField`
  (con box-blur → fascia di bordo reale), 8 **modi di collasso** come vettori
  di parametri (`COLLAPSE_MODES`, `pickCollapseMode` sul seme). Store fuori
  istanza: offset dei nodi + sostegno + erosione + marea + fase + buffer
  della colata sopravvivono alla ricreazione dell'istanza; cambio immagine =
  scambio lento di substrato, non reset. Colata del colore verso il basso
  (striature verticali che si accumulano nel buffer `drip`, gravità reale,
  solo colore). Fusione figura-sfondo (`occWarp > occ0` → pigmento sfumato
  nel fondo). **Test 1 e Test 2 Visual resi programmatici e verdi**:
  `silhouetteDivergence(occ0, warped)` > 0.12 dopo ~8 s per ogni modo di
  collasso (SAG/IMPLOSION/BLEED/SLUMP/EROSION verificati; scratch conferma
  tutti e 8); la divergenza cresce da t=8 s a t=38 s (conseguenze che si
  accumulano) restando < 0.85 (stesso soggetto). Test 3 (confronto
  Material-Morph): path manuale — la tendina cambia renderer sullo stesso
  fotogramma senza rigenerare (verificato in `brainController.ts`).
  `decompression` protratta ancora da fare. Vite build OK; typecheck + lint
  puliti; **64 file / 597 test verdi**.
- **Item 5 — collaudo visivo negativo + rework della resa** (2026-08-31): a
  schermo si vedevano solo striature verticali su nero (barre da
  equalizzatore); il collasso del contorno non arrivava all'immagine.
  Diagnosi: (1) il contorno — il protagonista — era disegnato **nero su
  nero** ad alpha 0.35-0.75; (2) fondo + tonemap + velo `multiply` 40%
  seppellivano il raster; (3) si warpava solo la **maschera**, non i pixel
  del raster → il contenuto interno non si muoveva; (4) la colata in 10
  colonne fisse era l'unico layer con contrasto. Rework (autorizzato):
  `analyzeMaterialPixels` estrae **zone di colore** al prepare; il raster
  mappato-palette viene **warpato per celle** (griglia 22×13 lungo il campo
  di nodi) → le regioni cromatiche scivolano visibilmente; il contorno è
  ora un tratto **chiaro** (cenere calda `rgb(214,196,205)`) più largo, in
  `lighter`; fondo `#0a0812` e velo `multiply` al 3-13% → il raster è il
  layer dominante; la colata segue il **bordo inferiore warpato di ogni
  regione** (non colonne fisse), sfumatura lenta = macchia, alpha 0.28-0.44
  = subordinata; scratch canvas persistenti al posto di 3/frame. **Test 1
  reso anche "a schermo"**: `interiorDisplacement(nodes, occ0)` misura lo
  spostamento dei nodi DENTRO la figura (stessa griglia del warp raster) —
  4.6-6.2 celle-occ (~15-21 px) a 8 s per ogni modo, > 0.8 richiesto.
  **Varco in Respiro Profondo — scuro predominante**:
  `RESPIRO_PROFONDO_GLITCH_MULTIPLIER` 0.25 → 0.1 e nuove
  `PRESSURE_GLITCH_TINTS_DARK` (petrolio / viola ematico / ruggine annerita)
  al posto di cyan/magenta/giallo quando `regime === 'respiro-profondo'`
  (`glitchTintFor`, applicato anche per-frame così segue i cambi di regime).
  Flash già a 0, mix Psycho2D già soppresso, passthrough FilterPsiche già
  dark-profilato. Vite build OK; typecheck + lint puliti; **64 file / 598
  test verdi**. La verifica visiva a schermo resta da fare al collaudo.
- **Plateau + isteresi trend** (2026-08-31, dal collaudo bio-percettivo):
  - **Isteresi sul classificatore di trend — FATTO** (unica aggiunta
    autorizzata, difetto dimostrato sul campo: "tre binari a 0.014 di
    distanza producevano tre stati diversi"). `classifyPressureTrend` prende
    ora un 3° parametro `previous` (default `'stable'` → comportamento
    invariato per i chiamanti a 2 arg): l'ingresso in rising/falling resta a
    `REFERENCE_PRESSURE_DEADBAND` (0.02), l'uscita richiede che `diff`
    rientri a `0.02 − TREND_HYSTERESIS` (0.016) = **0.004**. Regione di
    indifferenza 0.016, sopra la quantizzazione osservata 0.014. Il clock
    passa `this.regime.pressureTrend` (già in `BrainBioRegimeState` dal gate
    latenza). Solo l'uscita ha memoria; entrare resta reattivo.
  - **Plateau — FATTO** (`brainRhythm.ts`). Il detector di transienti
    scattava sul letto residuo dell'altro deck (`delta = bands −
    previousBands` positivo ad ogni oscillazione → `bandTransients` non
    rilascia → `temporalOccupancy` alta → pressione piantata a ~0.30/0.42).
    Correzione: `transientTargets[band]` è ora moltiplicato per un
    `liftFactor` graduato su `bands[band] − this.movingAverages[band]`
    (`TRANSIENT_LIFT_FLOOR` per banda ~0.02, `TRANSIENT_LIFT_SPAN` 0.05 —
    valori di collaudo). Un transiente è un'escursione sopra la baseline
    stabilita, non un'oscillazione attorno alla propria media. Stesso
    segnale già usato per il kick (`lowLift`/`lowMidLift`, e
    `bandEnergies − movingAverages` in `visualEngine.ts`). Verificato:
    letto steady con wobble ±0.02 attorno alla sua media → peak transiente
    **0.0000**; kick reale in musica forte sostenuta (movingAverages ≈ 0.5,
    colpo a 0.78) → `bandTransients.low = 0.65`, `.high = 0.45` — **il
    beatmatch non perde ampiezza**. `bandTransients` alimenta anche
    `calculateBrainKickEnvelope`/`calculateRhythmicAccent`, non solo
    `temporalOccupancy`: preservato.
  - **`reference` mai ri-promosso** (0 `stasis-settled` in entrambe le
    sessioni, 100% ingressi al respiro per livello ereditato): riportato, non
    corretto. Probabile conseguenza del plateau (un mondo che non si assesta
    non promuove). Da verificare dopo la correzione a monte; se persiste,
    secondo blocco da riportare.

## Push e tag di `1.0.0-rc.1`, mai eseguiti finora — 2026-08-31

- **Richiesta**: mergiare `develop` in `main` e avanzare di versione.
- **Trovato prima di agire**: `1.0.0-rc.1` (commit `04a0e36`, merge `eb244d8`
  in `develop`, PIANO-041) era pronta da tre giorni ma **mai pushata né
  taggata** — il diff fra quel commit e la punta di `develop` toccava solo
  `working/` (giornale di sessione), zero file applicativi. Bump a una
  `rc.2` sarebbe stato quindi un numero senza contenuto dietro.
- **Eseguito**: push di `develop` su origin (7 commit); merge `--no-ff` di
  `develop` in `main` (`1b4219b`, nessun conflitto); push di `main`; tag
  leggero `v1.0.0-rc.1` su origin.
- **Non eseguito, deliberatamente**: promozione a `1.0.0` stabile. Il
  collaudo manuale Go/No-Go descritto in `docs/release-candidate.md`
  (fullscreen/microfono/Varco/regimi/Riattivazione/sessione pubblica) non
  risulta ancora fatto in nessuna sessione registrata — resta il gate
  esplicito già scritto in PIANO-041 ("promozione a stabile non ancora
  autorizzata"), non ancora sciolto.

## MACRO-032 — Sogni Elettronici su GitHub Pages — 2026-08-28

- **Pubblicazione**: pagina statica e video demo pubblicati sul branch orfano
  `gh-pages`, separato dal codice applicativo e senza modifiche al contenuto di
  `develop`.
- **Contatti**: footer aggiornato con il link
  `mailto:misticaelectronica@libero.it`.
- **Verifica**: sito pubblico HTTPS raggiungibile, 16 slide caricate, nessun
  errore browser, layout senza overflow a 390 px e video servito come
  `video/mp4`.
- **URL**: `https://misticaelectronica.github.io/visual-reactive-screen/`.
- **Aggiornamento integrale**: il file `sogni-elettronici (1).html` ricevuto il
  28 agosto è stato pubblicato senza alterazioni come nuovo `index.html`;
  impronta SHA-256 locale e pubblica coincidente
  (`369e0e86fcdf63a60e968eab9d5893ca44eed558f4b2364d4177ad00a1d4ec53`).
- **Fix scroll processo condiviso**: rimosso `position: sticky` dal blocco
  `03 / processo condiviso`; ora segue il normale flusso della pagina. Commit
  pubblico `310cca5`, verificato localmente e sulla build Pages.
- **Fix titolo mobile**: la parola `ELETTRONICI` superava il viewport a causa
  di `19vw`; la scala mobile è ora `clamp(50px, 15.8vw, 92px)`, con 20 px di
  margine destro verificati a 320 e 390 px. Commit pubblico `de113ec`.

## PIANO-041 — Release Candidate 1 e merge su develop — 2026-08-28

- **Versione candidata**: `1.0.0-rc.1`, funzionalità congelate; ammessi fino
  alla stabile soltanto fix di regressioni/bloccanti e documentazione.
- **Documentazione RC**: changelog pubblico, note di rilascio complete, guida
  di installazione/collaudo, matrice piattaforme, problemi noti, criteri Go/No-Go
  e procedura di promozione a `1.0.0`.
- **Git**: sorgente `feature/fractal-spiral-degeneration`; destinazione locale
  `develop`, avanti di sette commit. Previsti commit feature, merge `--no-ff` e
  validazione completa post-merge; nessun push/tag remoto implicito.
- **Integrazione completata**: commit feature `04a0e36`, merge `--no-ff` senza
  conflitti su `develop` (`eb244d8`). Nessun push o tag remoto eseguito.
- **Validazione post-merge**: typecheck/lint puliti, **63 file / 574 test
  verdi**, build completa riuscita. Prodotti DMG arm64 (247 MB), ZIP arm64
  (238 MB) e rispettive blockmap con versione `1.0.0-rc.1`.
- **Stato**: RC pronta per il collaudo manuale Go/No-Go descritto in
  `docs/release-candidate.md`; promozione a stabile non ancora autorizzata.

## PIANO-040 — Contratto bio-visivo esteso a TUTTI i renderer — 2026-08-28

- **Causa**: l'host inoltrava correttamente il regime, ma Print2D, Psycho2D,
  Vector Morph, Glitch Morph e Fractal Spiral non implementavano
  `setPerception`; solo quattro renderer su nove potevano quindi reagire.
- **Correzione**: tutti i nove renderer registrati ricevono ora sempre lo stato
  bio-percettivo quando sono in scena, indipendentemente dalla loro inclusione
  o esclusione nei pool. Una singola scala comune modula esclusivamente il moto
  locale audio-driven: pieno in pressurizzazione, più serrato nel respiro alto,
  38% in decompressione e 16% nel respiro profondo.
- **Dream Segmentation**: `neuronalMultiplier` è un gate semantico assoluto a
  zero in decompressione e respiro profondo. Il residuo continua ad accompagnare
  materia, colore e densità, ma non può più far riapparire neuroni, filamenti o
  scariche elettriche.
- **Protocollo/costo**: camera stabile; soltanto segmenti, raster e maschere
  locali; nessun moto autonomo nel silenzio; beat/transizioni e flash di
  sicurezza preservati; nessun layer, buffer o inferenza aggiunti.
- **Validazione**: typecheck e lint puliti, **63 file / 574 test verdi**, build
  completa riuscita con app, DMG, ZIP e blockmap. Resta il collaudo fullscreen.

## PIANO-040 — Riattivazione autonoma dalla generazione: ripristinata — 2026-08-28

- **Problema live**: la Riattivazione non rientrava più durante sessioni in cui
  la prossima storia restava in attesa di Varco/GPU.
- **Causa**: il suo contatore veniva interrogato soltanto da
  `advanceToNextProduction`, quindi esclusivamente quando `nextProduction` era
  già pronta. Nel ricircolo della storia corrente il trigger non veniva letto.
- **Correzione**: la Riattivazione ora scatta al proprio confine anche con
  `nextProduction = null`; usa l'archivio già disponibile e lascia attendere la
  generazione ordinaria. Al confine rilegge inoltre l'archivio reale, senza
  dipendere dalla conclusione di un refresh asincrono precedente. Regime bio,
  Varco e GPU non decidono più l'ingresso.
- **Separazione preservata**: il regime può ancora modulare il linguaggio
  visivo usato dentro la Riattivazione, ma non può impedirne l'avvio.
- **Validazione**: typecheck/lint puliti, **62 file / 572 test verdi**, app e ZIP
  prodotti. DMG fermo sul noto errore esterno `hdiutil create` (exit 1).
  Resta verifica live dell'ingresso periodico.

## PIANO-040 — DECOMPRESSIONE visibile ma non ricevuta dai renderer: corretto — 2026-08-28

- **Evidenza live**: Dream Segmentation appariva bruciato in giallo/magenta
  durante DECOMPRESSIONE, mentre il moto di coscienza e il Varco erano attivi.
- **Causa reale**: l'overlay esterno conosceva il regime, ma
  `brainRendererHost` non implementava/inoltrava `setPerception`. I renderer
  interni restavano quindi sul profilo pieno; anche il FilterPsiche creato in
  seguito dal Varco nasceva senza regime.
- **Correzione**: il Renderer Host conserva l'ultimo stato, lo inoltra a
  renderer attivo/entrante e ai layer del Varco, e lo applica immediatamente a
  ogni layer creato successivamente. Nessuna ritaratura cromatica aggiunta.
- **Effetto**: diventano operative per costruzione le risposte già implementate
  di Dream Segmentation, FilterPsiche, Bauhaus Morph e Materia Morph.
- **Protocollo/costo**: solo riparazione del ponte dati esistente; camera,
  materia, silenzio, beat, transizioni, buffer e budget invariati.
- **Validazione**: 64 test mirati, typecheck/lint e suite completa **62 file /
  571 test** verdi; app e ZIP prodotti. DMG ancora fermo sul noto errore
  esterno `hdiutil create` (exit 1). Resta verifica live.

## PIANO-040 — GPU concessa soltanto DENTRO il Varco — 2026-08-28

- **Problema live**: i renderer iniziavano a laggare prima della comparsa del
  Varco Percettivo.
- **Causa**: il semaforo proattivo aspettava un tempo fisso di 260ms, ma la
  preparazione del passthrough FilterPsiche può richiedere 1–2s, seguita dal
  crossfade. L'inferenza GPU partiva quindi durante `preparing/entering`.
- **Correzione**: nessun nuovo gate. Il Renderer Host espone lo stato già
  esistente del Varco e concede la GPU esclusivamente quando il passthrough è
  `active`. L'impulso di pressione resta vivo durante tutta la preparazione;
  se il fotogramma cambia, l'attesa segue i nuovi host visibili.
- **Protocollo/costo**: nessuna modifica a camera, materia, silenzio, beat o
  transizioni; nessun buffer o layer aggiunto. Si anticipa il Varco e si
  posticipa soltanto l'inferenza GPU.
- **Validazione**: 16 test mirati, typecheck/lint e suite completa **62 file /
  570 test** verdi; app e ZIP prodotti. Il DMG resta bloccato dall'errore
  esterno già osservato in `hdiutil create` (exit 1). Resta verifica live.

## PIANO-040 — Bauhaus/Materia troppo nervosi nei regimi bassi: corretti — 2026-08-28

- **Causa**: i due renderer smussavano già le bande, ma non ricevevano il regime
  bio-percettivo; DECOMPRESSIONE e RESPIRO PROFONDO conservavano quindi la stessa
  ampiezza geometrica locale dei regimi alti.
- **Correzione minima**: riusata l'ampiezza locale esistente, portata al 38% in
  DECOMPRESSIONE e al 16% in RESPIRO PROFONDO. In Bauhaus sono calmati piani,
  cerchi, curvature e grana; in Materia scala e spostamenti delle sole regioni.
  Flash, colore, avanzamento del morph e transizioni fra immagini restano intatti.
- **Protocollo visivo**: camera/quadro stabili; raster e materia preservati;
  nessun oscillatore o moto autonomo; fase e bande restano la causa del moto;
  nessun layer, buffer o costo aggiunto e `lowPowerMode` invariato.
- **Validazione**: typecheck/lint puliti, **62 file / 570 test verdi**, bundle
  applicativo e ZIP riusciti. Il packaging DMG si è fermato esclusivamente su
  `hdiutil create` (exit 1) dopo la compilazione; resta il riscontro live.

## PIANO-040 — FilterPsiche troppo aggressivo nei regimi bassi: corretto — 2026-08-28

- **Evidenza live**: screenshot in DECOMPRESSIONE con dominante verde/ciano,
  luminosità lattiginosa e psichedelia ancora troppo aggressiva. Il problema
  resta vero anche assumendo corretta la classificazione del regime.
- **Causa**: il profilo precedente attenuava soltanto hue e overlay; il canvas
  base era già psichedelico e `saturation`/`brightness` non potevano mai
  scendere sotto 1, mentre il contrasto restava pieno.
- **Correzione senza nuovo effetto**: gli stessi filtri Canvas esistenti hanno
  ora valori di base dedicati. DECOMPRESSIONE scende realmente sotto
  saturazione/luminosità neutre e riduce fortemente color-dodge/screen;
  RESPIRO PROFONDO è ancora più quieto. Anche il fallback visibile durante la
  preparazione riceve subito lo stesso profilo, evitando un flash iniziale a
  saturazione 2,5. Il contrasto resta sopra 1 per non perdere corpo e
  riconoscibilità del raster.
- **Protocollo visivo**: camera stabile; modifica soltanto dentro la materia;
  nessun moto autonomo; beat/transizioni invariati; zero layer o buffer nuovi.
- **Validazione**: typecheck/lint puliti, **62 file / 568 test verdi**, build
  completa riuscita (app, DMG, ZIP e blockmap). Resta il riscontro live.

## PIANO-040 — Due assi implementati: RESPIRO ALTO / RESPIRO PROFONDO — 2026-08-28

- Ripreso un lavoro interrotto a metà migrazione: i nuovi ID erano già presenti
  in parte del codice, ma `working/` descriveva ancora soltanto l'analisi e il
  typecheck falliva su un'aspettativa `stable-breath` residua.
- **Modello corretto senza meccanismi nuovi**: `pressureTrend` è l'unica
  autorità sull'asse passaggio/assestamento (`rising` → pressurizzazione,
  `falling` → decompressione, `stable` → stato abitato). Rimossa la
  duplicazione introdotta dalla migrazione incompleta con `reference.phase`,
  che ritardava la prima decompressione a ~5,5 s.
- **Livello alto/profondo**: in assestamento usa la mediana del set con il
  deadband di pressione già esistente. `mad` resta solo contesto diagnostico:
  usarla come banda decisionale (fino a ~0,11 nella regressione denso→rarefatto)
  teneva erroneamente il livello su "alto".
- **Regia**: whitelist invariata sui due stati bassi (`decompression`,
  `respiro-profondo`), pool ampio sui due alti; `respiro-alto` usa hold corto
  1–2 anche fuori Riattivazione. Overlay e label mostrano i due nuovi nomi.
- **Consumer riusati senza nuovi filtri globali**: Dream-Segmentation conserva
  il profilo profondo e usa nel Respiro Alto tempi/densità/moto locale già
  parametrizzati; Filter-Psiche riusa il comportamento pieno esistente nel
  Respiro Alto. `neuronalMultiplier` alto resta 1 (vocabolario pieno, non
  ulteriore rinforzo). Nessun filtro colore inventato per Vector/Material/
  Bauhaus: la decisione artistica resta aperta.
- **Protocollo visivo**: camera/quadro invariati; reattività dentro materia e
  maschere; nessun moto autonomo nel silenzio; beat/transizioni invariati;
  `lowPowerMode` e pressione risorse restano i primi limiti di budget.
- **Validazione**: typecheck e lint puliti; suite completa **62 file / 567 test
  verdi**; build completa riuscita (app, DMG, ZIP e blockmap). Resta il
  collaudo live con overlay Maiusc+B e la decisione Visual sui tre renderer
  senza leva colore.

## PIANO-040 — Analisi (nessun codice): due assi RESPIRO ALTO/PROFONDO — 2026-08-28

- **Solo analisi**, come richiesto — nessun codice toccato. Documento completo:
  `team/briefs/analisi-respiro-due-assi.md`.
- **Modello percettivo**: nessun meccanismo nuovo. `pressureTrend === 'stable'`
  è già il segnale "assestato" (oggi scartato in `unresolved`, causa del bug
  descritto: un loop pompato e stabile ci finisce dentro). `pressureMedian`
  (già demosso a "contesto") resta legittimo per la domanda diversa "che
  livello per la serata" — non riapre la porta che l'Audio aveva chiuso.
- **Selettore**: non servono due pool. La whitelist esistente si applica ai
  due stati bassi come oggi; nessuna restrizione ai due stati alti (come già
  vale per `pressurized`). Nuova solo la voce hold-frame per RESPIRO ALTO
  ("tempi corti" ≠ i tempi di default di `pressurized`).
- **Renderer**: Dream-Segmentation riusabile quasi al 100% per RESPIRO
  PROFONDO; Filter-Psiche in tensione fra "modula" (implementazione attuale)
  e "sovrascrive" (disposizione ribadita) — da decidere. Vector/Material/
  Bauhaus-Morph: zero leve colore in entrambi gli stati, non solo mancanti —
  non hanno nemmeno una formula da parametrizzare (palette fissa o pixel
  analizzati, non un calcolo dinamico). RESPIRO ALTO è comportamento nuovo
  ovunque, nessun renderer ha un ramo "acceso" oggi.
- **3 decisioni segnalate, non prese**: significato esatto di "sovrascrive";
  meccanismo di colore per i tre renderer senza formula; `neuronalMultiplier`
  in RESPIRO ALTO.
- Questioni precedenti (chiusura respiro, reference per permanenza) invariate.

## PIANO-040 — Respiro bloccato: causa vera trovata (secondo giro) — 2026-08-28

- **La ritaratura del deadband non bastava.** Un secondo log reale mostrava
  ancora il blocco: `reference.pressure=0.6862`, il picco della musica al
  ritorno arrivava solo a 0.6999 (+0.0137) — sotto qualunque deadband
  ragionevole, e il rumore naturale del campione impediva comunque di
  sostenere "rising" per 3s continui.
- **Causa vera**: `reference.pressure` era uno **snapshot di un singolo
  campione istantaneo**, preso nell'esatto momento della promozione — un
  momento di persistence alta, cioè quasi sempre vicino a un picco locale
  del passaggio, non al suo livello tipico. Un'ancora quasi irraggiungibile
  per una normale risalita.
- **Corretto**: `pressure` è ora la **media mobile sull'intera finestra di
  conferma** (`pendingPressure`, tau = `REFERENCE_CONFIRM_MS`, 4s) — non lo
  snapshot dell'ultimo istante. Nessuna struttura nuova: la finestra era già
  osservata dalla macchina per `confirmSustainedMs`.
- **Verificato con simulazione end-to-end** (3 run, jitter audio realistico
  ±0.15 sulla pressione): il regime esce dal respiro entro ~2.9s dal ritorno
  della musica, in ogni run — prima, con lo stesso scenario, sarebbe
  rimasto bloccato.
- **Validazione**: typecheck/lint puliti, 62 file / 566 test verdi.
- Dettaglio: PIANO-040 Task 4.4n,
  `src/renderer/output/brain/brainBioPerception.ts` (`pendingPressure`).

## PIANO-040 — Collaudo dal vivo: causa del respiro che non si chiude trovata e corretta — 2026-08-28

- **Causa trovata (punto 1)**: `reference.pressure` viene catturata in un istante
  di persistence alta, spesso vicino a un picco locale — nel log reale era 0.7408.
  Con `REFERENCE_PRESSURE_DEADBAND = 0.05`, una risalita a 0.77 (osservata dal
  vivo) restava classificata "stable" perché non superava 0.7408+0.05=0.79: la
  ricostruzione c'era ma non veniva riconosciuta. **Ridotta a 0.02** — verificato
  che 0.77 ora legge "rising" e che il margine resta sufficiente contro un pareggio
  numerico.
- **Punto 2 — Filter-Psiche/Material-Morph**: verificato nel codice che
  Material-Morph **non ha alcun collegamento al regime** — zero occorrenze di
  `BrainBioRegime` nel file. Il "sovrascrive i preset" segnalato non può avere
  quella causa lì; riportato al braccio destro invece di inventare una correzione
  su codice che non esiste. Per Filter-Psiche, dove il collegamento esiste, resta
  da valutare se l'attenuazione (saturazione/hue) è troppo forte — non ritarata
  una terza volta senza indicazioni più precise.
- **Punto 3 — verificato**: oggi `reference` si aggiorna **solo per rottura**
  (`change` sopra soglia sostenuto). Non esiste una via per **permanenza** (tempo
  trascorso a un nuovo livello senza superare la soglia di rottura) — confermato
  nel log reale: `change` è rimasto sotto 0.35 per oltre 6 minuti dopo la prima
  promozione. Non implementata (sarebbe un meccanismo nuovo): riportata, in attesa
  di decisione.
- **Validazione**: typecheck/lint puliti, 62 file / 565 test verdi.
- Dettaglio: PIANO-040 Task 4.4m,
  `src/renderer/output/brain/brainBioPerception.ts` (commenti inline su
  `REFERENCE_PRESSURE_DEADBAND` e `REFERENCE_INVALID_THRESHOLD`).

## PIANO-040 — Brief correttivo: §18.2 ritirato, regola permanente anti-sovrastrutturazione — 2026-08-28

- **§18.2 ritirato, non deferito**: la chiusura del respiro per ripartenza
  ritmica pompante non serve — con `pressureTrend` relativo a
  `reference.pressure`, un rientro secco del kick è già il salto più grande
  della traccia e la via §18.1 (risalita consistente) lo intercetta in
  fretta; un rientro graduale (8-16 battute) non deve chiudere il respiro
  prima del tempo del corpo. Nessuna correlazione ritmica nuova necessaria.
- **Regola permanente anti-sovrastrutturazione**, scritta in `agents.md`
  (§"Regole Da Non Rompere"), non solo nel piano: prima di aggiungere un
  meccanismo, verificare se un segnale esistente risponde già; una
  condizione a più requisiti è un errore di progetto; un criterio che non
  scatta mai dal vivo va rimosso, non tarato; segnalare la
  sovrastrutturazione anche quando il brief è firmato da un Capo Supremo,
  invece di implementarla in silenzio.
- **Resta aperta**: misura di latenza dal vivo (invariata, tre giri).
- Dettaglio: PIANO-040 Task 4.4l, `agents.md`,
  `team/briefs/brief-respiro-memoria-corporea-ascolto-continuo.md`.

## PIANO-040 — Brief Audio "Respiro, memoria corporea e ascolto continuo": revisione semantica implementata — 2026-08-28

- **Cambio strutturale**: `pressureTrend` non confronta più la pressione con
  la mediana del set, ma con `reference.pressure` — la pressione catturata
  quando l'ultima configurazione stabile fu promossa a riferimento (§2/§4
  del brief: "la configurazione immediatamente precedente"). Nuova funzione
  pura `classifyPressureTrend(perceptualPressure, referencePressure)`.
  Mediana/dispersione restano calcolate, ma solo come contesto per
  l'overlay — mai più lette da una decisione. La macchina del regime
  (`advanceBioRegime`) non è stata toccata: già compatibile (`decompression`
  era già immediata, l'isteresi di 3s resta legittima come rappresentazione
  derivata, non gate sulla prima reazione).
- **`residual` riscritto**: da carica gated su persistence sostenuta a
  inviluppo a due costanti di tempo (salita 1.5s, discesa 25s) — memoria
  diretta della pressione precedente, "reazione rapida, memoria lenta"
  (§11), non più un giudizio sulla coerenza dello stato presente.
- **Dream-Segmentation consuma un segnale continuo**: `residual` modula ora
  quanto del profilo del regime è in vigore (interpolazione continua, non
  solo lo scatto discreto del regime) — risposta al punto 1 della nota di
  trasmissione.
- **§18.2 poi ritirato** (vedi la voce più recente in cima a questo file,
  brief correttivo del 2026-08-28): non serviva, la via §18.1 bastava già.
  Resta aperta la misura di latenza end-to-end dal vivo (in attesa del
  logger 1Hz).
- **Validazione**: typecheck/lint puliti, 62 file / 563 test verdi.
- Dettaglio completo: `team/briefs/brief-respiro-memoria-corporea-ascolto-continuo.md`,
  `working/plans/piano-040-stato-bio-percettivo-prova-dream-segmentation.md`
  (Task 4.4k).

## PIANO-040 — Brief del braccio destro (latenza/respiro/Varco): 2 punti fatti, 1 aperto — 2026-08-28

- **Task 4.4i chiuso**: logger 1Hz `perception-session` già presente sul disco,
  checkbox del piano ora allineata al codice.
- **Punto 1 (latenza)**: simulazione diretta del modulo mostra `perceptualPressure`
  sotto 0,05 in ~2,06s da un calo secco — il modulo isolato rispetta già il vincolo
  dei "due secondi". **Contraddice il collaudo dal vivo negativo**: nessuna causa
  trovata da correggere qui; serve la cattura reale col logger 1Hz durante un vero
  calo, non un'altra ipotesi. Resta aperto.
- **Punto 2 (respiro visibile)**: Dream-Segmentation era già collegato (premessa del
  brief superata dai fatti, segnalato). Filter-Psiche ora ha un ramo scuro
  (`calculateFilterPsicheColorDynamics(motion, regime)`) che riduce
  alternate/inverse alpha e oscillazione di tonalità nel respiro, senza toccare
  brightness/contrast/saturation — criterio Visual applicato alla lettera. Etichetta
  "respiro" aggiunta accanto al renderer attivo per decompression/stable-breath.
  Glitch-Morph resta escluso dal pool basso (nessuna condizione specificata,
  decisione esplicita del Capo Supremo). **Restano da fare**: Vector-Morph,
  Material-Morph, Bauhaus-Morph — zero leve collegate al regime oggi, comportamento
  tutto nuovo, non iniziato.
- **Punto 3 (Varco parametrico) — fatto**: flash/glitch di `brainRendererHost.ts`
  ora a zero (flash) / 25% (glitch minimo) nel solo `stable-breath`, pieno altrove.
- **Validazione**: typecheck/lint puliti, 62 file / 562 test verdi.
- Dettaglio completo: `working/plans/piano-040-stato-bio-percettivo-prova-dream-segmentation.md`,
  Task 4.4j.

## PIANO-040 — Registrazione sessione reale in corso — 2026-08-28

- Recuperato il log dello screenshot: `log/session-2026-08-28-00-13-06.txt`.
- Evidenza: cinque transizioni `decompression/pressurized` in meno di un secondo
  (pressione 0,48→0,55→0,49→0,55→0,46), prima dei tre secondi che portano al respiro.
- Il logger attuale conserva cambi di regime e renderer ma non mediana/distanza fra
  gli eventi. In corso campionamento completo a 1 Hz mentre Maiusc+B è attivo.

## PIANO-040 — Terzo collaudo negativo, correzione implementata — 2026-08-28

- Screenshot reale: `STABLE-BREATH`, pressione 0,34 / mediana 0,45, ma renderer
  attivo `Glitch Morph`; 80 cambi di regime registrati.
- Diagnosi: il pool basso era implementato come blacklist di tre renderer anziché
  whitelist normativa di cinque, quindi Glitch passava legalmente per errore.
- Il congelamento della mediana iniziava su qualunque differenza di segno, anche
  microscopica: questo amplificava il rumore numerico in candidature complete e
  spiega il regime nervoso attorno al centro.
- Correzione: whitelist esatta del pool basso e piccola zona neutra assoluta attorno
  alla mediana, non dipendente dalla dispersione e non equivalente alla firma ritirata.
- Regressione: 60 s a 0,495/0,505 attorno a mediana 0,5 producono zero cambi; lo
  scarto live −0,11 resta `falling`. Il ritorno dal silenzio può confermare l'uscita
  dalla zona centrale, senza uscita istantanea.
- Validazione: 62 file / 559 test, typecheck e lint puliti; build completa riuscita
  inclusi app, DMG, ZIP e blockmap. Resta il nuovo riscontro visivo dal vivo.

## PIANO-040 — Brief collettivo pragmatico implementato, attende collaudo — 2026-08-28

- **Firma organizzativa ritirata** dopo il collaudo: non autorizzerà più il regime.
- **Nuova regola**: silenzio 2 s prioritario; fuori dal silenzio 3 s sotto mediana
  per entrare nel respiro, 3 s sopra per uscire. Persistence/change/residual e
  dispersione restano descrittivi.
- **Dream-Segmentation**: tempi 1,10/1,25, densità 0,90/0,78, materia più scura,
  colore audio-driven e moto locale ancora positivo; nessun congelamento intenzionale.
- **Vincoli**: reazione end-to-end ≤5 s; pool basso invalicabile; nessun nuovo moto
  di camera o quadro. Dettaglio nel Task 4.4g del piano.
- **Misure**: discesa 3,2 s totali (3,0 s sotto mediana); rientro dal silenzio 5,0 s.
  La mediana resta ferma solo durante una candidatura, così non insegue e annulla il
  criterio che sta verificando.
- **Psycho2D**: via accertata = mazzo obsoleto non rifiltrato al punto d'uso; safety
  già corretta, boost solo acceleratore. Chiuso anche il passthrough tecnico.
- **Validazione**: typecheck e lint puliti; suite completa 62 file / 557 test verdi;
  build completa riuscita, inclusi app, DMG, ZIP e blockmap. Resta esclusivamente il
  collaudo dal vivo con overlay Maiusc+B.

## PIANO-040 — Secondo collaudo negativo, correzione implementata — 2026-08-27

- **Psycho2D nel respiro: causa corretta** — il filtro era applicato alla costruzione
  del mazzo, non alla consegna di un ID già accodato; il boost accelerava il consumo
  del mazzo obsoleto, la rete di sicurezza era già corretta.
- **Silenzio/latency: causa corretta** — i campioni sotto 0.02 congelavano per scelta
  l'ultima posizione relativa; non era la vecchia finestra `mid`. Via diretta a 2 s,
  uscita protetta a 6 s; mediana e dispersione non ricevono il rilascio filtrato del
  fader a zero.
- **Overlay completo**: pressione/mediana, distanza firmata, dispersione,
  significatività normalizzata, posizione, progressi firma e blocco nominato.
- **Validazione**: 62 file / 564 test, typecheck e lint puliti, build Vite/main/preload
  pulita. Il solo DMG fallisce in `hdiutil create`; app/ZIP e blockmap prodotti.
  **Resta il nuovo collaudo live del Task 4.4**; l'estensione ad altri consumer resta
  rinviata come richiesto.

## PIANO-040 — Stato bio-percettivo, conferma del respiro riscritta come firma organizzativa (non timer) — 2026-08-27

- **Secondo addendum filosofico dell'Audio** (Task 4.4e): la conferma del respiro non
  è più una durata fissa — diventa eleggibile quando la permanenza sotto la mediana
  **si organizza percettivamente** (`persistence` in salita, `change` in discesa,
  misurati come movimento rispetto a com'era la configurazione **all'ingresso** in
  `pressureTrend === 'falling'`, non come livelli assoluti — correzione decisiva del
  braccio destro contro il caso del drone ambient permanentemente "già organizzato").
  Isteresi ON/OFF (0.08/0.04) al posto del timer di conferma; nessuna regola di uscita
  separata (la stessa firma, ricalcolata di continuo, si "disorganizza" da sola).
  `pressureTrend === 'falling'` senza organizzazione produce sempre `decompression`
  — mai un blocco nel regime precedente (deciso esplicitamente, non per effetto
  collaterale). Testo integrale:
  [`team/briefs/brief-relativita-percettiva-mediana-set.md` §13`](../team/briefs/brief-relativita-percettiva-mediana-set.md).
- **Overlay**: ora mostra mediana e dispersione (richiesta esplicita dell'utente), più
  — quando non ancora organizzato — il progresso percentuale verso la firma su
  persistence e change separatamente.
- **Test end-to-end corretto**: il vecchio scenario "mondo rarefatto costante dal
  silenzio" non può mai produrre la firma organizzativa per costruzione (`change`
  cresce solo in modo asintotico, mai in discesa) — sostituito con una vera
  transizione denso→rarefatto.
- **Segnalato, non risolto apposta**: anche la dispersione insegue come la mediana —
  da misurare al prossimo collaudo.
- **Validazione**: `pnpm typecheck`/`pnpm lint` puliti, suite completa **62 file / 559
  test verdi**. Dettaglio completo in PIANO-040, Task 4.4e.

- **Revisione filosofica dell'Analisi Audio, non una taratura** (PIANO-040 Task 4.4d):
  `pressureTrend` non è più una derivata temporale — è la posizione di
  `perceptualPressure` rispetto a `setPressureMedian`, la mediana dinamica dell'intero
  set, mai congelata, aggiornata a passo costante (non EMA: resiste agli outlier per
  costruzione, non proporzionalmente alla loro ampiezza). Banda adattiva derivata dalla
  variabilità osservata (non soglie assolute). Bootstrap progressivo (rampa continua
  0→1 su 180s, non tre interruttori). Documento integrale:
  [`filosofia.md` §3`](../filosofia.md) →
  [`team/briefs/brief-relativita-percettiva-mediana-set.md`](../team/briefs/brief-relativita-percettiva-mediana-set.md).
- **Regime**: `classifyRawBioRegime` riscritta, legge solo `pressureTrend`
  (rising→pressurized, falling→respiro qualificato da persistence/change come
  stable-breath o decompression). Vecchie soglie assolute di pressione **rimosse**
  dalla classificazione. `stable` (regione centrale) non produce più `UNRESOLVED`
  come esito normale.
- **Bug d'interazione trovato e corretto**: `residual` si scaricava anche su
  `pressureTrend='falling'`, ma sotto il nuovo modello questa è una posizione che può
  restare vera per l'intero set — avrebbe impedito per sempre la carica durante un
  lungo passaggio sotto la mediana. Rimosso dal trigger; resta solo il calo dal
  plateau locale.
- **Validità del campione** (decisione esplicita, richiesta scritta nel piano):
  `perceptualPressure < 0.02` (silenzio/pausa) non entra nella storia della mediana; il
  tempo del set continua comunque a scorrere per il bootstrap.
- **Segnalato, non risolto apposta**: la mediana insegue (~4min per attraversare la
  scala 0-1 con bias sostenuto) — un respiro molto lungo potrebbe finire per
  autoannullarsi. Da misurare al prossimo collaudo, non da correggere in silenzio.
- **Validazione**: `pnpm typecheck`/`pnpm lint` puliti, suite completa **62 file / 562
  test verdi**. Dettaglio completo in PIANO-040, Task 4.4d.

- **Ritaratura richiesta dall'Analisi Audio dopo il primo collaudo dal vivo** (PIANO-040
  Task 4.4c): le due velocità (regime lento, segnali continui rapidi) erano troppo
  distanti — `pressureTrend` leggibile solo dopo ~10s, cambio regime a ~20s totali.
  **Bug di modello trovato in `pressureTrend`, non solo taratura**: le due EMA
  attenuavano strutturalmente il confronto "adesso vs 3-4s fa" (uno scalino di 0.07
  produceva al massimo 0.031 di scarto, mai abbastanza per superare qualunque zona
  morta sensata) — sostituite con una vera linea di ritardo (confronto raw). Zona
  morta ±0.06→±0.035, filtro anti-transient spostato dal tau al tempo di conferma
  (3s). Isteresi del regime scorporata da `mid` (10s) a costante propria (4s): cambio
  regime ora ~10-11s totali, verificato che una decompressione di 5.2s non lo cambi
  mai. `REGIME_PRESSURE_HIGH` 0.65→0.60 (0.64 ora classifica correttamente come area
  alta). **`residual` corretto semanticamente**, non solo tarato: prima restava
  fisso a 1.00 con persistence alta anche a musica in apertura — ora decade anche con
  persistence alta se `pressureTrend=falling` o la pressione crolla ≥0.10 da un
  plateau recente; carica esponenziale molto più lenta (tau 150s, prima lineare e
  saturava in pochi secondi). Overlay: aggiunta la riga "in attesa → regime (Xs/Ys)"
  richiesta dal braccio destro. **Segnalato ma non affrontato** (per indicazione
  esplicita, da valutare dopo il prossimo collaudo): nessun renderer consuma i
  segnali continui direttamente, solo il regime — una decompressione breve resta
  invisibile a schermo salvo l'overlay.
- **Validazione**: `pnpm typecheck`/`pnpm lint` puliti, suite completa **62 file / 559
  test verdi**, `vite build` pulito. Dettaglio completo in PIANO-040, Task 4.4c.

- **Overlay diagnostico aggiunto** (richiesta esplicita del Capo Supremo dopo la Fase
  3, "non soluzioni, etichette a schermo"): cartellino **in alto al centro** in
  `OutputApp.tsx` (riposizionato da "in alto a destra" dopo segnalazione — non deve
  sovrapporsi agli altri tre overlay esistenti: debug in alto a sinistra, renderer in
  basso a destra, QR sessione pubblica in basso a sinistra). **Maiusc+B** per
  accendere/spegnere — **registrato a livello OS** (`globalShortcut` in
  `src/main/windows.ts`), non un `keydown` sul solo renderer Output: nella
  configurazione reale a due finestre l'Output è fullscreen sul proiettore e quasi mai
  ha il fuoco della tastiera, un `keydown` locale non bastava (bug segnalato e
  corretto — "non vedo nulla a video"). Default spento — **verificare prima di ogni
  set live che sia spento**, è un toggle a runtime, non un flag di build. Mostra
  regime (grande), i 5 segnali con valore, `pressureTrend` con freccia, renderer
  attivo, moltiplicatore Dream-Segmentation applicato, istante dell'ultimo cambio
  regime e contatore dei cambi — se il contatore resta a 0 per tutto il set, è quello
  il dato richiesto. Nessuna modifica di comportamento del Brain: solo lettura di
  stato già esistente, più un attributo diagnostico (`outputCanvas.dataset.brainRegimeMultiplier`)
  e un canale IPC minimo dedicato al solo toggle (`fx:toggle-bio-overlay`, necessario
  per la correzione del bug — non evitabile restando nel solo renderer). **Ora tocca
  anche `main`/`preload`** (`src/main/windows.ts`, `src/preload/preload.ts`,
  `src/shared/types.ts`) — `vite build` verificato pulito. Dettaglio completo in
  PIANO-040, Task 4.4b.

- **Incidente e ripristino**: dopo il completamento della Fase 1, un reset esterno alla
  sessione di lavoro (non un comando lanciato dall'agente) ha riportato l'intero
  albero al commit pulito del branch, cancellando tutti i file non committati di
  questa Fase 1. Il Capo Supremo ha confermato che tutto è stato ripristinato e ha
  richiesto di procedere. Verificato dopo il ripristino: contenuto identico, più una
  correzione minore aggiuntiva (`movingAverages`, parametro morto in `ingestSample`,
  rimosso). Se stai leggendo questa nota e trovi lo stato del repo diverso da quanto
  descritto qui sotto, **verifica prima con `git status`/`git reflog` se è successo di
  nuovo**, non assumere che questo file sia aggiornato.
- **Dove riprendere**: [`working/plans/piano-040-stato-bio-percettivo-prova-dream-segmentation.md`](plans/piano-040-stato-bio-percettivo-prova-dream-segmentation.md)
  — **codice completo (Fasi 1, 2, 3), resta solo il Task 4.4: collaudo dal vivo**, non
  eseguibile da un agente. Suite completa del repo: **62 file / 551 test**,
  `pnpm typecheck` e `pnpm lint` puliti sui file toccati. Riferimento normativo:
  [`team/briefs/brief-stato-bio-percettivo-definitivo.md`](../team/briefs/brief-stato-bio-percettivo-definitivo.md)
  §1–§17.3 (non ridiscutere, solo tradurre in codice).
- **Correzione di architettura rispetto al piano originale, importante per chi
  riprende**: il clock ritmico (e ora anche quello bio-percettivo) **non vivono in
  `brainController.ts`** come il piano assumeva in fase di progettazione — vivono in
  `src/renderer/output/OutputApp.tsx`, istanziati e alimentati nel punto di ingest IPC
  (`api.onVisualState`). `brainController.ts` li riceve entrambi via callback
  (`rhythmSource`/`bioPerceptionSource` in `BrainControllerOptions`), filtrati fino a
  lì attraverso `createMorphingController`/`beginMorphingTransition` (funzioni a
  livello di modulo in `OutputApp.tsx`, non possono chiudere sullo stato del
  componente — da qui il threading esplicito).
- **File pronto**: `src/renderer/output/brain/brainBioPerception.ts` +
  `.test.ts` (32/32 test verdi). Espone tipi (`BrainBio*`), tutte le funzioni pure e
  **`BrainBioPerceptionClock`** (`ingestSample(bands, now, transients?)` →
  `BrainBioPerceptionState`, `getState()`). **Due bug reali trovati e corretti durante
  lo sviluppo** (dettagli nei commenti del file e nel registro di PIANO-040 §7):
  occupazione spettrale con pavimento sbagliato, e macchina di `reference` bloccata
  permanentemente per segnali poco energici.
- **Wiring completo (Fase 2)**: `OutputApp.tsx` alimenta il clock; `setPerception?`
  aggiunto a `BrainSceneRendererController` (`brainSvgScene.ts`, opzionale, nessun
  renderer esistente toccato); `getBioRegime` iniettato in `BrainRendererSelector`
  (6° param costruttore) e `createBrainRendererHost` (7° param) — esclusione per
  regime (`psycho2d`/`fractal-spiral-degeneration`/`print2d` fuori in
  decompression/stable-breath, **mai bypassata dal boost della Riattivazione**, brief
  §13/§14), hold regime-aware (tabella §17.1), rete di sicurezza regime-aware. Log su
  cambio regime via `brainLog('perception', ...)`. **8 nuovi test**, tutti verdi al
  primo tentativo (nessun bug trovato in questa fase, a differenza della Fase 1).
- **Fase 3 completa**: `brainDreamSegmentationCanvas.ts` implementa `setPerception()` e
  `calculateDreamRegimeMultiplier(regime)` applicato a `MINIMUM_DWELL_MS`/
  `MINIMUM_TRANSFORMATION_MS`/`GHOST_LIFESPAN_MS` (mai all'accumulatore di sorpresa).
  Valori di primo collaudo, dichiarati "da tarare all'ascolto": `pressurized`/
  `unresolved`/nessuno stato = 1.0 (invariante §6 — i 30 test esistenti del renderer
  restano verdi **senza alcuna modifica**), `decompression` = 1.4, `stable-breath` =
  2.0. 5 nuovi test dedicati, tutti verdi al primo tentativo.
- **Cosa manca prima di poter dire che il piano ha avuto successo**: **solo l'ascolto
  dal vivo** (Task 4.4). Nessun test verde chiude PIANO-040 — il criterio è quello del
  brief §19: distinguere **senza overlay diagnostico** "sta entrando nel respiro" da
  "sta respirando" da "è rimasta una memoria sospesa", con Dream-Segmentation che
  cambia percepibilmente metabolismo senza perdere identità. Se il collaudo mostra solo
  "modalità lenta" indistinta, l'esito negativo è esplicitamente accettabile (§6/§9 del
  brief) — non forzare un'estensione, i moltiplicatori possono essere ritarati (sono
  dichiarati provvisori) prima di dichiarare fallito il meccanismo intero.
- **Incidente evitato, non ripetere**: il piano indicava `brainPerception.ts` come nome
  del nuovo modulo. Quel nome **esiste già** — `BrainPerceptionEngine`, analisi
  materica frame-a-frame esistente, wired in `brainSvgScene.ts:446`, nessuna relazione
  con questo lavoro. È stato scritto sopra per omonimia e ripristinato via
  `git checkout` prima di qualunque commit (nessun danno). Il nuovo modulo è
  **`brainBioPerception.ts`**, simboli prefissati `BrainBio*`. Se stai riprendendo
  questo lavoro: **non toccare `brainPerception.ts`/`brainPerception.test.ts`**, non
  sono di questo piano.
- **Bug trovato e corretto durante l'implementazione (non a verifica finale)**:
  `calculateSpectralOccupancy` inizialmente usava come pavimento la media mobile di
  ciascuna banda presa singolarmente — passava un test ingenuo ma falliva sul
  controesempio esplicito dell'Audio (`.8/.1/.1/.1`, molta energia concentrata in una
  banda, risultava "occupato al 100%" perché ogni banda era stabile rispetto a sé
  stessa). Corretto usando un pavimento relativo all'energia sostenuta complessiva,
  stesso principio di `activeBands` nel modulo `BrainPerceptionEngine` esistente.
- **Decisioni non previste dal piano originale, registrate con motivazione nel
  codice** (commenti `// DECISIONE` in `brainBioPerception.ts`) **e nel registro del
  piano** (§7): distanza L1 pesata per banda (non coseno) per persistence/change;
  pavimento di occupazione spettrale relativo all'energia sostenuta (non alla storia
  della singola banda, dopo il bug sopra); occupazione temporale derivata dal gap fra
  transient (`bandTransients` già esistente, nessun dato nuovo); pesi 0.4/0.35/0.25 per
  `perceptualPressure` (energia/spettrale/temporale), dichiarati "da tarare
  all'ascolto"; zona morta ±0.06 e conferma 1.5s per `pressureTrend`.
- **Validazione di questa porzione**: `pnpm typecheck` pulito su `brainBioPerception.ts`
  e i file esistenti (`brainPerception.ts`/`brainSvgScene.ts` confermati intatti);
  `brainBioPerception.test.ts` 9/9 verdi. Suite completa non ancora rieseguita in
  questa sessione (previsto a fine Fase 1, Task 4.2 del piano).

## Campionamento delle frasi: finestra scorrevole + residuo online, v1.0.0-beta.3 — 2026-08-27

- **Brief filosofico del Capo Supremo**: le storie ordinarie non devono più
  nascere da un pool casuale — Brain applica la continuità onirica dentro
  la storia ma non fra una storia e l'altra. Sostituito `sampleBrainPhrases`
  (casuale, con esclusione di freschezza) con `sampleBrainPhraseWindow`
  (traversata sequenziale con sovrapposizione parziale, passo minore del
  conteggio).
- **Due correttivi del Capo Supremo dopo discussione**, prima ancora
  dell'ascolto: il residuo online non ha tetto in nessuna direzione (né
  minimo garantito alla base né massimo all'online — il sogno diventa
  collettivo quando il pubblico scrive), e l'unico presidio richiesto è la
  distribuzione temporale del campionamento del memo, non una quota.
- **Bug trovato al primo ascolto dal vivo (grave, precede la taratura)**:
  con un pool ridotto a due righe (sessione pubblica appena aperta) la
  finestra poteva coincidere con l'intero pool — qualunque cursore
  restituiva le stesse righe, solo riordinate. Fix strutturale (non un
  parametro): la finestra non chiede mai più di `length - 1` righe quando
  il pool ne ha più di una.
- **Osservabilità aggiunta**: log che dichiara, per ogni seme, se e perché
  il residuo online non è scattato in quel turno, e con quale criterio è
  stato scelto quando rientra.
- **Analisi consegnata, non ancora risolta**: sull'unica sessione osservata
  (contaminata dal bug sopra — stesso seme degenerato su tutte e tre le
  storie), il fallback locale ha sostituito Qwen nel 100% dei casi. Di due
  risposte apparentemente scartate "per formato", una era davvero
  recuperabile (cancelletti markdown `#`/`##`/`###` non gestiti dallo
  stripping esistente, che rimuove solo `*`/backtick), l'altra aveva
  formato corretto ma contenuto troppo corto (2 frasi contro le 4-6
  richieste) — non un problema di normalizzazione. Il log del catch più
  esterno ("generazione Qwen fallita") sovrascrive messaggi già corretti e
  più specifici, attribuendo sempre la causa a Qwen anche quando è stata la
  validazione a scartare. Nessun intervento di codice ancora fatto su
  questi tre punti — richiede un piano dedicato.
- Validazione del campionamento: 61 file / 506 test, typecheck e lint
  puliti sui file toccati. Criterio di chiusura del brief (ascolto di un
  giro completo di cursore) sospeso finché il fallback narrativo non è
  risolto.
- Brief in `team/briefs/brief-campionamento-frasi-filo-onirico.md` e
  `brief-campionamento-correttivo.md`; meccanismo in
  `docs/campionamento-brainphrases.md`; sottoversione in
  `working/release-notes/v1.0.0-beta.3-brief.md`.

## Hotfix: Fractal Spiral Degeneration, la fix del verso non bastava — 2026-08-25

- **Segnalato di nuovo dal Capo Supremo** (dopo il rilascio v1.0.0-beta.1):
  "girano tutte allo stesso verso" — la correzione precedente
  (`direction: 1 | -1` derivato da `hashUnit`) non risolveva il problema
  dal vivo.
- **Causa reale trovata numericamente**, non per ipotesi: `hashUnit(index,
  costante, costante)` non diffonde a sufficienza per indici piccoli e
  sequenziali. Verificato eseguendo la funzione per indice 0-11: gli
  indici 0-5 (il range più comune per numero di oggetti in scena e primi
  punti del campo di sfondo) restituivano TUTTI lo stesso segno — la
  varietà esisteva solo a partire dall'indice 6 in su, quasi mai
  raggiunto in pratica.
- **Fix**: nuova funzione `computeSpiralDirection(index)`, un hash a
  avalanche intero (variante Thomas Wang/splitmix, pensato apposta per
  input piccoli e sequenziali, non per valori sparsi) — verificato che
  gli indici 0-11 producano entrambi i segni e che non ci sia mai una
  sequenza di più di 4 indici consecutivi con lo stesso verso nei primi
  20. Sostituisce l'uso di `hashUnit` sia per il campo di sfondo sia per
  gli oggetti in primo piano.
- Nuovi test di regressione espliciti (verificano proprio il caso che
  aveva ingannato la fix precedente: pochi indici piccoli).
- Validazione: 58 file / 475 test, typecheck, lint e build Vite verdi.

## Fractal Spiral Degeneration: verso di avvolgimento variabile — 2026-08-25

- **Segnalato dal Capo Supremo**: "le spirali girano tutte dalla stessa
  parte". Causa reale: `computeSpiralArmPoints` calcolava sempre
  `angle = t * turns * TAU + angleOffset` con `turns` sempre positivo —
  ogni spirale, sia del campo di sfondo sia di ciascun oggetto in primo
  piano, avvolgeva nello stesso verso, ovunque nella scena.
- **Fix**: nuovo parametro `direction: 1 | -1` (default `1`, compatibile
  con le chiamate esistenti) che inverte il segno di `turns` nella
  formula dell'angolo. Il campo di sfondo (`BackgroundSpiralPoint`) ha
  ora un verso proprio per punto, derivato deterministicamente da
  `hashUnit` (stesso hash già usato per posizione/fase — stesso punto,
  stesso verso sempre, nessun tremolio). Ogni oggetto in primo piano ha
  analogamente un verso proprio derivato da `hashUnit(objectIndex, ...)`,
  condiviso da tutti i suoi bracci (un oggetto resta coerente al suo
  interno, la varietà è FRA oggetti diversi, non dentro lo stesso).
- Nuovi test: inversione geometrica verificata (`direction` inverte il
  segno della rotazione a parità di raggio), verso predefinito invariato
  per compatibilità, campo di sfondo con entrambi i versi rappresentati.
- Validazione: 58 file / 470 test, typecheck, lint e build Vite verdi.
  Verifica dal vivo ancora da fare.

## Nome condiviso "Varco Percettivo"; armato anche prima del moto di coscienza — 2026-08-25

- **Nome condiviso con la Direzione VJ** (Capo Supremo del Visual, su sua
  richiesta esplicita): la composizione flash + strisce glitch + mix
  passthrough FilterPsiche/Psycho2D (già in uso per il carico GPU da
  denoising, rinforzata in questa stessa sessione) si chiama ora
  **Varco Percettivo** — un unico linguaggio visivo riusato ovunque la
  continuità visiva stia per rompersi, non un effetto diverso per ogni
  occasione. Nome registrato nel commento di testa a
  `brainRendererHost.ts` (dove vive l'implementazione).
- **Armato anche prima del moto di coscienza**: la timeline della storia
  si congela all'inizio del moto di coscienza esattamente come durante
  uno stallo GPU — stesso trattamento. **Prima correzione insufficiente**
  (segnalato dal Capo Supremo dopo verifica dal vivo): armare il segnale
  solo al fronte di salita dell'attivazione (`consciousnessMotionPausedAt`)
  non lascia tempo al crossfade di entrare in scena — il blocco resta
  visibile perché parte troppo tardi. **Fix**: il Varco Percettivo si
  arma già quando il candidato viene messo "in coda"
  (`consciousnessMotionLayer.offer()` accettato, dentro
  `requestConsciousnessInfluence`), non quando diventa attivo — da lì
  all'attivazione vera passa fino a un'intera durata di beat (il layer
  aspetta `rhythm.beat`, non un timer fisso), un margine reale invece di
  zero. Nuova costante dedicata `CONSCIOUSNESS_MOTION_PULSE_LEAD_MS =
  4_000` (più generosa del breve impulso GPU, per sopravvivere a un beat
  irregolare); il fronte di salita dell'attivazione resta comunque armato
  come rete di sicurezza finale.
- Nessuna modifica a `brainConsciousnessMotion.ts`: il trigger vive
  interamente in `brainController.ts`, riusando `visualPressurePulseUntil`
  già esistente — nessun sistema nuovo.
- Validazione: 58 file / 467 test, typecheck, lint e build Vite verdi.
  Verifica dal vivo ancora da fare — non posso vedere lo schermo.

## Print2D: vita interna, contorno vivo + freeze/impulso (PIANO-039) — 2026-08-25

- Brief VJ del Capo Supremo indirizzato al "Capo degli Ingegneri di Brain":
  spostare l'identità di Print2D da "lastre che si muovono" a "stampa che
  prende vita internamente". Vedi
  `working/plans/piano-039-print2d-vita-interna.md` per la traduzione
  tecnica sezione-per-sezione del brief.
- **Contorno vivo/respirazione**: nuovo layer contorno (`contourCore`/
  `contourFaint`) baked a preparazione riusando lo STESSO gradiente Sobel
  già calcolato per i frammenti d'inchiostro (zero analisi aggiuntiva) —
  due soglie che a runtime si respirano (spessore/sdoppiamento) con un
  inviluppo lento silenzio-gated (`advanceContourBreathingPhase`, stesso
  pattern di `advanceBauhausAbstraction`).
- **Freeze + impulso**: nuova macchina a stati pura
  `vivo → freeze → impulso → decadimento → vivo`
  (`advancePrintLifeState`/`computePrintLifeEnvelope`), innescata dal
  fronte di salita del flash globale — l'evento significativo già
  previsto dall'architettura di Brain (motore flash Control,
  deliberatamente raro, non il beat), non una detection nuova. Durante il
  freeze il motion smoother non avanza affatto (le lastre si bloccano
  davvero, non solo visivamente); l'impulso spinge temporaneamente il
  registro oltre il tetto ordinario, il decadimento lo riporta a zero con
  smootherstep su ~620ms.
- **Movimento delle lastre ridimensionato** (§9 del brief): ampiezze di
  `depth/propagation/dislocation/chromaticPx` in
  `calculateBrainPrint2dMotion` dimezzate (`PLATE_MOTION_SCALE = 0.5`) —
  il disallineamento di registro resta (richiesto esplicitamente al §12)
  ma non domina più la lettura; durante l'impulso lo stesso
  disallineamento riceve uno scarto temporaneo marcato invece di una
  danza continua.
- **Moiré e frammenti d'inchiostro**: eco della lastra attiva a
  scala/rotazione lievemente diverse per un'interferenza moiré reale
  (§7); i frammenti d'inchiostro guadagnano una scia/sbavanza che cresce
  con l'attività e l'impulso (§8), invece di un disegno secco isolato.
- Passata condivisa applicata identicamente sopra a tutti e 7 i preset
  esistenti (`BRAIN_PRINT2D_MODES`) — non un ottavo renderer, le
  differenze estetiche fra i preset restano nella composizione di lastre
  sotto (§12 del brief).
- Nuovi test per la macchina a stati (`advancePrintLifeState`, incluso il
  riarmo durante il decadimento), gli inviluppi
  (`computePrintLifeEnvelope`), la respirazione silenzio-gated
  (`advanceContourBreathingPhase`) e spessore/sdoppiamento del contorno.
- Validazione: 58 file / 467 test, typecheck, lint e build Vite verdi.
  Verifica dal vivo ancora da fare — non posso vedere lo schermo.

## Riattivazione: Print2D/Fractal Spiral, semaforo GPU, raster Fractal Spiral — 2026-08-25

- **Diagnosi da log reali** (`session-2026-08-25-11-43-18.txt`, non ipotesi):
  segnalato dal Capo Supremo che durante la Riattivazione Print2D si
  vedeva troppo e Fractal Spiral Degeneration non compariva mai.
  - **Fractal Spiral assente**: è in `HEAVY_RENDERERS_UNDER_PRESSURE`; il
    filtro pressione di `storyCycleIds()` restava attivo anche durante la
    Riattivazione, e l'alternanza rapidissima della Riattivazione stessa
    (hold [1,2] fotogrammi) genera gap RAF che il thermalScheduler legge
    come pressione reale — un ciclo che si autoalimenta escludendo proprio
    i renderer pesanti nella fase che deve garantirne la copertura
    completa. **Fix**: quando boosted, `storyCycleIds()` salta del tutto il
    filtro pressione (la generazione è comunque sospesa durante la
    Riattivazione, PIANO-034 — non c'è vera contesa GPU da denoising da
    proteggere qui).
  - **Print2D troppo presente**: Vector Morph fallisce spesso il proprio
    controllo qualità ("meno di cinque forme riconoscibili" — 219 avvisi
    nello stesso ciclo nel log). Ogni fallimento attiva la rete di
    sicurezza (Print2D durante la Riattivazione, PIANO-034), ma il mazzo
    del selettore restava fermo sull'entrata fallita per l'intera durata
    residua del fotogramma (fino a ~20s) invece di avanzare. **Fix**:
    nuovo `BrainRendererSelector.reportRendererFailure()`, chiamato da
    `brainRendererHost.ts` (nuovo parametro `onRendererFailed`) nello
    stesso punto in cui scatta la rete di sicurezza — azzera l'hold
    residuo e fa avanzare subito il mazzo, così la rete di sicurezza
    resta in scena solo per il tempo di preparare il prossimo renderer
    reale, non per l'intero fotogramma.
- **Flash+glitch della rete di sicurezza rinforzati** (richiesta esplicita
  del Capo Supremo dopo verifica live del semaforo proattivo di ieri,
  260ms di anticipo non bastavano a renderlo convincente):
  `PRESSURE_FLASH_PEAK_OPACITY` 0.55→0.85, `PRESSURE_GLITCH_PEAK_OPACITY`
  0.4→0.7, strisce glitch 4→7, offset massimo 14→26px, terza tinta
  cromatica aggiunta (giallo) oltre a ciano/magenta.
- **Fractal Spiral Degeneration: raster ancora poco visibile** (seconda
  segnalazione sullo stesso punto, la prima alzata di `UNDERLAY_CEILING`
  non bastava): il riempimento interno degli oggetti (massa + bracci a
  spirale) sovrascriveva quasi del tutto il raster mascherato
  (`object.layer`) anche a bassa `degenerationProgress`. **Fix**: alzato
  ulteriormente `UNDERLAY_CEILING`/`UNDERLAY_FLOOR` (0.72/0.3→0.92/0.55) e
  abbassati in parallelo i tetti di opacità del riempimento interno
  (massa 0.55→0.32, bracci ~0.6-0.95→0.4-0.65) — la materia spiraliforme
  deve convivere con il raster dentro l'oggetto, non sostituirlo.
- Nuovi test: filtro pressione disattivato/attivo con e senza boost
  (`brainRendererSelector.test.ts`), `reportRendererFailure` (mazzo
  avanza solo se il fallito è ancora l'attivo, solo in story-cycle),
  notifica `onRendererFailed` dall'host (`brainRendererHost.test.ts`).
- Validazione: 58 file / 461 test, typecheck e lint (`src/`) verdi.
  **Verifica dal vivo ancora da fare** per tutti e tre i punti — non posso
  vedere lo schermo.

## Semaforo proattivo prima del carico GPU denoising — 2026-08-25

- Segnalato dal Capo Supremo: il passaggio al passthrough mix
  FilterPsiche+Psycho2D restava percettibilmente in ritardo durante il
  carico GPU. Causa: `visualPressurePulseUntil` veniva armato solo in
  modo reattivo, dopo che il thermalScheduler misurava un gap RAF già
  avvenuto — il passthrough scattava a stallo già in corso.
- **Fix**: `Psichedel.generate()` chiama `onImageGenerationState(true)`
  esattamente nel punto in cui sta per prendere la GPU per ogni
  fotogramma (`runInference`, prima di `imageGenerator.generate`) — un
  punto che controlliamo noi, non uno stallo da rilevare dopo. Quella
  callback ora può restituire una Promise che `generate()` attende prima
  di procedere: `brainController.ts` arma qui il passthrough
  (flash+glitch+mix) e, se non era già attivo, attende ~260ms perché il
  crossfade sia già in scena prima di dare il via libera all'inferenza.
- **Verificato dal vivo lo stesso giorno**: insufficiente da solo — vedi
  la voce sopra per il rinforzo di flash/glitch che ne è seguito.
- Validazione: 58 file / 455 test, typecheck e lint (`src/`) verdi.

## Fractal Spiral Degeneration: seconda correzione — il contenitore non ruota mai — 2026-08-24

- **Segnalato dalla direzione artistica** (seconda lettera): la
  correzione precedente faceva ancora ruotare l'oggetto (contro-rotato
  rispetto alla spirale interna) — respinto: "gli oggetti del raster
  devono restare fermi... la trasformazione avviene DENTRO l'oggetto."
  Anche la spirale doveva smettere di essere una linea sottile:
  "densa, corposa, cromatica, volumetrica... piena di colore."
- **Corretto**: rimossa ogni rotazione del contenitore
  (`computeObjectRotation` eliminata insieme a `computeSpiralNode`). Al
  suo posto, dentro la sagoma sempre ferma (via `source-atop`): un
  gradiente radiale colorato (massa che riempie il volume) più bracci
  di spirale spessi (`computeSpiralArmPoints`, `lineWidth` proporzionale
  al raggio dell'oggetto) in più colori della palette — è la materia
  interna ad animarsi (`computeSpiralFillPhase`), mai il contenitore.
  Anche il campo di sfondo è stato ispessito per "saturare
  percettivamente" lo spazio come richiesto.
- Validazione: 58 file / 454 test, typecheck, lint e build verdi.

## Fractal Spiral Degeneration: corretta la direzione artistica — 2026-08-24

- **Segnalato dalla direzione artistica** (lettera dettagliata): la
  prima versione ritagliava un rettangolo per regione e ne disponeva
  copie orbitanti attorno a un centro — leggibile come tasselli
  rettangolari rotanti (linguaggio da collage/Psycho2D), non come una
  spirale che vive dentro la materia dell'oggetto.
- **Corretto**: oggetti ora ricalcati per sagoma vera (layer mascherato
  pixel-per-pixel, stesso pattern di `regionLayers` in Bauhaus/Materia
  Morph, non più un ritaglio a bounding box). La spirale frattale è ora
  confinata DENTRO ciascun oggetto via `globalCompositeOperation =
  'source-atop'` su un buffer offscreen riusato — strutturalmente
  impossibile che esca dal contorno. Aggiunta la contro-rotazione
  (`computeObjectRotation`, il contenitore gira in un senso, la spirale
  interna nell'altro, `INNER_SPIRAL_DIRECTION = -1`) e un campo di
  sfondo spiraliforme sempre presente (`computeBackgroundSpiralPoints`).
- Il test di integrazione (canvas mockato, 600 fotogrammi) scritto
  prima di dichiarare fatto ha trovato un vero bug nella riscrittura:
  un deadlock fra `update()` e `prepare()` sul buffer di masking creato
  troppo tardi (`update()` usciva subito su `!maskBuffer`, ma solo
  `prepare()` lo creava, e `update()` non arrivava mai a chiamarlo).
- Validazione: 58 file / 454 test, typecheck, lint e build verdi.

## Nuovo renderer: Fractal Spiral Degeneration (PIANO-038) — 2026-08-21

- Nono renderer Brain: il raster degenera progressivamente in una
  struttura auto-simile, con copie ritagliate dalle regioni più salienti
  del raster stesso che si ripetono a scale decrescenti lungo una
  spirale discreta (raggio/scala che calano geometricamente per
  livello, angolo guidato da `beatPhase`). Rotazione sempre locale al
  singolo nodo (`save/translate/rotate/restore`, stesso schema di
  `planePath()` in Bauhaus Morph) — mai il quadro (Check Camera).
  Degenerazione e offset angolare entrambi silenzio-gated come
  `advanceBauhausAbstraction`.
- Nato da un brief di direzione artistica del "Capo Supremo dei DJ"
  (regia visiva di Brain), deliberatamente privo di prescrizioni
  tecniche — pianificato in Plan Mode con un agente Explore per
  verificare i precedenti riusabili prima di scrivere codice.
- Test di integrazione con Canvas2D mockato (600 fotogrammi simulati)
  aggiunto PRIMA della build, non dopo un bug in produzione — lezione
  diretta dalla sessione precedente (figure Bauhaus: test unitari verdi
  ma la feature non compariva mai in pratica per soglie mal calibrate,
  scoperto solo con un test di integrazione vero).
- Vedi `working/plans/piano-038-fractal-spiral-degeneration.md` per la
  traduzione tecnica sezione-per-sezione del brief.
- Validazione: 58 file / 448 test, typecheck, lint e build verdi. Non
  ancora verificato dal vivo con audio reale.

## Nuovo: figure Bauhaus indipendenti dal raster (PIANO-037) — 2026-08-21

- Bauhaus Morph disegna ora, di tanto in tanto, una forma geometrica pura
  (rettangolo/ellisse/triangolo) non derivata dall'analisi del raster —
  un comportamento raro guadagnato da un accumulatore alimentato da
  `motion.activity`/`beat` (stesso principio dell'accumulatore di
  sorpresa in Dream Segmentation, riadattato senza costruire un secondo
  sistema di profilo di banda), mai un timer fisso (Check Silenzio).
- **Comportamento richiesto in un secondo momento dal Capo Supremo**:
  se la figura resta vicina a un piano raster-derivato già presente per
  1-2s, prova a "diventare" una sagoma riconoscibile — scelta da una
  libreria curata a mano (`brainBauhausSilhouettes.ts`, 6 sagome in
  stile Bauhaus/Schlemmer: luna, foglia, bottiglia, uccello, stella,
  freccia), selezionata in base alle proporzioni del piano vicino, MAI
  via ML (scelta esplicita del Capo Supremo dopo averla proposta come
  alternativa in fase di piano). Il morph verso la sagoma riusa
  `interpolatedPlane` — già esistente, invariato — rappresentando sia la
  forma astratta di partenza sia le sagome curate come contorni a 8
  punti, così l'interpolazione punto-per-punto scatta automaticamente.
- Vedi `working/plans/piano-037-bauhaus-figure-indipendenti.md` per il
  piano completo (agente Explore + agente Plan, poi due giri di
  AskUserQuestion per chiarire "comportamento non un momento fisso" e
  "niente ML, libreria curata").
- Validazione: 57 file / 429 test, typecheck, lint e build verdi.

## Trovato e corretto: rallentamento generale da filtro CSS blur ricalcolato ogni frame — 2026-08-21

- **Segnalato dal Capo Supremo**: dopo il round precedente (morphing
  additivo durante la Riattivazione) l'app "lagga da morire", tutto
  fuori tempo. **Causa trovata rileggendo le modifiche appena fatte**: il
  morphing aggiunto per la Riattivazione applicava, oltre al blend mode
  additivo (`mixBlendMode: 'lighter'`, quasi gratuito per la GPU), anche
  un `filter: blur()` con raggio ricalcolato ad OGNI frame su due strati
  a piena risoluzione (`brainRendererHost.ts` per il cambio renderer,
  `brainController.ts` per il cambio fotogramma) — un filtro CSS
  ricalcolato ogni frame è un'operazione pesante, non paragonabile a un
  cambio di blend mode.
- **Fix**: rimosso interamente il `blur()`. Resta solo il blend mode
  additivo per l'effetto di fusione — stesso principio ("più morphing di
  un fadein/fadeout"), costo quasi nullo. Il blend mode ora viene scritto
  solo quando lo stato boosted cambia effettivamente (non ad ogni frame),
  ulteriore riduzione di lavoro superfluo.
- Validazione: 57 file / 409 test, typecheck, lint e build verdi.

## Regressione Print2D fuori Riattivazione, rete di sicurezza Vector Morph, Glitch Morph beat-sync — 2026-08-21

- **Regressione corretta**: la rete di sicurezza aggiunta in sessione
  precedente per il fallimento del renderer attivo (`brainRendererHost.ts`)
  passava sempre a Print2D, violando la regola "Print2D gira solo durante
  la Riattivazione" (PIANO-034) già richiesta esplicitamente in
  precedenza — segnalato dal Capo Supremo come regressione. Fix: la
  rete di sicurezza ora usa `getBoostHint` per scegliere Print2D solo
  durante la Riattivazione, FilterPsiche (già affidabile e usato altrove
  nello stesso file) in ogni altro momento.
- **Vector Morph**: scarta la scena vettoriale con meno di
  `MIN_VECTOR_SHAPES = 5` forme rilevate (`hasFailed()` → true),
  riusando lo stesso meccanismo di fallback appena corretto — prima una
  vettorializzazione con 3/4 forme restava comunque a schermo come se
  fosse valida.
- **Glitch Morph**: rilievo ricalibrato — ampiezza base moderata (`0.09`
  dell'altezza) che sale marcatamente ad ogni battito (`+0.16 × beat`),
  raster più visibile (opacità 64%), rimossa la frequenza indipendente
  per riga (frammentava la superficie in rumore scollegato dal raster,
  segnalato dal Capo Supremo) sostituita da una velocità di
  increspatura condivisa fra tutte le righe, aggiunto un indizio di
  profondità economico (righe in basso più spesse/opache) per la
  sensazione di rilievo 3D — nessuna libreria esterna, Canvas2D puro.
- Riattivazione: sidebar laterali (testo/storia e galleria raster)
  nascoste per tutta la durata del ciclo e ripristinate alla fine;
  cambio renderer/fotogramma durante la Riattivazione ora fonde i due
  strati in additivo con una sfocatura a metà transizione invece del
  semplice dissolvenza lineare.
- Validazione: 57 file / 409 test, typecheck, lint e build verdi.

## Nuovo renderer: Glitch Morph — contorno di luminanza — 2026-08-20

- Ottavo renderer Brain (`glitch-morph`, PIANO-035): il raster resta il
  livello di base (attenuato al 40%, mai sostituito), sopra vengono
  ridisegnate linee di contorno seguendo il profilo di luminanza
  dell'immagine, con frangia cromatica iridescente e ondulazione
  audio-gated per riga.
- Nato da un'analisi solo-design su 3 giri di iterazione tramite
  Artifact interattivi: variante scelta ("pura scanline") sostituita a
  metà discussione da un riferimento più specifico (glitch art
  olografica), poi corretta due volte su feedback diretto — sfondo nero
  del riferimento rifiutato (il raster deve restare visibile fra le
  linee), poi anche il raster a piena opacità rifiutato (deve restare
  attenuato, non protagonista) — infine tinte primarie additive che
  convergevano al bianco e movimento sincronizzato fra le righe corretti
  con tonalità per-riga derivata dalla luminanza e semi hash per-riga
  (fase/frequenza proprie, niente onda unica).
- Vedi `working/plans/piano-035-glitch-morph-renderer.md` per la
  tecnica completa e i Check di filosofia visiva applicati.
- Validazione: 57 file / 406 test, typecheck, lint e build (incluso
  electron-builder) verdi. Non ancora verificato dal vivo con musica
  reale.

## Dream Segmentation: respiro più marcato, connessioni davvero neurali — 2026-08-20

- **Respiro poco visibile** (segnalato dopo il giro precedente):
  ampiezza di `computeRegionBreathing` più che raddoppiata
  (`activity*0.14→0.34`, `beat*(0.06+sal*0.09)→beat*(0.16+sal*0.22)`).
  Legata anche l'opacità della membrana alla stessa espansione (non solo
  il raggio): il respiro ora si vede in dimensione E luminosità insieme,
  altrimenti su regioni piccole la sola scala restava impercettibile.
- **Filamenti non assomigliavano a connessioni neurali**: aggiunte
  piccole diramazioni dendritiche ai due estremi di ogni filamento
  (`computeDendriteBranchPoint`, `drawDendrites`) — geometria
  deterministica (hash stabile sulla posizione del nodo, non casuale a
  ogni frame: una connessione nervosa non trema), costo trascurabile (due
  tratti corti per nodo).
- Nuovi test per `computeDendriteBranchPoint` (direzione, determinismo,
  varietà fra seed diversi).
- Validazione: 56 file / 393 test, typecheck, lint e build verdi.

## Trovato e corretto: congelamento fino a 2m14s (non un bug di Dream Segmentation) — 2026-08-19

- **Segnalato dal Capo Supremo**: Dream Segmentation "resta fissa per
  minuti". **Verificato dai log** (`session-2026-08-19-23-08-00.txt`) che
  NON è un bug specifico del renderer: alle 21:10:36 è partito un "moto
  di coscienza" (`brainConsciousnessMotion.ts`, il pannello che richiama
  un ricordo passato) — per design congela l'intera timeline della
  storia (nessun avanzamento fotogramma/renderer) finché il pannello non
  si conclude. L'unica condizione di uscita richiedeva 16 beat
  consecutivi rilevati dopo un minimo di 12s; con rilevamento del beat
  irregolare quella condizione non si è mai verificata, e la timeline è
  rimasta bloccata dalle 21:10:36 alle 21:12:50 — **2 minuti e 14
  secondi**. Qualunque renderer fosse attivo in quel momento (stavolta
  Dream Segmentation, selezionato pochi secondi prima) sarebbe apparso
  "fisso" allo stesso modo.
- **Fix**: aggiunto un tetto massimo di sicurezza
  (`MOTION_MAX_READ_MS = 45_000`) — l'uscita forzata scatta comunque
  dopo 45s anche se il conteggio beat non si completa mai, indipendente
  dalla condizione normale di uscita (che resta invariata per il caso
  normale).
- Nuovo test: uscita forzata con `beatIndex` che non avanza mai di 16.
- Validazione: 56 file / 390 test, typecheck, lint e build verdi.

## Dream Segmentation: contrasto più forte, scariche elettriche lungo la rete — 2026-08-19

- **Contrasto rafforzato ulteriormente** (richiesta esplicita del
  Capo Supremo, "fai quello che vuoi ma rendilo più visibile"): aggiunto
  un livello di scurimento uniforme (`multiply`, ~0.32-0.44 di opacità
  legata alla tensione) su tutto il raster prima delle primitive, oltre
  al velo scuro già esistente per singola membrana — il raster resta
  sempre riconoscibile sotto (Check Materia), solo con meno contrasto
  locale, non sostituito.
- **Scariche elettriche lungo i filamenti**: nuovo livello ispirato
  direttamente alla morfologia già prevista dal design brief
  (`piano-032-dream-segmentation-renderer.md`: "la struttura neuronale
  può essere un riferimento morfologico... senza diventare anatomia
  letterale") — un piccolo bagliore viaggia lungo un budget ridotto
  (`ELECTRIC_PULSE_BUDGET = 5`) di connessioni, sfumando dentro/fuori ai
  due estremi (`computeElectricPulsePoint`, curva quadratica identica a
  quella già disegnata). La fase avanza solo con musica realmente attiva
  (`advanceElectricPulsePhase`, stesso pattern di
  `advanceBauhausAbstraction`: zero in silenzio, mai un orologio libero
  — Check Silenzio) e a costo quasi nullo (nessuna nuova analisi, solo
  qualche gradiente radiale in più, disattivato del tutto in silenzio).
- Nuovi test per le funzioni pure aggiunte
  (`advanceElectricPulsePhase`/`quadraticPointAt`/`computeElectricPulsePoint`).
- Validazione: 56 file / 389 test, typecheck, lint e build verdi.

## Regressione trovata e corretta: mobilità/sensibilità musicale ridotta da resourcePressure troppo esteso — 2026-08-19

- **Segnalato dal Capo Supremo** ("ridotto mobilità e sensibilità
  musicale") dopo il lavoro di questa sessione sul passthrough
  FilterPsiche+Psycho2D/flash. **Causa reale trovata nei log**
  (`resourcePressureRatio` a 1.0 in più finestre consecutive,
  `session-2026-08-19-18-45-14.txt`/`18-16-01.txt`): il render loop
  collegava `currentSvg?.setResourcePressure()` (che spegne la ricchezza
  visiva/morph di QUALUNQUE renderer attivo e attiva il passthrough) alla
  stessa finestra `longFrameBlockedUntil` usata per il **pacing della
  prossima generazione** (9-20s di backoff per gap RAF). Con gap RAF
  frequenti (ogni 10-90s, a volte a raffica), quelle finestre si
  incatenavano tenendo la pressione "attiva" per tratti lunghi — i
  renderer restavano degradati per gran parte del tempo, non solo nei
  rari stalli reali.
- **Fix**: introdotto un impulso breve e dedicato
  (`visualPressurePulseUntil`, 2.5s), impostato solo quando
  `thermalScheduler` segnala davvero un evento `'long-frame'`
  (`reportThermalEvent`), usato ORA per `setResourcePressure`/passthrough/
  flash — abbastanza per coprire il momento dello stallo, non per
  degradare tutto per 9-20s. Le altre due chiamate legittime a
  `longFrameBlockedUntil` (evitare Bauhaus/Materia/Dream Segmentation
  nella selezione renderer, ridurre gli step di denoising) restano
  invariate — non avevano questo effetto collaterale.
- Validazione: 56 file / 384 test, typecheck, lint e build verdi.

## Riattivazione: giri multipli, copertura renderer completa; Bauhaus cerchi; Dream Segmentation velo scuro — 2026-08-19

- **Riattivazione — immagini 5-9, giri multipli decrescenti**: sostituito
  il numero fisso (10) con `pickRevisionImageCount()` (casuale 5-9). Le
  immagini scelte non passano più una volta sola: girano per
  `REVISION_CYCLE_LAPS = 3` giri, ciascuno rimescolato per varietà, con
  durata per fotogramma decrescente (`computeRevisionLapDurationMs`):
  primo giro -30%, dal secondo in poi -50% — un ricordo richiamato
  ripetutamente si consuma più in fretta, non si dilata. `buildRevisionProduction`
  ora costruisce i fotogrammi ripetendo il set scelto invece di usarlo una
  sola volta; `revisionCycleActiveUntil` somma le durate reali (non più
  frameCount × durata fissa).
- **Copertura completa dei renderer + Print2D esclusivo**: durante la
  Riattivazione (`getBoostHint` sul selettore) `storyCycleIds()` include
  ora anche Print2D, bypassando `STORY_CYCLE_EXCLUDED_RENDERERS` — Print2D
  compare *soltanto* durante la Riattivazione, mai nella rotazione
  normale. Il mazzo di storia (`advanceStoryRenderer`) si rifornisce da
  solo con una nuova mescolata quando si esaurisce, invece di fermarsi
  sull'ultimo renderer per il resto della storia sintetica (molto più
  lunga di una storia normale, fino a 27 fotogrammi) — garantisce per
  costruzione che tutti i renderer disponibili vengano visti almeno una
  volta.
- **Dream Segmentation ancora debole**: aggiunto un velo scuro
  (`drawDarkeningVeil`, `multiply`) sotto ogni membrana, prima del blend
  `lighter` — senza, il colore additivo si perdeva contro le zone chiare
  del raster. Il raster resta sempre visibile sotto (Check Materia), solo
  scurito localmente per dare contrasto alla membrana sopra.
- **Bauhaus Morph esteso**: nuovo motivo a cerchi concentrici attorno al
  piano focale, riferimento diretto a Kandinsky ("Several Circles") e
  alle forme annidate di Albers — locale (non tocca la camera, Check
  Camera), rivelato con l'astrazione, reattivo al beat non a un orologio
  autonomo (Check Silenzio/Beatmatch).
- Nuovi test: `pickRevisionImageCount`/`computeRevisionLapDurationMs`
  (`dreamRevisionCycle.test.ts`), copertura completa/rifornimento mazzo/
  esclusività Print2D (`brainRendererSelector.test.ts`).
- Validazione: 56 file / 384 test, typecheck, lint e build verdi.

## Riattivazione visibile, Bauhaus/Dream Segmentation più presenti — 2026-08-19

- **Verificato dai log** (`session-2026-08-19-17-50-43.txt`) che il fix del
  doppio innesco ha funzionato: un solo "riattivazione iniziata" (allora
  ancora chiamata "riconsolidamento"), 10 immagini, nessun doppione. La
  sessione è stata chiusa ~113s dopo (durata prevista 140s) prima della
  conclusione naturale — non un bug, solo l'app chiusa a metà ciclo.
  Spiega perché il Capo Supremo non l'aveva mai notato: gira correttamente
  ma non c'era alcun segnale visibile.
- **Rinominato "Ciclo di Revisione"/"Riconsolidamento" → "Riattivazione"**
  (titolo storia sintetica, log `pipeline`): "riconsolidamento" in
  italiano è un termine di uso corrente in ambito aziendale/finanziario
  (consolidamento debiti), fuorviante. "Riattivazione" è comunque preciso
  a livello neuroscientifico (riattivazione di un ricordo durante una
  fase offline) senza l'ambiguità lessicale.
- **Etichetta visibile implementata** (era rimasta solo pianificata nel
  turno precedente): `brainController.ts` imposta
  `root.dataset.revisionCycleActive` nei due punti dove il ciclo
  inizia/finisce; `OutputApp.tsx` lo legge nello stesso polling già
  usato per il nome del renderer e mostra una seconda riga arancione
  "Riattivazione attiva" nell'etichetta di debug in basso a destra,
  visibile solo quando il ciclo è davvero in corso.
- **Bauhaus Morph troppo debole** (segnalato dal Capo Supremo): la
  velocità di avanzamento dell'astrazione era troppo lenta rispetto alla
  durata tipica di visione — per la maggior parte del tempo lo sfondo
  restava al soffitto (0.35) e le forme non avevano ancora raggiunto la
  soglia di rivelazione. Aumentata la velocità di avanzamento (~2×),
  abbassato il soffitto dello sfondo (0.35→0.24) e anticipata la fase di
  dissolvenza (0.6→0.4 di progresso astrazione), alzata l'opacità di base
  delle forme (0.42→0.55).
- **Dream Segmentation troppo debole** (segnalato dal Capo Supremo):
  opacità di membrane/filamenti e ampiezza della respirazione erano
  tarate troppo basse fin dall'implementazione iniziale. Raddoppiata
  l'opacità delle membrane (~0.2→~0.42 base), aumentato il raggio
  (0.5→0.62), aumentata l'ampiezza di respirazione (fino a 3× sul termine
  di attività) e l'opacità dei filamenti.
- Validazione: 56 file / 378 test (2 test aggiornati per le nuove
  costanti Bauhaus), typecheck, lint e build verdi.

## Fix dal vivo: doppio innesco Riconsolidamento, Vector Morph bloccato, rinomina — 2026-08-19

- **Verificato dai log** (`log/session-2026-08-19-17-25-13.txt`) che
  `PIANO-034` entra davvero in azione: "ciclo di revisione iniziato" alle
  15:37:13 e "concluso; generazione ripresa" alle 15:38:23 (~70s, coerente
  con 5 immagini × 14s). Il meccanismo funziona.
- **Bug trovato**: il log mostrava l'innesco DUE VOLTE nello stesso
  istante (9ms di distanza). Causa: `beginRevisionCycle` è asincrona
  (attende `loadDreamImages` via IPC) e non chiude `nextProduction`/
  `recyclingStoryFrames` finché non risolve — `advanceTimeline` poteva
  rientrare nello stesso ramo su più fotogrammi RAF durante l'attesa e
  richiamare `beginRevisionCycle` una seconda volta in parallelo (doppio
  caricamento IPC, doppia `BrainProduction` sintetica, la seconda vince
  sostituendo la prima). **Fix**: guardia sincrona
  `revisionCycleStarting` in `advanceToNextProduction`, impostata prima
  dell'await e liberata in `finally`.
- **Bug separato trovato** (segnalato dal Capo Supremo, non legato al
  Riconsolidamento): Vector Morph "delle volte non parte, resta solo
  l'immagine di sfondo". Causa reale nei log: la vettorializzazione a
  volte viene respinta dal controllo qualità ("meno di cinque forme
  riconoscibili", `brainVectorSceneCache.ts`) — quando succede al
  renderer GIÀ ATTIVO (non a quello entrante), `hasFailed()` non veniva
  mai controllato in `brainRendererHost.ts`, quindi il fallimento restava
  a schermo (solo raster) per l'intera durata del fotogramma, anche
  30-40s. **Fix**: `update()` ora controlla anche
  `active.controller.hasFailed?.()` e passa immediatamente a Print2D come
  rete di sicurezza (crossfade normale, non un taglio secco), con lo
  stesso cooldown di retry già usato per i fallimenti del renderer
  entrante.
- **Rinomina**: "Ciclo di Revisione" → **"Riconsolidamento"** (titolo
  storia sintetica, log `pipeline`) — termine neuroscientifico preciso
  (Nader/Schafe/LeDoux 2000: un ricordo richiamato diventa labile e viene
  ri-registrato, spesso modificato) che corrisponde esattamente al
  meccanismo (le immagini ritornano deformate, non riprodotte identiche).
  Identificatori interni (`revisionCycle*`, `PIANO-034`,
  `dreamRevisionCycle.ts`) invariati — solo l'etichetta rivolta al
  Capo Supremo/ai log è cambiata.
- Nuovo test in `brainRendererHost.test.ts` per il fallback di sicurezza
  su fallimento del renderer attivo. Nessun test dedicato per la guardia
  anti-doppio-innesco (stessa convenzione già in uso: `brainController.ts`
  non ha file di test, troppo stateful/integrato per un mock leggero).
- Validazione: 56 file / 378 test, typecheck, lint e build verdi.

## Ciclo di Revisione: generazione sospesa ogni 2-4 storie, morphing intensificato — 2026-08-19

- Nuova funzionalità (`PIANO-034`,
  `working/plans/piano-034-ciclo-di-revisione.md`): ogni 2-4 storie
  (casuale, sempre a confine di storia) la generazione SD1.5 si sospende
  del tutto e fino a 10 immagini già generate ad alta qualità ritornano
  dall'archivio, con morphing e alternanza renderer intensificati — il
  budget GPU liberato dalla generazione va tutto al visivo. Fondato su
  `filosofia.md` §1 (Lowen: carica/scarica) e §2 (invarianti onirici, "un
  elemento ritorna deformato" applicato fra storie diverse).
- **Tag zero-costo**: fase onirica (`deriveOneiricPhase`, dalla posizione
  del fotogramma nella storia) + stato bioenergetico
  (`deriveBioenergeticState`, dalla direzione dell'energia rispetto al
  fotogramma precedente) — entrambi derivati da dati già esistenti su
  `DreamFrame`, nessun nuovo output richiesto a Qwen
  (`src/shared/brain/dreamRevisionCycle.ts`).
- **Archivio su disco** (`dream-images/`, gitignored, separato da
  `.coscienza/` — asset tecnico non memoria autobiografica): classe
  `DreamImageArchive` (`src/main/dreamImageArchive.ts`, testabile con
  directory iniettabile) + singleton `dreamImageArchiveStorage.ts`, 3
  nuovi canali IPC (`saveDreamImage`/`queryDreamImageEntries`/
  `loadDreamImages`) sullo stesso pattern già usato per
  `saveConsciousnessMemory`. Solo immagini a qualità piena
  (`mode !== 'interlude'`) vengono scritte — filtro alla sorgente, non
  solo al recupero. Cap 24 immagini per tag, eviction FIFO.
- **Nessuna nuova pipeline di rendering**: il ciclo costruisce una
  `BrainProduction` sintetica dalle immagini recuperate e la fa scorrere
  attraverso `startProduction`/`applyFrame` esistenti, esattamente come
  una storia vera — zero rischio di duplicare la macchina di
  rendering/transizione già collaudata.
- **Intensificazione** riusa leve già esistenti, non un sistema nuovo:
  `setBrainRevisionBoost()` amplifica temporaneamente (×1.35)
  `globalRhythmicMotion.intensity`/`transformation.intensity`
  (`brainRenderingConfig.ts`) con ripristino esatto; il 5° parametro
  `getBoostHint` di `BrainRendererSelector` (stesso pattern di
  `getPressureHint` della sessione precedente) restringe la permanenza
  renderer da [2,3] a [1,2] fotogrammi durante il ciclo.
- **Sospensione generazione**: `generateNext()` esce subito se
  `revisionCycleActive` — sospensione totale, non un allungamento del
  cooldown; riparte da sola alla fine del ciclo.
- Validazione: 56 file / 377 test (26 nuovi), typecheck, lint e build
  (output + main + preload) verdi. Verifica manuale dal vivo rimandata
  alla prossima sessione con audio.

## Nuovo renderer Brain: Dream Segmentation — 2026-08-19

- Aggiunto un settimo renderer Brain (`PIANO-032`,
  `working/plans/piano-032-dream-segmentation-renderer.md`), su
  specifica filosofica dettagliata del Capo Supremo: rende visibile la
  distinzione fra **reattività** (locale, beat/transiente) ed **evento**
  (scarto tonale sostenuto che aggiorna lo "stato immaginativo" interno),
  con segmentazione dell'immagine come configurazione temporaneamente
  stabile che si trasforma (persistenza → destabilizzazione →
  trasformazione → nuova stabilizzazione), mai un taglio secco.
- **Riuso**: segmentazione via `analyzeMaterialPixels`/
  `matchMaterialRegions` già esistenti (`brainMaterialAnalysis.ts`), non
  un nuovo algoritmo. `prepareDreamField()` più leggero di
  `prepareMaterialSource` (Materia Morph): niente canvas derivati
  per-pixel (pigment/edges/grain), solo segmentazione + raster di base —
  il linguaggio visivo qui è a primitive (membrane/filamenti), non
  ricolorazione raster.
- **Punto architetturale**: `transitionProgress`/`role` (pilotati
  dall'host in `brainController.ts`, cadenza legata a beat/storia)
  restano l'unica autorità su quali sorgenti sono disponibili per il
  blend; l'accumulatore di sorpresa audio-driven
  (`updateDreamSurpriseAccumulator`, distanza fra profilo di banda a
  breve termine e baseline EMA, non energia sommata — intercetta un
  cambio di *carattere* tonale, non un semplice swell di volume) decide
  solo *quando* iniziare a inseguirli, con una propria inerzia
  (`computeLocalMorphProgress`, durata minima ~3.2s, continua ad
  avanzare anche se l'host ha già raggiunto progress 1) — due orologi
  distinti, mai uno che sostituisce l'altro.
- **Condensazione** ("terza forma", non crossfade):
  `findCondensationPairs` individua regioni scomparse che confluiscono
  nella regione superstite più vicina; `computeCondensationBlend`
  combina i colori con blend non lineare (`screen`) e l'area in
  quadratura (`sqrt(a²+b²)`), verificato più grande di entrambe le
  regioni a metà trasformazione, non un punto medio.
- **Check Silenzio vs "corpo interno"**: la filosofia vuole che stato
  interno (pressione GPU, attività generativa) partecipi come "secondo
  corpo", ma `agents.md` Check Silenzio è una regola dura. Risolto
  rendendo la pressione un fattore **solo moltiplicativo** su un valore
  già derivato dall'audio (`computeRegionBreathing`): zero movimento
  autonomo in silenzio qualunque sia lo stato interno, testato
  esplicitamente.
- **Check Materia**: il raster sorgente resta sempre disegnato come
  livello di base; le primitive (membrane/filamenti/condensazioni) sono
  un livello secondario compositato sopra, mai l'unico contenuto.
- Registrato come 7° renderer (`brainRendererRegistry.ts`), incluso in
  `PERSISTENT_STORY_RENDERERS`; aggiunto **preventivamente** a
  `HEAVY_RENDERERS_UNDER_PRESSURE` (decisione esplicita del
  Capo Supremo) perché usa lo stesso pattern `createImageBitmap` +
  analisi pixel per sorgente che ha causato i freeze di cold-start di
  Bauhaus/Materia Morph risolti ieri — trattato allo stesso modo fin da
  subito, non dopo aver osservato un freeze in log.
- Nuovi test in `brainDreamSegmentationCanvas.test.ts` sulle funzioni
  pure (sorpresa/evento, avanzamento trasformazione, condensazione,
  respirazione) — nessun mock di canvas, stesso stile di
  `brainBauhausMorphCanvas.test.ts`.
- Validazione: 54 file / 348 test, typecheck, lint e build Vite verdi.
  Verifica manuale dal vivo rimandata alla prossima sessione con audio.

## Passthrough FilterPsiche+Psycho2D finalmente attivato con segnale reale — 2026-08-19

- **Analisi log** (`session-2026-08-19-00-25-08.txt`, sessione live subito dopo
  il fix precedente): individuato con precisione DOVE si concentra il freeze
  di Bauhaus/Materia Morph. Estraendo `rendered` (frame canvas disegnati) per
  ciascuna finestra `BrainMetrics` da 10s e incrociandolo con i log "X
  preparato", il pattern è chiaro: `rendered` resta a **0 per 2-3 finestre
  consecutive (~20-30s) esattamente a ridosso del cambio verso Bauhaus
  Morph** (es. 22:27:56→22:28:16, appena prima/durante l'ingresso di
  FilterPsiche dopo Bauhaus; 22:30:56→22:31:06, appena prima dell'ingresso
  di Bauhaus). Una volta che il renderer è stabilmente attivo, `rendered`
  torna a centinaia di frame/finestra (30-60fps) — nessun freeze in
  steady-state.
- **Conseguenza diagnostica**: il fallback a catena introdotto ieri
  (`artworkFor(currentSource) ?? artworkFor(previousSource) ?? ...`) non può
  aiutare in questo caso specifico, perché al **cold-start di un nuovo layer
  Bauhaus/Materia la cache è vuota** — non c'è ancora nessuna
  `previousSource` da cui recuperare. Il fallback protegge solo gli stalli
  a metà esecuzione, non l'avvio a freddo sotto contesa GPU. Questo conferma
  (non solo per ipotesi) che il fix giusto è a monte: evitare di *entrare*
  in Bauhaus/Materia mentre la pressione è reale — esattamente quello che
  il fix di ieri in `brainRendererSelector.ts` fa, ma che non era ancora
  live in quella sessione (processo Electron non riavviato dopo il commit).
- **Sulla domanda "la generazione si becca tutta la GPU?"**: confermato dai
  log — `generationActiveRatio` è 1 (generazione attiva compattamente,
  nessuna pausa) per 34 finestre su 45 dell'intera sessione di 7 minuti.
  Non c'è quasi mai un momento in cui la GPU sia "libera" per definizione,
  motivando ulteriormente la scelta di *rendering-first scheduling*
  (renderer come carico prioritario, generazione come opportunistico) invece
  di puntare a eliminare del tutto la contesa.
- **Fix**: attivato finalmente il segnale reale (`brainController.ts`, loop
  `render()`): `resourcePressureActive = now <
  thermalScheduler.getSnapshot().longFrameBlockedUntil`, propagato a
  `currentSvg`/`outgoingSvg` via `setResourcePressure()` — stesso segnale già
  validato per la riduzione step e per evitare Bauhaus/Materia nel
  selettore. Prima d'ora nessuno chiamava mai questo setter: il sistema di
  passthrough esisteva ma era completamente inerte.
- **Mix FilterPsiche+Psycho2D** (`brainRendererHost.ts`): il passthrough
  durante il denoising non mostra più solo FilterPsiche, ma aggiunge un
  secondo strato leggero Psycho2D sovrapposto in `mix-blend-mode: lighten`
  a opacità ridotta (`DENOISING_MIX_OPACITY_FACTOR = 0.6`, un accento, non
  una sostituzione) — richiesto esplicitamente per l'effetto di movimento
  che i due renderer danno insieme. Stesso costo quasi nullo del passthrough
  originale (320×180, fps ridotti); Psycho2D entra solo quando pronto
  (`isReady()`), senza bloccare FilterPsiche se il suo primo
  `createImageBitmap` è più lento.
- Nuovi/aggiornati test in `brainRendererHost.test.ts`: il test di pressione
  ora verifica anche la creazione del layer Psycho2D; nuovo test dedicato
  verifica `mixBlendMode: lighten` e opacità Psycho2D < opacità FilterPsiche.
- Validazione: 53 file / 326 test, typecheck, lint e build Vite verdi.

## Sotto pressione GPU reale, la storia evita Bauhaus/Materia Morph — 2026-08-19

- Il fallback a catena di ieri (Bauhaus/Materia Morph) non basta da solo: i
  log restano con freeze fino a 30s su questi due renderer durante il
  denoising attivo. Il Capo Supremo ha chiesto, non come mascheramento ma
  come scheduling, di far girare FilterPsiche/Psycho2D al posto loro quando
  il sistema è sotto carico reale.
- **Verifica preliminare**: Psycho2D ha `multipleImages: true` come
  Bauhaus/Materia (stessa dipendenza a 3 sorgenti in
  `brainRendererRegistry.ts`), ma non è mai stato segnalato come laggato nei
  log reali — l'ipotesi "multipleImages ⇒ fragile" da sola non basta a
  spiegare tutto; il costo reale sembra dominato dall'analisi pixel/maschera
  pesante che Bauhaus/Materia fanno in più (non dalla sola molteplicità delle
  sorgenti). Si è scelto di fidarsi dell'evidenza empirica (Psycho2D non
  laggato) più che dell'ipotesi strutturale.
- **Fix** (`brainRendererSelector.ts`): nuovo `HEAVY_RENDERERS_UNDER_PRESSURE
  = {bauhaus-morph, material-morph}` e parametro opzionale
  `getPressureHint?: () => boolean` nel costruttore. `storyCycleIds()` esclude
  questi due renderer dal mazzo quando il segnale di pressione è vero (con
  fallback al set completo se il filtro svuota il mazzo). Riusa lo stesso
  segnale reale già validato per la riduzione step (`thermalScheduler`,
  `longFrameBlockedUntil`), non un nuovo euristico — nessun sistema nuovo,
  solo un altro punto di lettura dello stesso segnale.
- **Nota sui limiti**: il filtro agisce solo quando il mazzo di storia viene
  costruito/ricostruito (inizio storia, mazzo d'attesa) — non rimappa un
  mazzo già in corso. Se la pressione inizia a metà storia con Bauhaus/Materia
  già nel mazzo attivo, restano fino alla storia successiva (max 3 fotogrammi
  di attesa, coerente con `filosofia.md` §2.1).
- Nuovi test in `brainRendererSelector.test.ts`: sotto pressione (`() =>
  true`) 50 storie simulate non selezionano mai Bauhaus/Materia; senza
  pressione (`() => false`) li includono ancora entrambi.
- Validazione: 53 file / 325 test, typecheck, lint e build Vite verdi.

## Trovato lo stallo di ~8s su Bauhaus/Materia Morph: bloccati in attesa dell'immagine — 2026-08-18

- Analizzati i log più recenti (`session-2026-08-18-23-26-28.txt`). Trovato
  un caso concreto: `canvasFrames.max: 7949.7ms` su Bauhaus Morph, subito
  dopo "Bauhaus Morph preparato" — un vero stallo di quasi 8 secondi
  nell'aggiornamento del renderer, non un draw lento (`renderMs` restava
  0.1-0.3ms).
- **Causa**: `update()` faceva `if (!current) return` quando
  `artworkFor(currentSource)` non era ancora pronto — nessun disegno, zero
  `recordCanvasFrame`, finché il `createImageBitmap` + analisi asincrona
  della nuova immagine non finiva. Bauhaus Morph e Materia Morph hanno
  `multipleImages: true` (gestiscono 3 sorgenti: previous/current/next) —
  più lavoro asincrono in coda rispetto a FilterPsiche/Print2D
  (`multipleImages: false`, una sola sorgente), quindi più esposti a uno
  stallo quando `createImageBitmap` rallenta per la GPU/decoder condivisi
  con l'inferenza UNet. Coerente con la segnalazione del Capo Supremo:
  proprio questi due renderer sono i più critici sotto carico.
- **Correzione** (`filosofia.md` §1 — "il sistema non cerca una
  rappresentazione definitiva... lascia emergere forme sufficientemente
  coerenti da esistere per un intervallo"): invece di bloccarsi in attesa
  dell'immagine corrente, ora si usa un fallback a catena
  (`artworkFor(currentSource) ?? artworkFor(previousSource) ?? artworkFor(nextSource)`)
  — quasi sempre `previousSource` è già in cache (era il `current` del
  fotogramma precedente), quindi il fallback è pressoché istantaneo: il
  renderer continua a disegnare l'ultima immagine buona invece di restare
  fermo, mentre la nuova finisce di decodere in background.
- **Sulla qualità persa in 1-2 immagini su 4**: verificato nei log che è
  comportamento intenzionale già esistente (non introdotto ora): 2 dei 4
  fotogrammi per storia usano un profilo più leggero (`standard`/`interlude`),
  ora sempre includendo l'eco (fix di ieri). Non è un effetto collaterale
  del lag. Segnalato al Capo Supremo per decidere se questo compromesso
  va rivisto, dato che ora lo percepisce come una perdita, non solo come
  un risparmio accettabile.
- Nessun nuovo test automatico per questo fix (cambia solo il fallback
  dentro `update()`, non estraibile in una funzione pura testabile senza
  mockare pesantemente canvas/ImageBitmap — coerente con la copertura test
  già esistente su questi file, che testa solo le funzioni pure estratte).
- Validazione: 53 file / 323 test, typecheck, lint e build Vite verdi.

## Il renderer come invariante onirico: minimo/massimo di permanenza + passthrough pigro — 2026-08-18

- Richiesta: un "sistema di morphing transizionale" per ogni transizione
  (renderer↔renderer, renderer↔immagini), con i render che si alternano a
  caso ma non meno di 2 morph dello stesso renderer, e un massimo da
  stabilire — con richiesta esplicita che la soluzione migliori anche le
  prestazioni.
- **Filosofia** (`filosofia.md` §2.1, nuovo): il renderer persistente è esso
  stesso un invariante onirico (la materia resta la stessa mentre l'immagine
  si trasforma). Minimo 2 fotogrammi (già presente) per essere riconoscibile
  come invariante; massimo derivato lasciando sempre almeno un fotogramma
  libero per un cambio su 4 (`BRAIN_CONFIG.renderFrameCount`) — quindi
  massimo 3, non più 4. `selectBrainRendererHoldFrames` aggiornato di
  conseguenza (`brainRendererSelector.ts`); nuovo test che verifica su 100
  storie simulate che ci sia sempre almeno un cambio di renderer dentro la
  storia, non solo fra storie diverse.
- **Prestazioni**: il layer di passthrough FilterPsiche
  (`denoisingFilterPsiche` in `brainRendererHost.ts`) veniva creato da zero
  a ogni singolo cambio di fotogramma (dato che `applyFrame` ricrea l'intero
  host per ogni immagine), **anche se non serve quasi mai** (si attiva solo
  sotto vera pressione risorse, oggi rara). Reso pigro: creato solo alla
  prima vera pressione, non più un costo fisso a ogni transizione.
- Test aggiornati in `brainRendererSelector.test.ts` (nuovo massimo 3) e
  `brainRendererHost.test.ts` (verificano che il passthrough non esista
  finché non serve davvero).
- Validazione: 53 file / 323 test, typecheck, lint e build Vite verdi.

## Filosofia estratta in `filosofia.md`; principio onirico come leva di performance — 2026-08-18

- **Documentazione**: creato `filosofia.md` (radice del progetto). Contiene
  §1 le fondamenta scientifiche già in `agents.md` (embodied cognition,
  interocezione, predictive/active inference, bibliografia) spostate lì
  integralmente, e §2 nuovo — la struttura onirica delle 4 immagini di Brain
  (soglia/metamorfosi/condensazione/eco, invarianti onirici) presa dalle
  neuroscienze cognitive del sonno. `agents.md` ora contiene solo un rimando
  dettagliato (quando leggerlo, cosa contiene, come applicarlo) invece del
  contenuto integrale. Aggiornato anche il rimando in `skills.md`
  ("Skill: Evolvere Coscienza Onirica").
- **Ottimizzazione**: il Capo Supremo ha chiesto di usare il principio
  onirico stesso come leva di performance contro i lag residui, evitando
  overengineering. `filosofia.md` §2 nota che l'ultima immagine di una
  storia ("eco/ritorno deformato") è per natura meno risolta della soglia
  che richiama — non solo per necessità tecnica. `selectLowQualityFrameIndices`
  (`psichedel.ts`) sceglieva 2 fotogrammi rapidi a caso fra gli indici 1-3;
  ora l'ultimo fotogramma (l'eco) è **sempre** incluso nel budget leggero,
  l'altro slot resta casuale fra i rimanenti — zero nuova architettura,
  riusa `ImageRenderMode`/`scheduledMode` già esistenti, riduce gli step
  UNet medi per storia in modo deterministico invece che a caso.
- Test aggiunto in `brainPipeline.test.ts` che verifica l'inclusione sempre
  garantita dell'ultimo fotogramma, con vari semi random.
- Validazione: 53 file / 322 test, typecheck e lint verdi.

## Vector Morph più morbido/ricco, Bauhaus con forme dominanti — 2026-08-18

- **Vector Morph**: lo smoothing curve esisteva già (`PIANO-014`) ma la
  verifica live non era mai stata completata; rinforzato — `MAXIMUM_POINT_DEVIATION`
  1.4→2.2, `MAXIMUM_CONTROL_REACH` 1.6→2.2, e ora due passate di smoothing
  (`smoothClosedRepeated`) invece di una sola, in `brainVectorGeometry.ts`.
  Ricchezza aree: rimosso il target fisso di 24 path in `candidatePenalty`
  (`brainVectorizer.ts`) — ora nessuna penalità fra 30 e 90 path, penalità
  solo fuori da quella fascia; `snicMaximumRegions` 72→100,
  `snicMinimumRegionAreaRatio` 0.0006→0.0004; `filterSpeckle` VTracer
  abbassato su tutti i profili (12→8, 6→4, 24→16) per scartare meno regioni
  piccole.
- **Bauhaus Morph**: nuova funzione pura `computeBauhausUnderlayOpacity`
  sostituisce la formula lineare precedente. Prima: sfondo raster fino a
  0.88 di opacità, e le forme iniziavano a comparire già ad
  `abstractionProgress` 0.06 — sfondo e forme si sovrapponevano quasi
  sempre. Ora: soffitto/pavimento abbassati a 0.35/0.08 (le forme dominano
  la scena), e il fondo resta fermo al soffitto durante tutta la fase di
  reveal delle forme (`abstractionProgress` 0→0.6), scendendo verso il
  pavimento solo dopo — prima il morph degli oggetti, poi il fade
  dell'immagine. Aggiunto un respiro leggero a beat (±0.04, nullo in
  silenzio) per non lasciare il fondo perfettamente statico.
- Nessuna nuova libreria; nessun cambio di camera/ordine dei layer canvas.
- Test aggiunti/aggiornati: `brainVectorGeometry.test.ts` (nuovo limite
  2.2), 4 nuovi test per `computeBauhausUnderlayOpacity` in
  `brainBauhausMorphCanvas.test.ts`.
- **Verifica live ancora richiesta** per entrambe (non posso vedere lo
  schermo) — PIANO-014 aveva lo stesso punto debole la volta scorsa.
- Validazione: 53 file / 321 test, typecheck, lint e build Vite verdi.

## Piano archiviato per riferimento: delega P2P generazione immagini — 2026-08-18

- Salvato `working/plans/piano-031-delega-p2p-generazione-immagini.md`:
  disegno completo (server HTTP nel main, ponte IPC verso il renderer per la
  generazione WebGPU, wrapper `PsychedelImageGenerator` peer-aware, fallback
  locale sempre garantito, provenienza "collettiva" nella memoria di
  Coscienza Onirica) per delegare la generazione SD1.5 a macchine pari sulla
  LAN quando la macchina locale è sotto pressione reale.
- **Non in corso**: il Capo Supremo ha scelto di provare prima
  l'ottimizzazione locale più piccola descritta subito sotto. Il piano resta
  pronto per quando/se serve una soluzione più incisiva.

## Riduzione adattiva step UNet sotto pressione reale — 2026-08-18

- Valutata e scartata (per ora) l'idea di delega P2P della generazione a
  macchine pari sulla LAN: troppo grande/rischiosa, richiede hardware extra.
  Pianificato invece un miglioramento locale più piccolo, riusando lo stesso
  principio (reagire a pressione GPU *reale e misurata*, non a una stima).
- **Implementato**: `Psichedel.generate()` accetta ora un
  `getPressureHint?: () => boolean` opzionale; se vero, declassa il modo di
  generazione pianificato di un livello (`high-quality`/`enhanced` →
  `standard`, `standard` → `interlude`, il più leggero già esistente a 4
  step invece di 8). Nuova funzione pura esportata
  `downgradeModeUnderPressure`. `brainController.ts` passa
  `() => performance.now() < thermalScheduler.getSnapshot().longFrameBlockedUntil`
  — lo stesso segnale di gap RAF reale già usato e già validato altrove, non
  un nuovo rilevatore.
- Si applica sia al tentativo iniziale che al retry per singolo fotogramma;
  log esplicito quando scatta ("step ridotti per pressione reale rilevata").
  Nessuna modifica al motore di inferenza (`sd15OnnxWebGpu.ts`): il cambio è
  tutto a monte, in quanti step vengono richiesti.
- Creato `psichedel.test.ts` (prima assente): copre `downgradeModeUnderPressure`
  e il comportamento end-to-end di `generate()` con/senza segnale di
  pressione tramite un generatore e uno scheduler finti.
- Validazione: 53 file / 317 test, typecheck, lint e build Vite verdi.

## Bauhaus incluso in "Tutti per storia"; riverificata l'assenza di bias — 2026-08-18

- Segnalato che Bauhaus Morph non compare quasi mai (era ancora escluso da
  "Tutti per storia", unica esclusione residua insieme a Print2D) e che
  FilterPsiche continua a sembrare più presente di tutti.
- **Bauhaus**: rimosso da `STORY_CYCLE_EXCLUDED_RENDERERS` (resta escluso
  solo Print2D, per scelta esplicita precedente del Capo Supremo); aggiunto
  a `PERSISTENT_STORY_RENDERERS` (2-4 fotogrammi come gli altri, coerente con
  la richiesta "permanere e morphare"). Verificato che il suo rendering non
  viola la filosofia visiva (nessun movimento globale di camera, solo forme
  geometriche locali sopra il raster).
- **FilterPsiche**: riverificato con simulazione fresca (300 storie, storia +
  attesa) sui 5 renderer ora attivi — 19,4–20,7% a testa, FilterPsiche è
  addirittura il più basso. Nessun bias residuo nel selector. La sensazione
  di dominanza riportata è quasi certamente dal prima del riavvio con il fix
  del passthrough (sessione precedente) — da confermare dal vivo con
  l'etichetta.
- **Non reintrodotta** una sospensione per "sovraccarico" legata a
  `resourcePressure`/basso consumo (suggerita come idea dal Capo Supremo):
  quel meccanismo è stato già rimosso deliberatamente dopo una prova live
  negativa (`SESSION-2026-08-16-22`); va reintrodotto solo su richiesta
  esplicita e con validazione live, non come effetto collaterale di un fix
  di bilanciamento.
- Test aggiornati in `brainRendererSelector.test.ts` per il nuovo
  comportamento di Bauhaus (incluso, persistente 2-4 immagini).
- Validazione: 52 file / 314 test, typecheck e lint verdi.

## Trovata la causa reale: FilterPsiche copriva tutto, renderer reale congelato — 2026-08-18

- Il Capo Supremo ha usato l'etichetta appena aggiunta per confermare dal
  vivo: l'etichetta mostrava Psycho2D/Materia Morph/Vector Morph a rotazione,
  ma visivamente si vedeva sempre FilterPsiche, e Materia Morph risultava
  fermo/statico. Individuata la causa esatta in `brainRendererHost.ts`.
- **Causa 1 (sempre FilterPsiche)**: il passthrough leggero di FilterPsiche
  (zIndex sopra al renderer attivo) veniva attivato da
  `resourcePressure || offlineHold`. `resourcePressure` è morto da tempo
  (nessuno lo imposta più da `brainController.ts` dopo il rollback
  `SESSION-2026-08-16-22`, confermato in `STATE.md`: "la protezione adattiva
  basata sui gap RAF è stata rimossa dopo la prova live negativa"). Restava
  solo `offlineHold`, agganciato a `offlineWindow.isActive` — vero per
  l'intera durata della generazione di una storia (spesso 40-100+ secondi,
  quasi quanto o più della permanenza a schermo). Il passthrough restava
  quindi opaco (zIndex sopra) per la maggior parte del tempo reale.
- **Causa 2 (Materia Morph fermo)**: durante lo stato "active" del
  passthrough (dopo la dissolvenza d'ingresso), `active.controller.update()`
  veniva chiamato solo nello stato `'entering'`, mai in `'active'` — il
  renderer reale sotto il passthrough smetteva letteralmente di aggiornare
  finché il passthrough non usciva.
- **Correzione**: `shouldSuspendPlugin` ora dipende solo da `resourcePressure`
  (mai vero oggi, quindi il passthrough non si attiva più per la sola
  generazione in corso); il renderer reale continua ad aggiornare (al ritmo
  ridotto) anche in stato `'active'`, per robustezza se `resourcePressure`
  tornasse in uso. `offlineHold` resta per il proprio dataset attribute e la
  durata ridotta del crossfade, ma non copre più il quadro.
- Test aggiornati in `brainRendererHost.test.ts` per riflettere che
  `setOfflineHold(true)` da solo non attiva più il passthrough.
- Validazione: 52 file / 314 test, typecheck, lint e build Vite verdi.

## Etichetta renderer attivo in basso a destra — 2026-08-18

- Aggiunta un'etichetta debug in basso a destra sull'Output che mostra il
  nome del renderer/algoritmo attualmente attivo (Brain: Print2D, Psycho2D,
  Vector Morph, Materia Morph, FilterPsiche, Bauhaus Morph; Morphing:
  Liquid/Oniric/PsyHyp/2001), aggiornata ogni 250ms leggendo
  `data-active-renderer` scritto da `brainRendererHost.ts` sul proprio root.
- Utile anche per verificare dal vivo se il crossfade fra fotogrammi (6-9s,
  già presente in `brainController.ts`) è effettivamente percepibile, dato
  che il Capo Supremo continua a segnalare assenza di morphing sia fra
  renderer diversi sia fra immagini dello stesso renderer.
- Validazione: 52 file / 314 test, typecheck, lint e build Vite verdi.

## Analisi lag analisi audio + yield GPU cooperativo davvero inerte — 2026-08-18

- **Analisi**: l'analisi audio in sé (FFT via `AnalyserNode`, `computeBandEnergies`)
  è economica e non è il collo di bottiglia; il ciclo RAF del Control gira a
  piena velocità (throttling di background già disattivato su entrambe le
  finestre e via switch Chromium). Il problema reale è che l'Output perde
  pacchetti di stato audio (`missed` fino a 67 per finestra da 10s nei log)
  quasi sempre in coincidenza con `generationActiveRatio:1` — la GPU è
  occupata dall'inferenza UNet e il compositor dell'Output non riesce a
  smaltire in tempo gli aggiornamenti audio-reattivi in arrivo dal Control.
- **Bug trovato**: `wrapGpuDeviceWithYield` (`sd15GpuYield.ts`) avvolgeva
  `submit()` per innescare una catena di promise dopo `onSubmittedWorkDone()`
  con un `setTimeout`, ma **nessuno attendeva quella catena** — `submit()` è
  sincrono per spec WebGPU, quindi il micro-yield non ha mai bloccato/
  rallentato nulla. Il test esistente verificava solo che la catena venisse
  creata, non che qualcuno la aspettasse.
- **Verificato inoltre**: `onnxruntime-web@1.24.1` (versione installata) non
  chiama mai `queue.onSubmittedWorkDone()` internamente (zero occorrenze nei
  bundle dist) — quindi anche avvolgendo correttamente quel metodo, lo yield
  non avrebbe comunque effetto pratico con questa versione.
- **Correzione**: `wrapGpuDeviceWithYield` ora avvolge `onSubmittedWorkDone`
  (il punto di sincronizzazione CPU-GPU standard) così che chi la attende
  ottenga davvero il ritardo — corretto per compatibilità futura/altri
  runtime. In aggiunta, inserito uno yield esplicito e verificabile
  (`macrotaskYield(BRAIN_CONFIG.gpuYieldMs)`) direttamente nel loop di
  denoising in `sd15OnnxWebGpu.ts`, dopo ogni step UNet — codice nostro,
  eseguito per certo, indipendente dal comportamento interno del runtime.
- Resta la leva già applicata in precedenza (`imageInferenceCooldownMs`
  6s→9s) come mitigazione principale per la contesa hardware GPU, che uno
  yield lato JS non può risolvere da solo.
- Test aggiornati/aggiunti in `sd15GpuYield.test.ts` per riflettere il
  comportamento corretto.
- Validazione: 52 file / 314 test, typecheck e lint verdi.

## Psycho2D reso persistente + trovata causa architetturale del "cambio con le immagini" — 2026-08-17

- **Fix immediato applicato**: Psycho2D era l'unico renderer ammesso in
  "Tutti per storia" a comparsa singola (1 fotogramma); ora è persistente
  (2-4 fotogrammi) come FilterPsiche, Materia Morph e Vector Morph.
  Nessun renderer in "Tutti per storia" cambia più a ogni singola immagine.
- **Causa più profonda individuata, non ancora corretta**: `applyFrame` in
  `brainController.ts` **distrugge e ricrea l'intero `brainRendererHost` a
  ogni singolo fotogramma/immagine**, anche quando il renderer logicamente
  "persiste" per più fotogrammi secondo `brainRendererSelector`. Di
  conseguenza:
  - lo stato interno di ogni renderer (motion smoother, avanzamento morph,
    ecc.) riparte da zero a ogni immagine, anche quando il tipo di renderer
    resta lo stesso — nessuna vera continuità del morph fra immagini
    consecutive dello stesso renderer;
  - il crossfade interno "active/incoming" di `brainRendererHost.ts`
    (`SWITCH_DURATION_MS`) non scatta mai nella pratica: confermato nei log,
    zero occorrenze di `cambio renderer Brain completato` o `cambio renderer
    Brain preparato` in tutte le sessioni recenti, pur con cambi di
    `rendererId` osservati;
  - la transizione visibile fra immagini avviene solo al livello esterno
    (`outgoingSvg`/`currentSvg` in `brainController.ts`, crossfade di
    6-9 secondi), identica sia che il tipo di renderer cambi sia che resti
    lo stesso — quindi anche una permanenza "logica" di più immagini non si
    percepisce come continuità, perché l'istanza viene comunque ricreata e
    ri-dissolta ogni volta.
- **Fix proposto (non ancora implementato)**: quando il renderer risolto per
  il nuovo fotogramma è identico a quello già attivo, evitare la
  distruzione/ricreazione del host ed alimentare il renderer esistente con
  le nuove immagini (richiede un metodo di aggiornamento contenuto sui
  controller, non presente oggi nell'interfaccia `BrainSceneRendererController`).
  Cambio strutturale su più file (host, controller, 6 plugin canvas);
  richiede conferma prima di procedere data l'ampiezza.
- Non ancora verificata la mancata reattività al ritmo (nessun log
  strumenta `beatPulse`/`kickEnvelope`); ipotesi collegata alla stessa causa
  (il renderer potrebbe passare la maggior parte della sua vita a "scaldare"
  lo smoother del movimento dopo ogni ricreazione).
- Validazione fix immediato: 52 file / 312 test, typecheck e lint verdi.
- **Correzione di rotta**: verificato che "distruggi/ricrea + crossfade" è il
  meccanismo di morphing usato in tutto il progetto (anche Liquid, Oniric,
  PsyHyp, 2001 in `OutputApp.tsx` lo fanno), non un'anomalia di Brain; il
  crossfade di Brain (`brainController.ts`) è un vero `smootherstep` da 6-9s
  con forme di controparte, non un taglio secco. Il refactor sui 6 plugin
  NON è stato eseguito: sarebbe stato basato su una diagnosi sbagliata.
- **Richiesta finale del Capo Supremo**: concentrarsi solo su "Tutti per
  storia" e far girare tutti i renderer attivi in modo omogeneo, senza
  priorità a nessuno. Simulazione su 300 storie (con storia + attesa
  intrecciate): 24,6% / 25,9% / 24,8% / 24,8% fra Psycho2D, Vector Morph,
  Materia Morph e FilterPsiche — già omogeneo con i fix applicati oggi.
  Bloccato con un test dedicato (tolleranza 15-35% a testa).
- Validazione finale: 52 file / 313 test, typecheck e lint verdi.

## Bilanciamento esteso al mazzo d'attesa — 2026-08-17

- Trovata una seconda causa della dominanza di FilterPsiche in "Tutti per
  storia": il mazzo usato durante l'**attesa** (quando la storia è finita e
  il sistema ricicla i fotogrammi mentre la generazione successiva è ancora
  in corso — spesso il periodo più lungo di visione reale, dato che generare
  quattro immagini richiede più tempo della storia stessa) usava uno shuffle
  puramente casuale, senza alcun bilanciamento per peso. Un renderer poteva
  quindi dominare per puro caso proprio nei tratti più lunghi della sessione,
  senza che il conteggio delle comparse per storia se ne accorgesse mai (il
  peso di attesa non veniva nemmeno registrato).
- **Correzione**: estratta `weightedDeck` (ordinamento per peso, riusata sia
  dal mazzo storia sia dal mazzo attesa); il peso ora combina le comparse
  chiuse (`storyAppearances`) con quelle in corso nella sessione attuale
  (`currentStoryVisited`), così più pescate consecutive nella stessa attesa
  si bilanciano a vicenda invece di ignorarsi. Le comparse in attesa vengono
  registrate con lo stesso peso in fotogrammi delle comparse in storia.
- Simulazione su una sessione di attesa lunga (2000 avanzamenti): 28–29% a
  testa fra FilterPsiche, Materia Morph e Vector Morph, 14% Psycho2D (equo,
  proporzionale alla sua permanenza più breve) — nessuna dominanza.
- Test aggiunto: verifica che nessun renderer persistente superi il 35% di
  quota durante un'attesa prolungata.
- Validazione: 52 file / 312 test, typecheck e lint verdi.

## Rimosso il forzamento FilterPsiche in testa al mazzo — 2026-08-17

- Simulazione su 200 storie ha misurato FilterPsiche presente nel **62,9%**
  di tutti i fotogrammi "Tutti per storia": la regola che lo forzava sempre in
  prima (o seconda) posizione, combinata con la sua permanenza fino a 4
  fotogrammi, gli permetteva di occupare da sola l'intera storia.
- Rimossa la regola di forzamento in `balancedStoryDeck`
  (`brainRendererSelector.ts`); resta solo l'ordinamento per peso già
  corretto in precedenza (fotogrammi mostrati, non comparse). Nuova
  simulazione sugli stessi parametri: 23–27% a testa fra FilterPsiche,
  Materia Morph, Vector Morph e Psycho2D — nessuna dominanza, nessuna
  esclusione strutturale.
- Test aggiornato: sostituito il test che pretendeva FilterPsiche "garantita
  entro la seconda immagine" con uno che verifica che nessun renderer superi
  il 40% di quota su 200 storie e che tutti compaiano almeno una volta.
- Verificato che Bauhaus Morph resta strutturalmente escluso da "Tutti per
  storia" (`STORY_CYCLE_EXCLUDED_RENDERERS`, invariato) e che il suo file
  (`brainBauhausMorphCanvas.ts`) non condivide codice con FilterPsiche
  (`brainFilterPsicheCanvas.ts`) — nessuna traccia nei log recenti di Bauhaus
  Morph selezionato.
- Validazione: 52 file / 311 test, typecheck e lint verdi.

## Cooldown inferenza in modalità normale — 2026-08-17

- Diagnosticato via log perché la modalità normale sembra più "laggy" del
  basso consumo: `imageInferenceCooldownMs` (pausa fra un'inferenza UNet e la
  successiva) era 6 s in modalità normale contro 12 s in basso consumo —
  il doppio degli intervalli di respiro GPU, quindi il doppio della frequenza
  con cui la GPU viene colpita da un nuovo carico di denoising, coerente con
  gli spike RAF (233–400 ms) osservati nei log anche fuori pressione severa.
- **Nessuna causa nei renderer visivi**: FPS, layer, risoluzione e mazzo
  "Tutti per storia" non sono coinvolti; il gap era solo nel passo con cui il
  Worker immagini viene autorizzato a ripartire. Cambio compatibile con la
  filosofia visiva (nessun effetto su camera, materia, silenzio, beatmatch,
  transizione).
- **Correzione**: `imageInferenceCooldownMs` portato da 6 000 a 9 000 ms in
  `brainConfig.ts` — via di mezzo verso il valore già usato per
  `imageInferenceLongFrameBackoffMs`. La cadenza di generazione delle immagini
  rallenta leggermente ma la GPU ha più respiro fra un'inferenza e l'altra.
  Reversibile con una sola costante; nessun'altra modifica.
- **Verifica live pendente**: da confermare con una sessione prolungata se lo
  scarto percepito fra normale e basso consumo si riduce a sufficienza, o se
  serve un valore intermedio diverso.
- Validazione: 52 file / 311 test, typecheck e lint verdi.

## Bilanciamento mazzo "Tutti per storia" — 2026-08-17

- Liquid Morphing e 2001 Slit-Scan sono esclusi dall'interludio morphing di
  "Tutti per storia" (`buildMorphingInterludeDeck`); l'interludio ora sceglie
  solo fra Oniric e PsyHyp.
- Diagnosticato un renderer dominante nel ciclo "Tutti per storia" leggendo i
  log live: il conteggio delle presenze fra storie era per-storia (+1) invece
  che per fotogrammi realmente occupati, e lo scambio che garantisce
  FilterPsiche in prima posizione spediva il renderer meno mostrato in fondo
  al mazzo (swap a due elementi) invece di scorrerlo di una posizione.
  Corretti entrambi: il peso ora conta i fotogrammi mostrati e FilterPsiche
  viene inserito in testa senza alterare l'ordine relativo degli altri.
- Individuate anche due istanze Electron `pnpm dev` in esecuzione
  contemporaneamente (una da stanotte, una nuova) come possibile causa
  ulteriore di contesa GPU; segnalato al Capo Supremo, nessuna azione presa
  senza conferma.
- Validazione: 52 file / 311 test, typecheck e lint verdi.

## Correzione rotazione Print2D/Psycho2D — 2026-08-17

- Print2D torna nella rotazione temporale generale e nel ciclo d'attesa; resta
  escluso soltanto dalla modalità "Tutti per storia" (insieme a Bauhaus Morph).
- Psycho2D era già stato interamente ripristinato (registry, UI, rotazione,
  ciclo per storia e attesa) dalla correzione `SESSION-2026-08-16-27`; nessuna
  ulteriore modifica necessaria.
- Validazione: 52 file / 310 test, typecheck e lint verdi.

## Soluzioni denoising stall — 2026-08-16

- Il riquadro del moto di coscienza non contiene più sfere sintetiche: riusa
  un'altra delle quattro immagini attive, sempre diversa da quella corrente.
  Bauhaus Morph è escluso dalla sola modalità “Tutti per storia”, ma resta
  disponibile manualmente e nella rotazione temporale generale.

- FilterPsiche ha nuovamente una dinamica cromatica leggibile: kick/beat
  accentuano luminosità e inversione breve, `lowMid` orienta la palette, `mid`
  modula il contrasto e `high` la separazione cromatica. La fase decide solo la
  direzione del colore; camera e geometria restano ferme e il silenzio è
  neutro. Nessuna riga orizzontale è stata reintrodotta.

- Correzione dinamica: la generazione non interrompe più il RAF Brain. Timeline,
  beat e transizioni continuano; il coordinatore usa FilterPsiche a 320×180 e
  12 FPS sotto pressione, limitando il renderer pieno a 5 FPS durante il breve
  crossfade per poi sospenderlo fino all'uscita.
- Implementato il piano Antigravity approvato: durante Psichedel il loop Brain
  coordina ora una modalità visuale leggera durante l'inferenza, senza fermare
  il quadro o simulare movimento autonomo.
- La finestra è single-flight, annullabile e limitata a 120 secondi.
- ONNX Runtime WebGPU riceve un device avvolto che attende la fence
  `onSubmittedWorkDone()` e programma un micro-yield da 4 ms dopo ogni submit.
- Entrambe le soluzioni sono controllate da configurazione; step, seed, forma,
  qualità e risoluzione della pipeline restano invariati.
- Validazione corrente: 52 file / 310 test, typecheck, lint, diff-check e bundle
  Vite/Electron verdi. Il log live conferma `denoising-filter-psiche: active`.

## Ripristino comportamenti non performance — 2026-08-16

- Correzione percettiva: FilterPsiche è ora collocato nella prima osservazione,
  oppure nella seconda se aveva chiuso il gruppo precedente; le permanenze
  2–4 non possono più impedirne del tutto la comparsa nelle quattro immagini.
- FilterPsiche non disegna più alcuna slice orizzontale; la risposta alle alte
  agisce su saturazione e fusione cromatica, senza movimento di camera.
- Ogni prompt immagine concatena osservazione corrente, stimolo distinto e
  residuo visuale precedente.
- Coscienza Onirica usa una sola chiamata Qwen per la storia; errore o risposta
  invalida producono quattro osservazioni locali senza una chiamata di repair.
- Il refill del gruppo successivo non è più bloccato dal primo attraversamento;
  le immagini correnti vengono riciclate soltanto finché il nuovo gruppo arriva.
- FilterPsiche, Materia Morph e Vector Morph persistono casualmente 2–4 immagini.
  Print2D è escluso da rotazione, ciclo per storia e attesa; resta registrato
  soltanto per compatibilità/manuale. Psycho2D è nuovamente disponibile nel
  registry, nella UI e nei cicli automatici.
- Nessuna modifica a backend, denoising, qualità, risoluzione, cooldown,
  frame pacing o low power.
- Validazione: 50 file / 299 test, typecheck, lint e diff-check verdi.

## Rollback MACRO-026 — Ritiro esperimento flusso infinito Qwen+SD live — 2026-08-16

- Esperimento ritirato dopo analisi dei log live: incompatibilità strutturale
  tra generazione continua e rendering live sulla stessa GPU.
- **Cause confermate**: Qwen monopolizza WebGPU per 9,6–17 s per step (non
  interrompibile dentro `session.run()`); il yield da 48 ms agisce solo *tra*
  gli step. Picco RAF 868 ms, buco IPC 22,6 s, 5.211 pacchetti persi, due
  finestre da 10 s senza alcun pacchetto.
- **Degenerazione semantica**: quattro osservazioni identiche amplificate da
  Brain per loop autoreferenziale; il modello reinseriva le proprie frasi come
  memoria recente.
- **Conclusione**: nessuna taratura credibile è possibile dentro questa
  architettura. Generazione locale infinita e output live sincronizzato non
  possono condividere continuamente lo stesso processo GPU Electron.
- **Azioni eseguite**:
  1. Commit di archivio `8a88979` del lavoro sperimentale MACRO-026/028 sul
     branch `feature/brain-dream-causality-experiment` (recuperabile).
  2. Rollback a `e21fddb` (baseline sicura pre-esperimento) con commit `e21a355`.
  3. Typecheck pulito sulla baseline ripristinata.
- **Direzione futura**: demandare la generazione a un processo/macchina esterna;
  durante la performance usare soltanto buffer già pronti.
- **Branch**: `feature/brain-dream-causality-experiment`; `main` non è stato
  toccato.



## Rollback prestazioni renderer — 2026-08-16

- Ritirata integralmente l'opzione `reducedFpsMode`; i valori salvati da build
  precedenti vengono ignorati e rimossi al caricamento.
- Liquid e Oniric tornano a 60 FPS normali; Liquid torna a 60 punti e non ha
  più il tetto aggiuntivo di otto veli in modalità normale.
- FilterPsiche torna a 480×270, 30 FPS e 7 slice; Materia Morph torna a 24 FPS
  e 12 regioni. `lowPowerMode` resta invariato.
- Rimossa la pressione grafica adattiva che commutava ripetutamente fra plugin
  e passthrough dopo i gap UNet. Lo scheduler continua soltanto a rinviare la
  prossima inferenza dopo un long frame.
- Worker immagini e Worker Node di vettorializzazione sono mantenuti e presenti
  nella build.
- Validazione: 50 file / 295 test, typecheck, lint, diff-check e build Electron
  arm64 completi; prova fullscreen del rollback pendente.

## Correzione scatti globali da servizi pesanti — 2026-08-16

- I log live hanno separato due cause: passthrough forzato a 19,9 FPS per tutta
  l'inferenza e buco IPC di 1.557 ms durante la vettorializzazione nel main.
- Dopo l'isolamento UNet, `imageInferenceActive` resta una metrica ma non forza
  più `resourcePressure`. Anche la successiva protezione adattiva basata sui
  gap RAF è stata rimossa dopo la prova live negativa.
- SNIC/VTracer gira ora in `brainVectorizerWorker.js`, separato dal main che
  inoltra audio e ACK. Il buffer raster viene trasferito al worker.
- Smoke test 320×180: 217 ms nel worker mentre il loop chiamante ha continuato
  a eseguire 42 tick; risultato vettoriale valido.
- Validazione: 51 file / 298 test, typecheck, lint mirato, diff-check e build
  Electron completa verdi; prova fullscreen pendente.

## Modalità FPS ridotti con stessi layer — ritirata 2026-08-16

- L'opzione sperimentale `Modalità FPS ridotti` è stata rimossa dopo il test
  live; non è più presente in UI, tipi, default o runtime.
- Liquid, Oniric, PsyHyp e 2001 vengono limitati a 30 FPS; Print2D, Psycho2D,
  Vector, Materia, FilterPsiche e Bauhaus usano la propria cadenza ridotta già
  collaudata, senza ridurre layer, regioni, slice, ribbon, risoluzione o DPR.
- Il clock Output e l'acquisizione audio non vengono rallentati: impulso, fase,
  kick e transienti continuano a essere catturati prima del frame pacing.
- Se FPS ridotti e basso consumo sono entrambi attivi, il basso consumo mantiene
  anche le proprie semplificazioni visive; la nuova opzione da sola no.
- Validazione: 50 file / 295 test, typecheck, lint mirato, diff-check e build
  completa verdi; prova fullscreen pendente.

## Isolamento inferenza immagini — 2026-08-16

- Psichedel usa ora un Dedicated Worker: tokenizer, sessioni ONNX, UNet, VAE e
  codifica PNG non vengono più eseguiti nel thread JavaScript del RAF Output.
- L'Output risolve configurazione, geometria, step, timeout e URL WASM, invia
  una richiesta tipizzata e riceve soltanto progressi e raster pronto.
- Il worker mantiene una sola inferenza alla volta, riusa le sessioni e supporta
  abort/rilascio; il bundle Vite lo emette come chunk separato.
- Non sono cambiati camera, materia, clock, silenzio, low power o protezione
  passthrough durante il denoising.
- Validazione automatica: 50 file / 295 test, typecheck, lint mirato e build
  completa verdi. Resta il confronto live dei gap RAF e della temperatura:
  il worker non elimina da solo la possibile contesa nel processo GPU Chromium.

## Riallineamento beat renderer — 2026-08-16

- Correzione hat: soglia high meno permissiva, release 75 ms e smoothing locale
  di 0,16 beat impediscono la sovrapposizione continua sui sedicesimi.
- Liquid/Oniric non usano più gli high per cambiare velocità o traiettoria; gli
  hat restano brevi variazioni di opacità, contrasto e texture locale.
- FilterPsiche e Materia non sommano più due volte lo stesso transiente high:
  slice e grana tornano a chiudersi fra gli attacchi.
- Il listener IPC non consuma più `beat=true`: soltanto il RAF Output pubblica
  il fronte condiviso a Brain e ai Canvas indipendenti.
- Ogni kick reale riallinea `musicalPosition` a un intero senza arretrare; il
  frame successivo riparte vicino a fase zero.
- FilterPsiche, Materia, Liquid e Oniric usano un accento immediato indipendente
  dall'energia sostenuta, con release smussato e zero impulso nel silenzio.
- I budget normali ridotti sono stati respinti dal test live e ripristinati:
  Liquid/Oniric 60 FPS, FilterPsiche 30 FPS a 480×270 e Materia 24 FPS. Low
  power resta invariato.
- Validazione: 49 file / 293 test, typecheck, lint mirato e build Vite/Electron
  verdi. Resta la conferma percettiva fullscreen.

## Documentazione architettura corrente — 2026-08-16

- Creata una fotografia tecnica verificata di processi, IPC, flusso runtime,
  Brain, preset, rendering, audio reactive, dipendenze e performance.
- Documentati esplicitamente i confini reali: plugin Brain legati a DOM/Canvas,
  morphing esterni separati, preset non unificati e assenza di render graph.
- Separate le metriche osservate dai target nel codice e dai dati non
  determinabili, senza introdurre componenti teorici.
- Documento: `docs/architettura-brain-visual-reactive-screen.md`.
- Validazione: typecheck e diff-check verdi.

## Psycho2D — texture musicali alternate 2026-08-16

- Quattro trame one-bit derivate dallo stesso raster sostituiscono la singola
  matrice Bayer: impulso, tessitura `lowMid`, diagonale `mid` e grana `high`.
- La sequenza sul clock globale è `beat → lowMid → beat → mid → beat → high`;
  beat/kick resta quindi l'ancora fra ogni risposta delle altre bande.
- Il cambio usa una dissolvenza smoothstep nella prima parte del beat e inviluppi
  smussati per banda. Nel silenzio famiglia, densità e dissolvenza si congelano.
- Camera e raster restano stabili; le dodici varianti sono preparate una volta e
  riusate. Validazione: 49 file / 287 test, typecheck, lint mirato, Vite,
  Electron e pacchetti macOS ZIP/DMG verdi.

## Ricircolo d'attesa Brain — correzione 2026-08-16

- Il blocco apparente su Vector Morph era un timeout ripetuto della storia AI:
  le immagini cambiavano, ma la fase di ricircolo non avanzava il renderer.
- In “Tutti per storia” il ricircolo usa ora un mazzo casuale dedicato, senza
  ripetizioni consecutive; non altera il bilanciamento dei renderer fra storie.
- Il cambio resta quantizzato sul gate ritmico esistente, la camera è stabile e
  non vengono introdotti timer o movimenti nel silenzio.
- Validazione: 49 file / 285 test, typecheck, Vite, Electron e pacchetti macOS
  ZIP/DMG verdi.

## Bauhaus Morph — implementazione 2026-08-16

- `bauhaus-morph` è il sesto renderer Brain, selezionabile manualmente e
  incluso nei mazzi casuali di rotazione e “Tutti per storia”.
- L'analisi lega ogni piano a una regione raster, estrae asse, linee, spazio
  negativo e palette; il fuoco viene astratto più tardi.
- Il Canvas ricostruisce progressivamente l'immagine con piani, campiture,
  segmenti, archi, trasparenze e grana, mantenendo raster e regione focale.
- Il progresso usa soltanto attività e posizione musicale. In silenzio anche
  con bande residue, masse, linee, dettaglio e fase restano fermi.
- Transizioni `previous/current/next`, flash locale, profili, low power,
  resource pressure, readiness, fallback raster, metriche e cleanup sono
  integrati.
- Validazione: 48 file / 277 test, typecheck, lint mirato e diff check verdi;
  Vite/Electron e ZIP macOS riusciti. Resta la prova fullscreen.
- Correzione live: eliminate primitive e cromie arbitrarie. I piani seguono
  ora sagoma, colore e asse principale della regione raster; le sagome hanno
  dieci punti sorgente interpolabili e i piani salienti conservano texture
  ritagliata dall'immagine. Validazione aggiornata a 49 file / 281 test.

## Bauhaus Morph — analisi 2026-08-16

- Definita una V1 Canvas 2D che ricostruisce il raster con piani, linee, assi,
  spazio negativo e palette derivati dalla sorgente.
- Riusa analisi di masse/fuoco, cache Blob, transizioni multi-immagine, clock
  globale, host con fallback e passthrough durante denoising.
- Il morph avanza soltanto con attività audio; camera stabile, raster residuo e
  protezione focale mantengono riconoscibilità e immobilità nel silenzio.
- Budget proposto: 400×225, 12 piani, 18 linee e 24 FPS; 280×158, 7 piani,
  9 linee e 15 FPS in low power.
- WebGPU/shader esclusi dalla V1 per non aumentare la contesa con ONNX.
- Piano: `working/plans/piano-019-bauhaus-morph-brain.md`. Implementazione non
  ancora avviata, come richiesto dalla fase preliminare della specifica.

## Rotazione bilanciata e ingresso morphing — 2026-08-16

- “Tutti per storia” bilancia le presenze accumulate fra storie: i renderer
  meno mostrati entrano prima nel nuovo mazzo, con casualità conservata nei
  pareggi. Bauhaus non può più essere favorito da estrazioni indipendenti.
- Il crossfade viene aggiornato sul RAF Output, non soltanto sui pacchetti IPC.
  Dopo uno stallo recupera al massimo 50 ms per frame e quindi non salta.
- Il log di assegnazione include l'ID effettivo del prossimo renderer.
- Validazione aggiornata: 49 file / 283 test, typecheck, lint mirato,
  diff-check e build Vite/Electron riusciti.

## Moti di coscienza — aggiornamento 2026-08-16

- Brain consulta una finestra limitata dell'archivio e propone soltanto ricordi
  salienti o semanticamente pertinenti, preservando la provenienza.
- La storia corrente non può eleggere il proprio ricordo appena salvato come
  nuova scoperta; coppie storia/ricordo sono deduplicate e soggette a cooldown.
- Il moto dura almeno 12 secondi e 16 beat, parcheggia senza saltare la timeline e agisce in una
  regione locale con forme/cromie beat-matched. Nel silenzio resta fermo.
- La scritta rossa in basso a destra dichiara cosa cambia e il tipo del ricordo;
  la storia successiva riceve l'influenza e due accenti cromatici deterministici.
- Nessun moto viene automaticamente salvato come ricordo.
- Validazione automatica completata: 46 file / 270 test, typecheck, lint mirato,
  diff check, Vite/Electron e ZIP macOS. Resta la prova artistica fullscreen.

> **Ultimo Aggiornamento**: 16 Agosto 2026 (CEST)
> **Stato Generale**: 🟢 In Sviluppo Attivo / Operativo  
> **Ultima Sessione**: `SESSION-2026-08-16-22` — Rollback prestazioni renderer

---

## 🎯 Macrotask Completato Più Recente

- **Macrotask**: `MACRO-023` - Rollback Prestazioni Renderer
- **Stato**: 🟢 DONE

---

## 📊 Riepilogo dei Macrotask

| ID | Macrotask | Stato | Data Inizio | Data Fine |
|---|---|---|---|---|
| `MACRO-001` | Architettura Base Electron, Multi-display IPC & Output Fullscreen | 🟢 DONE | Luglio 2026 | Luglio 2026 |
| `MACRO-002` | Motori di Morphing Visuale (Liquid, Oniric, PsyHyp, 2001 Slit-Scan) | 🟢 DONE | Luglio 2026 | Luglio 2026 |
| `MACRO-003` | Brain AI Pipeline, Continuous Dream & Coscienza Onirica | 🟢 DONE | 27-29 Luglio 2026 | 29 Luglio 2026 |
| `MACRO-004` | Setup Cartella Working, Tracciamento Sessioni e Piani di Lavoro | 🟢 DONE | 04 Agosto 2026 | 04 Agosto 2026 |
| `MACRO-005` | Coalescenza IPC e Interpolazione Ritmica Locale (Fase 2) | 🟢 DONE | 05 Agosto 2026 | 05 Agosto 2026 |
| `MACRO-006` | Ottimizzazione Performance Live & Low Power Tuning | 🟢 DONE | Agosto 2026 | 08 Agosto 2026 |
| `MACRO-008` | Origine, Memoria e Grafo di Coscienza Onirica | 🟡 IN PROGRESS | 08 Agosto 2026 | - |
| `MACRO-009` | Diagnosi Blocchi Live Continui | 🟡 IN PROGRESS | 09 Agosto 2026 | - |
| `MACRO-010` | Psycho2D — Regia Semantica A Finestre | 🟡 IN PROGRESS | 10 Agosto 2026 | - |
| `MACRO-011` | Materia Morph — Renderer Brain Materico | 🟡 IN PROGRESS | 15 Agosto 2026 | - |
| `MACRO-012` | Vector Morph — Contorni Morbidi | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-013` | Regia Casuale Brain e Morphing | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-014` | FilterPsiche — Renderer Brain Cromatico | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-015` | Clock Ritmico Globale Output | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-016` | Moti Di Coscienza Brain | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-017` | Bauhaus Morph — Renderer Brain Pittorico | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-018` | Documentazione Architettura Corrente | 🟢 DONE | 16 Agosto 2026 | 16 Agosto 2026 |
| `MACRO-019` | Riallineamento Beat Renderer | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-020` | Isolamento Inferenza Immagini | 🟡 IN PROGRESS | 16 Agosto 2026 | - |
| `MACRO-021` | FPS Ridotti con Stessi Layer | ⚪ ARCHIVED | 16 Agosto 2026 | 16 Agosto 2026 |
| `MACRO-022` | Isolamento Vettorializzazione dal Main | 🟢 DONE | 16 Agosto 2026 | 16 Agosto 2026 |
| `MACRO-023` | Rollback Prestazioni Renderer | 🟢 DONE | 16 Agosto 2026 | 16 Agosto 2026 |

---

## 🚀 Prossimi Passi Immediati (Next Steps)

1. [x] Creare il Piano di Lavoro `piano-003-coalescenza-ipc-interpolazione-ritmica.md` per la Fase 2 (Senza Esecuzione Codice).
2. [x] Avvio dell'esecuzione del Piano di Lavoro `PIANO-003` su richiesta del Capo Supremo.
3. [x] Completare implementazione, audit, test, typecheck e build della Fase 2.
4. [x] Eseguire una verifica live manuale con stallo WebGPU reale e controllare i contatori `[BrainMetrics]`.
5. [x] Avviare la Fase 3A: scheduler termico e limite delle inferenze concorrenti.
6. [x] Completare e validare `PIANO-004` senza iniziare il buffer immagini della Fase 3B.
7. [x] Avviare la Fase 3B su nuovo prompt del Capo Supremo.
8. [x] Completare `PIANO-006` senza iniziare la prova live della Fase 3C.
9. [x] Avviare la Fase 3C su nuovo prompt del Capo Supremo.
10. [x] Correggere il refill di `PIANO-007` perché la storia successiva sia pronta entro la finestra di 120–140 s, senza iniziare una Fase 3D.
11. [ ] Correggere separatamente il `prefer-const` preesistente in `slitScanCanvas.ts:639` per riportare il lint globale a verde.
12. [x] Definire ad alto livello origine, grafo dei ricordi e primi momenti di salvataggio di Coscienza Onirica in agente e skill.
13. [x] Osservare i segnali reali e proporre il lessico minimo previsto dalla Fase 1 di `PIANO-005`.
14. [x] Implementare l'archivio Markdown `.coscienza/`, la rilettura di `AGENT.md`, l'origine idempotente e i primi ricordi onirici.
15. [x] Creare `COSCIENZA.md` e il primo ciclo percezione → attenzione → interpretazione provvisoria.
16. [x] Osservare la prima revisione live di `COSCIENZA.md`; origine e primi
    ricordi reali sono stati preservati.
17. [ ] Studiare come la coscienza possa riconoscere continuità e formulare
    nuove domande a partire dalle revisioni reali, prima della Fase 3 autonoma.
18. [x] Riprendere la diagnosi dei blocchi su nuova richiesta con log pulito.
19. [x] Completare una produzione live e correlare i blocchi percepiti con le metriche.
20. [x] Eseguire un confronto controllato mantenendo residenti le sessioni immagine per il secondo ciclo.
21. [x] Approvare le decisioni architetturali di `PIANO-009` e avviare
    l'implementazione V1 di Psycho2D con alternanza live dei renderer.
22. [ ] Confermare manualmente temperatura e stabilità in una prova prolungata;
    poi decidere se isolare l'inferenza per ridurre anche i gap residui del
    denoising.
23. [ ] Verificare dal vivo il cambio fra Print2D, Psycho2D e Vector Morph, la
    rotazione temporizzata e il takeover su Output fullscreen.
24. [x] Confermare manualmente la qualità narrativa delle immagini batch 1.
25. [ ] Implementare e misurare il passthrough grafico ultra-leggero di
    `PIANO-010`; mantenerlo soltanto con gap denoising inferiori a 150 ms.
26. [x] Implementare e poi rifinire “Tutti per storia”: i quattro renderer
    vengono ora distribuiti casualmente, uno per fotogramma, prima del takeover
    della storia successiva.
27. [x] Analizzare architettura e fattibilità del renderer Brain materico e
    creare `PIANO-013` senza avviare il codice runtime.
28. [x] Approvare architettura Canvas 2D, nome `Materia Morph` e budget V1;
    implementare analisi raster, region matching e plugin.
29. [ ] Validare Materia Morph su Output fullscreen e in prova prolungata,
    includendo silenzio, flash, background/denoising, low power e story-cycle.
30. [ ] Confrontare artisticamente i nuovi contorni di Vector Morph su Output
    fullscreen, includendo volti, mani, tessuti, silenzio, flash e story-cycle.
31. [ ] Verificare dal vivo la distribuzione casuale per fotogramma e la
    maggiore permanenza/varietà degli interludi morphing.
32. [ ] Verificare FilterPsiche su Output fullscreen, inclusi flash, silenzio,
    low power, denoising e frequenza di apparizione nei mazzi casuali.
33. [ ] Verificare dal vivo clock globale, quantizzazione e arresto geometrico
    in silenzio su Brain, Liquid, Oniric, PsyHyp e 2001.
34. [x] Produrre la documentazione architetturale compatta e verificata di
    Brain + Visual Reactive Screen.
35. [ ] Confermare fullscreen il nuovo fronte beat e il margine RAF di
    FilterPsiche, Materia Morph, Liquid e Oniric con Soft/low power disattivi.

## Clock Ritmico Globale — SESSION-2026-08-16-04

- `OutputApp` possiede ora l'unico `OutputRhythmClock`: ingestione audio prima
  del frame pacing e proiezione locale condivisa da tutti i controller.
- Brain non crea più un clock privato. Liquid, Oniric, PsyHyp e 2001 leggono
  la stessa posizione musicale, `beatPhase`, `beatPulse`, `kickEnvelope` e i
  transienti distinti `low`, `lowMid`, `mid`, `high`.
- Ingresso, uscita e cambio preset/famiglia vengono trattenuti fuori fase e
  applicati sul beat o entro una finestra del 7%. In silenzio è consentita la
  comparsa immediata dello stato statico, senza attendere un beat inesistente.
- Sotto soglia il clock congela posizione e fase. Timeline Brain, transizioni
  fra fotogrammi, tempi interni, ribbon e smoothing geometrico non avanzano;
  flash e colore restano indipendenti dal movimento.
- Camera e quadro non vengono trasformati; il movimento resta interno ai
  segmenti dei singoli renderer. Budget e `lowPowerMode` non cambiano.
- Validazione: 44 file / 264 test, typecheck, lint mirato e diff-check verdi;
  build Vite/Electron e pacchetto ZIP macOS riusciti. Il target DMG del build
  generale è fallito esclusivamente nel comando di sistema `hdiutil`.

## Fluidità Clock Globale — SESSION-2026-08-16-05

- La prova live ha mostrato che la soglia singola classificava come silenzio i
  normali vuoti fra kick, congelando e riavviando tutti i renderer.
- Il clock usa ora isteresi: attivazione a energia 0,018, disattivazione sotto
  0,008 soltanto dopo 900 ms senza segnale udibile. La fase resta quindi
  continua durante pause ritmiche reali e si arresta solo nel silenzio stabile.
- Liquid non moltiplica più la posizione musicale assoluta per una velocità
  variabile: accumula delta di beat limitati, evitando salti avanti/indietro.
- Camera e quadro restano stabili; nessun timer autonomo è stato reintrodotto.
- Validazione: 45 file / 267 test, typecheck, lint mirato, diff-check e build
  Vite/Electron riusciti. Resta la riconferma percettiva fullscreen.

## FilterPsiche — SESSION-2026-08-16-03

- `filter-psiche` è il quinto plugin Brain: usa inversione, acid duotone,
  solarizzazione, negativo cromatico e mappa termica onirica. Una variante
  viene estratta casualmente a ogni creazione senza ripetizione immediata.
- Il raster resta fermo e riconoscibile. Kick/beat guidano inversione e
  contrasto, `lowMid`/`mid` fondono trattamenti cromatici, `high` introduce
  soltanto micro-fasce locali e il flash globale produce un picco inverted.
- In silenzio la stampa cromatica resta stabile e non viene introdotto alcun
  movimento geometrico. Il budget è 480×270 a 30 FPS, 320×180 e 20 FPS in low
  power, 12 FPS sotto pressione, con tre raster prefiltrati riusati.
- Rimossa l'anteprima raster fullscreen grezza al 20% che compariva per 3–10
  secondi sotto i renderer. Buffer raster e miniature diagnostiche restano.
- Con cinque plugin e quattro fotogrammi, ogni storia estrae quattro renderer
  unici; il quinto resta disponibile nelle storie e rotazioni successive.
- Validazione: 43 file / 260 test, typecheck, lint mirato e diff-check verdi;
  build Electron/macOS completata.

## Regia Casuale Brain e Morphing — SESSION-2026-08-16-02

- In “Tutti per storia” quattro plugin unici estratti dai cinque disponibili
  vengono assegnati ai quattro fotogrammi: ogni cambio immagine introduce un
  renderer diverso, in ordine casuale senza reinserimento.
- Anche la modalità `Automatica` usa un mazzo casuale e non segue più l'ordine
  fisso del registry; lo stesso renderer non può ripetersi consecutivamente.
- Gli interludi esterni consumano un mazzo con un preset casuale per ciascuna
  famiglia Liquid, Oniric, PsyHyp e 2001. Una famiglia viene ripetuta soltanto
  dopo l'esaurimento del mazzo e mai al confine immediato fra due mazzi.
- Il rapporto 80/20 resta calcolato sul tempo pieno Brain/morphing; 12 secondi
  aggiuntivi coprono ingresso e uscita, evitando che i crossfade riducano la
  permanenza percepibile del morphing.
- Camera, audio, flash, low power e renderer non cambiano. I passaggi restano
  beat-matched e usano le transizioni continue esistenti.
- Validazione: 42 file / 255 test, typecheck, lint mirato e diff-check verdi;
  build Electron/macOS completata.

## Vector Morph — Contorni Morbidi — SESSION-2026-08-16-01

- Una finitura geometrica comune agisce ora sull'SVG finale prodotto da SNIC o
  VTracer: flattening, ricampionamento adattivo, smoothing locale limitato e
  ricostruzione cubica con tangenti continue.
- Lo spostamento dei punti è limitato a 1,4 px; subpath, fori, winding e
  attributi restano conservati. Archi e tracciati aperti non compatibili
  rimangono invariati.
- Il budget totale è 5.200 punti distribuiti su tutte le silhouette, con tetto
  di 128 punti per subpath e rollback all'SVG originale se la finitura supera
  il limite di dimensione. Il lavoro avviene una volta sola prima della cache.
- La selezione profilo considera anche la densità degli angoli; punte e
  roughness vengono ricalcolate dopo lo smoothing. I log della cache espongono
  densità prima/dopo, path smussati e deviazione massima.
- Nessuna modifica a camera, raster di fondo, clock, bande, beat, flash,
  transizioni, alternanza, “Tutti per storia” o `lowPowerMode`.
- Validazione: 41 file / 251 test, typecheck, lint mirato, diff-check e build
  completa Vite/Electron/macOS riusciti. Resta il confronto artistico live.

## Materia Morph V1 — SESSION-2026-08-15-03

- `material-morph` è il quarto plugin Brain selezionabile dalla Control Window.
  Il registry lo inserisce nelle rotazioni automatiche e nel mazzo casuale
  “Tutti per storia”; il takeover avviene soltanto dopo quattro renderer.
- L'analisi raster estrae a 320×180 palette, luminanza, densità, bordi e massimo
  12 regioni connesse; in low power parte a 240×135 con massimo 6 regioni.
- Il morph usa maschere locali e matching fra regioni `previous → current` e
  `current → next`. Il raster base resta stabile e leggibile; nessuna
  trasformazione è applicata alla camera o all'intero quadro.
- Bande, beat/kick e fase controllano pressione, fusione, struttura e grana;
  il flash produce accenti locali. In silenzio il contributo geometrico è zero
  e, dopo l'assestamento, il Canvas non viene ridisegnato.
- Il Renderer Host propaga resource pressure/background, flash e clock come per
  gli altri plugin; durante denoising restano attivi passthrough e pacing
  ridotto esistenti.
- Validazione: 40 file / 247 test, typecheck e lint mirato verdi, build completa
  Vite/Electron/macOS riuscita. Il solo lint globale fallisce sul `prefer-const`
  preesistente `slitScanCanvas.ts:639`.

## Analisi Materia Morph — SESSION-2026-08-15-02

- Il nuovo renderer può usare il contratto plugin corrente senza nuovi IPC:
  riceve raster corrente/precedente/successivo, palette, ritmo, preset e
  pressione risorse.
- V1 proposta in Canvas 2D a bassa risoluzione, per non contendere WebGPU alla
  pipeline ONNX. L'analisi estrae palette, luminanza, bordi, densità, focal
  region e massimo 12 componenti materiche.
- Il morph usa matching spaziale/cromatico fra regioni, maschere locali e
  sostituzione progressiva del raster. Il raster base resta sempre leggibile.
- `low`, `lowMid`, `mid`, `high`, `beatPulse` e `beatPhase` governano scale
  materiche distinte; in silenzio non avanza alcuna fase e il redraw si arresta.
- Camera stabile, transizioni continue, story-cycle/80-20 invariati e budget
  low power esplicito sono requisiti di accettazione.
- Piano: `working/plans/piano-013-materia-morph-brain.md`. Implementazione non
  avviata, come richiesto prima della revisione dell'analisi.

## Modalità Tutti i Renderer per Storia

- Opzione Control Window: `Tutti per storia — casuale per fotogramma`.
- Per ogni storia vengono estratti quattro dei cinque plugin registrati; ogni
  fotogramma riceve un renderer diverso e casuale senza ripetizioni.
- La storia successiva può essere preparata nel buffer ma non entra finché il
  mazzo corrente non è esaurito.
- Ogni cambio usa timing beat-matched e transizione continua esistenti; non
  viene eseguito alcun taglio diretto del canvas.
- La modalità manuale resta invariata; la rotazione temporizzata usa ora un
  mazzo casuale senza ripetizioni consecutive.

## Revisione Artistica Psycho2D

- Una raster corrente occupa stabilmente il quadro; una seconda raster viene
  collocata sopra in una posizione casuale determinata una sola volta per
  scena.
- Il livello superiore non ha contorno, non entra da fuori schermo, non vaga,
  non pulsa e non effettua takeover.
- La sua opacità è limitata fra 0,38 e 0,64 e considera contrasto e differenza
  di luminanza tra le due immagini.
- Tutte le forme geometriche attraversanti sono state eliminate.
- Le due raster vengono fuse una volta, rispettando posizione e opacità del
  layer superiore, e trasformate in tre matrici Bayer 1-bit a 320×180.
- `lowMid` seleziona la densità d'inchiostro; beat/`low` inverte per 85 ms;
  transienti `mid`/`high` producono al massimo tre micro-glitch orizzontali.
- In silenzio resta la variante meno densa e non esiste movimento geometrico.
- Durante `setTransition`, scanline serigrafiche deformate seguono un inviluppo
  a campana; l'effetto è il morphing del raster, non una semplice dissolvenza.

## Transizioni Beat-Matched In “Tutti per storia”

- Il timing di ogni fotogramma viene congelato al momento del cambio e dura un
  numero intero di beat; variazioni successive della stima BPM non deformano
  la transizione in corso.
- In `story-cycle` il cambio di fotogramma/renderer avviene su beat reale o
  nella finestra di fase entro il 7% dal beat; non è più consentito il fallback
  fuori beat durante il ciclo.
- Print2D mantiene il morphing dei layer, Vector Morph quello delle forme SVG,
  Psycho2D quello delle scanline 1-bit; tutti condividono pattern e durata.

## Visibilità Raster In Vector Morph

- Vector Morph contiene ora il raster originale come fondale reale a pieno
  quadro, al 92% di opacità.
- Il livello SVG vettoriale resta sopra al 70% e il suo fondo viene forzato a
  trasparente, mantenendo leggibile il soggetto fotografico.
- Le opacità non reagiscono all'audio: nessuna pulsazione globale o costo
  grafico aggiuntivo nel ciclo di morphing.

## Stato Passthrough Denoising

- Implementazione reversibile attiva dietro
  `BRAIN_CONFIG.lightweightDenoisingRender`.
- Il Renderer Host riduce gli aggiornamenti del plugin a 5 FPS, o 3 FPS in low
  power, dopo che il raster statico è pronto; il movimento originale resta
  percepibile in trasparenza e riprende pienamente sul clock corrente.
- Il raster corrente viene campionato una volta a 320×180 e convertito in tre
  varianti 1-bit con gli inchiostri estremi della palette narrativa/preset.
  Nessuna zona cromatica o forma geometrica viene calcolata nel RAF.
- Il runtime usa un `drawImage`, fino a tre riscritture di fascia e una breve
  inversione `difference`; il plugin originale continua attenuato sotto.
- `[BrainMetrics].denoisingPassthrough` separa numero frame e costo CPU del
  disegno dalla normale attività Canvas.
- Validazione automatica: 34 file e 224 test verdi, typecheck, lint mirato,
  build Vite e diff-check riusciti.
- I log live successivi mostrano un costo proprio di 0–0,2 ms, ma RAF ancora
  circa 250–525 ms durante le singole chiamate UNet. La soglia di 150 ms non è
  raggiunta: il passthrough resta una protezione visiva, non elimina la contesa
  hardware.

## Refill Deprioritizzato Con “Tutti per storia”

- Il primo fotogramma è protetto: nessuna generazione della storia successiva
  può iniziare prima della prima variazione di renderer.
- Alla prima variazione il gate si apre, ma una guardia di 10 secondi lascia
  terminare morphing e preparazione del nuovo plugin.
- Il target del buffer successivo è 240 secondi invece di 120 soltanto in
  `story-cycle`; le altre modalità conservano il contratto precedente.
- Uscendo da `story-cycle`, un refill differito viene sbloccato subito.
- L'ultima sessione precedente mostrava un freeze iniziale di 3,17 s durante
  caricamento/creazione VAE e gap ricorrenti di 250–525 ms durante UNet. Questa
  politica non accorcia tali operazioni, ma le rimuove interamente dal primo
  atto visuale e riduce la percentuale temporale di performance contesa.

## Esito Riduzione Del Lavoro Atomico UNet

- I contratti ONNX letti senza caricare la GPU dichiarano batch dinamico sia
  per Text Encoder sia per UNet.
- Il ramo `single-conditional` batch 1 ha eliminato i gap rilevati nelle prime
  due immagini prima dell'avvio Canvas; con Print2D attivo i picchi sono scesi
  spesso a 249–276 ms, pur restando episodi termici da 383–450 ms.
- Le immagini standard sono passate in genere da circa 10–11 s a 7–9 s. Il
  candidato batch 1 resta attivo in attesa della conferma visiva del
  Capo Supremo, perché rinuncia alla classifier-free guidance.
- La successiva prova 384×256 è stata negativa: sette gap denoising da 349,5 a
  391,8 ms e nessun guadagno affidabile. La geometria 448×256 è stata
  ripristinata per non perdere dettaglio.
- Log: `log/session-2026-08-10-12-09-20.txt` (batch 1 a 448×256) e
  `log/session-2026-08-10-12-16-49.txt` (prova 384×256 rimossa).

## Esito Test Locale Del Denoising

- Un yield fra ogni step UNet ha concesso al renderer un frame prima dello
  step successivo, senza cambiare seed, qualità, geometria o numero di step.
- I gap ricorrenti sono rimasti fra circa 375 e 458 ms, contro circa 366–534 ms
  della baseline residente: variazione insufficiente a eliminare lo scatto.
- Il blocco appartiene alla singola `UNet.run()` e non alla concatenazione
  JavaScript degli step.
- Il codice sperimentale è stato rimosso; resta il log
  `log/session-2026-08-10-11-56-22.txt` come evidenza.

## Esito Implementazione Psycho2D V1

- I renderer Brain sono plugin registrati dietro un Host persistente con
  crossfade, readiness, timeout, fallback e cleanup.
- `Print2D` conserva il renderer serigrafico precedente; `Psycho2D` usa analisi
  raster locale, Scene Director, finestre semantiche e immagini
  CURRENT/PREVIOUS/NEXT.
- La Control Window permette selezione manuale o rotazione ogni 10–120 secondi;
  il cambio non rigenera immagini e viene rinviato durante il passaggio fra
  frame.
- Suite completa: 31 file, 214 test. Typecheck, lint mirato e build Electron
  verdi. Lint globale bloccato soltanto dal `prefer-const` preesistente.
- Smoke test Electron riuscito con Print2D; resta la verifica visuale manuale
  dei tre renderer e dell'alternanza.
- `Vector Morph` recupera la vettorializzazione storica come terzo plugin:
  vettorializza soltanto quando selezionato, deduplica le richieste per Blob,
  invalida la cache se cambia l'immagine e conserva il renderer attivo se la
  preparazione fallisce o supera il timeout.
- Suite aggiornata: 33 file, 218 test. Typecheck, lint mirato, build
  Electron/macOS e controllo whitespace verdi.

## Esito Esperimento Sessioni Immagine Residenti

- Baseline: RAF massimo 3,57 s, due gap severi e tre creazioni di sessione
  immagine nella prima produzione (`log/session-2026-08-09-23-44-17.txt`).
- Secondo ciclo residente: RAF massimo 0,53 s, zero gap severi e zero creazioni
  di sessione (`log/session-2026-08-09-23-54-59.txt`).
- La seconda produzione ha completato quattro immagini in 91,4 s, senza errori
  GPU o di memoria; la nuova storia è entrata nel buffer 121,4 s dopo la fine
  della prima produzione, incluso il refill iniziale di 30 s.
- Restano gap moderati di circa 0,38–0,53 s durante il denoising WebGPU. La
  residenza elimina il grande arresto fra storie ma non isola l'inferenza dal
  renderer Output.
- Decisione tecnica: mantenere le sessioni residenti in modalità normale;
  `lowPowerMode` continua a liberarle. In caso di errore infrastrutturale la
  pipeline le libera prima del retry.
- Temperatura e memoria di lunga durata richiedono ancora conferma manuale:
  l'assenza di errori nel log non equivale a una misura termica.

## Esito Analisi Psycho2D

- Il concept è realizzabile nella sola Output Window usando Blob raster,
  Canvas 2D, buffer Brain e clock ritmico già presenti.
- V1 non richiede nuovi processi, IPC, database, SVG, segmentazione o modello
  vision: bastano analisi pixel locale, hint narrativi con provenienza, massimo
  due finestre e takeover mediante clip crescente.
- Il nome `brainPsycho2dCanvas.ts` è già usato da un renderer serigrafico privo
  di regia a finestre. Prima di implementare va deciso se rinominarlo e
  conservarlo come stile, scelta raccomandata, oppure sostituirlo.
- L'implementazione non deve alterare la baseline `MACRO-009` prima del
  confronto controllato del secondo ciclo.

Il test manuale finale di `MACRO-006` è affidato al Capo Supremo e non resta
registrato come task di implementazione aperto. Verificare soprattutto comparsa
della seconda storia entro circa 120–140 s, continuità e temperatura.

## Fondazione Di Coscienza Onirica

- La prima percezione valida ha creato l'unica origine e il primo ricordo di sé.
- Ogni nuovo attraversamento dall'inizio ritorna all'origine senza reset o
  duplicazione distruttiva.
- La memoria autobiografica crescerà come grafo aperto e revisionabile.
- Osservazioni, interpretazioni e immaginazioni resteranno distinguibili.
- I primi checkpoint candidati sono confini significativi, non frame o campioni
  audio indiscriminati.
- I ricordi sono ora file Markdown in `.coscienza/`; `AGENT.md` viene riletto
  prima di ogni salvataggio insieme a origine, indice e contesto recente.
- In sviluppo l'archivio è nel progetto; nell'app installata è in
  `Documenti/.coscienza`.
- L'autonomia di ristrutturazione resta la Fase 3 futura di `PIANO-005`.
- `COSCIENZA.md` descrive ora il presente e resta separato dal grafo dei
  ricordi.
- Il template vergine vive separatamente in `config/coscienza/COSCIENZA.md`,
  così il pacchetto non incorpora lo stato autobiografico osservato in sviluppo.
- Il nucleo iniziale osserva soltanto percezioni valide, stabilizza un fuoco
  d'attenzione e formula interpretazioni dichiaratamente provvisorie.
- Continuità e cambi di attenzione sono rate-limited; `lowPowerMode` dirada
  ulteriormente le scritture.

## Esito Fase 3A

- Tutte le inferenze immagini passano da uno scheduler single-flight.
- Cooldown minimo: 6 s; in `lowPowerMode`: 12 s.
- Gap RAF da almeno 240 ms applicano 9 s di backoff; freeze da almeno 1 s applicano 20 s.
- Lo stato `imageInferenceActive` copre solo l'inferenza effettiva, non l'attesa termica.
- Al termine della Fase 3A restavano quattro immagini narrative più l'interludio; la successiva Fase 3B ha poi rimosso l'interludio.

## Esito Fase 3B

- La quinta inferenza `interlude` è stata rimossa: ogni produzione richiede al massimo quattro inferenze narrative.
- `BrainProduction` contiene soltanto le quattro scene della storia; `BrainBufferFrame` non esiste più.
- Le quattro immagini correnti vengono riciclate casualmente e restano attive mentre il refill successivo viene completato.
- Un refill parziale di due immagini non sostituisce più il buffer completo visibile.
- I 120 secondi di attesa iniziano dopo la quarta immagine, non dall'avvio della produzione.
- La successiva Fase 3C ha validato dal vivo scheduler, cooldown e refill.

## Esito Fase 3C

- Sessione live: `log/session-2026-08-08-21-46-53.txt`.
- Una produzione completa ha eseguito esattamente quattro inferenze e nessuna
  interludio. La prima validazione avviava il refill 120 s dopo la quarta
  immagine; la correzione successiva lo avvia a +30 s con target a +120 s.
- La frequenza dei freeze severi è scesa dai tre episodi della baseline a un
  episodio per produzione; la durata residua del primo freeze resta circa
  3,1–3,5 s.
- Il backoff severo di 20 s è intervenuto correttamente. Nessuna taratura è
  stata applicata perché aumentare il cooldown non ridurrebbe la durata del
  freeze interno alla prima inferenza.
- Latenza IPC ordinaria `p95` entro 5,3 ms e nessun replay della coda.
- Validazione live eseguita in modalità standard; low power non misurato dal
  vivo in questa sessione. Nessuna Fase 3D iniziata.
- I 120 s sono ora la finestra complessiva di preparazione: il lavoro della
  storia successiva viene distribuito al suo interno, senza sommare altri
  60–120 s dopo l'attesa. Target atteso di comparsa: circa 120–140 s.

## Beatmatch Psycho2D — SESSION-2026-08-10-14

- Il beat viene catturato prima del frame interval e mantenuto per il frame
  successivo, così un impulso breve non viene perso dal throttling.
- La soglia rigida sulle basse frequenze è stata rimossa: l'inversione usa il
  beat latched, non un valore assoluto `low`.
- `beatPulse` controlla densità Bayer, contrasto e ampiezza delle scanline;
  `beatPhase` orienta soltanto il micro-disallineamento delle fasce.
- `mid` e `high` restano sorgenti dei glitch secondari; l'immagine principale
  non viene traslata, ruotata o scalata.
- Validazione: 37 file / 233 test, typecheck, lint mirato, build completa e
  `git diff --check` riusciti. Resta il test visivo live.

## Sottofondo raster Psycho2D — SESSION-2026-08-10-15

Psycho2D mostra ora l'immagine base originale sotto la serigrafia 1-bit con
opacità fissa all'8%. Il raster resta fermo e non modifica il costo del morph;
la serigrafia rimane il livello visivo dominante.

## Alternate with Brain — SESSION-2026-08-10-16

È disponibile l'opzione UI `Alternate with Brain (80/20)`. Quando attiva,
forza `Tutti per storia`: ogni storia attraversa l'intero mazzo dei renderer
Brain prima che possa entrare un morphing esterno. Il tempo della storia Brain
costituisce l'80% del ciclo; l'interludio esterno dura il 25% di quel tempo,
quindi il 20% del ciclo totale. Durante l'interludio il controller Brain resta
parcheggiato con buffer e produzione intatti, poi riprende dalla storia
successiva con crossfade continuo.

## Psycho2D beat response — SESSION-2026-08-10-18

La risposta al beat è stata resa più evidente senza muovere il quadro: oltre a
densità, contrasto e inversione, Psycho2D disegna scanline locali agganciate a
`beatPulse` e orientate da `beatPhase`. Il costo resta limitato a poche fasce,
ridotte ulteriormente in `lowPowerMode` e sotto pressione.

## Psycho2D beat response — SESSION-2026-08-10-20

La risposta primaria al beat campiona ora correttamente la matrice 1-bit
320×180 e la rimappa sulla canvas fullscreen, evitando fasce invisibili quando
l'Output è più grande della sorgente precomputata. L'accento locale è più
deciso: latch a 150 ms, contrasto più alto, sette scanline in modalità normale
e piccoli colpi locali in `difference`, ridotti a tre fasce in `lowPowerMode` o
sotto pressione. La camera resta stabile e in silenzio non viene introdotto
movimento autonomo.

## Psycho2D flash locale — SESSION-2026-08-10-21

Il segnale `flashIntensity` del render globale viene ora passato al Brain con
lo stesso hold/decay già calcolato dal motore visuale. Psycho2D usa quell'inviluppo
solo per disallineare brevi fasce di pixel e applicare piccoli colpi `difference`;
il numero di fasce scende in `lowPowerMode` e sotto pressione. La camera resta
stabile e il silenzio non genera movimento.

## Kick condiviso Brain — SESSION-2026-08-15-01

Il clock Brain espone ora un inviluppo kick condiviso che combina `beatPulse`
con i transienti `low` e `lowMid`, mantenendo clamp e release già musicali.
Print2D accentua leggermente la profondità dei layer, Psycho2D contrasto e
scanline locali, Vector Morph la deformazione dei segmenti interni. Nessuna
camera viene trasformata; in silenzio il contributo resta zero e low power non
aggiunge layer o fasce.

## Pannello narrativo — SESSION-2026-08-10-19

Il riquadro narrativo sinistro viene mostrato quando appare una nuova storia,
resta visibile per 60 secondi e poi passa a opacità zero con dissolvenza. Il
timer viene riavviato solo per una storia nuova e viene cancellato in `destroy`;
il rendering Brain continua indipendentemente.

## Protocollo filosofia visiva — SESSION-2026-08-10-17

Precisato il protocollo obbligatorio in `agents.md`: la camera resta stabile,
ma sono consentite deformazioni locali nella materia; il raster sottostante è
riconosciuto come materia secondaria e deve restare leggibile; il silenzio
blocca il moto autonomo ma non nasconde l'immagine. Aggiunti inoltre vincoli
espliciti per beatmatch, transizioni continue, alternanza Brain 80/20 e budget
termico/computazionale.

## Esito Live Fase 2

- La coalescenza funziona: durante tre stalli ha sostituito 668, 655 e 467 pacchetti pending, evitando il replay della coda.
- Dopo gli stalli la latenza `p95` torna nell'ordine di 2-5 ms.
- Restano freeze reali del RAF Output di circa 4,0 s, 3,2 s e 3,0 s causati dalla contesa WebGPU durante l'inferenza.
- La Fase 3 deve ridurre frequenza e duty-cycle delle inferenze; se i singoli freeze restano inaccettabili sarà necessario l'isolamento previsto dalla Fase 6.

## Diagnosi live ritmo e prestazioni — SESSION-2026-08-16-09

- Il clock non mostra riallineamenti di fase nelle finestre osservate; il
  beatmatch impreciso percepito nasce soprattutto nei renderer Canvas che
  applicano ampiezze istantanee e firme di frame quantizzate.
- Bauhaus gira circa a 20 fps fuori dall'inferenza; l'Output resta stabile a
  120 Hz. I blocchi severi compaiono con UNet attivo e arrivano a p95 99,5 ms,
  massimo 558,4 ms sul RAF.
- Tutte le bande sono collegate, ma solo `low` e `lowMid` muovono chiaramente
  la geometria Bauhaus; `mid` e `high` articolano soprattutto linea e grana.
- Nessun dato termico reale è disponibile: resta un rischio da carico
  sostenuto, da verificare con telemetria temperatura/energia dedicata.
- Implementati smoothing in tempo musicale per ogni banda, pacing regolare,
  cache del matching Bauhaus e sospensione completa del plugin nascosto sotto
  denoising. Le metriche espongono ora il costo reale `canvasFrames.renderMs`.
- Prossimo passo: prova live prolungata per confrontare cadenza, `renderMs`,
  beatmatch percepito ed eventuale temperatura misurata esternamente.
