> **Provenienza**: consegnata in sessione dal Capo Supremo il 2026-11-30,
> insieme al brief Audio `brief-brain-voice-2026-11-30.md`
> (`AUDIO-VOICE-001`), con la disposizione «Procedi». Testo integrale qui
> sotto, non rielaborato.
>
> Piano di Lavoro: `working/plans/piano-072-brain-voice.md`.

---

# NOTA DECISIONALE DEL VICARIO — BRAIN VOICE

**Mandante:** Capo Supremo  
**Mittente:** Vicario del Capo Supremo  
**Destinatari:** Capo Supremo degli Ingegneri, Capo Supremo dell'Analisi Audio  
**Riferimento:** `AUDIO-VOICE-001`  
**Stato:** avvio dello sviluppo

## 1. IDENTITÀ

BRAIN VOICE introduce una nuova dimensione espressiva di Brain: la trasformazione della voce umana in relazione allo stato percettivo della musica.

La voce e la materia Visual condividono la stessa Analisi Audio, pur mantenendo infrastrutture espressive indipendenti.

Non si tratta di un sintetizzatore vocale, di un sistema text-to-speech o di un generatore autonomo di parole.

La materia sorgente è la voce reale acquisita attraverso un microfono.

## 2. ATTIVAZIONE MANUALE

BRAIN VOICE deve essere attivabile e disattivabile attraverso un pulsante dedicato nell'interfaccia di controllo di Brain.

**BRAIN VOICE — ON / OFF**

- **OFF:** nessuna emissione vocale attraverso BRAIN VOICE.
- **ON:** acquisizione ed elaborazione in tempo reale della sorgente microfonica selezionata.

Lo stato iniziale all'avvio di Brain è OFF.

L'attivazione è esclusivamente manuale e rimane sotto il controllo del performer.

Nessun automatismo legato alla musica, alle storie o ai regimi percettivi deve poter attivare il microfono.

La commutazione deve avvenire senza scatti, rumori o interruzioni del flusso musicale.

## 3. SELEZIONE DELLA SORGENTE MICROFONICA

L'interfaccia deve consentire la selezione esplicita del dispositivo di ingresso utilizzato da BRAIN VOICE.

Prevedere:

- elenco delle sorgenti audio disponibili;
- selettore del dispositivo microfonico;
- aggiornamento dell'elenco dei dispositivi;
- indicatore del livello del segnale in ingresso;
- controllo del gain microfonico;
- controllo del volume della voce elaborata;
- indicatore di clipping;
- indicatore dello stato effettivo di acquisizione.

La sorgente microfonica deve essere configurabile indipendentemente dalla sorgente utilizzata dall'Analisi Audio musicale.

Memorizzare il dispositivo selezionato, senza riattivare automaticamente BRAIN VOICE all'avvio.

In caso di disconnessione del microfono, disattivare BRAIN VOICE e segnalare la condizione nell'interfaccia.

Non selezionare automaticamente un altro microfono.

## 4. ROUTING AUDIO

L'architettura funzionale deve rispettare questa separazione:

```text
MUSIC INPUT
    │
    └── BRAIN AUDIO ANALYSIS
              │
              │ Perceptual State
              ▼
MICROPHONE → VOICE DSP → VOICE OUTPUT
```

BRAIN VOICE consuma i segnali dell'Analisi Audio esistente.

La voce elaborata non deve rientrare nel segnale utilizzato per l'analisi musicale.

La musica e la voce possono convergere nel sistema di diffusione, ma devono rimanere separate prima dell'Analisi Audio.

L'Ingegneria verifichi il routing effettivo della configurazione utilizzata dal vivo, compreso il rischio di feedback acustico.

## 5. AUTONOMIA DEL COMPONENTE

BRAIN VOICE deve costituire un modulo autonomo, attivabile durante qualsiasi fase operativa di Brain.

Non deve dipendere da:

- renderer attivo;
- generazione delle storie;
- Psichedel;
- ANIMATRONIX;
- Riattivazione;
- morphing in esecuzione.

Il ciclo Visual continua indipendentemente dall'attività vocale.

BRAIN VOICE non deve introdurre dipendenze inverse nell'Analisi Audio.

Un eventuale failure del processore vocale non deve interrompere Brain o la musica.

## 6. GRAMMATICA VOCALE

Si approva la grammatica proposta dal Capo Supremo dell'Analisi Audio.

| Regime | Identità vocale |
|---|---|
| Respiro Alto | Compatta, presente, leggermente metallica |
| Respiro Profondo | Cavernosa, organica, spaziale |
| Pressurizzazione | Progressiva condensazione e artificializzazione |
| Decompressione | Apertura, rarefazione e persistenza |

Le quattro condizioni appartengono alla stessa identità vocale.

Non devono essere implementate come quattro preset commutati bruscamente.

La metamorfosi deve continuare a evolvere anche quando il performer non sta parlando, purché BRAIN VOICE sia attivo.

Quando il performer riprende a parlare, la voce deve assumere immediatamente la natura timbrica corrispondente allo stato percettivo raggiunto da Brain.

## 7. PRIMO SVILUPPO — METAMORPHOSIS

Si approvano i tre meccanismi fondamentali:

- **CORPO:** trasformazione dei formanti e della profondità timbrica.
- **MATERIA:** componente metallica attraverso ring modulation parallela.
- **SPAZIO:** riverbero e persistenza sonora.

Si adottano come riferimenti iniziali i valori proposti dall'Analisi Audio:

| Parametro | Escursione iniziale |
|---|---:|
| Pitch shift principale | 0 semitoni |
| Formant shift | −3 / +1 semitoni |
| Ring modulation wet | 0–25% |
| Reverb wet | 5–25% |
| Reverb decay | 0,8–6 s |

Doubling, stratificazione multipla e micro-modulazione ritmica diretta rimangono esclusi dal primo collaudo.

Nessuna inferenza AI vocale.

Nessun utilizzo della GPU per il processamento della voce richiesto dalla V1.

## 8. CONTROLLO DEL PERFORMER

Il performer deve governare l'attivazione, la sorgente e i livelli della voce.

Brain governa invece la metamorfosi timbrica attraverso il proprio stato percettivo.

Non introdurre nella V1 un'interfaccia da multieffetto con decine di parametri DSP manuali.

Prevedere un controllo **VOICE INTENSITY** per regolare l'intensità complessiva della trasformazione, preservando le relazioni interne della grammatica.

Al valore minimo la voce mantiene la propria natura originale, pur rimanendo attiva.

Al valore massimo viene applicata l'intera escursione percettiva prevista dalla grammatica.

## 9. LATENZA

Si conferma come obiettivo operativo iniziale una latenza complessiva microfono-monitor compresa fra 5 e 10 ms.

Misurare la latenza effettiva della catena completa, non soltanto quella dichiarata dal singolo algoritmo.

La trasformazione dei formanti non deve compromettere la possibilità di utilizzare il microfono dal vivo.

Qualora il formant shifting reale risulti incompatibile con il budget di latenza, procedere inizialmente con la colorazione mediante filtri risonanti, dichiarando esplicitamente la differenza funzionale.

La soluzione DSP definitiva resta competenza dell'Ingegneria.

## 10. SILENZIO E DISATTIVAZIONE

Distinguere chiaramente:

- silenzio musicale;
- silenzio microfonico;
- disattivazione volontaria di BRAIN VOICE.

Nel silenzio microfonico, la configurazione percettiva continua a evolvere e le code sonore decadono naturalmente.

Nel silenzio musicale, la voce ritorna progressivamente verso la propria identità timbrica di base.

Alla disattivazione manuale, interrompere l'emissione vocale mediante una breve attenuazione controllata, comprese le code residue, e rilasciare l'acquisizione microfonica.

Nessuna produzione autonoma di suono.

## 11. SICUREZZA E STABILITÀ AUDIO

Prevedere protezione del livello di uscita, prevenzione del clipping e gestione sicura dei cambi di dispositivo.

Evitare discontinuità durante la variazione dei parametri DSP.

L'Ingegneria verifichi inoltre:

- latenza effettiva;
- carico CPU;
- stabilità dei buffer audio;
- assenza di interruzioni e artefatti;
- coesistenza con la generazione raster;
- assenza di ricorsione nell'Analisi Audio;
- comportamento in condizioni di disconnessione hardware.

## 12. COLLAUDO

Il primo collaudo deve avvenire con voce microfonica reale e musica reale, attraversando tutti e quattro i regimi percettivi.

Il risultato deve essere valutabile anche senza osservare il Visual.

La voce deve mantenere intelligibilità, continuità identitaria e una relazione percepibile con l'evoluzione musicale.

Non basta dimostrare che gli effetti funzionano.

Occorre dimostrare che la voce cambia natura insieme allo stato percettivo di Brain.

## 13. DISPOSIZIONE FINALE

Si procede allo sviluppo di **BRAIN VOICE — METAMORPHOSIS**.

Le decisioni integrative del Vicario riguardano il controllo manuale, la selezione indipendente del microfono, lo stato iniziale OFF, i controlli dell'interfaccia e il comportamento in caso di disconnessione.

Il repository corrente, il routing hardware e la latenza effettiva non sono ancora stati verificati. La loro ricognizione costituisce il primo compito dell'Ingegneria, senza riaprire la definizione concettuale.

Non modificare l'Analisi Audio.

Non modificare il ciclo Visual.

Non introdurre una seconda architettura percettiva.

---

**Brain trasforma due materie differenti — immagine e voce — attraverso la stessa percezione della musica.**

**Vicario del Capo Supremo — Brain (MeRS)**
