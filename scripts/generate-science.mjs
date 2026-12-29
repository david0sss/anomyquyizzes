/**
 * Generates public/maps/svg/{testId}.meta.json (with 14-language translations for all 52 elements)
 * and src/data/tests/science-registry.json for the 5 minimalist scientific SVG quizzes.
 *
 * Run: node scripts/generate-science.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'maps', 'svg');
const REGISTRY_OUT = path.join(ROOT, 'src', 'data', 'tests', 'science-registry.json');

const LANGS = ['en', 'ru', 'nl', 'fr', 'de', 'zh', 'ja', 'pl', 'uk', 'it', 'es', 'pt', 'he', 'ar'];

// Helper: [en, ru, nl, fr, de, zh, ja, pl, uk, it, es, pt, he, ar]
function buildLocalEntities(table) {
  const result = {};
  for (const l of LANGS) result[l] = {};
  for (const [id, names] of Object.entries(table)) {
    const enName = names[0];
    LANGS.forEach((lang, idx) => {
      const name = names[idx] || enName;
      result[lang][id] = {
        name,
        ...(name !== enName ? { synonyms: [enName] } : {}),
      };
    });
  }
  return result;
}

const SCIENCE_QUIZZES = [
  {
    id: 'anatomy-organs',
    svgUrl: '/maps/svg/anatomy-organs.svg',
    viewBox: '0 0 600 760',
    previewIcon: 'anatomy',
    coverImage: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=640&q=75',
    terms: {
      brain: ['Brain','Мозг','Hersenen','Cerveau','Gehirn','大脑','脳','Mózg','Мозок','Cervello','Cerebro','Cérebro','מוח','الدماغ'],
      lungs: ['Lungs','Лёгкие','Longen','Poumons','Lunge','肺','肺','Płuca','Легені','Polmoni','Pulmones','Pulmões','ריאות','الرئتان'],
      heart: ['Heart','Сердце','Hart','Cœur','Herz','心脏','心臓','Serce','Серце','Cuore','Corazón','Coração','לב','القلب'],
      liver: ['Liver','Печень','Lever','Foie','Leber','肝脏','肝臓','Wątroba','Печінка','Fegato','Hígado','Fígado','כבד','الكبد'],
      stomach: ['Stomach','Желудок','Maag','Estomac','Magen','胃','胃','Żołądek','Шлунок','Stomaco','Estómago','Estômago','קיבה','المعدة'],
      spleen: ['Spleen','Селезёнка','Milt','Rate','Milz','脾脏','脾臓','Śledziona','Селезінка','Milza','Bazo','Baço','טחול','الطحال'],
      pancreas: ['Pancreas','Поджелудочная железа','Alvleesklier','Pancréas','Bauchspeicheldrüse','胰腺','膵臓','Trzustka','Підшлункова залоза','Pancreas','Páncreas','Pâncreas','לבלב','البنكرياس'],
      kidneys: ['Kidneys','Почки','Nieren','Reins','Nieren','肾脏','腎臓','Nerki','Нирки','Reni','Riñones','Rins','כליות','الكليتان'],
      large_intestine: ['Large Intestine','Толстый кишечник','Dikke darm','Gros intestin','Dickdarm','大肠','大腸','Jelito grube','Товстий кишечник','Intestino crasso','Intestino grueso','Intestino grosso','המעי הגס','الأمعاء الغليظة'],
      small_intestine: ['Small Intestine','Тонкий кишечник','Dunne darm','Intestin grêle','Dünndarm','小肠','小腸','Jelito cienkie','Тонкий кишечник','Intestino tenue','Intestino delgado','Intestino delgado','המעי הדק','الأمعاء الدقيقة'],
    },
  },
  {
    id: 'anatomy-skeleton',
    svgUrl: '/maps/svg/anatomy-skeleton.svg',
    viewBox: '0 0 600 820',
    previewIcon: 'anatomy',
    coverImage: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?auto=format&fit=crop&w=640&q=75',
    terms: {
      skull: ['Skull','Череп','Schedel','Crâne','Schädel','颅骨','頭蓋骨','Czaszka','Череп','Cranio','Cráneo','Crânio','גולגולת','الجمجمة'],
      spine: ['Spine','Позвоночник','Wervelkolom','Colonne vertébrale','Wirbelsäule','脊柱','背骨','Kręgosłup','Хребет','Colonna vertebrale','Columna vertebral','Coluna vertebral','עמוד השדרה','العمود الفقري'],
      clavicle: ['Clavicle','Ключица','Sleutelbeen','Clavicule','Schlüsselbein','锁骨','鎖骨','Obojczyk','Ключиця','Clavicola','Clavícula','Clavícula','עצם הבריח','الترقوة'],
      ribs: ['Ribs','Рёбра','Ribben','Côtes','Rippen','肋骨','肋骨','Żebra','Ребра','Costole','Costillas','Costelas','צלעות','الأضلاع'],
      sternum: ['Sternum','Грудина','Borstbeen','Sternum','Brustbein','胸骨','胸骨','Mostek','Грудина','Sterno','Esternón','Esterno','עצם החזה','القص'],
      humerus: ['Humerus','Плечевая кость','Opperarmbeen','Humérus','Oberarmknochen','肱骨','上腕骨','Kość ramienna','Плечова кістка','Omero','Húmero','Úmero','עצם הזרוע','العضد'],
      radius: ['Radius','Лучевая кость','Spaakbeen','Radius','Speiche','桡骨','橈骨','Kość promieniowa','Променева кістка','Radio','Radio','Rádio','חישור','الكعبرة'],
      ulna: ['Ulna','Локтевая кость','Ellepijp','Cubitus','Elle','尺骨','尺骨','Kość łokciowa','Ліктьова кістка','Ulna','Cúbito','Ulna','גומד','الزند'],
      pelvis: ['Pelvis','Таз','Bekken','Bassin','Becken','骨盆','骨盤','Miednica','Таз','Bacino','Pelvis','Pelve','אגן','الحوض'],
      femur: ['Femur','Бедренная кость','Dijbeen','Fémur','Oberschenkelknochen','股骨','大腿骨','Kość udowa','Стегнова кістка','Femore','Fémur','Fêmur','עצם הירך','الفخذ'],
      tibia: ['Tibia','Большеберцовая кость','Scheenbeen','Tibia','Schienbein','胫骨','脛骨','Kość piszczelowa','Великогомілкова кістка','Tibia','Tibia','Tíbia','שוקה','الظنبوب'],
      fibula: ['Fibula','Малоберцовая кость','Kuitbeen','Péroné','Wadenbein','腓骨','腓骨','Kość strzałkowa','Малогомілкова кістка','Perone','Peroné','Fíbula','שוקית','الشظية'],
    },
  },
  {
    id: 'biology-cell',
    svgUrl: '/maps/svg/biology-cell.svg',
    viewBox: '0 0 800 620',
    previewIcon: 'science',
    coverImage: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=640&q=75',
    terms: {
      membrane: ['Cell Membrane','Клеточная мембрана','Celmembraan','Membrane cellulaire','Zellmembran','细胞膜','細胞膜','Błona komórkowa','Клітинна мембрана','Membrana cellulare','Membrana celular','Membrana celular','קרום התא','الغشاء الخلوي'],
      cytoplasm: ['Cytoplasm','Цитоплазма','Cytoplasma','Cytoplasme','Zytoplasma','细胞质','細胞質','Cytoplazma','Цитоплазма','Citoplasma','Citoplasma','Citoplasma','ציטופלזמה','السيتوبلازم'],
      nucleus: ['Nucleus','Ядро','Celkern','Noyau','Zellkern','细胞核','細胞核','Jądro komórkowe','Ядро','Nucleo','Núcleo','Núcleo','גרעין התא','النواة'],
      nucleolus: ['Nucleolus','Ядрышко','Nucleolus','Nucléole','Kernkörperchen','核仁','核小体','Jąderko','Ядерце','Nucleolo','Nucléolo','Nucléolo','גרעינון','النوية'],
      er: ['Endoplasmic Reticulum','ЭПР','Endoplasmatisch reticulum','Réticulum endoplasmique','Endoplasmatisches Retikulum','内质网','小胞体','Siateczka śródplazmatyczna','ЕПР','Reticolo endoplasmatico','Retículo endoplasmático','Retículo endoplasmático','רשתית תוך-פלזמית','الشبكة الإندوبلازمية'],
      golgi: ['Golgi Apparatus','Аппарат Гольджи','Golgi-apparaat','Appareil de Golgi','Golgi-Apparat','高尔基体','ゴルジ体','Aparat Golgiego','Апарат Гольджі','Apparato di Golgi','Aparato de Golgi','Complexo de Golgi','מערכת גולג׳י','جهاز غولجي'],
      mitochondria: ['Mitochondria','Митохондрии','Mitochondriën','Mitochondries','Mitochondrien','线粒体','ミトコンドリア','Mitochondria','Мітохондрії','Mitocondri','Mitocondrias','Mitocôndrias','מיטוכונדריה','الميتوكوندريا'],
      ribosomes: ['Ribosomes','Рибосомы','Ribosomen','Ribosomes','Ribosomen','核糖体','リボソーム','Rybosomy','Рибосоми','Ribosomi','Ribosomas','Ribossomos','ריבוזומים','الريبوسومات'],
      lysosomes: ['Lysosomes','Лизосомы','Lysosomen','Lysosomes','Lysosomen','溶酶体','リソソーム','Lizosomy','Лізосоми','Lisosomi','Lisosomas','Lisossomos','ליזוזומים','الليسوسومات'],
      centrioles: ['Centrioles','Центриоли','Centriolen','Centrioles','Zentriolen','中心粒','中心小体','Centriole','Центріолі','Centrioli','Centriolos','Centríolos','צנטריולים','المريكزات'],
    },
  },
  {
    id: 'astronomy-solar-system',
    svgUrl: '/maps/svg/astronomy-solar-system.svg',
    viewBox: '-45 0 1060 540',
    previewIcon: 'astronomy',
    coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=640&q=75',
    terms: {
      sun: ['Sun','Солнце','Zon','Soleil','Sonne','太阳','太陽','Słońce','Сонце','Sole','Sol','Sol','שמש','الشمس'],
      mercury: ['Mercury','Меркурий','Mercurius','Mercure','Merkur','水星','水星','Merkury','Меркурій','Mercurio','Mercurio','Mercúrio','כוכב חמה','عطارد'],
      venus: ['Venus','Венера','Venus','Vénus','Venus','金星','金星','Wenus','Венера','Venere','Venus','Vênus','נוגה','الزهرة'],
      earth: ['Earth','Земля','Aarde','Terre','Erde','地球','地球','Ziemia','Земля','Terra','Tierra','Terra','כדור הארץ','الأرض'],
      mars: ['Mars','Марс','Mars','Mars','Mars','火星','火星','Mars','Марс','Marte','Marte','Marte','מאדים','المريخ'],
      asteroid_belt: ['Asteroid Belt','Пояс астероидов','Planetoïdengordel','Ceinture d’astéroïdes','Asteroidengürtel','小行星带','小惑星帯','Pas planetoid','Пояс астероїдів','Fascia degli asteroidi','Cinturón de asteroides','Cinturão de asteroides','חגורת האסטרואידים','حزام الكويكبات'],
      jupiter: ['Jupiter','Юпитер','Jupiter','Jupiter','Jupiter','木星','木星','Jowisz','Юпітер','Giove','Júpiter','Júpiter','צדק','المشتري'],
      saturn: ['Saturn','Сатурн','Saturnus','Saturne','Saturn','土星','土星','Saturn','Сатурн','Saturno','Saturno','Saturno','שבתאי','زحل'],
      uranus: ['Uranus','Уран','Uranus','Uranus','Uranus','天王星','天王星','Uran','Уран','Urano','Urano','Urano','אורנוס','أورانوس'],
      neptune: ['Neptune','Нептун','Neptunus','Neptune','Neptun','海王星','海王星','Neptun','Нептун','Nettuno','Neptuno','Netuno','נפטון','نبتون'],
      kuiper_belt: ['Kuiper Belt','Пояс Койпера','Kuipergordel','Ceinture de Kuiper','Kuipergürtel','柯伊伯带','カイパーベルト','Pas Kuipera','Пояс Койпера','Fascia di Kuiper','Cinturón de Kuiper','Cinturão de Kuiper','חגורת קויפר','حزام كايبر'],
    },
  },
  {
    id: 'earth-structure',
    svgUrl: '/maps/svg/earth-structure.svg',
    viewBox: '0 0 800 640',
    previewIcon: 'earth',
    coverImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=640&q=75',
    terms: {
      inner_core: ['Inner Core','Внутреннее ядро','Binnenkern','Noyau interne','Innerer Kern','内核','内核','Jądro wewnętrzne','Внутрішнє ядро','Nucleo interno','Núcleo interno','Núcleo interno','גלעין פנימי','اللب الداخلي'],
      outer_core: ['Outer Core','Внешнее ядро','Buitenkern','Noyau externe','Äußerer Kern','外核','外核','Jądro zewnętrzne','Зовнішнє ядро','Nucleo esterno','Núcleo externo','Núcleo externo','גלעין חיצוני','اللب الخارجي'],
      mantle: ['Mantle','Мантия','Mantel','Manteau','Erdmantel','地幔','マントル','Płaszcz Ziemi','Мантія','Mantello','Manto','Manto','מעטפת','الوشاح'],
      crust: ['Crust','Земная кора','Aardkorst','Croûte terrestre','Erdkruste','地壳','地殻','Skorupa ziemska','Земна кора','Crosta terrestre','Corteza terrestre','Crosta terrestre','קרום כדור הארץ','القشرة الأرضية'],
      troposphere: ['Troposphere','Тропосфера','Troposfeer','Troposphère','Troposphäre','对流层','対流圏','Troposfera','Тропосфера','Troposfera','Troposfera','Troposfera','טרופוספירה','التروبوسفير'],
      stratosphere: ['Stratosphere','Стратосфера','Stratosfeer','Stratosphère','Stratosphäre','平流层','成層圏','Stratosfera','Стратосфера','Stratosfera','Estratosfera','Estratosfera','סטרטוספירה','الستراتوسفير'],
      mesosphere: ['Mesosphere','Мезосфера','Mesosfeer','Mésosphère','Mesosphäre','中间层','中間圏','Mezosfera','Мезосфера','Mesosfera','Mesosfera','Mesosfera','מזוספירה','الميزوسفير'],
      thermosphere: ['Thermosphere','Термосфера','Thermosfeer','Thermosphère','Thermosphäre','热层','熱圏','Termosfera','Термосфера','Termosfera','Termosfera','Termosfera','תרמוספירה','الثرموسفير'],
      exosphere: ['Exosphere','Экзосфера','Exosfeer','Exosphère','Exosphäre','外逸层','外気圏','Egzosfera','Екзосфера','Esosfera','Exosfera','Exosfera','אקסוספירה','الإكسوسفير'],
    },
  },
];

fs.mkdirSync(OUT_DIR, { recursive: true });
const registry = [];

for (const q of SCIENCE_QUIZZES) {
  const entities = Object.keys(q.terms).map((id) => ({ id }));
  const meta = {
    id: q.id,
    category: 'science',
    availableModes: ['click', 'type_targeted', 'type_blitz'],
    availableQuestionTypes: ['name'],
    previewIcon: q.previewIcon,
    mapSource: {
      type: 'svg-url',
      url: q.svgUrl,
      viewBox: q.viewBox,
    },
    entities,
    localEntities: buildLocalEntities(q.terms),
  };

  fs.writeFileSync(path.join(OUT_DIR, `${q.id}.meta.json`), JSON.stringify(meta));
  registry.push({
    id: q.id,
    category: 'science',
    count: entities.length,
    previewIcon: q.previewIcon,
    coverImage: q.coverImage,
  });
}

fs.writeFileSync(REGISTRY_OUT, JSON.stringify(registry, null, 2) + '\n');
console.log(`Generated ${registry.length} scientific SVG quizzes in public/maps/svg/`);
