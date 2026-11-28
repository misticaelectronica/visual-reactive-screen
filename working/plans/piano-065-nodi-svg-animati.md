# Piano di Lavoro: Nodi con animazione precostituita in STORY CONSTELLATION

> **ID Piano**: `PIANO-065`  
> **Macrotask di Riferimento**: `MACRO-050`  
> **Data Creazione**: 2026-11-11  
> **Stato**: `COMPLETATO` — collaudo a schermo da eseguire  
> **Autore/Agente**: Agente AI su richiesta del Capo Supremo  

---

## 1. 🎯 Obiettivo del Piano

Richiesta del Capo Supremo (2026-11-11): «dentro la cartella
config/animated-svg ci sono 3 file svg da usare come animazione. ogni tanto
durante la navigazione e quando c'è tanto da aspettare entri in un nodo e
animi a caso una delle 3. non devi entrare spesso nei nodi con l'animazione
precostituita ma ci devi entrare almeno 3 volte su 5 di navigazioni, quando
entri stai dai 3 ai 9 secondi. devi animare l'svg a ritmo di musica e i
colori a ritmo di musica applicando i filtri di filter psiche e i max
headroom glitch».

Interpretazioni adottate (da confermare al collaudo):

- **navigazione** = una permanenza nella costellazione, da `start` all'ingresso
  nel nodo di una storia (nuova o vecchio neurone);
- **«almeno 3 su 5» e «non spesso»**: blocchi di 5 navigazioni con
  esattamente 3 visite ciascuno, al massimo una visita per navigazione;
- **«quando c'è tanto da aspettare»**: a fine giro nessuna storia pronta.
  Dentro il blocco la visita aspetta una navigazione così; quando le
  navigazioni rimaste bastano appena, diventa obbligatoria anche con una
  storia pronta (si entra nella storia al giro successivo).

---

## 2. 📋 Prerequisiti e Contesto

- **File / Moduli Coinvolti**:
  - `src/renderer/output/brain/brainConstellationSvgNode.ts` (nuovo)
  - `src/renderer/output/brain/brainConstellationSvgNode.test.ts` (nuovo)
  - `src/renderer/output/brain/brainStoryConstellationStage.ts`
  - `src/renderer/output/brain/brainController.ts` (loader, input)
  - `src/main/brainConfigFiles.ts`, `src/main/ipc.ts`,
    `src/preload/preload.ts`, `src/shared/types.ts` (lettura degli SVG)
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: l'alternanza 80/20 non passa dalla
    costellazione.
  - `DEP-002 — NON COINVOLTO`: nessuna modifica alla generazione delle storie.

---

## 3. ⚠️ Regole e Vincoli di Sviluppo (da `agents.md`)

- [x] Camera: deroga STORY CONSTELLATION. Dentro il nodo la camera è ferma;
  il moto interno degli SVG (rotazioni, panning) è quello dei file.
- [x] Silenzio: l'orologio SMIL avanza solo con il suono; in silenzio
  l'immagine resta ferma, colori al valore di base, nessun glitch (tranne
  su un fermo reale dei frame, come già nella rete).
- [x] Beatmatch: orologio a spinte sul `kickEnvelope` (curva di ANIMATRONIX);
  colori dalle dinamiche di Filter Psiche (bande distinte); glitch solo su
  beat forte a inizio battuta (4, 8 in `ambient`) o picco, mai su due beat
  consecutivi; uscita allineata al beat.
- [x] Transizione: stessa soglia nodo → massa → campo → raster delle storie,
  con il fotogramma dell'SVG all'istante d'ingresso; l'SVG vivo compare sopra
  quel fotogramma (300 ms) e all'uscita si dissolve su di esso (500 ms) prima
  della soglia all'indietro.
- [x] Costo: un SVG alla volta, rimosso all'uscita; la rete non si disegna
  mentre l'SVG copre il quadro; bande del glitch 4 (2 in `lowPowerMode`) solo
  durante un colpo, a 12 fps (8). Filtri SVG solo `feColorMatrix` /
  `feComponentTransfer` / `feComposite` (filtri di colore).
- [x] Autonomia: la costellazione non è un renderer. Le dinamiche di colore
  di Filter Psiche sono importate così come sono (richiesta esplicita); le
  varianti e il glitch Max Headroom sono riscritti nel modulo nuovo, senza
  toccare `brainFilterPsicheCanvas.ts` né `brainRendererHost.ts`.

---

## 4. 🛠️ Fasi di Implementazione e Checklist Task

- [x] IPC `listAnimatedSvgs` / `readAnimatedSvg` (solo `.svg` dentro
  `config/animated-svg/`, già incluso in `extraResources`).
- [x] Loader nel controller: file a caso, mai lo stesso due volte di fila,
  testo in cache.
- [x] Regola «3 su 5» (`planSvgVisit`), permanenza 3–9 s (`pickSvgDwellMs`).
- [x] Preparazione: contenuto in un gruppo con il filtro SVG della variante
  Filter Psiche (scelta a caso, mai la stessa di fila), palette dalla tinta;
  bande del glitch come `<use>` ritagliati; shadow root per isolare gli id.
- [x] Istante di partenza a caso fra 2 e 8 s del loop (fotogramma 0 quasi
  nero in Blue Methylene); per la soglia i `begin` SMIL sono spostati dello
  stesso offset (`shiftAnimationBegins`).
- [x] Stage: fase `svg-inside`, soglia con `kind`, `awaitingTarget` falso
  mentre una visita è in arrivo, storie pronte accettate durante la visita.
- [x] Test: 20 in `brainConstellationSvgNode.test.ts`, inclusa la
  preparazione dei 3 file reali.
- [x] Verifica in Electron (fuori dall'app, harness nello scratchpad): i 3 SVG
  si preparano in 20–380 ms (Blue Methylene, 4,4 MB, il più lento),
  `update` ≤ 3 ms, orologio, filtro, bande e scanline visibili.
- [x] Aggiornamento stesso giorno, disp. Capo Supremo «dentro un nodo ci devi
  stare dai 3 ai 9 secondi, verifica»: prima la permanenza poteva arrivare a
  ~10,2 s (attesa del beat + dissolvenza oltre la scadenza) e contava il passo
  limitato a 34 ms. Ora dall'arrivo alla fine della dissolvenza 3–9 s su
  orologio reale (`svgExitDue`): uscita sul primo beat negli ultimi 700 ms
  prima della scadenza, altrimenti alla scadenza. Test su permanenze, tempi,
  fasi del beat e frame da 8 a 100 ms. Log `dentro un nodo animato` /
  `uscita dal nodo animato` con permanenza misurata.
- [x] Disp. Capo Supremo «se stai più di 20–35 secondi senza entrare da
  qualche parte entra in un nodo con preanimata»: scadenza a caso 20–35 s
  dall'inizio della navigazione in rete, azzerata a ogni ingresso; alla
  scadenza si entra in un nodo animato anche oltre la regola 3 su 5 (anche
  con una storia pronta, che parte al giro dopo). SVG preparato 3 s prima.
- [x] Disp. Capo Supremo «le animate sempre a sfondo scuro e non a piena
  opacità»: fondo `#050304` fisso, SVG al 75% (anche nella soglia); solo le
  varianti Filter Psiche che lasciano scuro il buio (acid-duotone,
  thermal-dream), lampo d'inversione al massimo 0,12.
- [x] Disp. Capo Supremo «quando siamo dentro i nodi le sidebar si tolgono
  sempre»: pannello testo/storia e galleria raster in `visibility: hidden`
  dalla soglia d'ingresso (oltre 0,15) per tutta la permanenza fino alla fine
  della soglia d'uscita, per ogni nodo (storie, vecchi neuroni, animati);
  riappaiono uscendo. L'opacità resta della logica esistente.
- [x] Disp. Capo Supremo 2026-11-15 «toglierei il glitch quando entriamo nel
  nodo [...], quel glitch è troppo forte, o lo attenui o lo togli del
  tutto»: tolto del tutto. Nessun glitch Max Headroom dentro il nodo (né sul
  beat né sui fermi dei frame: il montaggio dell'SVG ne causava uno proprio
  all'ingresso); anche il glitch della rete resta spento durante la soglia
  d'ingresso verso un nodo animato e la permanenza. Il Varco dei renderer e
  il glitch della rete fuori dai nodi animati non sono toccati.
- [x] Disp. Capo Supremo 2026-11-15 «meno opacità dell'svg, è troppo
  marcato, dovrebbe essere più integrato con lo sfondo»: SVG dal 75% al 50%
  (anche nella soglia d'ingresso).
- [ ] Collaudo a schermo del Capo Supremo.

---

## 5. ✅ Validation Plan

- `pnpm typecheck`, `pnpm test` (927 verdi), eslint sui file toccati,
  `pnpm build` riuscito.
- Collaudo: costellazione attiva; contare le visite su 5 navigazioni; con
  musica l'SVG si muove a spinte e i colori seguono; in silenzio fermo; glitch
  a inizio battuta; nessun salto all'ingresso e all'uscita.

## 6. Punti aperti

- La preparazione di Blue Methylene (~350 ms di main thread) avviene durante il
  primo giro: può causare un fermo, mascherato dal glitch della rete.
- La dissolvenza d'uscita va dal fotogramma vivo al fotogramma d'ingresso
  (diverso): 500 ms di crossfade.

## Fondo nero invariato — 2026-11-28

Disposizione del Capo Supremo: *«quando ci sono i png animati di mistica
electronica dentro animated-svg non deve cambiare il fondo nero»*. Causa
verificata: le tabelle di Filter Psiche portavano il nero al primo colore
della palette, il lampo d'inversione sul beat lo schiariva fino al 12% e un
contrasto sotto 1 lo sollevava; il contenitore era `#050304` e faceva bande
ai lati del nero puro degli SVG. Ora: tabelle a 0 sul nero puro
(`keepBlack`), niente inversione, contrasto mai sotto 1
(`svgNodeColorFilter`), fondo `#000000`. Colori a ritmo invariati sul resto
del disegno. Verificato sui 4 SVG di `config/animated-svg/` in Electron;
984 test verdi, typecheck, lint.
