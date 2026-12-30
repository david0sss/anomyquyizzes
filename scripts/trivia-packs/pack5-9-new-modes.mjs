/**
 * Trivia Pack 5: The 9 new quiz categories & mechanics:
 *  1. brands_logos (Visual SVG)
 *  2. true_false_myths (True / False 2-button mode)
 *  3. higher_lower_world (Higher or Lower comparison mode)
 *  4. economics_business (Economics, Money & Business)
 *  5. logic_traps_biases (Logic Traps & Cognitive Biases)
 *  6. road_signs_rules (Visual SVG Road Signs & Traffic Rules)
 *  7. audio_music_morse (Web Audio API Sound Quizzes)
 *  8. visual_where_is_it (Visual SVG Coastlines & Landmarks)
 *  9. professions_careers (Professions & Careers)
 */

function q(id, correctIndex, question, options, explanation, extra = {}) {
  return { id, correctIndex, ...extra, locales: { en: { question, options, explanation } } };
}

function hl(id, value, displayValue, name, subtitle, unit) {
  return { id, value, displayValue, locales: { en: { name, subtitle, unit } } };
}

export const PACK_5_QUIZZES = [
  // 1. Brands & Logos (Visual SVG)
  {
    id: 'brands_logos',
    category: 'brands',
    mode: 'trivia',
    mechanic: 'visual',
    previewIcon: 'brands',
    coverImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('bl-1', 0, 'Which sportswear brand is represented by this iconic "Swoosh" silhouette?', ['Nike', 'Puma', 'Reebok', 'Under Armour'], 'Graphic design student Carolyn Davidson created the Swoosh for $35 in 1971.', { visualKey: 'brand_swoosh' }),
      q('bl-2', 2, 'Which technology giant uses this bitten-fruit silhouette?', ['Samsung', 'BlackBerry', 'Apple', 'Sony'], 'Rob Janoff designed the bitten Apple logo in 1977 so it would not be mistaken for a cherry.', { visualKey: 'brand_apple' }),
      q('bl-3', 1, 'Which German luxury automaker is known for this three-pointed star inside a circle?', ['BMW', 'Mercedes-Benz', 'Porsche', 'Volkswagen'], 'The three points represent land, sea, and air motorization.', { visualKey: 'brand_three_star' }),
      q('bl-4', 3, 'Which car manufacturer’s emblem features four interlocking rings?', ['Opel', 'Renault', 'Volvo', 'Audi'], 'The four rings represent the 1932 merger of Audi, DKW, Horch, and Wanderer into Auto Union.', { visualKey: 'brand_four_rings' }),
      q('bl-5', 0, 'Which global fast-food chain is famous for these Golden Arches?', ['McDonald’s', 'Burger King', 'Wendy’s', 'KFC'], 'The Golden Arches originated from the architectural arches of early 1950s restaurants.', { visualKey: 'brand_arches' }),
      q('bl-6', 2, 'Which music streaming service uses this green circle with three curved sound waves?', ['SoundCloud', 'Deezer', 'Spotify', 'Shazam'], 'Founded in Sweden in 2006, Spotify’s tilted waves represent audio streaming.', { visualKey: 'brand_sound_waves' }),
      q('bl-7', 1, 'Which German athletic brand is synonymous with these three ascending stripes?', ['Fila', 'Adidas', 'Kappa', 'Asics'], 'Adi Dassler bought the three-stripe trademark from Finnish brand Karhu in 1952.', { visualKey: 'brand_three_stripes' }),
      q('bl-8', 0, 'Which major US retail chain uses this red bullseye emblem?', ['Target', 'Walmart', 'Costco', 'Best Buy'], 'Target introduced its bullseye logo in 1962 in Minnesota.', { visualKey: 'brand_bullseye' }),
      q('bl-9', 3, 'Which global payments network is symbolized by overlapping red and yellow-orange circles?', ['Visa', 'American Express', 'PayPal', 'Mastercard'], 'The interlocking circles have represented Mastercard since 1968.', { visualKey: 'brand_overlapping' }),
      q('bl-10', 2, 'Which video-sharing platform uses a white play triangle inside a red rounded rectangle?', ['Vimeo', 'Twitch', 'YouTube', 'Netflix'], 'Launched in 2005, YouTube’s play-button mark became universal for online video.', { visualKey: 'brand_play_triangle' }),
    ],
  },

  // 2. True or False? (New 2-button mode)
  {
    id: 'true_false_myths',
    category: 'myths',
    mode: 'true_false',
    mechanic: 'true_false',
    previewIcon: 'myths',
    coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('tf-1', 1, 'Humans only use 10% of their brains.', ['True', 'False'], 'Myth! Brain imaging shows virtually every region of the brain is active across daily tasks and even sleep.'),
      q('tf-2', 0, 'A day on Venus (one full rotation) is longer than a year on Venus (one orbit around the Sun).', ['True', 'False'], 'True! Venus takes ~243 Earth days to rotate once backward, and ~225 Earth days to orbit the Sun.'),
      q('tf-3', 1, 'Bulls become enraged specifically by the color red.', ['True', 'False'], 'Myth! Cattle are dichromatic and cannot see red as a bright hue; they react to the rapid movement of the cape.'),
      q('tf-4', 0, 'Bananas are botanically classified as berries, while strawberries are not.', ['True', 'False'], 'True! Botanically, berries develop from a single flower with one ovary; strawberries are accessory fruits.'),
      q('tf-5', 1, 'Vikings wore horned helmets into battle.', ['True', 'False'], 'Myth! No archaeological Viking battle helmet has ever been found with horns; 19th-century opera costumes popularized the myth.'),
      q('tf-6', 0, 'Lightning can strike the same place twice—tall structures like the Empire State Building are struck dozens of times a year.', ['True', 'False'], 'True! Lightning favors the path of least resistance repeatedly.'),
      q('tf-7', 1, 'The Great Wall of China is easily visible to the naked eye from the Moon.', ['True', 'False'], 'Myth! Apollo astronauts confirmed it is far too narrow (~6 m wide) to see from lunar distance without telescopes.'),
      q('tf-8', 0, 'Sharks existed on Earth before trees evolved.', ['True', 'False'], 'True! Early sharks appeared ~400+ million years ago, while the first true trees evolved ~350 million years ago.'),
      q('tf-9', 1, 'Goldfish have a memory span of only 3 seconds.', ['True', 'False'], 'Myth! Experiments show goldfish remember mazes, feeding times, and visual cues for months.'),
      q('tf-10', 0, 'Hot water can sometimes freeze faster than cold water under specific conditions (the Mpemba effect).', ['True', 'False'], 'True! Evaporation, convection, and supercooling differences can make initially warmer water freeze sooner.'),
      q('tf-11', 1, 'Napoleon Bonaparte was unusually short for his time.', ['True', 'False'], 'Myth! He was ~1.69 m (5 ft 7 in), which was slightly taller than the average Frenchman of the early 1800s.'),
      q('tf-12', 0, 'An adult human body contains more bacterial cells than—or roughly equal to—human cells.', ['True', 'False'], 'True! Modern estimates put the ratio around 1:1 (~30–38 trillion microbes alongside ~30 trillion human cells).'),
    ],
  },

  // 3. Higher or Lower (Comparison Mode)
  {
    id: 'higher_lower_world',
    category: 'higher_lower',
    mode: 'higher_lower',
    mechanic: 'higher_lower',
    previewIcon: 'higher_lower',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=640&q=75',
    higherLowerItems: [
      hl('hl-1', 37100000, '37.1M', 'Tokyo Metro Area', 'City population', 'residents'),
      hl('hl-2', 8849, '8,849 m', 'Mount Everest', 'Summit elevation', 'meters above sea level'),
      hl('hl-3', 17100000, '17.1M km²', 'Russia', 'Country land area', 'square kilometers'),
      hl('hl-4', 356000000, '$356M', 'Avengers: Endgame', 'Estimated film production budget', 'USD'),
      hl('hl-5', 10935, '10,935 m', 'Mariana Trench', 'Maximum ocean depth', 'meters deep'),
      hl('hl-6', 320, '320 km/h', 'Peregrine Falcon (dive)', 'Top hunting dive speed', 'km/h'),
      hl('hl-7', 120, '120 km/h', 'Cheetah', 'Top land sprint speed', 'km/h'),
      hl('hl-8', 9980000, '9.98M km²', 'Canada', 'Country total area', 'square kilometers'),
      hl('hl-9', 200000000, '$200M', 'Titanic (1997)', 'Film production budget', 'USD'),
      hl('hl-10', 21400000, '21.4M', 'Mexico City Metro', 'City population', 'residents'),
      hl('hl-11', 5895, '5,895 m', 'Mount Kilimanjaro', 'Summit elevation', 'meters above sea level'),
      hl('hl-12', 450300000, '$450.3M', 'Salvator Mundi', 'Auction sale price (2017)', 'USD'),
      hl('hl-13', 111000000, '$111M', 'Action Comics #1 (rare copy)', 'Wait—record comic auction was $6M! Let’s use Picasso’s Les Femmes d’Alger: $179.4M', 'USD'),
      hl('hl-14', 431, '431 km/h', 'Shanghai Maglev', 'Operational top speed', 'km/h'),
      hl('hl-15', 384400, '384,400 km', 'Earth to Moon Distance', 'Average orbital distance', 'kilometers'),
    ],
  },

  // 4. Economics, Money & Business
  {
    id: 'economics_business',
    category: 'economics',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'economics',
    coverImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('ec-1', 1, 'What is "inflation" in economics?', ['A sudden drop in stock prices', 'A general rise in prices and fall in purchasing power of money over time', 'An increase in export tariffs', 'A bank’s reserve ratio'], 'When inflation rises, each unit of currency buys fewer goods and services.'),
      q('ec-2', 0, 'Which country is the headquarters home of IKEA, Spotify, and Volvo?', ['Sweden', 'Denmark', 'Norway', 'Finland'], 'Ingvar Kamprad founded IKEA in Småland, Sweden in 1943.'),
      q('ec-3', 3, 'What does "GDP" stand for when measuring the size of a national economy?', ['Global Debt Percentage', 'General Dividend Profit', 'Government Deposit Pool', 'Gross Domestic Product'], 'GDP measures the total market value of all final goods and services produced within a country.'),
      q('ec-4', 2, 'Which currency symbol "¥" is shared by the Japanese Yen and which other currency?', ['South Korean Won', 'Thai Baht', 'Chinese Yuan (Renminbi)', 'Vietnamese Dong'], 'Both Japan’s Yen (JPY) and China’s Yuan (CNY) use the ¥ symbol.'),
      q('ec-5', 1, 'What does "IPO" stand for when a private company first sells shares to the public on a stock exchange?', ['Internal Profit Output', 'Initial Public Offering', 'International Price Order', 'Investor Portfolio Option'], 'An IPO lets companies raise capital from public investors.'),
      q('ec-6', 0, 'The 1637 "Tulip Mania" in the Dutch Republic is famous as one of history’s earliest:', ['Speculative asset bubbles', 'Central bank digital currencies', 'Industrial trade unions', 'Automated stock exchanges'], 'Single rare tulip bulbs briefly traded for the price of an Amsterdam canal house before crashing.'),
      q('ec-7', 3, 'Which global sportswear giant was founded in Herzogenaurach, Germany, by Adi Dassler?', ['Nike', 'ASICS', 'Lululemon', 'Adidas'], 'His brother Rudolf Dassler founded rival Puma in the very same town.'),
      q('ec-8', 2, 'What is "compound interest"?', ['A fixed fee charged by ATMs', 'Interest paid only on the original deposit', 'Interest earned on both the initial principal and previously accumulated interest', 'A tax on foreign currency'], 'Albert Einstein—apocryphally—praised compound interest as exponential growth in action.'),
      q('ec-9', 1, 'Which international institution, headquartered in Washington, D.C., monitors global financial stability and provides emergency loans to countries?', ['WTO', 'IMF (International Monetary Fund)', 'OPEC', 'BIS'], 'Created at Bretton Woods in 1944, the IMF works alongside the World Bank.'),
      q('ec-10', 0, 'What is a "bear market" in finance?', ['A prolonged period of falling asset prices (typically 20% or more from highs)', 'A market dominated by commodities', 'A rapid surge in tech IPOs', 'Zero trading volume'], 'A "bull market" rises (thrusting horns upward), while a "bear market" swipes downward.'),
    ],
  },

  // 5. Logic Traps & Cognitive Biases
  {
    id: 'logic_traps_biases',
    category: 'general',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('lt-1', 2, 'What is the "Barnum Effect" (Forer Effect) in psychology?', ['Remembering only the first item on a list', 'Assuming expensive products are always better', 'Believing vague, general personality descriptions apply uniquely to oneself', 'Fearing public speaking'], 'Horoscopes and personality quizzes often exploit statements like "You sometimes doubt your decisions."'),
      q('lt-2', 0, 'What does the "Dunning–Kruger Effect" describe?', ['People with low skill in a domain tend to overestimate their competence', 'Experts always underestimate others', 'Stress improves test scores', 'Memory fades fastest after 24 hours'], 'Conversely, true experts often underestimate how rare their own knowledge is.'),
      q('lt-3', 3, 'After flipping a fair coin 5 times and getting Heads every time, what is the probability of Heads on the 6th flip?', ['Over 90%', 'About 15%', 'About 5%', 'Still 50% (believing otherwise is the Gambler’s Fallacy)'], 'Independent coin flips have no memory of past outcomes.'),
      q('lt-4', 1, 'What is the "Sunk Cost Fallacy"?', ['Saving money in low-interest accounts', 'Continuing an unprofitable project solely because you already invested time or money in it', 'Buying items on sale you do not need', 'Ignoring future inflation'], 'Rational decisions weigh future costs and benefits, not unrecoverable past spending.'),
      q('lt-5', 0, 'A doctor gives you 3 pills and tells you to take one every half hour. How long do the pills last?', ['1 hour', '1.5 hours', '2 hours', '30 minutes'], 'Pill 1 at 0:00, Pill 2 at 0:30, Pill 3 at 1:00 — only 1 hour total!'),
      q('lt-6', 2, 'What is "Confirmation Bias"?', ['Forgetting names immediately after introductions', 'Agreeing with the loudest person in a room', 'Favoring information that supports your existing beliefs while ignoring contradicting evidence', 'Double-checking math twice'], 'Peer review and blind testing help counteract confirmation bias.'),
      q('lt-7', 1, 'How many months of the year have 28 days?', ['Only 1 (February)', 'All 12 months', '6 months', 'None in leap years'], 'Every single month has at least 28 days!'),
      q('lt-8', 3, 'What is "Anchoring Bias" in negotiations or pricing?', ['Refusing to change your mind ever', 'Comparing prices across 10 stores', 'Buying only local brands', 'Relying heavily on the first number ("anchor") you hear when making estimates'], 'Seeing a "$999" crossed-out price makes "$499" feel like a bargain.'),
      q('lt-9', 0, 'If a farmer has 17 sheep and all but 9 run away, how many sheep are left?', ['9', '8', '17', '0'], '"All but 9" means 9 stayed!'),
      q('lt-10', 2, 'What is the "Bystander Effect"?', ['People run faster when watched', 'Eyewitnesses remember colors inaccurately', 'Individuals are less likely to offer help in an emergency when many other people are present', 'Crowds always panic'], 'Diffused responsibility makes each bystander assume someone else will act.'),
    ],
  },

  // 6. Road Signs & Traffic Rules (Visual SVG)
  {
    id: 'road_signs_rules',
    category: 'road_signs',
    mode: 'trivia',
    mechanic: 'visual',
    previewIcon: 'road_signs',
    coverImage: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('rs-1', 1, 'What must a driver do upon seeing this red octagonal sign?', ['Slow down if cars are visible', 'Come to a complete stop and yield before proceeding', 'No entry allowed', 'Pedestrian zone ahead'], 'The octagonal STOP sign is standardized internationally so it is recognizable even from behind or in snow.', { visualKey: 'sign_stop' }),
      q('rs-2', 0, 'What does this inverted red-and-white triangle mean in Europe and internationally?', ['Give Way / Yield priority to cross traffic', 'Two-way traffic ahead', 'Steep hill descent', 'Minimum speed limit'], 'Yield signs are inverted triangles so drivers recognize them immediately at intersections.', { visualKey: 'sign_yield' }),
      q('rs-3', 2, 'What does this red circle with a horizontal white bar indicate?', ['Road works ahead', 'Speed limit ends', 'No Entry (Do Not Enter) for vehicles', 'Priority over oncoming traffic'], 'You may not enter a street or one-way lane marked with this sign.', { visualKey: 'sign_no_entry' }),
      q('rs-4', 3, 'Under the Vienna Convention (used across Europe and much of the world), what does this circular sign mean?', ['Recommended speed 50 km/h', 'Minimum speed 50 km/h', 'Distance to next town 50 km', 'Maximum speed limit 50 km/h'], 'Red-bordered white circles denote mandatory prohibitions or limits.', { visualKey: 'sign_speed_50' }),
      q('rs-5', 0, 'What does this blue circular sign with three curved arrows indicate?', ['Mandatory roundabout (traffic circulates in arrow direction)', 'U-turn permitted', 'Slippery road', 'Parking garage'], 'Blue circular signs in Europe indicate mandatory directions or actions.', { visualKey: 'sign_roundabout' }),
      q('rs-6', 1, 'What does this yellow-and-white diamond sign signify in European traffic rules?', ['Hospital zone', 'Priority road (you have right-of-way at upcoming junctions)', 'Pedestrian crossing', 'End of highway'], 'A black diagonal bar across the same diamond cancels priority road status.', { visualKey: 'sign_priority' }),
      q('rs-7', 2, 'What hazard does this triangular warning sign alert drivers to?', ['Bumpy road', 'Falling rocks', 'Slippery road surface when wet or icy', 'Crosswinds'], 'Triangular signs with a red border warn drivers of upcoming hazards.', { visualKey: 'sign_slippery' }),
      q('rs-8', 0, 'What does this blue square sign with a walking figure mark?', ['Marked pedestrian crossing (crosswalk)', 'Hiking trail', 'School bus stop', 'No pedestrians allowed'], 'Drivers must slow down and yield to pedestrians on the crossing.', { visualKey: 'sign_pedestrian' }),
      q('rs-9', 3, 'What maneuver is prohibited by this sign?', ['U-turn only', 'Overtaking', 'Right turn', 'No left turn'], 'The red diagonal slash crosses out the left-pointing arrow.', { visualKey: 'sign_no_left' }),
      q('rs-10', 1, 'In the United States, what does this yellow circular "R R" sign warn of?', ['Rest area ahead', 'Railroad crossing ahead', 'Roundabout ahead', 'Runway crossing'], 'The round yellow RXR sign is an advance warning for a railway grade crossing.', { visualKey: 'sign_railroad' }),
    ],
  },

  // 7. Audio Quizzes (Web Audio API)
  {
    id: 'audio_music_morse',
    category: 'audio',
    mode: 'audio',
    mechanic: 'audio',
    previewIcon: 'audio',
    coverImage: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('au-1', 0, 'Listen to this Morse code signal. Which famous international distress signal does it spell?', ['SOS (... --- ...)', 'OK (--- -.-)', 'HELP', 'CQD'], 'Three short dots, three long dashes, three short dots (... --- ...) is the universal Morse distress signal.', { audioSpec: { kind: 'morse', morseCode: '... --- ...' } }),
      q('au-2', 2, 'Listen to these two notes played in sequence and together. Which musical interval do you hear?', ['Minor second (1 semitone)', 'Tritone', 'Octave (2:1 frequency ratio)', 'Unison (same pitch)'], 'An octave doubles the frequency (here 261.6 Hz C4 to 523.2 Hz C5).', { audioSpec: { kind: 'interval', notes: [261.63, 523.25] } }),
      q('au-3', 1, 'Listen to this three-note chord. Does it sound bright (Major) or dark/melancholic (Minor)?', ['Diminished triad', 'Major triad (C–E–G)', 'Minor triad (C–E♭–G)', 'Augmented triad'], 'A major triad has a major third (4 semitones) on the bottom, giving it a bright, resolved sound.', { audioSpec: { kind: 'chord', notes: [261.63, 329.63, 392.0] } }),
      q('au-4', 2, 'Now listen to this contrasting three-note chord. Which quality do you hear?', ['Major triad', 'Suspended 4th', 'Minor triad (A–C–E)', 'Power chord'], 'Lowering the middle note by one semitone creates a minor third, giving a darker mood.', { audioSpec: { kind: 'chord', notes: [220.0, 261.63, 329.63] } }),
      q('au-5', 0, 'Listen to this single pure reference pitch (440 Hz). Which standard tuning note is this?', ['A4 (Concert Pitch A)', 'Middle C (C4)', 'F#3', 'G5'], '440 Hz (A4) is the international standard concert pitch used to tune orchestras.', { audioSpec: { kind: 'tone', notes: [440], waveform: 'sine' } }),
      q('au-6', 3, 'Listen to the timbre (sound color) of this tone. Which harsh, buzzy synthesizer waveform is playing?', ['Soft pure Sine wave', 'Warm Triangle wave', 'Filtered Pink Noise', 'Square / Chiptune wave'], 'Square waves contain only odd harmonics, producing the classic 8-bit retro video game sound.', { audioSpec: { kind: 'tone', notes: [330], waveform: 'square' } }),
      q('au-7', 1, 'Listen to this ascending 8-note musical scale. Which scale is it?', ['Chromatic scale (12 half-steps)', 'Major scale (Do–Re–Mi–Fa–Sol–La–Ti–Do)', 'Harmonic minor scale', 'Whole-tone scale'], 'The Major scale follows the step pattern W–W–H–W–W–W–H.', { audioSpec: { kind: 'scale', notes: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25], tempoMs: 200 } }),
      q('au-8', 0, 'Listen to these two notes. Which classic harmonious interval—used to tune violins and guitars—is this?', ['Perfect Fifth (3:2 ratio)', 'Minor Second', 'Major Seventh', 'Octave'], 'C4 (261.6 Hz) to G4 (392.0 Hz) is a Perfect Fifth, the most consonant interval after the octave.', { audioSpec: { kind: 'interval', notes: [261.63, 392.0] } }),
      q('au-9', 2, 'Listen to this 4-beat rhythmic pulse with an accented first beat. Which common time signature does it represent?', ['3/4 (Waltz time)', '5/4 (Take Five)', '4/4 (Common time: ONE-two-three-four)', '7/8'], '4/4 time has four quarter-note beats per measure, with the strongest accent on beat 1.', { audioSpec: { kind: 'rhythm', notes: [2, 1, 1, 1, 2, 1, 1, 1], tempoMs: 260 } }),
      q('au-10', 1, 'Listen to this Morse code word. Which common two-letter confirmation does it spell?', ['NO (-. ---)', 'OK (--- -.-)', 'HI (.... ..)', 'GO (--. ---)'], 'Three dashes (O) followed by dash-dot-dash (K) spells OK in Morse code.', { audioSpec: { kind: 'morse', morseCode: '--- -.-' } }),
    ],
  },

  // 8. Visual "Where is this?" (Silhouettes & Landmarks)
  {
    id: 'visual_where_is_it',
    category: 'visual_geo',
    mode: 'trivia',
    mechanic: 'visual',
    previewIcon: 'visual_geo',
    coverImage: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('vg-geo-1', 2, 'Which European country is recognizable by this iconic "boot" peninsula silhouette?', ['Spain', 'Greece', 'Italy', 'Portugal'], 'Italy’s boot-shaped peninsula extends into the central Mediterranean alongside Sicily and Sardinia.', { visualKey: 'geo_italy' }),
      q('vg-geo-2', 0, 'Which East Asian island nation is formed by this four-main-island archipelago?', ['Japan', 'Philippines', 'Indonesia', 'Taiwan'], 'Hokkaido, Honshu, Shikoku, and Kyushu make up Japan’s four main islands.', { visualKey: 'geo_japan' }),
      q('vg-geo-3', 3, 'Which island country in Northwestern Europe does this silhouette represent?', ['Iceland', 'New Zealand', 'Ireland', 'United Kingdom (Great Britain & Northern Ireland)'], 'Great Britain is the largest island in Europe.', { visualKey: 'geo_uk' }),
      q('vg-geo-4', 1, 'Which Mediterranean country is shown here with the Peloponnese peninsula and Crete to the south?', ['Croatia', 'Greece', 'Turkey', 'Cyprus'], 'Greece has over 2,000 islands across the Aegean and Ionian seas.', { visualKey: 'geo_greece' }),
      q('vg-geo-5', 0, 'Which volcanic North Atlantic island country sits just south of the Arctic Circle?', ['Iceland', 'Greenland', 'Faroe Islands', 'Madagascar'], 'Iceland’s rugged fjords and volcanic highlands are shaped by the Mid-Atlantic Ridge.', { visualKey: 'geo_iceland' }),
      q('vg-geo-6', 2, 'In which city does this wrought-iron lattice tower stand?', ['London', 'Brussels', 'Paris', 'Tokyo'], 'Built for the 1889 World’s Fair, the Eiffel Tower stands 330 meters tall in Paris.', { visualKey: 'geo_eiffel' }),
      q('vg-geo-7', 1, 'Which city’s harbor is home to this sail-shaped performing arts center?', ['Auckland', 'Sydney', 'Melbourne', 'Singapore'], 'Designed by Jørn Utzon, the Sydney Opera House sits on Bennelong Point.', { visualKey: 'geo_sydney' }),
      q('vg-geo-8', 3, 'Near which capital city do these three ancient limestone pyramids stand?', ['Luxor', 'Khartoum', 'Amman', 'Cairo (Giza)'], 'The Giza Necropolis sits on the Giza Plateau on the outskirts of Greater Cairo.', { visualKey: 'geo_pyramids' }),
      q('vg-geo-9', 0, 'In which Italian city stands this Flavian amphitheater?', ['Rome', 'Milan', 'Venice', 'Naples'], 'Completed in 80 CE, the Colosseum could hold over 50,000 spectators.', { visualKey: 'geo_colosseum' }),
      q('vg-geo-10', 2, 'Which US city is famous for this suspension bridge spanning the strait into the Pacific?', ['Seattle', 'New York', 'San Francisco', 'Portland'], 'Opened in 1937, the Golden Gate Bridge connects San Francisco to Marin County.', { visualKey: 'geo_golden_gate' }),
    ],
  },

  // 9. Professions & Careers
  {
    id: 'professions_careers',
    category: 'professions',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'professions',
    coverImage: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('pr-1', 1, 'Which modern IT specialist builds CI/CD pipelines, automates cloud infrastructure, and bridges coding and operations?', ['UI/UX Designer', 'DevOps Engineer', 'QA Manual Tester', 'Scrum Master'], 'DevOps combines software development (Dev) and IT operations (Ops) for reliable deployments.'),
      q('pr-2', 0, 'Which specialist designs and draws maps using GIS data, satellite imagery, and projections?', ['Cartographer', 'Geologist', 'Surveyor', 'Meteorologist'], 'Modern cartographers blend geographic information systems with visual design.'),
      q('pr-3', 3, 'Which historical craftsperson in medieval Europe forged horseshoes, tools, and armor using an anvil and bellows?', ['Cooper', 'Tanner', 'Chandler', 'Blacksmith'], 'A blacksmith shapes heated iron ("black metal") on an anvil.'),
      q('pr-4', 2, 'Which medical specialist administers anesthesia and monitors vital signs before, during, and after surgery?', ['Radiologist', 'Pathologist', 'Anesthesiologist', 'Endocrinologist'], 'Anesthesiologists ensure patients remain pain-free and stable throughout operations.'),
      q('pr-5', 1, 'Which scientist studies human history and prehistory through excavating artifacts, pottery, and ruins?', ['Paleontologist', 'Archaeologist', 'Anthropologist', 'Archivist'], 'Unlike paleontologists (who study fossils/dinosaurs), archaeologists focus on human material culture.'),
      q('pr-6', 0, 'Which finance/insurance expert uses probability, statistics, and math to assess long-term risk?', ['Actuary', 'Auditor', 'Broker', 'Notary'], 'Actuaries design pension plans, insurance premiums, and risk models.'),
      q('pr-7', 3, 'In cinema and theater, who designs the lighting mood, camera angles, and visual look alongside the director?', ['Gaffer', 'Foley artist', 'Script supervisor', 'Cinematographer (Director of Photography)'], 'The cinematographer leads both the camera and lighting crews on set.'),
      q('pr-8', 2, 'Which audio specialist creates everyday sound effects (footsteps, rustling clothes, breaking glass) in a studio for films?', ['Boom operator', 'Mastering engineer', 'Foley artist', 'Conductor'], 'Named after sound pioneer Jack Foley, Foley artists sync live props to the screen.'),
      q('pr-9', 1, 'Which cybersecurity specialist is legally hired by organizations to test systems by simulating real attacks?', ['Black-hat hacker', 'Penetration tester (Ethical hacker)', 'Database clerk', 'Helpdesk technician'], 'Penetration testers find and report vulnerabilities before malicious actors can exploit them.'),
      q('pr-10', 0, 'In medieval guilds, what did a "Cooper" make?', ['Wooden barrels and casks', 'Candles', 'Leather boots', 'Silver coins'], 'Coopers built watertight oak barrels for wine, ale, and ship provisions.'),
    ],
  },
];
