# Piano di Lavoro: VARCO DOMINA — attraversamento e dimensione della memoria

> **ID Piano**: `PIANO-067`  
> **Macrotask di Riferimento**: `MACRO-052`  
> **Data Creazione**: 2026-11-27  
> **Stato**: `IN_PROGRESS`  
> **Autore/Agente**: Agente AI su disposizione del Capo Supremo  
> **Branch**: `feat/varco-domina`

---

## 1. Obiettivo del Piano

Realizzare VARCO DOMINA come da brief Visual
(`team/briefs/brief-varco-domina-2026-11-27.md`) e nota integrativa del
Vicario (`team/briefs/nota-vicario-varco-domina-2026-11-27.md`): `D`+`D`
apre il varco (glitch → rete neurale → fuga → buco nero → tunnel → data →
riaffioramento → DOMINA), `D`+`D` lo chiude (ritorno alla rete, poi storia
pronta o vagare). Le fotografie vengono da `config/domina-images/` e passano
dai renderer ordinari.

## 2. Prerequisiti e Contesto

- **Ricognizione (fatti verificati nel codice)**:
  - rete neurale: `brainStoryConstellationStage.ts` (Three.js,
    `webgl_buffergeometry_drawrange`), store dei nodi fuori istanza in
    `brainStoryConstellation.ts`. **Riusata**: il viaggio è una modalità
    dello stesso stage, nessuna seconda rete.
  - raster e renderer: `createBrainRendererHost` + `BrainRendererSelector`
    (eleggibilità, regimi, pressione, fallimenti). **Riusati** per le foto.
  - cadenze: `calculateBrainFrameTiming` + `selectBrainFrameMorphPattern`
    e l'allineamento al beat di `advanceTimeline`. **Riusati**, nessuno
    scheduler fotografico nuovo.
  - input: scorciatoie OS solo con Maiusc (`globalShortcut`); un `D` senza
    modificatori registrato a livello OS ruberebbe il tasto a tutto il
    sistema. Scelta: `keydown` nelle due finestre (Control ignora i campi di
    testo, `event.repeat` escluso), riconoscimento del doppio nel main.
  - immagini locali: pattern di `config/animated-svg/` (IPC con soli nomi
    file, mai percorsi). `config/` è già in `extraResources`.
  - worker: `thermalScheduler.setInferenceHold` sospende i permessi
    d'inferenza (meccanismo già usato da ANIMATRONIX e costellazione);
    `generateNext` ha già le sue guardie.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: l'alternanza 80/20 lavora al confine di
    storia; DOMINA non crea confini di storia.
  - `DEP-002 — NON COINVOLTO`: nessuna storia Qwen né «Questo sogno»; il
    worker viene solo sospeso e ripreso.

## 3. Regole e Vincoli (da `agents.md`)

- [x] `backgroundThrottling`, switch Chromium, permessi media: non toccati.
- [x] Check Camera: deroga **VARCO DOMINA** registrata in `agents.md`
  (disposta dal Vicario, nota §4), distinta da ANIMATRONIX e STORY
  CONSTELLATION, solo per viaggio d'ingresso e ritorno. In DOMINA le foto
  non si muovono come blocco: il riaffioramento agisce solo su opacità,
  sfocatura, saturazione, contrasto.
- [x] Check Materia: le foto attraversano i renderer ordinari; nessuna
  libreria di effetti DOMINA, nessun filtro retrò (brief §18).
- [x] Check Silenzio: rete, buco nero e tunnel perdono ogni modulazione
  audio in silenzio; le foto cambiano solo con musica (stessa regola della
  storia). Il viaggio procede sul proprio orologio (nota §5, §10: il
  silenzio non deve bloccarlo). **Da confermare**: vedi §6.
- [x] Check Beatmatch: cambio foto allineato al beat; `beatPulse` solo su
  luminosità/ampiezza locale; nessuna banda muove il quadro.
- [x] Check Transizione: glitch e overlay a dissolvenza, crossfade fra foto,
  uscita con dissolvenza sopra la rete.
- [x] Check Costo: un render target solo durante il passaggio, geometria
  del tunnel allocata una volta, foto ridotte a 1600 px di lato lungo,
  al massimo 3 residenti (corrente, precedente, successiva); risorse
  rilasciate all'uscita. `lowPowerMode`: metà particelle, DPR 1.
- [x] Autonomia dei renderer: nessuna analisi del raster nuova o importata.
- [x] Sovrastrutturazione: nessun nuovo segnale audio, nessun nuovo
  scheduler; il ciclo è una tabella con durate e un solo stato.

## 4. Fasi di Implementazione

### Fase A — Infrastruttura
- [x] `brainVarcoDominaCycle.ts`: tabella dichiarativa delle fasi (fonte
  unica di verità), comando accettato/ignorato per fase, data d'estate
  1997–2001, curva di riaffioramento della dimensione, mazzo senza
  reinserimento.
- [x] Doppio `D` (`src/shared/varcoDominaKey.ts`): finestra 450 ms,
  autorepeat escluso, nessuna richiesta pendente.
- [x] IPC `fx:domina-key` (control/output → main), `fx:domina-toggle`
  (main → output), `fx:list-domina-images`, `fx:read-domina-image`.
- [x] Fallback: cartella assente/vuota/illeggibile → varco non aperto,
  motivo nel log; foto illeggibile → esclusa; tutto il materiale perso →
  ritorno controllato.
- [x] Worker: nessuna nuova generazione e inferenza sospesa dall'ingresso
  all'inizio del ritorno; nessuna riga consumata; foto mai in memoria
  narrativa (niente `rasterPreviewBlobs`, moto di coscienza, archivio,
  Riattivazione).

### Fase B — Riaffioramento
- [x] Foto nei renderer ordinari (`brainVarcoDomina.ts`, host ordinario,
  selettore ordinario, cadenze ordinarie).
- [x] Riaffioramento cumulativo sulla dimensione (50 s), non sulla foto.
- [x] Data VHS: canvas bitmap 5×7 su livello proprio, disegnata una volta
  per ingresso; in basso a destra nel viaggio, in basso a sinistra in
  DOMINA.

### Fase C — Attraversamento
- [x] Glitch temporale (sync orizzontale, strappi a blocchi, separazione
  cromatica) in un post-processo della rete.
- [x] Fuga: traiettoria a tempo dalla posizione corrente verso l'esterno.
- [x] Buco nero: lente gravitazionale nello stesso post-processo (orizzonte,
  anello di fotoni, materia attratta).
- [x] Tunnel iperveloce: scia di particelle stirate con anelli di densità.

### Fase D — Consolidamento
- [x] Test unitari del ciclo, del doppio comando, della data, del mazzo e
  della curva (18 nuovi, 979 verdi in tutto).
- [x] Resa reale in Electron (banco di prova fuori repo): rete, glitch,
  fuga, buco nero, tunnel, data, riaffioramento con FilterPsiche su
  un'immagine di prova. Nessun errore shader; CPU dello stage ≤ 1,5 ms per
  frame (mediana < 1 ms), misura CPU e non GPU. Correzioni nate dalla resa:
  disco di materia attorno al buco nero (prima era un anello nel vuoto),
  traiettoria che attraversa la rete, partenza dal bordo quando lo stage
  nasce da zero.
- [ ] Misure GPU sulla macchina del live.
- [ ] Collaudo dal vivo del Capo Supremo (brief §24, nota §20).

## 5. Validation Plan

- `pnpm typecheck`, `pnpm lint`, `pnpm test`.
- `pnpm build` (main/preload toccati).
- Manuale: mettere foto in `config/domina-images/`; `D` `D` da storia in
  corso, da costellazione, all'avvio; uscita durante il riaffioramento e in
  DOMINA; ingressi ripetuti; cartella vuota (deve restare il ciclo
  ordinario); silenzio durante il viaggio.

## 6. Decisioni prese in implementazione e questioni aperte

Scelte V1 dell'Ingegneria (da validare al collaudo, non decisioni del
Capo Supremo):

1. **Durate**: glitch 0,9 s, rete 2,5 s, fuga 5 s, buco nero 3,2 s,
   tunnel 4,8 s (16,4 s in tutto, nella forbice 12–18 s della nota);
   riaffioramento 50 s (dal 2026-11-28: 75% della connessione, §7);
   ritorno 2,6 s.
2. **Formato data** (superato il 2026-11-28, vedi §7): `GG.MM.AA` (es. `17.07.98`). Riferimento: il manuale
   JVC GR-AX (fine anni '90) mostra per l'impostazione europea `25.12.97`.
   Altri modelli (Hitachi) usano `11/ 5/1998`. Il brief dava esempi a
   quattro cifre: la scelta resta al Visual.
3. **Ingresso durante ANIMATRONIX**: rifiutato e registrato. La nota §14
   esclude ANIMATRONIX da DOMINA; interromperlo a metà non è stato
   disposto.
4. **DMX**: le foto non pilotano le luci (nota §17: controller DMX non
   modificato automaticamente). Da decidere.
5. **Silenzio nel viaggio e nel riaffioramento**: il viaggio e la curva dei
   50 s avanzano anche in silenzio, senza modulazioni audio; le foto non
   cambiano. Al Capo Supremo dell'Analisi Audio la conferma di principio.
6. **Dopo l'uscita** non si entra nel vecchio neurone della storia
   interrotta (brief §20): la rete vaga finché una storia nuova è pronta;
   i nodi con SVG animati restano attivi come nella navigazione ordinaria.
7. Le foto ricevono `frameIndex` a rotazione 0–3 su 4 (il contratto del
   plugin lo richiede; nessuna fase onirica è attribuita alle foto).
8. Il doppio `D` funziona con il fuoco su Control (fuori dai campi di
   testo) o su Output; non a livello di sistema.

## 7. Disposizioni del Capo Supremo — 2026-11-28

Testo integrale: *«ci deve essere la data deve essere in questo modo tra
giugno e settembre tra il 1997 e il 2001 tipo 15.06.1999 - 01:37 / seconda
cosa entrando nel varco si legge dai lati "varco domina" che lampeggia come
in attesa di connessione. / quando si entra dentro in basso in formato
nirvana cyberpunk ci deve essere scritto "domina connessione spazio
temporale attiva" (devi tradurlo in inglese) e poi sulla detra in conto alla
rovescia conention lost in ... e deve essere di un numero casuale tra 20 e
45 secondi)»*. Allo zero: **uscita automatica** (risposta del Capo Supremo
alla domanda dell'Ingegneria), riaffioramento accorciato per starci.

Realizzato:
- [x] Data `GG.MM.AAAA - HH:MM`, dal 1° giugno al 30 settembre 1997–2001;
  ora e minuti estratti una volta per ingresso e fissi (sostituisce §6.2).
- [x] Durante il viaggio «VARCO DOMINA» ai due lati, a metà altezza, font
  OSD, lampeggio 0,6 s acceso / 0,5 s spento.
- [x] Dentro DOMINA, in basso al centro, «DOMINA SPACE-TIME CONNECTION
  ACTIVE»; a destra «CONNECTION LOST IN mm:ss». Data in basso a sinistra.
- [x] Connessione 20–45 s (secondi interi) dall'ingresso in DOMINA; il
  riaffioramento ne occupa il 75% (15–34 s invece di 50 s); a zero il
  ritorno nella rete parte da solo. `D` `D` resta valido prima dello zero.
  Il brief §19 («nessuna durata massima») è superato da questa disposizione.

Interpretazioni dell'Ingegneria, da confermare al collaudo:
- «Formato nirvana cyberpunk»: nessun font con questo nome nel progetto;
  reso come riga HUD cyberpunk (monospazio maiuscolo spaziato, neon ciano
  con controcampo magenta, conto alla rovescia in magenta). Se si intende
  un font preciso, va indicato e aggiunto.
- «Dai lati»: testo orizzontale a sinistra e a destra, non verticale.
- Ora del giorno fissa, non un orologio che avanza.
- Ore sempre notturne (disp. Capo Supremo 2026-11-28, «le ore sempre
  notturne»): l'Ingegneria ha inteso dalle 22:00 alle 04:59, da confermare.
- [x] Glitch in DOMINA sotto pressione (disp. Capo Supremo 2026-11-28, «se
  non ha risorse deve glicchiare come fanno gli altri raster»): le foto
  ricevono `setResourcePressure` dall'host ordinario con le stesse fonti dei
  raster delle storie (gap RAF del `thermalScheduler`, inferenza GPU in
  corso). Prima il segnale non arrivava mai alle foto.
- [x] «CONNECTION LOST IN» spostato in alto a destra (disp. Capo Supremo
  2026-11-28).
- [x] «DOMINA SPACE-TIME CONNECTION ACTIVE» spostato in alto al centro
  (disp. Capo Supremo 2026-11-28).
