# QGZ Learning Path | Roadmap di sviluppo didattico

**Ultimo aggiornamento:** 23.12.2026

Documento interno: fonte di riferimento per lo sviluppo didattico del Learning Path.
Leggerlo prima di riprendere il lavoro in una nuova chat; aggiornarlo alla fine di ogni fase.
Sta in `.github/` perché questa cartella non viene pubblicata sul sito. Il repository è però
pubblico su GitHub: non inserire qui dati riservati.

- Contenuti: `data/puzzles.json`, generati da `tools/puzzle-gen/content/` (non modificare solo il JSON).
- Documentazione tecnica: `PUZZLES.md`, `tools/puzzle-gen/README.md`, `tools/learning-path/README.md`.
- Analisi completa della Fase 1, unità per unità: https://claude.ai/artifact/NLLi3XX8U9iP9czrvVc6Js (privata, account di Adela).

## 1. Stato delle fasi

| Fase | Contenuto | Stato |
|---|---|---|
| 1 | Analisi del materiale esistente | Completed (22.12.2026) |
| 2 | Tactics | Completed (22.12.2026) |
| 3 | Principles and Plans | Completed (22.12.2026) |
| 4 | Openings | Completed (23.12.2026) |
| 5 | Endgames | Completed (23.12.2026) |
| 6 | Advanced Insight | Pending (attende autorizzazione) |
| 7 | Review & Practice e Checkpoints | Pending |
| 8 | Revisione didattica finale | Pending |

Fasi completate: 5/8

**Prossima attività:** Fase 6, Advanced Insight (note brevi e facoltative, solo dove c'è un'eccezione significativa). Non iniziare senza l'autorizzazione di Adela.

**Fuori da queste otto fasi (24.12.2026, piano della Product Experience Audit):**
- **Chess Fundamentals** (`?mode=basics`, `data/fundamentals.json`): dalla scacchiera alla prima partita, per chi non ha mai giocato: sei argomenti, 30 lezioni più 6 checkpoint, 157 passi (i 74 della prima versione hanno mantenuto il loro ID). Metodo: Discover, Understand, Practise, Play, Remember. Sezione autonoma, non è una quinta categoria; si apre dalla schermata iniziale (Find your starting point) e dal Learning Path, e alla fine porta a Principles and Plans. Non conta per le Skills. I materiali QGZ Kids sono serviti solo come riferimento per argomenti e ordine; testi ed esercizi sono nuovi.
- **Chess Skills Assessment** (`?mode=assess`, prima versione «Placement Assessment»): valutazione adattiva per categoria, da 5 a 12 esercizi, con pausa e ripresa; il risultato si applica solo se la persona lo sceglie. Lo stesso metodo apre una singola unità. Metodo e soglie: in testa a `js/puzzles/placement.js`. Usa in lettura gli esercizi esistenti scelti da `tools/assessment/build.py`. Per le Fasi 6-8: dopo ogni modifica agli esercizi eseguire `python3 tools/assessment/build.py --scan`; ogni argomento deve conservarne almeno 6 adatti al test.
- L'unità finale si chiama ora «Final Review» / «Abschlusswiederholung» (prima «Review & Practice»). Nessun esercizio, ID, livello o metodo delle otto fasi è cambiato.

## 2. Decisioni didattiche approvate (richiesta di Adela, 22.12.2026)

- Comprensione, ragionamento autonomo e metodo socratico prima della memorizzazione. Niente Elo, classifiche o premi virtuali.
- La difficoltà nasce dal ragionamento richiesto, non dalla lunghezza delle varianti.
- Nessuna quantità uniforme di esercizi o di tipologie: decide il bisogno didattico. Ogni esercizio ha una finalità identificabile.
- Domande, hint e spiegazioni specifici per la posizione; niente testi da template.
- Advanced Insight: note brevi, facoltative, distinguibili, solo dove c'è un'eccezione significativa.
- Testi generici ed errori degli esercizi esistenti: si correggono categoria per categoria, mantenendo gli ID (approvato con la Fase 2).
- **Finali di donna: nuova unità dedicata** (approvato il 22.12.2026; realizzata nella Fase 5 come `queen-endings`).
- Una fase alla volta, con riepilogo «Development Status / Next Step» e autorizzazione prima della successiva.

**Requisiti permanenti:** ID persistenti; account, progressi e statistiche preservati; niente nuovi blocchi di unità o
checkpoint già aperti; indicatore «+N new exercises» rispettato; compatibilità con Skills, Training Statistics e
Review & Practice; livello e competenza corretti per ogni esercizio; validazione con Stockfish, ma non come unico
criterio; alternative valide accettate; EN e DE sempre insieme; nessuna modifica a design, navigazione, Puzzles o Class Mode.

## 3. Numero degli esercizi

| Categoria | Unità | Checkpoint | Review & Practice | Totale iniziale (22.12.2026) | Dopo espansione |
|---|---|---|---|---|---|
| Principles and Plans | 167 (era 129) | 15 | 25 | 169 | **207** |
| Openings | 185 (era 126) | 14 | 25 | 165 | **224** |
| Tactics | 186 (era 118) | 16 | 25 | 159 | **227** |
| Endgames | 115 (era 71) | 12 (era 10) | 25 | 106 | **152** |
| **Totale** | **653** (era 444) | **57** | **100** | **599** | **810** |

Livelli Easy / Medium / Hard / Extra Hard: 141 / 299 / 295 / 75 (prima della Fase 2: 99 / 178 / 198 / 124; dopo la Fase 2: 111 / 216 / 219 / 121; dopo la Fase 3: 121 / 240 / 241 / 103; dopo la Fase 4: 130 / 272 / 270 / 92).
Origine: 479 scritti a mano (68 nella Fase 2, ID `t2-`; 38 nella Fase 3, ID `p3-`; 59 nella Fase 4, ID `o4-`; 46 nella Fase 5, ID `e5-`), 331 generati da template (ID `lp-` e `lpf-`, esclusi `lp-game-*` e `lp-cmp-*`).

## 4. Risultati della Fase 1 (situazione prima della Fase 2)

- Il problema principale è la qualità dei testi generati: 10 titoli, 19 regole finali e 68 domande diverse per 331 esercizi; il motivo tattico o il piano non viene spiegato.
- Difficoltà assegnata per tipologia: tutti i 63 Candidate Moves sono Extra Hard, tutti i 52 Find the Plan sono Hard.
- In 16 dei 39 Position Assessment i fattori elencati non spiegano la risposta corretta.
- 13 unità hanno un solo esercizio Easy; 10 non hanno Extra Hard.
- Temi assenti: finali di donna, scacco perpetuo, mossa intermedia, zugzwang, triangolazione, sacrificio di qualità, pedone arretrato.

### Priorità di espansione

| Unità (`topic`) | Es. | Priorità | Concetti principali mancanti |
|---|---|---|---|
| **Tactics** | | | |
| `safety` | 15 | Alta | conteggio con valori diversi, difensore apparente, minaccia vera o falsa, risposta alla minaccia |
| `mate` | 27 | Bassa | schemi classici mancanti, costruire la rete di matto, difesa; riscrivere 17 testi |
| `fork` | 19 | Media | torre e re, preparazione, forchetta che non funziona, difesa |
| `lines` | 14 | Media | inchiodatura relativa, schiodarsi, pressione, raggi X |
| `discovered` | 8 | Alta | scoperta senza scacco, mulinello, preparare e disinnescare la batteria |
| `defence` | 16 | Alta | interposizione, mossa intermedia, perpetuo, stallo, restituire materiale, confronto fra difese |
| `combos` | 6 | Alta | costruzione, ordine delle mosse, unione di motivi, combinazioni che falliscono |
| `deflection` | 5 | Alta | riconoscere il sovraccarico, deviazione senza scacco, liberazione, interferenza |
| `removal` | 8 | Media | scacciare o bloccare il difensore, sacrificio di qualità, scelta del difensore |
| **Principles** | | | |
| `centre` | 16 | Media | tensione centrale, centro chiuso, aperto e mobile |
| `development` | 12 | Media | eccezioni, torri, sfruttare il ritardo |
| `king` | 16 | Alta | scelta dell'arrocco, re al centro, case deboli, valutare l'attacco |
| `activity` | 20 | Bassa | settima traversa, coordinamento; riscrivere 15 testi |
| `plans` | 15 | Media | piani in più tappe, scelta fra piani, cambiare piano |
| `structure` | 11 | Alta | pedone arretrato, catene, complessi di case deboli, pedone passato |
| `prophylaxis` | 21 | Bassa | profilassi strategica; riscrivere 15 testi |
| `sacrifice` | 5 | Alta | sacrificio di qualità, blocco, iniziativa, compenso insufficiente |
| `conversion` | 13 | Media | controgioco, due debolezze, vantaggi non materiali |
| **Openings** | | | |
| `italian` | 12 | Media | gioco lento, manovre, ...d5, livello Hard assente |
| `queens-gambit` | 10 | Media | Carlsbad, pedone isolato, spinte liberatrici |
| `sicilian` | 11 | Alta | strutture ...a6, ...e6, ...g6, spinta ...d5, casa d5, ali opposte |
| `french-caro` | 13 | Media | piani del Bianco, alfiere cattivo, ...f6 |
| `london` | 11 | Alta | piano del Bianco (piramide, Ne5, e4, attacco) |
| `colle` | 28 | Nessuna | modello di profondità |
| `grand-prix` | 25 | Nessuna | modello di profondità |
| `flexibility` | 16 | Media | aperture non convenzionali, trasposizioni |
| **Endgames** | | | |
| `opposition` | 5 | Alta | opposizione a distanza, aggiramento, triangolazione, zugzwang |
| `pawn-endings` | 9 | Alta | passato lontano e protetto, mosse di riserva, pedone di torre |
| `rook-endings` | 20 | Media | taglio del re, torre attiva, scacchi laterali, Vancura |
| `minor-endings` | 15 | Media | alfiere contro cavallo, alfiere buono e cattivo, fortezza |
| `technique` | 22 | Media | metodo dei matti elementari, due debolezze, risorse difensive |
| finali di donna | 0 | Alta | tema assente |

### Fase 2 (Tactics): cosa è stato fatto

| Unità | Prima | Dopo | Concetti aggiunti |
|---|---|---|---|
| `safety` | 15 | 22 | conteggio con valori, difensore inchiodato, ultima mossa, minaccia vera o falsa, donna in trappola, due pezzi attaccati |
| `defence` | 16 | 27 | interposizione attiva, re che difende, mossa intermedia, scacco perpetuo, stallo, restituire materiale, chiudere la linea |
| `discovered` | 8 | 17 | preparare e disinnescare la batteria, scoperta senza scacco, scacco doppio, mulinello, quando funziona e quando no |
| `deflection` | 5 | 13 | riconoscere il sovraccarico, interferenza, liberazione, adescamento, quando il guardiano può andarsene |
| `fork` | 19 | 25 | torre e donna, forchetta che perde, due difese contro la forchetta |
| `lines` | 14 | 22 | inchiodatura assoluta e relativa, pressione, schiodarsi in due modi, raggi X |
| `removal` | 8 | 12 | scacciare il difensore, catture collegate, sacrificio di qualità |
| `combos` | 6 | 16 | partire dal quadro finale, mossa preparatoria e mossa quieta, tre motivi, combinazione che fallisce |
| `mate` | 27 | 32 | spalline, Boden, minaccia quieta, matto o solo scacco, difendersi da un matto |

- 43 esercizi generati riscritti con testi specifici per la posizione; 28 esercizi con livello nuovo; 4 errori scacchistici corretti (anche uno in Openings, `colle-sacrifice-works`).
- Nei 68 nuovi esercizi il Nero è al tratto 32 volte. 4 posizioni da partite storiche (Anderssen 1851, Morphy 1858, Marshall 1912, Adams 1920).
- I testi generati di checkpoint e Review & Practice di Tactics restano com'erano: Fase 7.
- Da ogni fase in poi: alzare `CATALOGUE` in `tools/puzzle-gen/load.py`, `since` sui nuovi esercizi, `was` sui livelli cambiati (vedi `PUZZLES.md`).

### Fase 3 (Principles and Plans): cosa è stato fatto

| Unità | Prima | Dopo | Concetti aggiunti |
|---|---|---|---|
| `king` | 16 | 24 | scelta dell'arrocco, impedire l'arrocco, arrocco dentro un attacco, case deboli, difensore chiave, gancio per l'assalto di pedoni, attacco vero o solo apparente, re rimasto al centro |
| `structure` | 11 | 18 | pedone arretrato, isole, con quale pedone riprendere, blocco del passato, catene, complesso di case deboli, pedoni doppiati utili |
| `sacrifice` | 5 | 11 | restituire materiale, compenso che svanisce, pedone che soffoca, rifiutare le colonne aperte, due sacrifici di qualità |
| `centre` | 16 | 20 | tensione, controllo con i pezzi, risposta centrale all'attacco laterale, centro aperto e chiuso |
| `development` | 12 | 16 | torri collegate, eccezione alla regola, sfruttare il ritardo, pedone contro tempi |
| `plans` | 15 | 18 | percorso del cavallo, stessa struttura e piano diverso, quale cambio aiuta |
| `activity` | 20 | 22 | settima traversa, cambiare il pezzo peggiore |
| `prophylaxis` | 21 | 23 | fermare un piano, mossa preparatoria prima della spinta |
| `conversion` | 13 | 15 | evitare lo stallo, due debolezze e re attivo |

- 71 esercizi generati riscritti con testi specifici per la posizione (69 di Principles, `lp-plan-530b98` e `lp-plan-549571`), 36 livelli rivisti, i sei esercizi con opzioni quasi equivalenti corretti.
- I testi generati degli altri checkpoint e di Review & Practice restano com'erano: Fase 7.

### Fase 4 (Openings): cosa è stato fatto

| Unità | Prima | Dopo | Concetti aggiunti |
|---|---|---|---|
| `italian` | 12 | 19 | gioco lento con d3, viaggio del cavallo, ritirata dell'alfiere, ...d5 e d4 al momento giusto, ...Na5 o ...Nxd5, quando giocare ...g5 |
| `queens-gambit` | 10 | 19 | pedone isolato (blocco, piani, spinta), piano del Nero nella Karlsbad, cambi e ...e5 liberatrice, Slava con a4, Catalana, partita Botvinnik-Vidmar 1936 |
| `sicilian` | 11 | 25 | perché ...a6, ...e6, ...e5, colonna c, casa d5, ...d5 e come impedirla, legame Maroczy, arrocchi opposti, trappole in e5, sacrificio in d5 |
| `french-caro` | 13 | 21 | alfiere c8, cambio o spinta, piano del Bianco, ...f6 e risposta, trappole della Caro-Kann, attacco di minoranza del Nero |
| `london` | 11 | 21 | ordine delle mosse, h3, risposte a ...Bd6, ...Nh5, ...Qb6 e ...Bf5, colonne dopo il cambio in d4, Ne5, attacco sul re, sacrificio in h7 |
| `flexibility` | 16 | 27 | St. George, 1.b3, Nimzowitsch, 1.f4 (From), Englund, Grob, gambetto d'ala, ippopotamo, trasposizioni, strutture uguali da aperture diverse |
| `colle`, `grand-prix` | 28, 25 | 28, 25 | nessuna espansione: solo testi generati riscritti |

- 26 esercizi generati riscritti con testi specifici per la posizione, 14 livelli rivisti. `lp-opp-5f92b1`, `lp-opp-ef039f`, `lp-opp-eb7368` ora chiedono la risposta alla minaccia, `lp-cand-101757` accetta due mosse equivalenti.
- I testi generati dei checkpoint e di Review & Practice restano com'erano: Fase 7.

### Fase 5 (Endgames): cosa è stato fatto

| Unità | Prima | Dopo | Concetti aggiunti |
|---|---|---|---|
| `opposition` | 5 | 13 | re attivo, zugzwang reciproco (trébuchet) e come arrivarci, opposizione a distanza (attacco e difesa) e diagonale, spallata (Schlage-Ahues 1921), triangolazione (Fahrni-Alapin 1912) |
| `pawn-endings` | 9 | 18 | passato lontano e protetto, pedoni separati, pedone di torre, mossa di riserva, prima il re, perdere bene un pedone, corsa con controllo della promozione, sottopromozione |
| `rook-endings` | 20 | 28 | taglio del re, lato corto e lato lungo, Vancura, pedone in a6 o a7, settima traversa, torre attiva, pedoni su un solo lato, marcia del re |
| `minor-endings` | 15 | 20 | cavallo dominato, alfiere cattivo, alfieri di colore diverso, cavallo che ferma il pedone, pezzo per l'ultimo pedone |
| `queen-endings` (nuova) | 0 | 10 + 2 checkpoint | donna contro pedone in settima (metodo, eccezioni a, c, f, h, re vicino), promozione con scacco, riparo del re, sostenere il passato, scacco perpetuo |
| `technique` | 22 | 26 | quali pezzi cambiare, calcolare prima del cambio, mossa d'attesa, stallo come difesa |

- 44 esercizi generati riscritti con testi specifici per la posizione, 31 livelli rivisti. `lp-plan-a4534c` e `lp-cand-ad8133` accettano due mosse equivalenti, `lp-plan-d6cccb` ha una soluzione corretta.
- Revisione indipendente (Skill `second-look`): Fase 4, 85 esercizi, nessuna soluzione sbagliata, 14 rilievi corretti; Fase 5, 92 esercizi, nessuna soluzione sbagliata, 29 rilievi e le note minori corretti (affermazioni imprecise nei testi, mosse valide in più ora accettate, un quasi doppione sostituito).
- Le due coppie di doppioni sono risolte: `dev-meet-the-queen` e `king-defend-f7` hanno una nuova posizione, con ID, unità e livello invariati.
- I testi generati dei checkpoint e di Review & Practice restano com'erano: Fase 7.

### Indicazioni usate per la Fase 2 (Tactics)

Quantità indicative, circa due posizioni per ogni concetto mancante: `safety` 6-8, `mate` 4-6, `fork` 3-5, `lines` 6-8,
`discovered` 8-10, `defence` 10-12, `combos` 10-12, `deflection` 7-9, `removal` 4-6 (in tutto circa 58-76).
Il Nero è al tratto solo in 3 dei 74 esercizi scritti a mano: riequilibrare. Usare più posizioni reali, non solo con pochi pezzi.

Ordine proposto: errori e testi generici; `safety` e `defence`; `discovered` e `deflection`; `fork`, `lines`, `removal`; `combos`; `mate`.

### Checkpoints e Review & Practice (per la Fase 7)

- Checkpoint: 0 Easy, 4 Medium, 37 Hard, 14 Extra Hard; uno solo in `king`, `prophylaxis`, `sacrifice`, `london`, `colle`, `lines`, `combos`. La mappa ne mostra al massimo 3 per unità.
- Checkpoint con soluzione già vista: `lp-tac-a8d2d5`, `lp-tac-38cbf2`, `lp-game-reti-finish`.
- Review & Practice: nessuna posizione nuova per `centre`, `sacrifice`, `combos`, `deflection`, `removal`, `opposition`, `pawn-endings`; tutti i 100 testi sono da template.

### Candidati per Advanced Insight (Fase 6)

`centre-ideal` (St. George), `trap-kings-gambit`, `gp-third-move`, `centre-first-move` (1.c4, 1.Nf3), `centre-kid-break`,
`king-dont-weaken`, `dev-one-move-each`, `activity-knight-rim`, `convert-rook-trade`, `eg-rook-behind`.

## 5. Problemi aperti

**Errori scacchistici:** i quattro trovati nella Fase 1 sono corretti (Fase 2); le sei coppie di opzioni quasi equivalenti anche (Fase 3).

**Ripetizioni:** le due coppie trovate nella Fase 1 sono risolte (Fase 5).

**Vincoli tecnici:**

- Conservazione dei progressi quando il catalogo cresce: risolta nella Fase 2 (`keepProgress()` in `js/puzzles/path.js`, unione fra dispositivi in `js/puzzles/sync.js`, test `tests/e2e/progress-keep.spec.js`). Vale anche per una nuova unità, come i finali di donna (verificato nella Fase 5).
- La percentuale di un percorso scende quando si aggiungono esercizi, perché conta tutti gli esercizi. Le unità completate restano completate, con «+N new exercises».

**Decisioni in attesa di Adela:** nessuna.

## 6. Registro delle attività

| Data | Fase | Attività | Esercizi prima → dopo |
|---|---|---|---|
| 22.12.2026 | 1 | Analisi completa di 31 unità, checkpoint e Review & Practice; controllo con Stockfish; creazione di questo documento. Nessuna modifica a contenuti o piattaforma. | 599 → 599 |
| 22.12.2026 | 2 | Tactics: 4 errori corretti, 43 esercizi riscritti, 28 livelli rivisti, 68 nuovi esercizi, protezione dei progressi. Decisione: unità sui finali di donna nella Fase 5. | 599 → 667 |
| 22.12.2026 | 3 | Principles and Plans: 71 esercizi riscritti, 36 livelli rivisti, 6 esercizi ambigui corretti, 38 nuovi esercizi. | 667 → 705 |
| 23.12.2026 | 4 | Openings: 26 esercizi riscritti, 14 livelli rivisti, 59 nuovi esercizi (piani e strutture dopo le prime mosse, aperture insolite). | 705 → 764 |
| 23.12.2026 | 5 | Endgames: 44 esercizi riscritti, 31 livelli rivisti, 46 nuovi esercizi, nuova unità sui finali di donna con checkpoint, 2 doppioni sostituiti. Revisione indipendente delle Fasi 4 e 5, rilievi corretti. | 764 → 810 |
| 24.12.2026 | – | Fuori dalle fasi: Chess Fundamentals, Placement Assessment, funzioni della Product Experience Audit. Esercizi del Learning Path invariati. | 810 → 810 |
| 24.12.2026 | – | Fuori dalle fasi: Chess Fundamentals ampliato a percorso completo (lezioni, mini-giochi, riepiloghi, checkpoint, schermata finale). Esercizi del Learning Path invariati. | 810 → 810 |
| 24.12.2026 | – | Fuori dalle fasi: Chess Skills Assessment (nuovo metodo di valutazione al posto del Placement Assessment). Esercizi del Learning Path invariati. | 810 → 810 |
