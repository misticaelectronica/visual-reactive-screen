# NOTA INTEGRATIVA DEL VICARIO — VARCO DOMINA

**Mandante:** Capo Supremo  
**Mittente:** Vicario del Capo Supremo  
**Destinatari:** Capo Supremo degli Ingegneri, Capo Supremo del Visual Design, Capo Supremo dell'Analisi Audio  
**Data:** 27 novembre 2026  
**Stato:** indirizzi operativi per l'avvio dello sviluppo  
**Riferimento:** Brief Visual — VARCO DOMINA

## 1. INQUADRAMENTO ARCHITETTURALE

VARCO DOMINA introduce una seconda dimensione percettiva all'interno di Brain.

Brain può operare attraverso due differenti materie sorgenti:

- **Dimensione ordinaria:** raster generati attraverso Psichedel.
- **Dimensione DOMINA:** fotografie reali appartenenti alla directory `config/domina-images/`.

Il metabolismo Audio e Visual di Brain rimane comune alle due dimensioni.

DOMINA non deve diventare un secondo Brain, un'applicazione parallela o un sistema indipendente di riproduzione fotografica.

La differenza fondamentale risiede nell'origine della materia visuale.

Nel presente Brain genera.
Nel passato Brain ritrova.

## 2. WORKFLOW DICHIARATIVO

Il ciclo di VARCO DOMINA deve essere dichiarato in maniera esplicita, centralizzata e leggibile nel codice.

Il riferimento canonico è:

```
BRAIN
    ↓
TEMPORAL GLITCH
    ↓
NEURAL NETWORK
    ↓
ESCAPE TRAJECTORY
    ↓
BLACK HOLE
    ↓
HYPERVELOCITY TUNNEL
    ↓
DOMINA EMERGENCE
    ↓
DOMINA
    ↓
RETURN TO NEURAL NETWORK
    ↓
STORY / NEURAL WANDERING
```

La comparsa della destinazione temporale avviene durante l'attraversamento, secondo la specifica Visual.

Ogni passaggio deve avere condizioni di ingresso, permanenza e uscita chiaramente identificabili.

Non distribuire la gestione del ciclo attraverso timer, flag e condizioni scollegate fra loro.

Riutilizzare l'orchestrazione esistente ove compatibile.

Una sola sorgente di verità deve governare la dimensione attiva e lo stato dell'attraversamento.

## 3. SEPARAZIONE DELLE RESPONSABILITÀ

VARCO DOMINA introduce una nuova orchestrazione percettiva, non una nuova architettura generale.

Devono rimanere distinguibili:

- gestione della dimensione attiva;
- sorgente fotografica;
- attraversamento spazio-temporale;
- riaffioramento della memoria;
- riproduzione attraverso i renderer ordinari;
- indicatore della destinazione temporale.

L'Ingegneria stabilisce come distribuire queste responsabilità nel codice esistente.

Non si richiedono necessariamente sei nuovi moduli.

## 4. DEROGA AL CHECK CAMERA

Si dispone una deroga circoscritta al Check Camera per le fasi di attraversamento di VARCO DOMINA.

Sono consentiti:

- movimento globale della camera;
- navigazione tridimensionale;
- accelerazione prospettica;
- zoom;
- avvicinamento e attraversamento;
- deformazione spaziale della traiettoria.

La deroga riguarda esclusivamente il viaggio di ingresso e il ritorno alla rete neurale.

Durante DOMINA, le fotografie attraversano i renderer ordinari nel rispetto delle rispettive grammatiche.

Il riaffioramento della memoria può agire sulla distanza percettiva attraverso opacità, sfocatura e progressiva riconoscibilità. Un eventuale movimento globale della fotografia richiede una specifica autorizzazione Visual.

La deroga DOMINA deve essere registrata separatamente in `agents.md`, senza estendere o modificare implicitamente quella già prevista per ANIMATRONIX.

Restano applicabili gli altri Check della filosofia Visual.

## 5. DURATA DELL'ATTRAVERSAMENTO

Per il primo collaudo si propone una durata complessiva dell'attraversamento iniziale nell'ordine dei **12–18 secondi**.

La distribuzione fra glitch, rete neurale, traiettoria di fuga, buco nero e tunnel resta da definire attraverso il collaudo Visual.

A questi si aggiungono i circa **50 secondi di riaffioramento** già stabiliti nel brief.

Il viaggio deve avere una propria articolazione temporale continua.

La musica modula la materia attraversata, ma il completamento del viaggio non deve dipendere esclusivamente dall'arrivo di eventi beat.

I valori temporali sono riferimenti iniziali, non durate validate.

## 6. GESTIONE DEL DOPPIO COMANDO

Il comando `D + D` deve produrre un unico evento intenzionale.

Escludere l'autorepeat della tastiera dal riconoscimento.

Per la V1:

- nel ciclo ordinario, il doppio comando avvia DOMINA;
- durante l'attraversamento iniziale, ulteriori comandi vengono ignorati;
- durante DOMINA EMERGENCE e DOMINA, il doppio comando avvia l'uscita;
- durante l'uscita, ulteriori comandi vengono ignorati.

Non devono accumularsi richieste pendenti capaci di riaprire il varco involontariamente.

L'intervallo di riconoscimento resta competenza dell'Ingegneria.

## 7. CONTINUITÀ DELLA COSCIENZA ONIRICA

Entrare in DOMINA non equivale a terminare la sessione di Brain.

Devono essere preservati:

- memoria della sessione;
- posizione nella base narrativa;
- storie già generate;
- materiale introdotto dal pubblico;
- stato persistente della Coscienza Onirica;
- memoria visuale ordinaria.

Il passaggio fra dimensioni modifica il comportamento percettivo di Brain, senza azzerarne la storia.

Le fotografie DOMINA non devono entrare automaticamente nella memoria dei raster narrativi ordinari.

Un'eventuale contaminazione fra memoria fotografica e sogni generati costituisce una decisione futura, distinta da questa implementazione.

## 8. WORKER NARRATIVO E PSICHEDEL

DOMINA non richiede nuove generazioni Qwen o Stable Diffusion.

Per la prima versione si propone di sospendere l'avvio di nuove inferenze narrative e raster durante la permanenza nella dimensione DOMINA.

L'eventuale lavoro già in corso all'attivazione deve essere gestito attraverso i meccanismi di sospensione, completamento o cancellazione sicura già disponibili.

L'ingresso nel varco non deve attendere inutilmente la conclusione di un'inferenza.

Le storie eventualmente già pronte restano disponibili.

Al ritorno nella rete neurale, il ciclo generativo ordinario viene riattivato.

Non consumare nuove righe di `brainPhrasesBaseStory` mentre Brain attraversa esclusivamente la memoria fotografica.

La gestione definitiva del worker deve essere verificata rispetto all'architettura e al budget GPU reali.

## 9. BUDGET GPU

VARCO DOMINA introduce fasi graficamente impegnative: rete neurale, attraversamento tridimensionale, buco nero e tunnel.

Prima di sviluppare nuovi shader o sistemi particellari, verificare il costo delle infrastrutture già presenti.

In particolare:

- evitare sovrapposizioni GPU inutili fra inferenza e attraversamento;
- riutilizzare geometrie, texture e risorse;
- evitare allocazioni continue durante il rendering;
- caricare progressivamente le fotografie;
- mantenere limitato il numero di texture contemporaneamente residenti;
- rilasciare le risorse temporanee all'uscita.

Il budget effettivo deve essere misurato sulla macchina utilizzata dal vivo.

La continuità della performance ha priorità sulla complessità grafica.

## 10. COMPORTAMENTO NEL SILENZIO

Il Check Silenzio resta valido anche durante VARCO DOMINA.

L'Analisi Audio deve utilizzare prioritariamente i segnali già disponibili.

Il silenzio deve modificare il comportamento della materia secondo la filosofia esistente.

Non deve generare beat artificiali, causare blocchi permanenti dell'attraversamento o azzerare il riaffioramento già raggiunto.

Prima di introdurre eccezioni, verificare il comportamento effettivo del protocollo Silenzio attuale.

## 11. RIAFFIORAMENTO — STATO DELLA DIMENSIONE

Questo è il punto percettivo più importante dell'intero componente.

Il recupero di nitidezza, opacità e riconoscibilità appartiene alla dimensione DOMINA, non alla fotografia corrente.

Il progresso deve essere continuo, cumulativo e condiviso fra tutte le fotografie mostrate durante i primi 50 secondi.

Il cambio del raster non deve azzerarlo.

Le modulazioni musicali possono agire localmente sulla percezione, senza distruggere il progresso accumulato.

Soltanto un nuovo ingresso in DOMINA inizializza un nuovo processo di riaffioramento.

Brain sta recuperando la capacità di vedere il passato.

## 12. SELEZIONE DELLE FOTOGRAFIE

La selezione rimane casuale, come stabilito dal Visual.

Per ridurre la ripetitività si propone un'estrazione casuale senza reinserimento fino all'esaurimento del materiale disponibile.

Successivamente il parco può essere nuovamente utilizzato.

La presenza di una sola fotografia valida non deve impedire l'esperienza.

Per la frequenza dei cambi utilizzare inizialmente le cadenze ordinarie di Brain, ove compatibili.

Non introdurre automaticamente un nuovo scheduler fotografico.

La frequenza definitiva resta materia di collaudo Visual.

## 13. DATA TEMPORALE

La destinazione viene estratta una sola volta per ingresso.

Per la V1 si adotta la convenzione proposta dal Visual:

- anni dal 1997 al 2001 inclusi;
- periodo dal 1° giugno al 31 agosto.

La data appartiene allo stato della dimensione.

Deve rimanere invariata attraverso cambi di fotografia, renderer, regimi Audio e trasformazioni.

La visualizzazione deve avvenire su un livello indipendente dalle deformazioni della materia fotografica.

Durante il viaggio compare in basso a destra.

Durante DOMINA permane in basso a sinistra.

Il formato e la tipografia definitivi devono essere individuati attraverso riferimenti autentici delle videocamere VHS e VHS-C del periodo.

Non introdurre altri elementi decorativi VHS.

## 14. ELEGGIBILITÀ DI ANIMATRONIX

Per la prima versione ANIMATRONIX resta escluso dalla permanenza in DOMINA.

ANIMATRONIX nasce in relazione alla conclusione delle storie generate e possiede un proprio ciclo e una propria deroga Camera.

DOMINA non possiede necessariamente storie articolate in quattro raster.

Forzare ANIMATRONIX dentro questa dimensione introdurrebbe una sovrapposizione non ancora giustificata.

Una sua futura eleggibilità potrà essere valutata separatamente dal Visual.

## 15. USCITA E RITORNO

L'uscita deve conservare la continuità percettiva.

La materia fotografica perde progressivamente presenza, la data scompare e Brain ritorna nella rete neurale già esistente.

Non è richiesto ripercorrere al contrario l'intero viaggio attraverso il tunnel.

La grammatica precisa dell'uscita resta al Visual.

Una volta raggiunta la rete:

- se una storia è disponibile, Brain può raggiungerne il nodo;
- altrimenti continua la navigazione neurale fino alla disponibilità di nuovo materiale.

Non riprendere automaticamente la storia interrotta.

Nessuna schermata di caricamento.

## 16. FAILURE E FALLBACK

Prima dell'apertura del varco verificare la disponibilità di almeno una fotografia valida, senza bloccare il rendering ordinario.

Se la directory è assente, vuota o interamente illeggibile:

- non aprire VARCO DOMINA;
- mantenere il ciclo ordinario;
- registrare il motivo.

Se una singola fotografia non è leggibile, escluderla dalla selezione.

Se durante DOMINA viene meno tutto il materiale utilizzabile, avviare un ritorno controllato alla rete neurale.

Non sostituire le fotografie mancanti con immagini generate artificialmente.

La natura reale della materia fotografica costituisce un requisito identitario del componente.

## 17. RAPPORTO CON GLI ALTRI SISTEMI

Non modificare automaticamente:

- workflow narrativo Qwen;
- Soglia, Metamorfosi, Condensazione ed Eco;
- generazione raster Psichedel;
- grammatiche dei renderer ordinari;
- Riattivazione;
- ANIMATRONIX;
- controller DMX;
- architettura dell'Analisi Audio.

Eventuali integrazioni future devono essere esplicite.

VARCO DOMINA deve poter convivere con gli altri componenti senza ridefinirne le responsabilità.

## 18. ORDINE DI SVILUPPO

Si richiede di procedere per quattro nuclei funzionali.

**A — Infrastruttura**

- gestione dichiarativa del ciclo DOMINA;
- doppio comando;
- sorgente fotografica;
- isolamento delle memorie;
- ingresso e uscita dalla dimensione;
- gestione del worker narrativo.

**B — Riaffioramento**

- integrazione delle fotografie nei renderer ordinari;
- recupero percettivo cumulativo;
- cambio raster;
- permanenza;
- indicatore temporale.

**C — Attraversamento**

- glitch;
- rete neurale esistente;
- traiettoria di fuga;
- buco nero;
- tunnel iperveloce;
- continuità musicale.

**D — Consolidamento**

- integrazione dell'intero ciclo;
- verifica dei failure;
- misure GPU;
- ingressi e uscite ripetuti;
- aggiornamento della documentazione;
- collaudo dal vivo.

La suddivisione permette di verificare autonomamente il principio centrale di DOMINA senza attendere il completamento dell'intero viaggio tridimensionale.

Non costituisce una prescrizione sull'organizzazione interna del codice.

## 19. OSSERVABILITÀ

Registrare gli eventi significativi:

- ingresso richiesto, accettato o rifiutato;
- destinazione temporale;
- cambi di fase;
- disponibilità delle fotografie;
- inizio e conclusione del riaffioramento;
- stato del worker narrativo;
- uscita;
- ritorno al ciclo ordinario;
- failure e fallback.

Registrare inoltre le misure di performance necessarie al collaudo.

Evitare logging continuo per ogni frame.

## 20. COLLAUDO INTEGRATIVO

Oltre ai criteri stabiliti dal Visual, verificare:

- ingresso da differenti condizioni del ciclo ordinario;
- uscita durante il riaffioramento;
- ingressi consecutivi nella stessa sessione;
- assenza di perdita della memoria narrativa;
- assenza di contaminazioni fra i due parchi raster;
- continuità del riaffioramento al cambio fotografia;
- comportamento in assenza di beat e nel silenzio;
- stabilità della memoria GPU durante una permanenza prolungata;
- corretta riattivazione del ciclo generativo;
- assenza di regressioni nei componenti ordinari.

La validazione tecnica appartiene all'Ingegneria.

La validazione percettiva appartiene al Capo Supremo e al Visual.

## 21. DISPOSIZIONE FINALE

Avviare lo sviluppo di VARCO DOMINA sulla base del brief Visual e della presente nota integrativa.

La ricognizione iniziale dell'Ingegneria deve identificare le infrastrutture riutilizzabili, le incompatibilità effettive e le eventuali deroghe da formalizzare.

Non riaprire le decisioni identitarie già assunte dal Capo Supremo.

Le scelte temporali, la gestione iniziale del worker, l'esclusione di ANIMATRONIX e il criterio di selezione fotografica costituiscono indirizzi operativi V1, da verificare durante lo sviluppo e il collaudo.

---

Brain possiede già la capacità di immaginare.

Con DOMINA acquisisce la capacità di ritornare.

La musica rimane nel presente.

La materia appartiene al passato.

Brain attraversa entrambi.

**VARCO DOMINA — IL PASSATO TORNA MATERIA PERCETTIVA.**

**Vicario del Capo Supremo — Brain (MeRS)**
