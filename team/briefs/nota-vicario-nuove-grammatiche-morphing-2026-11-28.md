> **Provenienza**: consegnata in sessione dal Capo Supremo il 2026-11-28,
> dopo il brief Visual `brief-nuove-grammatiche-morphing-2026-11-28.md`.
> Testo integrale qui sotto, non rielaborato.
>
> Piano di Lavoro: `working/plans/piano-068-nuove-grammatiche-morphing.md`.

---

# NOTA INTEGRATIVA DEL VICARIO — NUOVE GRAMMATICHE DI MORPHING

**Mandante:** Capo Supremo  
**Mittente:** Vicario del Capo Supremo  
**Destinatari:** Capo Supremo degli Ingegneri, Capo Supremo del Visual Design, Capo Supremo dell'Analisi Audio  
**Data:** 28 novembre 2026  
**Stato:** avvio dello sviluppo  
**Riferimento:** Brief Visual — Nuove grammatiche di morphing per Brain

## 1. DISPOSIZIONE

Si procede allo sviluppo delle nuove grammatiche di morphing secondo il brief Visual.

Le sei grammatiche costituiscono un'evoluzione del linguaggio percettivo di Brain.

L'intervento deve consolidare la capacità di trasformare la materia durante il passaggio fra differenti stati visuali, superando progressivamente l'utilizzo della dissolvenza come soluzione ordinaria.

## 2. DISATTIVAZIONE DI 2001

Disattivare dal comportamento operativo di Brain:

- il riferimento a «2001»;
- le date in sovrimpressione;
- il VHS timecode diegetico;
- gli automatismi legati all'immaginario retro-temporale;
- la nostalgia come grammatica visuale sistematica.

La disposizione riguarda anche eventuali configurazioni salvate che riattivino tali comportamenti automaticamente.

Non confondere la cronologia diegetica con i timestamp tecnici utilizzati per log, diagnostica e persistenza.

Per quanto riguarda VARCO DOMINA, la precedente specifica fondava parte della propria identità sulla destinazione temporale e sulla data VHS. Si dispone pertanto la sospensione operativa di quella grammatica temporale, senza cancellare indiscriminatamente il lavoro eventualmente già svolto.

Un suo eventuale recupero richiederà una specifica decisione del Capo Supremo.

## 3. ARCHITETTURA

Le nuove grammatiche devono appartenere all'infrastruttura Visual esistente.

Prima dell'implementazione, l'Ingegneria deve verificare:

- sistema delle transizioni;
- plugin renderer;
- `BrainRendererHost`;
- libreria delle sequenze;
- grammatiche di morphing già disponibili;
- gestione delle texture sorgente e destinazione;
- lifecycle delle trasformazioni;
- budget GPU.

Non introdurre un secondo motore di morphing se quello esistente può accogliere le nuove grammatiche.

Non duplicare scheduler, orchestratori, meccanismi di selezione o sistemi di gestione Audio.

La ricognizione deve precedere le scelte strutturali.

## 4. CLASSIFICAZIONE FUNZIONALE

Mantenere distinguibili tre funzioni:

**Morphing di transizione**

Trasforma il passaggio fra due stati visuali, con una sorgente e una destinazione identificabili.

**Morphing di permanenza**

La grammatica continua a elaborare la materia durante un intervallo di permanenza, mantenendo il rapporto con la musica.

**Morphing di riemersione**

La materia recupera progressivamente presenza e riconoscibilità attraverso una specifica grammatica Visual.

Questa distinzione è funzionale. Non implica necessariamente tre motori, tre classi o tre architetture differenti.

La stessa grammatica può essere eleggibile per più funzioni.

## 5. MATERIA SORGENTE E DESTINAZIONE

Ogni grammatica deve stabilire una relazione concreta con la materia che riceve.

Nel caso di una transizione A → B, il risultato deve essere riconducibile sia allo stato di partenza sia a quello di destinazione.

Evitare il comportamento:

A → animazione astratta indipendente → B

quando l'animazione intermedia non conserva alcuna relazione percettiva con A o B.

Le membrane, i pannelli, i bordi, le slices e i residui luminosi devono operare sulla materia visuale.

Non devono diventare semplici overlay decorativi.

## 6. MORPHING E OCCLUSIONE

Non tutte le grammatiche proposte operano attraverso una deformazione geometrica.

Black Panel Reveal e Occlusion Void Morph lavorano principalmente attraverso apparizione, occultamento e riemersione della materia.

Fluid Lattice Morph opera invece attraverso deformazione, aggregazione e fusione.

Questa differenza va preservata.

Non forzare tutte le grammatiche dentro lo stesso algoritmo soltanto perché appartengono alla stessa famiglia Visual.

L'unità deve risiedere nel linguaggio e nel contratto funzionale, lasciando autonomia alle singole implementazioni.

## 7. VINCOLI NORMATIVI

Restano validi:

- Check Camera;
- Check Materia;
- Check Silenzio;
- Check Beatmatch;
- Check Transizione;
- autonomia dei componenti;
- separazione delle responsabilità Audio e Visual.

Non viene introdotta alcuna nuova deroga Camera.

Il movimento locale di un pannello, di una membrana o di una porzione di materia è compatibile con la stabilità della camera globale.

Eventuali trasformazioni dell'intero quadro devono essere valutate rispetto alle deroghe già esistenti.

La presenza del nero come spazio operativo è autorizzata dalla grammatica Visual. Non deve però diventare una schermata nera dovuta ad attese tecniche, caricamenti o perdita del contenuto.

## 8. RAPPORTO CON L'ANALISI AUDIO

La mappa musicale proposta dal Visual costituisce un orientamento percettivo iniziale.

Il Capo Supremo dell'Analisi Audio deve verificare la disponibilità e l'adeguatezza dei segnali:

- `low`;
- `lowMid`;
- `mid`;
- `high`;
- `beatPulse`;
- `beatPhase`;
- regimi percettivi esistenti.

Non si autorizzano nuovi algoritmi Audio per questo intervento.

Particolare attenzione al rischio che le alte frequenze assumano nuovamente un peso percettivo sproporzionato.

Le basse frequenze, la massa, la viscosità e il ritmo devono avere una presenza strutturale nelle trasformazioni.

Le alte frequenze devono poter articolare il dettaglio senza monopolizzare il movimento.

La musica governa l'articolazione della materia. Il completamento tecnico della transizione deve comunque rispettare il lifecycle e il protocollo Silenzio esistenti, evitando blocchi indefiniti.

## 9. COLOR STATE

Le palette proposte dal Visual costituiscono riferimenti estetici delle nuove grammatiche.

Non autorizzano automaticamente:

- una nuova palette globale;
- una modifica del Color State esistente;
- associazioni universali fra colori e frequenze;
- la sostituzione sistematica dei colori della materia sorgente.

La relazione fra colore, materia e trasformazione appartiene alla singola grammatica.

Non introdurre un nuovo sottosistema cromatico.

## 10. ADOZIONE PROGRESSIVA

| Versione | Grammatiche introdotte | Totale |
|---|---|---:|
| V1 | Black Panel Reveal, Fluid Lattice Morph | 2 |
| V2 | Signal Slice Morph, Lumen Memory Bleed | 4 |
| V3 | Thermal Edge Bloom, Occlusion Void Morph, composizione delle micro-sequenze | 6 |

### V1 — Priorità immediata

Black Panel Reveal e Fluid Lattice Morph devono essere sviluppati e resi collaudabili individualmente.

Rappresentano due principi percettivi sufficientemente differenti:

- attraversamento mediante pannelli e vuoto;
- trasformazione fluida della materia.

La V1 deve dimostrare che entrambe possono convivere nella stessa infrastruttura senza perdere la propria identità.

### V2 — Articolazione ritmica e residuo

Signal Slice Morph e Lumen Memory Bleed introducono due ulteriori polarità:

- incisione ritmica del segnale;
- persistenza e trasferimento della materia luminosa.

### V3 — Composizione

Completamento della libreria e introduzione delle micro-sequenze definite dal Visual.

La composizione deve utilizzare grammatiche già funzionanti e collaudate.

Non costruire anticipatamente un linguaggio di programmazione delle sequenze o un editor dedicato.

## 11. SEQUENZE DICHIARATIVE

La composizione delle grammatiche deve risultare leggibile e dichiarativa.

Esempio:

`Black Panel Reveal → Fluid Lattice Morph → Thermal Edge Bloom`

La sequenza dichiara l'ordine delle grammatiche.

Ogni grammatica mantiene le proprie responsabilità, la propria materia e il proprio comportamento musicale.

Verificare il riuso della libreria di sequenze già esistente prima di introdurre nuove strutture.

Evitare concatenazioni hardcoded distribuite nel codice.

Il sistema deve mantenere continuità percettiva anche nei passaggi interni fra una grammatica e la successiva.

## 12. RAPPORTO CON CROSSFADE E DISSOLVENZE

La dissolvenza non viene vietata come strumento tecnico.

Viene superata come soluzione percettiva dominante.

Può continuare a svolgere funzioni circoscritte di raccordo, quando necessarie alla continuità del rendering.

Non deve invece mascherare l'assenza o il fallimento di una grammatica di morphing.

Qualsiasi fallback deve essere esplicito e osservabile.

Una grammatica non deve essere dichiarata eseguita correttamente se il sistema ha mostrato soltanto un crossfade.

## 13. BUDGET GPU

Le nuove grammatiche devono convivere con l'attività ordinaria di Brain.

Verificare in particolare:

- costo dei passaggi multipli di rendering;
- texture contemporaneamente residenti;
- eventuali buffer di persistenza;
- costo delle deformazioni e delle estrazioni dei contorni;
- contesa con la generazione raster;
- stabilità durante sessioni prolungate.

Non introdurre nuove inferenze AI per realizzare queste grammatiche.

Il materiale disponibile deve essere trasformato attraverso la pipeline grafica.

Le prestazioni devono essere misurate sulla macchina utilizzata dal vivo.

## 14. OSSERVABILITÀ

Per ogni esecuzione deve essere possibile ricostruire:

- grammatica selezionata;
- funzione svolta;
- sorgente e destinazione;
- eventuale sequenza di appartenenza;
- regime percettivo;
- durata;
- conclusione;
- eventuale failure o fallback.

Evitare logging continuo per ogni frame.

## 15. COLLAUDO

L'Ingegneria verifica lifecycle, integrazione, stabilità, prestazioni e rispetto dei vincoli.

Il Visual verifica la riconoscibilità delle singole grammatiche, la qualità della trasformazione e il rapporto con la musica.

Il Capo Supremo valida il risultato percettivo dal vivo.

Non considerare conclusa una grammatica soltanto perché supera i test automatici.

Per la V1 la domanda fondamentale è:

**Black Panel Reveal e Fluid Lattice Morph producono due esperienze percettive realmente differenti, mantenendo entrambe l'identità di Brain?**

Se il risultato è positivo, si procede alla V2.

## 16. FUORI PERIMETRO

Non modificare automaticamente:

- generazione narrativa Qwen;
- Soglia, Metamorfosi, Condensazione ed Eco;
- Psichedel;
- Stable Diffusion;
- memoria narrativa;
- Riattivazione;
- controller DMX;
- grammatiche già validate di ANIMATRONIX.

Eventuali incompatibilità effettive devono essere riportate prima di estendere il perimetro.

## 17. DISPOSIZIONE FINALE

Si autorizza l'avvio della V1.

La prima consegna dell'Ingegneria deve comprendere la ricognizione dell'architettura esistente, l'individuazione dei punti di integrazione e l'implementazione delle due grammatiche prioritarie.

Non si richiede un nuovo tavolo di approvazione per ogni scelta implementativa.

L'Ingegneria proceda nel perimetro stabilito.

Il Visual mantenga la propria autonomia percettiva.

L'Audio preservi la propria autonomia semantica.

Il Vicario garantisca la continuità delle decisioni.

---

**Brain deve acquisire nuove forme di trasformazione senza moltiplicare i propri sistemi.**

**Vicario del Capo Supremo — Brain (MeRS)**
