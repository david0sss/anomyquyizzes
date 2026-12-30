/**
 * Generates lazy-loaded trivia quiz JSON files in public/quizzes/trivia/{id}.json
 * and metadata registry in src/data/tests/trivia-registry.json.
 *
 * Run: node scripts/generate-trivia.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACK_1_QUIZZES } from './trivia-packs/pack1-geo-science-space.mjs';
import { PACK_2_QUIZZES } from './trivia-packs/pack2-history-tech.mjs';
import { PACK_3_QUIZZES } from './trivia-packs/pack3-culture-pop.mjs';
import { PACK_4_QUIZZES } from './trivia-packs/pack4-sports-food-logic.mjs';
import { PACK_5_QUIZZES } from './trivia-packs/pack5-9-new-modes.mjs';
import { PACK_6A_QUIZZES } from './trivia-packs/pack6-a.mjs';
import { PACK_6B_QUIZZES } from './trivia-packs/pack6-27-quizzes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'quizzes', 'trivia');
const REGISTRY_PATH = path.join(ROOT, 'src', 'data', 'tests', 'trivia-registry.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

function q(id, correctIndex, en, ru) {
  return { id, correctIndex, locales: { en, ru } };
}

const TRIVIA_QUIZZES = [
  {
    id: 'cosmos_astronomy',
    category: 'science',
    previewIcon: 'astronomy',
    coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('cos-1', 1, {
        question: 'Which planet in our Solar System rotates on its side with an axial tilt of about 98 degrees?',
        options: ['Neptune', 'Uranus', 'Saturn', 'Venus'],
        explanation: 'Uranus has an extreme axial tilt of ~97.8°, likely caused by a massive ancient collision, making it appear to roll around the Sun.'
      }, {
        question: 'Какая планета Солнечной системы вращается «лёжа на боку» с наклоном оси около 98 градусов?',
        options: ['Нептун', 'Уран', 'Сатурн', 'Венера'],
        explanation: 'Ось вращения Урана наклонена примерно на 97,8°, вероятно из-за древнего столкновения с крупным объектом.'
      }),
      q('cos-2', 2, {
        question: 'Which moon of Saturn is the only known moon with a dense atmosphere and liquid surface lakes?',
        options: ['Enceladus', 'Europa', 'Titan', 'Ganymede'],
        explanation: 'Titan has a thick nitrogen-rich atmosphere and rivers and lakes filled with liquid methane and ethane.'
      }, {
        question: 'Какой спутник Сатурна является единственным известным спутником с плотной атмосферой и озёрами на поверхности?',
        options: ['Энцелад', 'Европа', 'Титан', 'Ганимед'],
        explanation: 'Титан обладает плотной азотной атмосферой, а его озёра и реки наполнены жидким метаном и этаном.'
      }),
      q('cos-3', 0, {
        question: 'Where is the James Webb Space Telescope (JWST) stationed?',
        options: ['Sun–Earth L2 Lagrange point', 'Low Earth Orbit', 'Geostationary orbit', 'Lunar polar orbit'],
        explanation: 'JWST orbits the Sun–Earth L2 point roughly 1.5 million km from Earth, keeping its sunshield pointed away from the Sun and Earth.'
      }, {
        question: 'Где находится космический телескоп «Джеймс Уэбб» (JWST)?',
        options: ['В точке Лагранжа L2 системы Солнце–Земля', 'На низкой околоземной орбите', 'На геостационарной орбите', 'На полярной орбите Луны'],
        explanation: 'Телескоп работает в окрестности точки L2 примерно в 1,5 млн км от Земли, защищённый от тепла Земли и Солнца.'
      }),
      q('cos-4', 3, {
        question: 'Which spacecraft became the first human-made object to enter interstellar space in 2012?',
        options: ['Pioneer 10', 'New Horizons', 'Voyager 2', 'Voyager 1'],
        explanation: 'Launched in 1977, Voyager 1 crossed the heliopause in August 2012, followed by Voyager 2 in 2018.'
      }, {
        question: 'Какой космический аппарат первым в истории вышел в межзвёздное пространство в 2012 году?',
        options: ['Пионер-10', 'Новые горизонты', 'Вояджер-2', 'Вояджер-1'],
        explanation: 'Запущенный в 1977 году «Вояджер-1» пересёк гелиопаузу в августе 2012 года, опередив «Вояджер-2» на шесть лет.'
      }),
      q('cos-5', 1, {
        question: 'Approximately how long does light take to travel from the Sun to Earth?',
        options: ['1 minute 20 seconds', '8 minutes 20 seconds', '24 minutes', '1 hour 15 minutes'],
        explanation: 'At ~300,000 km/s across 150 million km (1 AU), sunlight reaches Earth in about 8 minutes and 20 seconds.'
      }, {
        question: 'Сколько примерно времени требуется свету, чтобы дойти от Солнца до Земли?',
        options: ['1 минуту 20 секунд', '8 минут 20 секунд', '24 минуты', '1 час 15 минут'],
        explanation: 'Преодолевая около 150 млн км (1 а.е.) со скоростью света, фотоны достигают Земли за ~8 минут 20 секунд.'
      }),
      q('cos-6', 2, {
        question: 'What is the name of the tallest known volcano and mountain in the Solar System, located on Mars?',
        options: ['Maxwell Montes', 'Mons Huygens', 'Olympus Mons', 'Tharsis Tholus'],
        explanation: 'Olympus Mons rises nearly 22 km high — roughly two and a half times the height of Mount Everest above sea level.'
      }, {
        question: 'Как называется высочайший известный вулкан и гора Солнечной системы, расположенный на Марсе?',
        options: ['Горы Максвелла', 'Гора Гюйгенса', 'Олимп (Olympus Mons)', 'Купол Фарсида'],
        explanation: 'Высота марсианского вулкана Олимп достигает почти 22 км — это примерно в 2,5 раза выше Эвереста.'
      }),
      q('cos-7', 0, {
        question: 'Which bright star is used as the primary guide star for finding true north in the Northern Hemisphere?',
        options: ['Polaris', 'Sirius', 'Vega', 'Betelgeuse'],
        explanation: 'Polaris (in Ursa Minor) lies less than one degree from the north celestial pole.'
      }, {
        question: 'Какая звезда служит главным ориентиром для определения севера в Северном полушарии?',
        options: ['Полярная звезда', 'Сириус', 'Вега', 'Бетельгейзе'],
        explanation: 'Полярная звезда в созвездии Малой Медведицы находится менее чем в одном градусе от северного полюса мира.'
      }),
      q('cos-8', 3, {
        question: 'What kind of astronomical object is Sagittarius A* at the center of the Milky Way?',
        options: ['A pulsar', 'A globular cluster', 'A white dwarf', 'A supermassive black hole'],
        explanation: 'Sagittarius A* has a mass of over 4 million Suns and was directly imaged by the Event Horizon Telescope in 2022.'
      }, {
        question: 'Каким объектом является Стрелец A* в центре нашей галактики Млечный Путь?',
        options: ['Пульсаром', 'Шаровым скоплением', 'Белым карликом', 'Сверхмассивной чёрной дырой'],
        explanation: 'Масса Стрельца A* превышает 4 миллиона масс Солнца; его тень впервые сфотографировали в 2022 году.'
      }),
      q('cos-9', 2, {
        question: 'Which planet has the shortest day in the Solar System, completing one rotation in under 10 hours?',
        options: ['Mercury', 'Mars', 'Jupiter', 'Neptune'],
        explanation: 'Despite being the largest planet, Jupiter spins once every ~9 hours 55 minutes.'
      }, {
        question: 'У какой планеты Солнечной системы самые короткие сутки — менее 10 часов?',
        options: ['Меркурий', 'Марс', 'Юпитер', 'Нептун'],
        explanation: 'Несмотря на гигантские размеры, Юпитер совершает полный оборот вокруг своей оси примерно за 9 часов 55 минут.'
      }),
      q('cos-10', 1, {
        question: 'In 1969, which astronaut was the Lunar Module Pilot who became the second person to walk on the Moon?',
        options: ['Michael Collins', 'Buzz Aldrin', 'Pete Conrad', 'Alan Bean'],
        explanation: 'Neil Armstrong stepped onto the Moon first during Apollo 11, followed shortly by Buzz Aldrin while Michael Collins orbited above.'
      }, {
        question: 'Кто из астронавтов «Аполлона-11» стал вторым человеком, ступившим на поверхность Луны в 1969 году?',
        options: ['Майкл Коллинз', 'Базз Олдрин', 'Пит Конрад', 'Алан Бин'],
        explanation: 'Первым на Луну вышел Нил Армстронг, вторым — Базз Олдрин, а Майкл Коллинз оставался на лунной орбите.'
      }),
      q('cos-11', 0, {
        question: 'Which constellation contains the famous Horsehead Nebula and the three-star Belt?',
        options: ['Orion', 'Cassiopeia', 'Lyra', 'Scorpius'],
        explanation: 'Orion is one of the most recognizable constellations in the night sky, featuring Rigel, Betelgeuse, and Orion’s Belt.'
      }, {
        question: 'В каком созвездии находятся знаменитая туманность Конская Голова и пояс из трёх ярких звёзд?',
        options: ['Орион', 'Кассиопея', 'Лира', 'Скорпион'],
        explanation: 'Орион — одно из самых узнаваемых созвездий неба с яркими звёздами Ригель и Бетельгейзе и поясом Ориона.'
      }),
      q('cos-12', 3, {
        question: 'Which galaxy is the nearest major spiral galaxy to the Milky Way, on a slow collision course in ~4.5 billion years?',
        options: ['Triangulum (M33)', 'Sombrero (M104)', 'Whirlpool (M51)', 'Andromeda (M31)'],
        explanation: 'Andromeda is ~2.5 million light-years away and contains roughly one trillion stars.'
      }, {
        question: 'Какая крупная спиральная галактика ближе всего к Млечному Пути и сблизится с ним через ~4,5 млрд лет?',
        options: ['Галактика Треугольника (M33)', 'Галактика Сомбреро (M104)', 'Водоворот (M51)', 'Галактика Андромеды (M31)'],
        explanation: 'Галактика Андромеды расположена в ~2,5 млн световых лет от нас и насчитывает около триллиона звёзд.'
      }),
    ],
  },
  {
    id: 'world_history',
    category: 'history',
    previewIcon: 'history',
    coverImage: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('his-1', 2, {
        question: 'Which of these events happened FIRST in history?',
        options: ['Founding of Rome (traditional)', 'Building of the Parthenon in Athens', 'Construction of the Great Pyramid of Giza', 'Reign of Alexander the Great'],
        explanation: 'The Great Pyramid of Giza was built around 2560 BCE — roughly two millennia before Classical Greece.'
      }, {
        question: 'Какое из этих исторических событий произошло РАНЬШЕ всех?',
        options: ['Традиционное основание Рима', 'Строительство Парфенона в Афинах', 'Строительство Великой пирамиды в Гизе', 'Правление Александра Македонского'],
        explanation: 'Пирамида Хеопса в Гизе была построена около 2560 г. до н.э. — примерно за два тысячелетия до расцвета античной Греции.'
      }),
      q('his-2', 0, {
        question: 'What was the primary purpose of the Rosetta Stone, discovered in 1799?',
        options: ['A royal decree written in three scripts, unlocking Egyptian hieroglyphs', 'An ancient Babylonian astronomical calendar', 'A map of Silk Road trade routes', 'A peace treaty between Rome and Carthage'],
        explanation: 'Bearing the same decree in hieroglyphs, Demotic, and Ancient Greek, it enabled Jean-François Champollion to decipher hieroglyphs in 1822.'
      }, {
        question: 'Чем знаменит Розеттский камень, найденный в Египте в 1799 году?',
        options: ['Указом на трёх языках, позволившим расшифровать египетские иероглифы', 'Древневавилонским астрономическим календарём', 'Картой торговых путей Шёлкового пути', 'Мирным договором Рима и Карфагена'],
        explanation: 'Один и тот же текст на древнегреческом, демотическом письме и иероглифах помог Ж.-Ф. Шампольону в 1822 году прочесть египетское письмо.'
      }),
      q('his-3', 1, {
        question: 'Around 1440, who introduced the movable-type printing press to Europe?',
        options: ['Leonardo da Vinci', 'Johannes Gutenberg', 'Galileo Galilei', 'Erasmus of Rotterdam'],
        explanation: 'Johannes Gutenberg’s Mainz press revolutionized the spread of books, science, and literacy across Europe.'
      }, {
        question: 'Кто около 1440 года создал в Европе печатный станок с подвижными литерами?',
        options: ['Леонардо да Винчи', 'Иоганн Гутенберг', 'Галилео Галилей', 'Эразм Роттердамский'],
        explanation: 'Изобретение Иоганна Гутенберга в Майнце сделало книги массовыми и резко ускорило распространение знаний.'
      }),
      q('his-4', 3, {
        question: 'Which ancient Mesoamerican civilization built the citadel of Machu Picchu high in the Andes?',
        options: ['Maya', 'Aztec', 'Olmec', 'Inca'],
        explanation: 'Machu Picchu was built in the 15th century by the Inca Empire under emperor Pachacuti.'
      }, {
        question: 'Какая древняя цивилизация построила высокогорный город Мачу-Пикчу в Андах?',
        options: ['Майя', 'Ацтеки', 'Ольмеки', 'Инки'],
        explanation: 'Мачу-Пикчу был возведён инками в XV веке при правителе Пачакутеке.'
      }),
      q('his-5', 2, {
        question: 'Which of these events occurred BEFORE Oxford University began teaching (~1096 CE)?',
        options: ['Signing of the Magna Carta', 'Fall of Constantinople', 'Completion of the Great Mosque of Córdoba', 'Marco Polo’s journey to China'],
        explanation: 'Construction of the Great Mosque of Córdoba began in 785 CE and expanded in the 10th century, long before Oxford or Magna Carta (1215).'
      }, {
        question: 'Какое событие произошло ДО начала преподавания в Оксфордском университете (~1096 г.)?',
        options: ['Подписание Великой хартии вольностей', 'Падение Константинополя', 'Строительство Большой мечети в Кордове', 'Путешествие Марко Поло в Китай'],
        explanation: 'Большая мечеть Кордовы строилась с 785 года, тогда как Великая хартия была подписана в 1215 году, а Константинополь пал в 1453-м.'
      }),
      q('his-6', 0, {
        question: 'Which event directly triggered the start of World War I in 1914?',
        options: ['Assassination of Archduke Franz Ferdinand in Sarajevo', 'Sinking of the RMS Lusitania', 'The Zimmermann Telegram', 'The Treaty of Brest-Litovsk'],
        explanation: 'Franz Ferdinand was assassinated on June 28, 1914, setting off a chain of alliance declarations across Europe.'
      }, {
        question: 'Какое событие стало непосредственным поводом к началу Первой мировой войны в 1914 году?',
        options: ['Убийство эрцгерцога Франца Фердинанда в Сараеве', 'Гибель лайнера «Лузитания»', 'Телеграмма Циммермана', 'Брестский мир'],
        explanation: 'Покушение 28 июня 1914 года в Сараеве запустило цепочку ультиматумов и объявлений войны между союзами держав.'
      }),
      q('his-7', 1, {
        question: 'In 1893, which country became the first self-governing nation to grant women the right to vote in national elections?',
        options: ['Sweden', 'New Zealand', 'United Kingdom', 'Canada'],
        explanation: 'New Zealand passed the Electoral Act of 1893 after a petition led by suffragist Kate Sheppard.'
      }, {
        question: 'Какая страна в 1893 году первой в мире предоставила женщинам право голоса на национальных выборах?',
        options: ['Швеция', 'Новая Зеландия', 'Великобритания', 'Канада'],
        explanation: 'Новая Зеландия приняла закон о женском избирательном праве в 1893 году после масштабной петиции Кейт Шеппард.'
      }),
      q('his-8', 2, {
        question: 'The Silk Road primarily connected East Asia with which region for centuries?',
        options: ['Australia', 'South America', 'The Mediterranean and Europe', 'Sub-Saharan Southern Africa'],
        explanation: 'Stretching from Xi’an to the Mediterranean, the Silk Road carried silk, spices, paper, ideas, and culture across Eurasia.'
      }, {
        question: 'Какие регионы на протяжении веков связывал Великий шёлковый путь?',
        options: ['Восточную Азию и Австралию', 'Восточную Азию и Южную Америку', 'Восточную Азию и Средиземноморье', 'Южную Африку и Скандинавию'],
        explanation: 'Караванные маршруты от Чанъаня до Средиземноморья связывали Китай, Центральную Азию, Ближний Восток и Европу.'
      }),
      q('his-9', 3, {
        question: 'Which famous library of the ancient world was located in Ptolemaic Egypt?',
        options: ['Library of Ashurbanipal', 'Library of Pergamum', 'Imperial Library of Constantinople', 'Library of Alexandria'],
        explanation: 'Founded around the 3rd century BCE, the Library of Alexandria was the premier center of scholarship in the Hellenistic world.'
      }, {
        question: 'Какая знаменитая библиотека древности располагалась в эллинистическом Египте?',
        options: ['Библиотека Ашшурбанипала', 'Пергамская библиотека', 'Константинопольская библиотека', 'Александрийская библиотека'],
        explanation: 'Основанная в III веке до н.э. при Птолемеях Александрийская библиотека стала главным научным центром античности.'
      }),
      q('his-10', 1, {
        question: 'Which year saw the fall of the Berlin Wall, symbolizing the end of the Cold War division of Europe?',
        options: ['1985', '1989', '1991', '1993'],
        explanation: 'The Berlin Wall fell on November 9, 1989, paving the way for German reunification in 1990.'
      }, {
        question: 'В каком году пала Берлинская стена, ставшая символом окончания холодной войны?',
        options: ['1985', '1989', '1991', '1993'],
        explanation: 'Берлинская стена пала 9 ноября 1989 года, что открыло путь к объединению Германии в 1990 году.'
      }),
      q('his-11', 0, {
        question: 'Who led the expedition whose ship Victoria completed the first circumnavigation of the Earth in 1522?',
        options: ['Ferdinand Magellan & Juan Sebastián Elcano', 'Vasco da Gama', 'James Cook', 'Bartolomeu Dias'],
        explanation: 'Magellan launched the voyage in 1519; after his death in the Philippines, Elcano brought the ship Victoria back to Spain.'
      }, {
        question: 'Кто возглавлял экспедицию, корабль которой («Виктория») совершил первое кругосветное плавание в 1519–1522 гг.?',
        options: ['Фернан Магеллан и Хуан Себастьян Элькано', 'Васко да Гама', 'Джеймс Кук', 'Бартоломеу Диаш'],
        explanation: 'Экспедицию начал Магеллан, а после его гибели на Филиппинах завершил плавание штурман Хуан Себастьян Элькано.'
      }),
      q('his-12', 2, {
        question: 'Which emperor commissioned the Terracotta Army found near Xi’an, China?',
        options: ['Kublai Khan', 'Emperor Taizong', 'Qin Shi Huang', 'Sun Yat-sen'],
        explanation: 'Qin Shi Huang, the first emperor of a unified China (221 BCE), was buried with over 8,000 life-sized clay soldiers.'
      }, {
        question: 'Какой император повелел создать знаменитую Терракотовую армию близ города Сиань в Китае?',
        options: ['Хубилай-хан', 'Император Тай-цзун', 'Цинь Шихуанди', 'Сунь Ятсен'],
        explanation: 'Первый император объединённого Китая Цинь Шихуанди (III в. до н.э.) был похоронен с армией из более чем 8000 глиняных воинов.'
      }),
    ],
  },
  {
    id: 'science_nature',
    category: 'science',
    previewIcon: 'science',
    coverImage: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('sci-1', 2, {
        question: 'Which chemical element has the symbol "Au" and atomic number 79?',
        options: ['Silver', 'Aluminum', 'Gold', 'Argon'],
        explanation: 'The symbol Au comes from the Latin word for gold, "aurum".'
      }, {
        question: 'Какой химический элемент обозначается символом Au и имеет атомный номер 79?',
        options: ['Серебро', 'Алюминий', 'Золото', 'Аргон'],
        explanation: 'Символ Au происходит от латинского названия золота — aurum.'
      }),
      q('sci-2', 0, {
        question: 'How many hearts does an octopus have?',
        options: ['Three', 'One', 'Two', 'Four'],
        explanation: 'An octopus has two branchial hearts that pump blood to the gills and one systemic heart that circulates it through the body.'
      }, {
        question: 'Сколько сердец у осьминога?',
        options: ['Три', 'Одно', 'Два', 'Четыре'],
        explanation: 'У осьминога два жаберных сердца прогоняют кровь через жабры, а третье (главное) питает всё тело.'
      }),
      q('sci-3', 3, {
        question: 'What is the most abundant gas in Earth’s atmosphere (about 78%)?',
        options: ['Oxygen', 'Carbon dioxide', 'Argon', 'Nitrogen'],
        explanation: 'Earth’s dry atmosphere is roughly 78% nitrogen, 21% oxygen, and 1% argon and trace gases.'
      }, {
        question: 'Какой газ составляет наибольшую долю в атмосфере Земли (около 78%)?',
        options: ['Кислород', 'Углекислый газ', 'Аргон', 'Азот'],
        explanation: 'Сухой воздух Земли состоит примерно из 78% азота, 21% кислорода и ~1% аргона и других газов.'
      }),
      q('sci-4', 1, {
        question: 'Which organ in the human body produces insulin?',
        options: ['Liver', 'Pancreas', 'Kidneys', 'Spleen'],
        explanation: 'Beta cells inside the islets of Langerhans in the pancreas produce insulin to regulate blood glucose.'
      }, {
        question: 'Какой орган человека вырабатывает гормон инсулин?',
        options: ['Печень', 'Поджелудочная железа', 'Почки', 'Селезёнка'],
        explanation: 'Бета-клетки островков Лангерганса в поджелудочной железе регулируют уровень глюкозы с помощью инсулина.'
      }),
      q('sci-5', 2, {
        question: 'At standard atmospheric pressure, why does ice float on liquid water?',
        options: ['Ice traps air bubbles inside every crystal', 'Surface tension holds ice up', 'Ice has a lower density due to hydrogen-bond crystal spacing', 'Cold water pushes ice upward via magnetism'],
        explanation: 'Hydrogen bonds lock water molecules into an open hexagonal lattice when frozen, making ice ~9% less dense than liquid water.'
      }, {
        question: 'Почему лёд плавает на поверхности жидкой воды?',
        options: ['Лёд всегда содержит пузырьки воздуха', 'Его удерживает поверхностное натяжение', 'Кристаллическая решётка льда менее плотная из-за водородных связей', 'Холодная вода отталкивает лёд магнитным полем'],
        explanation: 'При замерзании молекулы воды выстраиваются в рыхлую гексагональную решётку, поэтому плотность льда примерно на 9% ниже.'
      }),
      q('sci-6', 0, {
        question: 'Which mammal is capable of true sustained flight?',
        options: ['Bats', 'Flying squirrels', 'Sugar gliders', 'Colugos'],
        explanation: 'Bats are the only mammals capable of powered, sustained flight; flying squirrels and sugar gliders only glide.'
      }, {
        question: 'Какие млекопитающие единственные способны к настоящему активному полёту?',
        options: ['Летучие мыши (рукокрылые)', 'Белки-летяги', 'Сахарные поссумы', 'Шерстокрылы'],
        explanation: 'Летучие мыши — единственные млекопитающие с машущим полётом; остальные «летуны» умеют только планировать.'
      }),
      q('sci-7', 3, {
        question: 'What is the SI unit of electrical resistance?',
        options: ['Volt', 'Ampere', 'Watt', 'Ohm'],
        explanation: 'Named after physicist Georg Simon Ohm, 1 ohm equals 1 volt per ampere.'
      }, {
        question: 'Какова единица измерения электрического сопротивления в системе СИ?',
        options: ['Вольт', 'Ампер', 'Ватт', 'Ом'],
        explanation: 'Единица названа в честь немецкого физика Георга Ома: 1 Ом равен сопротивлению при напряжении 1 В и токе 1 А.'
      }),
      q('sci-8', 1, {
        question: 'Which process do green plants use to convert sunlight, water, and CO2 into glucose and oxygen?',
        options: ['Cellular respiration', 'Photosynthesis', 'Fermentation', 'Transpiration'],
        explanation: 'Chlorophyll captures light energy in chloroplasts to drive photosynthesis.'
      }, {
        question: 'Как называется процесс, с помощью которого растения превращают свет, воду и CO2 в глюкозу и кислород?',
        options: ['Клеточное дыхание', 'Фотосинтез', 'Брожение', 'Транспирация'],
        explanation: 'Хлорофилл в хлоропластах улавливает энергию света, запуская реакцию фотосинтеза.'
      }),
      q('sci-9', 2, {
        question: 'What is the hardest naturally occurring mineral on the Mohs scale?',
        options: ['Quartz', 'Corundum', 'Diamond', 'Topaz'],
        explanation: 'Diamond scores 10 on the Mohs hardness scale thanks to its rigid tetrahedral carbon lattice.'
      }, {
        question: 'Какой природный минерал является самым твёрдым по шкале Мооса?',
        options: ['Кварц', 'Корунд', 'Алмаз', 'Топаз'],
        explanation: 'Алмаз занимает высшую отметку 10 по шкале Мооса благодаря прочной кристаллической решётке углерода.'
      }),
      q('sci-10', 0, {
        question: 'Which blood cells are primarily responsible for carrying oxygen from the lungs to tissues?',
        options: ['Red blood cells (erythrocytes)', 'White blood cells (leukocytes)', 'Platelets', 'Lymphocytes'],
        explanation: 'Red blood cells contain hemoglobin, an iron-rich protein that binds oxygen.'
      }, {
        question: 'Какие клетки крови переносят кислород от лёгких ко всем тканям организма?',
        options: ['Эритроциты', 'Лейкоциты', 'Тромбоциты', 'Лимфоциты'],
        explanation: 'Эритроциты содержат белок гемоглобин с атомами железа, который связывает и переносит кислород.'
      }),
      q('sci-11', 3, {
        question: 'Which metal is liquid at standard room temperature (~20 °C)?',
        options: ['Lead', 'Gallium', 'Lithium', 'Mercury'],
        explanation: 'Mercury melts at −38.8 °C, making it the only pure metal that is liquid at room temperature.'
      }, {
        question: 'Какой чистый металл остаётся жидким при обычной комнатной температуре (~20 °C)?',
        options: ['Свинец', 'Галлий', 'Литий', 'Ртуть'],
        explanation: 'Температура плавления ртути составляет −38,8 °C, тогда как галлий плавится при +29,8 °C.'
      }),
      q('sci-12', 1, {
        question: 'Approximately how fast does sound travel through dry air at 20 °C?',
        options: ['120 m/s', '343 m/s', '1,500 m/s', '300,000 m/s'],
        explanation: 'Sound travels at ~343 m/s (~1,235 km/h) in air at 20 °C, and over four times faster in water.'
      }, {
        question: 'С какой скоростью примерно распространяется звук в сухом воздухе при 20 °C?',
        options: ['120 м/с', '343 м/с', '1500 м/с', '300 000 м/с'],
        explanation: 'Скорость звука в воздухе при 20 °C составляет около 343 м/с (~1235 км/ч), а в воде — примерно вчетверо быстрее.'
      }),
    ],
  },
  {
    id: 'art_culture',
    category: 'culture',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('art-1', 1, {
        question: 'Who painted "The Starry Night" in 1889 while staying at Saint-Rémy-de-Provence?',
        options: ['Claude Monet', 'Vincent van Gogh', 'Paul Cézanne', 'Edvard Munch'],
        explanation: 'Van Gogh painted the swirling night sky from the window of his asylum room; it now hangs in MoMA, New York.'
      }, {
        question: 'Кто написал знаменитую картину «Звёздная ночь» в 1889 году в Сен-Реми-де-Прованс?',
        options: ['Клод Моне', 'Винсент Ван Гог', 'Поль Сезанн', 'Эдвард Мунк'],
        explanation: 'Ван Гог изобразил вид из окна больницы; сегодня полотно хранится в Музее современного искусства (MoMA) в Нью-Йорке.'
      }),
      q('art-2', 2, {
        question: 'Which architectural style is defined by pointed arches, ribbed vaults, and flying buttresses?',
        options: ['Baroque', 'Neoclassical', 'Gothic', 'Art Deco'],
        explanation: 'Gothic architecture allowed medieval cathedrals like Notre-Dame de Paris to soar higher with vast stained-glass windows.'
      }, {
        question: 'Для какого архитектурного стиля характерны стрельчатые арки, нервюрные своды и аркбутаны?',
        options: ['Барокко', 'Классицизм', 'Готика', 'Ар-деко'],
        explanation: 'Готическая конструкция позволила строить высокие соборы с огромными витражами, такие как Нотр-Дам-де-Пари.'
      }),
      q('art-3', 0, {
        question: 'In which city is the Uffizi Gallery, famous for Botticelli’s "The Birth of Venus", located?',
        options: ['Florence', 'Venice', 'Milan', 'Rome'],
        explanation: 'The Uffizi in Florence houses one of the world’s finest collections of Italian Renaissance masterpieces.'
      }, {
        question: 'В каком городе находится знаменитая галерея Уффици с картиной Боттичелли «Рождение Венеры»?',
        options: ['Флоренция', 'Венеция', 'Милан', 'Рим'],
        explanation: 'Галерея Уффици во Флоренции хранит крупнейшее собрание шедевров итальянского Возрождения.'
      }),
      q('art-4', 3, {
        question: 'Who wrote the dystopian novel "1984", introducing terms like "Big Brother" and "Thoughtcrime"?',
        options: ['Aldous Huxley', 'Ray Bradbury', 'H. G. Wells', 'George Orwell'],
        explanation: 'Published in 1949, George Orwell’s "1984" remains one of the most influential political novels of the 20th century.'
      }, {
        question: 'Кто написал роман-антиутопию «1984», подаривший миру понятие «Большой Брат»?',
        options: ['Олдос Хаксли', 'Рэй Брэдбери', 'Герберт Уэллс', 'Джордж Оруэлл'],
        explanation: 'Опубликованный в 1949 году роман Джорджа Оруэлла «1984» стал классикой мировой литературы.'
      }),
      q('art-5', 1, {
        question: 'Which Japanese art form literally translates to "golden joinery", repairing broken pottery with lacquer dusted in gold?',
        options: ['Origami', 'Kintsugi', 'Ikebana', 'Ukiyo-e'],
        explanation: 'Kintsugi treats breakage and repair as part of an object’s history rather than something to disguise.'
      }, {
        question: 'Какое японское искусство реставрации керамики лаком с золотым порошком переводится как «золотой шов»?',
        options: ['Оригами', 'Кинцуги', 'Икебана', 'Укиё-э'],
        explanation: 'Философия кинцуги подчёркивает красоту несовершенства и историю предмета, не скрывая трещины.'
      }),
      q('art-6', 2, {
        question: 'Who sculpted the marble statue of "David" standing in Florence and painted the Sistine Chapel ceiling?',
        options: ['Donatello', 'Raphael', 'Michelangelo', 'Bernini'],
        explanation: 'Michelangelo Buonarroti completed "David" in 1504 and painted the Sistine Chapel ceiling between 1508 and 1512.'
      }, {
        question: 'Кто создал мраморную статую «Давид» во Флоренции и расписал потолок Сикстинской капеллы?',
        options: ['Донателло', 'Рафаэль', 'Микеланджело', 'Бернини'],
        explanation: 'Микеланджело Буонарроти завершил «Давида» в 1504 году, а фрески Сикстинской капеллы — в 1512 году.'
      }),
      q('art-7', 0, {
        question: 'Which museum in Amsterdam is dedicated to the life and works of Johannes Vermeer and Rembrandt’s "The Night Watch"?',
        options: ['Rijksmuseum', 'Prado', 'Louvre', 'Hermitage'],
        explanation: 'The Rijksmuseum is the national museum of the Netherlands and displays Rembrandt’s "The Night Watch" as its centerpiece.'
      }, {
        question: 'В каком музее Амстердама хранится знаменитый «Ночной дозор» Рембрандта?',
        options: ['Рейксмюсеум', 'Прадо', 'Лувр', 'Эрмитаж'],
        explanation: 'Рейксмюсеум (Государственный музей Нидерландов) обладает богатейшей коллекцией голландского Золотого века.'
      }),
      q('art-8', 3, {
        question: 'Who composed "The Four Seasons" violin concertos in the early 18th century?',
        options: ['Johann Sebastian Bach', 'Wolfgang Amadeus Mozart', 'Ludwig van Beethoven', 'Antonio Vivaldi'],
        explanation: 'Italian Baroque composer Antonio Vivaldi published "The Four Seasons" around 1725.'
      }, {
        question: 'Кто написал знаменитый цикл скрипичных концертов «Времена года» в XVIII веке?',
        options: ['Иоганн Себастьян Бах', 'Вольфганг Амадей Моцарт', 'Людвиг ван Бетховен', 'Антонио Вивальди'],
        explanation: 'Итальянский композитор эпохи барокко Антонио Вивальди опубликовал цикл около 1725 года.'
      }),
      q('art-9', 1, {
        question: 'Which Spanish architect designed the still-unfinished Sagrada Família basilica in Barcelona?',
        options: ['Santiago Calatrava', 'Antoni Gaudí', 'Salvador Dalí', 'Rafael Moneo'],
        explanation: 'Antoni Gaudí worked on the Sagrada Família from 1883 until his death in 1926.'
      }, {
        question: 'Какой испанский архитектор спроектировал знаменитый храм Саграда Фамилия в Барселоне?',
        options: ['Сантьяго Калатрава', 'Антонио Гауди', 'Сальвадор Дали', 'Рафаэль Монео'],
        explanation: 'Антонио Гауди руководил строительством собора с 1883 года вплоть до своей гибели в 1926 году.'
      }),
      q('art-10', 2, {
        question: 'Which author created the fictional detective Sherlock Holmes in 1887?',
        options: ['Agatha Christie', 'Charles Dickens', 'Arthur Conan Doyle', 'Edgar Allan Poe'],
        explanation: 'Sir Arthur Conan Doyle introduced Sherlock Holmes and Dr. Watson in "A Study in Scarlet".'
      }, {
        question: 'Кто из писателей создал образ сыщика Шерлока Холмса в 1887 году?',
        options: ['Агата Кристи', 'Чарльз Диккенс', 'Артур Конан Дойл', 'Эдгар Аллан По'],
        explanation: 'Артур Конан Дойл впервые представил Холмса и доктора Ватсона в повести «Этюд в багровых тонах».'
      }),
      q('art-11', 0, {
        question: 'What art movement, led by Claude Monet and Pierre-Auguste Renoir, focused on capturing fleeting light and color outdoors?',
        options: ['Impressionism', 'Cubism', 'Surrealism', 'Minimalism'],
        explanation: 'Impressionism took its name from Monet’s 1872 painting "Impression, Sunrise".'
      }, {
        question: 'Какое художественное направление во главе с Клодом Моне стремилось передать мимолётные впечатления света и цвета?',
        options: ['Импрессионизм', 'Кубизм', 'Сюрреализм', 'Минимализм'],
        explanation: 'Название «импрессионизм» родилось после картины Клода Моне 1872 года «Впечатление. Восходящее солнце».'
      }),
      q('art-12', 3, {
        question: 'Which classical ballet features the "Dance of the Sugar Plum Fairy" and was composed by Pyotr Ilyich Tchaikovsky?',
        options: ['Swan Lake', 'Giselle', 'Sleeping Beauty', 'The Nutcracker'],
        explanation: 'Premiering in 1892, "The Nutcracker" famously uses the celesta instrument for the Sugar Plum Fairy’s theme.'
      }, {
        question: 'В каком балете П. И. Чайковского звучит знаменитый «Танец феи Драже»?',
        options: ['«Лебединое озеро»', '«Жизель»', '«Спящая красавица»', '«Щелкунчик»'],
        explanation: 'В балете «Щелкунчик» (1892) Чайковский одним из первых в мире использовал инструмент челесту.'
      }),
    ],
  },
  {
    id: 'tech_internet',
    category: 'tech',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('tech-1', 2, {
        question: 'Who invented the World Wide Web (HTTP, HTML, and the first web browser) at CERN in 1989?',
        options: ['Vint Cerf', 'Alan Turing', 'Tim Berners-Lee', 'Linus Torvalds'],
        explanation: 'Tim Berners-Lee proposed the World Wide Web in 1989 and published the first website in 1991.'
      }, {
        question: 'Кто в 1989 году в ЦЕРНе изобрёл Всемирную паутину (HTTP, HTML и первый браузер)?',
        options: ['Винт Серф', 'Алан Тьюринг', 'Тим Бернерс-Ли', 'Линус Торвальдс'],
        explanation: 'Тим Бернерс-Ли разработал протокол HTTP, язык HTML и запустил первый в мире веб-сайт в 1991 году.'
      }),
      q('tech-2', 0, {
        question: 'Which programming language was created in 1995 in just 10 days by Brendan Eich at Netscape?',
        options: ['JavaScript', 'Python', 'Ruby', 'TypeScript'],
        explanation: 'Initially called Mocha and LiveScript, JavaScript became the universal scripting language of the web.'
      }, {
        question: 'Какой язык программирования Брендан Эйх создал в 1995 году всего за 10 дней для браузера Netscape?',
        options: ['JavaScript', 'Python', 'Ruby', 'TypeScript'],
        explanation: 'Сначала язык назывался Mocha, затем LiveScript и в итоге стал JavaScript — основой интерактивного веба.'
      }),
      q('tech-3', 3, {
        question: 'What does the HTTP status code "404" mean?',
        options: ['Internal Server Error', 'Too Many Requests', 'Unauthorized', 'Not Found'],
        explanation: 'HTTP 404 indicates that the server could not find the requested resource at that URL.'
      }, {
        question: 'Что означает HTTP-код ответа «404»?',
        options: ['Внутренняя ошибка сервера', 'Слишком много запросов', 'Требуется авторизация', 'Ресурс не найден'],
        explanation: 'Статус 404 Not Found сообщает, что сервер доступен, но запрошенная страница по этому адресу отсутствует.'
      }),
      q('tech-4', 1, {
        question: 'Who is widely recognized as the world’s first computer programmer for her 1843 notes on Charles Babbage’s Analytical Engine?',
        options: ['Grace Hopper', 'Ada Lovelace', 'Margaret Hamilton', 'Hedy Lamarr'],
        explanation: 'Ada Lovelace wrote the first published algorithm intended for a computing machine (calculating Bernoulli numbers).'
      }, {
        question: 'Кого считают первым программистом в истории за алгоритм 1843 года для Аналитической машины Бэббиджа?',
        options: ['Грейс Хоппер', 'Ада Лавлейс', 'Маргарет Гамильтон', 'Хеди Ламарр'],
        explanation: 'Ада Лавлейс составила первый алгоритм вычисления чисел Бернулли для механической машины и предсказала возможности вычислений.'
      }),
      q('tech-5', 2, {
        question: 'Which Finnish software engineer created both the Linux kernel (1991) and Git (2005)?',
        options: ['Guido van Rossum', 'Bjarne Stroustrup', 'Linus Torvalds', 'Ken Thompson'],
        explanation: 'Linus Torvalds released Linux as a university project in 1991 and later built Git in two weeks for kernel development.'
      }, {
        question: 'Кто создал и ядро Linux (1991), и систему контроля версий Git (2005)?',
        options: ['Гвидо ван Россум', 'Бьёрн Страуструп', 'Линус Торвальдс', 'Кен Томпсон'],
        explanation: 'Линус Торвальдс начал разработку Linux студентом, а Git написал в 2005 году для координации работы над ядром.'
      }),
      q('tech-6', 0, {
        question: 'How many bits are in a single byte?',
        options: ['8 bits', '4 bits', '16 bits', '32 bits'],
        explanation: 'One byte equals 8 bits, capable of representing 256 distinct values (from 0 to 255).'
      }, {
        question: 'Сколько бит содержится в одном байте?',
        options: ['8 бит', '4 бита', '16 бит', '32 бита'],
        explanation: 'Один байт состоит из 8 бит и позволяет закодировать 256 различных значений (от 0 до 255).'
      }),
      q('tech-7', 3, {
        question: 'What does "DNS" stand for on the Internet?',
        options: ['Data Network Security', 'Digital Node Service', 'Dynamic Name Socket', 'Domain Name System'],
        explanation: 'DNS translates human-readable domain names (like example.com) into IP addresses.'
      }, {
        question: 'Как расшифровывается аббревиатура DNS в интернете?',
        options: ['Data Network Security', 'Digital Node Service', 'Dynamic Name Socket', 'Domain Name System'],
        explanation: 'Система доменных имён (DNS) преобразует понятные человеку адреса сайтов в IP-адреса серверов.'
      }),
      q('tech-8', 1, {
        question: 'Which company introduced the first commercial computer mouse in 1981 (Xerox Star) before Apple popularized it?',
        options: ['IBM', 'Xerox', 'Microsoft', 'Atari'],
        explanation: 'Building on Douglas Engelbart’s 1960s prototype, Xerox PARC shipped a mouse with the Xerox 8010 Star.'
      }, {
        question: 'Какая компания первой выпустила коммерческий компьютер с мышью в 1981 году (до Apple Macintosh)?',
        options: ['IBM', 'Xerox', 'Microsoft', 'Atari'],
        explanation: 'Опираясь на прототип Дугласа Энгельбарта, лаборатория Xerox PARC представила мышь вместе с рабочей станцией Xerox Star.'
      }),
      q('tech-9', 2, {
        question: 'Which language is named after the British comedy troupe "Monty Python’s Flying Circus"?',
        options: ['Perl', 'Rust', 'Python', 'Go'],
        explanation: 'Guido van Rossum named Python in 1991 while reading scripts from Monty Python’s Flying Circus.'
      }, {
        question: 'Какой язык программирования назван в честь британской комик-группы «Монти Пайтон»?',
        options: ['Perl', 'Rust', 'Python', 'Go'],
        explanation: 'Гвидо ван Россум назвал язык Python в 1991 году, будучи поклонником шоу «Летающий цирк Монти Пайтона».'
      }),
      q('tech-10', 0, {
        question: 'What was the predecessor network to the modern Internet, launched in 1969?',
        options: ['ARPANET', 'BitTorrent', 'Ethernet', 'CompuServe'],
        explanation: 'ARPANET connected four US university computers in 1969 and pioneered packet-switched networking.'
      }, {
        question: 'Как называлась компьютерная сеть 1969 года, ставшая прародителем современного интернета?',
        options: ['ARPANET', 'BitTorrent', 'Ethernet', 'CompuServe'],
        explanation: 'Сеть ARPANET объединила четыре американских университета в 1969 году и впервые применила пакетную передачу данных.'
      }),
      q('tech-11', 3, {
        question: 'Which encryption protocol secures HTTPS websites today?',
        options: ['FTP', 'SSH', 'SMTP', 'TLS'],
        explanation: 'Transport Layer Security (TLS, successor to SSL) encrypts traffic between your browser and the web server.'
      }, {
        question: 'Какой криптографический протокол сегодня защищает соединения по HTTPS?',
        options: ['FTP', 'SSH', 'SMTP', 'TLS'],
        explanation: 'Протокол TLS (преемник SSL) шифрует трафик между браузером и сервером, защищая от перехвата.'
      }),
      q('tech-12', 1, {
        question: 'What hardware component is primarily designed to render graphics and accelerate parallel matrix math for AI?',
        options: ['SSD', 'GPU', 'NIC', 'BIOS'],
        explanation: 'Graphics Processing Units (GPUs) contain thousands of parallel cores ideal for 3D rendering and neural networks.'
      }, {
        question: 'Какой компонент компьютера изначально создан для графики, а сегодня ускоряет ещё и нейросети?',
        options: ['SSD', 'GPU (видеопроцессор)', 'Сетевая карта (NIC)', 'BIOS'],
        explanation: 'Графический процессор (GPU) имеет тысячи параллельных ядер, идеально подходящих для матричных вычислений ИИ.'
      }),
    ],
  },
  {
    id: 'general_logic',
    category: 'general',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('gen-1', 2, {
        question: 'If it takes 5 machines 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?',
        options: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
        explanation: 'Each machine makes 1 widget in 5 minutes, so 100 machines working in parallel make 100 widgets in the same 5 minutes.'
      }, {
        question: 'Если 5 машин делают 5 деталей за 5 минут, за сколько минут 100 машин сделают 100 деталей?',
        options: ['За 100 минут', 'За 20 минут', 'За 5 минут', 'За 1 минуту'],
        explanation: 'Одна машина делает 1 деталь за 5 минут, поэтому 100 машин одновременно сделают 100 деталей тоже за 5 минут.'
      }),
      q('gen-2', 0, {
        question: 'Which is the only continent on Earth that lies in all four hemispheres (Northern, Southern, Eastern, Western)?',
        options: ['Africa', 'Asia', 'South America', 'Europe'],
        explanation: 'Both the Equator and the Prime Meridian pass through Africa.'
      }, {
        question: 'Какой единственный материк Земли расположен сразу во всех четырёх полушариях?',
        options: ['Африка', 'Азия', 'Южная Америка', 'Европа'],
        explanation: 'Через Африку проходят одновременно и экватор, и нулевой Гринвичский меридиан.'
      }),
      q('gen-3', 3, {
        question: 'A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?',
        options: ['$0.10', '$0.20', '$0.15', '$0.05'],
        explanation: 'If the ball is $0.05 and the bat is $1.05 ($1.00 more), their total is $1.10.'
      }, {
        question: 'Бита и мяч вместе стоят 1,10 $, причём бита дороже мяча ровно на 1,00 $. Сколько стоит мяч?',
        options: ['0,10 $', '0,20 $', '0,15 $', '0,05 $'],
        explanation: 'Если мяч стоит 0,05 $, то бита на 1 $ дороже — 1,05 $, а вместе они стоят ровно 1,10 $.'
      }),
      q('gen-4', 1, {
        question: 'Which country has the most time zones when including its overseas territories (12 time zones)?',
        options: ['Russia', 'France', 'United States', 'Canada'],
        explanation: 'Because of its overseas departments and territories across the Atlantic, Indian, and Pacific oceans, France spans 12 time zones.'
      }, {
        question: 'Какая страна охватывает больше всего часовых поясов с учётом заморских территорий (12 поясов)?',
        options: ['Россия', 'Франция', 'США', 'Канада'],
        explanation: 'Благодаря заморским департаментам и территориям в разных океанах Франция охватывает 12 часовых поясов.'
      }),
      q('gen-5', 2, {
        question: 'What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, ...?',
        options: ['18', '20', '21', '26'],
        explanation: 'Each number is the sum of the two preceding ones: 8 + 13 = 21.'
      }, {
        question: 'Какое число продолжает последовательность Фибоначчи: 1, 1, 2, 3, 5, 8, 13, ...?',
        options: ['18', '20', '21', '26'],
        explanation: 'Каждое следующее число равно сумме двух предыдущих: 8 + 13 = 21.'
      }),
      q('gen-6', 0, {
        question: 'Which deep ocean trench is the deepest known point on Earth (Challenger Deep, ~10,935 m)?',
        options: ['Mariana Trench', 'Tonga Trench', 'Puerto Rico Trench', 'Java Trench'],
        explanation: 'Located in the western Pacific Ocean, the Mariana Trench is deeper than Mount Everest is tall.'
      }, {
        question: 'Какой океанический жёлоб является самой глубокой известной точкой Земли (~10 935 м)?',
        options: ['Марианский жёлоб', 'Жёлоб Тонга', 'Жёлоб Пуэрто-Рико', 'Зондский жёлоб'],
        explanation: 'Бездна Челленджера в Марианском жёлобе Тихого океана глубже, чем высота Эвереста.'
      }),
      q('gen-7', 3, {
        question: 'In a room of 23 random people, what is the approximate probability that at least two share the same birthday?',
        options: ['About 6%', 'About 15%', 'About 25%', 'About 50%'],
        explanation: 'Known as the Birthday Paradox, comparing all 253 pairs among 23 people yields a ~50.7% chance.'
      }, {
        question: 'Какова примерная вероятность, что среди 23 случайных людей хотя бы у двоих совпадёт день рождения?',
        options: ['Около 6%', 'Около 15%', 'Около 25%', 'Около 50%'],
        explanation: 'По «парадоксу дней рождения» среди 23 человек образуется 253 пары, что даёт вероятность ~50,7%.'
      }),
      q('gen-8', 1, {
        question: 'Which calendar year was NOT a leap year despite being divisible by 4?',
        options: ['2000', '1900', '2024', '1996'],
        explanation: 'Century years must be divisible by 400 to be leap years: 2000 was a leap year, while 1900 was not.'
      }, {
        question: 'Какой из этих годов НЕ был високосным, хотя делится на 4?',
        options: ['2000', '1900', '2024', '1996'],
        explanation: 'Годы, оканчивающиеся на два нуля, являются високосными только если делятся на 400: 2000-й был високосным, а 1900-й — нет.'
      }),
      q('gen-9', 2, {
        question: 'How many sides does a standard dodecagon have?',
        options: ['8', '10', '12', '20'],
        explanation: 'From Greek "dodeka" (twelve), a dodecagon is a 12-sided polygon.'
      }, {
        question: 'Сколько сторон у правильного додекагона?',
        options: ['8', '10', '12', '20'],
        explanation: 'От греческого «додека» (двенадцать) додекагон — это двенадцатиугольник.'
      }),
      q('gen-10', 0, {
        question: 'Which city in the world spans two continents (Europe and Asia) across the Bosphorus Strait?',
        options: ['Istanbul', 'Athens', 'Baku', 'Cairo'],
        explanation: 'Istanbul’s historic center sits in Europe while its eastern districts lie in Asia.'
      }, {
        question: 'Какой крупнейший город мира расположен сразу в двух частях света — Европе и Азии — по берегам Босфора?',
        options: ['Стамбул', 'Афины', 'Баку', 'Каир'],
        explanation: 'Европейскую и азиатскую части Стамбула разделяет пролив Босфор.'
      }),
      q('gen-11', 3, {
        question: 'If you rearrange the letters of "LISTEN", which common English word do you get?',
        options: ['TINSEL', 'ENLIST', 'INLETS', 'All of these'],
        explanation: 'LISTEN, SILENT, TINSEL, ENLIST, and INLETS are all exact anagrams of the same six letters.'
      }, {
        question: 'Что измеряется в децибелах (дБ)?',
        options: ['Атмосферное давление', 'Яркость экрана', 'Сила магнитного поля', 'Относительная громкость / уровень сигнала'],
        explanation: 'Децибел — это логарифмическая единица отношения величин, чаще всего используемая для уровня звука и сигнала.'
      }),
      q('gen-12', 1, {
        question: 'Which everyday food item never spoils if stored sealed in a dry jar (even after thousands of years)?',
        options: ['Olive oil', 'Natural honey', 'Roasted coffee', 'Brown rice'],
        explanation: 'Due to low moisture, high acidity, and natural hydrogen peroxide, sealed honey lasts indefinitely.'
      }, {
        question: 'Какой натуральный продукт практически не портится и может храниться в закрытой таре тысячелетиями?',
        options: ['Оливковое масло', 'Натуральный мёд', 'Жареный кофе', 'Бурый рис'],
        explanation: 'Благодаря низкой влажности и высокой кислотности запечатанный мёд не даёт размножаться бактериям.'
      }),
    ],
  },
  {
    id: 'cinema_music',
    category: 'pop_culture',
    previewIcon: 'pop_culture',
    coverImage: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('pop-1', 2, {
        question: 'Which Studio Ghibli animated film won the Academy Award for Best Animated Feature in 2003?',
        options: ['My Neighbor Totoro', 'Princess Mononoke', 'Spirited Away', 'Howl’s Moving Castle'],
        explanation: 'Hayao Miyazaki’s "Spirited Away" won the Oscar and became a landmark of world animation.'
      }, {
        question: 'Какой анимационный фильм студии Ghibli получил премию «Оскар» в 2003 году?',
        options: ['«Мой сосед Тоторо»', '«Принцесса Мононоке»', '«Унесённые призраками»', '«Ходячий замок»'],
        explanation: 'Шедевр Хаяо Миядзаки «Унесённые призраками» стал первым аниме, получившим «Оскар» за лучший анимационный фильм.'
      }),
      q('pop-2', 0, {
        question: 'Who composed the iconic film scores for "Inception", "Interstellar", and "The Lion King"?',
        options: ['Hans Zimmer', 'John Williams', 'Ennio Morricone', 'Howard Shore'],
        explanation: 'German composer Hans Zimmer blends orchestral arrangements with electronic textures across dozens of modern classics.'
      }, {
        question: 'Кто написал легендарные саундтреки к фильмам «Начало», «Интерстеллар» и «Король Лев»?',
        options: ['Ханс Циммер', 'Джон Уильямс', 'Эннио Морриконе', 'Говард Шор'],
        explanation: 'Ханс Циммер прославился сочетанием симфонического оркестра и мощной электроники.'
      }),
      q('pop-3', 3, {
        question: 'In 2020, which South Korean film became the first non-English-language movie to win the Oscar for Best Picture?',
        options: ['Oldboy', 'Minari', 'Memories of Murder', 'Parasite'],
        explanation: 'Bong Joon-ho’s "Parasite" won four Oscars including Best Picture, Best Director, and Best Original Screenplay.'
      }, {
        question: 'Какой фильм в 2020 году первым в истории получил «Оскар» за лучший фильм, будучи снятым не на английском языке?',
        options: ['«Олдбой»', '«Минари»', '«Воспоминания об убийстве»', '«Паразиты»'],
        explanation: 'Картина Пон Джун Хо «Паразиты» завоевала сразу четыре статуэтки «Оскар», включая главную награду.'
      }),
      q('pop-4', 1, {
        question: 'Which 1973 Pink Floyd album features a prism refracting light on its cover?',
        options: ['Wish You Were Here', 'The Dark Side of the Moon', 'The Wall', 'Animals'],
        explanation: 'Designed by Storm Thorgerson of Hipgnosis, the prism cover became one of the most iconic designs in music history.'
      }, {
        question: 'На обложке какого альбома группы Pink Floyd 1973 года изображена призма, преломляющая луч света?',
        options: ['Wish You Were Here', 'The Dark Side of the Moon', 'The Wall', 'Animals'],
        explanation: 'Минималистичная обложка студии Hipgnosis стала одним из самых узнаваемых символов в истории музыки.'
      }),
      q('pop-5', 2, {
        question: 'Who directed "Pulp Fiction", "Kill Bill", and "Once Upon a Time in Hollywood"?',
        options: ['Martin Scorsese', 'Christopher Nolan', 'Quentin Tarantino', 'David Fincher'],
        explanation: 'Quentin Tarantino is known for nonlinear storytelling, sharp dialogue, and eclectic soundtracks.'
      }, {
        question: 'Кто снял фильмы «Криминальное чтиво», «Убить Билла» и «Однажды в... Голливуде»?',
        options: ['Мартин Скорсезе', 'Кристофер Нолан', 'Квентин Тарантино', 'Дэвид Финчер'],
        explanation: 'Квентин Тарантино известен нелинейным повествованием, яркими диалогами и культовыми саундтреками.'
      }),
      q('pop-6', 0, {
        question: 'How many keys are on a standard full-size modern piano?',
        options: ['88', '76', '92', '64'],
        explanation: 'A standard piano has 88 keys: 52 white keys and 36 black keys spanning seven octaves plus a minor third.'
      }, {
        question: 'Сколько клавиш у стандартного полноразмерного фортепиано?',
        options: ['88', '76', '92', '64'],
        explanation: 'На классическом фортепиано 88 клавиш: 52 белые и 36 чёрных.'
      }),
      q('pop-7', 3, {
        question: 'Which legendary film composer wrote the themes for "Star Wars", "Jurassic Park", and "Indiana Jones"?',
        options: ['Danny Elfman', 'Alan Silvestri', 'James Horner', 'John Williams'],
        explanation: 'John Williams has earned 54 Academy Award nominations, second only to Walt Disney.'
      }, {
        question: 'Какой композитор написал главные темы для «Звёздных войн», «Парка юрского периода» и «Индианы Джонса»?',
        options: ['Дэнни Эльфман', 'Алан Сильвестри', 'Джеймс Хорнер', 'Джон Уильямс'],
        explanation: 'Джон Уильямс получил 54 номинации на премию «Оскар» — это второй результат в истории после Уолта Диснея.'
      }),
      q('pop-8', 1, {
        question: 'Which music genre originated in New Orleans in the late 19th and early 20th centuries, built around improvisation and syncopation?',
        options: ['Synthwave', 'Jazz', 'Flamenco', 'Reggae'],
        explanation: 'Jazz grew out of African-American communities in New Orleans, blending blues, ragtime, and brass band traditions.'
      }, {
        question: 'Какой музыкальный жанр зародился в Новом Орлеане на рубеже XIX–XX веков и строится на импровизации и синкопах?',
        options: ['Синтвейв', 'Джаз', 'Фламенко', 'Регги'],
        explanation: 'Джаз объединил традиции блюза, рэгтайма и духовых оркестров Нового Орлеана.'
      }),
      q('pop-9', 2, {
        question: 'What was the first feature-length completely computer-animated film, released by Pixar in 1995?',
        options: ['Shrek', 'Monsters, Inc.', 'Toy Story', 'Finding Nemo'],
        explanation: 'Directed by John Lasseter, "Toy Story" launched the modern era of 3D animation.'
      }, {
        question: 'Какой полнометражный фильм стал первым в истории, полностью созданным с помощью 3D-компьютерной анимации (1995)?',
        options: ['«Шрек»', '«Корпорация монстров»', '«История игрушек»', '«В поисках Немо»'],
        explanation: 'Вышедшая в 1995 году «История игрушек» студии Pixar открыла эпоху 3D-анимации в кино.'
      }),
      q('pop-10', 0, {
        question: 'Which British rock band recorded "Abbey Road" and "Sgt. Pepper’s Lonely Hearts Club Band"?',
        options: ['The Beatles', 'The Rolling Stones', 'Queen', 'Led Zeppelin'],
        explanation: 'Both albums were recorded at EMI Studios (later Abbey Road Studios) in London.'
      }, {
        question: 'Какая британская группа записала легендарные альбомы Abbey Road и Sgt. Pepper’s Lonely Hearts Club Band?',
        options: ['The Beatles', 'The Rolling Stones', 'Queen', 'Led Zeppelin'],
        explanation: 'Оба альбома были записаны на лондонской студии на Эбби-Роуд в конце 1960-х годов.'
      }),
      q('pop-11', 3, {
        question: 'In cinematography, what frame rate is the traditional standard for theatrical cinema projection?',
        options: ['12 fps', '30 fps', '60 fps', '24 fps'],
        explanation: '24 frames per second became the sound-film standard in the late 1920s and remains standard for cinema.'
      }, {
        question: 'Какая частота кадров является традиционным стандартом для классического кинопроката?',
        options: ['12 кадров/с', '30 кадров/с', '60 кадров/с', '24 кадра/с'],
        explanation: 'Стандарт 24 кадра в секунду закрепился с появлением звукового кино в конце 1920-х годов.'
      }),
      q('pop-12', 1, {
        question: 'Which 1994 Frank Darabont film, adapted from a Stephen King novella, tops IMDb’s user-rated Top 250 list?',
        options: ['The Green Mile', 'The Shawshank Redemption', 'Forrest Gump', 'Schindler’s List'],
        explanation: '"The Shawshank Redemption" has held the #1 spot on IMDb Top 250 for over a decade.'
      }, {
        question: 'Какой фильм Фрэнка Дарабонта по повести Стивена Кинга много лет занимает 1-е место в рейтинге IMDb Top 250?',
        options: ['«Зелёная миля»', '«Побег из Шоушенка»', '«Форрест Гамп»', '«Список Шиндлера»'],
        explanation: 'Драма 1994 года «Побег из Шоушенка» стабильно удерживает первую строчку зрительского рейтинга IMDb.'
      }),
    ],
  },
  {
    id: 'sports_records',
    category: 'sports',
    previewIcon: 'sports',
    coverImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('spt-1', 1, {
        question: 'Who holds the men’s 100-meter sprint world record of 9.58 seconds, set in Berlin in 2009?',
        options: ['Carl Lewis', 'Usain Bolt', 'Tyson Gay', 'Yohan Blake'],
        explanation: 'Jamaican sprinter Usain Bolt set the 9.58 s (100 m) and 19.19 s (200 m) world records at the 2009 World Championships.'
      }, {
        question: 'Кому принадлежит мировой рекорд в беге на 100 метров (9,58 секунды), установленный в 2009 году в Берлине?',
        options: ['Карл Льюис', 'Усэйн Болт', 'Тайсон Гэй', 'Йохан Блейк'],
        explanation: 'Ямайский спринтер Усэйн Болт установил рекорды на 100 м (9,58 с) и 200 м (19,19 с) на чемпионате мира 2009 года.'
      }),
      q('spt-2', 2, {
        question: 'What is the official length of a standard Olympic marathon race?',
        options: ['40.000 km', '41.500 km', '42.195 km', '45.000 km'],
        explanation: 'The 42.195 km (26 miles 385 yards) distance was standardized from the 1908 London Olympics route.'
      }, {
        question: 'Какова официальная дистанция классического олимпийского марафона?',
        options: ['40,000 км', '41,500 км', '42,195 км', '45,000 км'],
        explanation: 'Дистанция 42 км 195 м закрепилась после Олимпиады 1908 года в Лондоне (от Виндзорского замка до стадиона).'
      }),
      q('spt-3', 0, {
        question: 'Which five colors appear on the Olympic rings (on a white background)?',
        options: ['Blue, yellow, black, green, red', 'Blue, orange, black, green, red', 'Purple, yellow, black, green, red', 'Blue, yellow, white, green, red'],
        explanation: 'Designed by Pierre de Coubertin in 1913, at least one of those five colors plus white appeared in every national flag of the era.'
      }, {
        question: 'Какие пять цветов изображены на олимпийских кольцах (на белом фоне)?',
        options: ['Синий, жёлтый, чёрный, зелёный, красный', 'Синий, оранжевый, чёрный, зелёный, красный', 'Фиолетовый, жёлтый, чёрный, зелёный, красный', 'Синий, жёлтый, белый, зелёный, красный'],
        explanation: 'Пьер де Кубертен выбрал эти пять цветов и белый фон в 1913 году, так как хотя бы один из них был на флаге каждой страны мира.'
      }),
      q('spt-4', 3, {
        question: 'Which swimmer holds the all-time Olympic record with 28 total medals (23 gold)?',
        options: ['Ian Thorpe', 'Mark Spitz', 'Katie Ledecky', 'Michael Phelps'],
        explanation: 'American swimmer Michael Phelps won 23 Olympic gold medals across four Games from 2004 to 2016.'
      }, {
        question: 'Кто является абсолютным рекордсменом по числу олимпийских наград — 28 медалей (23 золотые)?',
        options: ['Иан Торп', 'Марк Спитц', 'Кэти Ледеки', 'Майкл Фелпс'],
        explanation: 'Американский пловец Майкл Фелпс завоевал 23 золотые медали на четырёх Олимпиадах подряд (2004–2016).'
      }),
      q('spt-5', 1, {
        question: 'In tennis, what score comes immediately after 40–40 (Deuce) if the server wins the next point?',
        options: ['Match point', 'Advantage In', 'Break point', '30–40'],
        explanation: 'At Deuce (40–40), winning one point gives Advantage; winning two consecutive points takes the game.'
      }, {
        question: 'Как в теннисе объявляется счёт сразу после «ровно» (40–40), если следующий розыгрыш выиграл подающий?',
        options: ['Матчбол', 'Больше (Advantage In)', 'Брейк-пойнт', '30–40'],
        explanation: 'Для победы в гейме после 40–40 нужно выиграть два мяча подряд; первый даёт преимущество («больше»).'
      }),
      q('spt-6', 2, {
        question: 'Which country has won the most FIFA World Cup titles (5 trophies)?',
        options: ['Germany', 'Argentina', 'Brazil', 'Italy'],
        explanation: 'Brazil won the FIFA World Cup in 1958, 1962, 1970, 1994, and 2002.'
      }, {
        question: 'Какая сборная чаще всех выигрывала чемпионат мира по футболу (5 титулов)?',
        options: ['Германия', 'Аргентина', 'Бразилия', 'Италия'],
        explanation: 'Сборная Бразилии становилась чемпионом мира в 1958, 1962, 1970, 1994 и 2002 годах.'
      }),
      q('spt-7', 0, {
        question: 'In chess, what is the only piece allowed to jump over other pieces on the board?',
        options: ['Knight', 'Bishop', 'Rook', 'Queen'],
        explanation: 'The knight moves in an "L" shape (two squares in one direction and one perpendicular) and can leap over friendly or enemy pieces.'
      }, {
        question: 'Какая единственная фигура в шахматах может перепрыгивать через другие фигуры?',
        options: ['Конь', 'Слон', 'Ладья', 'Ферзь'],
        explanation: 'Конь ходит буквой «Г» и свободно перепрыгивает как через свои, так и через чужие фигуры.'
      }),
      q('spt-8', 3, {
        question: 'How high is a regulation NBA / FIBA basketball hoop above the floor?',
        options: ['2.80 meters', '2.95 meters', '3.20 meters', '3.05 meters (10 feet)'],
        explanation: 'James Naismith nailed the original peach baskets to a 10-foot (3.048 m) balcony in 1891, and the height has stayed 3.05 m ever since.'
      }, {
        question: 'На какой стандартной высоте от пола располагается баскетбольное кольцо (NBA и FIBA)?',
        options: ['2,80 м', '2,95 м', '3,20 м', '3,05 м (10 футов)'],
        explanation: 'В 1891 году Джеймс Нейсмит закрепил корзины на балконе высотой 10 футов (3,05 м) — этот стандарт сохранился до сих пор.'
      }),
      q('spt-9', 1, {
        question: 'In Formula 1, what does a checkered (black-and-white) flag signify?',
        options: ['Pit lane closed', 'End of the race or session', 'Safety car deployed', 'Disqualification'],
        explanation: 'The checkered flag is waved at the finish line to signal that the race or practice/qualifying session has ended.'
      }, {
        question: 'Что означает клетчатый чёрно-белый флаг в гонках Формулы-1?',
        options: ['Пит-лейн закрыт', 'Финиш гонки или окончание сессии', 'Выезд машины безопасности', 'Дисквалификация'],
        explanation: 'Клетчатый флаг взмахивают на финишной прямой, отмечая завершение гонки или квалификационной сессии.'
      }),
      q('spt-10', 2, {
        question: 'Which city hosted the first modern Olympic Games in 1896?',
        options: ['Paris', 'London', 'Athens', 'Rome'],
        explanation: 'The 1896 Summer Olympics took place in Athens, Greece, with 241 athletes from 14 nations.'
      }, {
        question: 'Какой город принял первые современные Олимпийские игры в 1896 году?',
        options: ['Париж', 'Лондон', 'Афины', 'Рим'],
        explanation: 'Возрождённые Олимпийские игры 1896 года прошли на родине античных игр — в Афинах.'
      }),
      q('spt-11', 0, {
        question: 'In volleyball, how many players from each team are on the court during play?',
        options: ['6', '5', '7', '8'],
        explanation: 'Standard indoor volleyball is played with 6 players per side arranged in front and back rows.'
      }, {
        question: 'Сколько игроков от каждой команды одновременно находится на площадке в классическом волейболе?',
        options: ['6', '5', '7', '8'],
        explanation: 'В классическом зальном волейболе играют по 6 человек от каждой команды (три на передней линии и три на задней).'
      }),
      q('spt-12', 3, {
        question: 'Which tennis Grand Slam tournament is played on grass courts?',
        options: ['Roland-Garros (French Open)', 'US Open', 'Australian Open', 'Wimbledon'],
        explanation: 'Founded in 1877, Wimbledon in London is the oldest tennis tournament and the only Grand Slam played on natural grass.'
      }, {
        question: 'Какой турнир Большого шлема в теннисе проводится на травяных кортах?',
        options: ['Ролан Гаррос', 'US Open', 'Australian Open', 'Уимблдон'],
        explanation: 'Основанный в 1877 году Уимблдонский турнир — старейший в мире и единственный из «Большого шлема» на траве.'
      }),
    ],
  },
];

const ALL_TRIVIA_QUIZZES = [
  ...TRIVIA_QUIZZES,
  ...PACK_1_QUIZZES,
  ...PACK_2_QUIZZES,
  ...PACK_3_QUIZZES,
  ...PACK_4_QUIZZES,
  ...PACK_5_QUIZZES,
  ...PACK_6A_QUIZZES,
  ...PACK_6B_QUIZZES,
];

// Data integrity checks
const seenQuizIds = new Set();
const seenQuestionIds = new Set();
for (const quiz of ALL_TRIVIA_QUIZZES) {
  if (!quiz.id || seenQuizIds.has(quiz.id)) {
    throw new Error(`Duplicate or empty quiz id: ${quiz.id}`);
  }
  seenQuizIds.add(quiz.id);

  if (Array.isArray(quiz.higherLowerItems)) {
    if (quiz.higherLowerItems.length < 8) {
      throw new Error(`Higher/Lower quiz ${quiz.id} has too few items`);
    }
    for (const item of quiz.higherLowerItems) {
      if (!item.id || seenQuestionIds.has(item.id)) {
        throw new Error(`Duplicate or empty item id: ${item.id} in ${quiz.id}`);
      }
      seenQuestionIds.add(item.id);
      const en = item.locales?.en;
      if (!en?.name?.trim() || !en?.subtitle?.trim() || !en?.unit?.trim() || typeof item.value !== 'number') {
        throw new Error(`Invalid Higher/Lower item ${quiz.id}:${item.id}`);
      }
    }
    continue;
  }

  if (!Array.isArray(quiz.questions) || quiz.questions.length < 8) {
    throw new Error(`Quiz ${quiz.id} has too few questions: ${quiz.questions?.length}`);
  }
  const expectedOpts = quiz.mode === 'true_false' ? 2 : 4;
  for (const item of quiz.questions) {
    if (!item.id || seenQuestionIds.has(item.id)) {
      throw new Error(`Duplicate or empty question id: ${item.id} in ${quiz.id}`);
    }
    seenQuestionIds.add(item.id);
    const en = item.locales?.en;
    if (!en || !en.question?.trim() || !en.explanation?.trim()) {
      throw new Error(`Missing question/explanation in ${quiz.id}:${item.id}`);
    }
    if (!Array.isArray(en.options) || en.options.length !== expectedOpts || en.options.some((o) => !o?.trim())) {
      throw new Error(`Invalid options array in ${quiz.id}:${item.id}`);
    }
    if (typeof item.correctIndex !== 'number' || item.correctIndex < 0 || item.correctIndex >= expectedOpts) {
      throw new Error(`Invalid correctIndex in ${quiz.id}:${item.id}`);
    }
  }
}

const registry = [];

for (const quiz of ALL_TRIVIA_QUIZZES) {
  const mode = quiz.mode ?? 'trivia';
  const mechanic = quiz.mechanic ?? 'trivia';

  if (Array.isArray(quiz.higherLowerItems)) {
    const entities = quiz.higherLowerItems.map((item) => ({ id: item.id }));
    const config = {
      id: quiz.id,
      category: quiz.category,
      availableModes: [mode],
      availableQuestionTypes: ['name'],
      previewIcon: quiz.previewIcon,
      entities,
      higherLowerItems: quiz.higherLowerItems,
    };
    fs.writeFileSync(path.join(OUT_DIR, `${quiz.id}.json`), JSON.stringify(config));
    registry.push({
      id: quiz.id,
      category: quiz.category,
      count: Math.max(1, quiz.higherLowerItems.length - 1),
      previewIcon: quiz.previewIcon,
      coverImage: quiz.coverImage,
      mode,
      mechanic,
    });
    continue;
  }

  const entities = quiz.questions.map((item) => ({ id: item.id }));
  const config = {
    id: quiz.id,
    category: quiz.category,
    availableModes: [mode],
    availableQuestionTypes: ['name'],
    previewIcon: quiz.previewIcon,
    entities,
    triviaQuestions: quiz.questions,
  };

  fs.writeFileSync(
    path.join(OUT_DIR, `${quiz.id}.json`),
    JSON.stringify(config)
  );

  registry.push({
    id: quiz.id,
    category: quiz.category,
    count: quiz.questions.length,
    previewIcon: quiz.previewIcon,
    coverImage: quiz.coverImage,
    ...(mode !== 'trivia' ? { mode } : {}),
    ...(mechanic !== 'trivia' ? { mechanic } : {}),
  });
}

fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n');
console.log(`Validated and generated ${registry.length} trivia quizzes (${seenQuestionIds.size} questions) in public/quizzes/trivia/`);
