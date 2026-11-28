# Piano di Lavoro: FLUID BIND — primo gate tecnico e percettivo

> **ID Piano**: `PIANO-066`  
> **Macrotask di Riferimento**: `MACRO-051`  
> **Data Creazione**: 2026-11-21  
> **Stato**: `IN_PROGRESS` — prototipo consegnato, collaudo del Capo Supremo da eseguire  
> **Autore/Agente**: Ingegneria (agente AI), su disposizione del Vicario  

Documenti d'origine, archiviati integralmente:

- specifica Visual: `team/briefs/brief-fluid-bind-2026-11-21.md`;
- nota del Vicario all'Ingegneria: `team/briefs/nota-vicario-avvio-fluid-bind-2026-11-21.md`.

---

## 1. 🎯 Obiettivo del Piano

Primo gate della nota del Vicario (§2, §7): su un raster reale, poche regioni
significative, punti di attacco stabili, una connessione materiale fra due
regioni, bordi e masse che reagiscono, movimento guidato dalla musica,
quiete progressiva nel silenzio con la configurazione conservata.

Fuori perimetro (nota del Vicario §2, §8): le varianti SOFT, VEIN, MELT, TOPO
e PRESSURE e gli affinamenti percettivi. Vengono dopo il gate.

---

## 2. 📋 Prerequisiti e Contesto

- **File / Moduli Coinvolti**:
  - `src/renderer/output/brain/brainFluidBindCanvas.ts` (nuovo) e test;
  - `src/shared/types.ts` (id `fluid-bind`);
  - `src/renderer/output/brain/brainRendererRegistry.ts` (registrazione);
  - `src/renderer/output/brain/brainRendererSelector.ts` (esclusione dalla
    selezione automatica, vedi §6.2);
  - `src/renderer/control/components/VisualControls.tsx` (voce manuale);
  - `src/renderer/output/OutputApp.tsx` (etichetta di debug);
  - test di registro e selettore.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: nuovo renderer, nessun rapporto con
    l'alternanza 80/20.
  - `DEP-002 — NON COINVOLTO`: nessun rapporto con storie, Qwen o Visual Plan.
- **Divieto di sovrastrutturazione** (verifica fatta prima di scrivere
  codice): nessun segnale audio nuovo. `brainRhythm` dà già beat
  (`beatIndex`, `calculateRhythmicAccent`), transienti per banda e silenzio
  (`rhythm.active`); lo stato bio-percettivo dà pressione e regime.

---

## 3. ⚠️ Regole e Vincoli di Sviluppo (da `agents.md`)

- [x] Nessuna regola di main/preload toccata (`backgroundThrottling`,
  microfono, DevTools): modifiche solo nel renderer.
- [x] Audit dei deprecati fatto prima del piano.
- [x] `lowPowerMode` supportato: 320×180, 2 legami, timbri più radi,
  20 fps, meno scariche.
- [x] Autonomia dei renderer: segmentazione, salienza, legami e tarature
  vivono solo in `brainFluidBindCanvas.ts`. Nessun import di
  `analyzeMaterialPixels`, di CUT-OUT, DELIQUESCENCE o Dream-Segmentation.
  Condivisi solo contratto plugin, `brainRhythm`,
  `brainBioLocalMotionScale`, `brainLog`, `brainPerformanceMetrics`.

Protocollo di Verifica Filosofia Visiva:

1. **Camera** — il raster di base è disegnato fermo, mai trasformato. Il moto
   sta nei ponti e nei loro attacchi. Nessuna deroga chiesta (specifica §34).
2. **Materia** — il ponte è fatto di toppe dei pixel delle due regioni,
   ritagliate all'attacco. Nessun colore estraneo al raster: accensioni e
   scariche usano i colori delle regioni schiariti. Regioni e legami
   verificabili in `data-fluid-bind-regions` / `data-fluid-bind-bonds` e nel
   log `Fluid Bind preparato` (specifica §35).
3. **Silenzio** — nessuna nascita, crescita, tensione né inviluppo lento;
   gli inviluppi brevi decadono, l'impulso già partito finisce (nota §4);
   poi nessun ridisegno. Misurato: fotogrammi identici da ~2 s dopo la fine
   dell'audio, legame conservato.
4. **Beatmatch** — eventi letti a ogni `update`, prima del pacing; impulso
   solo su cambio reale di `beatIndex` con accento ≥ 0,25; un colpo = un
   impulso su un legame; `beatPhase` non muove nulla.
5. **Transizione** — ingresso: bordo che si attiva → punte che avanzano →
   ponte chiuso. Uscita: i ponti si assottigliano con l'opacità del
   crossfade dell'host (`setOpacity`), poi resta il raster.
6. **Alternanza** — non toccata.
7. **Costo** — preparazione una volta per raster (cache su `Blob`); a runtime
   solo `drawImage` di toppe già pronte; nessun ridisegno se nulla cambia.

---

## 4. 🛠️ Fasi di Implementazione e Checklist Task

### Fase 1: Ricognizione
- [x] Contratto plugin, CUT-OUT come esempio recente, skill "Creare un
  renderer", `brainRhythm`, stato bio-percettivo.
- [x] Componenti riutilizzabili (§5.1).

### Fase 2: Prototipo
- [x] Analisi in casa: griglia 80×45, k-means a 8 colori, regioni connesse,
  salienza; scarto di fondo (≥ 2 lati del quadro), strisce (allungamento
  > 5), regioni minuscole o enormi.
- [x] Legami: vuoto da attraversare (4,5 celle – 32% della larghezza),
  nessun bordo netto lungo il tragitto, salienza, affinità cromatica
  moderata, ≤ 2 legami per regione, nessun incrocio, ≤ 3 legami (2 in low
  power).
- [x] Materia del ponte: toppe timbrate lungo una spina curva, colore che
  migra A→B, piena agli attacchi, collo al centro.
- [x] Reazione delle regioni: protrusione del bordo verso l'altra, gonfiore
  all'arrivo dell'impulso, contrazione alla partenza.
- [x] Audio: low → spessore/collo; lowMid → crescita e nascita dei legami;
  beat → impulso su un legame; mid → nervosismo della membrana che si
  assesta; high → accensione e scariche contenute; pressione → tensione e
  densità.
- [x] Memoria fuori istanza (`WeakMap` sul raster): una nuova istanza riprende
  i legami dov'erano.
- [x] Registrazione: solo selezione manuale (§6.2).

### Fase 3: Verifica
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run` (957 verdi, 23
  nuovi per FLUID BIND, 1 nuovo nel selettore), `vite build`.
- [x] Analisi su 24 raster reali di `dream-images/` con anteprime.
- [x] Resa reale del controller in Electron (finestra fuori schermo) su
  raster reali, audio simulato a 120 BPM poi silenzio, normale e low power.
- [ ] Collaudo a schermo del Capo Supremo (selezione manuale «Fluid Bind»).

### Fase 4: Primo riscontro del Capo Supremo (2026-11-21)

Testo del riscontro, integrale: *«flud bind il fluido non deve replicare dei
patern della figura che allunga inolter molte più parti devono muoversi
all'unisono e con tempi diversi molt più parti»*.

Lettura dell'Ingegneria (interpretazione, da confermare al collaudo): (a) il
ponte timbrava toppe di pixel della regione e quindi ne ripeteva il disegno
allungato; (b) troppo poche parti in moto, e una sola alla volta (un colpo
= un legame).

- [x] Materia senza pattern: goccia sfumata a tinta piena nel colore medio
  dei pixel della regione attorno all'attacco (`localRegionColor`,
  `buildSprite`); nessun pixel copiato. Un primo sprite con nucleo
  schiarito lasciava una riga chiara su ogni filamento e un "occhio" agli
  attacchi: tolto.
- [x] Fascio: ogni legame è fino a 5 filamenti (3 in low power o sotto
  pressione), ciascuno con il proprio attacco sul bordo affacciato
  (`planFluidBindStrands`). Stesso vincolo del legame (nessun bordo netto
  sul tragitto), nessun duplicato, nessun incrocio; un capo in comune è
  ammesso (ventaglio da una regione piccola). Su 24 raster: 162 filamenti
  su 240 possibili (101 con il vincolo su un solo capo).
- [x] Ventaglio: le curve dei filamenti secondari sono attratte dal collo
  del principale (`HUB_PULL` 0,75) e i secondari sono più sottili.
  Paralleli si leggevano come righe di velocità; con lo stesso spessore il
  fascio si chiudeva in un braccio pieno.
- [x] All'unisono con tempi diversi: un colpo (o un lowMid che non fa
  nascere un legame) fa partire un impulso su TUTTI i filamenti di TUTTI i
  legami chiusi nello stesso istante; ogni filamento parte dopo un ritardo
  proprio (fino a mezzo battito) e viaggia con una durata propria
  (0,75–1,3 ×), deterministici per filamento. Anche la crescita dei
  secondari arriva dopo, ma tutti chiudono insieme
  (`fluidBindStrandGrowth`). Ogni attacco ha la sua protrusione, gonfiore
  e contrazione.
- [x] Legami: massimo da 3 a 5 (da 2 a 3 in low power), fino a 3 per
  regione, 10 regioni candidate invece di 8. Vedi §6.2 punto 6.

---

## 5. Consegna dell'Ingegneria (nota del Vicario §8)

### 5.1 Ricognizione delle componenti riutilizzabili

**Fatto verificato**: un'analisi di regioni, contorni e salienza esiste in
più renderer (`analyzeMaterialPixels`, `segmentCutOutElements`,
`extractDeliquescenceColorZones`), ma è grammatica di quei renderer. Per
`agents.md` (Autonomia Dei Renderer) non si importa; FLUID BIND ha la sua
analisi, simile per tecnica a CUT-OUT (gruppi di colore su griglia, regioni
connesse), tarata solo per sé. Riusata invece l'infrastruttura condivisa:
contratto plugin, crossfade e rete di sicurezza dell'host, `brainRhythm`,
`brainBioLocalMotionScale`, metriche e log.

### 5.2 Implementazione minima

Vedi Fase 2. Scelte tecniche dell'Ingegneria (nota §9), non decisioni
percettive:

- ponte come timbratura lungo una curva quadratica, non come tratto
  disegnato: prima toppe di pixel del raster, dal riscontro del Capo
  Supremo (Fase 4) gocce a tinta piena nel colore locale della regione,
  in fasci di filamenti a ventaglio. La prima resa aveva un'ombra a poligono: i capi
  avevano spigoli a cono, tolta. Un riflesso fisso si leggeva come una
  linea: ora esiste solo con gli high;
- arrivo dell'impulso: con gonfiore e colore trasportato più forti si
  leggeva come una palla sfocata (blob); ridotti;
- un ponte che passava sopra una testa la copriva: ora un legame non nasce
  se fra i due attacchi c'è un bordo netto.

### 5.3 Stima qualitativa del costo GPU

**Fatto misurato** (Electron fuori schermo, Mac di sviluppo): `update()` costa
in media 0,01–0,02 ms di CPU, al massimo 0,5 ms nei fotogrammi ridisegnati.
Con i fasci (Fase 4): media 0,04–0,21 ms, massimo 1,6–3,0 ms (un picco
isolato di 10,7 ms su un raster, non ripetuto); low power media
0,03–0,04 ms;
ridisegni ≤ 30/s (20/s in low power o sotto pressione), solo quando lo
stato cambia (circa 1 chiamata su 6 con musica, nessuna in silenzio).
**Limite della misura**: il tempo CPU non misura il lavoro GPU, che Chromium
esegue in differita. **Stima**: per ridisegno, un `drawImage` del raster più
circa 100–300 `drawImage` di toppe piccole su una tela 480×270 (320×180 in
low power), scalata dal CSS. Con i fasci (Fase 4) il numero cresce di
circa 3–5 volte, con sprite 32×32 riusati: stima dell'Ingegneria
500–1500 `drawImage` per ridisegno a 5 legami pieni, metà in low power. Ordine di grandezza simile a CUT-OUT, molto
sotto i renderer ad analisi multi-sorgente. Preparazione: una volta per
raster, a risoluzione ridotta sotto pressione, come CUT-OUT.

### 5.4 Test tecnici

- movimento: crescita più rapida con lowMid; un colpo = un impulso su tutti
  i filamenti dei legami chiusi, il principale parte subito e gli altri
  dopo il proprio ritardo; mid/high inviluppi brevi;
- fascio: più filamenti per legame, attacchi distinti sui bordi affacciati,
  tempi diversi, deterministico;
- silenzio: nessuna nascita/crescita; inviluppi e impulsi si fermano; nessun
  ridisegno dopo l'assestamento (anche nel test d'integrazione);
- persistenza: crescita conservata nel silenzio; nuova istanza sullo stesso
  raster riprende il legame;
- transizione: crescita dal bordo (`fluidBindReach`), assottigliamento con
  l'opacità; il crossfade resta dell'host;
- analisi: due masse legate attraverso il vuoto; nessun legame oltre un
  ostacolo, fra masse quasi a contatto, su raster uniforme, su strisce.

### 5.5 Limiti (segnalazione esplicita)

**Fatti misurati su 24 raster** (primo giro; `dream-images/` è stata poi
ricambiata dall'app: sul nuovo campione di 24, con 5 legami massimi, 16
raster hanno legami e 8 no):

- 10 raster su 24 non hanno nessun legame possibile (14 ne hanno da 1 a 3):
  scene scure e poco contrastate, o senza due masse separate da un vuoto
  senza bordi. È il prezzo dei due vincoli che tolgono ponti sopra gli
  oggetti e ponti troppo corti; allentarli li riporterebbe. Il
  renderer dichiara `hasFailed()` e la rete di sicurezza dell'host
  sostituisce.
- Le silhouette scure su fondo scuro si fondono col fondo e non diventano
  poli (stesso limite della segmentazione per colore di CUT-OUT).
- Il tragitto "senza bordi netti" lascia passare zone lisce di un corpo: in
  2 raster su 24 un legame attraversa una sfumatura di pelle o un cuscino.
  Distinguere figura e fondo richiederebbe un'analisi che oggi non esiste
  in FLUID BIND.

**Interpretazioni dell'Ingegneria, da confermare al collaudo**:

- a 480×270 scalato a schermo il ponte è morbido, sfocato: si legge come
  materia liquida, ma non ha dettaglio fine;
- la protrusione di un bordo chiaro su fondo chiaro si vede poco.

### 5.6 Materiale per il collaudo

`working/validation/piano-066/`:

- `genesi-legame-silenzio-zoom.png` — figura e nuvola: bordo che si attiva,
  punta che avanza, ponte chiuso, impulsi, silenzio con legame conservato;
- `figura-nuvola-480x270.png`, `parete-figura-480x270.png`,
  `parete-schiena-480x270.png` — fotogrammi interi;
- `low-power-zoom.png` — stessa scena a 320×180;
- `analisi-regioni-legami-1.jpg`, `-2.jpg` — 24 raster, regioni candidate
  (contorni colorati) e legami (bianco), primo giro;
- Fase 4: `fascio-quattro-raster-480x270.png` (quattro raster con i fasci),
  `fascio-sequenza-colpo.png` (12 fotogrammi ogni 100 ms durante i colpi:
  i filamenti si muovono in punti diversi), `fascio-ventaglio-zoom.png`
  (ventaglio di filamenti da un bordo).

---

## 6. Questioni aperte

### 6.1 Al Capo Supremo dell'Analisi Audio (specifica §41, nota §3)

Segnali oggi usati, scelti fra quelli già disponibili (nessun segnale
nuovo); si chiede conferma di principio, non taratura:

- scala rapida: cambio di `beatIndex` pesato con `calculateRhythmicAccent`;
  fronti di `bandTransients` lowMid/mid/high con soglie 0,18 / riarmo 0,07
  (le stesse verificate dal vivo su CUT-OUT);
- scala lenta: `low` e `lowMid` lisciati (salita 120–200 ms, discesa
  600–900 ms) e `perceptualPressure` (costante 4 s);
- silenzio reale: `rhythm.active === false` (clock con isteresi e 900 ms di
  tenuta) oppure somma delle bande ≤ 0,008. Un calo di energia con il clock
  attivo non ferma il moto, lo rarefà;
- risposta non identica a ogni colpo: forza da accento e low, verso
  dell'impulso dall'indice dell'evento per legame; dal riscontro del Capo
  Supremo (Fase 4) ogni colpo muove tutti i filamenti, ciascuno con il
  proprio ritardo (fino a mezzo battito) e la propria durata.

### 6.2 Al Capo Supremo (perimetro)

1. **Rotazione e pool di regime**: per il primo gate FLUID BIND è solo
   manuale (`AUTOMATICALLY_EXCLUDED_RENDERERS`). Ingresso in «Tutti per
   storia», nella rotazione e nei pool alto/basso: da decidere dopo il
   collaudo.
2. **Nome definitivo**: oggi `fluid-bind` / «Fluid Bind» (nome di lavoro).
3. **Volti**: nessuna protezione dei volti aggiunta. Un attacco può cadere su
   una regione di pelle e protendersi. CUT-OUT ha una protezione propria
   per decisione presa nel suo collaudo; per FLUID BIND non è stata chiesta.
4. **Regime e ampiezza**: `brainBioLocalMotionScale` (Respiro Profondo 0,16)
   è applicato solo al nervosismo della membrana (mid). Applicato a tutto,
   renderebbe il ponte quasi fermo nel Respiro Profondo, che la specifica
   §20 vuole lento ma non statico. Struttura e tensione seguono la
   pressione. Scostamento dal contratto comune, da confermare.
5. **Grammatiche di regime (§19–§22)**: nel prototipo il regime agisce solo
   tramite pressione → tensione (curvatura, collo, numero di legami). Le
   grammatiche distinte di Respiro Alto/Profondo, Pressurizzazione e
   Decompressione restano affinamenti dopo il gate.
6. **Numero di legami** (segnalato una volta): per «molte più parti» il
   massimo è salito da 3 a 5 legami (da 2 a 3 in low power), oltre ai
   filamenti. La nota del Vicario §4 chiede un «numero limitato di legami
   leggibili» e la specifica §8 un colpo su un legame: se la lettura
   giusta è «più parti dentro pochi legami», si torna a 3 senza toccare i
   fasci.

---

## 7. 🧪 Strategia di Verifica e Validation Plan

- **Comandi**: `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run`,
  `pnpm exec vite build`. `pnpm build` completo non necessario: main e
  preload non toccati.
- **Collaudo manuale**: pannello → Renderer Brain manuale «Fluid Bind —
  connessioni fluide (primo gate)»; verificare con musica reale:
  1. i legami sembrano nascere dalle masse del raster, non disegnati;
  2. il fluido non ripete il disegno della figura; un colpo muove insieme
     molti filamenti, ognuno con il suo tempo, da una massa all'altra;
  3. silenzio: il moto si spegne in ~3 s e il legame resta;
  4. ripetere in `lowPowerMode`;
  5. su un raster senza legami possibili la rete di sicurezza sostituisce.

---

## 8. 📝 Note e Registro Avanzamento

- **2026-11-21**: archiviati specifica e nota; ricognizione; prototipo; 24
  raster analizzati in tre giri (strisce, ponti sopra oggetti, ponti troppo
  corti); resa reale in Electron in tre giri (ombra a cono, blob all'arrivo,
  riflesso fisso come linea). Validazione automatica verde. Collaudo
  pendente.
- **2026-11-21 (riscontro del Capo Supremo)**: materia senza pixel copiati,
  fasci di filamenti a ventaglio, tutti i filamenti in moto su ogni colpo
  con tempi propri, legami fino a 5 (Fase 4). Resa reale in quattro giri
  (pochi filamenti, righe parallele, nucleo chiaro, braccio pieno).
  `pnpm typecheck`, `pnpm lint`, 959 test verdi. Audit deprecati:
  DEP-001 e DEP-002 NON COINVOLTO.
