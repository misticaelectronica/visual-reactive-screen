# Piano di Lavoro: BRAIN VOICE — METAMORPHOSIS

> **ID Piano**: `PIANO-072`  
> **Macrotask di Riferimento**: `MACRO-057`  
> **Data Creazione**: 2026-11-30  
> **Stato**: `IN_PROGRESS`  
> **Autore/Agente**: Agente AI (Ingegneria) su disposizione del Capo Supremo («Procedi»)  
> **Brief**: `team/briefs/brief-brain-voice-2026-11-30.md` (`AUDIO-VOICE-001`),
> `team/briefs/nota-vicario-brain-voice-2026-11-30.md`

---

## 1. Obiettivo

Voce reale dal microfono, trasformata in tempo reale dallo stato percettivo
di Brain già calcolato (regime + segnali continui). Tre meccanismi: CORPO,
MATERIA, SPAZIO. Pulsante ON/OFF manuale, OFF all'avvio, microfono scelto
in modo indipendente dall'ingresso musicale.

## 2. Ricognizione (primo compito disposto dal Vicario §13)

Fatti verificati nel sorgente:

- **Segnali disponibili**: `BrainBioPerceptionState` (`regime`,
  `perceptualPressure`, `persistence`, `change`, `residual`,
  `pressureTrend`) calcolato **nella finestra Output**
  (`OutputApp.tsx`, `bioPerceptionSource()`), alimentato a ogni stato
  visuale ricevuto, indipendente dal renderer, da Brain o dal morphing.
  `bioPerceptionSource()` segue `audioMode` (baseline/experimental): la voce
  legge la stessa fonte dei renderer.
- **Silenzio reale**: già riconosciuto dall'analisi esistente
  (`silenceAuthorized`, 2 s di pressione grezza quasi nulla, in
  `getRegimeDiagnostics()`). L'analisi in silenzio dichiara
  `respiro-profondo`; il brief §8 vieta di leggerlo così per la voce.
  **Si riusa `silenceAuthorized`** come «musica assente»: nessun rilevatore
  nuovo.
- **Microfono e permessi**: la Control Window usa già `getUserMedia` con i
  permessi macOS configurati nel main; la voce vive lì, accanto alla UI.
- **Trasporto**: esiste il precedente DMX (Output → main → Control,
  `dmxProducer`/`dmxProducerPush`). Stesso schema per lo stato percettivo,
  a 5 Hz, sola lettura.
- **Routing audio**: l'ingresso musicale dell'analisi è un `getUserMedia`
  su un dispositivo scelto dall'operatore. La voce esce da un
  `AudioContext` separato. **Rischio di ricorsione reale** se l'ingresso
  musicale è un loopback dell'uscita di sistema (es. BlackHole) e la voce
  esce sulla stessa uscita: per questo l'uscita della voce è selezionabile
  (`setSinkId`) e la UI lo dichiara. La verifica del routing dal vivo resta
  da fare in sala.
- **Latenza**: Web Audio in Chromium (Electron 33). Nessun algoritmo a
  blocchi nella catena: la latenza algoritmica DSP è nulla; resta quella
  di piattaforma (buffer d'ingresso + `baseLatency` + `outputLatency`),
  mostrata in UI come **stima software**. La misura reale
  microfono-monitor richiede un loopback hardware: **non eseguita**.
- **Misura di piattaforma (fatto verificato, 2026-11-30, Mac di sviluppo,
  uscita interna, Electron 33)**: `baseLatency` 5,8 ms con
  `latencyHint: 'interactive'` (2,9 ms con `0`), `outputLatency`
  dichiarata dal dispositivo 22–28 ms; con il microfono finto di Chromium
  la stima complessiva è 43,8 ms. **Il 5–10 ms della nota §9 non è
  raggiungibile dentro Chromium con questa uscita.** Interpretazione da
  verificare: con un'interfaccia audio professionale `outputLatency` scende
  molto; con un'uscita Bluetooth sale. Ripiego indicato dal brief §11:
  monitor diretto della voce dall'interfaccia (direct monitoring) per il
  performer, voce trasformata al pubblico. Resta `interactive` per la
  stabilità dei buffer con Brain sotto carico; passare a `0` vale ~3 ms.
- **Prova del motore (fatto verificato)**: in Electron con microfono finto
  la catena si costruisce, il segnale passa, lo spegnimento con
  attenuazione dura 366 ms e rilascia il microfono, senza errori.

## 3. Decisioni d'Ingegneria dichiarate

- **CORPO = colorazione con filtri risonanti, non formant shifting reale.**
  Un formant shift reale in Web Audio richiede un AudioWorklet a blocchi
  (LPC/PSOLA/dominio della frequenza) con latenza di decine di ms,
  incompatibile con 5–10 ms (nota §9). Differenza funzionale: i filtri
  spostano l'energia dello spettro (petto/presenza) come farebbe uno
  spostamento dei formanti, ma non spostano davvero le risonanze della
  singola voce; l'effetto «organismo più grande/più sottile» è
  un'approssimazione. Il valore resta espresso in semitoni equivalenti
  (−3/+1).
- **MATERIA**: ring modulation parallela (oscillatore × voce), wet 0–25%,
  la voce secca resta sempre. Portante lenta 150–400 Hz legata alla quota
  di materia, non al beat. Senza voce la moltiplicazione dà silenzio:
  nessun suono autonomo.
- **SPAZIO**: due riverberi a convoluzione (code 0,8 s e 6 s, risposta
  all'impulso generata una volta) miscelati a potenza costante per
  ottenere un decay continuo 0,8–6 s senza scambiare buffer (che darebbe
  scatti). Wet 5–25%. *Reverb ducking* (brief §12): la coda si attenua
  mentre il performer parla e riemerge nelle pause.
- **Tempi**: metamorfosi (CORPO, MATERIA) con costante 0,5–3 s, più
  lenta con `persistence` alta e più rapida con `change` alto; memoria
  (SPAZIO) 3–15 s, più lenta con `residual` alto. Nessun transiente,
  `beatPulse` o `kickEnvelope` entra nella V1 (esclusi dalla nota §7).
- **Silenzio musicale** (`silenceAuthorized` o stato percettivo assente da
  oltre 2 s, es. uscita chiusa): 3 s di memoria, poi ritorno lento
  all'identità di base. Il silenzio non è letto come Respiro Profondo.
- **VOICE INTENSITY**: interpola fra identità di base (0) e grammatica
  piena (1) mantenendo le relazioni interne. A 0: niente corpo, niente
  materia, niente spazio. Default 1 (grammatica approvata intera).
- **Sicurezza**: limitatore in uscita, fade di 120 ms all'accensione e di
  ~300 ms allo spegnimento (code comprese), poi rilascio del microfono.
  Disconnessione del microfono → OFF + messaggio, nessun ripiego su altro
  dispositivo. Ogni errore resta dentro il modulo voce.
- **Non toccati**: analisi audio (`useAudioAnalyzer`, `brainBioPerception*`),
  ciclo Visual, renderer. L'Output aggiunge soltanto un invio in sola
  lettura dello stato già calcolato.

## 4. Audit preventivo `working/DEPRECATED.md`

- `DEP-001 — NON COINVOLTO`: l'alternanza 80/20 non partecipa alla voce.
- `DEP-002 — NON COINVOLTO`: nessun legame con la generazione delle storie.

## 5. Verifica regole `agents.md`

- [x] `backgroundThrottling`, switch Chromium, permessi microfono macOS,
  `NSMicrophoneUsageDescription`: invariati.
- [x] Analisi audio non spostata né modificata.
- [x] Check Camera/Materia/Transizione: nessun effetto visivo.
- [x] Check Silenzio: nessun suono senza voce; in silenzio musicale la voce
  torna all'identità di base.
- [x] Check Costo: CPU soltanto, nodi nativi Web Audio; nessuna GPU.
- [x] `lowPowerMode`: non coinvolto (la voce non tocca la resa).
- [x] Nessun DevTools, nessun debug attivo.
- [x] Sovrastrutturazione: silenzio riusato da `silenceAuthorized`; nessun
  segnale o stato nuovo.

## 6. Fasi

### Fase 1 — Ricognizione e documenti
- [x] 1.1 Brief e nota archiviati in `team/briefs/`.
- [x] 1.2 Ricognizione segnali, routing, latenza (§2).

### Fase 2 — Codice
- [x] 2.1 Tipi, canale IPC `fx:bio-perception` / `fx:bio-perception-push`,
  preload, inoltro nel main.
- [x] 2.2 Output: invio a 5 Hz dello stato percettivo (sola lettura).
- [x] 2.3 Impostazioni persistite: microfono, uscita, gain, volume,
  intensità. Lo stato ON non si salva.
- [x] 2.4 Grammatica pura `brainVoiceGrammar.ts` + test.
- [x] 2.5 Motore Web Audio `brainVoiceEngine.ts`.
- [x] 2.6 Hook e pannello nella Control Window.

### Fase 2b — Primo riscontro del Capo Supremo (2026-11-30)
- [x] Voce muta: `param.value = …` blocca le automazioni in Electron 33 →
  `setValueAtTime`. Verificato col microfono reale.
- [x] Anti-larsen («non deve fischiare»): notch automatici su picchi stretti
  e fermi.
- [x] Spia CLIP con provenienza (microfono / gain).
- [x] Carattere `profonda` (disposizione del Capo Supremo): pitch −5 st,
  formanti più bassi, saturazione forte con gate, ring fino al 50%.
  Supera pitch 0, ring ≤ 25% e niente saturazione della nota §7.
- [x] «Pulizia voce» proposta e ritirata (sovraingegnerizzazione).
- [x] Carattere `aliena` (disposizione del Capo Supremo): pitch −7 st, ring
  robotica a portante bassa fino al 70%, spazio largo.
- [x] Aliena rifatta sul riscontro del Capo Supremo: pitch −3, voce pulita
  che cede al metallo (fino al 90%), flanger stereo con feedback, eco
  ping-pong con ritorno.
- [x] Aliena meno cupa (pitch +4) e ritmo su nota, timbro e velocità
  (`brainVoiceRhythm.ts`, canale `fx:voice-rhythm`). Supera brief §6 ed
  esclusione beat/kick dalla V1 per decisione del Capo Supremo.
- [x] Aliena cavernosa con autotune duro (fondamentale del microfono →
  nota bersaglio, tonica La 110 Hz, figura sul ritmo).
- [x] Aliena come trasmissione radio dallo spazio: banda stretta, statica e
  toni Quindar solo con la voce.

### Fase 3 — Verifica
- [x] 3.1 `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- [x] 3.2 `pnpm build` (2026-11-30, esito positivo).
- [x] 3.2b Prova del motore in Electron con microfono finto; misura di
  `baseLatency`/`outputLatency` sul Mac di sviluppo (§2).
- [ ] 3.3 Misura della latenza reale con loopback hardware.
- [ ] 3.4 Verifica routing in sala (ricorsione, feedback acustico).
- [ ] 3.5 Collaudo percettivo nei quattro regimi (nota §12).

## 7. Validation Plan

- `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.
- Manuale: ON/OFF senza click; disconnessione del microfono a voce attiva
  → OFF e messaggio; cambio di microfono a voce attiva; uscita chiusa →
  stato percettivo «non disponibile» e ritorno all'identità di base;
  CPU con Brain attivo; nessun rientro della voce nell'analisi musicale.
