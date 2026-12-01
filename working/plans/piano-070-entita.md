# Piano di Lavoro: ENTITÀ — nuovo algoritmo di Morphing

> **ID Piano**: `PIANO-070`  
> **Macrotask di Riferimento**: `MACRO-055`  
> **Data Creazione**: 2026-11-28  
> **Stato**: `IN_PROGRESS` — V1 consegnata, collaudo dal vivo da eseguire  
> **Autore/Agente**: Agente AI / Capo Supremo  

---

## 1. Obiettivo del Piano

Realizzare ENTITÀ: da una a tre forme di energia dotate di individualità,
che vagano nello spazio profondo e si muovono attraverso la metamorfosi del
proprio corpo. Il corpo è un reticolo tridimensionale deformabile reso con
punti luminosi.

Fonti: `team/briefs/brief-entita-2026-11-28.md` (brief Visual),
`team/briefs/nota-vicario-entita-2026-11-28.md` (nota del Vicario, che
chiude tutti i punti aperti e dispone l'avvio dello sviluppo).

---

## 2. Prerequisiti e Contesto

- **Collocazione**: brief §9 e nota §1 dicono «nuovo morphing autonomo,
  indipendente da Brain». Nuovo algoritmo del Morphing (`entita`) accanto a
  Dust Veil, Fluid Lattice e Black Panel, con lo stesso contratto
  (`updateState` / `setOpacity` / `destroy`) e lo stesso passaggio (crossfade
  standard più il legame di struttura).
- **Three.js**: accettato dal Capo Supremo il 2026-11-06. Qui serve perché il
  reticolo è tridimensionale, attraversa profondità diverse e la camera è
  prospettica e fissa.
- **Immagine di riferimento**: il brief (§2, §9) la cita come fondante, ma
  all'Ingegneria non è arrivata. La V1 segue il testo: punti luminosi
  ordinati lungo direttrici curve, membrane sottili.
- **Segnali audio (nota §9)**: tutti già esistenti, nessun algoritmo nuovo.
  Bande `low`/`lowMid`/`mid`/`high` dal payload, `beat` e
  `musicalPosition` da `brainRhythm`. Il «regime percettivo» è
  `perceptualPressure` del clock bio-percettivo già calcolato in Output,
  passato con `bioPerceptionSource` come a Brain. Finché il regime è
  `unresolved` si usa la somma delle bande lisciate.
- **File coinvolti**: nuovi `src/renderer/output/entitaEngine.ts` (motore
  puro), `src/renderer/output/entitaMorphingCanvas.ts` (disegno Three.js),
  `src/renderer/output/entitaMorphing.test.ts`. Registrazione in
  `src/shared/types.ts`, `src/shared/morphingRotation.ts`,
  `src/renderer/output/OutputApp.tsx` e
  `src/renderer/control/components/VisualControls.tsx`. Nessuna grammatica
  esistente modificata, nessuna analisi importata da altri renderer.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: ENTITÀ non entra nel mazzo dell'interludio
    80/20, che resta a Oniric e PsyHyp.
  - `DEP-002 — NON COINVOLTO`: nessun contatto con la generazione delle storie.

---

## 3. Regole e Vincoli

- [x] **Check Camera**: camera prospettica immobile (nota §7). Le entità
  traslano, ruotano e si deformano dentro il campo; il quadro non si muove
  mai. Il moto globale riguarda il soggetto, non la camera, ed è disposto
  dalla nota §7: nessuna deroga al Check Camera.
- [x] **Check Materia**: la reattività è nel corpo: contrazione, pieghe,
  torsione, onda di energia, luce per punto.
- [x] **Check Silenzio**: segue la nota §10, che è più specifica della regola
  generale. Nessun beat simulato, nessun colpo, nessuna microattività da
  `high`. Il tempo interno rallenta con inerzia (costante 6 s) fino a 0,05
  battiti/s. La velocità cala fino a una deriva residua di 0,035 unità/s
  (il campo visivo è largo circa 16 unità). L'attività scende con costante
  7 s. Le entità non spariscono e riprendono senza reset (test).
  **Tensione con la regola generale** (`agents.md`: «in silenzio il
  movimento geometrico deve essere quasi nullo»): la nota chiede «lievi
  trasformazioni interne e deriva residua». La V1 le tiene al minimo
  percepibile. Segnalato al Capo Supremo.
- [x] **Check Beatmatch**: il beat contrae il bordo (colpo elastico) e lancia
  l'onda di energia. La fase dell'ondulazione segue `musicalPosition` con una
  correzione morbida. `mid` e `high` restano secondari: `high` agisce solo su
  scintillio e vibrazione locale (1/8 di battito).
- [x] **Check Transizione**: topologia del reticolo fissa, morfologie come
  pesi continui (test: nessun salto fra frame). Le entità entrano ed escono
  solo da fuori campo (test). Il passaggio fra algoritmi resta quello
  standard.
- [x] **Check Costo**: motore misurato in Node a ~1,5 ms per passo con tre
  entità a 34×48 punti, ~0,7 ms a 22×32 (low power). Due draw call, nessuna
  texture, attributi riscritti per frame. 60 fps (30 in low power), DPR ≤ 1,5
  (1 in low power). In low power il reticolo è più rado e i punti più grandi
  (nota §11: stessa identità).
- [x] `lowPowerMode` rispettato; nessun DevTools; nessun debug attivo.
- [x] Autonomia dei renderer: niente analisi o grammatica importata.

---

## 4. Fasi e Checklist

### Fase 1: Archivio e ricognizione
- [x] 1.1 Brief Visual e nota del Vicario archiviati in `team/briefs/`.
- [x] 1.2 Ricognizione del contratto Morphing, della rotazione, del menu e
  dei segnali audio esistenti.

### Fase 2: Motore (`entitaEngine.ts`)
- [x] 2.1 Reticolo a topologia fissa: anelli attorno all'asse e direttrici
  dall'apice al bordo.
- [x] 2.2 Morfologie (nota §4) come pesi continui di una sola geometria:
  membranosa, nastriforme, reticolare, spiraliforme, ripiegata, ramificata,
  asimmetrica. Mai la stessa due volte di seguito; il `mid` accelera la
  migrazione.
- [x] 2.3 Energia finita (nota §5): la contrazione concentra (più luce per
  punto, test), l'espansione rarefà, le creste delle pieghe concentrano,
  l'onda di distensione redistribuisce a somma nulla.
- [x] 2.4 Limiti strutturali (nota §6): estensione effettiva, misurata come
  raggio quadratico medio del reticolo rispetto a quello nominale, sempre in
  [0,4; 1,8] (test). La contrazione chiude e approfondisce la membrana e il
  bordo si stringe più dell'apice: non è un semplice scaling.
- [x] 2.5 Locomozione dalla metamorfosi (nota §7): getto della contrazione
  lungo l'asse, scivolamento col `lowMid`, virate graduali verso una meta
  errante (a volte verso un'altra entità), coda che si piega nelle virate.
  Inerzia e attrito. Senza beat né `lowMid` si sposta molto meno (test).
- [x] 2.6 Composizione da 1 a 3 (nota §2): il numero voluto cambia ogni
  96–192 battiti. Le nuove entrano da fuori campo, chi esce lascia il campo
  prima di essere rimosso (test).
- [x] 2.7 Interazioni (nota §3): orbite temporanee (10–28 battiti, poi pausa
  di 30). Campi energetici che deformano e illuminano il reticolo vicino.
  Nessuna collisione: possono attraversarsi.
- [x] 2.8 Colore (nota §8): un'identità per entità, distante dalle altre, su
  tutto lo spettro. Deriva lenta a battiti. Campata di tinta limitata fra
  apice e bordo (mai arcobaleno). Saturazione non uniforme; l'energia alta
  tende al bianco.
- [x] 2.9 Margini morbidi e rientro: se il campo resta vuoto per 4 s, le
  entità presenti rientrano verso un punto interno casuale; nel silenzio
  derivano a 0,3 unità/s.

### Fase 3: Disegno e registrazione
- [x] 3.1 `entitaMorphingCanvas.ts`: punti additivi con nucleo e alone,
  grandezza e luce dall'energia, attenuazione con la profondità. Filamenti
  lungo direttrici e anelli solo dove la maschera fissa li accende (a
  macchie), con guadagno 0,14 subordinato ai punti.
  `preserveDrawingBuffer` acceso per il legame di struttura dei passaggi.
- [x] 3.2 Tipo `entita`, menu «Algoritmo» («Entità»), preset unico
  `default`, rotazione (peso 0,15), etichetta in Output.

### Fase 4: Verifica
- [x] 4.1 Test del motore (10) e test di copertura della rotazione.
- [x] 4.2 `pnpm typecheck`, `pnpm lint`.
- [x] 4.3 Resa reale in Electron offscreen (procedura FLUID BIND in
  `skills.md`): 90 s a 124 BPM, poi silenzio; `destroy()` rimuove la tela.
  Prima resa: entità troppo veloci e campo spesso vuoto. Corretto con
  spinta del getto più bassa, attrito più alto, margini anticipati,
  profondità minima più lontana e rientro nel campo vuoto.
- [ ] 4.4 Resa nella finestra Output dell'app e `pnpm build`.
- [ ] 4.5 Collaudo del Capo Supremo dal vivo.
- [ ] 4.6 Costo GPU e stabilità su permanenze lunghe, sulla macchina del live.

---

## 4bis. Revisione del Capo Supremo — 2026-11-28

Disposizione: «bellissime ma deve essere più grande, muoversi fluente nello
spazio, vanno bene 2 entità».
- [x] **Due entità**: `ENTITA_MIN_COUNT = ENTITA_MAX_COUNT = 2`. La
  composizione variabile resta nel codice, ferma su 2.
- [x] **Più grandi**: raggio nominale 2,3–3,3 (prima 1,2–2,0). Reticolo
  40×60 (26×38 in low power), punti un poco più grandi. Profondità fra −6 e
  −1 (prima fra −10 e +0,5), così a schermo sono davvero più presenti. Margini
  morbidi in proporzione al corpo: vira prima e resta nel campo.
- [x] **Fluente**: l'impulso del getto si scarica in ~0,8 s invece che in un
  frame. L'attrito è anisotropo: lungo l'asse 0,3/s (scivola a lungo), di
  lato 1,1/s (la traiettoria segue il corpo e curva con lui). Le virate
  accelerano e rallentano con costante 0,9 s. Test nuovo: nessun frame
  cambia la velocità di più del 5% della massima.
- [x] Resa in Electron offscreen rivista; 1021 test (il test DUST VEIL «senza
  stacchi» è instabile solo nella suite completa, già noto, e passa da solo),
  typecheck, lint.

## 5. Scelte V1 da validare al collaudo

- **Silenzio**: quanto restano vive le trasformazioni interne e la deriva
  residua rispetto alla regola generale del Check Silenzio (§3).
- **Membrana**: nella configurazione membranosa una cupola con direttrici
  radiali può ricordare una medusa, che il brief §8 esclude come lettura
  letterale. È transitoria (le morfologie migrano), ma va guardata dal vivo.
- **Filamenti**: quasi invisibili (guadagno 0,14). Si possono alzare dentro
  il limite «subordinati ai punti».
- **Fondo**: come gli altri algoritmi la tela è in `screen` sopra il layer
  colore; con l'`idleColor` scuro di default il fondo resta nero profondo.
- **Rientro nel campo vuoto** (§4, 2.9): non chiesto esplicitamente. Evita
  lunghi tratti di nero quando le entità hanno lasciato i margini, anche
  nel silenzio.
- **Tempi**: composizione (ora ferma su 2) ogni 96–192 battiti, metamorfosi ogni 24–56
  battiti interni, orbite di 10–28 battiti.
