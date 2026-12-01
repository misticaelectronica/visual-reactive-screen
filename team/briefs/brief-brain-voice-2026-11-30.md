> **Provenienza**: consegnato in sessione dal Capo Supremo il 2026-11-30,
> insieme alla nota del Vicario `nota-vicario-brain-voice-2026-11-30.md`.
> Testo integrale qui sotto; tolti soltanto i residui di incollatura
> (icone dei siti e contatori «+1» accanto alle citazioni) e la resa
> testuale dei controlli del modello interattivo del §7, che non esiste
> nel repository.
>
> Piano di Lavoro: `working/plans/piano-072-brain-voice.md`.

---

# BRAIN VOICE — Studio di fattibilità Audio

**Brief ID:** `AUDIO-VOICE-001`
**Mittente:** Capo Supremo dell'Analisi Audio
**Destinatario:** Vicario del Capo Supremo
**Stato:** proposta per il primo collaudo percettivo

## 1. Decisione fondamentale

La proposta è tecnicamente fattibile e coerente con la filosofia di Brain.

Non realizzerei una voce alla quale vengono applicati effetti in funzione delle frequenze musicali. Realizzerei una **materia vocale che cambia natura insieme allo stato percettivo della musica**.

La distinzione è fondamentale.

Non vogliamo:

`kick → pitch shift`

`high → distorsione`

`low → riverbero`

Vogliamo che la voce acquisisca caratteristiche differenti a seconda del mondo musicale che Brain sta abitando.

La ricerca sugli *Adaptive Digital Audio Effects* offre un fondamento tecnico pertinente: i parametri di un effetto possono essere governati dalle caratteristiche estratte da un segnale sonoro. Nel nostro caso il segnale di controllo è la musica, mentre il materiale da trasformare è la voce. (dafx.de)

Brain dispone già dell'architettura percettiva necessaria per sperimentare questo principio. Non occorre introdurre una seconda analisi musicale.

## 2. Segnali Audio utilizzabili

Non tutti i segnali disponibili devono necessariamente partecipare alla trasformazione vocale.

Propongo questa gerarchia:

| Segnale              | Funzione nella voce                                  | Temporalità  |
| -------------------- | ---------------------------------------------------- | ------------ |
| `perceptualPressure` | Carattere timbrico, densità, componente artificiale  | Media        |
| `persistence`        | Continuità dell'identità vocale                      | Lenta        |
| `change`             | Intensità della metamorfosi timbrica                 | Rapida       |
| `residual`           | Persistenza della materia vocale e delle code sonore | Lenta        |
| `pressureTrend`      | Direzione della metamorfosi                          | Media        |
| `beatPulse`          | Micro-articolazione ritmica                          | Immediata    |
| `kickEnvelope`       | Sollecitazione locale della componente artificiale   | Immediata    |
| `low`, `lowMid`      | Corpo e profondità timbrica                          | Rapida/Media |
| `mid`, `high`        | Presenza, brillantezza e componente metallica        | Rapida/Media |

Gli stati bio-percettivi governano invece la configurazione complessiva della voce.

**I regimi definiscono la natura della materia vocale; i segnali continui la mantengono viva.**

## 3. I tre meccanismi fondamentali

Non propongo un catalogo di effetti. Propongo tre famiglie di trasformazione, sufficienti a costruire un'identità sonora riconoscibile.

**A. Metamorfosi anatomica**

Formanti e profondità. La stessa voce assume la risonanza di un organismo differente, senza alterare continuamente l'intonazione.

**B. Metamorfosi della materia**

Risonanze metalliche, saturazione controllata e modulazione ad anello. La voce passa dall'organico all'artificiale senza perdere necessariamente la propria identità.

**C. Metamorfosi spaziale**

Stratificazione, delay e riverbero. La voce può essere concentrata in un unico corpo oppure diffondersi in molteplici presenze.

### A. Formanti e profondità

È il meccanismo che considero artisticamente più importante.

Lo spostamento dei formanti permette di alterare la risonanza percepita della voce indipendentemente dalla sua frequenza fondamentale. Esistono tecniche DSP specifiche per separare queste due dimensioni. (dafx.de)

Brain deve poter suggerire:

- una voce più grande del corpo che la produce;
- una voce cavernosa;
- una voce sottile e innaturale;
- una presenza non completamente umana.

Il pitch non deve inseguire la musica.

**Modificare l'anatomia percepita della voce è molto più interessante che farne oscillare continuamente l'intonazione.**

### B. Componente metallica e artificiale

Utilizzerei principalmente una modulazione ad anello (*ring modulation*) miscelata in parallelo alla voce principale.

Questa tecnica genera componenti spettrali laterali che possono produrre un carattere metallico e inarmonico. È particolarmente adatta alla trasformazione di una voce in una presenza artificiale. (mdpi.com)

La componente artificiale dovrebbe emergere soprattutto quando la costrizione musicale cresce.

Non deve necessariamente sostituire la voce originale.

### C. Stratificazione e spazialità

Utilizzerei una combinazione contenuta di:

- una presenza vocale centrale;
- una o due copie timbricamente differenziate;
- delay;
- riverbero.

La stratificazione deve suggerire che Brain possiede più profondità della singola voce fisica.

Non deve diventare permanentemente un coro.

I ritardi brevi possono creare sensazione di molteplicità, mentre riverberi più estesi suggeriscono distanza e persistenza. Code eccessive possono però compromettere l'intelligibilità. (helpx.adobe.com)

## 4. Grammatica vocale dei quattro stati

Propongo quattro configurazioni timbriche appartenenti alla stessa identità vocale.

**RESPIRO ALTO**

Voce compatta, presente, autorevole, leggermente metallica. Spazialità controllata. Micro-articolazione ritmica senza tremolo invadente.

**RESPIRO PROFONDO**

Voce cavernosa, diffusa, organica, stratificata. Formanti più profondi, minore durezza metallica e maggiore persistenza spaziale.

**PRESSURIZED**

Progressiva condensazione della voce. Crescita delle risonanze artificiali, maggiore presenza, contrazione dello spazio e aumento della consistenza timbrica.

**DECOMPRESSION**

Progressiva liberazione della voce. La componente metallica cede, lo spazio si apre, la materia si diffonde e lascia tracce sonore più persistenti.

Queste configurazioni non devono essere quattro preset commutati istantaneamente.

Devono essere quattro regioni della stessa grammatica timbrica, fra le quali la voce può trasformarsi in continuità.

## 5. Relazione fra segnali e parametri DSP

| Parametro DSP       | Segnali principali             | Comportamento proposto               |
| ------------------- | ------------------------------ | ------------------------------------ |
| Formant shift       | Regime, `perceptualPressure`   | Metamorfosi anatomica lenta          |
| Ring modulation mix | `perceptualPressure`, `change` | Crescita della materia artificiale   |
| Resonant filter     | `lowMid`, `mid`, `high`        | Colorazione timbrica controllata     |
| Saturation drive    | `perceptualPressure`           | Condensazione della voce             |
| Vocal doubling      | Regime, `persistence`          | Molteplicità progressiva             |
| Reverb mix          | Regime, `pressureTrend`        | Apertura e contrazione dello spazio  |
| Reverb decay        | `residual`                     | Persistenza della materia precedente |
| Micro-modulation    | `kickEnvelope`, `beatPulse`    | Piccole sollecitazioni ritmiche      |

Una precisazione importante: `persistence` non deve significare automaticamente maggiore stratificazione, così come `change` non deve significare automaticamente maggiore distorsione.

Questi segnali devono regolare la stabilità e la velocità delle trasformazioni all'interno della grammatica scelta.

## 6. Tre velocità di trasformazione

La voce deve possedere temporalità differenti.

**Immediata**

30–150 ms

Micro-articolazione ritmica, accenti timbrici, risonanze locali.

**Metamorfosi**

0,5–3 secondi

Formanti, carattere metallico, condensazione e apertura timbrica.

**Memoria**

3–15 secondi

Spazialità, stratificazione, persistenza della configurazione precedente.

Questi intervalli sono ordini di grandezza proposti per il collaudo, non soglie normative validate.

La voce deve reagire rapidamente senza cambiare identità a ogni kick.

In particolare, nessun transiente musicale deve determinare direttamente un salto significativo dei formanti o del pitch.

## 7. Simulazione concettuale della trasformazione

Il seguente modello interattivo illustra la relazione proposta fra stato musicale e materia vocale. Non è un processore DSP e non produce audio.

### Modello concettuale BRAIN VOICE

Stati selezionabili: Respiro Alto, Respiro Profondo, Pressurized, Decompression.

Esempio mostrato: perceptual pressure 0.65, change 0.25, residual 0.45 →
componente metallica 55%, profondità dei formanti 41%, apertura spaziale
38%, persistenza delle code 51%, metamorfosi timbrica 25%.

Valori illustrativi. Le relazioni numeriche non costituiscono una specifica implementativa.

## 8. Comportamento nel silenzio

Occorre distinguere tre condizioni.

| Condizione                            | Comportamento                                                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Musica presente, microfono silenzioso | La configurazione timbrica continua a evolvere. Le code vocali già generate possono decadere naturalmente. |
| Musica assente, voce presente         | La voce ritorna progressivamente a un'identità timbrica di base, stabile e intelligibile.                  |
| Musica e voce assenti                 | Le code residue terminano. Nessuna generazione autonoma di suono.                                          |

Il silenzio musicale non deve essere automaticamente interpretato come `RESPIRO PROFONDO`.

L'assenza del materiale musicale e una configurazione musicale a bassa costrizione sono condizioni differenti.

Durante una breve interruzione della musica la voce può conservare la memoria timbrica precedente, senza reagire con un reset improvviso.

## 9. Architettura e prevenzione della ricorsione

Questo è un requisito inderogabile.

Musica → Controllo DSP → Segnale vocale

L'Analisi Audio deve ricevere il bus musicale prima della somma con la voce elaborata.

Non deve analizzare il Master contenente BRAIN VOICE.

Altrimenti si potrebbe produrre una ricorsione indesiderata:

`pressione musicale → distorsione vocale → aumento dell'energia analizzata → ulteriore distorsione vocale`

È necessario prevenire separatamente anche il feedback acustico fra diffusori e microfono.

Il processore vocale può naturalmente analizzare il microfono per operazioni strettamente DSP, come controllo del livello, stima della fondamentale o dei formanti. Questo non costituisce una seconda Analisi Musicale.

## 10. Fattibilità e complessità computazionale

| Effetto                   | Costo relativo   | Latenza algoritmica indicativa      |
| ------------------------- | ---------------- | ----------------------------------- |
| Ring modulation           | Molto basso      | Trascurabile                        |
| Filtri risonanti IIR      | Molto basso      | Trascurabile                        |
| Saturazione               | Basso            | Bassa, dipendente dall'oversampling |
| Delay                     | Basso            | Ritardo intenzionale della copia    |
| Chorus / doubling         | Basso            | Ritardo intenzionale delle copie    |
| Riverbero algoritmico     | Basso/medio      | Dipendente dalla struttura          |
| Formant shifting reale    | Medio            | Dipendente dall'algoritmo           |
| Pitch shifting di qualità | Medio/alto       | Potenzialmente significativa        |
| Voice conversion neurale  | Alto e variabile | Dipendente dal modello              |

Non utilizzerei modelli AI per il primo collaudo.

La trasformazione richiesta può essere ottenuta attraverso DSP tradizionale, senza introdurre nuovi modelli, inferenza neurale o dipendenze dalla GPU già impegnata nelle attività visive di Brain.

### Attenzione particolare ai formanti

Non tutti i processori dichiarati *real-time* sono realmente adatti al monitoraggio vocale dal vivo.

Per esempio, la documentazione ufficiale di Rubber Band LiveShifter indica una latenza di **50 ms o superiore**, a seconda della configurazione, nonostante il supporto all'elaborazione in tempo reale e alla modifica indipendente dei formanti. (breakfastquay.com)

Questo lo rende un candidato da valutare, non una scelta automatica per Brain.

## 11. Requisito di latenza

Occorre distinguere:

- latenza della catena microfonica;
- tempo di risposta della modulazione musicale;
- ritardi artistici intenzionali.

Una trasformazione timbrica che evolve in due secondi non deve ritardare di due secondi la voce.

Per il monitoraggio diretto del performer, fisserei questi obiettivi iniziali:

| Latenza complessiva microfono-monitor | Valutazione                         |
| ------------------------------------- | ----------------------------------- |
| Inferiore a 5 ms                      | Ideale                              |
| 5–10 ms                               | Obiettivo operativo                 |
| 10–20 ms                              | Da verificare dal vivo              |
| Oltre 20 ms                           | Critica per il monitoraggio diretto |

La letteratura AES sul monitoraggio live conferma che la tolleranza alla latenza varia molto in funzione dello strumento e della configurazione, con particolare sensibilità nel caso della voce. (aes.org)

Anche la latenza dichiarata dal software non coincide necessariamente con quella complessiva della catena hardware e software. (pmc.ncbi.nlm.nih.gov)

Se la metamorfosi dei formanti richiede una latenza incompatibile con il monitoraggio, la soluzione preferibile è mantenere un monitor diretto della voce e inviare la trasformazione più complessa al pubblico, verificando comunque il rapporto temporale fra le componenti.

## 12. Preservazione dell'intelligibilità

La voce deve conservare un nucleo riconoscibile.

Propongo quindi un principio analogo alla stratificazione della materia visiva:

> La voce originale non deve necessariamente sparire perché la sua materia viene trasformata.

Un nucleo vocale intelligibile deve poter convivere con componenti:

- metalliche;
- deformate;
- profonde;
- stratificate;
- riverberate.

In particolare, il riverbero può essere attenuato durante l'emissione delle parole e riemergere nelle pause. Questa tecnica, nota come *reverb ducking*, permette di mantenere maggiore chiarezza senza rinunciare alle code sonore. (soundonsound.com)

La distruzione completa dell'intelligibilità può eventualmente appartenere a una scelta artistica successiva, ma non deve essere il comportamento ordinario.

## 13. Soluzione minima per il primo collaudo

Consiglio una sola grammatica vocale iniziale.

### BRAIN VOICE — METAMORPHOSIS

**01 — Corpo**

Controllo dei formanti, se compatibile con il budget di latenza; altrimenti colorazione attraverso filtri risonanti.

**02 — Materia**

Ring modulation parallela con intensità controllata dalla pressione musicale.

**03 — Spazio**

Riverbero algoritmico governato dallo stato percettivo e da `residual`.

### Parametri iniziali indicativi

| Parametro                         | Escursione proposta        |
| --------------------------------- | -------------------------- |
| Pitch shift della voce principale | 0 semitoni                 |
| Formant shift                     | Da −3 a +1 semitoni        |
| Ring modulation wet               | 0–25%                      |
| Riverbero wet                     | 5–25%                      |
| Riverbero decay                   | 0,8–6 s                    |
| Micro-modulazione ritmica         | Disattivata nel primo test |

Rimanderei il doubling, la stratificazione multipla e la modulazione diretta sul beat al secondo collaudo.

I valori indicati sono punti di partenza da verificare all'ascolto. Non sono ancora tarature definitive.

## 14. Gate di accettazione percettiva

Il primo collaudo deve verificare il comportamento della stessa voce durante quattro condizioni musicali.

| Materiale musicale                | Risultato atteso                             |
| --------------------------------- | -------------------------------------------- |
| Techno ipnotica pressata          | Voce compatta, artificiale, presente         |
| Decompressione reale              | Liberazione progressiva della materia vocale |
| Ambient techno assestata          | Voce profonda, organica e spaziale           |
| Ricostruzione tech-house o techno | Progressiva ricondensazione della voce       |

Il collaudo è positivo se:

- la trasformazione è riconoscibile anche senza osservare il Visual;
- la voce conserva una propria identità attraverso i quattro stati;
- la metamorfosi accompagna realmente lo sviluppo musicale;
- non si percepiscono salti timbrici arbitrari;
- l'intelligibilità rimane adeguata;
- non esiste ricorsione fra Voice DSP e Analisi Audio;
- non si introducono interruzioni audio o degradazioni apprezzabili delle prestazioni di Brain.

## 15. Direttiva all'Ingegneria

Non modificare l'Analisi Audio per soddisfare BRAIN VOICE.

Il modulo vocale deve essere un consumatore dei segnali percettivi già disponibili, esattamente come gli altri domini espressivi di Brain.

Non introdurre nuovi stati bio-percettivi.

Non introdurre una seconda analisi musicale.

Non introdurre AI vocale nel primo collaudo.

Prima dell'implementazione occorre verificare la disponibilità effettiva dei segnali nell'attuale versione di Brain, il routing audio e il budget di latenza della piattaforma. Non avendo ispezionato il sorgente corrente né misurato l'hardware di produzione, la fattibilità architetturale è confermata in linea di principio, non ancora certificata sulla build.

## Riferimenti teorici e tecnici

- Implementation Strategies for Adaptive Digital Audio Effects — DAFx: https://www.dafx.de/papers/DAFX02_Verfaille_Arfib_adaptive_DAFx.pdf
- Frequency-domain techniques for high-quality voice modification — DAFx: https://dafx.de/paper-archive/details/DS-eQojYUOBjl4DxwEBi7g
- A History of Audio Effects: https://www.mdpi.com/2076-3417/10/3/791
- The Effects of Latency on Live Sound Monitoring — AES: https://aes.org/publications/elibrary/elibrary-page/?id=14256
- Minimizing Hardware and Software Latencies in Speech Research: https://pmc.ncbi.nlm.nih.gov/articles/PMC7872729/
- Rubber Band LiveShifter — documentazione tecnica: https://breakfastquay.com/rubberband/code-doc/classRubberBand_1_1RubberBandLiveShifter.html

Le fonti sostengono la fattibilità delle tecniche DSP; le associazioni fra stati Brain e caratteri vocali costituiscono invece la mia proposta percettiva originale, da validare dal vivo.

## Formula normativa finale

> **La musica non deve applicare effetti alla voce. Deve modificarne progressivamente la natura.**
>
> Durante la pressurizzazione la voce si condensa e acquista consistenza artificiale. Durante la decompressione si apre e libera materia. Nel Respiro Alto abita un corpo compatto e fortemente presente. Nel Respiro Profondo abita una materia organica, dilatata e persistente.
>
> La stessa coscienza percettiva governa così due materie differenti: immagine e voce.

**Capo Supremo dell'Analisi Audio — Brain (MeRS)**
