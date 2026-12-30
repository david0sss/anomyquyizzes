/**
 * Automated Quiz Library Generator for AnomyQuizzes
 * Generates 17 full quizzes from world-countries, world-atlas, and us-atlas,
 * writes lightweight per-quiz JSON configs + lazy registry, and updates ru.json & en.json.
 *
 * Run: node scripts/generate-quizzes.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { EU_UI_TRANSLATIONS } from './ui-locales-eu.mjs';
import { GLOBAL_UI_TRANSLATIONS } from './ui-locales-global.mjs';
import { EXTRA_UI_BY_LANG } from './ui-extra-pack.mjs';
import { FEEDBACK_UI_BY_LANG } from './ui-feedback-pack.mjs';
import { SUGGEST_QUIZ_UI_BY_LANG as SUGGEST_BASE } from './ui-suggest-pack.mjs';
import { SECURITY_UI_BY_LANG } from './ui-security-pack.mjs';
import { TRIVIA_UI_BY_LANG } from './ui-trivia-pack.mjs';
import { TRIVIA_50_PART_A } from './ui-trivia-50-a.mjs';
import { TRIVIA_50_PART_B } from './ui-trivia-50-b.mjs';
import { UI_9_NEW_BY_LANG } from './ui-9-new-pack.mjs';
import { UI_27_PART_A } from './ui-27-a.mjs';
import { UI_27_PART_B } from './ui-27-b.mjs';

const TRIVIA_50_BY_LANG = { ...TRIVIA_50_PART_A, ...TRIVIA_50_PART_B };
const UI_27_NEW_BY_LANG = { ...UI_27_PART_A, ...UI_27_PART_B };

// Suggest-quiz, security, and trivia UI strings share one merge slot cleanly via deepMerge.
const SUGGEST_QUIZ_UI_BY_LANG = Object.fromEntries(
  Object.keys(SUGGEST_BASE).map((l) => [
    l,
    deepMerge(
      deepMerge(
        deepMerge(
          deepMerge(
            deepMerge(SUGGEST_BASE[l], SECURITY_UI_BY_LANG[l] ?? {}),
            TRIVIA_UI_BY_LANG[l] ?? {}
          ),
          TRIVIA_50_BY_LANG[l] ?? {}
        ),
        UI_9_NEW_BY_LANG[l] ?? {}
      ),
      UI_27_NEW_BY_LANG[l] ?? {}
    ),
  ])
);

const require = createRequire(import.meta.url);
const worldCountries = require('world-countries');
const world50m = require('world-atlas/countries-50m.json');

const ROOT = process.cwd();
const GENERATED_DIR = path.join(ROOT, 'src', 'data', 'tests', 'generated');
const REGISTRY_PATH = path.join(ROOT, 'src', 'data', 'tests', 'registry.ts');
const LOCALES_DIR = path.join(ROOT, 'src', 'locales');
const RU_PATH = path.join(LOCALES_DIR, 'ru.json');
const EN_PATH = path.join(LOCALES_DIR, 'en.json');

const ALL_LANGUAGES = ['en', 'ru', 'nl', 'fr', 'de', 'zh', 'ja', 'pl', 'uk', 'it', 'es', 'pt', 'he', 'ar'];

// Mapping from ISO 639-1 to world-countries translation keys
const WC_TRANSLATION_KEY = {
  ru: 'rus',
  nl: 'nld',
  fr: 'fra',
  de: 'deu',
  zh: 'zho',
  ja: 'jpn',
  pl: 'pol',
  uk: 'ukr',
  it: 'ita',
  es: 'spa',
  pt: 'por',
  ar: 'ara',
};

function deepMerge(base, override) {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return override !== undefined ? override : base;
  }
  const out = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      out[k] = deepMerge(base[k], v);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

// Available feature IDs in world-atlas/countries-50m.json
const atlasIds = new Set(
  world50m.objects.countries.geometries
    .map((g) => (g.id !== undefined ? String(g.id) : null))
    .filter(Boolean)
);

// Countries with complex coats of arms / intricate emblems (for draw_flag forgiveness)
const COMPLEX_EMBLEM_ISO2 = new Set([
  'AL', 'AD', 'BY', 'BA', 'HR', 'GR', 'LI', 'MT', 'MD', 'ME', 'MK', 'PT', 'SM', 'RS', 'SK', 'SI', 'ES', 'GB', 'VA',
  'MX', 'BZ', 'GT', 'SV', 'NI', 'CR', 'DO', 'HT', 'EC', 'PE', 'BO', 'PY', 'BR', 'UY', 'AR',
  'AF', 'BT', 'KH', 'IN', 'IR', 'IQ', 'KZ', 'KG', 'LK', 'OM', 'SA', 'TM', 'TJ', 'KR', 'NP',
  'AO', 'EG', 'ER', 'ET', 'KE', 'MZ', 'SZ', 'UG', 'ZA', 'ZW', 'FJ', 'PG', 'TV', 'US',
]);

// Curated country sets
const EUROPE_44 = new Set([
  'AL','AD','AT','BY','BE','BA','BG','HR','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT',
  'LV','LI','LT','LU','MT','MD','MC','ME','NL','MK','NO','PL','PT','RO','RU','SM','RS','SK','SI',
  'ES','SE','CH','UA','GB','VA',
]);

const EU_27 = new Set([
  'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT',
  'NL','PL','PT','RO','SK','SI','ES','SE',
]);

const BALKANS_EASTERN_EUROPE = new Set([
  'AL','BA','BG','BY','CZ','HR','HU','MD','ME','MK','PL','RO','RS','RU','SI','SK','UA','GR',
]);

const NORTHERN_WESTERN_EUROPE = new Set([
  'AT','BE','CH','DE','DK','EE','FI','FR','GB','IE','IS','LI','LT','LU','LV','MC','NL','NO','SE',
]);

const G20_COUNTRIES = new Set([
  'AR','AU','BR','CA','CN','FR','DE','IN','ID','IT','JP','KR','MX','RU','SA','ZA','TR','GB','US',
]);

const MIDDLE_EAST = new Set([
  'BH','CY','EG','IR','IQ','IL','JO','KW','LB','OM','PS','QA','SA','SY','TR','AE','YE',
]);

const POST_SOVIET = new Set([
  'AM','AZ','BY','EE','GE','KZ','KG','LV','LT','MD','RU','TJ','TM','UA','UZ',
]);

// Filter sovereign independent countries (plus Palestine if in Middle East)
const independentCountries = worldCountries.filter(
  (c) => c.independent === true && c.cca2 && c.ccn3
);
const countryByIso2 = new Map(worldCountries.map((c) => [c.cca2, c]));

function toEntity(country, forceMarker = false) {
  const iso2 = country.cca2;
  const featureId = String(country.ccn3).padStart(3, '0');
  const inAtlas = atlasIds.has(featureId);
  const needsMarker =
    forceMarker ||
    !inAtlas ||
    iso2 === 'LU' ||
    (typeof country.area === 'number' && country.area < 2500);

  const entity = {
    id: iso2,
    mapFeatureId: inAtlas ? featureId : undefined,
    flagCode: iso2.toLowerCase(),
  };

  if (needsMarker && Array.isArray(country.latlng) && country.latlng.length === 2) {
    // world-countries latlng is [lat, lon]; d3-geo expects [lon, lat]
    entity.markerCoords = [
      Number(country.latlng[1].toFixed(4)),
      Number(country.latlng[0].toFixed(4)),
    ];
    if (!inAtlas) {
      entity.markerOnly = true;
    }
  }

  if (COMPLEX_EMBLEM_ISO2.has(iso2)) {
    entity.hasComplexEmblem = true;
  }

  return entity;
}

// 50 US States [fips, code, enName, ruName, enCapital, ruCapital]
const US_STATES_DATA = [
  ['01','AL','Alabama','Алабама','Montgomery','Монтгомери'],
  ['02','AK','Alaska','Аляска','Juneau','Джуно'],
  ['04','AZ','Arizona','Аризона','Phoenix','Финикс'],
  ['05','AR','Arkansas','Арканзас','Little Rock','Литл-Рок'],
  ['06','CA','California','Калифорния','Sacramento','Сакраменто'],
  ['08','CO','Colorado','Колорадо','Denver','Денвер'],
  ['09','CT','Connecticut','Коннектикут','Hartford','Хартфорд'],
  ['10','DE','Delaware','Делавэр','Dover','Довер'],
  ['12','FL','Florida','Флорида','Tallahassee','Таллахасси'],
  ['13','GA','Georgia','Джорджия','Atlanta','Атланта'],
  ['15','HI','Hawaii','Гавайи','Honolulu','Гонолулу'],
  ['16','ID','Idaho','Айдахо','Boise','Бойсе'],
  ['17','IL','Illinois','Иллинойс','Springfield','Спрингфилд'],
  ['18','IN','Indiana','Индиана','Indianapolis','Индианаполис'],
  ['19','IA','Iowa','Айова','Des Moines','Де-Мойн'],
  ['20','KS','Kansas','Канзас','Topeka','Топика'],
  ['21','KY','Kentucky','Кентукки','Frankfort','Франкфорт'],
  ['22','LA','Louisiana','Луизиана','Baton Rouge','Батон-Руж'],
  ['23','ME','Maine','Мэн','Augusta','Огаста'],
  ['24','MD','Maryland','Мэриленд','Annapolis','Аннаполис'],
  ['25','MA','Massachusetts','Массачусетс','Boston','Бостон'],
  ['26','MI','Michigan','Мичиган','Lansing','Лансинг'],
  ['27','MN','Minnesota','Миннесота','Saint Paul','Сент-Пол'],
  ['28','MS','Mississippi','Миссисипи','Jackson','Джексон'],
  ['29','MO','Missouri','Миссури','Jefferson City','Джефферсон-Сити'],
  ['30','MT','Montana','Монтана','Helena','Хелена'],
  ['31','NE','Nebraska','Небраска','Lincoln','Линкольн'],
  ['32','NV','Nevada','Невада','Carson City','Карсон-Сити'],
  ['33','NH','New Hampshire','Нью-Гэмпшир','Concord','Конкорд'],
  ['34','NJ','New Jersey','Нью-Джерси','Trenton','Трентон'],
  ['35','NM','New Mexico','Нью-Мексико','Santa Fe','Санта-Фе'],
  ['36','NY','New York','Нью-Йорк','Albany','Олбани'],
  ['37','NC','North Carolina','Северная Каролина','Raleigh','Роли'],
  ['38','ND','North Dakota','Северная Дакота','Bismarck','Бисмарк'],
  ['39','OH','Ohio','Огайо','Columbus','Колумбус'],
  ['40','OK','Oklahoma','Оклахома','Oklahoma City','Оклахома-Сити'],
  ['41','OR','Oregon','Орегон','Salem','Сейлем'],
  ['42','PA','Pennsylvania','Пенсильвания','Harrisburg','Гаррисберг'],
  ['44','RI','Rhode Island','Род-Айленд','Providence','Провиденс'],
  ['45','SC','South Carolina','Южная Каролина','Columbia','Колумбия'],
  ['46','SD','South Dakota','Южная Дакота','Pierre','Пирр'],
  ['47','TN','Tennessee','Теннесси','Nashville','Нашвилл'],
  ['48','TX','Texas','Техас','Austin','Остин'],
  ['49','UT','Utah','Юта','Salt Lake City','Солт-Лейк-Сити'],
  ['50','VT','Vermont','Вермонт','Montpelier','Монтпилиер'],
  ['51','VA','Virginia','Вирджиния','Richmond','Ричмонд'],
  ['53','WA','Washington','Вашингтон','Olympia','Олимпия'],
  ['54','WV','West Virginia','Западная Вирджиния','Charleston','Чарлстон'],
  ['55','WI','Wisconsin','Висконсин','Madison','Мадисон'],
  ['56','WY','Wyoming','Вайоминг','Cheyenne','Шайенн'],
];

// Common Russian capital translations for major non-European countries
const RU_CAPITALS = {
  US: 'Вашингтон', CA: 'Оттава', MX: 'Мехико', BR: 'Бразилиа', AR: 'Буэнос-Айрес',
  CL: 'Сантьяго', CO: 'Богота', PE: 'Лима', VE: 'Каракас', EC: 'Кито', BO: 'Сукре',
  PY: 'Асунсьон', UY: 'Монтевидео', CU: 'Гавана', JM: 'Кингстон', PA: 'Панама',
  CR: 'Сан-Хосе', DO: 'Санто-Доминго', HT: 'Порт-о-Пренс', GT: 'Гватемала',
  CN: 'Пекин', JP: 'Токио', KR: 'Сеул', KP: 'Пхеньян', IN: 'Нью-Дели', PK: 'Исламабад',
  BD: 'Дакка', ID: 'Джакарта', TH: 'Бангкок', VN: 'Ханой', PH: 'Манила', MY: 'Куала-Лумпур',
  SG: 'Сингапур', MM: 'Нейпьидо', KH: 'Пномпень', LA: 'Вьентьян', MN: 'Улан-Батор',
  KZ: 'Астана', UZ: 'Ташкент', TM: 'Ашхабад', KG: 'Бишкек', TJ: 'Душанбе',
  GE: 'Тбилиси', AM: 'Ереван', AZ: 'Баку', TR: 'Анкара', IR: 'Тегеран', IQ: 'Багдад',
  SA: 'Эр-Рияд', AE: 'Абу-Даби', IL: 'Иерусалим', JO: 'Амман', LB: 'Бейрут', SY: 'Дамаск',
  YE: 'Сана', OM: 'Маскат', QA: 'Доха', KW: 'Эль-Кувейт', BH: 'Манама', CY: 'Никосия',
  AF: 'Кабул', NP: 'Катманду', LK: 'Шри-Джаяварденепура-Котте', MV: 'Мале',
  EG: 'Каир', MA: 'Рабат', DZ: 'Алжир', TN: 'Тунис', LY: 'Триполи', ZA: 'Претория',
  NG: 'Абуджа', KE: 'Найроби', ET: 'Аддис-Абеба', GH: 'Аккра', TZ: 'Додома', SD: 'Хартум',
  AO: 'Луанда', CD: 'Киншаса', SN: 'Дакар', CM: 'Яунде', UG: 'Кампала', MZ: 'Мапуту',
  MG: 'Антананариву', ZW: 'Хараре', ZM: 'Лусака', BW: 'Габороне', NA: 'Виндхук',
  AU: 'Канберра', NZ: 'Веллингтон', PG: 'Порт-Морсби', FJ: 'Сува',
};

// Curated royalty-free Unsplash cover images (Unsplash License, optimized to w=640&q=75)
const COVER_IMAGES = {
  europe: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=640&q=75',
  eu: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=640&q=75',
  eastern_europe_balkans: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=640&q=75',
  northern_western_europe: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=640&q=75',
  world: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=640&q=75',
  g20: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=640&q=75',
  island_nations: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=75',
  microstates: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?auto=format&fit=crop&w=640&q=75',
  asia: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=640&q=75',
  middle_east: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=640&q=75',
  east_southeast_asia: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=640&q=75',
  africa: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=640&q=75',
  north_central_america: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=640&q=75',
  south_america: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=640&q=75',
  oceania: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=640&q=75',
  post_soviet: 'https://images.unsplash.com/photo-1513326738677-b964603b136d?auto=format&fit=crop&w=640&q=75',
  us_states: 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=640&q=75',
};

const ALL_MODES = ['click', 'type_targeted', 'type_blitz', 'draw_flag'];
const ALL_QTYPES = ['name', 'capital', 'flag'];

// Quiz definitions (17 full quizzes!)
const quizDefs = [
  // === EUROPE ===
  {
    id: 'europe',
    category: 'europe',
    previewIcon: 'europe',
    ru: { title: 'Страны Европы', description: 'Все 44 суверенных государства Европы, включая карликовые страны.' },
    en: { title: 'Countries of Europe', description: 'All 44 sovereign European nations, including microstates.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'europe-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-15, -54, 0],
        fitBounds: [[-24, 34.5], [45, 71.5]],
      },
    },
    countries: [...EUROPE_44].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'eu',
    category: 'europe',
    previewIcon: 'eu',
    ru: { title: 'Европейский Союз (ЕС)', description: '27 государств — членов Европейского Союза.' },
    en: { title: 'European Union (EU)', description: 'All 27 member states of the European Union.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'europe-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-12, -52, 0],
      },
    },
    countries: [...EU_27].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'eastern_europe_balkans',
    category: 'europe',
    previewIcon: 'europe',
    ru: { title: 'Балканы и Восточная Европа', description: 'Страны Балканского полуострова, Центральной и Восточной Европы.' },
    en: { title: 'Balkans & Eastern Europe', description: 'Countries across the Balkans, Central, and Eastern Europe.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'europe-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-24, -48, 0],
        fitBounds: [[12, 35], [44, 62]],
      },
    },
    countries: [...BALKANS_EASTERN_EUROPE].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'northern_western_europe',
    category: 'europe',
    previewIcon: 'europe',
    ru: { title: 'Северная и Западная Европа', description: 'Скандинавия, Балтия, Британские острова и Западная Европа.' },
    en: { title: 'Northern & Western Europe', description: 'Scandinavia, the Baltics, British Isles, and Western Europe.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'europe-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-10, -56, 0],
      },
    },
    countries: [...NORTHERN_WESTERN_EUROPE].map((id) => countryByIso2.get(id)).filter(Boolean),
  },

  // === WORLD ===
  {
    id: 'world',
    category: 'world',
    previewIcon: 'world',
    ru: { title: 'Весь мир', description: 'Все суверенные государства планеты — главное географическое испытание.' },
    en: { title: 'Countries of the World', description: 'Every sovereign nation on Earth — the ultimate geography challenge.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'naturalEarth1',
      },
    },
    countries: independentCountries,
  },
  {
    id: 'g20',
    category: 'world',
    previewIcon: 'g20',
    ru: { title: 'Страны G20', description: '19 крупнейших экономик мира — участников «Большой двадцатки».' },
    en: { title: 'G20 Nations', description: 'The 19 major sovereign economies of the Group of Twenty.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-110m',
      objectName: 'countries',
      projection: {
        type: 'naturalEarth1',
      },
    },
    countries: [...G20_COUNTRIES].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'island_nations',
    category: 'world',
    previewIcon: 'islands',
    ru: { title: 'Островные государства мира', description: 'Суверенные страны, расположенные полностью на островах.' },
    en: { title: 'Island Nations', description: 'Sovereign countries located entirely on islands across the globe.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'naturalEarth1',
      },
    },
    countries: independentCountries.filter(
      (c) => (!c.borders || c.borders.length === 0) && c.cca2 !== 'AU'
    ),
  },
  {
    id: 'microstates',
    category: 'world',
    previewIcon: 'microstates',
    ru: { title: 'Карликовые государства', description: 'Самые маленькие суверенные страны мира (площадь менее 2 500 км²).' },
    en: { title: 'Microstates of the World', description: 'The smallest sovereign countries on Earth (area under 2,500 km²).' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'naturalEarth1',
      },
    },
    forceMarkers: true,
    countries: independentCountries.filter((c) => typeof c.area === 'number' && c.area < 2500),
  },

  // === CONTINENTS & REGIONS ===
  {
    id: 'asia',
    category: 'regions',
    previewIcon: 'asia',
    ru: { title: 'Страны Азии', description: 'Все суверенные государства крупнейшего континента Земли.' },
    en: { title: 'Countries of Asia', description: 'All sovereign nations of Earth’s largest continent.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-90, -30, 0],
      },
    },
    countries: independentCountries.filter((c) => c.region === 'Asia'),
  },
  {
    id: 'middle_east',
    category: 'regions',
    previewIcon: 'asia',
    ru: { title: 'Ближний Восток', description: 'Государства Западной Азии, Аравийского полуострова и Египет.' },
    en: { title: 'Middle East', description: 'Countries of Western Asia, the Arabian Peninsula, and Egypt.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-44, -27, 0],
      },
    },
    countries: [...MIDDLE_EAST].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'east_southeast_asia',
    category: 'regions',
    previewIcon: 'asia',
    ru: { title: 'Восточная и Юго-Восточная Азия', description: 'От Японии и Кореи до Индонезии и Вьетнама.' },
    en: { title: 'East & Southeast Asia', description: 'From Japan and Korea to Indonesia and Vietnam.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-112, -18, 0],
      },
    },
    countries: independentCountries.filter(
      (c) => c.subregion === 'Eastern Asia' || c.subregion === 'South-Eastern Asia'
    ),
  },
  {
    id: 'africa',
    category: 'regions',
    previewIcon: 'africa',
    ru: { title: 'Страны Африки', description: 'Все 54 суверенных государства Африканского континента.' },
    en: { title: 'Countries of Africa', description: 'All 54 sovereign nations across the African continent.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-18, -2, 0],
      },
    },
    countries: independentCountries.filter((c) => c.region === 'Africa'),
  },
  {
    id: 'north_central_america',
    category: 'regions',
    previewIcon: 'americas',
    ru: { title: 'Северная и Центральная Америка', description: 'Северная Америка, Центральная Америка и государства Карибского бассейна.' },
    en: { title: 'North & Central America', description: 'North America, Central America, and the Caribbean nations.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [95, -35, 0],
      },
    },
    countries: independentCountries.filter(
      (c) =>
        c.subregion === 'North America' ||
        c.subregion === 'Central America' ||
        c.subregion === 'Caribbean'
    ),
  },
  {
    id: 'south_america',
    category: 'regions',
    previewIcon: 'americas',
    ru: { title: 'Южная Америка', description: 'Все 12 суверенных государств Южной Америки.' },
    en: { title: 'South America', description: 'All 12 sovereign countries of South America.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [60, 22, 0],
      },
    },
    countries: independentCountries.filter((c) => c.subregion === 'South America'),
  },
  {
    id: 'oceania',
    category: 'regions',
    previewIcon: 'oceania',
    ru: { title: 'Океания и Австралия', description: 'Австралия, Новая Зеландия и тихоокеанские государства Океании.' },
    en: { title: 'Oceania & Australia', description: 'Australia, New Zealand, and the Pacific island nations.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'naturalEarth1',
        rotate: [-160, 0, 0],
      },
    },
    countries: independentCountries.filter((c) => c.region === 'Oceania'),
  },
  {
    id: 'post_soviet',
    category: 'regions',
    previewIcon: 'cis',
    ru: { title: 'Постсоветское пространство', description: '15 независимых государств, образовавшихся после распада СССР.' },
    en: { title: 'Post-Soviet States', description: 'All 15 independent nations of the former Soviet Union.' },
    availableModes: ALL_MODES,
    availableQuestionTypes: ALL_QTYPES,
    mapSource: {
      type: 'topojson',
      dataset: 'world-50m',
      objectName: 'countries',
      projection: {
        type: 'azimuthalEqualArea',
        rotate: [-70, -54, 0],
        fitBounds: [[20, 35], [140, 72]],
      },
    },
    countries: [...POST_SOVIET].map((id) => countryByIso2.get(id)).filter(Boolean),
  },
  {
    id: 'us_states',
    category: 'regions',
    previewIcon: 'usa',
    ru: { title: 'Штаты США', description: 'Все 50 штатов Соединённых Штатов Америки и их столицы.' },
    en: { title: 'US States', description: 'All 50 states of the United States of America and their capitals.' },
    availableModes: ['click', 'type_targeted', 'type_blitz'],
    availableQuestionTypes: ['name', 'capital'],
    mapSource: {
      type: 'topojson',
      dataset: 'us-states-10m',
      objectName: 'states',
      projection: {
        type: 'albersUsa',
      },
    },
    customEntities: US_STATES_DATA.map(([fips, code]) => ({
      id: `US-${code}`,
      mapFeatureId: fips,
    })),
  },
];

// Ensure output directory exists
fs.mkdirSync(GENERATED_DIR, { recursive: true });

// Read existing locales so we NEVER overwrite ui.* or hand-curated Europe entries
const ruLocale = JSON.parse(fs.readFileSync(RU_PATH, 'utf8'));
const enLocale = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'));

// Add search UI strings if missing
ruLocale.ui.menu.searchPlaceholder = ruLocale.ui.menu.searchPlaceholder || 'Поиск теста...';
ruLocale.ui.menu.noSearchResults = ruLocale.ui.menu.noSearchResults || 'По вашему запросу ничего не найдено.';
enLocale.ui.menu.searchPlaceholder = enLocale.ui.menu.searchPlaceholder || 'Search quizzes...';
enLocale.ui.menu.noSearchResults = enLocale.ui.menu.noSearchResults || 'No quizzes match your search.';

// Replace placeholder test titles with real generated test metadata
ruLocale.ui.tests = {};
enLocale.ui.tests = {};

const registryEntries = [];

for (const def of quizDefs) {
  const entities = def.customEntities
    ? def.customEntities
    : def.countries.map((c) => toEntity(c, Boolean(def.forceMarkers)));

  const quizConfig = {
    id: def.id,
    category: def.category,
    availableModes: def.availableModes,
    availableQuestionTypes: def.availableQuestionTypes,
    previewIcon: def.previewIcon,
    mapSource: def.mapSource,
    entities,
  };

  fs.writeFileSync(
    path.join(GENERATED_DIR, `${def.id}.json`),
    JSON.stringify(quizConfig, null, 2)
  );

  ruLocale.ui.tests[def.id] = def.ru;
  enLocale.ui.tests[def.id] = def.en;

  registryEntries.push({
    id: def.id,
    category: def.category,
    count: entities.length,
    availableModes: def.availableModes,
    availableQuestionTypes: def.availableQuestionTypes,
    previewIcon: def.previewIcon,
    coverImage: COVER_IMAGES[def.id],
  });

  // Merge country entities into ru.json & en.json (without overwriting curated entries)
  if (def.countries) {
    for (const c of def.countries) {
      const iso2 = c.cca2;
      const enName = c.name?.common || iso2;
      const enCap = Array.isArray(c.capital) && c.capital[0] ? c.capital[0] : undefined;
      const ruName = c.translations?.rus?.common || enName;
      const ruCap = RU_CAPITALS[iso2] || enCap;

      if (!enLocale.entities[iso2]) {
        const synonyms = [];
        if (c.altSpellings) {
          for (const alt of c.altSpellings) {
            if (alt && alt.length > 2 && alt !== enName && alt.length < 32) {
              synonyms.push(alt);
            }
          }
        }
        enLocale.entities[iso2] = {
          name: enName,
          ...(enCap ? { capital: enCap } : {}),
          synonyms: synonyms.slice(0, 3),
        };
      }

      if (!ruLocale.entities[iso2]) {
        const ruSynonyms = [];
        if (c.translations?.rus?.official && c.translations.rus.official !== ruName && c.translations.rus.official.length < 32) {
          ruSynonyms.push(c.translations.rus.official);
        }
        ruLocale.entities[iso2] = {
          name: ruName,
          ...(ruCap ? { capital: ruCap } : {}),
          synonyms: ruSynonyms,
        };
      }
    }
  }
}

// Merge all 50 US States into ru.json & en.json
for (const [, code, enName, ruName, enCap, ruCap] of US_STATES_DATA) {
  const id = `US-${code}`;
  if (!enLocale.entities[id]) {
    enLocale.entities[id] = {
      name: enName,
      capital: enCap,
      synonyms: [code],
    };
  }
  if (!ruLocale.entities[id]) {
    ruLocale.entities[id] = {
      name: ruName,
      capital: ruCap,
      synonyms: [],
    };
  }
}

// Write updated base locale files (source of truth for en & ru)
fs.writeFileSync(RU_PATH, JSON.stringify(ruLocale, null, 2) + '\n');
fs.writeFileSync(EN_PATH, JSON.stringify(enLocale, null, 2) + '\n');

// Generate split per-language bundles: src/locales/{lang}/ui.json & src/locales/{lang}/entities.json
const extraUiPacks = { ...EU_UI_TRANSLATIONS, ...GLOBAL_UI_TRANSLATIONS };

for (const lang of ALL_LANGUAGES) {
  const langDir = path.join(LOCALES_DIR, lang);
  fs.mkdirSync(langDir, { recursive: true });

  // 1. UI bundle (deep-merged over English baseline + admin1/science/feedback/suggest packs)
  const enBase = deepMerge(
    deepMerge(deepMerge(enLocale.ui, EXTRA_UI_BY_LANG.en), FEEDBACK_UI_BY_LANG.en),
    SUGGEST_QUIZ_UI_BY_LANG.en
  );
  let uiBundle;
  if (lang === 'en') {
    uiBundle = enBase;
  } else if (lang === 'ru') {
    uiBundle = deepMerge(
      enBase,
      deepMerge(
        deepMerge(deepMerge(ruLocale.ui, EXTRA_UI_BY_LANG.ru), FEEDBACK_UI_BY_LANG.ru),
        SUGGEST_QUIZ_UI_BY_LANG.ru
      )
    );
  } else {
    uiBundle = deepMerge(
      enBase,
      deepMerge(
        deepMerge(
          deepMerge(extraUiPacks[lang] ?? {}, EXTRA_UI_BY_LANG[lang] ?? {}),
          FEEDBACK_UI_BY_LANG[lang] ?? {}
        ),
        SUGGEST_QUIZ_UI_BY_LANG[lang] ?? {}
      )
    );
  }
  fs.writeFileSync(path.join(langDir, 'ui.json'), JSON.stringify(uiBundle));

  // 2. Entities bundle (auto-localized via world-countries + Intl.DisplayNames)
  let entitiesBundle;
  if (lang === 'en') {
    entitiesBundle = enLocale.entities;
  } else if (lang === 'ru') {
    entitiesBundle = ruLocale.entities;
  } else {
    entitiesBundle = {};
    const displayNames = new Intl.DisplayNames([lang], { type: 'region' });
    const wcKey = WC_TRANSLATION_KEY[lang];

    // All countries referenced in enLocale.entities
    for (const [id, enEnt] of Object.entries(enLocale.entities)) {
      if (id.startsWith('US-')) {
        // US States: use English name & capital (universally recognized)
        entitiesBundle[id] = {
          name: enEnt.name,
          ...(enEnt.capital ? { capital: enEnt.capital } : {}),
          ...(enEnt.synonyms?.length ? { synonyms: enEnt.synonyms } : {}),
        };
        continue;
      }

      const c = countryByIso2.get(id);
      let localizedName = null;
      const synonyms = new Set();

      if (c && wcKey && c.translations?.[wcKey]?.common) {
        localizedName = c.translations[wcKey].common;
      }

      let intlName = null;
      try {
        const dn = displayNames.of(id);
        if (dn && dn !== id) intlName = dn;
      } catch {
        // Ignore unknown region codes
      }

      if (!localizedName) {
        localizedName = intlName || enEnt.name;
      } else if (intlName && intlName !== localizedName) {
        synonyms.add(intlName);
      }

      // Also allow English common name as fallback synonym for easier typing
      if (enEnt.name && enEnt.name !== localizedName) {
        synonyms.add(enEnt.name);
      }

      entitiesBundle[id] = {
        name: localizedName,
        ...(enEnt.capital ? { capital: enEnt.capital } : {}),
        ...(synonyms.size > 0 ? { synonyms: [...synonyms].slice(0, 3) } : {}),
      };
    }
  }
  fs.writeFileSync(path.join(langDir, 'entities.json'), JSON.stringify(entitiesBundle));
}

// Write lightweight lazy registry
const registrySource = `// AUTO-GENERATED by scripts/generate-quizzes.mjs — do not edit manually.
import type { QuizConfig, QuizMeta } from '../../types/quiz';

export const QUIZ_REGISTRY: QuizMeta[] = [
${registryEntries
  .map(
    (entry) => `  {
    id: ${JSON.stringify(entry.id)},
    category: ${JSON.stringify(entry.category)},
    count: ${entry.count},
    availableModes: ${JSON.stringify(entry.availableModes)},
    availableQuestionTypes: ${JSON.stringify(entry.availableQuestionTypes)},
    previewIcon: ${JSON.stringify(entry.previewIcon)},
    coverImage: ${JSON.stringify(entry.coverImage)},
    loadConfig: () => import('./generated/${entry.id}.json').then((m) => m.default as QuizConfig),
  },`
  )
  .join('\n')}
];

const configCache = new Map<string, QuizConfig>();

export function getQuizMetaById(id: string): QuizMeta | undefined {
  return QUIZ_REGISTRY.find((q) => q.id === id);
}

export async function loadQuizById(id: string): Promise<QuizConfig | null> {
  const cached = configCache.get(id);
  if (cached) return cached;

  const meta = getQuizMetaById(id);
  if (!meta) return null;

  const config = await meta.loadConfig();
  configCache.set(id, config);
  return config;
}
`;

fs.writeFileSync(REGISTRY_PATH, registrySource);

console.log(`Generated ${registryEntries.length} quizzes:`);
for (const e of registryEntries) {
  console.log(`  - ${e.id} [${e.category}]: ${e.count} items`);
}
console.log(`Generated ${ALL_LANGUAGES.length} split locale bundles (ui.json + entities.json) in src/locales/{lang}/`);
console.log(`Total EN entities: ${Object.keys(enLocale.entities).length}`);
