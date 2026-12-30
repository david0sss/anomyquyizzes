/**
 * Trivia Pack 4: Sports, Chess, Logic & General Knowledge = 6 quizzes.
 * Total across Packs 1–4 = 18 + 13 + 13 + 6 = 50 new quizzes!
 */

function q(id, correctIndex, question, options, explanation) {
  return { id, correctIndex, locales: { en: { question, options, explanation } } };
}

export const PACK_4_QUIZZES = [
  {
    id: 'olympic_games',
    category: 'sports',
    previewIcon: 'sports',
    coverImage: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e4?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('og-1', 0, 'Where is the Olympic flame traditionally lit using a parabolic mirror and sunlight before every Games?', ['Ancient Olympia, Greece', 'Athens Stadium', 'Mount Olympus', 'Delphi'], 'The torch relay then carries the flame to the host city.'),
      q('og-2', 2, 'Which city hosted the first-ever Winter Olympic Games in 1924?', ['St. Moritz', 'Innsbruck', 'Chamonix, France', 'Oslo'], 'The 1924 Chamonix Games featured 16 nations competing in skiing, skating, bobsleigh, and curling.'),
      q('og-3', 1, 'What is the Olympic motto (updated in 2021)?', ['"Play Fair, Win Together"', '"Faster, Higher, Stronger – Together"', '"One World, One Dream"', '"Honor Above Gold"'], 'Originally "Citius, Altius, Fortius", the IOC added "Communiter" ("Together") in 2021.'),
      q('og-4', 3, 'Which gymnast was the first to score a perfect 10.0 at the Olympic Games (Montreal, 1976)?', ['Svetlana Khorkina', 'Simone Biles', 'Larisa Latynina', 'Nadia Comăneci'], 'Romanian gymnast Nadia Comăneci was 14 years old when the scoreboard—only built for 3 digits—displayed "1.00".'),
      q('og-5', 0, 'Which city became the first to host the Summer Olympic Games three times (1908, 1948, 2012)?', ['London', 'Paris', 'Los Angeles', 'Tokyo'], 'Paris matched this milestone in 2024, and Los Angeles will do so in 2028.'),
      q('og-6', 2, 'How many events make up the men’s Olympic decathlon?', ['5', '7', '10', '12'], 'From Greek "deka" (ten), athletes compete in 10 track and field events over two days.'),
      q('og-7', 1, 'In 1968, which high jumper revolutionized the event with a backward head-first technique now named after him?', ['Bob Beamon', 'Dick Fosbury', 'Javier Sotomayor', 'Valeriy Brumel'], 'The "Fosbury Flop" quickly replaced the straddle technique worldwide.'),
      q('og-8', 3, 'Which country always enters the stadium FIRST during the Olympic Opening Ceremony Parade of Nations?', ['The host nation', 'Alphabetically first nation', 'Previous host', 'Greece'], 'Greece leads as the birthplace of the Games, while the host country enters last.'),
      q('og-9', 0, 'What are Olympic gold medals actually mostly made of (since 1912)?', ['Sterling silver plated with at least 6 grams of pure gold', 'Solid 24-karat gold', 'Brass and bronze', 'Gold-tinted titanium'], 'The 1912 Stockholm Games were the last to award solid gold medals.'),
      q('og-10', 2, 'Which Winter Olympic sport combines cross-country skiing with rifle marksmanship?', ['Nordic combined', 'Skeleton', 'Biathlon', 'Ski jumping'], 'Athletes shoot at 5 targets from 50 meters while managing a racing heart rate.'),
    ],
  },
  {
    id: 'football_world_cup',
    category: 'sports',
    previewIcon: 'sports',
    coverImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('fw-1', 1, 'Which country hosted and won the inaugural FIFA World Cup in 1930?', ['Brazil', 'Uruguay', 'Italy', 'Argentina'], 'Uruguay defeated Argentina 4–2 in the final in Montevideo.'),
      q('fw-2', 0, 'Who is the only player in history to win three FIFA World Cup tournaments (1958, 1962, 1970)?', ['Pelé', 'Diego Maradona', 'Franz Beckenbauer', 'Cafu'], 'Brazilian legend Pelé first won the World Cup at just 17 years old in 1958.'),
      q('fw-3', 3, 'Which German striker holds the all-time men’s World Cup scoring record with 16 goals?', ['Gerd Müller', 'Ronaldo Nazário', 'Lionel Messi', 'Miroslav Klose'], 'Klose scored his 16th World Cup goal during the 2014 tournament in Brazil.'),
      q('fw-4', 2, 'In 2018, which technology was introduced for the first time at a FIFA World Cup to review refereeing decisions?', ['Goal-line magnets', 'Automated offside drones', 'VAR (Video Assistant Referee)', 'Laser sidelines'], 'VAR assists referees with goals, penalties, direct red cards, and mistaken identity.'),
      q('fw-5', 1, 'Which country won the very first FIFA Women’s World Cup in 1991?', ['Norway', 'United States', 'Germany', 'Japan'], 'The inaugural Women’s World Cup was held in China in 1991.'),
      q('fw-6', 0, 'In football, what is a "hat-trick"?', ['Scoring three goals in a single match by one player', 'Winning three corners in a row', 'Three yellow cards', 'Passing to three teammates'], 'The term originated in 19th-century cricket when a bowler taking three wickets received a new hat.'),
      q('fw-7', 3, 'Which nation reached the 2018 World Cup Final despite having a population of only ~4 million?', ['Iceland', 'Uruguay', 'Denmark', 'Croatia'], 'Luka Modrić won the Golden Ball as Croatia finished runners-up to France.'),
      q('fw-8', 2, 'What is the regulation duration of a standard football match (excluding stoppage time and extra time)?', ['80 minutes', '100 minutes', '90 minutes (two 45-minute halves)', '60 minutes'], 'Referees add stoppage time at the end of each half for injuries and substitutions.'),
      q('fw-9', 1, 'Which iconic 1986 World Cup goal by Diego Maradona against England was nicknamed the "Hand of God" (minutes before his "Goal of the Century")?', ['A bicycle kick', 'A goal punched into the net with his hand', 'A 50-meter free kick', 'A header from a corner'], 'Four minutes later, Maradona dribbled past five England players to score one of history’s greatest goals.'),
      q('fw-10', 0, 'Which three countries will co-host the expanded 48-team 2026 FIFA World Cup?', ['United States, Canada, and Mexico', 'Spain, Portugal, and Morocco', 'England, Scotland, and Wales', 'Japan, South Korea, and Australia'], 'It will be the first World Cup hosted across three nations.'),
    ],
  },
  {
    id: 'motorsport_f1',
    category: 'sports',
    previewIcon: 'sports',
    coverImage: 'https://images.unsplash.com/photo-1541447271487-09612b3f49f7?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('f1-1', 2, 'Which two drivers share the all-time Formula 1 record of 7 World Drivers’ Championships?', ['Alain Prost & Ayrton Senna', 'Max Verstappen & Sebastian Vettel', 'Michael Schumacher & Lewis Hamilton', 'Niki Lauda & Juan Manuel Fangio'], 'Schumacher won his 7th in 2004; Hamilton matched it in 2020.'),
      q('f1-2', 0, 'Which iconic F1 street circuit winds past a harbor, Casino Square, and a tunnel?', ['Circuit de Monaco', 'Baku City Circuit', 'Marina Bay, Singapore', 'Albert Park, Melbourne'], 'First raced in 1929, the Monaco Grand Prix is part of motorsport’s Triple Crown.'),
      q('f1-3', 3, 'What does "DRS" stand for on modern Formula 1 cars?', ['Dynamic Racing Suspension', 'Direct Fuel Return', 'Downforce Recovery System', 'Drag Reduction System'], 'Opening the rear wing flap reduces drag to aid overtaking in designated zones.'),
      q('f1-4', 1, 'Which legendary endurance race in France challenges teams to cover the greatest distance over 24 continuous hours?', ['24 Hours of Daytona', '24 Hours of Le Mans', 'Spa 24 Hours', 'Nürburgring 24h'], 'Held at Circuit de la Sarthe since 1923, Le Mans tests both speed and mechanical reliability.'),
      q('f1-5', 2, 'Which team is the oldest and only constructor to have competed in every Formula 1 season since 1950?', ['McLaren', 'Williams', 'Ferrari', 'Mercedes'], 'Scuderia Ferrari’s signature Rosso Corsa red cars have raced since the inaugural 1950 championship.'),
      q('f1-6', 0, 'In F1 pit stops, approximately how fast can a top crew change all four tires?', ['Under 2 seconds', 'Around 10 seconds', 'Around 25 seconds', '1 minute'], 'McLaren and Red Bull crews have set sub-1.9-second pit stops.'),
      q('f1-7', 3, 'Which Brazilian three-time F1 World Champion was revered for his mastery in wet-weather qualifying at Monaco and Donington?', ['Nelson Piquet', 'Emerson Fittipaldi', 'Rubens Barrichello', 'Ayrton Senna'], 'Senna won the Monaco Grand Prix a record six times.'),
      q('f1-8', 1, 'What is the minimum number of wheels a regulation Formula 1 car has?', ['2', '4', '6', '8'], 'Tyrrell famously raced a six-wheeled P34 in 1976–77 before regulations mandated four wheels.'),
      q('f1-9', 2, 'In Formula 1, what does a red flag during a race indicate?', ['Driver penalized 5 seconds', 'Rain tires mandatory', 'Session or race immediately suspended due to danger or blocked track', 'Final lap'], 'Cars return to the pit lane or grid until the track is cleared.'),
      q('f1-10', 0, 'What are the three races that make up the "Triple Crown of Motorsport"?', ['Monaco GP, Indianapolis 500, and 24 Hours of Le Mans', 'Monaco GP, Silverstone GP, and Monza GP', 'Daytona 500, Dakar Rally, and Le Mans', 'Suzuka, Spa, and Silverstone'], 'Graham Hill remains the only driver in history to win all three.'),
    ],
  },
  {
    id: 'chess_boardgames',
    category: 'sports',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('cb-1', 1, 'In chess, what is the special move where the king moves two squares toward a rook and the rook hops over?', ['En passant', 'Castling', 'Promotion', 'Fork'], 'Castling is the only move in chess where two pieces move on the same turn.'),
      q('cb-2', 3, 'Which Norwegian grandmaster held the World Chess Championship from 2013 to 2023 and reached a record 2882 Elo?', ['Garry Kasparov', 'Bobby Fischer', 'Fabiano Caruana', 'Magnus Carlsen'], 'Carlsen became a grandmaster at age 13.'),
      q('cb-3', 0, 'What happens when a chess pawn reaches the eighth (farthest) rank of the board?', ['It promotes to a queen, rook, bishop, or knight', 'It is removed from the game', 'It turns into a second king', 'The game ends in a draw'], 'Players almost always choose a queen ("queening"), though underpromotion can avoid stalemate.'),
      q('cb-4', 2, 'In chess, what is "stalemate"?', ['Checkmate in 3 moves', 'Running out of time', 'A draw when the player to move has no legal moves and is NOT in check', 'Trading both queens'], 'Recognizing stalemate traps helps losing sides salvage a half-point.'),
      q('cb-5', 1, 'Which ancient two-player strategy board game originated in China over 2,500 years ago using black and white stones on a 19×19 grid?', ['Xiangqi', 'Go (Weiqi / Baduk)', 'Shogi', 'Mancala'], 'Players surround territory rather than capturing a single king piece.'),
      q('cb-6', 0, 'In Backgammon, what is the goal of the game?', ['Move all 15 of your checkers into your home board and bear them off first', 'Capture all opponent pieces permanently', 'Form a 5-in-a-row line', 'Reach the center square'], 'Backgammon is one of the oldest known board games, dating back roughly 5,000 years.'),
      q('cb-7', 3, 'Who created the statistical rating system used in chess to calculate relative player skill?', ['Alan Turing', 'Max Euwe', 'Mikhail Botvinnik', 'Arpad Elo'], 'Hungarian-American physics professor Arpad Elo introduced the Elo system in 1960.'),
      q('cb-8', 2, 'In the classic strategy game "Settlers of Catan", which five resources do players trade and build with?', ['Gold, Iron, Coal, Water, Wood', 'Food, Stone, Bronze, Silver, Silk', 'Brick, Lumber, Ore, Grain, Wool', 'Glass, Clay, Steel, Oil, Corn'], 'Klaus Teuber designed Catan in 1995, sparking modern Eurogame design.'),
      q('cb-9', 1, 'In chess, how many total squares are on a standard chessboard?', ['49', '64', '81', '100'], 'An 8×8 grid gives 64 alternating light and dark squares.'),
      q('cb-10', 0, 'What is the shortest possible checkmate in standard chess, requiring just two moves by White and Black?', ['Fool’s Mate', 'Scholar’s Mate', 'Legal’s Mate', 'Smothered Mate'], '1. f3 e5 2. g4?? Qh4# finishes the game in two moves!'),
    ],
  },
  {
    id: 'logic_paradoxes',
    category: 'general',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1516534775068-ba3e7458af70?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('lp-1', 2, 'In the Monty Hall Problem (3 doors: 1 car, 2 goats), after the host opens a goat door, should you switch doors?', ['No, probability stays 50/50', 'Switching lowers your odds to 25%', 'Yes—switching doubles your chance of winning from 1/3 to 2/3', 'It makes zero difference'], 'Your first pick had a 2/3 chance of being wrong; the host concentrates that 2/3 onto the remaining closed door.'),
      q('lp-2', 0, 'The "Ship of Theseus" paradox asks:', ['If every wooden plank of a ship is gradually replaced, is it still the same ship?', 'How fast a trireme can sail against wind', 'Why compasses point north', 'Whether two ships can share one anchor'], 'Recorded by Plutarch, it remains a classic thought experiment about identity over time.'),
      q('lp-3', 3, 'In a race, if you overtake the person in 2nd place, what place are you in now?', ['1st place', '3rd place', 'Tied for 1st', '2nd place'], 'You took the spot of the runner who was in 2nd place—the 1st-place runner is still ahead of you!'),
      q('lp-4', 1, 'In the "Prisoner’s Dilemma" of game theory, what happens when both players act purely in self-interest?', ['Both get the best possible outcome', 'Both end up worse off than if they had cooperated', 'One wins automatically', 'The game resets'], 'This explains why cooperation can be hard to sustain without trust or enforcement.'),
      q('lp-5', 2, 'If a snail climbs 3 meters up a 10-meter well each day and slides down 2 meters each night, on which day does it reach the top?', ['Day 10', 'Day 9', 'Day 8', 'Day 7'], 'By the end of Day 7 it is at 7 meters; on Day 8 it climbs 3 meters to reach 10 meters and escapes before night!'),
      q('lp-6', 0, 'What is "Occam’s Razor"?', ['Among competing explanations, the simplest one making the fewest assumptions is usually preferable', 'Cutting data sets in half', 'Always picking the longest answer', 'Testing software in reverse'], 'Named after 14th-century logician William of Ockham.'),
      q('lp-7', 3, 'Which famous logic paradox goes: "This statement is false"?', ['Barber Paradox', 'Zeno’s Arrow', 'Sorites Paradox', 'The Liar Paradox'], 'If the sentence is true, then it must be false; if it is false, then it must be true.'),
      q('lp-8', 1, 'What is the missing number in the pattern: 2, 6, 12, 20, 30, __?', ['38', '42', '44', '40'], 'The differences grow by +2 each step (+4, +6, +8, +10, +12): 30 + 12 = 42.'),
      q('lp-9', 2, 'If all Bloops are Razzies and all Razzies are Lazzies, then all Bloops are definitely:', ['Not Lazzies', 'Only Razzies', 'Lazzies', 'None of the above'], 'By transitive syllogism, if A ⊂ B and B ⊂ C, then A ⊂ C.'),
      q('lp-10', 0, 'What is "Survivorship Bias"?', ['Focusing only on things that passed a selection process while ignoring the invisible failures', 'Always surviving in video games', 'Preferring older buildings', 'Choosing the first option'], 'Abraham Wald famously applied this in WWII by reinforcing armor where returning planes were NOT hit.'),
    ],
  },
  {
    id: 'world_records_facts',
    category: 'general',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('wr-1', 1, 'Which country has the longest coastline in the world (~202,080 km)?', ['Russia', 'Canada', 'Indonesia', 'Australia'], 'Canada’s vast Arctic archipelago gives it by far the longest coastline on Earth.'),
      q('wr-2', 3, 'What is the deepest known cave on Earth (over 2,200 meters deep), located in Abkhazia / Georgia?', ['Mammoth Cave', 'Krubera Cave', 'Son Doong', 'Veryovkina Cave'], 'Veryovkina Cave surpasses 2,212 meters below its entrance in the Arabika Massif.'),
      q('wr-3', 0, 'Which commercial passenger train holds the world speed record on rails (603 km/h on a test run)?', ['Japanese L0 Series Maglev', 'French TGV', 'Chinese CRH380A', 'German ICE'], 'Magnetic levitation eliminates wheel-track friction.'),
      q('wr-4', 2, 'Which country contains more than half of all the natural lakes in the world?', ['Finland', 'Sweden', 'Canada', 'United States'], 'Canada has over 2 million lakes, covering nearly 9% of its land area.'),
      q('wr-5', 1, 'Which city has the world’s oldest underground railway (metro), opened in 1863?', ['Paris', 'London', 'New York', 'Budapest'], 'The Metropolitan Railway in London initially used steam locomotives underground.'),
      q('wr-6', 0, 'What is the driest non-polar desert on Earth, where some weather stations have gone decades without measurable rain?', ['Atacama Desert (Chile)', 'Sahara Desert', 'Gobi Desert', 'Namib Desert'], 'The Atacama’s crystal-clear dry skies make it ideal for major astronomical observatories like ALMA.'),
      q('wr-7', 3, 'Which country has the most pyramids in the world (over 200 ancient Nubian pyramids)?', ['Egypt', 'Mexico', 'Peru', 'Sudan'], 'The Kingdom of Kush built hundreds of steep-sided pyramids at Meroë, Nuri, and El-Kurru.'),
      q('wr-8', 2, 'What is the largest living single organism on Earth by area (~9 km² in Oregon)?', ['A giant sequoia', 'A coral colony', 'A honey fungus (Armillaria ostoyae) mycelium', 'A banyan tree'], 'Nicknamed the "Humongous Fungus", its underground mycelial network spans ~2,400 acres.'),
      q('wr-9', 1, 'Which bridge in France holds the record as the tallest bridge structure in the world (343 m)?', ['Golden Gate Bridge', 'Millau Viaduct', 'Akashi Kaikyo Bridge', 'Øresund Bridge'], 'Designed by Norman Foster and Michel Virlogeux, the Millau Viaduct towers above the Tarn Gorge.'),
      q('wr-10', 0, 'Which language has the most native speakers in the world (~940+ million)?', ['Mandarin Chinese', 'Spanish', 'English', 'Hindi'], 'English has the most total speakers (including second-language speakers), while Mandarin leads in native speakers.'),
    ],
  },
];
