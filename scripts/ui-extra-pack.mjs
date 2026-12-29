/**
 * 14-language UI additions for Admin-1 Country Regions, Science SVG quizzes, and Catalog Pagination.
 */

export const EXTRA_UI_BY_LANG = {
  en: {
    categories: { admin1: 'Country Regions', science: 'Science & Diagrams' },
    menu: {
      showMore: 'Show more ({{count}} left)',
      admin1Title: 'Regions of {{country}}',
      admin1Desc: 'Interactive map of {{count}} administrative regions of {{country}}.',
    },
    tests: {
      'anatomy-organs': { title: 'Human Internal Organs', description: 'Identify 10 major human organs on a clean anatomical diagram.' },
      'anatomy-skeleton': { title: 'Human Skeleton', description: 'Locate 12 key bones of the human skeletal system.' },
      'biology-cell': { title: 'Animal Cell Structure', description: 'Explore 10 essential organelles inside a eukaryotic cell.' },
      'astronomy-solar-system': { title: 'Solar System', description: 'The Sun, 8 planets, Asteroid Belt, and Kuiper Belt.' },
      'earth-structure': { title: 'Earth & Atmosphere Layers', description: 'From the inner core all the way up to the exosphere.' },
    },
  },
  ru: {
    categories: { admin1: 'Регионы стран', science: 'Наука и схемы' },
    menu: {
      showMore: 'Показать ещё (осталось {{count}})',
      admin1Title: 'Регионы: {{country}}',
      admin1Desc: 'Интерактивная карта {{count}} административных регионов страны {{country}}.',
    },
    tests: {
      'anatomy-organs': { title: 'Анатомия: Внутренние органы', description: '10 главных внутренних органов человека на интерактивной схеме.' },
      'anatomy-skeleton': { title: 'Анатомия: Скелет человека', description: '12 ключевых костей скелета человека.' },
      'biology-cell': { title: 'Биология: Строение клетки', description: '10 основных органоидов эукариотической клетки.' },
      'astronomy-solar-system': { title: 'Астрономия: Солнечная система', description: 'Солнце, 8 планет, пояс астероидов и пояс Койпера.' },
      'earth-structure': { title: 'Строение Земли и атмосферы', description: 'От внутреннего ядра Земли до экзосферы.' },
    },
  },
  nl: {
    categories: { admin1: 'Regio’s per land', science: 'Wetenschap' },
    menu: { showMore: 'Toon meer (nog {{count}})', admin1Title: 'Regio’s van {{country}}', admin1Desc: 'Interactieve kaart van {{count}} regio’s van {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomie: Inwendige organen', description: 'Herken 10 belangrijke organen op een heldere anatomische kaart.' },
      'anatomy-skeleton': { title: 'Anatomie: Menselijk skelet', description: 'Vind 12 belangrijke botten van het menselijk skelet.' },
      'biology-cell': { title: 'Biologie: Celstructuur', description: 'Ontdek 10 essentiële organellen in een dierlijke cel.' },
      'astronomy-solar-system': { title: 'Astronomie: Zonnestelsel', description: 'De Zon, 8 planeten, planetoïdengordel en Kuipergordel.' },
      'earth-structure': { title: 'Aarde & Atmosfeerlagen', description: 'Van de binnenkern tot aan de exosfeer.' },
    },
  },
  fr: {
    categories: { admin1: 'Régions par pays', science: 'Sciences & Schémas' },
    menu: { showMore: 'Afficher plus ({{count}} restants)', admin1Title: 'Régions : {{country}}', admin1Desc: 'Carte interactive des {{count}} régions de {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomie : Organes internes', description: 'Identifiez 10 organes majeurs sur un schéma anatomique épuré.' },
      'anatomy-skeleton': { title: 'Anatomie : Squelette humain', description: 'Localisez 12 os clés du squelette humain.' },
      'biology-cell': { title: 'Biologie : Structure cellulaire', description: 'Explorez 10 organites essentiels d’une cellule animale.' },
      'astronomy-solar-system': { title: 'Astronomie : Système solaire', description: 'Le Soleil, 8 planètes, ceinture d’astéroïdes et de Kuiper.' },
      'earth-structure': { title: 'Structure de la Terre', description: 'Du noyau interne jusqu’à l’exosphère.' },
    },
  },
  de: {
    categories: { admin1: 'Regionen nach Land', science: 'Wissenschaft' },
    menu: { showMore: 'Mehr anzeigen (noch {{count}})', admin1Title: 'Regionen: {{country}}', admin1Desc: 'Interaktive Karte der {{count}} Regionen von {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomie: Innere Organe', description: 'Erkenne 10 wichtige Organe auf einem klaren Schema.' },
      'anatomy-skeleton': { title: 'Anatomie: Menschliches Skelett', description: 'Finde 12 zentrale Knochen des menschlichen Skeletts.' },
      'biology-cell': { title: 'Biologie: Zellaufbau', description: 'Entdecke 10 wichtige Organellen einer Tierzelle.' },
      'astronomy-solar-system': { title: 'Astronomie: Sonnensystem', description: 'Sonne, 8 Planeten, Asteroidengürtel und Kuipergürtel.' },
      'earth-structure': { title: 'Aufbau der Erde & Atmosphäre', description: 'Vom inneren Erdkern bis zur Exosphäre.' },
    },
  },
  zh: {
    categories: { admin1: '各国行政区', science: '科学与图解' },
    menu: { showMore: '加载更多（剩余 {{count}}）', admin1Title: '{{country}}行政区划', admin1Desc: '{{country}} {{count}} 个一级行政区的互动地图测验。' },
    tests: {
      'anatomy-organs': { title: '解剖学：人体内脏', description: '在极简人体图上识别 10 个主要内脏器官。' },
      'anatomy-skeleton': { title: '解剖学：人体骨骼', description: '找出人体骨骼系统的 12 块关键骨骼。' },
      'biology-cell': { title: '生物学：细胞结构', description: '探索动物细胞内部的 10 种主要细胞器。' },
      'astronomy-solar-system': { title: '天文学：太阳系', description: '太阳、八大行星、小行星带与柯伊伯带。' },
      'earth-structure': { title: '地球结构与大气层', description: '从地球内核一直到外逸层。' },
    },
  },
  ja: {
    categories: { admin1: '各国の地方・州', science: '科学・図解' },
    menu: { showMore: 'もっと見る（残り{{count}}件）', admin1Title: '{{country}}の行政区分', admin1Desc: '{{country}}の{{count}}の地域・州を学ぶ地図クイズ。' },
    tests: {
      'anatomy-organs': { title: '解剖学：人体の内臓', description: 'シンプルな人体図で10の主要臓器を当てよう。' },
      'anatomy-skeleton': { title: '解剖学：人体の骨格', description: '人間の骨格を構成する12の主要な骨を特定しよう。' },
      'biology-cell': { title: '生物学：細胞の構造', description: '動物細胞内の10の重要な細胞小器官を学ぼう。' },
      'astronomy-solar-system': { title: '天文学：太陽系', description: '太陽、8つの惑星、小惑星帯とカイパーベルト。' },
      'earth-structure': { title: '地球の構造と大気圏', description: '地球の内核から外気圏までの層構造。' },
    },
  },
  pl: {
    categories: { admin1: 'Regiony krajów', science: 'Nauka i schematy' },
    menu: { showMore: 'Pokaż więcej (pozostało {{count}})', admin1Title: 'Regiony: {{country}}', admin1Desc: 'Interaktywna mapa {{count}} regionów administracyjnych kraju {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomia: Narządy wewnętrzne', description: 'Rozpoznaj 10 głównych narządów człowieka na przejrzystym schemacie.' },
      'anatomy-skeleton': { title: 'Anatomia: Szkielet człowieka', description: 'Wskaż 12 kluczowych kości ludzkiego szkieletu.' },
      'biology-cell': { title: 'Biologia: Budowa komórki', description: 'Poznaj 10 najważniejszych organelli komórki zwierzęcej.' },
      'astronomy-solar-system': { title: 'Astronomia: Układ Słoneczny', description: 'Słońce, 8 planet, pas planetoid i pas Kuipera.' },
      'earth-structure': { title: 'Budowa Ziemi i atmosfery', description: 'Od jądra wewnętrznego aż po egzosferę.' },
    },
  },
  uk: {
    categories: { admin1: 'Регіони країн', science: 'Наука і схеми' },
    menu: { showMore: 'Показати ще (залишилось {{count}})', admin1Title: 'Регіони: {{country}}', admin1Desc: 'Інтерактивна карта {{count}} адміністративних регіонів країни {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Анатомія: Внутрішні органи', description: '10 головних внутрішніх органів людини на інтерактивній схемі.' },
      'anatomy-skeleton': { title: 'Анатомія: Скелет людини', description: '12 ключових кісток скелета людини.' },
      'biology-cell': { title: 'Біологія: Будова клітини', description: '10 основних органел еукаріотичної клітини.' },
      'astronomy-solar-system': { title: 'Астрономія: Сонячна система', description: 'Сонце, 8 планет, пояс астероїдів і пояс Койпера.' },
      'earth-structure': { title: 'Будова Землі та атмосфери', description: 'Від внутрішнього ядра Землі до екзосфери.' },
    },
  },
  it: {
    categories: { admin1: 'Regioni dei paesi', science: 'Scienza e Schemi' },
    menu: { showMore: 'Mostra altri ({{count}} rimasti)', admin1Title: 'Regioni: {{country}}', admin1Desc: 'Mappa interattiva delle {{count}} regioni di {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomia: Organi interni', description: 'Identifica 10 organi principali su uno schema anatomico pulito.' },
      'anatomy-skeleton': { title: 'Anatomia: Scheletro umano', description: 'Individua 12 ossa chiave dello scheletro umano.' },
      'biology-cell': { title: 'Biologia: Struttura cellulare', description: 'Esplora 10 organelli essenziali di una cellula animale.' },
      'astronomy-solar-system': { title: 'Astronomia: Sistema Solare', description: 'Il Sole, 8 pianeti, fascia degli asteroidi e di Kuiper.' },
      'earth-structure': { title: 'Struttura della Terra', description: 'Dal nucleo interno fino all’esosfera.' },
    },
  },
  es: {
    categories: { admin1: 'Regiones por país', science: 'Ciencia y Esquemas' },
    menu: { showMore: 'Mostrar más ({{count}} restantes)', admin1Title: 'Regiones de {{country}}', admin1Desc: 'Mapa interactivo de {{count}} regiones administrativas de {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomía: Órganos internos', description: 'Identifica 10 órganos principales en un esquema anatómico limpio.' },
      'anatomy-skeleton': { title: 'Anatomía: Esqueleto humano', description: 'Ubica 12 huesos clave del sistema óseo humano.' },
      'biology-cell': { title: 'Biología: Estructura celular', description: 'Explora 10 orgánulos esenciales de una célula animal.' },
      'astronomy-solar-system': { title: 'Astronomía: Sistema Solar', description: 'El Sol, 8 planetas, cinturón de asteroides y de Kuiper.' },
      'earth-structure': { title: 'Capas de la Tierra y Atmósfera', description: 'Desde el núcleo interno hasta la exosfera.' },
    },
  },
  pt: {
    categories: { admin1: 'Regiões por país', science: 'Ciência e Diagramas' },
    menu: { showMore: 'Mostrar mais ({{count}} restantes)', admin1Title: 'Regiões: {{country}}', admin1Desc: 'Mapa interativo de {{count}} regiões administrativas de {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'Anatomia: Órgãos internos', description: 'Identifique 10 órgãos principais em um diagrama anatômico limpo.' },
      'anatomy-skeleton': { title: 'Anatomia: Esqueleto humano', description: 'Localize 12 ossos principais do esqueleto humano.' },
      'biology-cell': { title: 'Biologia: Estrutura celular', description: 'Explore 10 organelas essenciais de uma célula animal.' },
      'astronomy-solar-system': { title: 'Astronomia: Sistema Solar', description: 'O Sol, 8 planetas, cinturão de asteroides e de Kuiper.' },
      'earth-structure': { title: 'Camadas da Terra e Atmosfera', description: 'Do núcleo interno até a exosfera.' },
    },
  },
  he: {
    categories: { admin1: 'מחוזות ומדינות', science: 'מדע ודיאגרמות' },
    menu: { showMore: 'הצג עוד (נותרו {{count}})', admin1Title: 'מחוזות: {{country}}', admin1Desc: 'מפה אינטראקטיבית של {{count}} מחוזות ואזורים ב-{{country}}.' },
    tests: {
      'anatomy-organs': { title: 'אנטומיה: איברים פנימיים', description: 'זהו 10 איברים מרכזיים בגוף האדם על תרשים נקי.' },
      'anatomy-skeleton': { title: 'אנטומיה: שלד האדם', description: 'מצאו 12 עצמות עיקריות במערכת השלד.' },
      'biology-cell': { title: 'ביולוגיה: מבנה התא', description: 'חקרו 10 אברונים חיוניים בתא בעל חיים.' },
      'astronomy-solar-system': { title: 'אסטרונומיה: מערכת השמש', description: 'השמש, 8 כוכבי הלכת, חגורת האסטרואידים וקויפר.' },
      'earth-structure': { title: 'מבנה כדור הארץ והאטמוספירה', description: 'מהגלעין הפנימי ועד האקסוספירה.' },
    },
  },
  ar: {
    categories: { admin1: 'مناطق الدول', science: 'العلوم والمخططات' },
    menu: { showMore: 'عرض المزيد (المتبقي {{count}})', admin1Title: 'مناطق: {{country}}', admin1Desc: 'خريطة تفاعلية لـ {{count}} منطقة إدارية في {{country}}.' },
    tests: {
      'anatomy-organs': { title: 'التشريح: الأعضاء الداخلية', description: 'تعرّف على 10 أعضاء رئيسية في جسم الإنسان.' },
      'anatomy-skeleton': { title: 'التشريح: الهيكل العظمي', description: 'حدد 12 عظمة رئيسية في الهيكل العظمي البشري.' },
      'biology-cell': { title: 'الأحياء: تركيب الخلية', description: 'استكشف 10 عضيات أساسية داخل الخلية الحيوانية.' },
      'astronomy-solar-system': { title: 'الفلك: المجموعة الشمسية', description: 'الشمس و8 كواكب وحزام الكويكبات وحزام كايبر.' },
      'earth-structure': { title: 'طبقات الأرض والغلاف الجوي', description: 'من اللب الداخلي للأرض حتى الإكسوسفير.' },
    },
  },
};
