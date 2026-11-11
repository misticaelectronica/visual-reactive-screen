# BRIEF — CUT-OUT ANIMATION

> **Destinatario**: Ingegneria (implementazione del renderer Brain CUT-OUT).
> **Provenienza**: consegnato dal Capo Supremo in sessione il 2026-11-10,
> con la frase «questo è il nuovo render di brain». Testo integrale qui
> sotto, non rielaborato.
> **Decisioni del Capo Supremo prese nella stessa sessione** (risposte a
> domande dell'Ingegneria, non parte del testo del brief):
> 1. tempo dei gesti: **gesti a evento**. Un gesto parte solo su un evento
>    musicale, muove un solo elemento, si ferma e tiene la posizione; in
>    silenzio tutto resta fermo. Nessuna deroga al Check Silenzio;
> 2. ricostruzione delle parti nascoste: **riempimento locale** in Canvas2D
>    alla preparazione, niente inpainting generativo;
> 3. selezione: **mazzo ordinario «Tutti per storia» e pool dei regimi bassi**.
>
> Piano di Lavoro: `working/plans/piano-062-cut-out-animation.md`.

---

Animazione per elementi separati con movimento minimo

## Obiettivo

Realizzare animazioni a partire da immagini statiche, utilizzando la tecnica
della Cut-out Animation. L'immagine originale viene scomposta in elementi
visivi indipendenti, animati attraverso movimenti minimi, lenti e selettivi,
senza richiedere il ridisegno dei singoli fotogrammi.

## 1. Principio visivo

L'immagine mantiene una composizione prevalentemente statica. Il movimento
interessa soltanto alcuni elementi, mentre il resto della scena conserva la
propria immobilità.

L'animazione deve risultare percepibile senza diventare necessariamente il
centro dell'attenzione. Il movimento può essere intermittente, quasi
impercettibile o completamente assente per determinati intervalli.

## 2. Scomposizione dell'immagine

L'immagine viene organizzata in livelli indipendenti, preservando la
composizione originale.

- Sfondo: generalmente statico.
- Elementi principali: figure, oggetti o forme suddivisi in componenti mobili.
- Elementi secondari: dettagli che possono muoversi indipendentemente.
- Livelli di profondità: elementi sovrapposti che consentono piccoli
  spostamenti relativi.

Le parti nascoste dagli elementi ritagliati devono essere ricostruite, quando
necessario, per evitare vuoti durante il movimento.

## 3. Movimento

Utilizzare trasformazioni geometriche semplici:

- Traslazioni orizzontali e verticali di ampiezza ridotta.
- Rotazioni minime attorno a punti di articolazione.
- Oscillazioni lente e irregolari.
- Variazioni contenute di scala.
- Deformazioni locali limitate, quando compatibili con l'immagine originale.
- Movimenti indipendenti di singole parti della figura.

Il movimento deve derivare dalle possibilità articolatorie e compositive
dell'immagine, senza introdurre dinamiche estranee alla sua struttura.

## 4. Temporalità

L'animazione utilizza una temporalità discontinua, caratterizzata da lunghi
intervalli di immobilità e brevi manifestazioni di movimento.

Sono ammesse sequenze nelle quali un singolo elemento si sposta leggermente,
si arresta e mantiene la nuova posizione.

Evitare oscillazioni perfettamente periodiche, movimenti simultanei di tutti
gli elementi e cicli meccanicamente riconoscibili, salvo quando costituiscono
una precisa scelta espressiva.

## 5. Continuità visiva

Preservare l'identità grafica dell'immagine originale.

Contorni, texture, proporzioni, rapporti spaziali e caratteristiche dei
materiali devono rimanere coerenti durante tutta l'animazione.

I livelli possono sovrapporsi e muoversi reciprocamente, ma devono mantenere
una relazione visiva credibile con la composizione di partenza.

La separazione degli elementi non deve produrre necessariamente l'effetto di
un personaggio articolato come una marionetta.

## 6. Rapporto tra staticità e movimento

La staticità costituisce una componente attiva della composizione.

Una scena può mantenersi immobile per diversi secondi prima che un singolo
dettaglio introduca una variazione.

Il movimento può interrompersi senza completare un gesto e riprendere
successivamente con una direzione o intensità differente.

L'immagine può anche attraversare lunghi intervalli senza alcuna
trasformazione visibile.

## 7. Vincoli espressivi

Evitare:

- Animazione continua dell'intera composizione.
- Movimenti eccessivamente fluidi o elastici.
- Effetti di movimento automatico applicati indiscriminatamente.
- Zoom e panoramiche utilizzati come sostituti dell'animazione degli elementi.
- Deformazioni che alterano l'identità delle figure.
- Movimenti decorativi privi di relazione con la composizione.
- Necessità di animare ogni elemento presente nell'immagine.

## 8. Risultato atteso

Una sequenza in cui l'immagine conserva le qualità di un'illustrazione
statica, mentre alcuni elementi acquisiscono temporaneamente una propria
autonomia.

Il riferimento è la Cut-out Animation applicata secondo i principi della
Limited Animation giapponese: economia del movimento, persistenza
dell'immagine, articolazione selettiva degli elementi e valorizzazione degli
intervalli di immobilità.

L'animazione deve poter funzionare anche quando la maggior parte
dell'immagine rimane ferma.
