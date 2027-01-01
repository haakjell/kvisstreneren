# Kvisstreneren

En statisk side på GitHub Pages som trener til onsdagskvissen: `index.html` med markupen, og CSS,
JavaScript og data i egne filer ved siden av. Ingen byggesteg, ingen avhengigheter, ingen
pakkefil. Åpne `index.html` i nettleseren for å teste — det virker også som lokal fil (`file://`),
fordi skriptene er vanlige `<script src>`, ikke ES-moduler. Hold det sånn: moduler
(`import`/`export`) lastes ikke fra `file://`.

Se «Konvensjoner» nederst for språkreglene — kort sagt: norsk ut til brukeren (bokmål og nynorsk,
se «Språk»), engelsk i koden.

## Filene

```
index.html            markupen: forsida, alle modusene, innstillingene, arkene — og ukas prepp (#prepSource,
                      #prepSourceNn)
css/themes.css        fargetemaene, hvert med en lys og en mørk utgave — se «Utseende»
css/base.css          lys/mørk modus, layout, kort, knapper, faner, alternativer, brytere, «Skjul navn»
css/modes.css         forsida, hver modus og innstillingene, i hver sin bolk
css/countdown.css · install.css · ads.css
js/core.js            versjonen (VERSION) og felles hjelpere: $(), store, språket (L()), navn (normName()), tilfeldighet (rnd()),
                      tid (serverNow(), osloWall(), quizLive() …), modusregisteret (addMode()) og MIX
js/ui.js              felles grensesnitt: tabs(), radios(), hideAnswers(), dropBrokenPics(), «Auto»
js/quiz.js            spillmotoren, makeQuiz(): spørsmåls- og resultatkortet for alle kvissene
js/modes/<modus>.js   hver kvissmodus: spørsmålene, valgene øverst, «Pugg» og kilden i MIX
js/theme.js           lys/mørk modus og fargetema fra innstillingene — lastes i <head>, se «Utseende»
js/prep.js · dagens.js · ads.js · countdown.js · install.js
js/settings.js        Innstillinger — se under
js/debug.js           den skjulte debug-sida — se «Debug-sida»
js/app.js             modusbytte og ruting (goMode()) og oppstart
data/<navn>.js        dataene, én fil per tema — se tabellen under (og data/paper-logo.js, avishodet i preppen, og
                      data/prep-archive.js, alle preppene til avishylla)
tools/                skript som oppdaterer data og prepp, og regresjonstesten — se «Verktøy»
prep/                 arkivet over ukas prepp, én markdown-fil per kviss og språk
manifest.webmanifest, icons/   for hjemskjermen — se «Hjemskjermen»
.github/workflows/tag-version.yml   tagger hver push til main med versjonen — se «Versjon»
ads/                  fotoer til annonsene — se «Reklame»
bom/                  lydfiler til Bommedatabasen — se «Bommedatabasen™»
```

Skriptene lastes i rekkefølgen nederst i `index.html`: `core.js`, `ui.js` og `quiz.js`, så alle
`data/`-filene, så modusene og resten, og `app.js` til slutt. Unntaket er `theme.js`, som lastes i
`<head>` så sida ikke blinker i feil tema før skriptene nederst har kjørt. Alle deler samme globale navnerom,
så kode på toppnivå i en fil kan bare bruke det som er lastet før den. Ny fil = ny
`<script src>`-linje på riktig plass. Det som er privat for en modus, har modusens prefiks
(`t…` for T-banen, `mg…` for MGP osv.), så navnene ikke kolliderer.

Hvor ny kode hører hjemme: data i `data/`, alt som gjelder én modus i `js/modes/<modus>.js` (og
CSS-en i dens bolk i `modes.css`), og bare det flere filer bruker, i `core.js` (logikk) eller
`ui.js` (grensesnitt). Ingen inline `<script>` eller `<style>` i `index.html`, bortsett fra
preppens markdown-blokk.

Sida skal ikke dukke opp i søkemotorer: `<meta name="robots" content="noindex, nofollow">` i `<head>`.
Ikke legg til en `robots.txt` som stenger søkemotorene ute; da får de aldri lest den linja (og en
`robots.txt` her ville uansett ikke virket, siden den må ligge på roten av `haakjell.github.io`).

GitHub Pages lar nettleseren mellomlagre filene i ti minutter, så rett etter en publisering kan
noen få ny `index.html` med gamle skript; en oppdatering av sida retter det.

## Struktur

Sida har en forside (`#home`) med nedtelling til neste kviss og én knapp per modus, og tjue
moduser. I tillegg er det innstillingene (`#settings`), som åpnes med tannhjulet til høyre for
tittelen på forsida — se «Innstillinger». Tabellen står i samme rekkefølge som knappene på forsida.

| Modus | Kode | Data | Innhold |
|---|---|---|---|
| `prep` | `js/prep.js` | `#prepSource` i `index.html`, `data/prep-archive.js` | Ukas prepp og avishylla — se under |
| `dagens` | `js/dagens.js` | — | Dagens kviss: blandede spørsmål fra de andre modusene (`MIX`) — se under |
| `anagram` | `js/modes/anagram.js` | `data/anagram.js` | Anagram: kjendiser med bokstavene stokket om, på et kart med skattekister der alle går samme vei — se under |
| `kryssord` | `js/modes/kryssord.js` | `data/kryssord.js` | Dritvanskelig kryssord: kryssord med blandede spørsmål fra de andre modusene, med hjelp — se under |
| `bom` | `js/modes/bom.js` | `data/bom.js` | Bommedatabasen™: spørsmålene vi har bomma på — se under |
| `flagg` | `js/modes/flagg.js` | `data/flagg.js` | Flagg: alle landene i verden, per verdensdel, og Antarktis — se under |
| `hovedsteder` | `js/modes/hovedsteder.js` | `data/flagg.js` | Hovedsteder: landene i Flagg og hovedstedene deres — se under |
| `elver` | `js/modes/elver.js` | `data/elver.js` | Elver: byene elvene renner gjennom, og hvor de renner ut — se under |
| `stater` | `js/modes/stater.js` | `data/stater.js`, `data/stater-map.js` | USAs delstater: navnet vises, og man trykker på staten i kartet — se under |
| `bydel` | `js/modes/bydel.js` | `data/bydeler.js` | Bydelene: Oslos bydeler (`BSETS`) |
| `tbane` | `js/modes/tbane.js` | `data/tbane.js`, `data/ruter-map.js` | T-banen: «neste stopp»-kviss og kart — se under |
| `regjering` | `js/modes/regjering.js` | `data/statsrad.js` | Regjeringen: statsrådene og postene deres — se under |
| `vapen` | `js/modes/vapen.js` | `data/vapen.js` | Fylkes- og kommunevåpen (`FYLKER`, `KOMMUNER`, `SETS`) |
| `mgp` | `js/modes/mgp.js` | `data/mgp.js` | Melodi Grand Prix: vinnere og årstall — se under |
| `caesar` | `js/modes/caesar.js` | `data/caesar.js`, `data/caesar-img.js` | Hotel Cæsar: roller og skuespillere — se under |
| `sedler` | `js/modes/sedler.js` | `data/sedler.js` | Sedlene (Kvisstreneren mini): motivene på dagens og de forrige sedlene — se under |
| `partiledere` | `js/modes/partiledere.js` | `data/partiledere.js` | Partilederne (mini): lederne av partiene på Stortinget — se under |
| `nato` | `js/modes/nato.js` | `data/alfabeter.js` | NATO-alfabetet (mini) — se under |
| `gresk` | `js/modes/gresk.js` | `data/alfabeter.js` | Det greske alfabetet (mini) — se under |
| `romertall` | `js/modes/romertall.js` | — | Romertall (mini): tallene lages, ikke lagres — se under |

Hver modus melder seg på selv med `addMode(navn, open)` nederst i fila si. Navnet gir alt annet:
seksjonen i markupen er `#<navn>App`, adressen er `#<navn>`, og knappen på forsida har
`data-mode="<navn>"`. `goMode()` i `app.js` viser den ene seksjonen, skjuler resten og kaller
modusens `open()` hver gang den vises. Forsida er den eneste visningen som ikke er en modus.

Adressen med hash — `#prep`, `#dagens`, `#tbane` …; forsida har ingen — gjør at tilbakeknappen i
nettleseren, tilbakegesten på Android, oppdatering og lenker rett til en modus virker. Hash er
valgt fordi GitHub Pages bare serverer `index.html`: stier som `/kvisstreneren/tbane` ville gitt
404. Knappene på forsida går via `openMode()` (`pushState`); «← Alle kvisser» (`goHome()`) går ett
steg tilbake i historikken hvis man kom fra forsida, og bytter ellers ut oppføringen, så
historikken ikke hoper seg opp. `syncMode()` følger `popstate`/`hashchange`; ukjent hash gir
forsida. Fanene inne i en modus («Kviss», «Kart», «Pugg» …) har ingen egen adresse.

Ny modus krever tre ting: en `<div id="<navn>App" hidden>` i HTML med en tom `<main>` til
kvisskortet, en knapp på forsida med `data-mode="<navn>"`, og en fil i `js/modes/` (og data i
`data/`) med `<script src>` i `index.html`, som avslutter med `addMode('<navn>', open)`. Kvissen
selv er `makeQuiz()` — se «Spillmotoren». Skal den være med i Dagens kviss, trenger den også en
kilde i `MIX` — se «Dagens kviss».

### «Ny»-merket

En ny modus kan få et lite «Ny»-merke øverst til høyre på knappen sin på forsida, fram til et
fast tidspunkt: `addMode('<navn>', open, {newUntil:'2026-10-14 19:00'})` — norsk tid, på formen
`ÅÅÅÅ-MM-DD TT:MM`. `renderNewTags()` i `app.js` setter inn eller fjerner merket (`.newtag` i
`modes.css`) hver gang forsida vises og når klokka er spurt på nytt, etter serverens klokke (se
«Tid»). Merket forsvinner av seg selv; `newUntil` kan bli stående, men rydd den gjerne bort
neste gang du er i fila. Nå: Kryssord, til onsdag 13. januar 2027 kl. 19, og USAs delstater, til onsdag 20. januar 2027 kl. 19.

### Spillmotoren

Alle kvissene, også Dagens kviss, kjøres av `makeQuiz()` i `js/quiz.js`. Den skriver
spørsmålskortet og resultatkortet inn i modusens `<main>` og står for alt som er likt:
telleren, poengene, fremdriftslinja, alternativene, «Riktig!» /
«Det var X», videre etter 1000 ms ved riktig svar (`QUIZ_AUTO`; kan skrus av i innstillingene og
med «Auto» i hver kviss, `quizAuto()`), lista over bom, «Øv på dem du
bommet på» og «Ti nye spørsmål», og tastene 1–6 og Enter (én lytter for alle).

**«Auto».** Øverst til høyre i hver kviss, på linje med tilbakeknappen (`.topbar`), står en liten
bryter med en klokke og «Auto» (`button.qauto`): «Gå videre av seg selv ved riktig svar», den samme
innstillingen som i innstillingene. Av er den bare et omriss med strek over klokka. Knappene er tomme
i markupen og fylles av `ui.js`; `syncAuto()` (kalt fra `goMode()`) holder dem i takt med
innstillingen, og `tabs()` skjuler knappen i «Pugg»/«Kart». Ny kviss: legg tilbakeknappen og en
`<button type="button" class="qauto" role="switch"></button>` i en `<div class="topbar">`. Den
står bevisst ikke ved fanene: der blir det for trangt på telefon med lange titler.

En modus gir motoren spørsmål på én felles form, beskrevet øverst i `quiz.js`: spørsmålstekst,
HTML i boksen (`prompt()`), eventuelt ny HTML etter svaret (`reveal()`), alternativene som
`{label, ok, info}`, faktateksten og raden i lista over bom. I stedet for alternativer kan et
spørsmål ha `input` (Romertall): da skrives svaret i et tekstfelt (`.qinput`) og sendes med «Svar»
eller Enter, `input.check()` avgjør om det er riktig, og tastene 1–6 gjør ingenting. Eller
spørsmålet kan ha `tap(e, box)` (USAs delstater): da er det ingen alternativer, og hvert trykk i boksen går
til `tap()`, som gir et svar (`{ok, info}`) eller ingenting (bommet, eller kartet ble forstørret). Hver
modus har én funksjon som lager et spørsmål — `vQuestion()`, `bQuestion()`, `tQuestion()`,
`rgQuestion()`, `cQuestion()`, `mgQuestion()`, `fgQuestion()`, `hsQuestion()`, `elQuestion()`, `sdQuestion()`, `plQuestion()`, `naQuestion()`, `gkQuestion()`, `roQuestion()`, `stQuestion()` — og den brukes både av modusens egen kviss (via
`ask`) og av kilden i `MIX`. Det modusen selv gjør, er å lage stokken (`newDeck`), valgene øverst
og «Pugg».

Motoren gir tilbake `start(stokk)`, `stop()` (stopper tidtakeren; `goMode()` og fanene kaller den),
`redrawBox()` (tegner boksen på nytt, f.eks. når bilder slås av), `reshow()` (spør det samme
spørsmålet på nytt med nye alternativer, for T-banens karttype), `renderMissed()`, `button(act)`
og noen flere — se slutten av `makeQuiz()`.

### Felles byggeklosser

Bruk det som finnes i stedet for å lage nye varianter:

- `$(id)` for `document.getElementById`.
- `store.get/set/getJSON/setJSON` for `localStorage` — de tåler at lagringen mangler eller nekter
  (privat modus), så ingen try/catch rundt. `store.set(nøkkel, null)` fjerner nøkkelen.
- `tabs()` for «Kviss»/«Pugg»-fanene, `radios()` for en rad med valgknapper (`role="radio"`).
  Valg som bare gjelder kvissen (spørsmålstypen i Regjeringen, MGP og Hotel Cæsar), skjules i
  «Pugg» fra fanenes `onSwitch`.
- `hideAnswers()` for «Skjul navn»-knappen i «Pugg»: svaret i hver rad har klassen `ans`, og raden
  har `tabindex`, så den kan trykkes fram. CSS-en ligger én gang i `base.css` (`.hide-answers`).
- `dropBrokenPics()` fjerner bilder som ikke laster, i stedet for å vise dem ødelagt.
- `normName()` for å sammenligne navn uten store bokstaver, aksenter og bindestreker (MGP bruker
  den for å holde artistene i et år utenfor feilalternativene).

### Tid

**All tid kommer fra serveren, ikke fra enheten**, siden alle kan stille klokka si. `syncClock()`
(i `core.js`) sender en HEAD-forespørsel etter sida selv og leser `Date`-headeren. Ikke legg til
`Age`: GitHub Pages' mellomlager (Fastly) setter `Date` når det svarer, så `Age` (hvor lenge sida har
ligget der, opptil ti minutter) gjorde klokka for fort. Derfra regner `serverNow()` seg videre med
`performance.now()`, som ikke flytter seg når klokka på enheten endres. Klokka spørres ved
oppstart, hver gang sida kommer tilbake på skjermen (`visibilitychange` — `performance.now()` kan
stå stille mens en telefon sover), og hver gang Dagens kviss åpnes. Bruk `serverNow()`, aldri
`Date.now()` eller `new Date()`, når noe avhenger av hva klokka er. Datoer og klokkeslett regnes i
norsk tid uansett hvilken tidssone enheten står i: `osloWall()`, `osloDay()` og `quizLive()`
(onsdag 19–22), med sommertid. Før serveren har svart, og når sida er åpnet som lokal fil
(`file://`, bare for testing), gir `serverNow()` enhetens klokke.

### Tilfeldighet

Alle tilfeldige valg i kvissene (`shuffle()`, feilalternativer, retning på spørsmålet) går gjennom
`rnd()`, ikke `Math.random()`. Det er det som lar Dagens kviss bytte inn en generator med frø
(`withSeed()`) og gi alle de samme spørsmålene. Bruk `rnd()` også i ny kode.

## Innstillinger

Tannhjulet på forsida (`.gear`, høyrestilt på linje med tittelen i `.hometitle`, under
nedtellingen) åpner `#settingsApp`. Den er registrert med `addMode('settings', …)` som en modus,
så den får adresse (`#settings`) og tilbakeknappen virker, men den er ingen kviss, ikke med i
tabellen over og ikke i Dagens kviss. Alt lagres i `localStorage` på enheten.

| Innstilling | Nøkkel | Bor i |
|---|---|---|
| Gå videre av seg selv ved riktig svar (standard på; også som «Auto»-knapp i hver kviss) | `autoNext` (`'0'` = av) | `quizAuto()`/`setQuizAuto()` i `quiz.js` |
| Språk: Bokmål / Nynorsk | `lang` (`'nn'`; ingen = bokmål) | `LANG` i `core.js` — se «Språk» |
| Bilder i Hotel Cæsar (standard på) | `cPics` | `cSetPics()` i `caesar.js` |
| T-banekartet: Geografisk / Linjekart | `tMapKind` | `tSetKind()` i `tbane.js` |
| Utseende: Som enheten / Lyst / Mørkt | `theme` (ingen = som enheten) | `applyTheme()` i `theme.js` |
| Fargetema: Lyng / Fjord / Rabarbra / Gran / Multe | `palette` (ingen = Lyng) | `applyTheme()` i `theme.js` — se «Utseende» |
| Risting og reklame: to brytere (ikke med `prefers-reduced-motion`) | `shakeOff` (`'1'` = av), `ads` (`'1'`/`'0'`) | `setShakeOff()` og `setAds()` i `ads.js` — se «Reklame» |
| Nedtelling i gull (bare når skattekista i Anagram er åpnet) | `goldCountdown` (`'1'` = på) | `agSetGold()` i `anagram.js`, `applyGold()` i `theme.js` |
| Vis «Legg til på hjemskjermen» (bare på berøringsskjerm, ikke installert) | `installHidden` | `installShow()` i `install.js` |

Hver innstilling bor hos koden som bruker den; `js/settings.js` viser dem bare og endrer dem med
de samme funksjonene som modusenes egne brytere, så de alltid er enige, og leser dem på nytt hver
gang sida åpnes. Ny innstilling: en rad i `#settingsApp` (`.switch` for av/på, `.setswitch` for
valg), og koden i `settings.js`. Når automatisk videre er av, venter et riktig svar på «Neste»
(eller Enter), akkurat som et feil.

Nederst, under kortet, står versjonen og en lenke til kildekoden på GitHub (`.setfoot`) — se
«Versjon».

Utseendet og fargetemaet er beskrevet under «Utseende». Skjuler man «Legg til på hjemskjermen»
med «Ikke vis knappen igjen», kan den slås på igjen her.

Ristingen og reklamen er to uavhengige brytere (`shakeOff` og `ads`): man kan ha begge, én av dem
eller ingen. Raden (`#stShakeRow`) er skjult for dem med `prefers-reduced-motion`, som verken
får risting eller reklame.

## Versjon

Sida har et versjonsnummer, `VERSION` øverst i `core.js` (`MAJOR.MINOR.PATCH`, f.eks. `1.0.3`).
Det vises bare nederst i innstillingene, «Kvisstreneren 1.0.3 · Kildekoden på GitHub», der
nummeret lenker til taggen og resten til repoet (`REPO_URL`). Ingen bunnlinje på forsida.

**Hver push til main som endrer sida, skal ha et nytt nummer.** Som standard økes PATCH (`1.0.3` →
`1.0.4`), uansett hva endringen er — også en ny prepp eller nye data. Endringer som ikke når sida
(bare CLAUDE.md, README, `tools/` eller workflowen) kan pushes uten nytt nummer; da blir det ingen
ny release. MINOR (`1.0.3` → `1.1.0`) og MAJOR økes **bare
med samtykke fra eieren**: du kan foreslå å øke MINOR, f.eks. for en ny modus eller en stor ny
funksjon, men øk PATCH hvis du ikke har fått ja. MAJOR skal i prinsippet aldri økes igjen. Økningen
gjøres i den samme squashede committen som endringen (se «Konvensjoner»), aldri i en egen commit.

Nummereringen begynte i ettertid på 2.0.0 med redesignen (19. oktober 2026). MINOR ble talt opp for
hver hovedfeature etter den, og PATCH for hver commit mellom dem:

| Versjon | Commit | Hva |
|---|---|---|
| 2.0.0 | `e2adba4` | Redesignen: bento og fem fargetemaer |
| 2.1.0 | `57da681` | Captchaen før preppen |
| 2.2.0 | `d98c7d8` | Anagram |
| 2.3.0 | `b13eee1` | Bommedatabasen |
| 2.4.0 | `d5664e1` | Forsida på desktop |
| 2.4.4 | | Versjonen i innstillingene, den første med tagg fra workflowen |
| 2.5.0 | | Flagg |
| 2.6.0 | | Hovedsteder, og hovedstaden som det åttende spørsmålet i Dagens kviss |
| 2.7.0 | | Elver |
| 2.8.0 | | Kvissposten: avisvisningen av preppen, med sider å bla i |
| 2.9.0 | | Avishylla: alle preppene som avisutgaver, etter kvissen til neste prepp |
| 2.10.0 | | Sedlene, den første i «Kvisstreneren mini», med en egen bolk på forsida |
| 2.11.0 | | Fire nye i «Kvisstreneren mini»: Partilederne, NATO-alfabetet, Det greske alfabetet og Romertall |
| 2.12.0 | | Kryssord |
| 2.13.0 | | USAs delstater |

Tagger finnes bare fra 2.4.4. Får MINOR et nytt nummer, legg det til i tabellen.

Taggen lager du ikke selv: `.github/workflows/tag-version.yml` kjører på hver push til main, leser
`VERSION` fra `core.js` og lager en release med taggen `v<VERSION>` på committen (notatet er
commit-meldingen). Er nummeret allerede brukt, lager den ingenting og sier bare fra i loggen
(kjøringen blir likevel grønn) — har pushen endret sida, er det glemt å øke det; rett det i neste
push. Workflowen feiler bare når versjonslinja mangler eller har feil form. Sida publiseres av Pages uansett; workflowen rører
ikke den. Linja må stå på formen `const VERSION='x.y.z';`, ellers finner ikke workflowen den.

## Utseende

Sida er tegnet som «bento»: store, runde flater i fargetemaets farger, uten streker. Kort, knapper,
faner og fliser har ingen ramme, men en mørkere kant under seg (`box-shadow: 0 4px 0 var(--edge)`;
fargede flater `--edge-strong`), og knappene synker ned på kanten når de trykkes. Forsida er et
rutenett med to kolonner: Ukas prepp (i `--accent2`) og Dagens kviss (i `--ink`) som store fliser
øverst, Anagram, Kryssord og Bommedatabasen som lave striper over hele bredden under dem, så de andre modusene (fra Flagg, Hovedsteder, Elver og USAs delstater) som små fliser, og nedtellingen i `--accent` over. Nederst står
«Kvisstreneren mini», en egen bolk med lave fliser — se «Sedlene». Ikonene på forsida er
tegnet i temaets farger (`--ink`, `--accent`, `--paper`, på `--tint`), også bydelskartet og
Hotel Cæsar-logoen, som tegnes i skriptene. Ny CSS: bruk fargevariablene, aldri faste farger.

**Smale skjermer.** Når `.wrap` er under 440 px (container-spørring i `base.css`), er titlene i
modusene litt mindre (`header h1`) og fanene litt smalere, så en lang tittel («Hovedsteder») og
fanene står side om side ned til 360 px; på enda smalere skjermer går fanene ned under tittelen.
Svaralternativene deler lange ord med bindestrek (`hyphens:auto`) i stedet for å gjøre rutenettet
bredere enn skjermen. Sjekk nye moduser på 320 og 360 px.

**Forsida på desktop.** Når sida får minst 760 px (en container-spørring på `.wrap`, så det går etter
bredden sida faktisk får, også med sidekolonnene med reklame), blir forsida ett rutenett med tolv
kolonner (bolken øverst i `modes.css`): tittelen øverst, nedtellingen ved siden av Ukas prepp og
Dagens kviss, Anagram, Kryssord og Bommedatabasen side om side, og de andre modusene tre i hver rad — de seks
over den andre «Sponset»-plassen; de fire under den står fire i hver rad, ellers ville den halvtomme raden
blitt fylt av mini-flisene. `.modes`
er da `display: contents`, så knappene står i samme rutenett som nedtellingen, og `order` løfter
tittelen over den. En «Sponset»-annonse tar fortsatt en hel rad; med `grid-auto-flow: row dense`
fyller flisene etter den raden den ellers ville latt halvtom, og annonsen havner under dem. Med mus
løfter flisene seg litt under pekeren. På mobil er forsida som før.

**Fargetema.** Det finnes fem: Lyng (standard), Fjord, Rabarbra, Gran og Multe, valgt i
innstillingene med en fargeprøve hver (`.swatches`). Hvert tema er én sterk farge (`--accent`) og en
lys nabofarge i samme familie (`--accent2`), hver med tekstfargen som står på den (`--accent-ink`,
`--accent2-ink`), pluss bakgrunn (`--bg`), flatene (`--paper`, `--paper2`), tekst (`--ink`,
`--muted`) og en blek utgave av hovedfargen (`--tint`). Alle temaene finnes i lys og mørk utgave i
`css/themes.css`, som `--l-…` og `--d-…`; `base.css` velger den ene eller den andre etter
lys/mørk modus. Kontrasten er sjekket (tekst minst 4,5:1) — sjekk den igjen hvis du endrer en farge.
Nytt tema: en blokk i `themes.css`, navnet i `PALETTES` og fargen på nettleserlinja i `THEME_BAR`
(begge i `theme.js`), og en fargeprøve i `#settingsApp`.

**Lys og mørk.** `theme.js` setter `data-theme="light|dark"` (når det er valgt) og alltid
`data-palette` på `<html>`, før sida tegnes. CSS-en har den mørke utgaven både under
`prefers-color-scheme` og for `[data-theme="dark"]`. `applyTheme()` bytter også fargen på
nettleserlinja (`theme-color`) etter tema og modus; standardfargene i `<head>` og i
`manifest.webmanifest` er Lyngs.

**Faste farger**, som ikke følger temaet: grønt og rødt for riktig og feil (`--ok`, `--bad`, og
`--ok-text`/`--bad-text` for tekst), gull-nedtellingen (se «Anagram»), gnistene fra den ødelagte nedtellingen, seddelfargene i Sedlene, avispapiret i avisvisningen av preppen (lyst og gulaktig også i mørk modus, i `.book`), Ruters linjefarger (`--l1`…`--l5`) og linjekartet,
våpenskjoldene og bildene, og annonsene, som skal se ut som ekte reklame (se «Reklame»).

## Språk

Sida finnes på bokmål og nynorsk. Valget står øverst i innstillingene, med flagg: bokmål har det
danske, nynorsk det norske (det er en vits, og meningen). Det lagres i `localStorage` under `lang`
(`'nn'`; ingen nøkkel = bokmål). **Alt brukeren ser skal finnes på begge**, bortsett fra annonsene
(`ADS`, malene i `AD_TYPES` og «Annonse»/«Sponset»-merkingen på dem), som bare er på bokmål. Arkene rundt reklamen (`#shakeSheet`, `#adWhySheet`, knappen «Skru av risting»)
er en del av sida og oversettes; lista over hvem annonsøren vil nå (`why`/`AD_WHY`), hører til
annonsen og gjør det ikke.

Språket leses én gang, i `core.js` (`LANG`), og står fast så lenge sida er åpen: bytter man,
lastes sida på nytt (`location.reload()` i `settings.js`), og man havner på innstillingene igjen.
Derfor trenger ingen kode å tegne noe på nytt når språket endres. Tre steder bærer nynorsken:

- **Koden og dataene** skriver tekst som `L('bokmål','nynorsk')`. `L()` er definert i `core.js`, så
  den kan brukes overalt, også i `data/` (`motif:L(…)` i `vapen.js`, `n:L(…)` i `caesar.js` og
  `mgp.js`, bydelene, `STATSRAD` der postene skrives ulikt). Er teksten lik på begge, skriv den
  bare én gang, uten `L()`. Lister kan også velges hele: `L(['Skjul navn','Vis navn'],[…])`.
  Skriv hele setninger i hvert språk, med det som varierer flettet inn (``L(`Siden ${dato}`,`Sidan ${dato}`)``), aldri biter som limes sammen: ordstillinga er ikke alltid den samme.
- **Markupen** er skrevet på bokmål, med nynorsken i `data-nn` (det indre, som HTML) og
  `data-nn-<attributt>` (f.eks. `data-nn-aria-label`, `data-nn-title`). `core.js` bytter dem inn
  før noe vises. Tekst som står sammen med annet innhold (et ikon), pakkes i en `<span data-nn>`.
  Står en tekst likt på begge, eller blir den uansett skrevet over av skriptene, trengs ingenting.
- **Preppen** har sin egen nynorske rapport i `#prepSourceNn` — se «Ukas prepp». Mangler den,
  vises bokmålsrapporten.

`<html lang>` er `nb`, og blir `nn` på nynorsk. Egennavn (personer, steder, bydeler, stasjoner, kommuner,
låter, roller) oversettes ikke. Nynorsken følger rettskrivinga fra 2012 og skal være lik over hele
sida: *ikkje, berre, kva, kven, òg, frå, vart, eg, ho, dei, bilde, namn, skodespelar, veke,
heimeskjermen*; ukedagene *måndag, tysdag, onsdag, torsdag, fredag, laurdag, søndag* (`WEEKDAYS`);
s-genitiv unngås der det går lett («mora til Georg»). Den skal være vanlig, moderne nynorsk, ikke
mer nynorsk enn den må: når en form som ligger nær bokmål også er godkjent (*bilde, søndag, nøkkel,
kors, unntatt, utdatert*), brukes den. Unntak som er valgt bevisst: *Stadfest* og *Tilrådd*.
På nynorsk heter sida *Kvisstrenaren* (tittelen, overskriften, arkene og delingsteksten); navnet
på hjemskjermen (`manifest.webmanifest`) er fast og står på bokmål. Har du lagt til eller endret tekst: skriv
nynorsken samtidig, og se over sida på begge språk.

## Ukas prepp

Forsidas øverste knapp åpner `#prepApp`, som rendrer markdown-rapporten fra **quizprep**-skillen.
To steder er involvert:

- `#prepSource` i markupen (inne i `#prepApp`) — en `<script type="text/markdown">`-blokk som
  holder selve rapporten, ordrett. Attributtet `data-uke` holder quizdatoen. Rett under står
  `#prepSourceNn` med den samme rapporten på nynorsk.
- `js/prep.js`: `prepMarkdown()` / `prepInline()` (en liten markdown-renderer), avisa og avishylla
  (se under), og `renderPrep()`, som skriver det som går etter datoen: teksten på forsideknappen og
  varselet på hylla.

I tillegg er `data/prep-archive.js` alle preppene i `prep/`, til avishylla. Den skrives av
`set-prep.mjs` og skal ikke redigeres for hånd.

### Slik legger du inn ny prep

Kjør quizprep-skillen. Lagre rapporten som `prep/<quizdato>.md` (f.eks.
`prep/2026-10-07.md`) — den mappa er arkivet over gamle preper. Oversett den så til nynorsk, linje
for linje, til `prep/<quizdato>-nn.md`: samme overskrifter, lister, skillelinjer og lenker på de
samme linjene, bare teksten på nynorsk (navn, titler og URL-er står som de er; se «Språk»). Kjør så,
fra reporoten:

```bash
node tools/set-prep.mjs prep/2026-10-07.md "onsdag 7. oktober 2026" --nn prep/2026-10-07-nn.md
```

Skriptet legger rapportene inn i `#prepSource` og `#prepSourceNn`, setter `data-uke` og skriver
`data/prep-archive.js` på nytt fra alle rapportene i `prep/` (bare det: `--archive`). Uten
`--nn` tømmes den nynorske blokken, og nynorsk viser bokmålsrapporten. Åpne `index.html` i
nettleseren etterpå og se over at det ser riktig ut. Datoargumentet er valgfritt, men det er
det som gir teksten «Klar til onsdag 7. oktober 2026» på forsideknappen.

Mellom to preper:

```bash
node tools/set-prep.mjs --clear
```

Da viser sida placeholderen «Ukas prepp kommer snart» igjen (på nynorsk «Vekas prepp kjem snart»),
og forsideknappen sier «Kommer snart». Begge blokkene tømmes. Ingen andre endringer trengs.

**Kjøres quizprep herfra, hører dette med til jobben.** Skriv rapporten til `prep/<dato>.md` og
nynorsken til `prep/<dato>-nn.md`, kjør `set-prep.mjs` med `--nn`, sjekk sida i nettleseren på
begge språk, og commit begge rapportene, `index.html` og `data/prep-archive.js`. Alle egennavn (personer, steder, lag,
programmer, merkevarer …) skal lenkes inline til artikkelen på bokmåls-Wikipedia (`no.wikipedia.org`),
én gang per sak, når artikkelen finnes — sjekket, ikke gjettet; finnes den ikke på bokmål, står
navnet uten lenke. Den nynorske rapporten får de samme lenkene. Skillen beskriver hvordan. Ikke
lim rapporten inn for hånd, og ikke forhåndsformater markdownen — skriptet og rendreren tar den
som den er.

### Avishylla

Alle preppene er utgaver av avisa, og står i avishylla (`#prepShelf`): én liten forside per utgave
(avishodet, uka, datoen og de første overskriftene), nyeste først, delt i sesonger («Høsten 2026»,
«Våren 2027»). Ukas utgave er merket «Denne uka» fram til kvissen er over. Har man skrudd av avisa,
er hylla en vanlig liste («Alle preppene») med de samme utgavene som kort, og utgavene åpnes som den
vanlige visningen; «Avis»-bryteren står både på hylla og i utgavene. Ukas utgave er rapporten i
`#prepSource`; de andre kommer fra `data/prep-archive.js` (`PREP_ARCHIVE`), som lastes først når hylla
eller en gammel utgave trengs (`prepLoadArchive()`, en `<script>` som legges inn da, så den virker fra
`file://` også), så forsida ikke må hente alle preppene.

Hva preppen åpner på, går etter serverens klokke (se «Tid»): **fra rapporten er lagt inn til kvissen er
over, onsdag kl. 22** (`QUIZ_END`), ukas utgave, med «← Avishylla» (eller «← Alle preppene») oppe til
venstre; **etterpå hylla**, med «← Alle kvisser», til `set-prep.mjs` legger inn den neste. Uten
rapport (`--clear`) åpner den også på hylla. Har man ikke gjort noe siden preppen ble åpnet, velges
visningen på nytt når klokka er spurt (`prepAuto`). En utgave som åpnes fra hylla, får sin egen
historikkoppføring (`{ppIssue: dato}`), så tilbakegesten går tilbake til hylla, og en oppdatering blir
stående på utgaven. Ukas utgave åpnet som standard har ingen egen oppføring; «← Avishylla» bytter da
bare til hylla.

På desktop (fra 900 px) er preppen bredere enn resten av sida, siden den bare er tekst: den får
`clamp(560px, 60vw, 960px)` — omtrent halve skjermen på en vanlig 1920-skjerm. Bredden står i
`--wrapw` i `base.css`, satt etter `data-mode` på `<body>`: 560 px på mobil, 640 px for kvissene på
desktop, preppen som over, og forsida så bred den kan (opptil 1080 px, og smalere når sidekolonnene
med reklame trenger plass, fra 1100 px) — se «Utseende». `goMode()` setter også klassen `wide` på
`.wrap` når preppen vises (`addMode('prep', …, {wide:true})`), som gir teksten mer luft.

Når kvissen er over (onsdag kl. 22 på datoen i `data-uke`, eller i rapportens første linje om
attributtet mangler), viser `renderPrep()` et varsel øverst på hylla (`#prepStale`) om når ny prepp
kommer («Ny prepp kommer onsdag 2. desember»; neste onsdag samme dag: «Ny prepp til i kveld kommer
snart»; i sesongpausen: «… når neste sesong begynner»). Forsideknappen sier det samme i stedet for
«Klar til …». Datoen leses fra teksten, så den må ha dag, måned og år («onsdag 7. oktober 2026»).
Varselet regnes ut på nytt hver gang man går til forsida eller prepen (og når klokka er spurt på
nytt), og forsvinner av seg selv når `set-prep.mjs` legger inn en ny rapport. Det regnes i norsk tid
etter serverens klokke (se «Tid»).

### Avisvisningen

Oppe til høyre i preppen, på linje med tilbakeknappen (`#prepBack`, `.topbar`), slår en knapp med en avis
og «Avis» avisa av og på (`#prepPaperBtn`, `button.paperbtn`, `role="switch"`, med samme utseende som
«Auto» i kvissene).
Avis er standard; skrur man den av, huskes det i `localStorage` under `prepView` (`'plain'`;
ingen = avis). «Avis» er den
samme rapporten satt som en avis, *Kvissposten* (`#prepPaper`, `prepPaperPages()` i `prep.js`, `.paper`
i `modes.css`), med sider å bla i. Den første `##`-delen, nyhetene, deles i to: forsida har avishodet,
laget av `#`-tittelen (datoen, ukenummeret og «årgang» regnet fra 2026), og første halvdel av sakene,
med den første som hovedsak over hele bredden, og side 2 resten («Ferske nyheter, forts.»). Hver av de
andre delene får en side for seg: navnedagene på side 3 og «På denne dagen» på baksida, side 4. De
indre sidene har en topplinje (avisnavnet, datoen og sidetallet; datoen skjules på smale skjermer).
`##`-delene står uten «Del N:»; hver `###` er en artikkel i spalter, og en del uten `###` (en liste,
som «På denne dagen») står i én spalte. Alle sidene er like høye som den lengste. Nederst på baksida
står en annonse (`box`) når reklamen er på. Alt dette følger av overskriftene i rapporten, så quizprep
og `set-prep.mjs` trenger ikke vite noe om avisa. Linjer som begynner med «**Kilde:**» settes som byline. Begge visningene lages ved oppstart fra den samme markdownen, så `set-prep.mjs`
trenger ikke vite om avisa. Avishodet, «Kvisspoſten» med lang s i den siste s-en som i gamle norske
avishoder (Aftenpoſten), er en SVG med omrisset av bokstavene i `currentColor` (`PAPER_LOGO` i
`data/paper-logo.js`), så det følger temaet; skjermlesere får `aria-label="Kvissposten"`. Den er
generert av `tools/make-paper-logo.py` fra den originale UnifrakturMaguntia (SIL Open Font License) —
utgaven på Google Fonts har ingen lang s — og skal ikke redigeres for hånd; se toppen av skriptet. Resten står i Georgia. Papiret er fast: off-white med et snev av gult og nesten svart trykk, også i mørk modus, så det er lett å lese (fargevariablene settes på nytt i `.book`); bare lenkene følger fargetemaet, i den lyse utgaven. På desktop er avisa
bredere enn den vanlige preppen, opptil 1848 px, og så bred skjermen tillater (minus 32 px på hver side, og plass til sidekolonnene med reklame når de vises, 160 px hver; klassen `paperview` på `<body>`, i `base.css`).

**Bladingen.** Sidene er trykt på blad (`.leaf`) med en side på hver side (`.face.recto` foran og
`.face.verso` bak; ikke `.front`/`.back`, `.back` er tilbakeknappen), og et blad vendes rundt ryggen
med en 3D-rotasjon (`rotateY`, 0,9 s), med en skygge som glir over. Når avisa får minst 840 px
(`ppSpread`, målt med en `ResizeObserver`), er den som en ekte avis: forsida alene, midt på, og «Bla
om» åpner den til et oppslag med side 2 til venstre og side 3 til høyre, og så baksida alene. Smalere vises én side om
gangen, og bladet vendes bort fra den neste. Man blar med brettene i hjørnene (`.curl`, knapper med
en pil og `aria-label` «Bla om»/«Bla tilbake»), øverst og nederst på yttersiden: til høyre for å bla
om, til venstre for å bla tilbake (på mobil har den ene sida begge), og med piltastene. Det er ingen
egne knapper under avisa. Bladene bygges av `ppBuild()` og vises av `ppShow()`; høyden er den lengste sida (`ppHeight()`), og følger med om en side vokser (en annonse kommer inn). Sidene som ikke
vises, er `inert`. Med `prefers-reduced-motion` blas det uten animasjon. Avisa åpner alltid på forsida.

Alle preppene kan vises som avis, også de fra før avisa kom (4. november 2026), som har litt andre
overskrifter («Quizprep — onsdag …», «Del 1 — Ferske nyheter»); datoen i avishodet kommer fra
`data-uke` (eller datoen i arkivet), ikke fra tittelen.

### Hva rendreren støtter

Rapporten fra quizprep bruker bare dette, og rendreren dekker akkurat det:

- `#` til `####` overskrifter
- punktlister med `-` eller `*`
- `**fet**` og `` `kode` ``
- `[tekst](url)` og bare URL-er — begge blir klikkbare lenker som åpner i ny fane
- `---` som skillelinje
- vanlige linjer blir avsnitt; blanke linjer skiller blokker

Alt annet (tabeller, bilder, kursiv, kodeblokker, nøstede lister) blir stående som rå tekst.
Trenger rapporten mer, utvid `prepMarkdown()` — ikke forhåndsformater markdownen for hånd, for
da må jobben gjøres på nytt neste uke.

All tekst HTML-escapes før den rendres, så rapporten kan legges inn ordrett — backticks,
anførselstegn og spesialtegn går fint. Det eneste `set-prep.mjs` må røre er en bokstavelig
`</script` i teksten, som ellers ville lukket blokken for tidlig.

## Dagens kviss

Åtte blandede spørsmål med svaralternativer, alltid ett fra hver modus og alltid i samme rekkefølge:
bydelene, T-banen, våpenskjold, flagg, hovedsteder, Regjeringen, MGP og Hotel Cæsar (`MX_ORDER`,
`MX_EACH`). Hovedstedene kom inn som det åttende 24. oktober 2026.
Det er et krav at hver runde har ett fra hver modus, i den rekkefølgen.

Dagens runde trekkes med et frø laget av datoen i norsk tid, så alle får de samme spørsmålene
samme dag, og nye ved midnatt. Hver modus' trekning og hvert spørsmåls tegning får hvert sitt frø
(`mxSeeded()`), så én modus ikke kan forskyve de andre. T-banens feilalternativer velges når kartet
tegnes, ut fra hvilke navn som får plass, og kan derfor variere litt med skjermbredden og
karttypen; spørsmålene er de samme.

**Datoen kommer fra serveren** (se «Tid»), og hver gang modusen åpnes, eller sida kommer tilbake
på skjermen mens den er åpen, spør `mxOpen()` serveren på nytt før den bestemmer hvilken dag det
er. Er det blitt en ny dag, starter dagens runde. Dagens kviss starter aldri på enhetens klokke:
får sida ikke kontakt og har ingen tid fra før, vises «Fikk ikke hentet datoen» med en knapp for
å prøve igjen (`#mxOffline`). Også stengingen onsdag 19–22 går etter serverens klokke.

Svarene lagres etter hvert spørsmål i `localStorage` under `dagens` (`day`, `marks` som «1»/«0»
per spørsmål, og `log` med poeng per dag). Oppdaterer man sida midt i runden, fortsetter den
der man slapp, uten å gi samme spørsmål på nytt. `log` gir «N dager på rad».

Rundene er nummerert fra `MX_FIRST` (1. oktober 2026 er #0, dagen etter #1 osv.), og nummeret
står under overskriften. Etter runden kan resultatet kopieres som i Wordle («Kopier resultatet», rett til utklippstavla
på alle enheter — ikke delingsarket, som på PC ikke alltid kan kopiere), i akkurat dette formatet:

```
Kvisstreneren #N
7 av 8
🟩🟥🟩🟩🟩🟩🟩🟩
https://haakjell.github.io/kvisstreneren/#dagens
```

Lenken står i `MX_URL`. «Åtte blandede spørsmål til» gir en fri runde uten frø, som ikke lagres.
Onsdag 19–22 er modusen stengt, som nedtellingen. Endres dataene i en modus (en ny rad i `MGP`), kan dagens spørsmål bli andre for dem
som ikke har spilt ennå; det er greit.

### Kildene i `MIX`

Hver modus legger inn sin egen kilde, `MIX.<modus> = {label, deal(n)}`, rett etter sin egen kviss.
`deal(n)` gir `n` ulike spørsmål på motorens form (se «Spillmotoren»), laget av den samme
`…Question()`-funksjonen som modusens egen kviss bruker, så det finnes bare én versjon av
logikken. Kilden bytter bare ut det som er annerledes i Dagens kviss, som raden i lista over bom.
Endrer du hvordan en modus lager spørsmål, gjør det i `…Question()`, så følger Dagens kviss med.
Pass på rekkefølgen av `rnd()`-kallene: flytter du dem, blir dagens spørsmål andre for dem som
allerede har startet (regresjonstesten fanger det).

Valgene i modusene selv gjelder ikke i Dagens kviss. Utvalget der er fast:

- **Bydelene:** tilfeldig blant alle, både dagens 15 og de 8 nye fra 2028. De nye er merket, både
  i spørsmålet («Hvilken av de nye bydelene er markert?») og i telleren («Bydelene, de nye fra
  2028», via `tag` i kilden).
- **T-banen:** alle linjer, på det kartet som er valgt i T-banemodusen («Geografisk» eller
  «Linjekart», `tMapKind`), eller i innstillingene.
- **Våpenskjold:** tilfeldig blant alle, både fylkesvåpen og kommunevåpen.
- **Flagg:** tilfeldig blant alle landene (uten Antarktis), også feilalternativene. Flagg → land eller
  land → flagg, tilfeldig.
- **Hovedsteder:** tilfeldig blant alle landene med hovedstad, også feilalternativene. Land →
  hovedstad eller hovedstad → land, tilfeldig.
- **Regjeringen:** tilfeldig blant alle statsrådene. Statsråd → post eller post → statsråd, tilfeldig.
- **MGP:** bare fra og med 2000 (`MG_MIX_FROM`), også feilalternativene, og det står i telleren
  («MGP fra og med 2000») og i teksten under kortet. År → artist eller artist → år, tilfeldig.
- **Hotel Cæsar:** bare rolle → skuespiller.

## T-banen

Kartet tegnes som SVG fra `TBANE` — ingen bilder. `TBANE` er generert; ikke rediger den for hånd.
Når Ruter endrer linjer eller stopp, kjør fra reporoten:

```bash
node tools/update-tbane.mjs
```

Skriptet henter linjene fra Entur (der Ruter publiserer rutene), tar det lengste stoppmønsteret
i hver retning per linje, og skriver stasjoner, stoppfølger og spor til `data/tbane.js`.
Stoppfølgen er per retning fordi den ikke alltid er lik begge veier — Gulleråsen har bare
plattform mot Frognerseteren. Sentrum forstørres med en fiskeøyeprojeksjon (`FISH_R`/`FISH_P`
i skriptet). Linjefargene ligger i CSS som `--l1`…`--l5`, ikke i dataene.

Bryteren øverst («Geografisk» / «Linjekart») gjelder både «Kviss» og «Kart», og huskes i
`localStorage` under `tMapKind`. «Linjekart» er standard. Valget finnes også i innstillingene. Nøkkelen skrives bare når noen trykker
på bryteren, så en lagret `'geo'` er et valg og blir respektert; alle uten lagret verdi får
linjekartet. «Geografisk» er SVG-en fra `TBANE`. «Linjekart» er Ruters eget
schematiske linjekart: et bilde som lenkes direkte fra Ruters CDN, på samme måte som våpnene lenkes
fra Wikimedia — det ligger ikke i repoet. Siden Ruters kart har alle stasjonsnavnene trykt på seg,
dekker kvissen til alle navn (også endestasjonsoverskriftene) unntatt de to viste stoppene, med
felt i kartets bakgrunnsfarge (`.rc`), så man ikke ser hvor lange navnene er. Svaret
får en «?»-pille som er minst like lang som det lengste svaralternativet, så lengden ikke røper noe.
Etter svaret vises alle navnene. I «Kart» kan man trykke på navnene; linjevelgeren skjules der, siden
den ikke kan dimme linjer i et bilde. Får ikke sida hentet bildet, faller begge fanene tilbake til
det geografiske kartet med en melding (`#tMapNote`).

`T_RUTER` (`data/ruter-map.js`) holder bildelenken og hvor hvert navn står på bildet (senter,
lengde, høyde og vinkel i bildepiksler). Den er generert; ikke rediger den for hånd:

```bash
node tools/update-ruter-map.mjs
```

Skriptet laster ned Ruters PDF og trenger `pdftocairo` (poppler-utils). PDF-en har ikke noe
tekstlag — hver bokstav er en omriss-figur — så skriptet grupperer bokstavene til ord, regner like
figurer som samme bokstav og løser det som et chiffer mot stasjonsnavnene i `TBANE`. Når Ruter
publiserer et nytt kart, får PDF-en og bildet nye adresser: hent dem fra T-bane-sida på ruter.no
(«Linjekart for T-banen» og bildet «Oversikt over alle t-banelinjer»), sett dem inn øverst i
skriptet og kjør det. Finner det ikke alle stasjonene entydig, stopper det og sier hvilke.

Kvissen spør om neste stopp i en retning, og viser de to foregående stoppene. Spørsmål der de
viste stoppene ikke avgjør svaret, droppes (linje 5 passerer Tøyen og Carl Berners plass to
ganger). Er det skjulte stoppet en endestasjon, spørres det etter endestasjonen i stedet, siden
«mot X» ellers ville røpet svaret.

## Bommedatabasen™

Spørsmålene vi har bommet på i onsdagskvissen. Modusen er ingen kviss, bare en liste: én del per
kviss, nyeste øverst, skilt med en vannrett strek (`.boweek`). Hvert spørsmål er en lukket
`<details>` med «Se svar» til høyre, og åpnet viser den det riktige svaret og hva kvisslaget
svarte. Lyd- og bildeoppgaver står bare som et register for laget, siden oppgaven selv ikke er med:
én liten lukket «Bilde- og lydoppgaver (N)» under de andre spørsmålene den dagen (`.boextra`), med
én linje per oppgave. Navnet er «Bommedatabasen™», likt på begge språk, både på forsideknappen og i overskriften. Modusen
har ingen faner og er ikke med i Dagens kviss.

- `BOM` (`data/bom.js`) — én rad per spørsmål: `d` kvissdatoen (`'ÅÅÅÅ-MM-DD'`), `q` spørsmålet,
  `a` riktig svar, `t` hva laget svarte (`''` om vi ikke svarte noe — vises som «Ingenting»), og
  eventuelt `n` en merknad (gjerne årstall og bakgrunn, sjekket mot en kilde). Tekst skrives med
  `L()` der bokmål og nynorsk er ulike.
- `audio` (valgfritt) er en lydfil i `bom/` for et spørsmål som ble lest opp: spørsmålet får knappen
  «▶ Hør» (`.boplay`), som spiller den uten å åpne spørsmålet. Lyden er laget med talesyntese
  ([Piper](https://github.com/rhasspy/piper), den norske stemmen `no_NO-talesyntese-medium`) og
  gjort om til MP3 med `ffmpeg`. Hold filene små.
- `BOM_PLACE` (samme fil) — plasseringen vår per kviss (`'ÅÅÅÅ-MM-DD':3`), som står under datoen
  («Resultat: 3. plass»).
- `BOM_NOTE` (samme fil) — en merknad om hele kvissen (`'ÅÅÅÅ-MM-DD':L(…)`), som står under
  resultatet (`.bodaynote`), f.eks. at det var sesongens siste, eller at lista ikke er komplett.
- Bilde- og lydoppgaver har `m:'pic'` eller `m:'sound'` og trenger ingen `q` (eventuelt en kort
  beskrivelse av klippet eller bildet); de havner i registeret under dagens spørsmål. `t:null` betyr
  at vi ikke husker hva vi svarte (også på vanlige spørsmål: «Husker ikke»). En samlepost for flere
  oppgaver («Fire av seks feil» på julesangene) har `x`, en linje som står i stedet for svaret.

## Flagg

Kviss om flaggene til alle land i verden: de 193 FN-landene, Vatikanstaten, Palestina, Kosovo og
Taiwan, og Antarktis for moro skyld. Modusen har to sider, som Anagram: en startside (`#fgPickView`)
der man velger retning og verdensdel, og kvissen (`#fgPlayView`), med egen historikkoppføring, så
tilbakegesten og «← Verdensdelene» går tilbake til startsida. Retningen velges bare på startsida,
ikke under kvissen, så den ikke kan nullstille en runde midt i.

- **Retning:** «Flagg → land» (flagget vises, velg blant seks land) eller «Land → flagg» (landet
  vises, velg blant fire flagg; flaggene er alternativene, `.fgname ~ .options`). Alt-teksten på
  flaggene i alternativene er bare et nummer, så den ikke røper svaret.
- **Verdensdel:** Hele verden (alle landene, uten Antarktis), Afrika, Asia, Europa, Nord-Amerika
  (med Mellom-Amerika og Karibia), Sør-Amerika, Oseania og Antarktis. En runde er alle flaggene i
  verdensdelen, i tilfeldig rekkefølge, og feilalternativene kommer bare fra den samme verdensdelen.
  Flagg som ligner (`FLAGG_LIKE`), kommer først blant feilalternativene, så tilfeldige.
  Antarktis har bare ett flagg og ett alternativ (det er vitsen). Etter runden: «Øv på dem du bommet
  på», «Start på nytt med alle N» og «Velg en annen verdensdel».
- **Underveis:** øverst til høyre i kvissen står «Auto» (`#fgAuto`), som i de andre kvissene (se
  «Spillmotoren»). Prøver man å gå
  tilbake midt i en runde (minst ett svar, ikke på resultatet), med «← Verdensdelene» eller
  tilbakegesten, spør arket `#fgLeaveSheet` først, siden runden går tapt. Tilbakegesten har da
  allerede gått ut av kvissens historikkoppføring, så den legges inn igjen mens arket spør.
- **Pugg** viser alle flaggene, per verdensdel, med «Skjul navn».

- `FLAGG` (`data/flagg.js`) — én rad per land: `c` ISO-koden (gir bildet), `n` navnet (`L()` der
  bokmål og nynorsk er ulike), `w` verdensdelen (`af`, `as`, `eu`, `na`, `sa`, `oc`, `an`), eller en
  liste for et land i to (`['eu','as']`), `k` hovedstaden (svaret i Hovedsteder), som vises
  etter svaret, og `kf` en hel setning i stedet der det trengs mer (Nederland, Bolivia, Sør-Afrika …),
  `kx` byer som ofte tas for hovedstaden (se «Hovedsteder»), og eventuelt `f` en merknad (flagg
  som ligner hverandre).
- `FLAGG_LIKE` (samme fil) — grupper av ISO-koder for flagg som ligner (Tsjad og Romania, Norden,
  Union Jack i hjørnet …). Et land kan stå i flere grupper. Er gruppa større enn antallet
  alternativer, trekkes noen av dem.
- `FLAGG_TWINS` (samme fil) — et smalere utvalg: flagg som er så like (Indonesia, Monaco og Polen;
  Tsjad og Romania …) at linja etter svaret viser dem side om side med navn (`fgFact()`).
- Land i to verdensdeler er med i begge (i kvissen og i «Pugg»), og én gang i Hele verden: Russland,
  Tyrkia og Kypros i Europa og Asia, Egypt i Afrika og Asia, og Indonesia i Asia og Oseania. Georgia,
  Armenia, Aserbajdsjan og Kasakhstan står bare i Asia. Valgt av eieren.
- Bildene er SVG-er fra flagcdn.com (`FG_IMG()`), lenket direkte som våpnene, og ligger ikke i
  repoet. Antarktis' flagg er Graham Bartrams forslag fra 1996 (`aq` hos flagcdn).

I Dagens kviss er det ett flagg per runde (`MIX.flagg`). Det finnes ikke noe skript: endrer et land navn eller flagg,
rett `FLAGG` for hånd (et nytt flagg kommer av seg selv fra flagcdn).

Startsida, kvissen, tilbakeknappen og arket og «Pugg» lages av `fgMakeMode()` i `flagg.js`,
som både Flagg og Hovedsteder bruker (med prefiksene `fg` og `hs` på id-ene i markupen). Arket
`#fgLeaveSheet` er felles. Verdensdelene regnes ut av `fgParts()`.

## Hovedsteder

Kviss om hovedstedene til landene i `FLAGG`, bygd akkurat som Flagg (`fgMakeMode()`, se over): en
startside med retning og verdensdel, kvissen på en egen side, og «Pugg» med en rad per land (flagg,
navn og hovedstaden, som skjules med «Skjul hovedstedene»).

- **Retning:** «Land → hovedstad» (velg blant seks hovedsteder) eller «Hovedstad → land» (velg blant
  seks land). Feilalternativene er hovedstedene eller landene i den samme verdensdelen.
- **Lurealternativer:** `kx` i `FLAGG` er byer som ofte tas for hovedstaden (Sydney, Istanbul,
  Zürich, Lagos …). I «Land → hovedstad» kommer opptil to av dem først blant feilalternativene, og
  velger man en, står det at den ikke er hovedstaden. Bare byer som ikke er hovedstad noe sted.
- **Utvalget:** bare land med `k`. Israel, Palestina og Nauru har bare `kf` (omstridt eller ingen
  hovedstad) og er ikke med, og heller ikke Antarktis, så det finnes ingen Antarktis-knapp. Der
  kildene er uenige, er svaret den offisielle hovedstaden, og `kf` forklarer resten: Amsterdam,
  Sucre, Pretoria og Sri Jayawardenepura Kotte. Bystatene (Monaco, Singapore …) er med selv om
  svaret er det samme som spørsmålet.

I Dagens kviss er det én hovedstad per runde (`MIX.hovedsteder`), etter flagget.

## Elver

Kviss om de viktigste elvene i verden, med litt ekstra fra Europa og Norge: hvilke byer og land de
renner gjennom, og hvor de renner ut. Bygd som Regjeringen og MGP, med «Kviss» og «Pugg» og fire
spørsmålstyper øverst:

- **By → elv:** byen vises, velg blant seks elver. Bare kjente byer spørres om (`cq`): hovedsteder,
  og byer omtrent like kjent (Genève, Lyon, Hamburg, Kraków …), og flere av de norske. Ingen av
  feilalternativene renner gjennom byen (Beograd ligger ved både Donau og Sava).
- **Elv → by:** elva vises, velg blant seks byer, alle byene i `c`. Ingen av feilbyene ligger ved elva.
- **Elv → land:** elva vises, velg blant seks land. Riktig er ett av landene den renner gjennom
  (`k`); feilalternativene er ingen av dem, og heller ikke landene i `kx`. Elvene som bare renner
  i Norge, er ikke med.
- **Elv → utløp:** elva vises, velg blant seks steder elver renner ut (hav, fjorder, innsjøer eller
  en annen elv — Mosel renner ut i Rhinen). Elva selv er aldri et alternativ.

Chipene under velger del av verden: Hele verden, Europa (med Norge) og Resten av verden. Valget
huskes i `localStorage` under `elverPart` (ingen = Hele verden). Feilalternativene kommer fra den
samme delen av verden først (Norge, resten av Europa, Afrika …), så de er troverdige. Alle elvene
i utvalget kommer før noen gjentas. «Pugg» viser elvene per del av verden, lengst først, med alle
byene (som skjules med «Skjul byene»), landene, utløpet og lengden.

- `ELVER` (`data/elver.js`) — én rad per elv: `n` navnet slik det står på no.wikipedia, `w`
  delen av verden (`no`, `eu`, `af`, `as`, `na`, `sa`), `c` byene den renner gjennom, øverst
  først (bare byer den faktisk renner gjennom — Praha ligger ved Vltava, ikke Elben), `cq` de av
  dem som spørres om i «By → elv» (uten `cq` er elva ikke med der), `k` landene den renner gjennom
  som ISO-koder i `FLAGG` (navnet hentes derfra), `kx` land som aldri er feilalternativ for den
  (den renner langs dem, eller kildeelvene gjør det), `m` hvor den renner ut (leses etter «ut i»),
  `l` lengden i km, og eventuelt `f` en merknad. Tekst med `L()` der bokmål og nynorsk er ulike.
- Byer med samme navn skrives likt i alle radene (det er slik «By → elv» vet hvilke elver som
  renner gjennom byen), og ingen by står for to ulike steder (Frankfurt er Frankfurt am Main).

Lista er satt sammen for hånd og sjekket mot no.wikipedia (oktober 2026); der den er taus eller
åpenbart feil, mot en.wikipedia. Eieren har tatt ut de mindre kjente elvene og valgt hvor kjente
byene i `cq` skal være. Det finnes ikke noe skript. Modusen er ikke med i Dagens kviss (ennå),
men `elQuestion()` er laget slik at en kilde i `MIX` kan bruke den.

## USAs delstater

Kviss om hvor de 50 delstatene ligger (nynorsk «Delstatane i USA»): navnet vises («Hvor ligger Ohio?»), og
man trykker på staten i kartet. Det er ingen alternativer; spørsmålene har `tap` i stedet (se
«Spillmotoren»). En runde er alle 50, i tilfeldig rekkefølge. Etter svaret er staten grønn (riktig) eller i
`--hi` med den man trykket på i rødt, begge med navnet, og små stater (og Hawaii) får en ring, så de synes.
Faktalinja er hovedstaden, den største byen og året den ble delstat. «Pugg» er kartet med alle navnene under
som chips; et trykk på en stat eller et navn viser det samme.

- **Markering:** øverst velges «Med markering» (standard), der statene man alt har hatt i runden er farget
  blekt grønt eller rødt, eller «Uten markering», som er vanskeligere. Det kan byttes midt i en runde; bare
  kartet tegnes på nytt. Huskes i `localStorage` under `staterMark` (`'off'`; ingen = med).
- **Små stater:** Rhode Island, Delaware og naboene er noen få piksler på en telefon. `stPick()` ser på
  stedet rundt trykket (12 px for en finger, 3 px for mus): treffer det en liten stat (under 30 px på skjermen)
  og kunne vært en annen, eller ingen, forstørres kartet fire ganger der (`stZoomTo()`, en glidende
  `viewBox`), og man trykker igjen. «Vis hele kartet» zoomer ut. Ellers er staten under trykket svaret.
- Kartet kan ikke brukes med tastaturet; tastene 1–6 gjør ingenting her.

- `STATER` (`data/stater.js`) — én rad per stat: `c` postkoden (nøkkelen i kartet), `n` navnet (som på
  no.wikipedia, likt på begge språk), `k` hovedstaden, `b` den største byen når det ikke er hovedstaden, `y`
  året den ble delstat. Satt sammen for hånd (desember 2026); den største byen er etter folketellingen 2020.
- `STATER_MAP` (`data/stater-map.js`) er generert; ikke rediger den for hånd. Den er laget av
  `node tools/update-stater.mjs`, som henter us-atlas (US Census Bureaus grenser, ferdig projisert med Alaska
  og Hawaii som innfelte kart, ISC-lisens) fra npm-registeret og forenkler grensene. Washington, D.C. er
  tegnet, men er ingen stat og kan ikke trykkes på.

Modusen er ikke med i Dagens kviss: den har ingen svaralternativer.

## Sedlene

Den første i «Kvisstreneren mini»: en liten kviss med få spørsmål. Den heter «Kvisstreneren mini»
(på nynorsk «Kvisstrenaren mini») over overskriften (`.minihead`). På forsida har mini-kvissene en
egen bolk nederst: overskriften «Kvisstreneren **mini**» (`.minisec`),
og så lave fliser (`.mode.mini`), to i bredden på mobil og tre på desktop (på smale skjermer står ikonet over navnet, så lange navn får plass). Det er ingen
plassholder for de som kommer; en halvfull rad nederst er greit. En ny mini-kviss er en
`<button class="mode mini" data-mode="…">` etter de andre, og `.minihead` over overskriften i modusen.

Kvissen er motivene på dagens sedler (utgave VIII, «Havet», fra 2017) og de forrige (utgave VII,
1994–2020), forsiden og baksiden. Bygd som Regjeringen, med «Kviss» og «Pugg» og to spørsmålstyper:

- **Seddel → motiv:** seddelen vises, velg blant seks motiver på samme side.
- **Motiv → seddel:** motivet vises, velg blant seks sedler («Dagens 200-lapp», «Forrige 200-lapp»).

Feilalternativene er først den samme valøren i den andre serien (Munch og bølgen), så sedlene i samme
serie. Chipene velger «Forsiden» (standard) eller «Begge sidene», og huskes i `localStorage` under
`sedlerSide` (`'both'`). Alle motivene i utvalget kommer før noen gjentas. Sedlene tegnes
(`sdNote()`, `.sdnote`), ikke som bilder, med lengden etter det ekte formatet, så de
høyeste valørene er lengst, og i valørens faste farge som på de ekte sedlene (`.v50` … `.v1000`):
grønn 50, rød 100, blå 200, brun 500 og lilla 1000, litt dempet for utgave VII, med hvit tekst. «Pugg» viser begge seriene med begge sidene,
og motivene skjules med «Skjul motivene».

- `SEDLER` (`data/sedler.js`) — én rad per seddel: `v` valøren, `s` serien (`8` eller `7`), `mm`
  formatet `[lengde, høyde]`, `from` utgitt, `to` ugyldig fra (ingen for dagens), `f` hovedmotivet på
  forsiden, `b` motivet på baksiden, `fn:1` når forsiden er et navn (den beholder stor forbokstav
  etter «Det var»), og `ff`/`bf` en linje om hver side etter svaret.

Kilde: Norges Banks sider om dagens sedler og om utgave VII (desember 2026). Det finnes ikke noe
skript. Modusen er ikke med i Dagens kviss, men `sdQuestion()` er laget slik at en kilde i `MIX`
kan bruke den.

## De andre mini-kvissene

Fire til i «Kvisstreneren mini», alle bygd som Sedlene (`makeQuiz()`, «Kviss» og «Pugg», «Auto»,
`.minihead`), og ingen av dem med i Dagens kviss.

**Partilederne** (`partiledere.js`, prefiks `pl`): partiet vises (kortnavn og navn), velg lederen blant
seks. Bare én spørsmålstype, så ingen valg øverst. En runde er alle partiene. Portrettet vises etter
svaret, som i Regjeringens «Post → statsråd» (`WM()` med `?width=320`; fjernes om det ikke laster).
«Pugg» viser partiene med portrett, og navnene skjules med «Skjul navn».
- `PARTILEDERE` (`data/partiledere.js`) — én rad per parti på Stortinget (valget 2025), etter antall
  mandater: `k` kortnavnet, `p` partiet (`L()`), `n` lederen, `s` leder siden (år), `f` portrettet på
  Commons (Wikidata P18). `PL_ASOF` står i teksten under kortet. Sjekket mot Wikidata og no.wikipedia
  (desember 2026). Ingen skript: **får et parti ny leder**, rett raden og `PL_ASOF` for hånd.

**NATO-alfabetet** (`nato.js`, `na`): bokstaven vises, velg ordet blant seks, ti om gangen; bare én spørsmålstype, alle bokstavene
før noen gjentas. `NATO` (`data/alfabeter.js`): `c` bokstaven, `w` ordet i den offisielle skrivemåten
(Alfa, Juliett), `x` fem oppdiktede ord på samme bokstav, og eventuelt `f` en merknad. Feilalternativene er ordene i `x`, så forbokstaven ikke røper svaret: blant dem er ordene fra
det britisk-amerikanske alfabetet før 1956 (Able, Baker …, `NATO_OLD`) og feilstavingene Alpha,
Juliet og Whisky (`NATO_MISSPELT`), og velger man en av dem, står det hva den er. Nye ord i `x` må
begynne på bokstaven og ikke være et ord i NATO-alfabetet.

**Det greske alfabetet** (`gresk.js`, `gk`; overskriften er «Gresk alfabet»): «Bokstav → navn» og
«Navn → bokstav», ti om gangen. Bokstavene vises som stor og liten sammen («Σ σ, ς»), i Georgia.
`GRESK` (samme fil): `u` stor, `l` liten, `n` navnet slik det skrives på norsk (alfa, my, ny, khi …),
`t` bokstaven den svarer til, og eventuelt `f` en merknad (`L()`).

**Romertall** (`romertall.js`, `ro`; nynorsk «Romartal»): «Romertall → tall» og «Tall → romertall».
Tallene trekkes med `rnd()`, ikke fra en liste, fra utvalget i chipene: 1–100, Årstall (1000–2030,
standard) og Alle (1–3999), som huskes i `localStorage` under `romertallRange`. Det er ingen
svaralternativer: svaret skrives i et tekstfelt (`input` i spillmotoren, se «Spillmotoren»), med
talltastatur for tallet. Romertall godtas med små bokstaver og mellomrom, men bare skrevet på vanlig
måte (`roParse()`: IIII og VX er feil, og det står at det ikke er vanlig skrivemåte). Skriver man
et annet gyldig tall, står det hva det er (MCMXCV = 1995). Etter svaret står tallet delt opp
(MCMXCIV = M (1000) + CM (900) + …).
«Pugg» viser tegnene, de seks som trekkes fra, reglene og noen årstall.

## Regjeringen

Kviss om hvem som har hvilken post i regjeringen. To spørsmålstyper, valgt med knappene øverst:
«Statsråd → post» (navn og bilde, velg posten) og «Post → statsråd» (bare posten, uten bilde, velg
navnet; bildet vises etter svaret). Alle statsrådene kommer før noen gjentas. «Pugg»-fanen viser
hele regjeringen, med en knapp som skjuler navnene.

- `STATSRAD` (`data/statsrad.js`) — én rad per regjeringsmedlem, i samme rekkefølge som i
  «Pugg»: `p` posten slik regjeringen skriver tittelen, `n` navnet, `d` departementet, `s` i posten siden, og `f`
  filnavnet til et portrett på Wikimedia Commons (tom når Commons ikke har noe). Bildene lenkes via
  `WM()` med `?width=320`, som våpnene; får et bilde ikke lastet, fjernes det.
- `RG_ASOF` er datoen lista gjelder fra, og står i teksten under kortet.
- Feilalternativene er de andre statsrådene (eller postene deres).

I Dagens kviss er det én statsråd per runde (`MIX.regjering`).

Lista er satt sammen for hånd fra «Jonas Gahr Støres regjering» på no.wikipedia og regjeringen.no
(«Endringer i regjeringen», 11. september 2026). Regjeringen.no står bak en Cloudflare-sjekk som
stopper skript, så sida kan ikke hentes automatisk. Portrettene er bildet i Wikidata (P18) for
hver statsråd. Det finnes ikke noe skript: **ved en ny regjering eller en rokade**, oppdater
`STATSRAD` og `RG_ASOF` for hånd.

## Hotel Cæsar

Kviss om hvem som spilte hvem i TV 2-såpen (1998–2017). To spørsmålstyper, valgt med knappene
øverst: rolle → skuespiller og skuespiller → rolle. «Pugg»-fanen viser hele lista.

- `CAESAR` (`data/caesar.js`, sammen med `CAESAR_OUT`) — én rad per rollefigur: `r` rolle, `a`
  skuespiller, `also` andre som har spilt samme rolle (omcasting eller barneversjonen; teller som riktig og brukes aldri som feil alternativ),
  `g` rollefigurens kjønn (`'k'`/`'m'`, så feilalternativene blir troverdige), `y` år i serien,
  `n` kort beskrivelse, og `top:1` for de største rollene.
- Spørsmålene hentes bare fra `top:1`-radene. De andre rollene brukes som feil alternativer når
  svaret er en rolle, og deres skuespillere når svaret er en skuespiller.
- `CAESAR_OUT` — kjente norske skuespillere som **ikke** var med i serien. Når svaret er en
  skuespiller, er to av de fem feilalternativene herfra. Legg bare til navn du har sjekket; serien
  hadde hundrevis av gjesteroller.

### Bilder av rollefigurene

Hvert spørsmål viser et bilde av rollefiguren, og «Pugg» (og lista over bom på slutten) viser
miniatyrbilder. Bare `top:1`-rollene har bilde — det er bare de det spørres om; de andre rollene
vises uten bilde i «Pugg». Bryteren «Vis bilder» slår dem av og på for både «Kviss» og «Pugg»,
og huskes i `localStorage` under `cPics` (bilder er på som standard). Den finnes også i innstillingene. Bildene er infoboksbildene fra
rollefigur-artiklene på hotelcaesar.fandom.com. De lenkes direkte fra Fandoms CDN, på samme måte som
våpnene lenkes fra Wikimedia, og ligger ikke i repoet. Fandom avviser forespørsler med en
fremmed `Referer`, så `<img>` må ha `referrerpolicy="no-referrer"` (det har `cPic()`). Får et bilde
ikke lastet, fjernes det, og resten av sida virker som før.

`CAESAR_IMG` (`data/caesar-img.js`, rolle → bildelenke) er generert; ikke rediger den for hånd.
Når du har endret `top:1`-rollene i `CAESAR`, eller vil ha nye bilder fra wikien, kjør fra reporoten:

```bash
node tools/update-caesar-images.mjs
```

Wikien skriver av og til navnet annerledes enn vi gjør («Åge Nygaard»);
slike avvik står i `TITLES` øverst i skriptet. Er infoboksbildet dårlig, kan du velge et bilde fra
artikkelens galleri i `FILES`. Skriptet sier fra om roller det ikke fant noe bilde for.

### Utvalget

`top:1` er de rundt 30 rollene med flest episoder på IMDb (tt0177446, summert over alle som har
spilt rollen): alle med minst 310 episoder, der tre roller deler plassen på grensa. To unntak:
Georg Anker-Hansen er med selv om han bare var med i et drøyt år, fordi han er seriens mest kjente
rolle, og resepsjonisten Fiona er holdt utenfor fordi hun er en bakgrunnsrolle uten etternavn.

Lista er satt sammen for hånd. Episodetallene er fra IMDb-sida med full rolleliste (hentet via
Wayback Machine, februar 2023 — IMDb blokkerer direkte henting). Årstall og beskrivelser er
sjekket mot fandom-wikien hotelcaesar.fandom.com (infoboksene har årene), «Liste over tidligere
rollefigurer i Hotel Cæsar» og rollefigur-artiklene på no.wikipedia. Der kildene er uenige om
årstall, er fandom-wikien fulgt. `CAESAR_OUT` er sjekket mot hele IMDb-rollelista, fandom-wikien
og skuespillernes egne Wikipedia-artikler (september 2026). Det finnes ikke noe skript for lista.

## Melodi Grand Prix

Kviss om hvem som vant MGP hvilket år. To spørsmålstyper, som i Hotel Cæsar: år → artist og
artist → år (med låttittelen, så artister med flere seire får et entydig spørsmål). Chipene «Fra og med» setter
tidligste år som spørres om (Alle, 1980, 1990, 2000, 2010) og huskes i `localStorage` under
`mgpFrom`. Det finnes bevisst ingen øvre grense. «Pugg»-fanen viser alle år i utvalget, per tiår.

- `MGP` (`data/mgp.js`, sammen med `MGP_GAPS`) — én rad per MGP-finale fra 1971: `y` år, `a`
  artisten som representerte Norge i Eurovision (det er svaret), `s` låta slik den het i Eurovision, `e` plassering i
  Eurovision-finalen (`'semi'` = røk ut i semifinalen, `'x'` = avlyst i 2020), `last`/`zero` for
  sisteplass og null poeng, `m` medlemmer av en gruppe, `also` andre som sang vinnerlåta i
  MGP-finalen, og `n` en merknad som vises etter svaret.
- Ingen i `a`, `m` eller `also` brukes som feil alternativ for sitt eget år — så Jahn Teigen
  dukker ikke opp som feil svar for 1974, og Hanne Krogh ikke for 1985 (Bobbysocks). Når du
  legger til en gruppe, før opp medlemmene som har vunnet på egen hånd i `m`.
- `MGP_GAPS` — år uten MGP-finale, som vises i «Pugg», men aldri spørres om: 1970 (boikott),
  1991 (NRK avlyste finalen og valgte «Mrs. Thompson» med Just 4 Fun selv) og 2002 (rykket ned).
- 1972–1976 ble hver låt framført to ganger i MGP, av to ulike artister; bare den som dro til
  Eurovision står i `a`, den andre står i `also`.

Kilder: «Melodi Grand Prix» (vinnertabellen) og årsartiklene på no.wikipedia, og «Norway in the
Eurovision Song Contest» på en.wikipedia (plasseringene), sjekket september 2026. Etter hvert
års MGP: legg til en rad nederst i `MGP` (plasseringen kommer i mai). Det finnes ikke noe skript.

## Anagram

I hver av de to rundene på onsdagskvissen er det ett anagram: navnet på en norsk kjendis med
bokstavene stokket om til andre ord, og et hint i parentes — «Dagbøkene Røra (programleder)» er
Dan Børge Akerø. Det er nesten alltid programledere, komikere, realitykjendiser eller politikere.

Modusen er et kart, som nivåene i Candy Crush: en vei som går i sikksakk oppover fra «Start», med
ett stopp per anagram (`agRenderMap()`). **Alle går gjennom de samme anagrammene i samme
rekkefølge**: de løste har en hake og kjendisens navn, det neste står i en annen farge med hintet ved
siden av, og resten er låst. Mellom anagrammene kan det stå skattekister (`ANAGRAM_CHESTS`), som
noe å gå etter: en kiste åpnes når anagrammene før den er løst, og inneholder noe gøy.
Øverst ender veien i en sky med «Flere kommer» — men står det en kiste som ikke er åpnet øverst, er
kista målet, og skyen kommer først når den er åpnet. Når alt er gjort, står det i skyen at det neste
ikke er kommet ennå. Veien tegnes i en strukket SVG (x i prosent, y i
piksler), og stoppene, navnene og trærne legges oppå. Kartet ruller til stoppet man er på.

Et trykk på et stopp åpner det på en egen side (`#agPlayView`, i stedet for kartet `#agMapView`), med
egen historikkoppføring, så tilbakegesten og «← Kartet» går tilbake til kartet. Anagrammet står som
vanlig, stor tekst, med stor forbokstav i hvert ord (`agTitle()`), og navnet skrives inn: alle
bokstavene må stemme, men store og små bokstaver, mellomrom og bindestreker teller ikke (æ, ø og å er
egne bokstaver). Svaret er bare «Riktig!» eller «Feil» — ingen hint, ingen fasit, ingen poeng og
ingenting om hvilke bokstaver som stemmer. Etter riktig svar kommer en faktalinje og «Videre»,
og det nye stoppet spretter fram på kartet. Løste stopp kan åpnes igjen og viser svaret.
En kiste åpnes på den samme sida (`#agChest`): «Åpne kista», så rister den, lokket flyr av og premien
kommer fram.

Den første kista låser opp **nedtellingen i gull** (`unlock:'gold'`): en gullfarget nedtelling med en
glans som glir over, som bare gjelder nedtellingen — resten av sida følger fargetemaet. Den er av til
man skrur den på, med en bryter på kistesida (der den ekte nedtellingen flyttes inn over bryteren, så
man ser hva den gjør, og flyttes tilbake til forsida når man går tilbake til kartet) eller i
innstillingene, der raden bare vises når kista er åpnet. Valget lagres under `goldCountdown`;
`theme.js` setter `data-gold` på `<html>` før sida tegnes (`applyGold()`), og fargene står i
`countdown.css`. De er faste, like i alle temaer og i mørk modus, og gjelder ikke under kvissen
(da er boksen rød).

Fremgangen lagres i `localStorage` under `anagram` som `{done:[navn], chests:[id]}`. Den er lagret per
navn og id, ikke per nummer, så nye anagrammer og kister kan legges til uten at noen mister noe. Knappen på forsida og
linja under overskriften viser hvor mange man har løst.

- `ANAGRAMS` (`data/anagram.js`) — én rad per anagram, i rekkefølgen alle får dem: `a` anagrammet,
  `n` navnet (svaret), `h` hintet i parentes (`L()`, «programleder» / «programleiar»), og `f` en
  linje som vises når det er løst. **Nye legges til nederst**; ikke bytt om på dem som ligger inne.
  Anagrammet er det samme på begge språk, bare hintet og `f` oversettes.
- `ANAGRAM_CHESTS` (samme fil) — skattekistene: `id` (lagres når den er åpnet, så den må ikke
  endres), `after` (hvor mange anagrammer som står før den på veien), `title` og `prize` (ren tekst,
  blank linje gir nytt avsnitt; `L()`), og `unlock` for det kista låser opp (`'gold'`). En ny kiste
  etter anagram 10 er en ny rad med `after:10`; en ny type premie trenger kode i `agShowChest()`.
  Legges nye anagrammer til etter en åpnet kiste, fortsetter veien over den.
- Sjekk at bokstavene stemmer før du legger inn et nytt, f.eks. med
  `node -e "const f=s=>[...s.toLowerCase().replace(/[^\\p{L}]/gu,'')].sort().join('');console.log(f('Dagbøkene Røra')===f('Dan Børge Akerø'))"`.

Modusen er ikke med i Dagens kviss: den har ingen svaralternativer, og rekkefølgen er fast.

## Kryssord

Heter «Dritvanskelig kryssord» (nynorsk «Dritvanskeleg kryssord») på forsideknappen og i overskriften;
modusen, filene og nøkkelen heter fortsatt `kryssord`. Kryssord med blandede spørsmål fra alle modusene (hovedsteder, elver, MGP, Hotel Cæsar,
bydelene …), ikke ett tema per kryssord, laget med et skript (se under). Modusen har to sider, som Anagram: en liste med én flis per
kryssord (`#krListView`), med et lite bilde av rutenettet som fylles etter hvert, og status («Ikke
begynt», «17 av 54 bokstaver», «Løst», «Løst med hjelp»; løste i `--accent`, påbegynte i
`--accent2`), og selve kryssordet på en egen side (`#krPlayView`) med egen historikkoppføring, så
tilbakegesten og «← Alle kryssordene» går tilbake til lista. Kryssordene kan løses i hvilken
rekkefølge man vil. Modusen er ikke med i Dagens kviss.

- **Skrivingen:** man trykker på en rute for å skrive i den, og trykker igjen for å bytte retning.
  Bokstavene går inn i ett usynlig tekstfelt som ligger over ruta (`.krinput`, med
  `pointer-events:none`, så trykket går til ruta), så telefonens eget tastatur kommer opp. Feltet
  holder alltid et null-bredde-mellomrom, så en sletting synes som at det forsvinner, også på
  Android-tastaturer som ikke sender `Backspace`. Når et ord er fullt, går det videre til neste ord
  med tomme ruter. På PC: piltastene (første trykk på tvers bytter retning), Tab/Enter til neste ord
  (Shift for forrige), Delete. Over hintlistene står hintet man er på, med ‹ › for forrige og neste,
  og et trykk på et hint i lista går dit. Hint der alle rutene er fylt, strekes over.
- **Hjelpen:** «Vis feil» markerer bokstavene som er feil (rødt, til man skriver over dem), «Vis
  bokstav» og «Vis ord» fyller inn ruta eller ordet man står på. Viste ruter får en liten trekant i
  hjørnet og kan ikke skrives over. Har man brukt noen av dem, står kryssordet som «Løst med hjelp».
- **Løst:** når alle bokstavene stemmer, blir rutenettet fylt i `--accent`, og det står «Riktig!»
  — som i Anagram ingen poeng. Er alle rutene fylt men noe er feil, står det at «Vis feil» viser hva.
  Under: «Neste kryssord» (det neste som ikke er løst) og «Alle kryssordene».

Fremgangen lagres i `localStorage` under `kryssord`, per id: `{f, s, h, d}` — bokstavene (én per
rute i rutenettet, `.` for ingen), rutene som er vist, `h:1` om hjelpen er brukt og `d:1` når det
er løst.

`krBoard(root, k, opts)` tegner ett kryssord med hintstripa, hjelpen og hintlistene inn i et element,
og lagrer i den samme nøkkelen, så det samme kryssordet kan vises et annet sted (tanken er
Kvissposten) og være i takt med modusen. `krInfo(k)` regner ut nummereringen (rad for rad, som i
en avis), løsningen per rute og ordene per rute.

- `KRYSSORD` (`data/kryssord.js`) — ett kryssord per rad, i rekkefølgen alle får dem: `id` (lagres
  med fremgangen, så den må aldri endres; nye legges til nederst), `w` og `h` (rutenettets bredde og
  høyde), og `words`, der hvert ord har `x` og `y` (første rute, fra øverst til venstre, fra 0), `d`
  (`'a'` vannrett, `'d'` loddrett), `a` svaret med store bokstaver og `c` hintet (`L()` der bokmål
  og nynorsk er ulike). Svaret er det samme på begge språk, så egennavn er best. Nummereringen
  skrives ikke inn; den regnes ut.
- **Sjekk et kryssord** med `node tools/check-kryssord.mjs`: at ordene er innenfor rutenettet,
  at bokstavene stemmer der ordene krysser, at alle bokstaver som står inntil hverandre er ord i
  lista, at ordene henger sammen, at ingen rad eller kolonne er tom, og at alle hintene finnes på
  begge språk. Det skriver også antallet kryss.

### Slik lager du nye kryssord

Kryssordene lages med et skript, ikke for hånd, fra reporoten:

```bash
node tools/make-kryssord.mjs --count 3 --words 16 --size 10 --seconds 25 --append
```

Ordene og hintene hentes fra dataene i de andre modusene, så det er det samme som sida lærer bort:
hovedstedene og landene i `FLAGG` («Hovedstaden i Mali», «Landet med hovedstaden Praha»), elvene i
`ELVER` (med en kjent by bare den elva renner gjennom), artistene med ettordsnavn i `MGP`,
rollenes fornavn og skuespillernes etternavn i `CAESAR` (`top:1`), statsrådenes etternavn i
`STATSRAD`, bydelene og T-banestasjonene (med stasjonene på hver side). I tillegg kommer ordene i
`tools/kryssord-ord.txt` (`SVAR|kategori|bokmål|nynorsk`), som går foran. Ord som allerede står i
`data/kryssord.js`, brukes ikke igjen. Ingen gruppe tar mer enn en firedel av et kryssord
(hovedstedene og landene er én gruppe), så hintene blir blandet.

Søket er et strålesøk (beam search): det holder de beste halvferdige kryssordene (`--beam`, 30),
legger til hvert ord som kan krysse dem, og rangerer etter kryss, bokstaver og hvor stort rutenettet
er; så begynner det på nytt til tiden (`--seconds`) er ute, og beholder det beste. `--size` er det
største antallet ruter bortover og nedover (10 passer på telefon), `--words` antallet ord. `--seed`
gir en annen start, men siden tiden avgjør hvor mange forsøk som rekker å kjøre, blir ikke to kjøringer
helt like. Med 16 ord på 10×10 blir det rundt 20–23 kryss og 60–65 % fylte ruter. Uten `--append`
skriver det bare ut kryssordene.

Les gjennom hintene etterpå: skriptet vet ikke hva som er kjent nok, og et ord kan ha fått et rart
hint (rett ting i hintet som blir galt, rett det i skriptet, ikke i `data/kryssord.js`, så det ikke
kommer igjen). Kjør `check-kryssord.mjs`, og se dem i nettleseren. Er ett kryssord publisert, rør det
ikke: legg nye til nederst.

## Nedtellingen

Øverst på forsida (`#countdown`) står en nedtelling til neste kviss, onsdag kl. 19. Den vises
bare der (og på kistesida i Anagram, som låner den; `goMode()` flytter den tilbake til forsida).
Til 1. november 2026 sto den også øverst i Ukas prepp; det ble tatt bort. Mens kvissen
pågår, onsdag 19–22, står det i stedet at man ikke har lov til å være her, og at juks er strengt
forbudt. Fra kl. 22 teller den ned til neste onsdag. Den går etter serverens klokke, i norsk tid
(se «Tid»). Dag og klokkeslett står i `QUIZ_DAY`, `QUIZ_START` og `QUIZ_END` i `core.js`;
`renderCountdown()` kjøres hvert sekund.

Enheter som er null foran, vises ikke («5 timer 0 minutter 30 sekunder», ikke «0 dager …»);
nuller i midten blir stående. Den siste timen vises også millisekunder, og da tegnes nedtellingen
hver frame (`requestAnimationFrame`) — men bare mens nedtellingen vises; ellers er det ett sekund
igjen. Markupen bygges bare på nytt når oppsettet endres; ellers skrives bare tallene
(`cdShow()`), så det koster nesten ingenting.

**Sesongpause.** Etter sesongens siste kviss (`SEASON_OFF` i `core.js`, nå onsdag 25. november 2026
kl. 22) er nedtellingen ødelagt (`cdBroken()` i `countdown.js`, `.broken` i `countdown.css`): den
står på skrå med en sprekk tvers gjennom (fylt med bakgrunnsfargen, så det ser ut som man ser gjennom) og en jevn strøm av røyk som stiger opp fra den. Et par sekunder etter at sida åpnes, og så hvert tiende sekund, spruter det gnister ut av sprekken som faller ned over sida og ut av skjermen (`cdSparks()`, i et fast lag over hele sida, `#cdSparkLayer`; ikke med `prefers-reduced-motion`), og har hengt seg på «999 dager 99 timer 99
minutter 99 sekunder» og «Onsdag ??. ??? kl. ??». Med risting på hakker den til nå og da; reklamen går
som vanlig. I pausen pågår ingen kviss (`quizLive()` er usann, så Dagens kviss er åpen onsdag
kveld), og preppen sier «Ny prepp kommer når neste sesong begynner». **Når neste kvissdato er
kjent**, sett `SEASON_ON` til datoen (`'ÅÅÅÅ-MM-DD'`, kl. 19): da teller nedtellingen ned til den,
og fra da går alt som før (nå onsdag 6. januar 2027). Ved neste sesongslutt: ny `SEASON_OFF` og `SEASON_ON` tilbake til `null`.
`seasonState()` gir `'on'`, `'broken'` eller `'waiting'`. **Testbryter:** `?pause` viser pausen nå, med
den ødelagte nedtellingen, og `?pause=ÅÅÅÅ-MM-DD` som om `SEASON_ON` var satt til den datoen.

**Reparasjonen.** Første gang nedtellingen vises på forsida etter at `SEASON_ON` er satt, blir den
reparert (`cdRepair()` i `countdown.js`, bolken nederst i `countdown.css`): røyken dør ut, en lysbue
går nedover sprekken med gnister som spruter, sprekken lukkes bak den og grenene forsvinner når den
passerer, og bak den ligger en sveisesøm som gløder og kjøles. Så svinger boksen rett, lander, og
tallene blinker over til den ekte tida. Etterpå (ikke over animasjonen) kommer en driftsmelding nederst
på skjermen, `#seasonSheet` (`.svcnote`, ikke modal): «Driftsmelding · Løst — Nedtellingen er
reparert», om en «teknisk svikt på nedtellingen» fra `SEASON_OFF` og en «profesjonell
nedtellingsreparatør», i stiv bedriftsprosa, «Hilsen Quiztrainer GmbH». Den lukkes med «Greit» eller
når man går til en annen side. Det spilles én gang per dato: `seasonFixed` i `localStorage` får verdien
av `SEASON_ON`, så neste pause spiller den igjen. Er man ikke på forsida, står nedtellingen ødelagt til
man kommer dit. Sveisesømmen står i nedtellingen (bak tallene, klassen `seamed`) til sesongen begynner.
Reparasjonen spilles også med `prefers-reduced-motion`, bevisst: den er selve hendelsen. **Testbryter:** `?repair`
spiller reparasjonen hver gang sida lastes, og lagrer ingenting; `?repair=ÅÅÅÅ-MM-DD` teller ned til den
datoen, uten dato til en onsdag om seks uker.

I ristetida (se «Reklame») dirrer boksen kort (0,3 s, klassen `tick`) hver gang sekundet teller
ned; den siste timen før kvissen rister den kraftigere hele tiden (klassen `rumble`). Begge slås av med
`prefers-reduced-motion`. Ristingen kan skrus av — se «Reklame».
Derfor skriver `cdShow()` i `#cdBody`, mens klassene står på `#countdown` rundt den: knappen
«Skru av risting» ligger i `#countdown`, utenfor det som bygges på nytt, og rister med boksen.

Boksen er en flate i `--accent` med to sirkler i `--accent2` øverst til høyre. Tallene skalerer med
boksens bredde (`container-type` og `cqi` i `countdown.css`), så alle fire enhetene får plass også på
den smaleste telefonen. Hver enhet har samme minstebredde, med tallet og ordet midtstilt, så tallene
står med jevn avstand uansett hvor lange ordene under er. Knappen for risting står nederst til høyre, på linje med dagen og klokkeslettet, når boksen er
bred nok (`@container` i `ads.css`), og ellers under dem. Under kvissen er boksen rød (`--bad`).

## Reklame

Det er ristetid hele uka, bortsett fra mens kvissen pågår (onsdag 19–22, etter serverens klokke).
Under kvissen er det ingen knapp, ingen risting og ingen reklame. I ristetida kan man skru av
ristingen i nedtellingen, og velge om man vil ha falsk reklame på sida. Den som har slått på
`prefers-reduced-motion`, får ingenting av det.

Ristetida, reklamen og nynorsken kom samtidig, onsdag 14. oktober 2026 kl. 10. Før det var de
skjult bak en lanseringssjekk (`launched()`) og testbryteren `?ristetid`; begge er fjernet.

Først var reklamen prisen for å slippe ristingen (én innstilling). Etter lanseringsuka ble de
skilt, så begge kan skrus av hver for seg. Står bare `shakeOff` lagret, uten `ads`, valgte man
reklame den gang, og får den fortsatt (`adsWanted` i `ads.js`); `setShakeOff()` lagrer derfor
alltid `ads` samtidig.

- Valgene lagres for godt i `localStorage` under `shakeOff` og `ads`, men brukes bare i ristetida. De kan
  også endres i innstillingene (se «Innstillinger»).
- `shakeState()` avgjør både om det rister og om det vises reklame (klassen `ads` på `<body>`).
  `renderCountdown()` kaller den hvert sekund, så reklamen kommer og går av seg selv.
- **Knappen** «Skru av risting» (`#shakeBtn`) åpner arket `#shakeSheet`: «Vis meg reklame i stedet»
  (`#shakeAds`, øverst), «Skru av ristingen» (`#shakeStop`, uten reklame) og «Nei, jeg vil riste».
- **Angre:** ▷-merket på hver annonse åpner «Hvorfor ser jeg denne annonsen?» (`#adWhySheet`), med
  «Skru av reklamen» (`#adWhyOff`) og, når ristingen er av, «Gi meg ristingen tilbake».
- **Nyheten om skillet:** den som har reklamen på (fra før skillet), får én gang arket «Nå kan du skru av
  både ristingen og reklamen» (`#adsNewsSheet`) i ristetida, med «Skru av begge» (`#adsNewsOff`) og
  «Behold reklamen». Når det er vist, lagres `adsNewsSeen` (`'1'`), og det vises aldri igjen. Slår man
  på reklamen selv etterpå, lagres flagget med en gang, så nye får det aldri.

### Annonsene

Annonsene ligger i `ADS` (`data/ads.js`), som `MGP` og `CAESAR`: en ny annonse er en ny rad.
Feltene står beskrevet over lista. `type` (`pharma`, `clickbait`, `paywall`, `product`,
`restaurant`, `dating`) velger malen i `AD_TYPES` (`js/ads.js`); formatet på plassen (`data-fmt`: `side`, `banner`, `card`, `box`, `tile`) avgjør i CSS
hvordan den legges ut. En ny type trenger en mal i `AD_TYPES` og eventuelt CSS (`.ad-<type>`).

- **Bilder:** `svg:'…'` (tegnet) og/eller `img:'ads/…'` (et foto i `ads/`). Ni av annonsene har
  foto (KvissMax, Kvissblyanten, Navnedaxin, «Leger hater ham», «kokkekult», Neiu, AutoKlapp, Nofagem
  og «Hvem i regjeringen er du?»), resten er tegnet. Med begge ligger tegningen som et merke oppå
  fotoet (kalenderen på Navnedaxin, våpenet på «Leger hater ham», prislappen på AutoKlapp). Et foto fyller plassen og beskjæres; med `fit:'contain'` vises hele
  fotoet, med `bg` rundt (Nofagem). Hold fotoene under rundt 100 kB. Får et foto ikke lastet, fjernes det.
- **Logoer:** `logo:'<navn>'` gir annonsørens navn en liten logo i stedet for grå tekst, med stil og
  ikon i `.logo-<navn>` i `ads.css` (Kvissgiganten, Sengetøysentralen, Hukommelsesguiden, Helsenytt i dag,
  KvissKontakt og legemiddelfirmaet Kvisscomed).
- **Utseende:** de skal se ut som ekte reklame, med egne skrifter og liten grå «Annonse»-merking
  (eller «Sponset»), og står bevisst som skarpe hvite bokser også i mørk modus — de bruker ikke
  temafargene.
- **Utvalg:** `fillAds()` trekker på nytt hver gang man bytter side (fra `goMode()`), og samme annonse
  vises aldri to ganger samtidig. Er det flere plasser enn annonser, skjules resten (`.none`).
- **All tekst vises alltid:** hver linje i en annonse (overskrift, undertekst, liten skrift, knapp,
  avsender) vises i alle formatene og i fullskjerm — ingenting kuttes eller skjules, fordi poenget
  ofte ligger i undertekst eller liten skrift (Nicolas-bordet). Plassene har en minstehøyde og vokser
  med annonsen. Sjekk nye annonser i alle formatene, også i den smaleste sidekolonnen (160 px).
- **Innlasting:** annonsen legges inn skjult med en gang den er trukket, så plassen får riktig
  størrelse og sida ikke hopper; en grå boks med «Annonse» vises til annonsen kommer, etter 50–500 ms,
  så de dukker opp hver for seg.
- **Fullskjerm:** trykk på en annonse åpner `#adFull`, en falsk landingsside med større bilde,
  alt annonsen selv sier, ekstra tekst fra `more` og en overdreven knapp (`big`), som bare bytter
  tekst til `after`. Den lukkes med ✕, Esc og tilbakegesten (den har sin egen historikkoppføring).
- **Offentlig side:** pass på at alle som er med på bilder og internvitser, er med på det.

Annonsene som ligger inne, er godkjent. Gulleråsen-annonsen er kommentert ut i `ADS` — den var
litt for vag, men kan tas inn igjen senere. **Nye annonser legges bare inn etter klarsignal fra
eieren** — kom gjerne med forslag, men ikke implementer dem før de er godkjent. Lagnavnet vårt er
«Dan Børge Bukkakerø» (på t-skjorta); Nord-Trøndelag Samtykkelag er et tidligere rivallag og greit
å bruke.

### Plassene

| Plass | Hvor | Skjerm |
|---|---|---|
| Sidekolonner (`side`) | Én høy annonse fast på hver side av innholdet, på alle sidene | Fra 1100 px |
| Toppbanner (`#adTop`, `banner`) | Rett under nedtellingen på forsida (og på kistesida i Anagram) | Under 1100 px |
| «Sponset» i lista (`card`) | På forsida, over hele bredden: under Ukas prepp, Dagens kviss og stripene (Anagram og Bommedatabasen), og under raden med Bydelene og T-banen (foran Regjeringen) | Alle |
| I preppen (`box`) | Mellom hver `##`-del, lagt inn av `renderPrep()`, og nederst på baksida i avisa | Alle |
| «Anbefalt for deg» (`tile`) | Fire småsaker nederst i preppen | Alle |

Kvissmodusene får ikke reklame inne i innholdet, bare sidekolonnene på desktop. Plassene som bare
vises på mobil, har klassen `ad-in`, de som vises på alle skjermer `ad-all`, og sidekolonnene
`ad-side`. Sidekolonnene er så brede det er plass til (160–300 px), regnet ut fra `--wrapw` (i `base.css`),
som er bredere når preppen eller forsida vises.

## Debug-sida

En skjult side (`#debugApp`, `js/debug.js`, bolken «Debug» i `modes.css`) med alle testbryterne i
adressen (nå `?pause` og `?repair`) og lenker til dem (hva de gjør, ligger bak en pil), lenker til alle
modusene, klokkene (serverens og enhetens), om kvissen pågår, og alt som er
lagret i `localStorage`, med en knapp for å slette hver nøkkel eller alt.

Den finnes bare med en hemmelig query-parameter som eieren kjenner. Navnet står ikke i koden, bare
hashen av det (`DB_KEY`, regnet med `seedOf()` i `core.js`); skriv det aldri inn i repoet, heller
ikke i regresjonstesten. Med parameteren registreres `addMode('debug', …)`, og uten hash åpner sida
på `#debug`. Uten den er `#debug` en ukjent hash og gir forsida. Ingen knapp på forsida.

**Ny testbryter:** legg den inn i `DB_FLAGS` øverst i `debug.js` (og fjern den når den fjernes fra
koden).

## Hjemskjermen

På mobil (berøringsskjerm) viser forsida knappen «Legg til på hjemskjermen» øverst til høyre
(`#installBtn`). Knappen skjules når sida allerede kjører som app fra hjemskjermen, og når
brukeren har trykket «Ikke vis knappen igjen» (`localStorage`-nøkkelen `installHidden`; kan slås
på igjen i innstillingene).
I Chrome på Android åpner knappen nettleserens egen installeringsdialog (`beforeinstallprompt`);
ellers, blant annet på iPhone, der det ikke finnes noen slik dialog, åpner den et ark
(`#installSheet`) med stegene for iOS eller for andre nettlesere. Chrome kan også vise sitt eget
installeringsbanner uoppfordret; det lar vi være, med mindre brukeren har skjult knappen —
da undertrykkes banneret også (`preventDefault()` på `beforeinstallprompt`).

Sida har bevisst ingen service worker og ingen offline-modus: bildene (våpen, Ruters kart)
skal alltid hentes rett fra kilden, uten mellomlagring som kan komme i veien.

Dette trenger to ting utenfor `index.html`, siden nettleserne henter dem som egne filer:
`manifest.webmanifest` (navn, farger, `display: standalone`) og ikonene i `icons/`.
`icons/icon.svg` er kilden og brukes også som favicon; PNG-ene (180, 192 og 512 piksler) er
rendret fra den. Endrer du ikonet, rendre PNG-ene på nytt, f.eks. med Playwright/Chromium.

## Testing

Etter en endring, fra reporoten:

```bash
for f in js/*.js js/modes/*.js data/*.js tools/*.mjs tools/regression/*.mjs; do node --check "$f" || echo "FEIL i $f"; done
```

Det fanger syntaksfeil. Kjør også regresjonstesten under, og se selv i nettleseren: forsida, alle tjue modusene, innstillingene (og gjerne debug-sida), både
bokmål og nynorsk, både lys og mørk modus (følger `prefers-color-scheme`, eller valget i innstillingene), og gjerne et par fargetemaer. Knappen for hjemskjermen vises bare
med mobilemulering (berøring) i utviklerverktøyene. Reklamen og knappen for risting testes både
smalt (under 1100 px) og bredt (utenom onsdag 19–22).

### Regresjonstest

`tools/regression/` er et Playwright-oppsett som kjører gjennom hele sida bare via grensesnittet
(ingen interne funksjonsnavn), og lagrer et øyeblikksbilde etter hvert steg: markup, synlig tekst,
fokus, adresse og `localStorage`, pluss skjermbilder. Det spiller alle modusene med alle
spørsmålstypene, alle anagrammene på kartet (med feil svar og tilbakegesten), Kryssord (skriving, tastene, hjelpen og et helt kryssord), Flagg (begge retninger, flere verdensdeler og tilbakegesten), Hovedsteder, Elver (alle delene av verden), USAs delstater (ekte trykk på kartet, med forstørringen), Sedlene (begge sidene), de fire andre mini-kvissene (Romertall med alle utvalgene), «Pugg»-fanene og tastaturet, avisa og avishylla (med og uten avis), 78 runder av Dagens kviss på ulike datoer, skjermer
og karttyper (samme dato skal alltid gi samme spørsmål), fortsettelse etter oppdatering, rekke, innstillingene (også fargetemaet og en runde uten automatisk videre),
stengt onsdag kveld, uten nett og som lokal fil, reklamen, hele sida på nynorsk (valgt i innstillingene),
«Auto» i kvissene, Bommedatabasen, reparasjonen av nedtellingen etter sesongpausen, og at nedtellingen og preppen følger
serverens klokke når enheten tar feil. `Math.random`, klokka, serverdatoen og alle eksterne bilder
og fonter er låst, så to kjøringer av samme kode gir identisk resultat. Trenger Playwright (Chromium), og
Python med Pillow for å sammenligne skjermbilder.

Kjør det på koden før en endring (f.eks. en `git worktree` på forrige commit) og etter, og
sammenlign. Ved en ren refaktorering skal alt være likt; ved en endring skal bare det man ventet,
være annerledes:

```bash
node tools/regression/run.mjs <gammel-kopi> /tmp/reg-for
node tools/regression/run.mjs . /tmp/reg-etter
node tools/regression/compare.mjs /tmp/reg-for /tmp/reg-etter          # alt må være likt
node tools/regression/compare.mjs /tmp/reg-for /tmp/reg-etter --text   # bare synlig tekst o.l.
```

Testene kjøres side om side, like mange som maskinen har kjerner (høyst åtte); `-j1` kjører dem én
og én, `-j4` fire om gangen. Resultatet skal være det samme uansett (sammenlign gjerne en `-j1`-kjøring
med en vanlig). Derfor må hver test klare seg selv: egne sider og egen `Rec`, ingen delt tilstand.
Lange tester deles i biter med `split()`, som setter radene sammen igjen i riktig rekkefølge (Dagens
kviss og reklamen), og de tregeste startes først (`SLOW`). Et øyeblikksbilde venter til annonsene
har kommet inn, og et element som har fokus men er skjult, regnes som uten fokus, så resultatet ikke
avhenger av hvor fort maskinen er.

Versjonen låses til `0.0.0` i testen (serveren skriver om linja i `core.js`), så den ikke gir
forskjeller mellom to commits.

Skjermbilder som bare skiller seg med kantutjevning (maks 8 i fargeforskjell), regnes som like.
`compare.mjs` viser de første forskjellene per test med litt tekst rundt; `--max N` viser flere.
Testen klikker seg fram med vanlige klasser (`.options`, `.card.done`, `.qnext`, `[role=tab]`,
`.setswitch` …) og leser `MGP`, `CAESAR`, `ANAGRAMS`, `KRYSSORD` og `STATER` for å finne riktige svar. Endres de, må
`tools/regression/run.mjs` følge med. Legg til nye tester der når en ny modus eller funksjon
kommer.

## Verktøy

Alle kjøres fra reporoten med `node`. Ingen av dem trengs for at sida skal virke.

| Skript | Gjør | Se |
|---|---|---|
| `tools/set-prep.mjs` | Legger ukas prepp inn i `index.html` (eller tømmer den), og skriver `data/prep-archive.js` | «Ukas prepp» |
| `tools/update-tbane.mjs` | Henter linjene fra Entur og skriver `data/tbane.js` | «T-banen» |
| `tools/update-ruter-map.mjs` | Finner navnene på Ruters linjekart og skriver `data/ruter-map.js` | «T-banen» |
| `tools/update-caesar-images.mjs` | Henter bilder fra Hotel Cæsar-wikien og skriver `data/caesar-img.js` | «Hotel Cæsar» |
| `tools/update-stater.mjs` | Henter kartet over USAs delstater (us-atlas) og skriver `data/stater-map.js` | «USAs delstater» |
| `tools/make-kryssord.mjs` | Lager tette kryssord fra dataene og legger dem til i `data/kryssord.js` | «Kryssord» |
| `tools/check-kryssord.mjs` | Sjekker kryssordene i `data/kryssord.js` | «Kryssord» |
| `tools/make-paper-logo.py` | Tegner avishodet «Kvisspoſten» og skriver `data/paper-logo.js` (Python, med fonttools og uharfbuzz) | «Avisvisningen» |
| `tools/regression/` | Regresjonstesten (Playwright) | «Testing» |

De fire `update-`skriptene og `make-paper-logo.py` skriver datafila si helt på nytt; ikke rediger de filene for hånd.

## Konvensjoner

- **Alt brukeren ser skal være på norsk**, både bokmål og nynorsk (se «Språk»): knappetekster, overskrifter, tilbakemeldinger,
  feilmeldinger, `<title>`, `aria-label` og annen skjermlesertekst. Ingen engelske ord i
  grensesnittet — heller ikke i midlertidig tekst eller placeholdere.
  Det heter «prepp» (og «preppen») i teksten brukeren ser; i koden og filnavnene er det `prep`.
  Ny tekst skrives på begge språk med en gang: `L('bokmål','nynorsk')` i koden, `data-nn` i markupen.
- **Koden er på engelsk**: variabel- og funksjonsnavn, id-er, CSS-klasser og kommentarer.
  Unntaket er egennavn og faguttrykk som ikke har noen naturlig engelsk form — `FYLKER`,
  `KOMMUNER`, `bydel`, `vapen` — de blir stående som de er.
- **Commit-meldinger skrives alltid på engelsk**, selv om sida og denne fila er på norsk. De skal ikke
  ha `Claude-Session:`-linja (lenken til Claude-økta): commit-meldingen blir notatet i releasen, som er
  offentlig. `Co-Authored-By:` kan stå.
- **Før push til main:** øk `VERSION` i `core.js` hvis endringen når sida (PATCH, med mindre eieren
  har sagt ja til MINOR — se «Versjon»), squash alle commits i branchen til én, rebase den på nyeste
  `origin/main`, og fast-forward main til den (`git push origin HEAD:main`, aldri force-push
  til main). Kjør syntakssjekken under «Testing» på nytt etter rebasen.
- Denne fila (CLAUDE.md) er på norsk, som dokumentasjon for deg.
