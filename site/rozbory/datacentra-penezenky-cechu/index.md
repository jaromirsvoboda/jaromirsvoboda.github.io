---
{
 "title": "Rozbor článku „Výstavba datacenter je útokem na peněženky Čechů“",
 "pagetitle": "Rozbor: datacentra a ceny elektřiny",
 "author": "Jaromír Svoboda (napsáno s Claude)",
 "date": "2026-11-27",
 "summary": "Tvrzení po tvrzení ověřený komentář Ondřeje Altmana (Deník Referendum, 27. 11. 2026) o dopadu datových center na ceny elektřiny v Česku: co sedí, co ne, co je názor a co článek vynechává z pohledu obou stran.",
 "license": "Text: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Citace zůstávají majetkem svých autorů.",
 "lang": "cs",
 "show-toc": true,
 "crumbs": {
  "href": "../../index.html",
  "label": "Domů"
 }
}
---

<style>
/* Verdict colours: mark = dot (validated categorical set), bg = badge tint, ink = badge text (WCAG AAA on its tint) */
:root {
  --v-pravda: #006317;    --v-pravda-bg: #e2f7e2;    --v-pravda-ink: #215124;
  --v-prevazne: #00a2a9;  --v-prevazne-bg: #d6f8f9;  --v-prevazne-ink: #005258;
  --v-zavadejici: #bf8908; --v-zavadejici-bg: #fdeed6; --v-zavadejici-ink: #5e3e00;
  --v-nepravda: #c25c61;  --v-nepravda-bg: #ffe7e7;  --v-nepravda-ink: #6d2e31;
  --v-nelze: #6b7177;     --v-nelze-bg: #edf0f4;     --v-nelze-ink: #41464a;
  --v-nazor: #67338f;     --v-nazor-bg: #f6eaff;     --v-nazor-ink: #52366a;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --v-pravda: #1a7812;    --v-pravda-bg: #20341e;    --v-pravda-ink: #c5e5c1;
    --v-prevazne: #39af94;  --v-prevazne-bg: #11352c;  --v-prevazne-ink: #b2e8d8;
    --v-zavadejici: #c7873c; --v-zavadejici-bg: #3d2914; --v-zavadejici-ink: #f6d4b1;
    --v-nepravda: #d7324c;  --v-nepravda-bg: #422425;  --v-nepravda-ink: #ffcccc;
    --v-nelze: #8d9399;     --v-nelze-bg: #2c2e31;     --v-nelze-ink: #d6dbe1;
    --v-nazor: #8669e9;     --v-nazor-bg: #2d2a43;     --v-nazor-ink: #d9d5ff;
  }
}
:root[data-theme="dark"] {
  --v-pravda: #1a7812;    --v-pravda-bg: #20341e;    --v-pravda-ink: #c5e5c1;
  --v-prevazne: #39af94;  --v-prevazne-bg: #11352c;  --v-prevazne-ink: #b2e8d8;
  --v-zavadejici: #c7873c; --v-zavadejici-bg: #3d2914; --v-zavadejici-ink: #f6d4b1;
  --v-nepravda: #d7324c;  --v-nepravda-bg: #422425;  --v-nepravda-ink: #ffcccc;
  --v-nelze: #8d9399;     --v-nelze-bg: #2c2e31;     --v-nelze-ink: #d6dbe1;
  --v-nazor: #8669e9;     --v-nazor-bg: #2d2a43;     --v-nazor-ink: #d9d5ff;
}

/* Verdict badge: label text always present; colour is a second cue */
.v { font: 600 .8em/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: .01em;
     padding: .12em .5em .14em; border-radius: .35em; background: var(--vb); color: var(--vi);
     -webkit-box-decoration-break: clone; box-decoration-break: clone; white-space: nowrap; }
.v-smiseny, .verdikty .v { white-space: normal; }
/* dot: always at the start of a line or kept with its label by nowrap */
.v::before { content: ""; display: inline-block; width: .6em; height: .6em; border-radius: 50%;
             background: var(--vm); margin-right: .42em; vertical-align: .02em; }
.v strong, .v em { font-weight: inherit; font-style: normal; }
.v-pravda     { --vm: var(--v-pravda);     --vb: var(--v-pravda-bg);     --vi: var(--v-pravda-ink); }
.v-prevazne   { --vm: var(--v-prevazne);   --vb: var(--v-prevazne-bg);   --vi: var(--v-prevazne-ink); }
.v-zavadejici { --vm: var(--v-zavadejici); --vb: var(--v-zavadejici-bg); --vi: var(--v-zavadejici-ink); }
.v-nepravda   { --vm: var(--v-nepravda);   --vb: var(--v-nepravda-bg);   --vi: var(--v-nepravda-ink); }
.v-nelze      { --vm: var(--v-nelze);      --vb: var(--v-nelze-bg);      --vi: var(--v-nelze-ink); }
.v-nazor      { --vm: var(--v-nazor);      --vb: var(--v-nazor-bg);      --vi: var(--v-nazor-ink); }
/* Cannot verify: hollow dot (no rating reached), so it differs from the filled dots by shape too */
.v-nelze::before { background: transparent; box-shadow: inset 0 0 0 1.5px var(--vm); }
/* Compound verdict (several parts with different ratings): no hue, outlined, half-filled dot */
.v-smiseny { background: transparent; color: var(--fg); box-shadow: inset 0 0 0 1px var(--muted); }
.v-smiseny::before { background: linear-gradient(90deg, var(--muted) 50%, transparent 50%);
                     box-shadow: inset 0 0 0 1.5px var(--muted); }

/* Lead-in labels ("V kostce.", "Jak text vznikl." …) as small eyebrows */
.kostka > p:first-child > strong:first-child,
.shrnuti > p:first-child > strong:first-child,
.metoda > p:first-child > strong:first-child,
.legenda > p:first-child > strong:first-child,
.strana > p:first-child > strong:first-child {
  display: block; font: 700 .78rem/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
  text-transform: uppercase; letter-spacing: .08em; margin-bottom: .35rem; color: var(--muted); }

/* V kostce: the one highlighted block on the page */
.kostka { background: var(--explain-bg); border: 1px solid var(--explain-line); border-radius: 10px;
          padding: 1.1rem 1.35rem .25rem; margin: 0 0 2.4rem; }
.kostka > p:first-child > strong:first-child { color: var(--explain-title); font-size: .85rem; }
.kostka > p:first-child, .shrnuti > p:first-child, .metoda > p:first-child { margin-top: 0; }
.kostka ul { padding-left: 1.2rem; }
.kostka li { margin-bottom: .3rem; }

.shrnuti { margin-bottom: 2rem; }
.shrnuti ol { padding-left: 1.5rem; }
.shrnuti li { margin-bottom: .45rem; }

.metoda { font-size: .93em; color: var(--muted); border-top: 1px solid var(--line); padding-top: 1rem; }
.legenda { background: var(--box); border-radius: 8px; padding: .8rem 1.1rem .1rem; margin: 1.2rem 0 1rem; line-height: 2; }
.legenda p { margin-top: 0; }

/* Section and claim structure */
article h2 { margin-top: 3.4rem; padding-bottom: .35rem; border-bottom: 2px solid var(--fg); scroll-margin-top: 3.5rem; }
article h3 { margin-top: 2.6rem; padding-top: 1.4rem; border-top: 1px solid var(--line); scroll-margin-top: 3.5rem; }
article h2 + h3 { margin-top: 1.4rem; padding-top: 0; border-top: 0; }
article h3 + p { margin-top: .6rem; }
.sn { color: var(--muted); font-variant-numeric: tabular-nums; margin-right: .1em; }
.cid { display: inline-block; font: 700 .78em/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
       color: var(--fg); background: var(--box); border: 1px solid var(--line); border-radius: 4px;
       padding: .05em .38em; margin-right: .45em; vertical-align: .1em; }

/* Section 8: supporters and critics get identical, neutral boxes */
.strany { display: grid; gap: 1rem; margin: 1rem 0 1.5rem; }
.strana { min-width: 0; background: var(--box); border: 1px solid var(--line); border-radius: 8px; padding: .95rem 1.2rem .1rem; }
.strana > p:first-child { margin: 0; }
.strana > p:first-child > strong:first-child { color: var(--fg); }
.strana ul { padding-left: 1.2rem; margin-top: .2rem; }
.strana li { margin-bottom: .35rem; }

/* Tables */
.verdikty table { font-size: .9em; }
.verdikty td:first-child { font: 700 .85em/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: nowrap; }
.verdikty td:last-child { min-width: 9.5rem; }
.verdikty td { vertical-align: middle; }
.verdikty td:nth-child(2) { min-width: 8rem; }
.verdikty col { width: auto !important; }
.verdikty .v { display: inline-block; max-width: 100%; font-size: .92em; line-height: 1.45; padding: .2em .55em; }
.naklady td, .naklady th { font-variant-numeric: tabular-nums; }
.naklady td:nth-child(1), .naklady td:nth-child(3), .naklady td:nth-child(4) { white-space: nowrap; }

section.footnotes { font-size: .86em; }
section.footnotes li { margin-bottom: .3rem; }
</style>

::: {.kostka}

**V kostce.** Ondřej Altman v Deníku Referendum varuje, že výstavba datacenter zdraží elektřinu běžným lidem. Obava má reálný základ: na americkém trhu PJM zvýšila poptávka datacenter podle nezávislého monitoru trhu náklady na zajištění výkonu za poslední čtyři aukce o 29,4 mld. USD a v Česku si připojení velkých odběrů podle ČEZ Distribuce často žádá posílení sítě. Souhrnná tabulka řadí 18 ze 41 hodnocených bodů mezi pravdivé nebo převážně pravdivé a 5 mezi nepravdivé nebo zavádějící. Dalších 7 má kombinovaný či podmíněný verdikt nebo je nelze ověřit; zbývajících 11 je hodnoceno jako názor nebo prognóza. Chybné jsou ale právě některé údaje, o které článek opírá hlavní závěr:

- Ze dvou projektů, které článek označuje za „největší oznámené“, je jeden pozastavený a druhý má podle vlastníka zajištěno 50 MW a prověřuje rozšíření nad 100 MW; údaj 126 MW firma ani vlastník neuvádějí.
- Čísla, která článek připisuje zprávě ČEPS (72 → 80 TWh do roku 2030 a každý rok „několik desítek hodin“ nedostatku zdrojů), v ní v této podobě nejsou.
- Kapacitní mechanismus Evropská komise neposuzuje, schválila ho už v červenci 2026.

V původní verzi textu, kterou autor po vydání rozboru poskytl, odpovídají rozpětí spotřeby přibližně scénářům ČEPS, nedostatek výkonu je popsán jako riziko a odkaz u kapacitního mechanismu vede ke zprávě o jeho schválení. Údaj 72 → 80 TWh a tvrzení, že Komise mechanismus právě posuzuje, jsou až v publikovaném článku (viz [Původní verze článku](#puvodni-verze)).

Odhad dodatečných nákladů 10–21 mld. Kč za 15 let je řádově správně spočítaný. Stojí ale na nedoloženém předpokladu, že 500 MW datacenter vyvolá 500 MW nových podporovaných zdrojů, které zaplatí běžní spotřebitelé. Že výsledkem „nebude nic jiného než prodražení“, je názor, ne zjištění. Rozbor nehodnotí, zda datacentra stavět, jen zda tvrzení článku odpovídají zdrojům. Zdroje ke každému bodu jsou v oddílech A2, B4, B7, B9, D1, D6, D8 a F1.

:::

::: {.shrnuti}

**Podrobnější shrnutí.** Komentář Ondřeje Altmana na Deníku Referendum (27. 11. 2026)[^dr] tvrdí, že výstavba datových center v Česku zdraží elektřinu běžným spotřebitelům, a to třemi cestami: přes platby za nové plynové zdroje v kapacitním mechanismu, přes posilování sítě a přes vyšší velkoobchodní ceny. Rozbor 40 tvrzení článku a jednoho skrytého předpokladu proti veřejným zdrojům vede k tomuto obrazu:

1. **Fakta o projektech jsou z velké části chybná nebo zastaralá.** Ze dvou projektů, které článek označuje za „největší oznámené“, byl jeden (Ralsko AI Campus, 86 MW) téměř dva měsíce před vydáním článku pozastaven (investor požádal o ukončení zjišťovacího řízení EIA, které krajský úřad 30. 9. 2026 ukončil); druhý (Prague Gateway DC) má podle vlastníka zajištěno 50 MW a CRA prověřují rozšíření nad 100 MW. Údaj 126 MW firma ani vlastník neuvádějí; odpovídá součtu ve zprávě ČTK, která žádost o navýšení popsala jako „dalších“ 100 MW, ačkoli generální ředitel CRA mluvil o navýšení „na sto megawattů“.
2. **Údaje ze zprávy ČEPS jsou citovány nepřesně.** Zpráva očekává v roce 2030 spotřebu kolem 70 TWh (v progresivním scénáři 74 TWh); 80 TWh překračuje až v roce 2035 (progresivní scénář) nebo 2040 (respondentní). Údaj 72 → 80 TWh v tomto znění ve zprávě není, i když po přepočtu na hrubou spotřebu se mu progresivní scénář blíží (B4). Údaj „několik desítek hodin“ nepokryté spotřeby ročně vychází jen v citlivostní analýze na extrémní počasí, ne v základních výsledcích.
3. **Informace o kapacitním mechanismu je zastaralá.** Evropská komise ho schválila 16. 7. 2026; článek píše, že ho „nyní posuzuje“.
4. **Výpočet nákladů aritmeticky sedí s malou odchylkou (9,2–20,2 místo 10–21 mld. Kč) a v řádu věci je obhajitelný**, ale jeho vstupy jsou vybrané nepřesně (belgická cena je nejvyšší přijatá nabídka celé aukce; zda ji dostává právě Flémalle, z veřejných údajů zjistit nelze) a klíčový předpoklad, že 500 MW odběru datacenter znamená 500 MW navíc podporovaného výkonu, jehož náklady ponesou běžní spotřebitelé, článek nedokládá. Skutečný výsledek první německé aukce (3. 11. 2026, průměr 155 296 €/MW/rok) přitom leží *nad* horní hranicí, s níž článek počítá; článek sám upozorňuje, že pokud by se ceny přiblížily německým stropům, byly by náklady „ještě násobně vyšší“.
5. **Mechanismy, které článek popisuje, existují.** Že velká nová poptávka může zvyšovat náklady na zajištění výkonu, dokládá americký trh PJM; že investice do sítí zvyšují regulované ceny, uvádí ERÚ. Kolik z toho by v Česku zaplatily domácnosti a kolik datacentra samotná, ale závisí na pravidlech, která článek nerozebírá.
6. **Silná tvrzení v titulku a perexu („nebude nic jiného než prodražení“) a závěrečná doporučení jsou názor**, ne zjištění.

Podrobné verdikty ke všem tvrzením jsou v [souhrnné tabulce](#souhrnná-tabulka-verdiktů) na konci.

:::

::: {.metoda}

**Jak text vznikl.** Rozbor připravil jazykový model Claude (Anthropic) s několika pomocnými agenty, kteří každé tvrzení dohledávali v primárních zdrojích (ČEPS, ERÚ, OTE, Evropská komise, Elia, Bundesnetzagentur, státní rozpočet, výroční zprávy firem). Klíčová zjištění ověřil hlavní model znovu přímo v dokumentech. Hotový text pak nezávisle zkontrolovaly další modely (Claude a Codex/GPT, model Qwen jednotlivá tvrzení zkoušel vyvrátit) a jejich připomínky byly zapracovány. Každé faktické tvrzení má odkaz na zdroj, u většiny s doslovnou citací; vlastní výpočty a úvahy jsou tak označeny a kde se zdroj ověřit nepodařilo, text to uvádí. Citace článku v nadpisech jsou doslovné, výpustky jsou vyznačeny […]. Stav ke dni 27. 11. 2026; zdůvodnění bodu A2 bylo 29. 11. 2026 opraveno a bod E5 doplněn; 1. 12. 2026 jsme doplnili srovnání s původní verzí článku od autora, opravili zdůvodnění D3 a doplnili podklady v bodech A1, C4, D6 a E5. Text si klade za cíl být férový k zastáncům i odpůrcům datacenter: posuzuje, zda tvrzení odpovídají zdrojům, ne zda je závěr článku sympatický.

:::

[]{#puvodni-verze}**Původní verze článku.** Autor po vydání rozboru poskytl text, který podle svých slov redakci původně zaslal; data přístupu k jeho zdrojům (5. a 6. 10. 2026) naznačují, že vznikl začátkem října.[^original] Rozbor dál posuzuje publikovaný text. Kde se původní verze liší způsobem, který mění pohled na autorův podíl na chybě, uvádíme to u příslušného bodu (A2, A5, B3, B4, B7, C4, C5, D1, D3, D6 a E5), a to v obou směrech. Údaje o Ralsku (86 MW) a Prague Gateway (126 MW) obsahuje i původní verze. Kdo které změny provedl, z obou textů zjistit nelze. Původní verze obsahovala také odstavce o spotřebě vody, emisích a využití odpadního tepla, které v publikovaném článku nejsou; rozbor je nehodnotí.

::: {.legenda}

**Stupnice verdiktů.** [*Pravda*]{.v .v-pravda} – odpovídá zdrojům. [*Převážně pravda*]{.v .v-prevazne} – v podstatě správně, s drobnou nepřesností. [*Zavádějící*]{.v .v-zavadejici} – formálně obhajitelné, ale v použitém smyslu klame. [*Nepravda*]{.v .v-nepravda} – neodpovídá zdrojům. [*Nelze ověřit*]{.v .v-nelze} – zdroj se nepodařilo najít. [*Názor / prognóza*]{.v .v-nazor} – hodnocení nebo odhad budoucnosti; posuzuje se, zda je rozumný a co pro něj a proti němu mluví.

:::

## [1.]{.sn} O článku

Článek vyšel 27. 11. 2026 ve 12.32 v rubrice komentářů Deníku Referendum.[^dr] Všechna tvrzení se níže posuzují podle zdrojů.

## [2.]{.sn} Datová centra v Česku

### [A1.]{.cid} „Plány na výstavbu datových center v České republice již dosahují stovek megawatt instalovaného příkonu.“ {#a1}

**[Převážně pravda]{.v .v-prevazne}** (jako součet žádostí), s výhradou. Tři distributoři podle Forbesu (16. 9. 2026) evidují žádosti datacenter o připojení „k celkovému příkonu kolem jednoho gigawattu“; Forbes ale dodává: „Žádosti se mohou překrývat, a finální číslo tak může být poloviční.“[^forbes] MPO uvádí u jednotlivých projektů příkony „přibližně od padesáti do dvou set megawattů“.[^forbes] Projekty s konkrétními parametry jsou menší: Prague Gateway DC 26 MW podle dřívějších údajů CRA (podle vlastníka v listopadu 2026 zajištěno 50 MW),[^cra-pr][^corilis] IRIS v Mostě „skoro 50 megawatt“[^lupa-4dc] (podle krajského úřadu „Instalovaný výkon DC 48 MW“ a „Instalovaný výkon celkový (vč. technologického zázemí) 73 MW“[^kuuk-iris]), záměr Gi21 v severních Čechách 20 MW[^e15-gi21] a MasterDC v Kanicích od 4 MW, „na konci“ až 25 MW.[^lupa-4dc] Lupa jejich součet odhaduje „mezi 100 až 200 megawatty“.[^lupa-4dc] PREdistribuce navíc uvádí: „Reálně podané požadavky jsou řádově vyšší desítky megawattů a k tomu jsou uzavřeny smlouvy o smlouvě budoucí o připojení na výkony vysoce převyšující sto MW“.[^forbes] CRA oznámily zahájení stavby Prague Gateway v září 2025, hlavní výstavba začala podle vlastníka v září 2026;[^cra-pr][^corilis] MasterDC na svém webu uvádí, že v Kanicích „zahajujeme výstavbu specializovaného datacentra pro umělou inteligenci“.[^masterdc] Součet čtyř uvedených projektů je při plném rozšíření MasterDC na 25 MW a započtení IRIS včetně zázemí (73 MW) celkem 144 MW, se 50 MW pro Prague Gateway 168 MW; při rozšíření Prague Gateway DC na 100 MW by vzrostl na 218 MW (vlastní součty). Stovky MW tedy existují hlavně v žádostech a smlouvách o budoucím připojení; konkrétní projekty dávají dohromady 144–168 MW podle toho, který údaj o Prague Gateway se použije, a 218 MW při jeho rozšíření na 100 MW.

### [A2.]{.cid} „Dva největší oznámené projekty by dohromady měly mít příkon přibližně 200 megawattů. Jde o soukromý projekt Ralsko AI Campus s 86 megawatty a projekt Prague Gateway DC se 126 megawatty“ {#a2}

**[Nepravda]{.v .v-nepravda}.**

*Opraveno 29. 11. 2026:* předchozí verze rozboru uváděla, že se údaj 126 MW nepodařilo najít v žádném zdroji, a nezohlednila zprávy ČTK, ze kterých ho lze sečíst. Zdůvodnění je doplněno o vyjádření firmy a jejího vlastníka a zajištěný příkon aktualizován z 26 na 50 MW podle vlastníka; verdikt se nemění.

- *Ralsko AI Campus:* e15 7. 10. 2026 informoval, že investor „z projektu Ralsko AI Campus vycouval a v současné době se ho nechystá realizovat“. Petr Šebeček, jehož firma projekt připravovala, řekl: „[…] jsme se rozhodli v tuto chvíli pozastavit záměr projektu AI datového centra v Ralsku a vzít zpět naši žádost o posouzení vlivu na životní prostředí (EIA)“.[^e15-ralsko] Stalo se to necelé dva měsíce před vydáním článku; krajský úřad 29. 9. 2026 obdržel od zástupce oznamovatele „žádost o ukončení zjišťovacího řízení“ a 30. 9. 2026 řízení ukončil „bez vydání závěru zjišťovacího řízení“.[^cenia-ralsko] Údaj 86 MW přitom odpovídal původnímu oznámení: e15 píše o datacentru, „které mělo mít výkon až 86 megawattů“.[^e15-ralsko] Projekt byl oznámen, to platí. Investor ale uvedl, že se rozhodl záměr pozastavit a vzít zpět žádost o EIA; obnovení projektu vyloučit nelze, mezi připravované kapacity ho však ke dni vydání počítat nelze. Zdroj, na který autor u Ralska odkazuje v původní verzi textu (iROZHLAS, 29. 9. 2026), popisoval projekt ještě jako připravovaný: „Projekt je zatím ve fázi příprav a Liberecký kraj k němu má výhrady.“ Údaj 86 MW v něm ale není; uvádí „spotřebu 86 gigawattů ročně“.[^irozhlas-ralsko][^original]
- *Prague Gateway DC:* CRA ve vlastních sděleních uváděly 26 MW. V tiskové zprávě k zahájení stavby z 8. 9. 2025 uvedly: „A 26 MW power supply is provided for the data centre.“[^cra-pr] V tiskové zprávě z 8. 4. 2026: „S celkovou kapacitou přes 2 000 racků ve dvanácti datových halách a příkonem 26 MW […]“ a „V dalších fázích se Prague Gateway DC může stát součástí projektu AI Gigafactory s výkonem až 77 MW […]“.[^cra-kavalirek] Generální ředitel CRA Miloš Mastník v březnu 2026 řekl: „Pro případ, že bychom byli součástí gigafactory, jsme už požádali o navýšení kapacity na sto megawattů“.[^novinky-mastnik] Vlastník CRA, fond Corilis Digital Infrastructure (dříve Cordiant, A3), psal v červnu 2025 o rozšíření „to a 100MW facility“[^corilis-2025] a v pololetní zprávě z 24. 11. 2026 uvádí: „The site now has 50MW of secured utility power from two separate grid connections.“ Dodává, že CRA „is investigating expanding site power to over 100MW over the next few years“.[^corilis] Údaj 126 MW se v žádném z těchto sdělení nevyskytuje. ČTK ale v lednu 2026 napsala: „Zajištěný příkon centra je v současnosti 26 megawattů s tím, že firma podala žádost na dalších 100 megawattů.“[^itbiz-ctk] V srpnu 2026 uvedla: „V současnosti má zajištěný příkon 26 megawattů s tím, že firma podala žádost na dalších 100 megawattů.“[^denik-pgdc] Součet obou čísel odpovídá údaji 126 MW. Podle slov generálního ředitele jde ale o navýšení *na* 100 MW, ne o 100 MW navíc; pokud ČTK a generální ředitel popisují tutéž žádost, započítává součet původních 26 MW podruhé. Sama ČTK přitom v červnu 2025 napsala, že příkon „je možné dále navýšit až na požadovaných 100 megawattů“.[^ctk-cra] Publikovaný článek u tohoto údaje odkazuje na web projektu, který uvádí „50 MW of power capacity“;[^pg-web] v původní verzi textu autor jako zdroj uvádí srpnovou zprávu ČTK.[^original]

Ke dni vydání tedy ze dvou největších projektů zbývá jeden areál, Prague Gateway, ve výstavbě s 50 MW zajištěného příkonu podle vlastníka; CRA prověřují rozšíření nad 100 MW. Dřívější vyjádření firmy mluvila o 77 MW (duben 2026) a o navýšení na 100 MW (březen 2026).

### [A3.]{.cid} „[…] projekt Prague Gateway DC se 126 megawatty, které chtějí postavit České radiokomunikace, jejichž stoprocentním vlastníkem je londýnský investiční fond Cordiant Digital Infrastructure Limited.“ {#a3}

**[Převážně pravda]{.v .v-prevazne}.** Výroční zpráva Cordiant Digital Infrastructure za rok končící 31. 3. 2026 uvádí České Radiokomunikace mezi nepřímo drženými dceřinými společnostmi s podílem 100 %.[^cordiant] Fond koupil CRA od fondů Macquarie v roce 2021.[^macquarie] Přívlastek „londýnský“ je zjednodušení: společnost „was incorporated and registered in Guernsey“ a její akcie se obchodují na londýnské burze.[^cordiant] Věta článku je navíc formulována tak, že by se „které chtějí postavit České radiokomunikace“ dalo vztáhnout i na Ralsko; ten ale článek sám označuje za „soukromý projekt“ a připravovala ho firma Findome Petra Šebečka.[^e15-ralsko] Datacentrum staví samostatná společnost CRA Prague Gateway DC.[^lupa-zbraslav]

### [A4.]{.cid} „Pokud projekty skutečně vzniknou, zatíží českou elektroenergetiku podobně, jako kdyby do sítě přibyla druhá Ostrava.“ {#a4}

**[Převážně pravda jako podmíněné srovnání; vstupní údaj 212 MW ale neplatí (A2)]{.v .v-smiseny}.** Článek píše: „Pokud projekty skutečně vzniknou“. Pro představu o řádu: energetická inventura města Ostravy za rok 2020, která nezahrnuje průmysl (ani podniky v systému emisních povolenek, ani ostatní), uvádí spotřebu elektřiny domácností, služeb, městského majetku a veřejného osvětlení dohromady asi 0,72 TWh.[^mei-ostrava] Zátěž 212 MW by při vytížení 60–90 % spotřebovala 1,1–1,7 TWh ročně, tedy víc než tato Ostrava bez průmyslu. Novější údaj o celé Ostravě včetně průmyslu se nepodařilo najít; Deník v roce 2008 uvedl, že v Ostravě se v roce 2007 spotřebovala rekordní 1,636 miliardy kilowatthodin, bez huti ArcelorMittal, která si spotřebu „prakticky sama pokrývá vlastní výrobou“.[^denik-ostrava] Pro 212 MW by tedy srovnání s Ostravou řádově sedělo; problém je v tom, že 212 MW neodpovídá skutečným projektům. Datacentrum s 26 MW podle dřívějších údajů CRA by při stejném vytížení spotřebovalo 0,14–0,20 TWh ročně; 50 MW zajištěného příkonu by při stejném vytížení odpovídalo 0,26–0,39 TWh. (Vytížení 60–90 % je předpoklad tohoto rozboru; výpočty jsou vlastní.) Vůči celé republice je 212 MW asi 2,7 % průměrného zatížení (68,7 TWh hrubé spotřeby v roce 2025 odpovídá průměru 7,84 GW).[^eru-2025]

### [A5.]{.cid} „[…] navýšit soutěžený objem o pět set megawattů, což se ze současných plánů jeví jako realistická úroveň jejich spotřeby […]“ {#a5}

**[Názor / prognóza]{.v .v-nazor}, na horní hraně doložitelného.** Poradenská firma EGU podle Forbesu odhaduje spotřebu datacenter v roce 2030 „kolem 1,8 terawatthodiny (TWh) elektřiny ročně“; potenciál je až 3 TWh, ale zhruba 40 % z toho podle ní zůstane nerealizováno.[^forbes] 1,8 TWh odpovídá průměrné zátěži asi 205 MW; 500 MW maximálního příkonu by při vytížení 80–100 % spotřebovalo 3,5–4,4 TWh ročně (vlastní výpočet). 500 MW odpovídá i variantě, kdy by se 1 GW žádostí snížil na polovinu (A1). Článek sám uvádí projekty za 212 MW; jeden z nich byl ještě před vydáním článku pozastaven (A2). Původní verze textu uvádí 500 MW jako realistickou úroveň odběru a odkazuje na Forbes, který tuto hodnotu výslovně neuvádí.[^original][^forbes]

### [A6.]{.cid} „Některá plánovaná datová centra by však měla sloužit čistě k trénování nových modelů.“ {#a6}

**[Nelze ověřit]{.v .v-nelze}.** Článek neuvádí, o která centra jde. Trénink jazykových modelů zmiňuje CRA jako jedno z možných využití Prague Gateway, vedle mezinárodních služeb s vysokou dostupností.[^cra-pr] Evropská AI gigafactory je určena pro „vývoj, trénink a provoz nejpokročilejších systémů umělé inteligence“ a její kapacitu má využívat i stát, univerzity a firmy.[^ctk-giga][^mpo-giga] Hlavním deklarovaným účelem AI gigafactory je ale vývoj a trénink modelů (Evropská komise: „dedicated to the development and training of next-generation AI models“[^ec-giga]), takže přehnané je hlavně slovo „čistě“. Projekt určený výhradně k tréninku se nepodařilo dohledat.

### [A7.]{.cid} „K tomuto účelu by ovšem stačila datová centra s příkonem několika desítek megawattů.“ {#a7}

**[Názor]{.v .v-nazor}.** Článek údaj ničím nedokládá a rozbor ho nemá čím ověřit ani vyvrátit. Podstatné je, co článek neříká: vláda 22. 6. 2026 schválila zapojení do soutěže o AI gigafactory, o níž MPO uvádí: „Stát ji bude moci využívat například pro digitalizaci veřejné správy, bezpečné zpracování citlivých dat“.[^mpo-giga] Role státu podle ČTK spočívá „v závazku k využití části výpočetní kapacity v případě, že bude český projekt v evropské soutěži vybrán“.[^ctk-giga] Projekt Prague Gateway DC, který článek kritizuje, by tedy při rozšíření na AI gigafactory mohl zčásti plnit i roli suverénní infrastruktury pro stát, kterou článek doporučuje. Tato varianta podle Lupy počítá s celkovým příkonem 77–100 MW.[^lupa-giga][^ctk-giga] Kritik může namítnout, že zařízení vlastněné zahraničním fondem a postavené na amerických čipech je suverénní jen zčásti; zastánce, že stát tak získá kapacitu bez vlastní investice do celého zařízení.

## [3.]{.sn} Česká energetika a zpráva ČEPS

### [B1.]{.cid} „V důsledku elektrifikace dopravy a vytápění bude spotřeba elektrické energie strmě růst.“ {#b1}

**[Názor / prognóza]{.v .v-nazor}; směr doložen, „strmě“ přehnané.** Hodnocení zdrojové přiměřenosti ČEPS (MAF CZ 2023) uvádí, že u základní tuzemské spotřeby „se […] očekává spíše stagnace. Hlavními faktory růstu jsou tepelná čerpadla a elektromobily […]“.[^maf] Čistá spotřeba podle něj mezi lety 2025 a 2030 vzroste o 13–17 % podle scénáře.[^maf] Skutečná hrubá spotřeba přitom zatím neroste: z 73,9 TWh v letech 2018 a 2019 klesla na 68,7 TWh v roce 2025 (meziročně ale o 2,2 % stoupla).[^eru-2025]

### [B2.]{.cid} „[…] uhelných elektráren, které stále vyrábějí více než třetinu elektřiny u nás […]“ {#b2}

**[Pravda]{.v .v-pravda}.** Podle ERÚ pocházelo v roce 2025 z hnědého a černého uhlí 26,4 TWh z celkové hrubé výroby 76,4 TWh, tedy 34,5 % (samotné hnědé uhlí 33,0 %).[^eru-2025]

### [B3.]{.cid} „Zároveň se blíží konec uhelných elektráren, […] nemáme však žádný plán, čím je nahradit.“ {#b3}

**[Zavádějící]{.v .v-zavadejici}.** Plány existují, jsou ale opožděné. Tvrzení, že „nemáme však žádný plán“, v původní verzi textu není; ta naopak cituje Vnitrostátní plán v oblasti energetiky a klimatu a kritizuje tempo jeho plnění.[^original]

- Smlouva na dostavbu Dukovan s KHNP byla podepsána 4. 6. 2025.[^wnn] Ministr Havlíček uvádí zprovoznění prvního bloku v roce 2036.[^ct-dukovany]
- Evropská komise 16. 7. 2026 schválila kapacitní mechanismus pro nové i stávající zdroje (viz D1).[^ec-sa]
- ČEZ chce v Počeradech postavit další dva paroplynové bloky (250 a 750 MW).[^ctk-pocerady]

Zpoždění přiznává i vláda. Ministr Havlíček v dubnu 2026: „do roku 2036 či 2037 tady žádné jaderné zdroje nebudou, plynové elektrárny stále nejsou postavené“; zároveň řekl, že „uhlí budeme potřebovat ještě do roku 2037 nebo 2038“.[^echo-havlicek] Vláda tedy počítá s delším provozem uhelných elektráren, než se dříve plánovalo; plán náhrady existuje, ale s pozdějšími termíny. Kritik může oprávněně namítnout, že plán, který se nestihne, je pro bezpečnost dodávek málo platný.

### [B4.]{.cid} „V hodnocení zdrojové přiměřenosti z roku 2023 předpokládá společnost ČEPS nárůst roční spotřeby elektřiny u nás z nynějších přibližně 72 terawatthodin na 80 terawatthodin k roku 2030.“ {#b4}

**[Zavádějící]{.v .v-zavadejici}: čísla v tomto znění ve zprávě nejsou, řádově ale nejsou vymyšlená.** Zpráva MAF CZ 2023 (vydaná v říjnu 2024) uvádí doslova: „V roce 2030 se předpokládá spotřeba elektřiny v ČR […] na úrovni 70 TWh. Do roku 2040 se očekává postupný nárůst na 81 TWh.“[^maf] V tabulkách je čistá spotřeba pro rok 2030 69,5 TWh (respondentní scénář, který používá „Konzervativní predikci spotřeby“) nebo 74,2 TWh (progresivní scénář); 80 TWh překračuje až progresivní scénář v roce 2035 (83,0 TWh).[^maf] Ani výchozí hodnota „přibližně 72 terawatthodin“ neodpovídá současnosti. Podle ERÚ se hrubá spotřeba v letech 2016–2022 pohybovala mezi 70,9 a 73,9 TWh, ale v letech 2023–2025 jen mezi 67,2 a 68,7 TWh (čistá spotřeba v roce 2025: 59,1 TWh).[^eru-2025] Zpráva ČEPS navíc počítá s čistou spotřebou včetně ztrát (61,6 TWh v roce 2025),[^maf] takže článek zřejmě spojuje dvě různé veličiny. Orientační přepočet: rozdíl mezi hrubou spotřebou podle ERÚ a čistou spotřebou se ztrátami byl v roce 2025 6,4 TWh (68 685 − 59 110 − 3 162 GWh).[^eru-2025] Kdyby se o něj navýšil progresivní scénář, vyšlo by v roce 2030 zhruba 80,7 TWh hrubé spotřeby (vlastní hrubý odhad; rozdíl se bude s útlumem uhlí měnit). Článek tedy mohl vycházet z progresivního scénáře přepočteného na hrubou spotřebu, ale nic takového neuvádí a zpráva samotná tato čísla neobsahuje. Původní verze textu přitom uvádí „nárůst roční spotřeby elektřiny v ČR na 69 až 75 TWh do roku 2030 a 75 až 83 TWh do roku 2035“, což odpovídá oběma predikcím zprávy pro čistou spotřebu včetně síťových ztrát (69,5 a 74,2 TWh v roce 2030, 75,5 a 83,0 TWh v roce 2035);[^maf][^original] čísla 72 → 80 TWh se objevila až v publikovaném článku.

*Pozor na jeden zdroj, který by tvrzení zdánlivě podpořil.* Na webu oEnergetice.cz je článek „Spotřeba elektřiny v ČR loni vzrostla na rekordních 73,9 TWh“. Vyšel 14. 5. 2019 (aktualizován 7. 9. 2023), ale v některých zobrazeních a textových výtazích stránky se u něj objevuje aktuální datum z bočního panelu, takže snadno působí jako letošní. Popisuje rok 2018: jeho tabulka končí rokem 2018 a hodnota 73,94 TWh odpovídá údaji ERÚ za rok 2018.[^oen-2018][^eru-2025] Stejné stáří mají i další čísla z něj (43 % výroby z hnědého uhlí, 13,8 % spotřeby v Moravskoslezském kraji, maximum zatížení 11 969 MW); dnes neplatí.

### [B5.]{.cid} „Pro rok 2035 pak v této zprávě vychází potřeba dozdrojování, neboli výstavby nových zdrojů, na úrovni 1600 až 1900 MW instalovaného výkonu“ {#b5}

**[Pravda]{.v .v-pravda}.** Tabulka 7.2 zprávy uvádí pro rok 2035 1 900 MW (respondentní scénář) a 1 600 MW (progresivní); zpráva dodává, že „není konkrétně specifikován typ zdroje“.[^maf] Totéž citovala ČTK při vydání zprávy.[^ctk-maf] Článek vynechává, že v citlivostní analýze na extrémní počasí je potřeba 3 500–4 100 MW,[^maf] což by jeho argument spíše posílilo.

### [B6.]{.cid} „[…] tedy až dvojnásobek výkonu aktuálně největší české paroplynové elektrárny Počerady.“ {#b6}

**[Převážně pravda]{.v .v-prevazne}.** ČEZ uvádí celkový výkon paroplynového cyklu Počerady 888 MW,[^cez-ppc] ČTK 876 MW.[^ctk-pocerady] 1 600–1 900 MW je 1,8–2,1násobek. Větší paroplynovou elektrárnu v Česku se nepodařilo najít; podle ERÚ mají všechny české paroplynové elektrárny dohromady instalovaný výkon 1 363,4 MW,[^eru-2025] takže druhá elektrárna větší než Počerady existovat nemůže.

### [B7.]{.cid} „Přesto ČEPS očekává, že každý rok nebude po několik desítek hodin dostatek zdrojů pro pokrytí spotřeby.“ {#b7}

**[Zavádějící]{.v .v-zavadejici}.** Ukazatel LOLE (očekávaný počet hodin, kdy zdroje nepokryjí spotřebu) vychází ve zprávě za běžného počasí takto: respondentní scénář 0 h (2025), 0 h (2030), 10,3 h (2035), 7 h (2040); progresivní 0 h, 2 h, 8,7 h, 13,7 h. Norma spolehlivosti je 6,7 hodiny ročně.[^maf] Údaj „několik desítek hodin“ vychází jen v citlivostní analýze na extrémní počasí (v základních výsledcích je nejvyšší hodnota 13,7 h): „v roce 2035 LOLE dosahuje vrcholu 65 hodin za rok“ (respondentní scénář), v progresivním až 74 hodin v roce 2040.[^maf] Jde o modelové hodnoty *bez* doporučeného dozdrojování, ne o předpověď pro „každý rok“. Původní verze textu formuluje opatrněji: „Pro nízké desítky hodin v roce pak hrozí nedodání dostatečného množství potřebné elektřiny“;[^original] to se blíží základním výsledkům pro roky 2035 a 2040 (7–13,7 h).

### [B8.]{.cid} „Co je však důležité, analýza vůbec nezohledňuje plánované tempo výstavby datových center pro umělou inteligenci.“ {#b8}

**[Převážně pravda]{.v .v-prevazne}.** V celém textu zprávy MAF CZ 2023 se slovo „datové centrum“ vyskytuje jen jako název datového centra elektroenergetiky (EDC), ne jako spotřebitel; zpráva tedy AI datacentra samostatně nevyhodnocuje.[^maf] Úplně vyloučit nelze, že je část jejich odběru obsažena v souhrnné predikci velkoodběru, se kterou zpráva pracuje. Zpráva ale vychází mimo jiné z dotazníkového šetření plánů provozovatelů zdrojů z jara 2024.[^maf] Novější zprávu MAF ČEPS nevydal;[^ceps-zp] zveřejnil jen dílčí „Vyhodnocení dopadů ukončení provozu Elektrárny Počerady, a.s., Elektrárny Chvaletice a.s., a Teplárny Kladno s.r.o.“.[^ceps-ap] ČEPS v září 2026 Forbesu řekl: „Podle aktuálních předběžných dotazů žadatelů o připojení datových center nepředpokládáme významný dopad na přenosovou soustavu“. A dodal: „Pokud by se situace v Česku blížila situaci ve Spojených státech, znamenalo by to významný dopad jak na kapacitu sítě, tak na kapacitu výrobních zdrojů“.[^forbes]

### [B9.]{.cid} „Plánovaná výstavba datacenter jen prohloubí už tak děsivé zaostávání české energetiky. Síť není na další náraz masivní spotřeby zkrátka připravená.“ {#b9}

**[Názor / prognóza]{.v .v-nazor}, zčásti doložený.** Pro: připojení velkých odběrů podle generálního ředitele ČEZ Distribuce „vyžaduje individuální technické posouzení a často také rozvoj či posílení distribuční soustavy“ a žádosti datacenter se blíží 1 GW.[^forbes] Proti: provozovatel přenosové soustavy ČEPS při současném rozsahu žádostí významný dopad nečeká (B8) a podle Forbesu jsou dopady na síť „dnes ale minimální, jelikož jde zatím hlavně o plány na papíře“.[^forbes] Výraz „děsivé zaostávání“ je hodnotící a bez měřítka.

## [4.]{.sn} Obnovitelné zdroje, jádro a plyn

### [C1.]{.cid} „Větrné turbíny i solární panely lze instalovat rychle“ {#c1}

**[Převážně pravda]{.v .v-prevazne} v kontextu článku.** Instalovaný výkon fotovoltaiky vzrostl podle ERÚ z 2 449 MW (2022) na 4 740 MW (konec 2025), větrných elektráren jen z 339 MW na 378 MW.[^eru-2025] Samotná montáž větrné elektrárny trvá krátce; brzdou je povolování a připojení: podle Komory OZE povolovací procesy od dokončení zařízení „někdy trvají až dva roky“.[^oen-vitr] Článek v téže větě zmiňuje odpor v referendech a na vládní úrovni (povolování a připojení nezmiňuje) a o dvě věty dál sám uznává: „S rychlou výstavbou větrných a solárních zdrojů tedy nelze počítat.“ Samotná instalace je tedy rychlá, celý projekt ne.

### [C2.]{.cid} „[…] zejména větrná energetika však naráží na čím dál větší odpor v místních referendech a nyní i na vládní úrovni.“ {#c2}

**[Pravda]{.v .v-pravda}, s nuancí.** Při komunálních volbách v říjnu 2026 dopadlo z 21 referend o větrných elektrárnách příznivě jen jedno.[^oen-referenda] Vláda v červenci 2026 zmenšila akcelerační zóny na 297 km² z původně navržených 2 685 km².[^ct-zony] Nuance: v obcích, kde už větrné elektrárny stojí, hlasovalo v referendech za posledních 20 let v průměru 67 % obyvatel pro další výstavbu. „Naopak v obcích bez této zkušenosti bylo 80 procent proti a jen 20 procent pro.“[^oen-67] Vývoj není jednosměrný. O roce 2025 uvádí Komora OZE (citovaná ČTK): „Výsledkem 24 rozhodování občanů byl vyrovnaný poměr souhlasných a zamítavých stanovisek.“[^oen-vitr] Ministr Havlíček vládní krok zdůvodnil tím, že se bude stavět „pouze tam, kde pro to bude shoda a místní podpora“.[^ct-zony]

### [C3.]{.cid} „Větrné elektrárny jsou přitom klíčové pro pokrytí zimní spotřeby, kdy vyrábějí nejvíc, spotřeba je kvůli vytápění nejvyšší a výroba ze slunce je minimální.“ {#c3}

**[Převážně pravda]{.v .v-prevazne}.** Podle měsíčních dat ERÚ za rok 2025 vyrobily větrné elektrárny v lednu, únoru a prosinci 28,5 % roční výroby a v červnu až srpnu 18,6 %; fotovoltaika naopak 9,5 % a 39,0 %.[^eru-2025] (Výpočet podílů je vlastní.) Sezónní rozdíl u větru je mírný a jde o data za jeden rok. Slovo „klíčové“ vyjadřuje potenciál: dnes vítr vyrábí méně než 1 % české elektřiny (666 GWh ze 76,4 TWh).[^eru-2025]

### [C4.]{.cid} „Podobně nejde v krátkodobém ani střednědobém horizontu počítat s novými jadernými reaktory.“ {#c4}

**[Názor / prognóza]{.v .v-nazor}, rozumný.** První nový blok Dukovan má být podle ministra průmyslu zprovozněn v roce 2036, stavba má začít v roce 2029.[^ct-dukovany] Malý modulární reaktor v Temelíně je ve fázi posuzování vlivu na životní prostředí.[^cez-smr] Zpráva ČEPS přitom v obou scénářích počítá s tím, že „okolo roku 2035“ bude uveden do provozu SMR o čistém výkonu 285 MW.[^maf] Do roku 2035 tedy podle současných harmonogramů přibude nanejvýš tento malý reaktor; pokud se zpozdí, bude potřeba dozdrojování podle zprávy ČEPS spíše vyšší. Korejská KHNP 29. 10. 2026 ukončila neúspěšná jednání o smlouvě na stavební práce s konsorciem Daewoo Engineering & Construction a Doosan Enerbility; podle KHNP ale platí: „Dohodnutý harmonogram, včetně plánovaného zahájení výstavby v roce 2029, zůstává beze změny.“[^oen-khnp] Původní verze textu uvádí, že nové reaktory budou dokončeny „až kolem roku 2040“;[^original] oficiální termín pro první blok je rok 2036.

### [C5.]{.cid} „Vše tak směřuje k výstavbě plynových elektráren.“ {#c5}

**[Názor / prognóza]{.v .v-nazor}; směr doložen, „vše“ přehnané.** ČTK při schválení mechanismu uvedla, že by měl „zejména v nejbližších letech […] fungovat hlavně pro plynové zdroje“.[^e15-km] Mechanismus je ale technologicky otevřený: mohou se ucházet i baterie, řízení spotřeby nebo přeshraniční kapacita, podmínkou je emisní limit 550 g CO₂/kWh, který vylučuje uhlí.[^ed-odklad][^ec-sa] Původní verze textu formuluje ještě silněji: kvůli pomalému rozvoji obnovitelných zdrojů jsou podle ní „jediným zbývajícím zdrojem plynové elektrárny“.[^original]

### [C6.]{.cid} „Za tímto účelem zavádí česká vláda kapacitní mechanismy podporující výstavbu plynových zdrojů. Ty mají zajistit investorům návratnost nových elektráren.“ {#c6}

**[Převážně pravda]{.v .v-prevazne}.** Mechanismus je zaveden a schválen (D1). Platí se za dostupnost výkonu v soutěžních aukcích, ucházet se mohou nové i stávající zdroje všech technologií, které splní emisní limit (tedy ne uhlí).[^ec-sa][^ed-odklad] Formulace „mají zajistit investorům návratnost“ odpovídá účelu podpory, nejde ale o garantovaný výnos.

## [5.]{.sn} Kapacitní mechanismus a odhad nákladů

### [D1.]{.cid} „Podle vládního návrhu kapacitních mechanismů, který nyní posuzuje Evropská komise, by náklady na dotace pro plynové elektrárny měli platit spotřebitelé v distribuční složce ceny.“ {#d1}

**[Zčásti nepravda, zčásti pravda, zčásti nepřesné]{.v .v-smiseny}.**

- Tvrzení, že návrh „nyní posuzuje Evropská komise“: **nepravda ke dni vydání.** Komise mechanismus schválila 16. 7. 2026 (případ SA.120741) s odhadovaným rozpočtem 3,1–6,2 mld. € na celou dobu trvání.[^ec-sa][^radio] Původní verze textu tuto formulaci neobsahuje: uvádí „Podle notifikace této podpory Evropskou komisí“ a odkazuje na zprávu oEnergetice, podle níž bude mechanismus „podle schválení Evropskou komisí plně financován odběrateli elektřiny“.[^original][^oen-150]
- Tvrzení, že by náklady „měli platit spotřebitelé“: **pravda.** Podle Komise bude mechanismus financován z poplatků spotřebitelů.[^ec-sa]
- Tvrzení, že platit se bude „v distribuční složce ceny“: **formálně nepřesné.** Podle Ekonomického deníku zákon zavádí samostatnou regulovanou položku: „Cenu za kapacitní mechanismus reguluje Energetický regulační úřad tak, aby pokrývala alespoň ekonomicky oprávněné náklady provozovatele přenosové soustavy“.[^ed-prilepek] Nejde tedy o součást ceny za distribuci, ale o další regulovanou položku; pokud autor distribuční složkou myslel celou regulovanou část faktury, jak se běžně říká, tvrzení v podstatě sedí. Jak přesně se položka objeví na fakturách, zatím rozhodnuto není.

Hned následující věta článku přitom už začíná slovy „Schválená podpora umožní státu […]“, takže si článek v tomto bodě sám odporuje.

Podstatné je i to, jak se náklady mezi odběratele rozpočítají. Pravidla EU pro státní podporu (CISAF) podle Ekonomického deníku stanoví: „Nejméně 90 % nákladů na kapacitní mechanismus musí být přiděleno spotřebitelům na základě jejich spotřeby během nejméně 1 % a nejvýše 5 % hodin (nebo obchodních intervalů) s nejvyšší cenou“.[^ed-chovani] ERÚ upozorňuje, že tato pravidla „mohou při striktním uplatnění vést k extrémním dopadům na některé skupiny zákazníků“, hlavně na průmysl.[^oen-eru] Platí tedy všichni odběratelé podle spotřeby v nejdražších hodinách, nejen domácnosti.

### [D2.]{.cid} „Schválená podpora umožní státu v následujících deseti letech vypisovat aukce na podporu nových zdrojů, přičemž podpora začíná spuštěním elektrárny a potrvá patnáct let. Například elektrárna spuštěná v roce 2032 by tak dostávala podporu až do roku 2047. Tyto náklady bychom tudíž mohli platit až do konce padesátých let.“ {#d2}

**[Převážně pravda]{.v .v-prevazne}.** Komise uvádí, že opatření „will run for 10 years as of July 2026, with contracts for a maximum of 15 years“.[^ec-sa] Hlavní aukce se podle Ekonomického deníku týká „období od listopadu 2032 a pokrývá období 15 let“;[^ed-odklad] podle oEnergetice ale „U hlavní aukce jde o posunutí z listopadu 2032 na listopad 2033“.[^oen-zpozdeni] Placení „až do konce padesátých let“ je možné za předpokladu, že se poslední aukce uskuteční na konci desetiletého období a dodávka začne až několik let po ní: například aukce v roce 2036, šest let přípravy a 15 let podpory dává rok 2057 (podmíněný vlastní výpočet; hlavní aukce se koná šest let před dodávkou[^oen-zpozdeni]). První aukce se odkládají; MPO očekává hlavní aukci „na přelomu ledna a února“ 2027.[^oen-zpozdeni]

### [D3.]{.cid} „[…] belgická plynová elektrárna Flémalle, která v aukci získala kapacitní podporu přibližně 50 tisíc Eur na jeden megawatt instalovaného výkonu ročně po dobu právě patnácti let.“ {#d3}

**[Nelze přesně ověřit]{.v .v-nelze}.** Belgický provozovatel soustavy Elia ve zprávě o aukci z 31. 10. 2021 uvádí: „The highest Bid Price of the retained bids […] is equal to 49,993.18 €/MW/year“ a vážený průměr přijatých nabídek 31 671,57 €/MW/rok.[^elia-report] Aukce byla „pay-as-bid“, každý zdroj tedy dostává vlastní nabídnutou cenu, a zpráva neuvádí, který zdroj nejvyšší nabídku podal. 50 tisíc eur je tedy nejvyšší cena celé aukce; cenu samotné Flémalle z veřejné zprávy určit nelze (může jít právě o ni, ale také o nižší částku). Ceny se navíc vztahují k výkonu po uplatnění koeficientu spolehlivosti („after application of the derating factor“[^elia-report]), ne k instalovanému výkonu: Flémalle (Les Awirs) má v aukci 805,35 MW[^elia-pr] při instalovaném výkonu 875 MW.[^bff] Patnáctiletá smlouva sedí.[^elia-pr] Pokud by Flémalle dostávala nejvyšší cenu aukce, odpovídalo by to asi 46 000 € na MW instalovaného výkonu ročně (49 993,18 € × 805,35 / 875 MW, vlastní výpočet); skutečná sazba může být nižší. Autor v původní verzi textu odkazuje na profil elektrárny od aktivistické organizace Beyond Fossil Fuels, podle níž Flémalle získala „a 15 year contract of €650 million“.[^bff][^original] Provozovatel ENGIE ale tutéž částku uvádí jako investici do elektrárny: „Elle a représenté un investissement de 650 millions d’euros“.[^engie] Z této částky proto výši kapacitní platby odvodit nelze. Pro srovnání: v belgické aukci z října 2025 (dodávka 2029–30, převážně stávající zdroje) vyšla cena 27,3 tisíce €/MW/rok.[^ess]

### [D4.]{.cid} „Finská studie zase odhaduje kapacitní podporu na 110 tisíc eur ročně za jednu megawattu výkonu paroplynových elektráren.“ {#d4}

**[Převážně pravda]{.v .v-prevazne}.** Číslo odpovídá konferenčnímu článku dvou autorů z LUT University (Salmi a Honkapuro, IEEE ISGT Europe 2025): „€110000/MW/year for a CCGT regardless of the model used“.[^lut] Nejde o vládní ani oficiální odhad, ale o modelový výpočet pro finský trh. Autoři v témže abstraktu porovnávají náklady s hodnotou nedodané energie („clearly lower, at around €31.6 million per year“) a jejich otázka v názvu („Is a Capacity Remuneration Mechanism Worth the Cost?“) vyznívá vůči mechanismu skepticky.[^lut]

### [D5.]{.cid} „Německá vláda schválila cenový strop v aukcích na 244 tisíc eur za megawatt.“ {#d5}

**[Pravda]{.v .v-pravda}; mezitím jsou k dispozici i skutečné výsledky.** Strop 244 000 € na MW sníženého výkonu ročně platí.[^bnetza-gebot] Spolková síťová agentura ale 3. 11. 2026, tři týdny před vydáním článku, zveřejnila výsledky první aukce: „Der durchschnittliche mengengewichtete Zuschlagswert liegt mit 155.296 Euro je rMW pro Jahr deutlich unter dem Höchstpreis von 244.000 Euro.“[^bnetza-pm] Přijaté nabídky se pohybovaly od 129 551 do 189 970 €.[^bnetza-gebot] Skutečná německá cena je tedy o 41 % vyšší než horní hranice, se kterou článek počítá (110 000 €), a zároveň 64 % stropu. Aukce byla otevřená elektrárnám i bateriím.[^bnetza-pm]

### [D6.]{.cid} „Pokud by tedy kvůli rozvoji datacenter bylo nutné navýšit soutěžený objem o pět set megawattů, […] dodatečné náklady by se mohly pohybovat okolo 25 až 55 milionů eur ročně. Během patnácti let trvání podpory by tak spotřebitelé zaplatili v přepočtu deset až 21 miliard korun“ {#d6}

**[Aritmetika sedí s malou odchylkou; vstupy jsou předpoklady]{.v .v-smiseny}.** 500 MW × 50 000 € = 25 mil. €/rok; 500 MW × 110 000 € = 55 mil. €/rok; za 15 let 375–825 mil. €. Při kurzu ČNB 24,435 Kč/€ (27. 11. 2026)[^cnb] je to 9,2–20,2 mld. Kč (nominálně, bez diskontování), tedy o něco méně než 10–21 mld. Kč v článku. Článek k tomu sám dodává: „pokud tedy bude vysoutěžená cena odpovídat zahraniční praxi a nepřiblíží se německým stropům. V takovém případě by náklady byly ještě násobně vyšší.“[^dr] Při skutečném německém průměru by náklady byly 1,4krát vyšší než horní odhad článku (21 mld. Kč), při německém stropu 2,1krát vyšší (28,5 a 44,7 mld. Kč, viz tabulka). Citlivost na zvolenou cenu (vlastní hypotetický výpočet pro nákup 500 MW uznaného, tj. sníženého výkonu, stejná doba; jednotlivé ceny pocházejí z různých trhů a typů zdrojů):

::: {.naklady}

| Cena (€/MW/rok) | Odkud | Ročně | Za 15 let |
|---|---|---|---|
| 27 300 | Belgie, aukce 2025 (převážně stávající zdroje) | 334 mil. Kč | 5,0 mld. Kč |
| 50 000 | Belgie 2021, nejvyšší nabídka | 611 mil. Kč | 9,2 mld. Kč |
| 110 000 | finská modelová studie | 1 344 mil. Kč | 20,2 mld. Kč |
| 155 296 | Německo, skutečný průměr aukce 2026 (soutěžily elektrárny i úložiště) | 1 897 mil. Kč | 28,5 mld. Kč |
| 244 000 | Německo, strop | 2 981 mil. Kč | 44,7 mld. Kč |

:::

Pro představu o měřítku: celý český mechanismus má podle Komise odhadované náklady 3,1–6,2 mld. € (asi 75–150 mld. Kč).[^ec-sa][^oen-150] Výpočet článku je lineární (objem × cena). Ve skutečnosti může dodatečná poptávka zvýšit i cenu, kterou dostane celý vysoutěžený objem, což by náklady zvýšilo; pokud levnější zdroje nebo baterie udrží mezní cenu pod sazbou použitou v článku, může přírůstek nákladů vyjít nižší než v jeho odhadu. Česká aukce bude podle opatření MPO, kterým se mechanismus zavádí, určovat cenu „jako jednotná mezní cena pro všechny nabídky vybrané v příslušné kapacitní aukci“.[^mpo-oop] Původní verze textu počítala jen s belgickou cenou (25 mil. € ročně, „10 miliard Kč“ za 15 let); finská sazba a horní hranice 21 mld. Kč přibyly až v publikovaném článku.[^original]

### [D7.]{.cid} „Tyto roční výdaje jsou srovnatelné s rozpočtem Národního úřadu pro kybernetickou a informační bezpečnost“ {#d7}

**[Převážně pravda]{.v .v-prevazne}.** NÚKIB (kapitola 378 státního rozpočtu) vydal v roce 2025 691,0 mil. Kč[^mf-szu] a na rok 2026 má rozpočet 880 mil. Kč.[^lupa-nukib] Částka 25–55 mil. € je 611–1 344 mil. Kč, tedy 0,7–1,5násobek rozpočtu na rok 2026. Na dolní hranici srovnání sedí, na horní je velkorysé.

### [D8.]{.cid} Skrytý předpoklad: 500 MW odběru datacenter = 500 MW navíc v mechanismu, jejichž náklady ponesou běžní spotřebitelé {#d8}

**[Názor / prognóza]{.v .v-nazor}, zčásti doložený.** Článek tento krok nevysvětluje, a na něm přitom celý odhad stojí. Jde o dvě otázky: zda 500 MW odběru vyvolá potřebu 500 MW navíc vysoutěženého výkonu, a kdo náklady zaplatí. Článek píše, že „by tak spotřebitelé zaplatili“, v perexu mluví o prodražení „pro běžné spotřebitele“ a jinde o tom, že vše „nakonec doplatí běžní lidé“.[^dr]

- *Co pro něj mluví:* datacentrum odebírá téměř stále stejně, takže zvyšuje i špičku, podle které se výkon zajišťuje (úvaha tohoto rozboru). Nejsilnějším reálným dokladem je americký trh PJM: jeho nezávislý monitor spočítal, že poptávka datacenter zvýšila náklady kapacitního trhu za poslední čtyři aukce o 29,4 mld. USD, tedy 46,2 % všech kapacitních plateb.[^imm-jul] Monitor doporučuje datacentra z kapacitního trhu vyčlenit do samostatné aukce.[^imm-jul] Navíc tam efekt působil přes cenu celého objemu, ne jen přes přidané megawatty, takže lineární výpočet článku může náklady i podcenit.
- *Co proti němu mluví:* Irský regulátor CRU v prosinci 2025 rozhodl, že nová datacentra „will continue to be required to provide generation and/or storage capacity“ odpovídající jejich maximálnímu odběru a že musí nejméně 80 % roční spotřeby pokrýt z nových obnovitelných zdrojů v Irsku, na což mají šestiletou přechodnou lhůtu („a 6-year glide path“). Jde o podmínky připojení, které mohou přenos nákladů na ostatní omezit, ne o způsob rozúčtování kapacitních plateb.[^cru] Studie Duke University tvrdí, že velké odběry, které jsou ochotny krátce omezit spotřebu, lze připojit bez úměrného navýšení výkonu.[^dcd-duke] PJM je navíc trh v akutním nedostatku výkonu a jeho výsledky nelze bez dalšího přenést na český mechanismus (vlastní úvaha); monitor sám upozorňuje, že jeho čísla „are not forecasts or predictions of the outcome of any future BRA“ (budoucích aukcí).[^imm-jan]

## [6.]{.sn} Síť a velkoobchodní ceny

### [E1.]{.cid} „Již dnes výrazně roste distribuční složka ceny elektřiny kvůli nezbytným investicím do posílení rozvodné sítě.“ {#e1}

**[Převážně pravda]{.v .v-prevazne} pro rok 2024, od té doby mírný růst.** Samotná cena za distribuci na hladině nízkého napětí (průměr ČR) vzrostla podle ERÚ v roce 2024 o 31,6 % (z 1 516 na 1 996 Kč/MWh)[^eru-2024] a v roce 2025 podle Deníku o 3,6 % (na 2 068 Kč/MWh).[^denik-2025] Průměrnou cenu za distribuci pro rok 2026 se dohledat nepodařilo; celková regulovaná složka po převzetí podpory POZE státem klesla podle ERÚ o 15,1 %.[^businessinfo] Bez příspěvku na POZE (495 Kč/MWh v roce 2025)[^eru-zmena] vychází růst ostatních regulovaných položek asi o 3,3 % (2 277 → 2 352 Kč/MWh podle údajů ERÚ, vlastní výpočet). Investice jako důvod růstu ERÚ jmenuje: „Negativně se naopak projevuje potřeba investic související s připojováním nových zdrojů a celkovou transformací elektroenergetiky.“[^eru-2025-tz] Pro rok 2026 ERÚ mezi faktory, které regulované ceny zvyšují, uvádí „potřeba investic související s transformací energetiky a zajištěním bezpečnosti a spolehlivosti dodávek (do roku 2030 cca 187 mld. Kč)“.[^eru-2026-tk] Jaký podíl měly investice na skoku v roce 2024, rozbor neověřoval. (Článek netvrdí, že dnešní investice souvisejí s datacentry; ERÚ je spojuje hlavně s připojováním nových zdrojů.)

### [E2.]{.cid} „Jen loni investoval ČEPS 10,8 miliard korun do přenosové sítě a ČEZ 19 miliard korun do distribuční sítě.“ {#e2}

**[Převážně pravda]{.v .v-prevazne} v číslech, nepřesné v popisu.** 10,81 mld. Kč jsou investice „celé skupiny“ ČEPS, do níž od roku 2023 patří i plynárenské firmy NET4GAS a Gas Storage CZ, nejen investice do přenosové sítě.[^e15-ceps] ČEZ Distribuce v roce 2025 vynaložila 19,2 mld. Kč; peníze podle ČEZ „šly zejména do připojení zákaznických požadavků v oblasti obnovitelných zdrojů a nově i zařízení pro ukládání elektrické energie“.[^cez-19] Článek netvrdí, že tyto investice vyvolala datacentra; jde o ilustraci, kolik posilování sítě stojí. Ostatní distributoři (EG.D, PRE) v čísle nejsou.

### [E3.]{.cid} „Je pravděpodobné, že kvůli vysoké spotřebě datových center by musela být síť dále posílena, což by vyžadovalo další náklady.“ {#e3}

**[Názor / prognóza]{.v .v-nazor}, rozumný; kdo by náklady nesl, článek neřeší.** Kdo se připojuje, platí podle vyhlášky 16/2016 Sb. podíl na nákladech připojení, například 320 000 Kč za MW rezervovaného příkonu na úrovni přenosové soustavy, a nadstandardní připojení „v plné výši“.[^vyhl-16] Posílení sítě dál od místa připojení hradí provozovatel sítě a ERÚ potřebu investic uvádí mezi faktory, které regulované ceny zvyšují (E1).[^eru-2026-tk] ČEZ Distribuce k připojování datacenter uvádí, že „často“ vyžaduje „rozvoj či posílení distribuční soustavy v dané lokalitě na hladině velmi vysokého napětí“.[^forbes] Zastánce namítne opak. ERÚ uvádí: „Úhrady navyšuje také klesající odběr elektřiny ze sítě […]“;[^eru-2025-tz] velký nový odběr tedy může pevné náklady sítě rozložit na více megawatthodin a jednotkové ceny naopak snížit. Který efekt převáží, žádný dohledaný český zdroj nevyčíslil. Zkušenost z Virginie: tamní parlamentní kontrolní úřad JLARC v roce 2024 zjistil, že datacentra platí plné náklady na vlastní obsluhu, ale náklady na nové zdroje by se zčásti přenesly na ostatní zákazníky (podle zpravodajství Cardinal News; originální zprávu se stáhnout nepodařilo).[^cardinal]

### [E4.]{.cid} „Takzvaná závěrná elektrárna, […] je ta, která uspokojí poslední část poptávky. Její nabízená cena pak určuje výslednou cenu energie, a to i té z elektráren, které nabídly nižší cenu.“ {#e4}

**[Převážně pravda]{.v .v-prevazne}.** Na denním trhu OTE se od přelomu září a října 2025 obchoduje po čtvrthodinách[^ote-2025] a cena je v rámci jedné nabídkové zóny jednotná: popis evropského párovacího algoritmu uvádí, že „all submitted orders in the same bidding zone will necessarily be subjected to the same unique clearing price“.[^euphemia] Článek vynechává, že český trh je propojen s evropským, takže cenu často určuje zdroj nebo nabídka v zahraničí.[^oen-zaporne-2025]

### [E5.]{.cid} „Zvýšení poptávky tak bude nevyhnutelně znamenat, že závěrná elektrárna bude jiná a dražší, což zvýší cenu pro všechny.“ {#e5}

**[Zavádějící]{.v .v-zavadejici}: směr je správný, slovo „nevyhnutelně“ přehání.** Slovo „nevyhnutelně“ přibylo až v publikovaném článku. Už původní verze textu ale předpokládá, že vyšší poptávka změní závěrnou elektrárnu na dražší; výši dopadu označuje za nevyčíslitelnou: „Vyčíslit tento vliv je prakticky nemožné, neboť trh s elektřinou je velmi komplexní a propojený napříč Evropou, ale tlak na růst ceny je evidentní.“[^original] Že vyšší poptávka při jinak stejné nabídce zvyšuje cenu, odpovídá ekonomické teorii. V propojeném evropském trhu ale několik set MW závěrný zdroj změnit nemusí, protože cenu určuje nabídka a poptávka celého regionu (vlastní úvaha). Dohledané kvantifikované evropské odhady se týkají Irska a Finska. V Irsku spotřebovala datacentra v roce 2024 22 % měřené elektřiny:[^cso] modelová studie Seána Fearona (Autonomní univerzita v Barceloně) z května 2026 odhaduje, že průměrná domácnost „may have paid an estimated €360 in additional electricity costs between 2015-2023“ kvůli tlaku datacenter na velkoobchodní ceny. Studii si podle Friends of the Earth Ireland objednala tato organizace spolu s Beyond Fossil Fuels.[^fearon][^foe-ie] Pro Finsko odhaduje analýza banky Nordea ze 7. 10. 2026, že datacentra se spotřebou „about 11 TWh of electricity a year, or 13% of Finland's electricity consumption“ by zvýšila průměrnou velkoobchodní cenu oproti průměru 48,4 €/MWh za září 2023 až srpen 2026 podle modelového scénáře o 20–53 %; v nejpravděpodobnějším scénáři „rises about 31% from today's level“.[^nordea] Oba trhy se od českého liší (Irsko je silně závislé na plynu, podíl datacenter je tam mnohem vyšší), takže výsledky nelze přímo přenést. Další zahraniční doklady ukazují souvislost, ne příčinu, a podporují spíš autora: Banca d'Italia (červen 2026) píše „Without making causal claims, we document that electricity demand associated with highly concentrated data-centre clusters is already correlated with upward pressure on local electricity prices, an effect that is likely to be understated in more aggregate national or global statistics“.[^bdi] Agentura Bloomberg podle PolitiFactu zjistila u amerických uzlů v blízkosti datacenter nárůst velkoobchodních cen „as much as 267%“; jde o korelaci a o americké lokální (uzlové) ceny.[^politifact]

### [E6.]{.cid} „V posledních letech rostl počet hodin, ve kterých zdroje s nízkými provozními náklady, jako OZE či jádro, byly schopné uspokojit poptávku. […] Díky tomu jsme mohli pozorovat rostoucí počet hodin, kdy byla spotová cena elektřiny blízká nule nebo dokonce záporná.“ {#e6}

**[Pravda]{.v .v-pravda} do roku 2025; v roce 2026 trend oslabil.** ČTK uvádí 119 hodin se zápornou cenou v roce 2020 a 134 v roce 2023, ale text si odporuje: z údaje „meziročně o 126 hodin více“ vychází pro rok 2022 osm hodin, zatímco jiný odstavec uvádí pro rok 2022 33 hodin a pro rok 2023 („loni“) jen osm.[^ctk-zaporne] V roce 2025 bylo záporných hodin 322 (392 včetně nulových).[^oen-zaporne-2025] OTE uvádí hodin s cenou pod 5 €/MWh 531 v roce 2024 a 561 v roce 2025.[^ote-2025] Od ledna do září 2026 bylo záporných hodin 278, „meziročně o 11,7 % méně“.[^oen-zaporne-2026] Zdroje růst připisují hlavně fotovoltaice a propojení trhů,[^oen-zaporne-2025] jádro jako příčinu neuvádějí.

### [E7.]{.cid} „Tento trend by se však kvůli datovým centrům mohl zastavit či zvrátit, což by byla sice dobrá zpráva pro energetické společnosti, velmi špatná ale pro spotřebitele.“ {#e7}

**[Názor / prognóza]{.v .v-nazor}.** Od ledna do září 2026 počet záporných hodin meziročně klesl. Podle oEnergetice záporné ceny „rychle odezněly s obecně rostoucími cenami elektřiny“; zdroj samostatný vliv datacenter nevyčísluje.[^oen-zaporne-2026] Zastánce datacenter namítne, že odběr v poledních hodinách přebytků snižuje omezování výroby z obnovitelných zdrojů; OTE vidí v záporných cenách příležitost pro „akumulace nebo řízení spotřeby“,[^ote-zaporne] což se ovšem týká datacenter jen tehdy, pokud spotřebu skutečně řídí podle cen. Kritik namítne, že v zimních večerech, kdy cenu určuje plyn, stálý odběr cenu zvyšuje.

### [E8.]{.cid} „Útokem na peněženky Čechů tak není zelená politika, nýbrž výstavba datacenter poháněných plynovými elektrárnami.“ {#e8}

**[Názor]{.v .v-nazor}.** Článek nemíní přímé napájení z konkrétní plynové elektrárny, ale to, že dodatečnou potřebu výkonu v soustavě pokryjí hlavně nové plynové zdroje. Pro to mluví zaměření kapacitního mechanismu (C5). Je ale třeba rozlišit základní a dodatečnou potřebu: základní potřebu nových řiditelných zdrojů ČEPS spočítal ještě bez datacenter (B5, B8), takže plynové zdroje se budou stavět i bez nich; o kolik by ji datacentra zvýšila, nikdo nevyčíslil. K tomu, že útokem na peněženky „není zelená politika“: od roku 2026 hradí podporu podporovaných zdrojů energie (POZE: obnovitelné zdroje, kombinovaná výroba elektřiny a tepla a druhotné zdroje[^eru-poze]) stát, proto regulovaná složka pro domácnosti klesla o 15,1 %.[^businessinfo] Peníze ale nezmizely, jen se přesunuly do státního rozpočtu: ERÚ odhaduje celkové výdaje na POZE v roce 2026 na „cca 41,7 mld. Kč“; 24,6 mld. Kč z nich vláda vyčlenila už dříve;[^eru-2026-tk] změnovým výměrem z prosince 2025 pak ERÚ promítl rozhodnutí vlády, „čímž plně přenesla financování POZE na stát“,[^eru-zmena] tedy i zbylých asi 17,1 mld. Kč (41,7 − 24,6; vlastní výpočet). Celý stávající systém podpory je tedy řádově dražší než hypotetický dodatečný náklad, který článek připisuje datacentrům (0,6–1,3 mld. Kč ročně, D6); jde ale o různě vymezené výdaje, takže srovnání ukazuje jen řád. A investice ČEZ Distribuce v roce 2025 šly hlavně na připojení obnovitelných zdrojů a baterií (E2). Obě strany tu mají argument.

## [7.]{.sn} Závěr článku: suverenita a rizika AI

### [F1.]{.cid} „Výsledkem nebude nic jiného než prodražení elektrické energie pro běžné spotřebitele.“ {#f1}

**[Názor / prognóza]{.v .v-nazor}; jistota není podložena.** Mezinárodní energetická agentura v roce 2026 píše, že „if the right mix of policies and infrastructure investment are in place, increases in electricity demand do not necessarily raise prices. However, data centres can create special challenges for electricity affordability […]“.[^iea-2026] Zda čeští spotřebitelé zaplatí víc, závisí na tom, kolik projektů vznikne (A1–A5), jak se rozpočítají náklady (D1, E3) a zda datacentra přinesou vlastní zdroje nebo flexibilitu (D8). Článek tyto proměnné nerozebírá. Americký PJM ukazuje, že riziko je reálné; Irsko ukazuje, že regulace může po datacentrech požadovat, aby zajistila výrobní nebo akumulační kapacitu.

### [F2.]{.cid} „V kontextu dopadů na energetiku a s rostoucími varovnými signály ohledně rizik cvičení ještě silnějších modelů může být zodpovědnější tato datová centra vůbec nepostavit.“ {#f2}

**[Existence varovných signálů je doložená, doporučení je názor]{.v .v-smiseny}.** Článek neuvádí, o jaké signály jde. Nejvýznamnějším souhrnem je mezinárodní zpráva o bezpečnosti AI z roku 2026 (International AI Safety Report), na které se podílelo přes 100 odborníků. Ta mimo jiné uvádí: „More evidence has emerged of AI systems being used in real-world cyberattacks.“ O pokroku ve vědeckých schopnostech AI píše: „Advances in AI’s scientific capabilities have heightened concerns about misuse in biological weapons development.“[^iasr] Zároveň ale „does not endorse any particular policy or regulatory approach“ a uvádí, že „There is substantial uncertainty about how fast future progress will be“ a že „experts disagree“, zda vývojáři dokážou vyvíjet výkonnější systémy efektivnějším využitím zdrojů.[^iasr] Jinak k věci přistupuje Evropská unie, která rizika AI reguluje, ale AI gigafactories zároveň podporuje jako infrastrukturu „dedicated to the development and training of next-generation AI models“,[^ec-giga] i česká vláda (A7). Spor o rizika AI je jiná otázka než cena elektřiny; článek je v závěru spojuje.

### [F3.]{.cid} „Postavit menší množství serverů, kde by byly provozovány veřejnosti dostupné modely na suverénní infrastruktuře pro potřeby státu, aby naše citlivá data nebyla odesílána americkým technologickým megakorporacím, může být v současné geopolitické situaci nezbytné.“ {#f3}

**[Fakticky podložená premisa, doporučení je názor]{.v .v-smiseny}.** Americký zákon CLOUD Act (18 U.S.C. § 2713) ukládá americkým poskytovatelům na základě amerického soudního nebo úředního příkazu uchovat či vydat data, která mají v držení, „regardless of whether such communication, record, or other information is located within or outside of the United States“.[^cloud] Obava je tedy právně podložená. K tomu, zda by stačila datová centra „s příkonem několika desítek megawattů“, viz A7.

## [8.]{.sn} Co článek nezmiňuje

::::: {.strany}

::: {.strana}

**Argumenty, které by doplnil zastánce datacenter:**

- ČEPS významný dopad žádostí datacenter na přenosovou soustavu nečeká (B8).[^forbes]
- Podle IEA se datacentra mají na růstu spotřeby elektřiny v EU do roku 2030 podílet asi 10 %. IEA mezi další příčiny růstu řadí elektrifikaci vytápění a dopravy, oživení průmyslové výroby a v části Evropy také vyšší potřebu chlazení.[^iea-eu]
- Irsko podmiňuje připojení nových datacenter zajištěním výrobní nebo akumulační kapacity v areálu nebo jeho blízkosti.[^cru]
- Velký nový odběr rozkládá pevné náklady sítě na více megawatthodin; ERÚ naopak uvádí, že klesající odběr ze sítě úhrady zvyšuje (E3).[^eru-2025-tz]
- Technologické firmy podle IEA uzavřely v roce 2025 asi 40 % všech firemních smluv o nákupu elektřiny z obnovitelných zdrojů.[^iea-2026]
- Stát se zavázal využívat část kapacity projektu, pokud bude vybrán jako AI gigafactory (A7).[^mpo-giga]
- Odpadní teplo lze využít k vytápění; v Česku jde ale zatím o jednotlivé pilotní instalace.[^lupa-teplo]
- Podporu POZE (asi 41,7 mld. Kč v roce 2026) hradí od letoška stát, tedy daňoví poplatníci; je řádově vyšší než dodatečné náklady, které článek připisuje datacentrům (E8).[^eru-2026-tk][^eru-zmena]

:::

::: {.strana}

**Argumenty, které by doplnil kritik datacenter:**

- V Irsku spotřebovala datacentra v roce 2024 22 % měřené elektřiny (2015: 5 %).[^cso]
- Dublin a Amsterdam musely nové projekty kvůli síti pozastavit; v evropských uzlech se na připojení čeká v průměru sedm až deset let.[^iea-eu]
- Na americkém trhu PJM zvýšila poptávka datacenter náklady kapacitního trhu o 29,4 mld. USD (46,2 %), které nesou všichni odběratelé, tedy i ostatní zákazníci (D8).[^imm-jul]
- Průměrná cena v první německé aukci (155 296 € za MW sníženého výkonu ročně) je vyšší než horní sazba použitá ve výpočtu článku (110 000 €/MW/rok). Článek uvádí německý strop 244 000 € za MW sníženého výkonu ročně jako možnost vyšších nákladů (D5, D6).[^bnetza-pm]
- MPO podle Forbesu „žádnou analýzou“ vývoje datacenter do roku 2030 nedisponuje.[^forbes]
- V extrémním počasí vychází potřeba nových zdrojů v roce 2035 na 3 500–4 100 MW, ne 1 600–1 900 MW (B5).[^maf]

:::

:::::

## Souhrnná tabulka verdiktů

::: {.verdikty}

| # | Tvrzení (zkráceně) | Verdikt |
|---|---|---|
| [A1](#a1) | Plány na stovky MW | [Převážně pravda]{.v .v-prevazne} |
| [A2](#a2) | Ralsko 86 MW + Prague Gateway 126 MW | [Nepravda]{.v .v-nepravda} |
| [A3](#a3) | CRA 100% vlastní Cordiant | [Převážně pravda]{.v .v-prevazne} |
| [A4](#a4) | „druhá Ostrava“ | [Převážně pravda podmíněně; vstup 212 MW neplatí]{.v .v-smiseny} |
| [A5](#a5) | 500 MW realistických | [Názor / prognóza]{.v .v-nazor} |
| [A6](#a6) | Datacentra čistě k tréninku | [Nelze ověřit]{.v .v-nelze} |
| [A7](#a7) | Státu stačí desítky MW | [Názor]{.v .v-nazor} |
| [B1](#b1) | Spotřeba poroste strmě | [Názor / prognóza]{.v .v-nazor} |
| [B2](#b2) | Uhlí vyrábí přes třetinu | [Pravda]{.v .v-pravda} |
| [B3](#b3) | Nemáme plán náhrady uhlí | [Zavádějící]{.v .v-zavadejici} |
| [B4](#b4) | ČEPS: 72 → 80 TWh do 2030 | [Zavádějící (ve zprávě tato čísla nejsou)]{.v .v-zavadejici} |
| [B5](#b5) | Potřeba 1 600–1 900 MW v 2035 | [Pravda]{.v .v-pravda} |
| [B6](#b6) | Až dvojnásobek Počerad | [Převážně pravda]{.v .v-prevazne} |
| [B7](#b7) | Desítky hodin nedostatku ročně | [Zavádějící]{.v .v-zavadejici} |
| [B8](#b8) | ČEPS nezohledňuje datacentra | [Převážně pravda]{.v .v-prevazne} |
| [B9](#b9) | Síť není připravená | [Názor / prognóza]{.v .v-nazor} |
| [C1](#c1) | Vítr a slunce lze instalovat rychle | [Převážně pravda (v kontextu)]{.v .v-prevazne} |
| [C2](#c2) | Odpor proti větru roste | [Pravda]{.v .v-pravda} |
| [C3](#c3) | Vítr vyrábí nejvíc v zimě | [Převážně pravda]{.v .v-prevazne} |
| [C4](#c4) | Jádro ne v krátkém a středním horizontu | [Názor / prognóza]{.v .v-nazor} |
| [C5](#c5) | Vše směřuje k plynu | [Názor / prognóza]{.v .v-nazor} |
| [C6](#c6) | Vláda zavádí kapacitní mechanismy | [Převážně pravda]{.v .v-prevazne} |
| [D1](#d1) | Komise „nyní posuzuje“; platí spotřebitelé v distribuční složce | [Nepravda (schváleno) / pravda (platí spotřebitelé) / formálně nepřesné (distribuční složka)]{.v .v-smiseny} |
| [D2](#d2) | Aukce 10 let, podpora 15 let | [Převážně pravda]{.v .v-prevazne} |
| [D3](#d3) | Flémalle ~50 tis. €/MW instalovaného výkonu | [Nelze přesně ověřit (řádově pravděpodobně sedí)]{.v .v-nelze} |
| [D4](#d4) | Finská studie 110 tis. € | [Převážně pravda]{.v .v-prevazne} |
| [D5](#d5) | Německý strop 244 tis. € | [Pravda]{.v .v-pravda} |
| [D6](#d6) | 10–21 mld. Kč za 15 let | [Aritmetika sedí s malou odchylkou (9,2–20,2)]{.v .v-smiseny} |
| [D7](#d7) | Srovnatelné s rozpočtem NÚKIB | [Převážně pravda]{.v .v-prevazne} |
| [D8](#d8) | 500 MW odběru = 500 MW navíc placených spotřebiteli | [Názor / prognóza]{.v .v-nazor} |
| [E1](#e1) | Distribuční složka výrazně roste | [Převážně pravda (skok 2024, poté mírně)]{.v .v-prevazne} |
| [E2](#e2) | ČEPS 10,8 mld., ČEZ 19 mld. | [Převážně pravda]{.v .v-prevazne} |
| [E3](#e3) | Síť bude třeba dál posílit | [Názor / prognóza]{.v .v-nazor} |
| [E4](#e4) | Cenu určuje závěrná elektrárna | [Převážně pravda]{.v .v-prevazne} |
| [E5](#e5) | Vyšší poptávka „nevyhnutelně“ zvýší cenu | [Zavádějící]{.v .v-zavadejici} |
| [E6](#e6) | Přibývá hodin s nulovou či zápornou cenou | [Pravda (do 2025)]{.v .v-pravda} |
| [E7](#e7) | Datacentra trend zvrátí | [Názor / prognóza]{.v .v-nazor} |
| [E8](#e8) | Útokem na peněženky jsou datacentra, ne zelená politika | [Názor]{.v .v-nazor} |
| [F1](#f1) | Výsledkem nebude nic jiného než zdražení | [Názor / prognóza]{.v .v-nazor} |
| [F2](#f2) | Tréninková datacentra raději nestavět | [Signály doloženy, doporučení názor]{.v .v-smiseny} |
| [F3](#f3) | Suverenita dat vůči US firmám | [Premisa doložena, doporučení názor]{.v .v-smiseny} |

:::

## Zdroje

Odkazy z původní verze byly otevřeny 27. 11. 2026, odkazy doplněné při opravě 29. 11. 2026.

[^original]: Ondřej Altman: „Energetika datových center“, nepublikovaná původní verze článku se seznamem 23 zdrojů, poskytnutá autorem po vydání rozboru (1. 12. 2026).
[^irozhlas-ralsko]: Jana Pavlíčková: [Spotřeba jako Liberec. V Ralsku může vzniknout datové centrum pro rozvoj AI s obřím odběrem energie](https://www.irozhlas.cz/zpravy-domov/spotreba-jako-liberec-v-ralsku-muze-vzniknout-datove-centrum-pro-rozvoj-ai-s_2609291759_neb), iROZHLAS, 29. 9. 2026. „V případě Ralska by mělo jít o spotřebu 86 gigawattů ročně, což odpovídá odběru města o velikosti Liberce nebo Ústí nad Labem.“
[^ctk-cra]: [České Radiokomunikace se uchází o projekt evropské AI gigafactory](https://www.ceskenoviny.cz/zpravy/ceske-radiokomunikace-se-uchazi-o-projekt-evropske-ai-gigafactory/2688965), ČTK (ČeskéNoviny.cz), 20. 6. 2025. „Má plánovanou kapacitu 2500 serverových racků a příkon 26 megawattů. Ten je možné dále navýšit až na požadovaných 100 megawattů.“
[^engie]: [Mission accomplie, la centrale ENGIE de Flémalle est désormais prête à supporter le réseau](https://corporate.engie.be/fr/presse/mission-accomplie-la-centrale-engie-de-flemalle-est-desormais-prete-a-supporter-le-reseau), ENGIE Belgium, 20. 11. 2025. „Elle a représenté un investissement de 650 millions d’euros“.
[^oen-khnp]: [KHNP uklidňuje: Harmonogram Dukovan zůstává beze změny, stavba má začít v roce 2029](https://oenergetice.cz/jaderne-elektrarny/khnp-uklidnuje-harmonogram-dukovan-zustava-beze-zmeny-stavba-ma-zacit-v-roce-2029), oEnergetice.cz (ČTK), 3. 11. 2026. „KHNP ve čtvrtek oznámila ukončení neúspěšných jednání o smlouvě na stavební práce s konsorciem korejských firem Daewoo Engineering & Construction a Doosan Enerbility.“
[^mpo-oop]: [Opatření obecné povahy, kterým se zavádí kapacitní mechanismus](https://mpo.gov.cz/assets/cz/rozcestnik/uredni-deska/opatreni-obecne-povahy/2026/8/Opatreni-obecne-povahy-_plne-zneni_.pdf), MPO, č. j. MPO 96486/2026, 6. 8. 2026, část D bod 14. „Jednotková cena kapacity se určí jako jednotná mezní cena pro všechny nabídky vybrané v příslušné kapacitní aukci.“
[^nordea]: Juho Kostiainen: [Finland: Scenarios for the impact of datacentres on electricity prices](https://corporate.nordea.com/api/research/item/104576.pdf?embedded=true), Nordea, 7. 10. 2026. Scénáře A–F: průměrná cena 57,8–73,8 €/MWh oproti 48,4 €/MWh.
[^dr]: Ondřej Altman: [Výstavba datacenter je útokem na peněženky Čechů](https://denikreferendum.cz/clanek/239648-vystavba-datacenter-je-utokem-na-penezenky-cechu), Deník Referendum, 27. 11. 2026, 12.32.
[^forbes]: Jan Strouhal: [Datacentra místo oceláren. Jak svatyně AI dopadají na českou energetiku](https://forbes.cz/datacentra-misto-ocelaren-jak-svatyne-ai-dopadaji-na-ceskou-energetiku/), Forbes Česko, 16. 9. 2026.
[^cra-pr]: [CRA has begun construction of Prague Gateway DC – the largest data centre in the region](https://www.cra.cz/files/clanky_upld/press-release-start-building-prague-gateway-dc-08-09-2025.pdf), České Radiokomunikace, tisková zpráva, 8. 9. 2025. „A 26 MW power supply is provided for the data centre.“ „[…] for training language AI models.“
[^e15-gi21]: [V Česku vznikne další obří datacentrum pro AI](https://www.e15.cz/byznys/v-cesku-vznikne-dalsi-obri-datacentrum-pro-ai-prazska-firma-jedno-chysta-i-ve-finsku-vedle-googlu-1427033), e15, 4. 9. 2025. „Vzniknout by měl komplex s kapacitou 20 megawattů.“
[^e15-ralsko]: Jan Sedlák: [Planý poplach. Obří AI datacentrum v Ralsku nevznikne, investor spekulativní projekt ruší](https://www.e15.cz/byznys/plany-poplach-obri-ai-datacentrum-v-ralsku-nevznikne-investor-spekulativni-projekt-rusi-1436163), e15, 7. 10. 2026.
[^lupa-giga]: Jan Sedlák: [Česko chce do nejvyšší ligy. Chystaná AI gigatovárna zvládne až 100 MW, investor je na značkách](https://www.lupa.cz/clanky/cesko-chce-do-nejvyssi-ligy-chystana-ai-gigatovarna-zvladne-az-100-mw-investor-je-na-znackach/), Lupa.cz, 23. 7. 2025. „CRA samy chtějí rozjet datacentrum s výkonem 26 MW. V případě schválení gigafactory se lze dostat na 77 MW, ale lze jít až na 100 MW.“
[^corilis]: [Interim Report for the six months ended 30 September 2026](https://wp-cordiantdigitaltrust-2022.lon1.cdn.digitaloceanspaces.com/media/2026/11/CORILIS-INTERIM-2026-PROOF-07-1.pdf), Corilis Digital Infrastructure Limited, 24. 11. 2026, s. 20 souboru PDF. „The site now has 50MW of secured utility power from two separate grid connections.“ „Alternatively, with the second connection held as back-up, 22MW is fully redundant (2N)“, „Construction began in September 2026“, „CRA is investigating expanding site power to over 100MW over the next few years.“
[^corilis-2025]: [Europe’s AI Future: CRA selected by Czech Government to promote the Prague Gateway site as a European AI Gigafactory](https://www.corilisdigital.com/europes-ai-future-cra-selected-by-czech-government-to-promote-the-prague-gateway-site-as-a-european-ai-gigafactory/), Cordiant Digital Infrastructure (dnes Corilis), 26. 6. 2025. „The partnership is exploring the expansion of CRA’s existing Prague Gateway data centre project, to a 100MW facility“.
[^cra-kavalirek]: [Jan Kavalírek posiluje tým CRA, zastřeší koordinaci projektu AI Gigafactory](https://www.cra.cz/tiskove-centrum/ostatni/jan-kavalirek-posiluje-tym-cra-zastresi-koordinaci-projektu-ai-gigafactory), České Radiokomunikace, tisková zpráva, 8. 4. 2026.
[^novinky-mastnik]: Martin Procházka: [Šéf Českých Radiokomunikací: Zájem o AI datacentra je obří, otevřeme největší v Česku](https://www.novinky.cz/clanek/ekonomika-sef-ceskych-radiokomunikaci-zajem-o-ai-datacentra-je-obri-otevreme-nejvetsi-v-cesku-40569400), Novinky.cz, 27. 3. 2026 (rozhovor s Milošem Mastníkem). „Pro splnění podmínek gigafactory potřebujeme minimálně padesát a ke konci už i sto megawattů.“
[^itbiz-ctk]: [České Radiokomunikace začaly nabízet kapacitu svých center pro AI služby](https://www.itbiz.cz/ceske-radiokomunikace-zacaly-nabizet-kapacitu-svych-center-pro-ai-sluzby/), ITBiz.cz (zpráva ČTK), 15. 1. 2026. „Zajištěný příkon centra je v současnosti 26 megawattů s tím, že firma podala žádost na dalších 100 megawattů.“
[^denik-pgdc]: [Prague Gateway DC v Praze-Zbraslavi má stát dvě miliardy. Skanska zahajuje práce](https://prazsky.denik.cz/zpravy-region/prague-gateway-dc-v-praze-zbraslavi-ma-stat-dve-miliardy-skanska-zahajuje-prace/), Pražský deník, 24. 8. 2026, autor ČTK. „V současnosti má zajištěný příkon 26 megawattů s tím, že firma podala žádost na dalších 100 megawattů.“
[^pg-web]: [Prague Gateway DC](https://www.praguegateway.com/), web projektu, stav 29. 11. 2026. „50 MW of power capacity“.
[^cenia-ralsko]: [„AI Data Center Ralsko“ – ukončení zjišťovacího řízení k oznámení záměru podle zákona o posuzování vlivů na životní prostředí bez vydání závěru zjišťovacího řízení](https://portal.cenia.cz/eiasea/detail/EIA_LBK902?lang=cs), Krajský úřad Libereckého kraje, 30. 9. 2026 (Informační systém EIA, záměr LBK902). „dne 29. 9. 2026 obdržel od spol. Valbek, spol. s r.o., IČO 48266230, zastupující na základě plné moci oznamovatele záměru - RALSKO AI CAMPUS s.r.o., IČ: 117 11 311, žádost o ukončení zjišťovacího řízení“.
[^macquarie]: [Macquarie agrees sale of České Radiokomunikace to Cordiant Digital Infrastructure](https://www.macquarie.com/be/en/about/news/2021/macquarie-agrees-sale-of-ceske-radiokomunikace-to-cordiant-digital-infrastructure.html), Macquarie, 4. 5. 2021.
[^lupa-zbraslav]: [Na Zbraslavi začala stavba největšího datacentra u nás. A další se chystá v severních Čechách](https://www.lupa.cz/clanky/na-zbraslavi-zacala-stavba-nejvetsiho-datacentra-u-nas-a-dalsi-se-chysta-v-severnich-cechach/), Lupa.cz, září 2025. „Vytvořena pro to byla samostatná firma CRA Prague Gateway DC.“
[^mei-ostrava]: [Statutární město Ostrava – sestavení MEI 2020](https://fajnova.cz/wp-content/uploads/2022/02/MEI_2020_Ostrava.pdf) (monitorovací emisní inventura), tabulky 7–10, řádek „Elektřina“ (městský majetek 37 044 MWh, terciární sektor 407 626 MWh, domácnosti 259 342 MWh, veřejné osvětlení 17 278 MWh).
[^eru-2025]: [Roční zpráva o provozu elektrizační soustavy České republiky 2025](https://eru.gov.cz/sites/default/files/obsah/prilohy/eruelektro2025.pdf), ERÚ, 2026. „Tuzemská brutto spotřeba elektřiny za rok 2025 se zvýšila na hodnotu 68,7 TWh“; „Celková výroba elektřiny brutto v roce 2025 dosáhla hodnoty 76,4 TWh“; hnědé uhlí 25 231,5 GWh, černé uhlí 1 132,3 GWh; tab. 6 instalovaný výkon; tab. 3.1 měsíční výroba.
[^cordiant]: [Cordiant Digital Infrastructure Limited, Annual Report for the year ended 31 March 2026](https://wp-cordiantdigitaltrust-2022.s3.eu-west-2.amazonaws.com/media/2026/06/CORDIANT-AR-PROOF-09-18.06.26-FINAL.pdf), červen 2026. Seznam dceřiných společností, oddíl „Held indirectly“: České Radiokomunikace a.s., Czech Republic, 100 % (2026 i 2025); „Cordiant Digital Infrastructure Limited (the Company; LSE ticker: CORD) was incorporated and registered in Guernsey on 4 January 2021“.
[^denik-ostrava]: Břetislav Lapisz: [Spotřeba elektřiny: V ČR stagnuje, v Ostravě stoupá](https://www.denik.cz/ekonomika/spotrebaelektrina20080208/), Deník.cz, 8. 2. 2008. „Rekordní spotřebu elektřiny 1,636 miliardy kilowatthodin dodali loni energetici odběratelům v Ostravě.“ Nezapočtena je spotřeba ArcelorMittal Ostrava, „která si svou spotřebu prakticky sama pokrývá vlastní výrobou“.
[^ed-prilepek]: [Místo 5 radních jen tři. Přílepek zúží vedení energetického regulátora](https://ekonomickydenik.cz/misto-peti-radnich-tri-eru-prilepek/), Ekonomický deník, 2026.
[^ed-chovani]: [„Teď tu pračku nezapínej.“ Jak nový model podpory energetiky změní chování Čechů](https://ekonomickydenik.cz/kapacitni-mechanismy-zmeni-chovani-cechu/), Ekonomický deník, 2026 (citace pravidel Evropské komise pro státní podporu).
[^oen-eru]: [ERÚ varuje před kapacitními mechanismy. Očekává extrémní dopad na průmysl](https://oenergetice.cz/trh-s-elektrinou/eru-varuje-pred-extremnimi-dopady-plateb-za-kapacitni-mechanismy-nejvice-je-odskace-prumysl), oEnergetice.cz, 19. 11. 2026. „Účastníci trhu musí podle ní uhradit nejméně 90 % nákladů v intervalech, které odpovídají 1 až 5 % nejvyšších cen na denním trhu v příslušném roce.“
[^eru-2024]: [Cenová rozhodnutí ERÚ pro elektroenergetiku a plynárenství na rok 2024](https://eru.gov.cz/sites/default/files/obsah/prilohy/tkceny2024prezentace.pdf), ERÚ, prezentace z tiskové konference 30. 11. 2023. Tabulka „MEZIROČNÍ ZMĚNY V REGULOVANÉ SLOŽCE ELEKTŘINY NA HLADINĚ NÍZKÉHO NAPĚTÍ 2023/2024 – PRŮMĚR ČR“: „Cena za distribuci elektřiny 1516,30 1995,79 +31,6 %“.
[^denik-2025]: Jiří Janda: [Elektřina a plyn trochu zlevní. Domácnosti mohou ušetřit až osm tisíc](https://www.denik.cz/cesko/ceny-elektriny-a-plynu-2025/), Deník.cz, 29. 11. 2024. Tabulka uvádí cenu za distribuci elektřiny 1 995,79 Kč/MWh v roce 2024 a 2 068,02 Kč/MWh v roce 2025 (+3,6 %).
[^eru-zmena]: [ERÚ vydal změnový cenový výměr, kterým upravuje regulované ceny elektřiny na rok 2026](https://eru.gov.cz/sites/default/files/obsah/prilohy/20251229tzzmenovycenovyvymer.docx), tisková zpráva ERÚ, 29. 12. 2025. „Příspěvek na POZE v případě domácností dosahoval výše 495 Kč/MWh (bez DPH)“.
[^eru-2025-tz]: [ERÚ zveřejnil regulované složky cen elektřiny a plynu na rok 2025](https://eru.gov.cz/sites/default/files/obsah/prilohy/20241129tzcenovarozhonutieru2025.pdf), tisková zpráva ERÚ, 29. 11. 2024.
[^eru-2026-tk]: [Cenové výměry ERÚ na rok 2026 pro elektroenergetiku a plynárenství](https://eru.gov.cz/sites/default/files/obsah/prilohy/tkceny2026.pdf), ERÚ, prezentace z tiskové konference 28. 11. 2025. Snímek o vlivech na regulované složky elektřiny (187 mld. Kč) a snímek o průměrných regulovaných cenách, pokud stát převezme celé financování POZE: „Celkové výdaje na POZE v roce 2026 odhadujeme na cca 41,7 mld. Kč.“; „Dosud vláda vyčlenila dotaci ze státního rozpočtu 24,6 mld. Kč.“
[^euphemia]: [EUPHEMIA Public Description: Single Price Coupling Algorithm](https://www.nemo-committee.eu/assets/files/euphemia-public-description.pdf), NEMO Committee, 18. 12. 2025, oddíl 4.2.
[^lupa-4dc]: Jan Sedlák: [V ČR vznikají čtyři velká datacentra pro AI, staví se v Mostě či atomovém krytu. A Rusové rozjeli vývoj v Praze](https://www.lupa.cz/clanky/v-cr-vznikaji-ctyri-velka-datacentra-pro-ai-stavi-se-v-moste-ci-atomovem-krytu-a-rusove-rozjeli-vyvoj-v-praze/), Lupa.cz, 25. 11. 2025. „Dohromady tedy půjde o skoro 50 megawatt.“ (Most); „Na začátek se počítá s kapacitou čtyři megawatty […], na konci může jíž až o 25 megawatt“ (sic). (Kanice); „Dohromady by mohla dosáhnout na hodnotu mezi 100 až 200 megawatty.“
[^ceps-zp]: [Zdrojová přiměřenost](https://www.ceps.cz/cs/zdrojova-primerenost), ČEPS (nejnovější zpráva MAF je MAF CZ 2023).
[^ceps-ap]: [Analýza potřebnosti zdrojů](https://www.ceps.cz/cs/analyza-potrebnosti-zdroju), ČEPS.
[^kuuk-iris]: [Rozhodnutí – závěr zjišťovacího řízení doručovaný veřejnou vyhláškou](https://portal.cenia.cz/eiasea/download/RUlBX1VMSzEzNDBfemppc3RvdmFjaURPQ18xNjI0NDI3NjM4Njg1MTQyNTk1NC5wZGY/ULK1340_zjistovaci.pdf), k záměru „IRIS – Institute of Research and Informative Systems“ (kód záměru ULK1340), Krajský úřad Ústeckého kraje, 3. 11. 2025.
[^masterdc]: [MasterDC přináší do Česka první AI datacentrum](https://www.master.cz/), MasterDC (titulní stránka, bez data).
[^eru-poze]: [Vyrábím energii z podporovaných zdrojů energie, jaké klíčové právní předpisy se mě týkají?](https://eru.gov.cz/pokud-vyrabim-nebo-chci-vyrabet-elektrinu-z-podporovanych-zdroju-energie-dale-jen-poze-jake-pravni), ERÚ, aktualizováno 12. 12. 2025 (zákon č. 165/2012 Sb. upravuje podporu elektřiny z obnovitelných zdrojů, „kombinované výroby elektřiny a tepla a druhotných energetických zdrojů“).
[^oen-2018]: [Spotřeba elektřiny v ČR loni vzrostla na rekordních 73,9 TWh](https://oenergetice.cz/energetika-v-cr/spotreba-elektriny-v-cr-loni-vzrostla-na-rekordnich-739-twh), oEnergetice.cz (článek z roku 2019 o datech za rok 2018; v záhlaví stránky se zobrazuje aktuální datum). Tabulka v článku končí rokem 2018 (výroba 88,00 TWh, spotřeba 73,94 TWh).
[^ctk-giga]: [Vláda schválila projekt podpory vybudování AI Gigafactory v Česku](https://www.ceskenoviny.cz/zpravy/2841914), ČTK, 22. 6. 2026. „vývoj, trénink a provoz nejpokročilejších systémů umělé inteligence“.
[^mpo-giga]: [Vláda podpořila zapojení Česka do evropské soutěže o AI Gigafactory](https://www.businessinfo.cz/clanky/vlada-podporila-zapojeni-ceska-do-evropske-souteze-o-ai-gigafactory/), MPO / BusinessInfo.cz, 22. 6. 2026. „Stát ji bude moci využívat například pro digitalizaci veřejné správy, bezpečné zpracování citlivých dat“.
[^maf]: [Hodnocení zdrojové přiměřenosti ES ČR do roku 2040 (MAF CZ 2023)](https://www.ceps.cz/cs/ke-stazeni/zdrojova-primerenost/hodnoceni-zdrojove-primerenosti/maf-cz-2023.pdf), ČEPS, říjen 2024. Citace ze s. 47 (spotřeba), z kapitol o výsledcích scénářů (LOLE, citlivostní analýza) a z tab. 7.2 (dozdrojování).
[^wnn]: [Czech-KHNP Dukovany contract signed after court lifts injunction](https://world-nuclear-news.org/articles/czech-supreme-court-lifts-ban-on-signing-dukovany-contract), World Nuclear News, 4. 6. 2025. „The contract for the completion of Dukovany has just been signed.“
[^ct-dukovany]: [Přípravy Dukovan pokračují podle plánu, řekl Havlíček. Stavba by měla začít v roce 2029](https://ct24.ceskatelevize.cz/clanek/domaci/ministr-havlicek-predstavi-dalsi-kroky-ke-stavbe-novych-bloku-dukovan-370374), ČT24, 16. 2. 2026. „První blok by měl být zprovozněn v roce 2036.“
[^ec-sa]: Tisková zpráva Evropské komise ze 16. 7. 2026 ke schválení českého kapacitního mechanismu (SA.120741), citováno podle úplného znění na [IEU Monitoring](https://ieu-monitoring.com/editorial/clean-industrial-deal-state-aid-eu-commission-approves-czech-capacity-mechanism/1245894/) (web Komise automatický přístup nepovolil). „The capacity mechanism will be financed through consumer charges, with an estimated overall budget ranging from €3.1 billion to €6.2 billion“; „These parties include existing and new generation assets, storage and cross-border capacity. There is also a possibility for demand-side response“; „The measure will run for 10 years as of July 2026, with contracts for a maximum of 15 years.“
[^radio]: [Brussels approves Czech system for construction of new power generation sources](https://english.radio.cz/brussels-approves-czech-system-construction-new-power-generation-sources-8892305), Radio Prague International, červenec 2026.
[^ctk-pocerady]: [ČEZ plánuje postavit v Počeradech na Lounsku další dvě paroplynové elektrárny](https://www.ceskenoviny.cz/zpravy/2726107), ČTK, 26. 9. 2025. „již fungující paroplynová elektrárna 876 MW. K ní chce ČEZ dobudovat druhý paroplynový zdroj o elektrickém výkonu 250 MW a třetí s výkonem 750 MW.“
[^echo-havlicek]: [Konec uhlí v roce 2033 byl energetický blábol, říká Havlíček](https://www.echo24.cz/a/HR8Gn/zpravy-ekonomika-rok-2033-byl-nesmysl-marketing-uhli-havlicek-vlada-valka-iran-elektrarny), Echo24, 7. 4. 2026.
[^ctk-maf]: [Česko může mít v budoucnu nedostatek energetických zdrojů, uvedl ČEPS](https://www.ceskenoviny.cz/zpravy/cesko-muze-mit-v-budoucnu-nedostatek-energetickych-zdroju-uvedl-ceps/2589463), ČTK, 31. 10. 2024. „bude podle podniku nutné do roku 2035 zajistit zdroje s výkonem 1600 až 1900 MW.“
[^cez-ppc]: [Provozované paroplynové a plynové elektrárny a teplárny](https://www.cez.cz/cs/o-cez/vyrobni-zdroje/paroplynove-a-plynove-zdroje/provozovane-paroplynove-elektrarny), ČEZ. „Celkový výkon paroplynového cyklu je tedy 888 MW.“
[^oen-vitr]: [Loni bylo v ČR zprovozněno pět nových větrných elektráren, letos nejspíš žádná](https://oenergetice.cz/vetrne-elektrarny/loni-bylo-v-cr-zprovozneno-pet-novych-vetrnych-elektraren-letos-nejspis-zadna), oEnergetice.cz / ČTK, 4. 2. 2026 (o roce 2025). „povolovací procesy od dokončení zařízení někdy trvají až dva roky“.
[^oen-referenda]: [Co stojí za porážkou větrníků v referendech? Dezinformace, akcelerační zóny, ale i (ne)komunikace vlády](https://oenergetice.cz/obnovitelne-zdroje/co-stoji-za-porazkou-vetrniku-v-referendech-dezinformace-akceleracni-zony-ale-i-nekomunikace-vlady), oEnergetice.cz (převzato z Ekonews.cz), 17. 10. 2026. „Z jednadvaceti referend, které proběhly o větrnících o uplynulém volebním víkendu, jen jedno dopadlo ve prospěch jejich výstavby.“
[^ct-zony]: [Vláda zmenšila plochu pro výstavbu větrných elektráren](https://ct24.ceskatelevize.cz/clanek/ekonomika/vlada-zmensila-plochu-pro-akceleracni-zony-na-vystavbu-vetrnych-elektraren-375995), ČT24, 27. 7. 2026.
[^oen-67]: [Kde už větrné elektrárny stojí, lidé častěji hlasují pro další výstavbu](https://oenergetice.cz/vetrne-elektrarny/kde-uz-vetrne-elektrarny-stoji-lide-casteji-hlasuji-pro-dalsi-vystavbu), oEnergetice.cz, 5. 10. 2026.
[^cez-smr]: [SMR project at Temelín moves to the next phase. CEZ submits key EIA documentation](https://www.cez.cz/sustainability/en/news/smr-project-at-temelin-moves-to-the-next-phase.-cez-submits-key-eia-documentation-240570), ČEZ. „CEZ has submitted the Environmental Impact Assessment (EIA) documentation to the Ministry of the Environment“.
[^e15-km]: [Česko může zadotovat elektrárny až 150 miliardami korun. Počítá hlavně s podporou výroby z plynu](https://www.e15.cz/byznys/prumysl-a-energetika/cesko-muze-zadotovat-elektrarny-az-150-miliardami-pocita-hlavne-s-podporou-vyroby-z-plynu-1434389), e15 / ČTK, 19. 7. 2026.
[^ed-odklad]: [Odklad o 2 měsíce. Soutěž na podporu nových elektráren se nedaří](https://ekonomickydenik.cz/odklad-2-mesice-plynove-elektrarny/), Ekonomický deník, 21. 9. 2026. „Hlavní soutěž se týká období od listopadu 2032 a pokrývá období 15 let.“
[^oen-zpozdeni]: [Plynová budoucnost Česka. Stát nabral zpoždění při výběru záložních zdrojů, které nahradí uhelné elektrárny](https://oenergetice.cz/elektroenergetika/plynova-budoucnost-ceska-stat-nabral-zpozdeni-pri-vyberu-zaloznich-zdroju-ktere-nahradi-uhelne-elektrarny), oEnergetice.cz, 2026. „Předpokládám, že vlastní aukce bude na přelomu ledna a února příštího roku“ (René Neděla, vrchní ředitel sekce energetiky MPO).
[^elia-report]: [CRM Auction Report Y-4 Auction for the 2025-2026 Delivery Period](https://web.archive.org/web/2024id_/https://www.elia.be/-/media/project/elia/elia-site/grid-data/adequacy/crm-auction-results/20211031_y-4-auction-report-for-delivery-period-2025-2026_en.pdf), Elia, 31. 10. 2021 (archivní kopie; web Elia automatický přístup blokuje).
[^elia-pr]: [CRM: results of first auction (Y-4) now available on elia.be/crm](https://web.archive.org/web/2023id_/https://www.elia.be/-/media/project/elia/shared/documents/press-releases/2021/20211031_crm-results-of-first-auction-now-available_en_v2.pdf), Elia, 31. 10. 2021 (archivní kopie). „Vilvoorde (796.25 MW) and Les Awirs (805.35 MW)“; „awarded for periods of 8 and 15 years“. Les Awirs leží v obci Flémalle ([VRT NWS](https://www.vrt.be/vrtnws/nl/2021/10/31/een-vlaamse-en-een-waalse-gascentrale-krijgen-subsidies-om-kernr/), 31. 10. 2021).
[^bff]: [Gas Plant Profile: Flémalle, Belgium](https://beyondfossilfuels.org/2026/02/23/gas-plant-profile-flemalle-belgium), Beyond Fossil Fuels (aktivistická organizace), 23. 2. 2026. „The Flémalle CCGT plant (875 MW)“.
[^ess]: [Batteries make strong contribution in Belgium’s latest capacity market auctions](https://www.ess-news.com/2025/11/03/batteries-make-strong-contribution-in-belgiums-latest-capacity-market-auctions/), ESS News (pv magazine), 3. 11. 2025. „The clearing price stood at €27.3 k/MW/year“.
[^lut]: J. Salmi, S. Honkapuro: Is a Capacity Remuneration Mechanism Worth the Cost? A Case Study of Finland, IEEE PES ISGT Europe 2025, [abstrakt přes OpenAlex](https://api.openalex.org/works/doi:10.1109/ISGTEurope64741.2025.11305613), DOI 10.1109/ISGTEurope64741.2025.11305613. Plný text nebyl dostupný.
[^bnetza-gebot]: [Ausschreibung für Langzeitkapazitäten - 1. Gebotstermin, 8. September 2026](https://www.bundesnetzagentur.de/1111198), Bundesnetzagentur. „Zulässiger Höchstwert: 244.000 EUR / MW reduzierte Leistung pro Jahr“; nejnižší a nejvyšší přijatá nabídka 129 551 a 189 970 €.
[^bnetza-pm]: [StromVKG - Ergebnisse der ersten Ausschreibung für Langzeitkapazitäten](https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2026/20261103_StromVKG.html), Bundesnetzagentur, 3. 11. 2026.
[^cnb]: [Kurzy devizového trhu, 27. 11. 2026](https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/denni_kurz.txt), ČNB. „EMU|euro|1|EUR|24,435“.
[^oen-150]: Martin Voříšek: [Českým odběratelům přijde účet za kapacitní mechanismy. Zaplatí až 150 miliard Kč](https://oenergetice.cz/db/ceskym-odberatelum-prijde-ucet-za-kapacitni-mechanismy-zaplati-az-150-miliard-kc), oEnergetice.cz, 30. 7. 2026. „odhadovanými náklady ve výši 75 až 150 miliard Kč. Nejde ovšem o částku za jediný rok“.
[^mf-szu]: [Návrh státního závěrečného účtu České republiky za rok 2025, Sešit H: Ukazatele kapitol státního rozpočtu](https://mf.gov.cz/assets/attachments/2026-04-30_H-Ukazatele-kapitol-statniho-rozpoctu.pdf), MF, 30. 4. 2026. Kapitola 378 NÚKIB, výdaje celkem skutečnost 691 001,64 tis. Kč.
[^lupa-nukib]: [Kyberúřad opět dostane více peněz. Rád by ještě více, čelí tlaku na platy a zajištění činnosti](https://www.lupa.cz/aktuality/kyberurad-opet-dostane-vice-penez-rad-by-jeste-vice-celi-tlaku-na-platy-a-zajisteni-cinnosti/), Lupa.cz, 2026. „Kyberúřad má podle údajů ministerstva financí na letošek naplánovaný rozpočet 880 milionů korun.“
[^imm-jul]: [Market Monitor Report](https://www.monitoringanalytics.com/reports/Presentations/2026/IMM_MC_Market_Monitor_Report_20260728.pdf), Monitoring Analytics (nezávislý monitor trhu PJM), Members Committee, 28. 7. 2026. „over the last four capacity market auctions equal $29.4B, or 46.2 percent of total capacity market charges“; „data center load should be removed from the capacity market and procured through a dedicated auction“.
[^imm-jan]: [Analysis of the 2027/2028 RPM Base Residual Auction Part A](https://www.monitoringanalytics.com/reports/Reports/2026/IMM_Analysis_of_the_20272028_RPM_Base_Residual_Auction_Part_A_20260105.pdf), Monitoring Analytics, 5. 1. 2026.
[^cru]: [The CRU publishes its decision on new electricity connection policy for data centres](https://www.cru.ie/about-us/news/the-cru-publishes-its-decision-on-new-electricity-connection-policy-for-data-centres/), Commission for Regulation of Utilities (Irsko), prosinec 2025. „required to provide generation and/or storage capacity, either onsite or local in proximity to match the requested data centre maximum import demand capacity“.
[^dcd-duke]: [Data centers could unlock 76GW of US grid capacity through optional curtailment - report](https://www.datacenterdynamics.com/en/news/data-centers-could-unlock-76gw-of-us-grid-capacity-through-optional-curtailment-report/), DatacenterDynamics, únor 2025 (o studii Nicholas Institute, Duke University; originál nebyl dostupný).
[^e15-ceps]: [ČEPS loni zvýšil zisk o 35 procent a rekordně investoval](https://www.e15.cz/byznys/prumysl-a-energetika/ceps-loni-zvysil-zisk-o-35-procent-a-rekordne-investoval-1433910), e15, 2026. „Investice celé skupiny loni činily přes 10,81 miliardy korun“; „Od roku 2023 do skupiny patří také plynárenské podniky NET4GAS a Gas Storage CZ“.
[^cez-19]: [Náklady na úpravy sítí ČEZ Distribuce se letos vyšplhaly na 19,2 mld. korun](https://www.cez.cz/nextcez/cs/pro-media/tiskove-zpravy/naklady-na-upravy-siti-cez-distribuce-se-letos-vysplhaly-na-192-mld.-korun-229886), ČEZ, prosinec 2025.
[^vyhl-16]: [Vyhláška č. 16/2016 Sb., o podmínkách připojení k elektrizační soustavě, úplné znění 2026](https://www.cezdistribuce.cz/file/edee/distribuce/legislativa/16_2016_sb._2026.pdf), § 11, § 13 a příloha 2.
[^cardinal]: [Data centers driving ‘immense increase’ in Virginia’s energy demand, report says](https://cardinalnews.org/2024/12/10/data-centers-driving-immense-increase-in-virginia-energy-demand-report-says/), Cardinal News, 10. 12. 2024. „data centers pay the full costs of their own electric service, the capital costs associated with adding new sources of power would be partly passed onto other customers.“
[^ote-2025]: [Rok 2025 v číslech: operátor trhu OTE hlásí rekordy v objemech obchodů i cenových výkyvech](https://www.ote-cr.cz/cs/o-spolecnosti/pro-media/TZ_20260130_rok%20OTE-2025-v-cislech-shrnuti-roku.pdf), OTE, 30. 1. 2026. „na přelomu září a října 2025 pak i na denním trhu s elektřinou“; „V roce 2025 trhy zaznamenaly 561 hodin s velmi nízkou (<5EUR/MWh) až zápornou hodnotou, rok předtím to bylo 531 hodin“.
[^oen-zaporne-2025]: [Rok 2025 ve znamení záporných cen elektřiny: Nové rekordy padaly v Česku i za hranicemi](https://oenergetice.cz/trh-s-elektrinou/rok-2025-ve-znameni-zapornych-cen-elektriny-nove-rekordy-padaly-v-cesku-i-za-hranicemi), oEnergetice.cz, 2026. „Do záporu loni cena elektřiny na místním trhu klesla během celkem 322 hodin, při započtení nulových cen by se poté jednalo o 392 hodin.“
[^ctk-zaporne]: [Do Česka se loni vrátily záporné ceny elektřiny, bylo jich nejvíce od roku 2015](https://www.ceskenoviny.cz/zpravy/2481160), ČeskéNoviny.cz (ČTK), 18. 2. 2024.
[^oen-zaporne-2026]: [Počet záporných cen je letos v ČR nižší. Trend ovšem není stejný napříč Evropou](https://oenergetice.cz/trh-s-elektrinou/pocet-zapornych-cen-je-letos-v-cr-nizsi-trend-ovsem-neni-stejny-napric-evropou), oEnergetice.cz, 2026. „od ledna do září 2026 celkem 278 hodin se zápornou cenou elektřiny, meziročně o 11,7 % méně.“
[^ote-zaporne]: [Trh s elektřinou i nadále zaznamenává extrémní výkyvy cen, záporné ceny jsou nejčastěji v historii](https://www.ote-cr.cz/cs/o-spolecnosti/zpravy_ote/tz_20250715_vykyvy-cen_zaporne-ci-nizke-ceny-elektriny.pdf), OTE, 15. 7. 2025.
[^bdi]: [Powering the digital economy: the global expansion of data centres and its energy implications](https://www.bancaditalia.it/pubblicazioni/qef/2026-1014/QEF_1014_26.pdf), Fabrizio Ferriani, Andrea Gazzani, Questioni di Economia e Finanza n. 1014, Banca d'Italia, červen 2026.
[^politifact]: [How much have data centers increased electricity prices?](https://api.politifact.com/factchecks/2026/jun/12/elizabeth-warren/data-centers-rising-electricity-costs/), PolitiFact, 12. 6. 2026. „The 267% figure […] is for wholesale costs rather than residential bills.“
[^fearon]: Seán Fearon: [The Cost of Data Centres - Modelling the household electricity costs of Ireland's data centre sector](https://zenodo.org/records/20487363), Zenodo, 28. 5. 2026. „The average household may have paid an estimated €360 in additional electricity costs between 2015-2023 due to the intensity of data centre presence on the Irish Single Electricity Market (ISEM) grid putting upward pressure on prices.“
[^foe-ie]: [Data centres have drained €715 million from the Irish economy, and could drain a further €1.6 billion euros from households over the next decade, new report warns](https://www.friendsoftheearth.ie/news/data-centres-have-drained-715-million-from-the-irish-economy-and-could-drain-a-further-16-billion-eu/), Friends of the Earth Ireland, 28. 5. 2026. „The report, The Cost of Data Centres: Modelling the Household Electricity Costs of Ireland’s Data Centre Sector, was commissioned by Friends of the Earth Ireland and Beyond Fossil Fuels“.
[^businessinfo]: [Od ledna 2026 nižší ceny elektřiny pro domácnosti a firmy. ERÚ vydal změnový cenový výměr](https://www.businessinfo.cz/clanky/od-ledna-2026-nizsi-ceny-elektriny-pro-domacnosti-a-firmy-eru-vydal-zmenovy-cenovy-vymer/), BusinessInfo.cz, 1. 1. 2026. Nízké napětí: 2 772 → 2 352 Kč/MWh, −15,1 %.
[^iea-2026]: [Data centre electricity use surged in 2025, even with tightening bottlenecks driving a scramble for solutions](https://www.iea.org/news/data-centre-electricity-use-surged-in-2025-even-with-tightening-bottlenecks-driving-a-scramble-for-solutions), IEA, 2026. „accounted for around 40% of all corporate power purchase agreements for renewables signed in 2025“.
[^iasr]: [International AI Safety Report 2026](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026), únor 2026; [Extended Summary for Policymakers](https://internationalaisafetyreport.org/publication/2026-report-extended-summary-policymakers).
[^ec-giga]: [AI Factories](https://digital-strategy.ec.europa.eu/en/policies/ai-factories), Evropská komise.
[^cloud]: [18 U.S. Code § 2713 - Required preservation and disclosure of communications and records](https://www.law.cornell.edu/uscode/text/18/2713), Cornell Law School LII.
[^iea-eu]: [Overcoming energy constraints is key to delivering on Europe's data centre goals](https://www.iea.org/commentaries/overcoming-energy-constraints-is-key-to-delivering-on-europe-s-data-centre-goals), IEA, 2025. „data centres are expected to account for 10% of electricity demand growth in the European Union to 2030“; „Dublin and Amsterdam have had to pause new projects, citing the lack of grid availability“; „queues […] that average seven to ten years“.
[^lupa-teplo]: [V Brně začali v bytovém domě vytápět odpadním teplem ze serverů](https://www.lupa.cz/aktuality/v-brne-zacali-v-bytovem-dome-vytapet-odpadnim-teplem-ze-serveru/), Lupa.cz, listopad 2025.
[^cso]: [Data Centres Metered Electricity Consumption 2024](https://www.cso.ie/en/releasesandpublications/ep/p-dcmec/datacentresmeteredelectricityconsumption2024/), Central Statistics Office (Irsko). „5% in 2015, 21% in 2023, 22% in 2024“.
