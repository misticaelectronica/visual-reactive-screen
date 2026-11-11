# Piano di Lavoro: Glitch Max Headroom nel Varco Percettivo

> **ID Piano**: `PIANO-064`  
> **Macrotask di Riferimento**: `MACRO-049`  
> **Data Creazione**: 2026-11-10  
> **Stato**: `COMPLETATO` — collaudo a schermo da eseguire  
> **Autore/Agente**: Agente AI su richiesta del Capo Supremo  

---

## 1. 🎯 Obiettivo del Piano

Richiesta del Capo Supremo: «i glitch tipo Max Headroom, introducili e mettili
nei glitch sulle storie».

Interpretazione adottata (da confermare al collaudo): i «glitch sulle storie»
sono quelli del **Varco Percettivo** (`brainRendererHost.ts`), cioè scurimento,
flash e strisce glitch che coprono gli stalli del denoising e l'inizio del moto
di coscienza. Il renderer `glitch-morph` non è toccato.

---

## 2. 📋 Prerequisiti e Contesto

- **File / Moduli Coinvolti**:
  - `src/renderer/output/brain/brainRendererHost.ts`
  - `src/renderer/output/brain/brainRendererHost.test.ts`
- **Audit preventivo `working/DEPRECATED.md`**:
  - `DEP-001 — NON COINVOLTO`: l'alternanza 80/20 non usa il Varco.
  - `DEP-002 — NON COINVOLTO`: riguarda la generazione testuale, non la resa.

---

## 3. ⚠️ Regole e Vincoli di Sviluppo (da `agents.md`)

- [x] Nessun meccanismo nuovo: stesso armo (`setResourcePressure`), stesso
  inviluppo e stessi moltiplicatori di regime del Varco. Cambia solo la
  grammatica.
- [x] Check Camera: solo bande orizzontali locali; il quadro non trasla.
- [x] Check Silenzio: come tutto il Varco, si attiva per pressione GPU o moto di
  coscienza, mai per l'audio.
- [x] Fasi basse: le frange usano le tinte scure e l'opacità scala con il
  moltiplicatore glitch di regime (0,1 nel respiro profondo, 0,45 nella
  decompressione).
- [x] `lowPowerMode`: 3 bande invece di 5, scatti a 8 fps invece di 12.
- [x] Check Costo: un `drawImage` del fotogramma all'armo (≤ 480 px di
  larghezza), poi al massimo 5 bande per scatto, solo mentre il Varco è
  visibile.

---

## 4. 🛠️ Fasi di Implementazione e Checklist Task

- [x] Scanline statiche (`data-brain-pressure-scanlines`) che seguono
  l'inviluppo.
- [x] Stutter: istantanea del canvas più grande del renderer attivo; bande
  strappate di lato, ridisegnate a scatti e ferme fra uno scatto e l'altro;
  frangia ciano/magenta ai bordi (`data-brain-pressure-headroom`).
- [x] Strisce glitch esistenti: righe al neon sopra la tinta e deriva a scatti
  invece che continua.
- [x] Pulizia in `destroy()`.
- [x] Test: le scanline si accendono nel Varco e tornano a zero alla chiusura;
  le strisce hanno le righe al neon.
- [x] `pnpm typecheck`, eslint, 886 test verdi.
- [x] Collaudo 2026-11-11, «si vede poco». Causa: il glitch durava quanto il
  flash (~250 ms) e il flash bianco lo copriva. Correzione: chiuso il flash,
  il glitch resta pieno 450 ms e cala in 350 ms; 8 bande (4 in low power),
  alte 4–14%, spostate fino al 22%; frangia 6 px; scanline 2 px su 4.
  Il moltiplicatore delle fasi basse non è toccato.
- [ ] Nuovo collaudo a schermo del Capo Supremo.

---

## 5. 🧪 Strategia di Verifica e Validation Plan

- Comandi: `pnpm typecheck`, `pnpm exec vitest run`, `pnpm lint`.
- A schermo: provocare un Varco (denoising di una storia nuova o moto di
  coscienza) e verificare bande strappate a scatti, scanline e strisce al neon.
  Nelle fasi basse il Varco deve restare scuro e discreto.
- Limite noto: con i renderer WebGL senza buffer preservato o solo SVG non c'è
  un canvas leggibile, quindi niente bande strappate; restano scanline e
  strisce al neon.
