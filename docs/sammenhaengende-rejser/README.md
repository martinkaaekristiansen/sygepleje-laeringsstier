# Blodcellens rejse og Fordøjelsens vilde rejse

Billederne er optaget i Chromium med WebGL og softwaregrafik. Førbillederne er fra `65e316b`. Efterbillederne viser en lokal gennemgang under implementeringen. Placeringstekst og lys er siden justeret. I blodspillet viser efterbillederne bevægelsen umiddelbart efter svaret, hvor knapperne er væk. Hjertefasen kan derfor variere. I fordøjelsesspillet er billederne fra samme relative afstand i hvert afsnit med betjeningen skjult.

| Område | Før | Efter |
| --- | --- | --- |
| Trikuspidalklappen mellem højre forkammer og hjertekammer | ![Gammel klap](trikuspidal-foer.jpg) | ![Passage ind gennem klappen](trikuspidal-efter.jpg) |
| Gasudveksling i musklen | ![Før ved musklen](muskel-foer.jpg) | ![Muskelfibre uden om karret](muskel-efter.jpg) |
| Lungekapillær | ![Før i lungen](lunge-foer.jpg) | ![Alveoler og kar omkring blodcellen](lunge-efter.jpg) |
| Mundhulen | ![Mundhulen før](mund-foer.jpg) | ![Tandrækker, gane og drøbel](mund-efter.jpg) |
| Duodenum til jejunum | ![Krydset væg ved første bøjning](duodenum-foer.jpg) | ![Åben første bøjning](duodenum-efter.jpg) |
| Jejunum til ileum | ![Krydset væg ved anden bøjning](jejunum-foer.jpg) | ![Åben anden bøjning](jejunum-efter.jpg) |

## Sammenhæng og kontrol

- De tre blodruter bruger samme 17 fysiske afsnit. Valgstederne afhænger af niveauet. Også på let passerer kameraet de fire hjerteklapper, når de er åbne. Ved reduceret bevægelse vises næste station direkte.
- Modellen følger én vej gennem højre overarm og højre lunge. Afstande, størrelser, gasmængder og hastigheder er skematiske. Blodets farve går fra mørk til lys rød ved iltoptagelse.
- I tyndtarmen sammenlignes væggenes kanter nu med den rotation, der følger hele kurven. Den mindste målte afstand fra en vægvertex til centerlinjen steg fra cirka 0,22 til 1,92 og fra 0,25 til 2,09 i modellens enheder. Det er en geometrisk kontrol, ikke fysiske mål på tarmen.
- Kør `node --test test/blood-circuit.test.js test/digestion-tract.test.js` for at kontrollere rundtur, klaptidspunkter, karkanter, tarmens 13 samlinger og åbningen i bøjningerne. Browserprøverne i `tests-browser/journey-anatomy.cjs` og `tests-browser/digestion-oral-mobile.cjs` supplerer med mobilvisning og interaktion.
