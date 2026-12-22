# QGZ Learning Path | Roadmap di sviluppo didattico

**Ultimo aggiornamento:** 22.12.2026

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
| 2 | Tactics | Pending (attende autorizzazione) |
| 3 | Principles and Plans | Pending |
| 4 | Openings | Pending |
| 5 | Endgames | Pending |
| 6 | Advanced Insight | Pending |
| 7 | Review & Practice e Checkpoints | Pending |
| 8 | Revisione didattica finale | Pending |

Fasi completate: 1/8

**Prossima attività:** Fase 2, Tactics. Non iniziare senza l'autorizzazione di Adela.

## 2. Decisioni didattiche approvate (richiesta di Adela, 22.12.2026)

- Comprensione, ragionamento autonomo e metodo socratico prima della memorizzazione. Niente Elo, classifiche o premi virtuali.
- La difficoltà nasce dal ragionamento richiesto, non dalla lunghezza delle varianti.
- Nessuna quantità uniforme di esercizi o di tipologie: decide il bisogno didattico. Ogni esercizio ha una finalità identificabile.
- Domande, hint e spiegazioni specifici per la posizione; niente testi da template.
- Advanced Insight: note brevi, facoltative, distinguibili, solo dove c'è un'eccezione significativa.
- Una fase alla volta, con riepilogo «Development Status / Next Step» e autorizzazione prima della successiva.

**Requisiti permanenti:** ID persistenti; account, progressi e statistiche preservati; niente nuovi blocchi di unità o
checkpoint già aperti; indicatore «+N new exercises» rispettato; compatibilità con Skills, Training Statistics e
Review & Practice; livello e competenza corretti per ogni esercizio; validazione con Stockfish, ma non come unico
criterio; alternative valide accettate; EN e DE sempre insieme; nessuna modifica a design, navigazione, Puzzles o Class Mode.

## 3. Numero degli esercizi

| Categoria | Unità | Checkpoint | Review & Practice | Totale iniziale (22.12.2026) | Dopo espansione |
|---|---|---|---|---|---|
| Principles and Plans | 129 | 15 | 25 | 169 | |
| Openings | 126 | 14 | 25 | 165 | |
| Tactics | 118 | 16 | 25 | 159 | |
| Endgames | 71 | 10 | 25 | 106 | |
| **Totale** | **444** | **55** | **100** | **599** | |

Livelli Easy / Medium / Hard / Extra Hard: 99 / 178 / 198 / 124.
Origine: 268 scritti a mano, 331 generati da template (ID `lp-` e `lpf-`, esclusi `lp-game-*` e `lp-cmp-*`).

## 4. Risultati della Fase 1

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

### Indicazioni per la Fase 2 (Tactics)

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

**Errori scacchistici (verificati con Stockfish 16):**

- `colle-sacrifice-works`: Bxh7+ non è la mossa migliore (12...Kxh7 13.Ng5+ Kg6, circa -0,4); b4 e Re1 circa +0,9.
- `combo-trade-then-fork`: nella seconda linea, dopo 1.Nf6+ Kf8, Nxd7+ porta solo alla parità; vince Rxd7.
- `pin-rook` e `pin-bishop`: il pezzo inchiodato è indifeso, quindi Rxe5+ e Bxc6+ vincono subito ma non sono accettate.
- Opzioni quasi equivalenti: `lp-plan-655adc`, `lp-plan-86baaf`, `lp-plan-530b98`, `lp-plan-505982`, `lp-plan-549571`, `lp-plan-ff479a`.

**Ripetizioni:** `dev-early-queen` = `dev-meet-the-queen`; `ita-b-ng5` = `king-defend-f7`.

**Vincoli tecnici:**

- Aggiungere esercizi a un'unità completata è sicuro. Una nuova unità può invece bloccare quella successiva non iniziata e richiudere il Review & Practice finale: prima proteggere questo caso in `js/puzzles/path.js` (`units()`, `finalOpen()`).
- Lo stato «completata» (`ud`) si salva solo quando la mappa si apre con quel livello. Prima di pubblicare la Fase 2, verificare il caso di chi ha completato un'unità prima del 22.12.2026 e non ha più riaperto la mappa.

**Decisioni in attesa di Adela:**

1. Correggere gli errori e riscrivere i testi generici degli esercizi esistenti, mantenendo gli ID (proposta: sì, categoria per categoria, dalla Fase 2).
2. Finali di donna: nuova unità nella Fase 5 (proposta) oppure dentro `technique`.

## 6. Registro delle attività

| Data | Fase | Attività | Esercizi prima → dopo |
|---|---|---|---|
| 22.12.2026 | 1 | Analisi completa di 31 unità, checkpoint e Review & Practice; controllo con Stockfish; creazione di questo documento. Nessuna modifica a contenuti o piattaforma. | 599 → 599 |
