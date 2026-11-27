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

**Shrnutí.** Komentář Ondřeje Altmana na Deníku Referendum (27. 11. 2026)[^dr] tvrdí, že výstavba datových center v Česku zdraží elektřinu běžným spotřebitelům, a to třemi cestami: přes platby za nové plynové zdroje v kapacitním mechanismu, přes posilování sítě a přes vyšší velkoobchodní ceny. Rozbor 40 tvrzení článku a jednoho skrytého předpokladu proti veřejným zdrojům vede k tomuto obrazu:

1. **Fakta o projektech jsou z velké části chybná nebo zastaralá.** Ze dvou „největších oznámených projektů“ byl jeden (Ralsko AI Campus, 86 MW) sedm týdnů před vydáním článku pozastaven a investor stáhl žádost o EIA; druhý (Prague Gateway DC) má podle investora 26 MW, nikoli 126 MW. Údaj 126 MW se v žádném dohledaném zdroji nevyskytuje.
2. **Údaje ze zprávy ČEPS jsou citovány nepřesně.** Zpráva očekává v roce 2030 spotřebu kolem 70 TWh (v progresivním scénáři 74 TWh); 80 TWh překračuje až v roce 2035 (progresivní scénář) nebo 2040 (respondentní). Údaj 72 → 80 TWh v tomto znění ve zprávě není, i když po přepočtu na hrubou spotřebu se mu progresivní scénář blíží (B4). „Několik desítek hodin“ nepokryté spotřeby ročně vychází jen v citlivostní analýze na extrémní počasí, ne v základních výsledcích.
3. **Informace o kapacitním mechanismu je zastaralá.** Evropská komise ho schválila 16. 7. 2026; článek píše, že ho „nyní posuzuje“.
4. **Výpočet nákladů aritmeticky sedí s malou odchylkou (9,2–20,2 místo 10–21 mld. Kč) a v řádu věci je obhajitelný**, ale jeho vstupy jsou vybrané nepřesně (belgická cena je nejvyšší přijatá nabídka celé aukce; zda ji dostává právě Flémalle, z veřejných údajů zjistit nelze) a klíčový předpoklad, že 500 MW odběru datacenter znamená 500 MW navíc podporovaného výkonu, jehož náklady ponesou běžní spotřebitelé, článek nedokládá. Skutečný výsledek první německé aukce (3. 11. 2026, průměr 155 296 €/MW/rok) přitom leží *nad* horní hranicí, s níž článek počítá; článek sám upozorňuje, že pokud by se ceny přiblížily německým stropům, byly by náklady „ještě násobně vyšší“.
5. **Mechanismy, které článek popisuje, existují.** Že velká nová poptávka může zvyšovat náklady na zajištění výkonu, dokládá americký trh PJM; že investice do sítí zvyšují regulované ceny, uvádí ERÚ. Kolik z toho by v Česku zaplatily domácnosti a kolik datacentra samotná, ale závisí na pravidlech, která článek nerozebírá.
6. **Silná tvrzení v titulku a perexu („nebude nic jiného než prodražení“) a závěrečná doporučení jsou názor**, ne zjištění. Autor je podle profilu u článku bývalý analytik ministerstva financí a člen kolektivu Pause AI; závěrečná část odpovídá postojům této skupiny.[^pauseai]

Podrobné verdikty ke všem tvrzením jsou v [souhrnné tabulce](#souhrnná-tabulka-verdiktů) na konci.

**Jak text vznikl.** Rozbor připravil jazykový model Claude (Anthropic) s několika pomocnými agenty, kteří každé tvrzení dohledávali v primárních zdrojích (ČEPS, ERÚ, OTE, Evropská komise, Elia, Bundesnetzagentur, státní rozpočet, výroční zprávy firem). Klíčová zjištění ověřil hlavní model znovu přímo v dokumentech. Hotový text pak nezávisle zkontrolovaly další modely (Claude a Codex/GPT, model Qwen jednotlivá tvrzení zkoušel vyvrátit) a jejich připomínky byly zapracovány. Každé faktické tvrzení má odkaz na zdroj, u většiny s doslovnou citací; vlastní výpočty a úvahy jsou tak označeny a kde se zdroj ověřit nepodařilo, text to uvádí. Citace článku v nadpisech jsou doslovné, výpustky jsou vyznačeny […]. Stav ke dni 27. 11. 2026. Text si klade za cíl být férový k zastáncům i odpůrcům datacenter: posuzuje, zda tvrzení odpovídají zdrojům, ne zda je závěr článku sympatický.

**Stupnice verdiktů.** *Pravda* – odpovídá zdrojům. *Převážně pravda* – v podstatě správně, s drobnou nepřesností. *Zavádějící* – formálně obhajitelné, ale v použitém smyslu klame. *Nepravda* – neodpovídá zdrojům. *Nelze ověřit* – zdroj se nepodařilo najít. *Názor / prognóza* – hodnocení nebo odhad budoucnosti; posuzuje se, zda je rozumný a co pro něj a proti němu mluví.

## 1. O článku a autorovi

Článek vyšel 27. 11. 2026 ve 12.32 v rubrice komentářů Deníku Referendum.[^dr] Profil autora u článku uvádí: „Autor působil jako analytik na ministerstvu financí. Je členem kolektivu Pause AI.“[^dr] PauseAI prosazuje dočasné pozastavení tréninku nejvýkonnějších obecných systémů umělé inteligence, „until we know how to build them safely and keep them under democratic control“ (dokud nebudeme vědět, jak je postavit bezpečně a udržet pod demokratickou kontrolou).[^pauseai] Deník Referendum popisuje česká Wikipedie jako nezávislý internetový deník s levicovým zaměřením, který se věnuje mimo jiné sociální nerovnosti a životnímu prostředí.[^wiki-dr]

Tyto údaje slouží jen k orientaci čtenáře. O pravdivosti tvrzení nerozhodují: každé se níže posuzuje podle zdrojů.

## 2. Datová centra v Česku

### A1. „Plány na výstavbu datových center v České republice již dosahují stovek megawatt instalovaného příkonu.“

**Převážně pravda** (jako součet žádostí), s výhradou. Tři distributoři podle Forbesu (16. 9. 2026) evidují žádosti datacenter o připojení „k celkovému příkonu kolem jednoho gigawattu“, ale „žádosti se mohou překrývat, a finální číslo tak může být poloviční“.[^forbes] MPO uvádí u jednotlivých projektů příkony „přibližně od padesáti do dvou set megawattů“.[^forbes] Projekty s konkrétními parametry jsou menší: Prague Gateway DC 26 MW,[^cra-pr] IRIS v Mostě „skoro 50 megawatt“[^lupa-4dc] (podle krajského úřadu „Instalovaný výkon DC 48 MW“ a „Instalovaný výkon celkový (vč. technologického zázemí) 73 MW“[^kuuk-iris]), záměr Gi21 v severních Čechách 20 MW[^e15-gi21] a MasterDC v Kanicích od 4 MW, „na konci“ až 25 MW.[^lupa-4dc] Lupa jejich součet odhaduje „mezi 100 až 200 megawatty“.[^lupa-4dc] PREdistribuce navíc uvádí uzavřené „smlouvy o smlouvě budoucí o připojení na výkony vysoce převyšující sto MW“.[^forbes] Prague Gateway se staví od září 2025;[^cra-pr] MasterDC na svém webu uvádí, že v Kanicích „zahajujeme výstavbu specializovaného datacentra pro umělou inteligenci“.[^masterdc] Při nejvyšších uvedených hodnotách dávají tyto čtyři projekty dohromady 144 MW a při rozšíření Prague Gateway na 100 MW celkem 218 MW (vlastní součet: 26 nebo 100 + 73 + 20 + 25). Stovky MW tedy existují v žádostech a smlouvách o budoucím připojení; konkrétní projekty se k nim blíží jen při plném rozšíření.

### A2. „Dva největší oznámené projekty by dohromady měly mít příkon přibližně 200 megawattů. Jde o soukromý projekt Ralsko AI Campus s 86 megawatty a projekt Prague Gateway DC se 126 megawatty“

**Nepravda.**

- *Ralsko AI Campus:* e15 7. 10. 2026 informoval, že investor „z projektu Ralsko AI Campus vycouval a v současné době se ho nechystá realizovat“. Petr Šebeček, jehož firma projekt připravovala, řekl: „rozhodli jsme se v tuto chvíli pozastavit záměr projektu AI datového centra v Ralsku a vzít zpět naši žádost o posouzení vlivu na životní prostředí (EIA).“[^e15-ralsko] Stalo se to sedm týdnů před vydáním článku. Údaj 86 MW přitom odpovídal původnímu oznámení: e15 píše o datacentru, „které mělo mít výkon až 86 megawattů“.[^e15-ralsko] Projekt byl oznámen, to platí. Podle vyjádření investora je ale „pozastaven“ a žádost o EIA byla stažena; jeho obnovení vyloučit nelze, mezi připravované kapacity ho však ke dni vydání počítat nelze.
- *Prague Gateway DC:* České Radiokomunikace (CRA) při zahájení stavby 8. 9. 2025 uvedly: „A 26 MW power supply is provided for the data centre.“[^cra-pr] Lupa uvádí, že pokud Česko získá evropskou „AI gigafactory“, lze se dostat „na 77 MW, ale lze jít až na 100 MW“, přičemž 77 MW je „odhad spotřeby při nasazení sto tisíc čipů Nvidia GB200“.[^lupa-giga] Údaj 126 MW se nepodařilo najít v tiskové zprávě CRA, na webu projektu, v Lupě, e15, Forbesu ani v DCD. (Součet 26 + 100 = 126 by číslu odpovídal, ale šlo by o dvojí započtení, protože 77–100 MW je celkový výkon areálu. Je to jen domněnka tohoto rozboru.)

Ke dni vydání tedy ze dvou největších projektů zbývá jeden areál, Prague Gateway, se základní variantou 26 MW ve výstavbě a podmíněným rozšířením na celkových 77–100 MW, pokud Česko uspěje v evropské soutěži.

### A3. „[…] projekt Prague Gateway DC se 126 megawatty, které chtějí postavit České radiokomunikace, jejichž stoprocentním vlastníkem je londýnský investiční fond Cordiant Digital Infrastructure Limited.“

**Převážně pravda.** Výroční zpráva Cordiant Digital Infrastructure za rok končící 31. 3. 2026 uvádí České Radiokomunikace mezi nepřímo drženými dceřinými společnostmi s podílem 100 %.[^cordiant] Fond koupil CRA od fondů Macquarie v roce 2021.[^macquarie] Přívlastek „londýnský“ je zjednodušení: společnost „was incorporated and registered in Guernsey“ a její akcie se obchodují na londýnské burze.[^cordiant] Věta článku je navíc formulována tak, že by se „které chtějí postavit České radiokomunikace“ dalo vztáhnout i na Ralsko; ten ale článek sám označuje za „soukromý projekt“ a připravovala ho firma Findome Petra Šebečka.[^e15-ralsko] Datacentrum staví samostatná společnost CRA Prague Gateway DC.[^lupa-zbraslav]

### A4. „Pokud projekty skutečně vzniknou, zatíží českou elektroenergetiku podobně, jako kdyby do sítě přibyla druhá Ostrava.“

**Převážně pravda jako podmíněné srovnání; vstupní údaj 212 MW ale neplatí (A2).** Článek píše: „Pokud projekty skutečně vzniknou“. Pro představu o řádu: energetická inventura města Ostravy za rok 2020, která nezahrnuje průmysl (ani podniky v systému emisních povolenek, ani ostatní), uvádí spotřebu elektřiny domácností, služeb, městského majetku a veřejného osvětlení dohromady asi 0,72 TWh.[^mei-ostrava] Zátěž 212 MW by při vytížení 60–90 % spotřebovala 1,1–1,7 TWh ročně, tedy víc než tato „Ostrava bez průmyslu“. Novější údaj o celé Ostravě včetně průmyslu se nepodařilo najít; Deník v roce 2008 uvedl, že v Ostravě se v roce 2007 spotřebovala „rekordní“ 1,636 miliardy kilowatthodin, bez huti ArcelorMittal, která si spotřebu „prakticky sama pokrývá vlastní výrobou“.[^denik-ostrava] Pro 212 MW by tedy srovnání s Ostravou řádově sedělo; problém je v tom, že 212 MW neodpovídá skutečným projektům. Skutečně rozestavěných 26 MW by při stejném vytížení spotřebovalo 0,14–0,20 TWh. (Vytížení 60–90 % je předpoklad tohoto rozboru; výpočty jsou vlastní.) Vůči celé republice je 212 MW asi 2,7 % průměrného zatížení (68,7 TWh hrubé spotřeby v roce 2025 odpovídá průměru 7,84 GW).[^eru-2025]

### A5. „[…] navýšit soutěžený objem o pět set megawattů, což se ze současných plánů jeví jako realistická úroveň jejich spotřeby […]“

**Názor / prognóza, na horní hraně doložitelného.** Poradenská firma EGÚ podle Forbesu odhaduje spotřebu datacenter v roce 2030 „kolem 1,8 terawatthodiny (TWh) elektřiny ročně“; potenciál je až 3 TWh, ale „zhruba čtyřicet procent“ podle ní zůstane nerealizováno.[^forbes] 1,8 TWh odpovídá průměrné zátěži asi 205 MW; 500 MW maximálního příkonu by při vytížení 80–100 % spotřebovalo 3,5–4,4 TWh ročně (vlastní výpočet). 500 MW odpovídá i variantě „poloviny“ z 1 GW žádostí (A1). Článek sám uvádí projekty za 212 MW, z nichž jeden byl pozastaven.

### A6. „Některá plánovaná datová centra by však měla sloužit čistě k trénování nových modelů.“

**Nelze ověřit.** Článek neuvádí, o která centra jde. Trénink jazykových modelů zmiňuje CRA jako jedno z možných využití Prague Gateway, vedle mezinárodních služeb s vysokou dostupností.[^cra-pr] Evropská AI gigafactory je určena pro „vývoj, trénink a provoz nejpokročilejších systémů umělé inteligence“ a její kapacitu má využívat i stát, univerzity a firmy.[^ctk-giga][^mpo-giga] Hlavním deklarovaným účelem AI gigafactory je ale vývoj a trénink modelů (Evropská komise: „dedicated to the development and training of next-generation AI models“[^ec-giga]), takže přehnané je hlavně slovo „čistě“. Projekt určený výhradně k tréninku se nepodařilo dohledat.

### A7. „K tomuto účelu by ovšem stačila datová centra s příkonem několika desítek megawattů.“

**Názor.** Článek údaj ničím nedokládá a rozbor ho nemá čím ověřit ani vyvrátit. Podstatné je, co článek neříká: vláda 22. 6. 2026 schválila zapojení do soutěže o AI gigafactory, o níž MPO uvádí: „Stát ji bude moci využívat například pro digitalizaci veřejné správy, bezpečné zpracování citlivých dat“.[^mpo-giga] Role státu podle ČTK spočívá „v závazku k využití části výpočetní kapacity v případě, že bude český projekt v evropské soutěži vybrán“.[^ctk-giga] Největší český projekt, který článek kritizuje, je tedy zčásti právě tou suverénní infrastrukturou, kterou článek doporučuje, jen ve větším měřítku (77–100 MW). Kritik může namítnout, že zařízení vlastněné zahraničním fondem a postavené na amerických čipech je suverénní jen zčásti; zastánce, že stát tak získá kapacitu bez vlastní investice do celého zařízení.

## 3. Česká energetika a zpráva ČEPS

### B1. „V důsledku elektrifikace dopravy a vytápění bude spotřeba elektrické energie strmě růst.“

**Názor / prognóza; směr doložen, „strmě“ přehnané.** Hodnocení zdrojové přiměřenosti ČEPS (MAF CZ 2023) uvádí, že u základní tuzemské spotřeby „se […] očekává spíše stagnace. Hlavními faktory růstu jsou tepelná čerpadla a elektromobily.“[^maf] Čistá spotřeba podle něj mezi lety 2025 a 2030 vzroste o 13–17 % podle scénáře.[^maf] Skutečná hrubá spotřeba přitom zatím neroste: z 73,9 TWh v letech 2018 a 2019 klesla na 68,7 TWh v roce 2025 (meziročně ale o 2,2 % stoupla).[^eru-2025]

### B2. „[…] uhelných elektráren, které stále vyrábějí více než třetinu elektřiny u nás […]“

**Pravda.** Podle ERÚ pocházelo v roce 2025 z hnědého a černého uhlí 26,4 TWh z celkové hrubé výroby 76,4 TWh, tedy 34,5 % (samotné hnědé uhlí 33,0 %).[^eru-2025]

### B3. „Zároveň se blíží konec uhelných elektráren, […] nemáme však žádný plán, čím je nahradit.“

**Zavádějící.** Plány existují, jsou ale opožděné.

- Smlouva na dostavbu Dukovan s KHNP byla podepsána 4. 6. 2025.[^wnn] Ministr Havlíček uvádí zprovoznění prvního bloku v roce 2036.[^ct-dukovany]
- Evropská komise 16. 7. 2026 schválila kapacitní mechanismus pro nové i stávající zdroje (viz D1).[^ec-sa]
- ČEZ chce v Počeradech postavit další dva paroplynové bloky (250 a 750 MW).[^ctk-pocerady]

Zpoždění přiznává i vláda. Ministr Havlíček v dubnu 2026: „do roku 2036 či 2037 tady žádné jaderné zdroje nebudou, plynové elektrárny stále nejsou postavené“; zároveň řekl, že „uhlí budeme potřebovat ještě do roku 2037 nebo 2038“.[^echo-havlicek] Vláda tedy počítá s delším provozem uhelných elektráren, než se dříve plánovalo; plán náhrady existuje, ale s pozdějšími termíny. Kritik může oprávněně namítnout, že plán, který se nestihne, je pro bezpečnost dodávek málo platný.

### B4. „V hodnocení zdrojové přiměřenosti z roku 2023 předpokládá společnost ČEPS nárůst roční spotřeby elektřiny u nás z nynějších přibližně 72 terawatthodin na 80 terawatthodin k roku 2030.“

**Zavádějící: čísla v tomto znění ve zprávě nejsou, řádově ale nejsou vymyšlená.** Zpráva MAF CZ 2023 (vydaná v říjnu 2024) uvádí doslova: „V roce 2030 se předpokládá spotřeba elektřiny v ČR […] na úrovni 70 TWh. Do roku 2040 se očekává postupný nárůst na 81 TWh.“[^maf] V tabulkách je čistá spotřeba pro rok 2030 69,5 TWh (respondentní scénář, který používá „konzervativní predikci spotřeby“) nebo 74,2 TWh (progresivní scénář); 80 TWh překračuje až progresivní scénář v roce 2035 (83,0 TWh).[^maf] Ani výchozí hodnota „přibližně 72 TWh“ neodpovídá současnosti. Podle ERÚ se hrubá spotřeba v letech 2016–2022 pohybovala mezi 70,9 a 73,9 TWh, ale v letech 2023–2025 jen mezi 67,2 a 68,7 TWh (čistá spotřeba v roce 2025: 59,1 TWh).[^eru-2025] Zpráva ČEPS navíc počítá s čistou spotřebou včetně ztrát (61,6 TWh v roce 2025),[^maf] takže článek zřejmě spojuje dvě různé veličiny. Ve prospěch autora: rozdíl mezi hrubou spotřebou podle ERÚ a čistou spotřebou se ztrátami byl v roce 2025 6,4 TWh (68 685 − 59 110 − 3 162 GWh).[^eru-2025] Kdyby se o něj navýšil progresivní scénář, vyšlo by v roce 2030 zhruba 80,7 TWh hrubé spotřeby (vlastní hrubý odhad; rozdíl se bude s útlumem uhlí měnit). Článek tedy mohl vycházet z progresivního scénáře přepočteného na hrubou spotřebu, ale nic takového neuvádí a zpráva samotná tato čísla neobsahuje.

*Pozor na jeden zdroj, který by tvrzení zdánlivě podpořil.* Na webu oEnergetice.cz je článek „Spotřeba elektřiny v ČR loni vzrostla na rekordních 73,9 TWh“. Vyšel 14. 5. 2019 (aktualizován 7. 9. 2023), ale v některých zobrazeních a textových výtazích stránky se u něj objevuje aktuální datum z bočního panelu, takže snadno působí jako letošní. Popisuje rok 2018: jeho tabulka končí rokem 2018 a hodnota 73,94 TWh odpovídá údaji ERÚ za rok 2018.[^oen-2018][^eru-2025] Stejné stáří mají i další čísla z něj (43 % výroby z hnědého uhlí, 13,8 % spotřeby v Moravskoslezském kraji, maximum zatížení 11 969 MW); dnes neplatí.

### B5. „Pro rok 2035 pak v této zprávě vychází potřeba dozdrojování, neboli výstavby nových zdrojů, na úrovni 1600 až 1900 MW instalovaného výkonu“

**Pravda.** Tabulka 7.2 zprávy uvádí pro rok 2035 1 900 MW (respondentní scénář) a 1 600 MW (progresivní); zpráva dodává, že „není konkrétně specifikován typ zdroje“.[^maf] Totéž citovala ČTK při vydání zprávy.[^ctk-maf] Článek vynechává, že v citlivostní analýze na extrémní počasí je potřeba 3 500–4 100 MW,[^maf] což by jeho argument spíše posílilo.

### B6. „[…] tedy až dvojnásobek výkonu aktuálně největší české paroplynové elektrárny Počerady.“

**Převážně pravda.** ČEZ uvádí celkový výkon paroplynového cyklu Počerady 888 MW,[^cez-ppc] ČTK 876 MW.[^ctk-pocerady] 1 600–1 900 MW je 1,8–2,1násobek. Větší paroplynovou elektrárnu v Česku se nepodařilo najít; podle ERÚ mají všechny české paroplynové elektrárny dohromady instalovaný výkon 1 363,4 MW,[^eru-2025] takže druhá elektrárna větší než Počerady existovat nemůže.

### B7. „Přesto ČEPS očekává, že každý rok nebude po několik desítek hodin dostatek zdrojů pro pokrytí spotřeby.“

**Zavádějící.** Ukazatel LOLE (očekávaný počet hodin, kdy zdroje nepokryjí spotřebu) vychází ve zprávě za běžného počasí takto: respondentní scénář 0 h (2025), 0 h (2030), 10,3 h (2035), 7 h (2040); progresivní 0 h, 2 h, 8,7 h, 13,7 h. Norma spolehlivosti je 6,7 hodiny ročně.[^maf] Desítky hodin vycházejí jen v citlivostní analýze na extrémní počasí: „v roce 2035 LOLE dosahuje vrcholu 65 hodin za rok“ (respondentní scénář), v progresivním až 74 hodin v roce 2040.[^maf] Jde o modelové hodnoty *bez* doporučeného dozdrojování, ne o předpověď pro „každý rok“.

### B8. „Co je však důležité, analýza vůbec nezohledňuje plánované tempo výstavby datových center pro umělou inteligenci.“

**Převážně pravda.** V celém textu zprávy MAF CZ 2023 se slovo „datové centrum“ vyskytuje jen jako název datového centra elektroenergetiky (EDC), ne jako spotřebitel; zpráva tedy AI datacentra samostatně nevyhodnocuje.[^maf] Úplně vyloučit nelze, že je část jejich odběru obsažena v souhrnné predikci velkoodběru, se kterou zpráva pracuje. Zpráva ale vznikla na datech z jara 2024, tedy před oznámením většiny projektů. Novější zprávu MAF ČEPS nevydal;[^ceps-zp] zveřejnil jen dílčí „Vyhodnocení dopadů ukončení provozu Elektrárny Počerady, a.s., Elektrárny Chvaletice a.s., a Teplárny Kladno s.r.o.“.[^ceps-ap] ČEPS v září 2026 Forbesu řekl: „Podle aktuálních předběžných dotazů žadatelů o připojení datových center nepředpokládáme významný dopad na přenosovou soustavu.“ A dodal: „Pokud by se situace v Česku blížila situaci ve Spojených státech, znamenalo by to významný dopad jak na kapacitu sítě, tak na kapacitu výrobních zdrojů.“[^forbes]

### B9. „Plánovaná výstavba datacenter jen prohloubí už tak děsivé zaostávání české energetiky. Síť není na další náraz masivní spotřeby zkrátka připravená.“

**Názor / prognóza, zčásti doložený.** Pro: připojení velkých odběrů podle generálního ředitele ČEZ Distribuce „vyžaduje individuální technické posouzení a často také rozvoj či posílení distribuční soustavy“ a žádosti datacenter se blíží 1 GW.[^forbes] Proti: provozovatel přenosové soustavy ČEPS při současném rozsahu žádostí významný dopad nečeká (B8) a podle Forbesu jsou dopady na síť „dnes ale minimální, jelikož jde zatím hlavně o plány na papíře“.[^forbes] „Děsivé zaostávání“ je hodnotící výraz bez měřítka.

## 4. Obnovitelné zdroje, jádro a plyn

### C1. „Větrné turbíny i solární panely lze instalovat rychle“

**Převážně pravda v kontextu článku.** Instalovaný výkon fotovoltaiky vzrostl podle ERÚ z 2 449 MW (2022) na 4 740 MW (konec 2025), větrných elektráren jen z 339 MW na 378 MW.[^eru-2025] Samotná montáž větrné elektrárny trvá krátce; brzdou je povolování a připojení: podle Komory OZE povolovací procesy od dokončení zařízení „někdy trvají až dva roky“.[^oen-vitr] Článek v téže větě zmiňuje odpor v referendech a na vládní úrovni (povolování a připojení nezmiňuje) a o dvě věty dál sám uznává: „S rychlou výstavbou větrných a solárních zdrojů tedy nelze počítat.“ Samotná instalace je tedy rychlá, celý projekt ne.

### C2. „[…] zejména větrná energetika však naráží na čím dál větší odpor v místních referendech a nyní i na vládní úrovni.“

**Pravda, s nuancí.** Při komunálních volbách v říjnu 2026 dopadlo z 21 referend o větrných elektrárnách příznivě jen jedno.[^oen-referenda] Vláda v červenci 2026 zmenšila akcelerační zóny na 297 km² z původně navržených 2 685 km².[^ct-zony] Nuance: v obcích, kde už větrné elektrárny stojí, hlasovalo v referendech za posledních 20 let v průměru 67 % obyvatel pro další výstavbu; „naopak v obcích bez této zkušenosti bylo 80 procent proti a jen 20 procent pro“.[^oen-67] Vývoj není jednosměrný: v roce 2025 byl podle Komory OZE (citované ČTK) „výsledkem 24 rozhodování občanů“ „vyrovnaný poměr souhlasných a zamítavých stanovisek“.[^oen-vitr] Ministr Havlíček vládní krok zdůvodnil tím, že se bude stavět „pouze tam, kde pro to bude shoda a místní podpora“.[^ct-zony]

### C3. „Větrné elektrárny jsou přitom klíčové pro pokrytí zimní spotřeby, kdy vyrábějí nejvíc, spotřeba je kvůli vytápění nejvyšší a výroba ze slunce je minimální.“

**Převážně pravda.** Podle měsíčních dat ERÚ za rok 2025 vyrobily větrné elektrárny v lednu, únoru a prosinci 28,5 % roční výroby a v červnu až srpnu 18,6 %; fotovoltaika naopak 9,5 % a 39,0 %.[^eru-2025] (Výpočet podílů je vlastní.) Sezónní rozdíl u větru je mírný a jde o data za jeden rok. „Klíčové“ je výrok o potenciálu: dnes vítr vyrábí méně než 1 % české elektřiny (666 GWh ze 76,4 TWh).[^eru-2025]

### C4. „Podobně nejde v krátkodobém ani střednědobém horizontu počítat s novými jadernými reaktory.“

**Názor / prognóza, rozumný.** První nový blok Dukovan má být podle ministra průmyslu zprovozněn v roce 2036, stavba má začít v roce 2029.[^ct-dukovany] Malý modulární reaktor v Temelíně je ve fázi posuzování vlivu na životní prostředí.[^cez-smr] Zpráva ČEPS přitom v obou scénářích počítá s tím, že „okolo roku 2035“ bude uveden do provozu SMR o čistém výkonu 285 MW.[^maf] Do roku 2035 tedy podle současných harmonogramů přibude nanejvýš tento malý reaktor; pokud se zpozdí, bude potřeba dozdrojování podle zprávy ČEPS spíše vyšší.

### C5. „Vše tak směřuje k výstavbě plynových elektráren.“

**Názor / prognóza; směr doložen, „vše“ přehnané.** ČTK při schválení mechanismu uvedla, že by měl „zejména v nejbližších letech […] fungovat hlavně pro plynové zdroje“.[^e15-km] Mechanismus je ale technologicky otevřený: mohou se ucházet i baterie, řízení spotřeby nebo přeshraniční kapacita, podmínkou je emisní limit 550 g CO₂/kWh, který vylučuje uhlí.[^ed-odklad][^ec-sa]

### C6. „Za tímto účelem zavádí česká vláda kapacitní mechanismy podporující výstavbu plynových zdrojů. Ty mají zajistit investorům návratnost nových elektráren.“

**Převážně pravda.** Mechanismus je zaveden a schválen (D1). Platí se za dostupnost výkonu v soutěžních aukcích, ucházet se mohou nové i stávající zdroje všech technologií, které splní emisní limit (tedy ne uhlí).[^ec-sa][^ed-odklad] Formulace „mají zajistit investorům návratnost“ odpovídá účelu podpory, nejde ale o garantovaný výnos.

## 5. Kapacitní mechanismus a odhad nákladů

### D1. „Podle vládního návrhu kapacitních mechanismů, který nyní posuzuje Evropská komise, by náklady na dotace pro plynové elektrárny měli platit spotřebitelé v distribuční složce ceny.“

**Zčásti nepravda, zčásti pravda, zčásti nepřesné.**

- „Nyní posuzuje“: **nepravda ke dni vydání.** Komise mechanismus schválila 16. 7. 2026 (případ SA.120741) s odhadovaným rozpočtem 3,1–6,2 mld. € na celou dobu trvání.[^ec-sa][^radio]
- „Platit budou spotřebitelé“: **pravda.** Podle Komise bude mechanismus financován z poplatků spotřebitelů.[^ec-sa]
- „V distribuční složce ceny“: **formálně nepřesné.** Podle Ekonomického deníku zákon zavádí samostatnou „cenu za kapacitní mechanismus“, kterou „reguluje Energetický regulační úřad tak, aby pokrývala alespoň ekonomicky oprávněné náklady provozovatele přenosové soustavy“.[^ed-prilepek] Nejde tedy o součást ceny za distribuci, ale o další regulovanou položku; pokud autor distribuční složkou myslel celou regulovanou část faktury, jak se běžně říká, tvrzení v podstatě sedí. Jak přesně se položka objeví na fakturách, zatím rozhodnuto není.

Hned následující věta článku přitom už začíná slovy „Schválená podpora umožní státu…“, takže si článek v tomto bodě sám odporuje.

Podstatné je i to, jak se náklady mezi odběratele rozpočítají. Pravidla EU pro státní podporu (CISAF) podle Ekonomického deníku stanoví, že „nejméně 90 % nákladů na kapacitní mechanismus musí být přiděleno spotřebitelům na základě jejich spotřeby během nejméně 1 % a nejvýše 5 % hodin (nebo obchodních intervalů) s nejvyšší cenou“.[^ed-chovani] ERÚ upozorňuje, že tato pravidla „mohou při striktním uplatnění vést k extrémním dopadům na některé skupiny zákazníků“, hlavně na průmysl.[^oen-eru] Platí tedy všichni odběratelé podle spotřeby v nejdražších hodinách, nejen domácnosti.

### D2. „Schválená podpora umožní státu v následujících deseti letech vypisovat aukce na podporu nových zdrojů, přičemž podpora začíná spuštěním elektrárny a potrvá patnáct let. Například elektrárna spuštěná v roce 2032 by tak dostávala podporu až do roku 2047. Tyto náklady bychom tudíž mohli platit až do konce padesátých let.“

**Převážně pravda.** Komise uvádí, že opatření „will run for 10 years as of July 2026, with contracts for a maximum of 15 years“.[^ec-sa] Hlavní aukce se podle Ekonomického deníku týká „období od listopadu 2032 a pokrývá období 15 let“;[^ed-odklad] podle oEnergetice ale „u hlavní aukce jde o posunutí z listopadu 2032 na listopad 2033“.[^oen-zpozdeni] Placení „až do konce padesátých let“ je možné za předpokladu, že se poslední aukce uskuteční na konci desetiletého období a dodávka začne až několik let po ní: například aukce v roce 2036, šest let přípravy a 15 let podpory dává rok 2057 (podmíněný vlastní výpočet; hlavní aukce se koná šest let před dodávkou[^oen-zpozdeni]). První aukce se odkládají; MPO očekává hlavní aukci „na přelomu ledna a února“ 2027.[^oen-zpozdeni]

### D3. „[…] belgická plynová elektrárna Flémalle, která v aukci získala kapacitní podporu přibližně 50 tisíc Eur na jeden megawatt instalovaného výkonu ročně po dobu právě patnácti let.“

**Nelze přesně ověřit; řádově pravděpodobně sedí.** Belgický provozovatel soustavy Elia ve zprávě o aukci z 31. 10. 2021 uvádí: „The highest Bid Price of the retained bids […] is equal to 49,993.18 €/MW/year“ a vážený průměr přijatých nabídek 31 671,57 €/MW/rok.[^elia-report] Aukce byla „pay-as-bid“, každý zdroj tedy dostává vlastní nabídnutou cenu, a zpráva neuvádí, který zdroj nejvyšší nabídku podal. 50 tisíc eur je tedy nejvyšší cena celé aukce; cenu samotné Flémalle z veřejné zprávy určit nelze (může jít právě o ni, ale také o nižší částku). Řádově článek neklame. Ceny se navíc vztahují k výkonu po uplatnění koeficientu spolehlivosti („after application of the derating factor“), ne k instalovanému výkonu: Flémalle (Les Awirs) má v aukci 805,35 MW[^elia-pr] při instalovaném výkonu 875 MW.[^bff] Patnáctiletá smlouva sedí.[^elia-pr] Ve prospěch autora: aktivistická organizace Beyond Fossil Fuels uvádí, že Flémalle získala „a 15 year contract of €650 million“;[^bff] to by odpovídalo zhruba 49,5 tisíce € na MW instalovaného výkonu ročně (650 mil. / 875 MW / 15 let, vlastní výpočet). Primární zdroj této částky se nepodařilo najít. Pro srovnání: v belgické aukci z října 2025 (dodávka 2029–30, převážně stávající zdroje) vyšla cena 27,3 tisíce €/MW/rok.[^ess]

### D4. „Finská studie zase odhaduje kapacitní podporu na 110 tisíc eur ročně za jednu megawattu výkonu paroplynových elektráren.“

**Převážně pravda.** Číslo odpovídá konferenčnímu článku dvou autorů z LUT University (Salmi a Honkapuro, IEEE ISGT Europe 2025): „€110000/MW/year for a CCGT regardless of the model used“.[^lut] Nejde o vládní ani oficiální odhad, ale o modelový výpočet pro finský trh. Autoři v témže abstraktu porovnávají náklady s hodnotou nedodané energie („clearly lower, at around €31.6 million per year“) a jejich otázka v názvu („Is a Capacity Remuneration Mechanism Worth the Cost?“) vyznívá vůči mechanismu skepticky.[^lut]

### D5. „Německá vláda schválila cenový strop v aukcích na 244 tisíc eur za megawatt.“

**Pravda; mezitím jsou k dispozici i skutečné výsledky.** Strop 244 000 € na MW sníženého výkonu ročně platí.[^bnetza-gebot] Spolková síťová agentura ale 3. 11. 2026, tři týdny před vydáním článku, zveřejnila výsledky první aukce: „Der durchschnittliche mengengewichtete Zuschlagswert liegt mit 155.296 Euro je rMW pro Jahr deutlich unter dem Höchstpreis von 244.000 Euro.“[^bnetza-pm] Přijaté nabídky se pohybovaly od 129 551 do 189 970 €.[^bnetza-gebot] Skutečná německá cena je tedy o 41 % vyšší než horní hranice, se kterou článek počítá (110 000 €), a zároveň 64 % stropu. Aukce byla otevřená elektrárnám i bateriím.[^bnetza-pm]

### D6. „Pokud by tedy kvůli rozvoji datacenter bylo nutné navýšit soutěžený objem o pět set megawattů, […] dodatečné náklady by se mohly pohybovat okolo 25 až 55 milionů eur ročně. Během patnácti let trvání podpory by tak spotřebitelé zaplatili v přepočtu deset až 21 miliard korun“

**Aritmetika sedí s malou odchylkou; vstupy jsou předpoklady.** 500 MW × 50 000 € = 25 mil. €/rok; 500 MW × 110 000 € = 55 mil. €/rok; za 15 let 375–825 mil. €. Při kurzu ČNB 24,435 Kč/€ (27. 11. 2026)[^cnb] je to 9,2–20,2 mld. Kč (nominálně, bez diskontování), tedy o něco méně než 10–21 mld. Kč v článku. Článek k tomu sám dodává: „pokud tedy bude vysoutěžená cena odpovídat zahraniční praxi a nepřiblíží se německým stropům. V takovém případě by náklady byly ještě násobně vyšší.“[^dr] Při skutečném německém průměru by náklady byly 1,4krát vyšší než horní odhad článku (21 mld. Kč), při německém stropu 2,1krát vyšší (28,5 a 44,7 mld. Kč, viz tabulka). Citlivost na zvolenou cenu (vlastní hypotetický výpočet pro nákup 500 MW uznaného, tj. sníženého výkonu, stejná doba; jednotlivé ceny pocházejí z různých trhů a typů zdrojů):

| Cena (€/MW/rok) | Odkud | Ročně | Za 15 let |
|---|---|---|---|
| 27 300 | Belgie, aukce 2025 (převážně stávající zdroje) | 334 mil. Kč | 5,0 mld. Kč |
| 50 000 | Belgie 2021, nejvyšší nabídka | 611 mil. Kč | 9,2 mld. Kč |
| 110 000 | finská modelová studie | 1 344 mil. Kč | 20,2 mld. Kč |
| 155 296 | Německo, skutečný průměr aukce 2026 (soutěžily elektrárny i úložiště) | 1 897 mil. Kč | 28,5 mld. Kč |
| 244 000 | Německo, strop | 2 981 mil. Kč | 44,7 mld. Kč |

Pro představu o měřítku: celý český mechanismus má podle Komise odhadované náklady 3,1–6,2 mld. € (asi 75–150 mld. Kč).[^ec-sa][^oen-150] Výpočet článku je lineární (objem × cena). Ve skutečnosti může dodatečná poptávka zvýšit i cenu, kterou dostane celý vysoutěžený objem, což by náklady zvýšilo; naopak pokud ji pokryjí levnější stávající zdroje nebo baterie, náklady klesnou. (Zda česká aukce platí všem jednotnou cenu, nebo každému jeho nabídku, se v primárním zdroji ověřit nepodařilo.)

### D7. „Tyto roční výdaje jsou srovnatelné s rozpočtem Národního úřadu pro kybernetickou a informační bezpečnost“

**Převážně pravda.** NÚKIB (kapitola 378 státního rozpočtu) vydal v roce 2025 691,0 mil. Kč[^mf-szu] a na rok 2026 má rozpočet 880 mil. Kč.[^lupa-nukib] Částka 25–55 mil. € je 611–1 344 mil. Kč, tedy 0,7–1,5násobek rozpočtu na rok 2026. Na dolní hranici srovnání sedí, na horní je velkorysé.

### D8. Skrytý předpoklad: 500 MW odběru datacenter = 500 MW navíc v mechanismu, jejichž náklady ponesou běžní spotřebitelé

**Názor / prognóza, zčásti doložený.** Článek tento krok nevysvětluje, a na něm přitom celý odhad stojí. Jde o dvě otázky: zda 500 MW odběru vyvolá potřebu 500 MW navíc vysoutěženého výkonu, a kdo náklady zaplatí. Článek píše, že „by tak spotřebitelé zaplatili“, v perexu mluví o prodražení „pro běžné spotřebitele“ a jinde o tom, že vše „nakonec doplatí běžní lidé“.[^dr]

- *Co pro něj mluví:* datacentrum odebírá téměř stále stejně, takže zvyšuje i špičku, podle které se výkon zajišťuje (úvaha tohoto rozboru). Nejsilnějším reálným dokladem je americký trh PJM: jeho nezávislý monitor spočítal, že poptávka datacenter zvýšila náklady kapacitního trhu za poslední čtyři aukce o 29,4 mld. USD, tedy 46,2 % všech kapacitních plateb.[^imm-jul] Monitor doporučuje datacentra z kapacitního trhu vyčlenit do samostatné aukce.[^imm-jul] Navíc tam efekt působil přes cenu celého objemu, ne jen přes přidané megawatty, takže lineární výpočet článku může náklady i podcenit.
- *Co proti němu mluví:* náklady mechanismu se podle pravidel EU rozpočítávají na všechny odběratele podle spotřeby v nejdražších hodinách (D1). Datacentrum s nepřetržitým odběrem by tak zaplatilo i svůj vlastní podíl, a domácnosti by nesly jen tu část, kterou by datacentra nepokryla. Kolik to bude, závisí na metodice, ke které ERÚ v listopadu 2026 „zahájil veřejnou konzultaci“.[^oen-eru] Irský regulátor CRU v prosinci 2025 rozhodl, že nová datacentra „will continue to be required to provide generation and/or storage capacity“ odpovídající jejich maximálnímu odběru a že musí nejméně 80 % roční spotřeby pokrýt z nových obnovitelných zdrojů v Irsku, na což mají šestiletou přechodnou lhůtu („a 6-year glide path“). Jde o podmínky připojení, které mohou přenos nákladů na ostatní omezit, ne o způsob rozúčtování kapacitních plateb.[^cru] Studie Duke University tvrdí, že velké odběry, které jsou ochotny krátce omezit spotřebu, lze připojit bez úměrného navýšení výkonu.[^dcd-duke] PJM je navíc trh v akutním nedostatku výkonu a jeho výsledky nelze bez dalšího přenést na český mechanismus (vlastní úvaha); monitor sám upozorňuje, že jeho čísla „are not forecasts or predictions of the outcome of any future BRA“ (budoucích aukcí).[^imm-jan]

## 6. Síť a velkoobchodní ceny

### E1. „Již dnes výrazně roste distribuční složka ceny elektřiny kvůli nezbytným investicím do posílení rozvodné sítě.“

**Převážně pravda pro rok 2024, od té doby mírný růst.** Samotná cena za distribuci na hladině nízkého napětí (průměr ČR) vzrostla podle ERÚ v roce 2024 o 31,6 % (z 1 516 na 1 996 Kč/MWh)[^eru-2024] a v roce 2025 podle Deníku o 3,6 % (na 2 068 Kč/MWh).[^denik-2025] Průměrnou cenu za distribuci pro rok 2026 se dohledat nepodařilo; celková regulovaná složka po převzetí podpory POZE státem klesla podle ERÚ o 15,1 %.[^businessinfo] Bez příspěvku na POZE (495 Kč/MWh v roce 2025)[^eru-zmena] vychází růst ostatních regulovaných položek asi o 3,3 % (2 277 → 2 352 Kč/MWh podle údajů ERÚ, vlastní výpočet). Investice jako důvod růstu ERÚ jmenuje: „Negativně se naopak projevuje potřeba investic související s připojováním nových zdrojů a celkovou transformací elektroenergetiky.“[^eru-2025-tz] Pro rok 2026 ERÚ mezi faktory, které regulované ceny zvyšují, uvádí „potřeba investic související s transformací energetiky a zajištěním bezpečnosti a spolehlivosti dodávek (do roku 2030 cca 187 mld. Kč)“.[^eru-2026-tk] Jaký podíl měly investice na skoku v roce 2024, rozbor neověřoval. (Článek netvrdí, že dnešní investice souvisejí s datacentry; ERÚ je spojuje hlavně s připojováním nových zdrojů.)

### E2. „Jen loni investoval ČEPS 10,8 miliard korun do přenosové sítě a ČEZ 19 miliard korun do distribuční sítě.“

**Převážně pravda v číslech, nepřesné v popisu.** 10,81 mld. Kč jsou investice „celé skupiny“ ČEPS, do níž od roku 2023 patří i plynárenské firmy NET4GAS a Gas Storage CZ, nejen investice do přenosové sítě.[^e15-ceps] ČEZ Distribuce v roce 2025 vynaložila 19,2 mld. Kč; peníze podle ČEZ „šly zejména do připojení zákaznických požadavků v oblasti obnovitelných zdrojů a nově i zařízení pro ukládání elektrické energie“.[^cez-19] Článek netvrdí, že tyto investice vyvolala datacentra; jde o ilustraci, kolik posilování sítě stojí. Ostatní distributoři (EG.D, PRE) v čísle nejsou.

### E3. „Je pravděpodobné, že kvůli vysoké spotřebě datových center by musela být síť dále posílena, což by vyžadovalo další náklady.“

**Názor / prognóza, rozumný; kdo by náklady nesl, článek neřeší.** Kdo se připojuje, platí podle vyhlášky 16/2016 Sb. podíl na nákladech připojení, například 320 000 Kč za MW rezervovaného příkonu na úrovni přenosové soustavy, a nadstandardní připojení „v plné výši“.[^vyhl-16] Posílení sítě dál od místa připojení hradí provozovatel sítě a ERÚ potřebu investic uvádí mezi faktory, které regulované ceny zvyšují (E1).[^eru-2026-tk] ČEZ Distribuce k připojování datacenter uvádí, že „často“ vyžaduje „rozvoj či posílení distribuční soustavy v dané lokalitě na hladině velmi vysokého napětí“.[^forbes] Zastánce namítne opak: ERÚ uvádí, že „úhrady navyšuje také klesající odběr elektřiny ze sítě“;[^eru-2025-tz] velký nový odběr tedy může pevné náklady sítě rozložit na více megawatthodin a jednotkové ceny naopak snížit. Který efekt převáží, žádný dohledaný český zdroj nevyčíslil. Zkušenost z Virginie: tamní parlamentní kontrolní úřad JLARC v roce 2024 zjistil, že datacentra platí plné náklady na vlastní obsluhu, ale náklady na nové zdroje by se zčásti přenesly na ostatní zákazníky (podle zpravodajství Cardinal News; originální zprávu se stáhnout nepodařilo).[^cardinal]

### E4. „Takzvaná závěrná elektrárna, […] je ta, která uspokojí poslední část poptávky. Její nabízená cena pak určuje výslednou cenu energie, a to i té z elektráren, které nabídly nižší cenu.“

**Převážně pravda.** Na denním trhu OTE se od přelomu září a října 2025 obchoduje po čtvrthodinách[^ote-2025] a cena je v rámci jedné nabídkové zóny jednotná: popis evropského párovacího algoritmu uvádí, že „all submitted orders in the same bidding zone will necessarily be subjected to the same unique clearing price“.[^euphemia] Článek vynechává, že český trh je propojen s evropským, takže cenu často určuje zdroj nebo nabídka v zahraničí.[^oen-zaporne-2025]

### E5. „Zvýšení poptávky tak bude nevyhnutelně znamenat, že závěrná elektrárna bude jiná a dražší, což zvýší cenu pro všechny.“

**Zavádějící: směr je správný, slovo „nevyhnutelně“ přehání.** Že vyšší poptávka při jinak stejné nabídce zvyšuje cenu, odpovídá ekonomické teorii. V propojeném evropském trhu ale několik set MW závěrný zdroj změnit nemusí, protože cenu určuje nabídka a poptávka celého regionu (vlastní úvaha). Kvantifikovanou evropskou studii vlivu datacenter na velkoobchodní ceny se nepodařilo najít. Zahraniční doklady ukazují souvislost, ne příčinu, a podporují spíš autora: Banca d'Italia (červen 2026) píše „Without making causal claims, we document that electricity demand associated with highly concentrated data-centre clusters is already correlated with upward pressure on local electricity prices, an effect that is likely to be understated in more aggregate national or global statistics“.[^bdi] Agentura Bloomberg podle PolitiFactu zjistila u amerických uzlů v blízkosti datacenter nárůst velkoobchodních cen „as much as 267%“; jde o korelaci a o americké lokální (uzlové) ceny.[^politifact]

### E6. „V posledních letech rostl počet hodin, ve kterých zdroje s nízkými provozními náklady, jako OZE či jádro, byly schopné uspokojit poptávku. […] Díky tomu jsme mohli pozorovat rostoucí počet hodin, kdy byla spotová cena elektřiny blízká nule nebo dokonce záporná.“

**Pravda do roku 2025; v roce 2026 trend oslabil.** Hodin se zápornou cenou bylo v ČR 119 v roce 2020, 8 v roce 2022 a 134 v roce 2023 (ČTK uvádí, že to bylo „meziročně o 126 hodin více“; pro rok 2022 ale tentýž text jinde uvádí 33 hodin),[^ctk-zaporne] a 322 v roce 2025 (392 včetně nulových).[^oen-zaporne-2025] OTE uvádí hodin s cenou pod 5 €/MWh 531 v roce 2024 a 561 v roce 2025.[^ote-2025] Od ledna do září 2026 bylo záporných hodin 278, „meziročně o 11,7 % méně“.[^oen-zaporne-2026] Zdroje růst připisují hlavně fotovoltaice a propojení trhů,[^oen-zaporne-2025] jádro jako příčinu neuvádějí.

### E7. „Tento trend by se však kvůli datovým centrům mohl zastavit či zvrátit, což by byla sice dobrá zpráva pro energetické společnosti, velmi špatná ale pro spotřebitele.“

**Názor / prognóza.** Počet záporných hodin v roce 2026 klesl z jiných důvodů než kvůli datacentrům: podle oEnergetice záporné ceny „rychle odezněly s obecně rostoucími cenami elektřiny“.[^oen-zaporne-2026] Zastánce datacenter namítne, že odběr v poledních hodinách přebytků snižuje omezování výroby z obnovitelných zdrojů; OTE vidí v záporných cenách příležitost pro „akumulace nebo řízení spotřeby“,[^ote-zaporne] což se ovšem týká datacenter jen tehdy, pokud spotřebu skutečně řídí podle cen. Kritik namítne, že v zimních večerech, kdy cenu určuje plyn, stálý odběr cenu zvyšuje.

### E8. „Útokem na peněženky Čechů tak není zelená politika, nýbrž výstavba datacenter poháněných plynovými elektrárnami.“

**Názor.** Článek nemíní přímé napájení z konkrétní plynové elektrárny, ale to, že dodatečnou potřebu výkonu v soustavě pokryjí hlavně nové plynové zdroje. Pro to mluví zaměření kapacitního mechanismu (C5). Je ale třeba rozlišit základní a dodatečnou potřebu: základní potřebu nových řiditelných zdrojů ČEPS spočítal ještě bez datacenter (B5, B8), takže plynové zdroje se budou stavět i bez nich; o kolik by ji datacentra zvýšila, nikdo nevyčíslil. K „zelené politice“: od roku 2026 hradí podporu podporovaných zdrojů energie (POZE: obnovitelné zdroje, kombinovaná výroba elektřiny a tepla a druhotné zdroje[^eru-poze]) stát, proto regulovaná složka pro domácnosti klesla o 15,1 %.[^businessinfo] Peníze ale nezmizely, jen se přesunuly do státního rozpočtu: ERÚ odhaduje celkové výdaje na POZE v roce 2026 na „cca 41,7 mld. Kč“; 24,6 mld. Kč z nich vláda vyčlenila už dříve;[^eru-2026-tk] změnovým výměrem z prosince 2025 pak ERÚ promítl rozhodnutí vlády, „čímž plně přenesla financování POZE na stát“,[^eru-zmena] tedy i zbylých asi 17,1 mld. Kč (41,7 − 24,6; vlastní výpočet). Celý stávající systém podpory je tedy řádově dražší než hypotetický dodatečný náklad, který článek připisuje datacentrům (0,6–1,3 mld. Kč ročně, D6); jde ale o různě vymezené výdaje, takže srovnání ukazuje jen řád. A investice ČEZ Distribuce v roce 2025 šly hlavně na připojení obnovitelných zdrojů a baterií (E2). Obě strany tu mají argument.

## 7. Závěr článku: suverenita a rizika AI

### F1. „Výsledkem nebude nic jiného než prodražení elektrické energie pro běžné spotřebitele.“

**Názor / prognóza; jistota není podložena.** Mezinárodní energetická agentura v roce 2026 píše, že „if the right mix of policies and infrastructure investment are in place, increases in electricity demand do not necessarily raise prices. However, data centres can create special challenges for electricity affordability“.[^iea-2026] Zda čeští spotřebitelé zaplatí víc, závisí na tom, kolik projektů vznikne (A1–A5), jak se rozpočítají náklady (D1, D8, E3) a zda datacentra přinesou vlastní zdroje nebo flexibilitu (D8). Článek tyto proměnné nerozebírá. Americký PJM ukazuje, že riziko je reálné; Irsko ukazuje, že regulace může po datacentrech požadovat vlastní zdroje.

### F2. „V kontextu dopadů na energetiku a s rostoucími varovnými signály ohledně rizik cvičení ještě silnějších modelů může být zodpovědnější tato datová centra vůbec nepostavit.“

**Existence varovných signálů je doložená, doporučení je názor.** Článek neuvádí, o jaké signály jde. Nejvýznamnějším souhrnem je mezinárodní zpráva o bezpečnosti AI z roku 2026 (International AI Safety Report), na které se podílelo přes 100 odborníků. Ta mimo jiné uvádí, že „more evidence has emerged of AI systems being used in real-world cyberattacks“ a že pokrok ve vědeckých schopnostech AI „heightened concerns about misuse in biological weapons development“.[^iasr] Zároveň ale „does not endorse any particular policy or regulatory approach“ a uvádí, že „There is substantial uncertainty about how fast future progress will be“ a že „experts disagree“, zda vývojáři dokážou vyvíjet výkonnější systémy efektivnějším využitím zdrojů.[^iasr] Jinak k věci přistupuje Evropská unie, která rizika AI reguluje, ale AI gigafactories zároveň podporuje jako infrastrukturu „dedicated to the development and training of next-generation AI models“,[^ec-giga] i česká vláda (A7). Spor o rizika AI je jiná otázka než cena elektřiny; článek je v závěru spojuje.

### F3. „Postavit menší množství serverů, kde by byly provozovány veřejnosti dostupné modely na suverénní infrastruktuře pro potřeby státu, aby naše citlivá data nebyla odesílána americkým technologickým megakorporacím, může být v současné geopolitické situaci nezbytné.“

**Fakticky podložená premisa, doporučení je názor.** Americký zákon CLOUD Act (18 U.S.C. § 2713) ukládá americkým poskytovatelům na základě amerického soudního nebo úředního příkazu uchovat či vydat data, která mají v držení, „regardless of whether such communication, record, or other information is located within or outside of the United States“.[^cloud] Obava je tedy právně podložená. Velikost „několika desítek MW“ viz A7.

## 8. Co článek nezmiňuje

**Argumenty, které by doplnil zastánce datacenter:**

- ČEPS významný dopad žádostí datacenter na přenosovou soustavu nečeká (B8).[^forbes]
- Podle IEA se datacentra mají na růstu spotřeby elektřiny v EU do roku 2030 podílet asi 10 %; zbytek tvoří elektrifikace a průmysl.[^iea-eu]
- Náklady mechanismu nesou všichni odběratelé včetně velkých, podle spotřeby v nejdražších hodinách (D1, D8); Irsko podmiňuje připojení nových datacenter vlastní výrobou nebo akumulací.[^cru]
- Velký nový odběr rozkládá pevné náklady sítě na více megawatthodin; ERÚ naopak uvádí, že klesající odběr ze sítě úhrady zvyšuje (E3).[^eru-2025-tz]
- Technologické firmy podle IEA uzavřely v roce 2025 asi 40 % všech firemních smluv o nákupu elektřiny z obnovitelných zdrojů.[^iea-2026]
- Největší český projekt má sloužit i státu jako suverénní kapacita (A7).[^mpo-giga]
- Odpadní teplo lze využít k vytápění; v Česku jde ale zatím o jednotlivé pilotní instalace.[^lupa-teplo]
- Podporu POZE (asi 41,7 mld. Kč v roce 2026) hradí od letoška stát, tedy daňoví poplatníci; je řádově vyšší než dodatečné náklady, které článek připisuje datacentrům (E8).[^eru-2026-tk]

**Argumenty, které by doplnil kritik datacenter:**

- V Irsku spotřebovala datacentra v roce 2024 22 % měřené elektřiny (2015: 5 %).[^cso]
- Dublin a Amsterdam musely nové projekty kvůli síti pozastavit; v evropských uzlech se na připojení čeká v průměru sedm až deset let.[^iea-eu]
- Na americkém trhu PJM zvýšila poptávka datacenter náklady kapacitního trhu o 29,4 mld. USD (46,2 %), které nesou všichni odběratelé, tedy i ostatní zákazníci (D8).[^imm-jul]
- Skutečná cena v první německé aukci (155 296 €/MW/rok) je vyšší než horní hranice, se kterou článek počítá (D5).[^bnetza-pm]
- MPO podle Forbesu „žádnou analýzou“ vývoje datacenter do roku 2030 nedisponuje.[^forbes]
- V extrémním počasí vychází potřeba nových zdrojů v roce 2035 na 3 500–4 100 MW, ne 1 600–1 900 MW (B5).[^maf]

## Souhrnná tabulka verdiktů

| # | Tvrzení (zkráceně) | Verdikt |
|---|---|---|
| A1 | Plány na stovky MW | Převážně pravda |
| A2 | Ralsko 86 MW + Prague Gateway 126 MW | Nepravda |
| A3 | CRA 100% vlastní Cordiant | Převážně pravda |
| A4 | „Druhá Ostrava“ | Převážně pravda podmíněně; vstup 212 MW neplatí |
| A5 | 500 MW realistických | Názor / prognóza |
| A6 | Datacentra čistě k tréninku | Nelze ověřit |
| A7 | Státu stačí desítky MW | Názor |
| B1 | Spotřeba poroste strmě | Názor / prognóza |
| B2 | Uhlí vyrábí přes třetinu | Pravda |
| B3 | Nemáme plán náhrady uhlí | Zavádějící |
| B4 | ČEPS: 72 → 80 TWh do 2030 | Zavádějící (ve zprávě tato čísla nejsou) |
| B5 | Potřeba 1 600–1 900 MW v 2035 | Pravda |
| B6 | Až dvojnásobek Počerad | Převážně pravda |
| B7 | Desítky hodin nedostatku ročně | Zavádějící |
| B8 | ČEPS nezohledňuje datacentra | Převážně pravda |
| B9 | Síť není připravená | Názor / prognóza |
| C1 | Vítr a slunce lze instalovat rychle | Převážně pravda (v kontextu) |
| C2 | Odpor proti větru roste | Pravda |
| C3 | Vítr vyrábí nejvíc v zimě | Převážně pravda |
| C4 | Jádro ne v krátkém a středním horizontu | Názor / prognóza |
| C5 | Vše směřuje k plynu | Názor / prognóza |
| C6 | Vláda zavádí kapacitní mechanismy | Převážně pravda |
| D1 | Komise „nyní posuzuje“; platí spotřebitelé v distribuční složce | Nepravda (schváleno) / pravda (platí spotřebitelé) / formálně nepřesné (distribuční složka) |
| D2 | Aukce 10 let, podpora 15 let | Převážně pravda |
| D3 | Flémalle ~50 tis. €/MW instalovaného výkonu | Nelze přesně ověřit (řádově pravděpodobně sedí) |
| D4 | Finská studie 110 tis. € | Převážně pravda |
| D5 | Německý strop 244 tis. € | Pravda |
| D6 | 10–21 mld. Kč za 15 let | Aritmetika sedí s malou odchylkou (9,2–20,2) |
| D7 | Srovnatelné s rozpočtem NÚKIB | Převážně pravda |
| D8 | 500 MW odběru = 500 MW navíc placených spotřebiteli | Názor / prognóza |
| E1 | Distribuční složka výrazně roste | Převážně pravda (skok 2024, poté mírně) |
| E2 | ČEPS 10,8 mld., ČEZ 19 mld. | Převážně pravda |
| E3 | Síť bude třeba dál posílit | Názor / prognóza |
| E4 | Cenu určuje závěrná elektrárna | Převážně pravda |
| E5 | Vyšší poptávka „nevyhnutelně“ zvýší cenu | Zavádějící |
| E6 | Přibývá hodin s nulovou či zápornou cenou | Pravda (do 2025) |
| E7 | Datacentra trend zvrátí | Názor / prognóza |
| E8 | Útokem na peněženky jsou datacentra, ne zelená politika | Názor |
| F1 | Výsledkem nebude nic jiného než zdražení | Názor / prognóza |
| F2 | Tréninková datacentra raději nestavět | Signály doloženy, doporučení názor |
| F3 | Suverenita dat vůči US firmám | Premisa doložena, doporučení názor |

## Zdroje

Všechny odkazy byly otevřeny 27. 11. 2026.

[^dr]: Ondřej Altman: [Výstavba datacenter je útokem na peněženky Čechů](https://denikreferendum.cz/clanek/239648-vystavba-datacenter-je-utokem-na-penezenky-cechu), Deník Referendum, 27. 11. 2026, 12.32. Profil autora na stránce článku.
[^pauseai]: [PauseAI Proposal](https://pauseai.info/proposal), PauseAI. „Implement a temporary pause on the training of the most powerful general AI systems, until we know how to build them safely and keep them under democratic control.“
[^wiki-dr]: [Deník Referendum](https://cs.wikipedia.org/wiki/Den%C3%ADk_Referendum), česká Wikipedie. „český nezávislý internetový deník s levicovým zaměřením“.
[^forbes]: [Datacentra místo oceláren: jak „svatyně AI“ dopadají na českou energetiku](https://forbes.cz/datacentra-misto-ocelaren-jak-svatyne-ai-dopadaji-na-ceskou-energetiku/), Forbes Česko, 16. 9. 2026.
[^cra-pr]: [Tisková zpráva CRA o zahájení stavby Prague Gateway DC](https://www.cra.cz/files/clanky_upld/press-release-start-building-prague-gateway-dc-08-09-2025.pdf), České Radiokomunikace, 8. 9. 2025. „A 26 MW power supply is provided for the data centre.“ „[…] for training language AI models.“
[^e15-gi21]: [V Česku vznikne další obří datacentrum pro AI](https://www.e15.cz/byznys/v-cesku-vznikne-dalsi-obri-datacentrum-pro-ai-prazska-firma-jedno-chysta-i-ve-finsku-vedle-googlu-1427033), e15, 4. 9. 2025. „Vzniknout by měl komplex s kapacitou 20 megawattů.“
[^e15-ralsko]: Jan Sedlák: [Planý poplach. Obří AI datacentrum v Ralsku nevznikne, investor spekulativní projekt ruší](https://www.e15.cz/byznys/plany-poplach-obri-ai-datacentrum-v-ralsku-nevznikne-investor-spekulativni-projekt-rusi-1436163), e15, 7. 10. 2026.
[^lupa-giga]: Jan Sedlák: [Česko chce do nejvyšší ligy. Chystaná AI gigatovárna zvládne až 100 MW](https://www.lupa.cz/clanky/cesko-chce-do-nejvyssi-ligy-chystana-ai-gigatovarna-zvladne-az-100-mw-investor-je-na-znackach/), Lupa.cz, 23. 7. 2025. „CRA samy chtějí rozjet datacentrum s výkonem 26 MW. V případě schválení gigafactory se lze dostat na 77 MW, ale lze jít až na 100 MW.“
[^macquarie]: [Macquarie agrees sale of České Radiokomunikace to Cordiant Digital Infrastructure](https://www.macquarie.com/be/en/about/news/2021/macquarie-agrees-sale-of-ceske-radiokomunikace-to-cordiant-digital-infrastructure.html), Macquarie, 4. 5. 2021.
[^lupa-zbraslav]: [Na Zbraslavi začala stavba největšího datacentra u nás](https://www.lupa.cz/clanky/na-zbraslavi-zacala-stavba-nejvetsiho-datacentra-u-nas-a-dalsi-se-chysta-v-severnich-cechach/), Lupa.cz, září 2025. „Vytvořena pro to byla samostatná firma CRA Prague Gateway DC.“
[^mei-ostrava]: [Monitorovací emisní inventura 2020, statutární město Ostrava](https://fajnova.cz/wp-content/uploads/2022/02/MEI_2020_Ostrava.pdf), tabulky 7–10 (městský majetek 37 044 MWh, terciární sektor 407 626 MWh, domácnosti 259 342 MWh, veřejné osvětlení 17 278 MWh).
[^eru-2025]: [Roční zpráva o provozu ES ČR 2025](https://eru.gov.cz/sites/default/files/obsah/prilohy/eruelektro2025.pdf), ERÚ, 2026. „Tuzemská brutto spotřeba elektřiny za rok 2025 se zvýšila na hodnotu 68,7 TWh“; „Celková výroba elektřiny brutto v roce 2025 dosáhla hodnoty 76,4 TWh“; hnědé uhlí 25 231,5 GWh, černé uhlí 1 132,3 GWh; tab. 6 instalovaný výkon; tab. 3.1 měsíční výroba.
[^cordiant]: [Cordiant Digital Infrastructure Limited, Annual Report for the year ended 31 March 2026](https://wp-cordiantdigitaltrust-2022.s3.eu-west-2.amazonaws.com/media/2026/06/CORDIANT-AR-PROOF-09-18.06.26-FINAL.pdf), červen 2026. Seznam dceřiných společností, oddíl „Held indirectly“: „České Radiokomunikace a.s. | Czech Republic | 100% | 100%“; „Cordiant Digital Infrastructure Limited (the Company; LSE ticker: CORD) was incorporated and registered in Guernsey on 4 January 2021“.
[^denik-ostrava]: Břetislav Lapisz: [Spotřeba elektřiny: V ČR stagnuje, v Ostravě stoupá](https://www.denik.cz/ekonomika/spotrebaelektrina20080208/), Deník.cz, 8. 2. 2008. „Rekordní spotřebu elektřiny 1,636 miliardy kilowatthodin dodali loni energetici odběratelům v Ostravě.“ Nezapočtena je spotřeba ArcelorMittal Ostrava, „která si svou spotřebu prakticky sama pokrývá vlastní výrobou“.
[^ed-prilepek]: [Místo 5 radních jen tři. Přílepek zúží vedení energetického regulátora](https://ekonomickydenik.cz/misto-peti-radnich-tri-eru-prilepek/), Ekonomický deník, 2026.
[^ed-chovani]: [„Teď tu pračku nezapínej.“ Jak nový model podpory energetiky změní chování Čechů](https://ekonomickydenik.cz/kapacitni-mechanismy-zmeni-chovani-cechu/), Ekonomický deník, 2026 (citace pravidel Evropské komise pro státní podporu).
[^oen-eru]: [ERÚ varuje před kapacitními mechanismy. Očekává extrémní dopad na průmysl](https://oenergetice.cz/trh-s-elektrinou/eru-varuje-pred-extremnimi-dopady-plateb-za-kapacitni-mechanismy-nejvice-je-odskace-prumysl), oEnergetice.cz, 19. 11. 2026. „Účastníci trhu musí podle ní uhradit nejméně 90 % nákladů v intervalech, které odpovídají 1 až 5 % nejvyšších cen na denním trhu v příslušném roce.“
[^eru-2024]: [Ceny 2024, prezentace z tiskové konference](https://eru.gov.cz/sites/default/files/obsah/prilohy/tkceny2024prezentace.pdf), ERÚ, listopad 2023. Tabulka „Meziroční změny v regulované složce elektřiny na hladině nízkého napětí 2023/2024 – průměr ČR“: „Cena za distribuci elektřiny 1516,30 1995,79 +31,6 %“.
[^denik-2025]: [Ceny elektřiny a plynu 2025](https://www.denik.cz/cesko/ceny-elektriny-a-plynu-2025/), Deník.cz. Tabulka: „Cena za distribuci elektřiny | 1995,79 | 2068,02 | +3,6“.
[^eru-zmena]: [Tisková zpráva ERÚ ke změnovému cenovému výměru](https://eru.gov.cz/sites/default/files/obsah/prilohy/20251229tzzmenovycenovyvymer.docx), 29. 12. 2025. „Příspěvek na POZE v případě domácností dosahoval výše 495 Kč/MWh (bez DPH)“.
[^eru-2025-tz]: [Tisková zpráva ERÚ k cenovým rozhodnutím na rok 2025](https://eru.gov.cz/sites/default/files/obsah/prilohy/20241129tzcenovarozhonutieru2025.pdf), 29. 11. 2024.
[^eru-2026-tk]: [Cenová rozhodnutí 2026, prezentace z tiskové konference](https://eru.gov.cz/sites/default/files/obsah/prilohy/tkceny2026.pdf), ERÚ, listopad 2025. Snímek „Vlivy na regulované složky elektřiny“; „Celkové výdaje na POZE v roce 2026 odhadujeme na cca 41,7 mld. Kč.“; „Dosud vláda vyčlenila dotaci ze státního rozpočtu 24,6 mld. Kč.“
[^euphemia]: [EUPHEMIA Public Description: Single Price Coupling Algorithm](https://www.nemo-committee.eu/assets/files/euphemia-public-description.pdf), NEMO Committee, 18. 12. 2025, oddíl 4.2.
[^lupa-4dc]: Jan Sedlák: [V ČR vznikají čtyři velká datacentra pro AI, staví se v Mostě či atomovém krytu](https://www.lupa.cz/clanky/v-cr-vznikaji-ctyri-velka-datacentra-pro-ai-stavi-se-v-moste-ci-atomovem-krytu-a-rusove-rozjeli-vyvoj-v-praze/), Lupa.cz, 25. 11. 2025. „Dohromady tedy půjde o skoro 50 megawatt.“ (Most); „Na začátek se počítá s kapacitou čtyři megawatty […], na konci může jíž až o 25 megawatt“ (sic). (Kanice); „Dohromady by mohla dosáhnout na hodnotu mezi 100 až 200 megawatty.“
[^ceps-zp]: [Zdrojová přiměřenost](https://www.ceps.cz/cs/zdrojova-primerenost), ČEPS (nejnovější zpráva MAF je MAF CZ 2023).
[^ceps-ap]: [Analýza potřebnosti zdrojů](https://www.ceps.cz/cs/analyza-potrebnosti-zdroju), ČEPS.
[^kuuk-iris]: [Rozhodnutí ze zjišťovacího řízení k záměru „IRIS – Institute of Research and Informative Systems“ (ULK1340)](https://portal.cenia.cz/eiasea/download/RUlBX1VMSzEzNDBfemppc3RvdmFjaURPQ18xNjI0NDI3NjM4Njg1MTQyNTk1NC5wZGY/ULK1340_zjistovaci.pdf), Krajský úřad Ústeckého kraje, 3. 11. 2025.
[^masterdc]: [MasterDC přináší do Česka první AI datacentrum](https://www.master.cz/), MasterDC (titulní stránka, bez data).
[^eru-poze]: [Pokud vyrábím nebo chci vyrábět elektřinu z podporovaných zdrojů energie (POZE), jaké právní předpisy…](https://eru.gov.cz/pokud-vyrabim-nebo-chci-vyrabet-elektrinu-z-podporovanych-zdroju-energie-dale-jen-poze-jake-pravni), ERÚ, aktualizováno 12. 12. 2025 (zákon č. 165/2012 Sb. upravuje podporu elektřiny z obnovitelných zdrojů, „kombinované výroby elektřiny a tepla a druhotných energetických zdrojů“).
[^oen-2018]: [Spotřeba elektřiny v ČR loni vzrostla na rekordních 73,9 TWh](https://oenergetice.cz/energetika-v-cr/spotreba-elektriny-v-cr-loni-vzrostla-na-rekordnich-739-twh), oEnergetice.cz (článek z roku 2019 o datech za rok 2018; v záhlaví stránky se zobrazuje aktuální datum). Tabulka v článku končí řádkem „2018 | 88,00 | 73,94“.
[^ctk-giga]: [Vláda schválila projekt podpory vybudování AI Gigafactory v Česku](https://www.ceskenoviny.cz/zpravy/2841914), ČTK, 22. 6. 2026. „vývoj, trénink a provoz nejpokročilejších systémů umělé inteligence“.
[^mpo-giga]: [Vláda podpořila zapojení Česka do evropské soutěže o AI gigafactory](https://www.businessinfo.cz/clanky/vlada-podporila-zapojeni-ceska-do-evropske-souteze-o-ai-gigafactory/), MPO / BusinessInfo.cz, 22. 6. 2026. „Stát ji bude moci využívat například pro digitalizaci veřejné správy, bezpečné zpracování citlivých dat“.
[^maf]: [Hodnocení zdrojové přiměřenosti ES ČR do roku 2040 (MAF CZ 2023)](https://www.ceps.cz/cs/ke-stazeni/zdrojova-primerenost/hodnoceni-zdrojove-primerenosti/maf-cz-2023.pdf), ČEPS, říjen 2024. Citace ze s. 47 (spotřeba), z kapitol o výsledcích scénářů (LOLE, citlivostní analýza) a z tab. 7.2 (dozdrojování).
[^wnn]: [Czech-KHNP Dukovany contract signed after court lifts injunction](https://world-nuclear-news.org/articles/czech-supreme-court-lifts-ban-on-signing-dukovany-contract), World Nuclear News, 4. 6. 2025. „The contract for the completion of Dukovany has just been signed.“
[^ct-dukovany]: [Přípravy Dukovan pokračují podle plánu, řekl Havlíček. Stavba by měla začít v roce 2029](https://ct24.ceskatelevize.cz/clanek/domaci/ministr-havlicek-predstavi-dalsi-kroky-ke-stavbe-novych-bloku-dukovan-370374), ČT24, 16. 2. 2026. „První blok by měl být zprovozněn v roce 2036.“
[^ec-sa]: Tisková zpráva Evropské komise ze 16. 7. 2026 ke schválení českého kapacitního mechanismu (SA.120741), citováno podle úplného znění na [IEU Monitoring](https://ieu-monitoring.com/editorial/clean-industrial-deal-state-aid-eu-commission-approves-czech-capacity-mechanism/1245894/) (web Komise automatický přístup nepovolil). „The capacity mechanism will be financed through consumer charges, with an estimated overall budget ranging from €3.1 billion to €6.2 billion“; „These parties include existing and new generation assets, storage and cross-border capacity. There is also a possibility for demand-side response“; „The measure will run for 10 years as of July 2026, with contracts for a maximum of 15 years.“
[^radio]: [Brussels approves Czech system for construction of new power generation sources](https://english.radio.cz/brussels-approves-czech-system-construction-new-power-generation-sources-8892305), Radio Prague International, červenec 2026.
[^ctk-pocerady]: [ČEZ plánuje postavit v Počeradech na Lounsku další dvě paroplynové elektrárny](https://www.ceskenoviny.cz/zpravy/2726107), ČTK, 26. 9. 2025. „již fungující paroplynová elektrárna 876 MW. K ní chce ČEZ dobudovat druhý paroplynový zdroj o elektrickém výkonu 250 MW a třetí s výkonem 750 MW.“
[^echo-havlicek]: [Konec uhlí v roce 2033 byl energetický blábol, říká Havlíček](https://www.echo24.cz/a/HR8Gn/zpravy-ekonomika-rok-2033-byl-nesmysl-marketing-uhli-havlicek-vlada-valka-iran-elektrarny), Echo24, 7. 4. 2026.
[^ctk-maf]: [Česko může mít v budoucnu nedostatek energetických zdrojů, uvedl ČEPS](https://www.ceskenoviny.cz/zpravy/cesko-muze-mit-v-budoucnu-nedostatek-energetickych-zdroju-uvedl-ceps/2589463), ČTK, 31. 10. 2024. „bude podle podniku nutné do roku 2035 zajistit zdroje s výkonem 1600 až 1900 MW.“
[^cez-ppc]: [Provozované paroplynové elektrárny](https://www.cez.cz/cs/o-cez/vyrobni-zdroje/paroplynove-a-plynove-zdroje/provozovane-paroplynove-elektrarny), ČEZ. „Celkový výkon paroplynového cyklu je tedy 888 MW.“
[^oen-vitr]: [Loni bylo v ČR zprovozněno pět nových větrných elektráren](https://oenergetice.cz/vetrne-elektrarny/loni-bylo-v-cr-zprovozneno-pet-novych-vetrnych-elektraren-letos-nejspis-zadna), oEnergetice.cz / ČTK, 4. 2. 2026 (o roce 2025). „povolovací procesy od dokončení zařízení někdy trvají až dva roky“.
[^oen-referenda]: [Co stojí za porážkou větrníků v referendech?](https://oenergetice.cz/obnovitelne-zdroje/co-stoji-za-porazkou-vetrniku-v-referendech-dezinformace-akceleracni-zony-ale-i-nekomunikace-vlady), oEnergetice.cz (převzato z Ekonews.cz), 17. 10. 2026. „Z jednadvaceti referend, které proběhly o větrnících o uplynulém volebním víkendu, jen jedno dopadlo ve prospěch jejich výstavby.“
[^ct-zony]: [Vláda zmenšila plochu pro výstavbu větrných elektráren](https://ct24.ceskatelevize.cz/clanek/ekonomika/vlada-zmensila-plochu-pro-akceleracni-zony-na-vystavbu-vetrnych-elektraren-375995), ČT24, 27. 7. 2026.
[^oen-67]: [Kde už větrné elektrárny stojí, lidé častěji hlasují pro další výstavbu](https://oenergetice.cz/vetrne-elektrarny/kde-uz-vetrne-elektrarny-stoji-lide-casteji-hlasuji-pro-dalsi-vystavbu), oEnergetice.cz, 5. 10. 2026.
[^cez-smr]: [SMR project at Temelín moves to the next phase](https://www.cez.cz/sustainability/en/news/smr-project-at-temelin-moves-to-the-next-phase.-cez-submits-key-eia-documentation-240570), ČEZ. „CEZ has submitted the Environmental Impact Assessment (EIA) documentation to the Ministry of the Environment“.
[^e15-km]: [Česko může zadotovat elektrárny až 150 miliardami korun. Počítá hlavně s podporou výroby z plynu](https://www.e15.cz/byznys/prumysl-a-energetika/cesko-muze-zadotovat-elektrarny-az-150-miliardami-pocita-hlavne-s-podporou-vyroby-z-plynu-1434389), e15 / ČTK, 19. 7. 2026.
[^ed-odklad]: [Odklad o 2 měsíce. Soutěž na podporu nových elektráren se nedaří](https://ekonomickydenik.cz/odklad-2-mesice-plynove-elektrarny/), Ekonomický deník, 21. 9. 2026. „Hlavní soutěž se týká období od listopadu 2032 a pokrývá období 15 let.“
[^oen-zpozdeni]: [Plynová budoucnost Česka: stát nabral zpoždění](https://oenergetice.cz/elektroenergetika/plynova-budoucnost-ceska-stat-nabral-zpozdeni-pri-vyberu-zaloznich-zdroju-ktere-nahradi-uhelne-elektrarny), oEnergetice.cz, 2026. „Předpokládám, že vlastní aukce bude na přelomu ledna a února příštího roku“ (ředitel odboru MPO).
[^elia-report]: [CRM Auction Report Y-4 2025-2026](https://web.archive.org/web/2024id_/https://www.elia.be/-/media/project/elia/elia-site/grid-data/adequacy/crm-auction-results/20211031_y-4-auction-report-for-delivery-period-2025-2026_en.pdf), Elia, 31. 10. 2021 (archivní kopie; web Elia automatický přístup blokuje).
[^elia-pr]: [CRM: results of first auction now available](https://web.archive.org/web/2023id_/https://www.elia.be/-/media/project/elia/shared/documents/press-releases/2021/20211031_crm-results-of-first-auction-now-available_en_v2.pdf), Elia, 31. 10. 2021 (archivní kopie). „Vilvoorde (796.25 MW) and Les Awirs (805.35 MW)“; „awarded for periods of 8 and 15 years“. Les Awirs leží v obci Flémalle ([VRT NWS](https://www.vrt.be/vrtnws/nl/2021/10/31/een-vlaamse-en-een-waalse-gascentrale-krijgen-subsidies-om-kernr/), 31. 10. 2021).
[^bff]: [Gas plant profile: Flémalle, Belgium](https://beyondfossilfuels.org/2026/02/23/gas-plant-profile-flemalle-belgium), Beyond Fossil Fuels (aktivistická organizace), 23. 2. 2026. „The Flémalle CCGT plant (875 MW)“.
[^ess]: [Batteries make strong contribution in Belgium's latest capacity market auctions](https://www.ess-news.com/2025/11/03/batteries-make-strong-contribution-in-belgiums-latest-capacity-market-auctions/), ESS News, 3. 11. 2025. „The clearing price stood at €27.3 k/MW/year“.
[^lut]: J. Salmi, S. Honkapuro: Is a Capacity Remuneration Mechanism Worth the Cost? A Case Study of Finland, IEEE PES ISGT Europe 2025, [abstrakt přes OpenAlex](https://api.openalex.org/works/doi:10.1109/ISGTEurope64741.2025.11305613), DOI 10.1109/ISGTEurope64741.2025.11305613. Plný text nebyl dostupný.
[^bnetza-gebot]: [StromVKG: 1. Gebotstermin](https://www.bundesnetzagentur.de/1111198), Bundesnetzagentur. „Zulässiger Höchstwert: 244.000 EUR/MW reduzierte Leistung pro Jahr“; nejnižší a nejvyšší přijatá nabídka 129 551 a 189 970 €.
[^bnetza-pm]: [Tisková zpráva k výsledkům 1. aukce StromVKG](https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2026/20261103_StromVKG.html), Bundesnetzagentur, 3. 11. 2026.
[^cnb]: [Kurzy devizového trhu, 27. 11. 2026](https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/denni_kurz.txt), ČNB. „EMU|euro|1|EUR|24,435“.
[^oen-150]: [Českým odběratelům přijde účet za kapacitní mechanismy](https://oenergetice.cz/db/ceskym-odberatelum-prijde-ucet-za-kapacitni-mechanismy-zaplati-az-150-miliard-kc), oEnergetice.cz, 30. 7. 2026. „odhadovanými náklady ve výši 75 až 150 miliard Kč. Nejde ovšem o částku za jediný rok“.
[^mf-szu]: [Návrh státního závěrečného účtu za rok 2025, sešit H](https://mf.gov.cz/assets/attachments/2026-04-30_H-Ukazatele-kapitol-statniho-rozpoctu.pdf), MF, 30. 4. 2026. Kapitola 378 NÚKIB, výdaje celkem skutečnost 691 001,64 tis. Kč.
[^lupa-nukib]: [Kyberúřad opět dostane více peněz](https://www.lupa.cz/aktuality/kyberurad-opet-dostane-vice-penez-rad-by-jeste-vice-celi-tlaku-na-platy-a-zajisteni-cinnosti/), Lupa.cz, 2026. „Kyberúřad má podle údajů ministerstva financí na letošek naplánovaný rozpočet 880 milionů korun.“
[^imm-jul]: [Market Monitor Report to the Members Committee](https://www.monitoringanalytics.com/reports/Presentations/2026/IMM_MC_Market_Monitor_Report_20260728.pdf), Monitoring Analytics (nezávislý monitor trhu PJM), 28. 7. 2026. „over the last four capacity market auctions equal $29.4B, or 46.2 percent of total capacity market charges“; „data center load should be removed from the capacity market and procured through a dedicated auction“.
[^imm-jan]: [Analysis of the 2027/2028 RPM Base Residual Auction, Part A](https://www.monitoringanalytics.com/reports/Reports/2026/IMM_Analysis_of_the_20272028_RPM_Base_Residual_Auction_Part_A_20260105.pdf), Monitoring Analytics, 5. 1. 2026.
[^cru]: [The CRU publishes its decision on new electricity connection policy for data centres](https://www.cru.ie/about-us/news/the-cru-publishes-its-decision-on-new-electricity-connection-policy-for-data-centres/), Commission for Regulation of Utilities (Irsko), prosinec 2025. „required to provide generation and/or storage capacity, either onsite or local in proximity to match the requested data centre maximum import demand capacity“.
[^dcd-duke]: [Data centers could unlock 76GW of US grid capacity through optional curtailment](https://www.datacenterdynamics.com/en/news/data-centers-could-unlock-76gw-of-us-grid-capacity-through-optional-curtailment-report/), DatacenterDynamics, únor 2025 (o studii Duke University „Rethinking Load Growth“; originál nebyl dostupný).
[^e15-ceps]: [ČEPS loni zvýšil zisk o 35 procent a rekordně investoval](https://www.e15.cz/byznys/prumysl-a-energetika/ceps-loni-zvysil-zisk-o-35-procent-a-rekordne-investoval-1433910), e15, 2026. „Investice celé skupiny loni činily přes 10,81 miliardy korun“; „Od roku 2023 do skupiny patří také plynárenské podniky NET4GAS a Gas Storage CZ“.
[^cez-19]: [Náklady na úpravy sítí ČEZ Distribuce se letos vyšplhaly na 19,2 mld. korun](https://www.cez.cz/nextcez/cs/pro-media/tiskove-zpravy/naklady-na-upravy-siti-cez-distribuce-se-letos-vysplhaly-na-192-mld.-korun-229886), ČEZ, prosinec 2025.
[^vyhl-16]: [Vyhláška č. 16/2016 Sb., o podmínkách připojení k elektrizační soustavě, úplné znění 2026](https://www.cezdistribuce.cz/file/edee/distribuce/legislativa/16_2016_sb._2026.pdf), § 11, § 13 a příloha 2.
[^cardinal]: [Data centers driving immense increase in Virginia energy demand, report says](https://cardinalnews.org/2024/12/10/data-centers-driving-immense-increase-in-virginia-energy-demand-report-says/), Cardinal News, 10. 12. 2024. „data centers pay the full costs of their own electric service, the capital costs associated with adding new sources of power would be partly passed onto other customers.“
[^ote-2025]: [Rok OTE 2025 v číslech](https://www.ote-cr.cz/cs/o-spolecnosti/pro-media/TZ_20260130_rok%20OTE-2025-v-cislech-shrnuti-roku.pdf), OTE, 30. 1. 2026. „na přelomu září a října 2025 pak i na denním trhu s elektřinou“; „V roce 2025 trhy zaznamenaly 561 hodin s velmi nízkou (<5EUR/MWh) až zápornou hodnotou, rok předtím to bylo 531 hodin“.
[^oen-zaporne-2025]: [Rok 2025 ve znamení záporných cen elektřiny](https://oenergetice.cz/trh-s-elektrinou/rok-2025-ve-znameni-zapornych-cen-elektriny-nove-rekordy-padaly-v-cesku-i-za-hranicemi), oEnergetice.cz, 2026. „Do záporu loni cena elektřiny na místním trhu klesla během celkem 322 hodin, při započtení nulových cen by se poté jednalo o 392 hodin.“
[^ctk-zaporne]: [Záporné ceny elektřiny](https://www.ceskenoviny.cz/zpravy/2481160), ČTK, začátek 2024 (počty hodin za roky 2020–2023).
[^oen-zaporne-2026]: [Počet záporných cen je letos v ČR nižší](https://oenergetice.cz/trh-s-elektrinou/pocet-zapornych-cen-je-letos-v-cr-nizsi-trend-ovsem-neni-stejny-napric-evropou), oEnergetice.cz, 2026. „od ledna do září 2026 celkem 278 hodin se zápornou cenou elektřiny, meziročně o 11,7 % méně.“
[^ote-zaporne]: [Výkyvy cen: záporné či nízké ceny elektřiny](https://www.ote-cr.cz/cs/o-spolecnosti/zpravy_ote/tz_20250715_vykyvy-cen_zaporne-ci-nizke-ceny-elektriny.pdf), OTE, 15. 7. 2025.
[^bdi]: [Questioni di Economia e Finanza n. 1014](https://www.bancaditalia.it/pubblicazioni/qef/2026-1014/QEF_1014_26.pdf), Banca d'Italia, červen 2026.
[^politifact]: [How much have data centers increased electricity prices?](https://api.politifact.com/factchecks/2026/jun/12/elizabeth-warren/data-centers-rising-electricity-costs/), PolitiFact, 12. 6. 2026. „The 267% figure […] is for wholesale costs rather than residential bills.“
[^businessinfo]: [Od ledna 2026 nižší ceny elektřiny pro domácnosti a firmy](https://www.businessinfo.cz/clanky/od-ledna-2026-nizsi-ceny-elektriny-pro-domacnosti-a-firmy-eru-vydal-zmenovy-cenovy-vymer/), BusinessInfo.cz, prosinec 2025. Nízké napětí: 2 772 → 2 352 Kč/MWh, −15,1 %.
[^iea-2026]: [Data centre electricity use surged in 2025](https://www.iea.org/news/data-centre-electricity-use-surged-in-2025-even-with-tightening-bottlenecks-driving-a-scramble-for-solutions), IEA, 2026. „accounted for around 40% of all corporate power purchase agreements for renewables signed in 2025“.
[^iasr]: [International AI Safety Report 2026](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026), únor 2026; [Extended Summary for Policymakers](https://internationalaisafetyreport.org/publication/2026-report-extended-summary-policymakers).
[^ec-giga]: [AI Factories](https://digital-strategy.ec.europa.eu/en/policies/ai-factories), Evropská komise.
[^cloud]: [18 U.S. Code § 2713](https://www.law.cornell.edu/uscode/text/18/2713), Cornell Law School LII.
[^iea-eu]: [Overcoming energy constraints is key to delivering on Europe's data centre goals](https://www.iea.org/commentaries/overcoming-energy-constraints-is-key-to-delivering-on-europe-s-data-centre-goals), IEA, 2025. „data centres are expected to account for 10% of electricity demand growth in the European Union to 2030“; „Dublin and Amsterdam have had to pause new projects, citing the lack of grid availability“; „queues […] that average seven to ten years“.
[^lupa-teplo]: [V Brně začali v bytovém domě vytápět odpadním teplem ze serverů](https://www.lupa.cz/aktuality/v-brne-zacali-v-bytovem-dome-vytapet-odpadnim-teplem-ze-serveru/), Lupa.cz, listopad 2025.
[^cso]: [Data Centres Metered Electricity Consumption 2024](https://www.cso.ie/en/releasesandpublications/ep/p-dcmec/datacentresmeteredelectricityconsumption2024/), Central Statistics Office (Irsko). „5% in 2015, 21% in 2023, 22% in 2024“.
