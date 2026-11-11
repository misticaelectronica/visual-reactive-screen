# Piano di Lavoro: Seconda passata sui volti

> **ID Piano**: `PIANO-063`
> **Macrotask di Riferimento**: `MACRO-048`
> **Data Creazione**: 2026-11-10
> **Stato**: `IN_PROGRESS` — Fase 2 integrata, collaudo dal vivo da eseguire
> **Autore/Agente**: Agente AI su disposizione del Capo Supremo

---

## 1. 🎯 Obiettivo del Piano

Disposizione del Capo Supremo (2026-11-10): i volti delle immagini Brain non
devono essere deformati. Scelta fra le leve proposte: **seconda passata solo
sul viso**. Il Capo Supremo ha chiesto anche come si evita un viso «incollato»
e ha disposto **una prova prima** di portarla a schermo.

### Diagnosi (fatti verificati, 2026-11-10)

- Log `session-2026-11-10-19-35-41.txt`: 32 raster su 32 a UNet **448×256**,
  10 step (standard) e 13 (enhanced), qualità `mid`.
- Le righe descrivono soprattutto figure intere in scene ampie: il viso
  occupa circa 20–60 px nell'uscita 640×360, cioè poche celle del latente.
- Il negative prompt salvato contiene già `distorted faces` ma i volti
  restano deformati. L'ordine dei rami della CFG è corretto
  (`sd15PromptEncoding.ts`, `sd15Scheduler.ts`). Il tokenizer non legge la
  sintassi dei pesi `(term:1.4)`.
- **Interpretazione**: con il volto a quella scala il problema è di
  risoluzione, non di prompt.

---

## 2. 📋 Prerequisiti e Contesto

- **File / Moduli Coinvolti**:
  - `src/renderer/output/brain/sd15FaceDetail.ts` (nuovo, puro)
  - `src/renderer/output/brain/sd15FaceDetail.test.ts` (nuovo)
  - Fase 2: `sd15OnnxWebGpu.ts`, `brainImageWorker.ts`,
    `imageModelManifest.ts`
- **Modelli nuovi**:
  - VAE encoder SD 1.5: `Zhare-AI/sd-1-5-webgpu`, revisione
    `f17fc687a06b8cb3ee3d5ce4cb40c425ef94afe3` (la stessa del decoder in
    uso), `onnx/vae_encoder.onnx`, 136.760.348 byte, sha256
    `313d56e981fdb5d731a3ba117e15b4cf15d86fd7ba4cc654f0fb2f24af5afdad`.
  - Rilevatore volti YuNet 2023mar (OpenCV Zoo, licenza MIT), commit
    `48b10fa505aeb51fbd127fc60a5c660040e823b7`,
    `face_detection_yunet_2023mar.onnx`, 232.589 byte, sha256
    `8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4`.
    Ingresso fisso 1×3×640×640.
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: l'alternanza non tocca la generazione.
  - `DEP-002 — NON COINVOLTO`: la passata lavora sul raster, non sul testo.

---

## 3. ⚠️ Regole e Vincoli di Sviluppo (da `agents.md`)

- [x] Camera/Materia/Silenzio/Beatmatch/Transizione: la passata cambia il
  contenuto del raster prima che arrivi ai renderer; non introduce moto,
  non tocca camera, transizioni né reattività.
- [x] Autonomia dei renderer: nessun renderer coinvolto; il modulo vive nella
  generazione SD 1.5, non nell'analisi di un renderer.
- [ ] **Costo**: ogni volto aggiunge un img2img (stima da misurare in app).
  Budget proposto, da approvare: al massimo 2 volti per immagine, mai
  sull'interludio. Il comportamento in `lowPowerMode` è da decidere.
- [ ] Nessun filtro etico aggiunto: la passata usa lo stesso prompt e lo
  stesso negative prompt dell'immagine.

---

## 4. 🛠️ Fasi di Implementazione e Checklist Task

### Fase 1: Prova fuori dall'app (disposizione 2026-11-10)
- [x] Task 1.1: Modulo puro `sd15FaceDetail.ts`: tasselli di rilevamento
  (passaggio intero più tasselli ingranditi 2×), decodifica YuNet,
  selezione, ritaglio con contesto, maschera ovale sfumata, ricampionamento,
  media di colore, fusione, step di partenza dell'img2img. 11 test.
- [x] Task 1.2: Rilevamento su 96 raster archiviati (`dream-images/`): volti
  in 56 a soglia 0,6. Nuche di figure di spalle prese per volti a 0,72–0,75,
  quindi soglia portata a **0,8**.
- [x] Task 1.3: img2img sul campione con onnxruntime-node (CPU), prompt,
  seed e negative prompt reali dal log; prima/dopo/ingrandimento al Capo
  Supremo. 12 volti in 11 raster (tre raster senza prompt nel log esclusi).
  Osservato: volti da 22 a 66 px nettamente ricostruiti (volti fusi,
  occhiali spezzati, baffi incoerenti); profili rimasti di profilo; due
  volti nel bacio entrambi corretti, senza cuciture visibili. Volti già buoni
  (89 e 181 px) quasi invariati: nessun danno, ma il costo è sprecato. Volti
  bui sotto i 25 px: miglioramento minimo. CPU: circa 27 s a volto (WebGPU
  in app da misurare).
- [x] Task 1.4: decisione del Capo Supremo (2026-11-10): «molto meglio,
  integrali se non mi fottono le performance». Parametri della prova
  (384, forza 0,4) mantenuti. Budget scelto dall'agente sotto il vincolo
  di performance, da confermare al collaudo: al massimo 2 volti, volti oltre
  140 px saltati, mai sull'interludio, spenta in `lowPowerMode`,
  interruttore nel pannello acceso di default.

### Fase 2: Integrazione nel worker
- [x] Task 2.1: VAE encoder e YuNet nel manifest come **file locali**
  (disposizione del Capo Supremo: niente download a runtime), in
  `.model-artifacts/pornmaster-sd15-onnx/vae_encoder/model.onnx` e
  `.../face_detector/face_detection_yunet_2023mar.onnx`, consentiti in
  `brainModelProtocol.ts`; nell'app installata vanno copiati in
  `brain-models/pornmaster-sd15-onnx/` come UNet e text encoder. Caricati
  al primo volto, non all'avvio.
- [x] Task 2.1b: su disposizione del Capo Supremo (deve funzionare senza
  rete) anche il **VAE decoder**, prima scaricato da Hugging Face e messo in
  cache, è ora locale: `vae_decoder/model.onnx`, sha256 verificato. Nessun
  URL remoto resta nel manifest SD. Restano in rete, fuori da questo piano:
  tokenizer CLIP (`Xenova/clip-vit-base-patch16`), Qwen 0.5B e opus-mt via
  transformers.js (cache del browser dopo il primo caricamento).
- [x] Task 2.2: passata nel runtime dopo il decoder, sull'immagine alla
  geometria d'uscita, riusando gli embeddings del prompt (stesso prompt e
  stesso negative prompt); YuNet su WASM. Denoising e decodifica estratti in
  metodi condivisi con la generazione. Un errore della passata restituisce
  l'immagine originale e scrive il motivo nel log.
- [x] Task 2.3: `brainFaceDetailEnabled` (default acceso, normalizzato in
  `settings.ts`), casella nel pannello «Generazione immagini»; tempi di
  rilevamento e di ogni volto nel log (`face-detect`, `face-refine-N`,
  `face-detail-error`).

### Fase 3: Verifica, Test e Build
- [x] Task 3.1: `pnpm test` (888 verdi), `pnpm typecheck`, `pnpm lint`,
  `vite build`.

### Fase 4: Passata regolata dallo scheduler termico (disp. 2026-11-10)
Fatto misurato (log `session-2026-11-10-20-37-23.txt`): un volto costa
circa 12 s di GPU, un'immagine con un volto 24–30 s invece di circa 13; i
`gap RAF` di 250–430 ms ogni circa 2 s durante l'inferenza c'erano già, ma
durano il doppio: 8,5/min invece di 6,3/min (sessione 19-35-41). La passata
girava nella stessa richiesta dell'immagine, quindi lo scheduler non poteva
fermarla. Il Capo Supremo ha scelto di farla passare dallo scheduler.
- [x] Task 4.1: `generate` fa solo il rilevamento (WASM) e restituisce
  `faceCount`; nessuna inferenza GPU in più.
- [x] Task 4.2: nuova richiesta worker `refine-faces`
  (`Sd15OnnxWebGpuRuntime.refineFacesInImage`), da Psichedel tramite
  `runInference`: cooldown, backoff dei gap RAF e blocco di ANIMATRONIX
  valgono anche per la passata.
- [x] Task 4.3: la scena esce una volta sola, già rifinita (nessun viso che
  cambia a schermo); sotto 20 s dalla deadline la passata non parte; un
  errore tiene il raster non rifinito. 4 test su Psichedel, 895 verdi.
- [ ] Task 4.4: collaudo dal vivo: `gap RAF` al minuto e ritardo delle
  storie rispetto alla sessione 19-35-41.
- [ ] Task 3.2: collaudo dal vivo: tempi per immagine, volti di profilo,
  falsi positivi.

---

## 5. 🧪 Strategia di Verifica e Validation Plan

- **Comandi di Test**: `pnpm exec vitest run src/renderer/output/brain/sd15FaceDetail.test.ts`,
  `pnpm typecheck`, `pnpm lint`.
- **Verifica Manuale**: confronto prima/dopo sui ritagli ingranditi; controllo
  di cuciture, spostamenti di colore, volti girati verso la camera e volti
  disegnati dove non c'erano.

### Parametri della prova (proposta, non ancora approvata)

| Parametro | Valore |
| --- | --- |
| Soglia YuNet | 0,8 |
| Volti per immagine | al massimo 2 |
| Ritaglio | 2,6 × il lato del volto |
| Risoluzione img2img | 384×384 |
| Step | 16 totali, forza 0,4 → 6 eseguiti |
| Guidance | 7 (come l'immagine) |
| Maschera | ovale 0,62 × il riquadro, sfumatura 45% |
