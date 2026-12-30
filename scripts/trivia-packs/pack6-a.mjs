/**
 * Trivia Pack 6A: Quizzes 1–14 (Psychology, Food/Drinks, Transport, Architecture/Design, Health)
 */

function q(id, correctIndex, question, options, explanation) {
  return { id, correctIndex, locales: { en: { question, options, explanation } } };
}

function hl(id, value, displayValue, name, subtitle, unit) {
  return { id, value, displayValue, locales: { en: { name, subtitle, unit } } };
}

export const PACK_6A_QUIZZES = [
  // 1. Psychology Experiments
  {
    id: 'psychology_experiments',
    category: 'general',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('pe-1', 1, 'In Ivan Pavlov’s famous classical conditioning experiment, what stimulus did dogs learn to associate with food?', ['A flashing light', 'A bell (metronome/buzzer) sound', 'A red card', 'Cold water'], 'Pavlov’s dogs began salivating at the sound alone after repeated pairings with food.'),
      q('pe-2', 0, 'In Walter Mischel’s 1972 "Marshmallow Experiment", what trait was being tested in young children?', ['Delayed gratification (self-control)', 'Short-term memory', 'Color recognition', 'Musical rhythm'], 'Children could eat one marshmallow immediately or wait 15 minutes to receive two.'),
      q('pe-3', 2, 'What did Stanley Milgram’s 1961 obedience experiment famously investigate?', ['Sleep deprivation', 'Visual illusions', 'How far people follow authority figures even when told to harm others', 'Group brainstorming'], 'Participants believed they were administering electric shocks under an experimenter’s instructions.'),
      q('pe-4', 3, 'In Solomon Asch’s 1951 conformity study, why did participants give an obviously wrong answer about line lengths?', ['Poor eyesight', 'Time pressure', 'Bribery', 'Social pressure to agree with a unanimous group of confederates'], 'Roughly one-third of responses conformed to the clearly incorrect group majority.'),
      q('pe-5', 1, 'What is the "Stroop Effect" in cognitive psychology?', ['Forgetting names in loud rooms', 'Slower reaction time when naming the ink color of a mismatched color word (e.g., "RED" printed in blue)', 'Dreaming in black and white', 'Hearing phantom phone vibrations'], 'Automatic reading interferes with naming the ink color.'),
      q('pe-6', 0, 'What did the "Invisible Gorilla" selective attention experiment (Simons & Chabris, 1999) demonstrate?', ['People counting basketball passes often completely miss a person in a gorilla suit walking through', 'Gorillas can solve puzzles', 'Peripheral vision is sharper than central vision', 'Counting aloud improves memory'], 'This phenomenon is called "inattentional blindness".'),
      q('pe-7', 2, 'In Philip Zimbardo’s 1971 Stanford Prison Experiment, college students were randomly assigned roles as:', ['Judges and lawyers', 'Doctors and patients', 'Prison guards and prisoners', 'Teachers and students'], 'The study was terminated early after six days due to escalating stress and harsh guard behavior.'),
      q('pe-8', 1, 'What does the "Halo Effect" describe when judging a person or product?', ['Remembering only their last remark', 'Letting one positive trait (like attractiveness) bias your overall impression of unrelated traits', 'Seeing bright rings around lights', 'Disliking unfamiliar brands'], 'Psychologist Edward Thorndike coined the term in 1920.'),
      q('pe-9', 3, 'In Harry Harlow’s 1950s attachment studies, infant rhesus monkeys consistently preferred:', ['The cold wire "mother" holding a milk bottle', 'Dark isolated cages', 'Mirrors over food', 'The soft cloth-covered "mother" for comfort and security'], 'This showed emotional comfort and contact are vital for attachment, not just feeding.'),
      q('pe-10', 0, 'What is the "Zeigarnik Effect"?', ['People remember uncompleted or interrupted tasks better than completed ones', 'People forget tasks immediately after writing them down', 'Music helps recall math formulas', 'Sleep erases short-term stress'], 'Bluma Zeigarnik noticed waiters remembered unpaid orders far better than paid ones.'),
    ],
  },

  // 2. Sleep, Dreams & Memory
  {
    id: 'sleep_dreams_memory',
    category: 'science',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'anatomy',
    coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('sd-1', 2, 'During which sleep stage do the most vivid narrative dreams typically occur?', ['Stage N1 light sleep', 'Deep slow-wave N3 sleep', 'REM (Rapid Eye Movement) sleep', 'Micro-naps under 2 minutes'], 'During REM sleep, brain activity resembles wakefulness while voluntary muscles are temporarily paralyzed.'),
      q('sd-2', 0, 'Which hormone, secreted by the pineal gland in darkness, helps regulate the sleep-wake circadian rhythm?', ['Melatonin', 'Adrenaline', 'Insulin', 'Cortisol'], 'Blue light from screens can suppress evening melatonin release.'),
      q('sd-3', 1, 'Which seahorse-shaped brain structure is crucial for consolidating short-term memories into long-term memory?', ['Cerebellum', 'Hippocampus', 'Medulla oblongata', 'Optic chiasm'], 'Damage to the hippocampus impairs forming new declarative memories.'),
      q('sd-4', 3, 'Approximately how long is one full human sleep cycle (moving through non-REM and REM)?', ['20 minutes', '45 minutes', '180 minutes', '90 minutes'], 'Adults typically complete 4 to 6 cycles of ~90 minutes each night.'),
      q('sd-5', 2, 'What is "lucid dreaming"?', ['Sleepwalking while talking', 'Never remembering any dreams', 'Being aware that you are dreaming while still inside the dream', 'Dreaming only about work'], 'Some lucid dreamers can even consciously influence dream actions.'),
      q('sd-6', 0, 'According to George Miller’s famous 1956 paper, how many items can human working memory typically hold at once?', ['About 7 ± 2 items', 'About 50 items', 'Exactly 2 items', 'Unlimited items'], 'Chunking information (like grouping phone digits) expands practical working memory.'),
      q('sd-7', 1, 'What is the "Spacing Effect" in learning and memory?', ['Sitting far from the whiteboard', 'Remembering material better when study sessions are spread out over time rather than crammed', 'Studying only in silent rooms', 'Reading twice in one hour'], 'Spaced repetition strengthens long-term synaptic connections.'),
      q('sd-8', 3, 'What is "déjà vu" most commonly attributed to by neuroscientists?', ['Predicting the future', 'Complete memory loss', 'Dreaming while awake', 'A brief mismatch between sensory familiarity signals and conscious recall in the temporal lobe'], 'Roughly two-thirds of people experience déjà vu occasionally.'),
      q('sd-9', 0, 'Which master clock region in the hypothalamus synchronizes the body’s 24-hour circadian rhythm to daylight?', ['Suprachiasmatic nucleus (SCN)', 'Amygdala', 'Pons', 'Pituitary stalk'], 'Light signals from specialized retinal cells reset the SCN every morning.'),
      q('sd-10', 2, 'Why is deep (slow-wave) sleep especially important for physical recovery and brain health?', ['It raises heart rate to peak', 'It stops all neural activity', 'Growth hormone peaks and the glymphatic system clears metabolic waste from the brain', 'It digests food faster'], 'Both deep NREM and REM sleep play complementary roles in memory and restoration.'),
    ],
  },

  // 3. Body Language & Communication
  {
    id: 'body_language_comm',
    category: 'general',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('blc-1', 1, 'What is a "Duchenne smile", named after French neurologist Guillaume Duchenne?', ['A forced polite smirk', 'A genuine smile that engages both the mouth corners and crinkles around the eyes', 'Smiling with eyes closed', 'A nervous laugh'], 'Orbicularis oculi muscles around the eyes are difficult to contract voluntarily without genuine emotion.'),
      q('blc-2', 0, 'What does "proxemics" study in human communication?', ['How people use physical space and interpersonal distance', 'Voice pitch variations', 'Handwriting speed', 'Grammar mistakes'], 'Anthropologist Edward T. Hall defined intimate, personal, social, and public distance zones.'),
      q('blc-3', 3, 'What are "microexpressions", studied extensively by psychologist Paul Ekman?', ['Tiny emojis in text messages', 'Whispered side comments', 'Slow deliberate nods', 'Brief involuntary facial expressions lasting a fraction of a second'], 'Microexpressions often flash across the face before a person consciously masks an emotion.'),
      q('blc-4', 2, 'In active listening, what does "paraphrasing" mean?', ['Interrupting with your own story', 'Repeating every word verbatim like a robot', 'Restating the speaker’s main point in your own words to confirm understanding', 'Taking silent notes without looking up'], 'Paraphrasing builds trust and catches misunderstandings early.'),
      q('blc-5', 1, 'What is the "Chameleon Effect" (unconscious mirroring) in social interaction?', ['Changing shirt colors', 'Subtly mimicking a conversation partner’s posture, gestures, or speech pace, which increases rapport', 'Avoiding eye contact', 'Speaking louder in crowds'], 'Mirroring happens naturally when people feel comfortable and engaged.'),
      q('blc-6', 0, 'In many cultures, what does nodding the head up and down mean—and where is it famously the OPPOSITE ("no")?', ['Yes in most places, but "no" in parts of Bulgaria and Greece', 'Yes everywhere on Earth', 'No in France', 'Yes in Bulgaria, no in Japan'], 'In Bulgaria and parts of Greece/Turkey, an upward head tilt or nod can signify "no".'),
      q('blc-7', 3, 'What does "open posture" typically look like during a conversation?', ['Crossed arms and hunched shoulders', 'Turning away from the speaker', 'Hands hidden behind the back', 'Uncrossed arms, relaxed shoulders, and torso facing the listener'], 'Open posture signals receptiveness and approachability.'),
      q('blc-8', 2, 'In public speaking, why do deliberate 1–2 second pauses often make a speaker sound MORE confident?', ['They hide forgotten lines', 'They shorten the speech', 'They give listeners time to absorb key points and avoid filler words like "um"', 'They lower room volume'], 'Pauses add emphasis and convey calm control.'),
      q('blc-9', 1, 'What are "illustrators" in gesture research?', ['Drawings on slides', 'Hand movements that naturally accompany and visually emphasize spoken words', 'Facial tics', 'Written footnotes'], 'People often gesture even when talking on the phone because gestures aid speech retrieval.'),
      q('blc-10', 0, 'What is "paralanguage" (vocalics)?', ['Non-verbal vocal cues such as tone, pitch, volume, and speaking rate', 'Sign language only', 'Ancient dead languages', 'Written punctuation'], 'How something is said can completely change the meaning of identical words.'),
    ],
  },

  // 4. Coffee, Tea & World Drinks
  {
    id: 'coffee_tea_drinks',
    category: 'world',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'world',
    coverImage: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('ct-1', 2, 'Which two coffee bean species account for almost all commercial coffee worldwide?', ['Liberica & Excelsa', 'Geisha & Bourbon', 'Arabica & Robusta', 'Mocha & Java'], 'Arabica (~60%) is smoother and aromatic, while Robusta has higher caffeine and bolder bitterness.'),
      q('ct-2', 0, 'Which South American country is the largest producer of coffee in the world?', ['Brazil', 'Colombia', 'Peru', 'Ecuador'], 'Brazil produces roughly one-third of all coffee beans globally.'),
      q('ct-3', 3, 'All true teas (green, black, oolong, white, pu-erh) come from the leaves of which single plant species?', ['Coffea arabica', 'Ilex paraguariensis', 'Rooibos linearis', 'Camellia sinensis'], 'Processing—especially oxidation and rolling—creates the different tea types.'),
      q('ct-4', 1, 'In Italian coffee culture, what is a "Caffè Macchiato"?', ['Espresso diluted with hot water', 'Espresso "stained" with a small dash of steamed milk/foam', 'Equal parts coffee and chocolate', 'Cold-brewed coffee with ice'], '"Macchiato" literally means "spotted" or "stained" in Italian.'),
      q('ct-5', 2, 'Yerba Mate, traditionally sipped through a metal straw called a bombilla, is native to:', ['East Africa', 'Southeast Asia', 'South America (Argentina, Uruguay, Paraguay, southern Brazil)', 'Central Europe'], 'Made from dried leaves of Ilex paraguariensis, mate is rich in caffeine and antioxidants.'),
      q('ct-6', 0, 'Rooibos ("red bush") herbal tea is naturally caffeine-free and grows exclusively in which country?', ['South Africa', 'India', 'Sri Lanka', 'Morocco'], 'Rooibos thrives in the Cederberg mountain region north of Cape Town.'),
      q('ct-7', 1, 'What distinguishes a "Flat White" from a traditional Cappuccino?', ['Ice cubes', 'Thinner velvety microfoam with less frothy dry foam on top', 'Added cinnamon syrup', 'Decaf beans only'], 'Popularized in Australia and New Zealand, the Flat White highlights espresso flavor with silky milk.'),
      q('ct-8', 3, 'Earl Grey black tea gets its signature citrus aroma from oil extracted from which fruit?', ['Yuzu', 'Kumquat', 'Blood orange', 'Bergamot orange'], 'Bergamot is a fragrant citrus fruit grown primarily in Calabria, southern Italy.'),
      q('ct-9', 2, 'In India, "Masala Chai" is black tea brewed with milk, sweetener, and:', ['Lemon juice', 'Mint leaves only', 'Aromatic spices like cardamom, ginger, cinnamon, and cloves', 'Roasted barley'], '"Chai" simply means "tea" in Hindi and many other languages.'),
      q('ct-10', 0, 'What does "cold brew" coffee use instead of hot water?', ['Long steeping (12–24 hours) in cold or room-temperature water', 'Liquid nitrogen', 'Steam pressure', 'Instant powder'], 'Cold extraction yields lower perceived acidity and a smooth, sweet concentrate.'),
    ],
  },

  // 5. Spices & Culinary Ingredients
  {
    id: 'spices_ingredients',
    category: 'world',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'world',
    coverImage: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('si-1', 1, 'Natural vanilla extract comes from the cured seed pods of which type of plant?', ['A desert cactus', 'A climbing orchid (Vanilla planifolia)', 'A tropical palm', 'A Mediterranean shrub'], 'Vanilla is the only widely cultivated orchid grown for food.'),
      q('si-2', 0, 'What is the fifth basic taste alongside sweet, sour, salty, and bitter, discovered by Kikunae Ikeda in 1908?', ['Umami (savory)', 'Spicy heat', 'Astringency', 'Metallic'], 'Ikeda isolated glutamate from kombu seaweed broth and named the savory taste "umami".'),
      q('si-3', 3, 'Which chemical compound gives chili peppers their spicy heat?', ['Piperine', 'Menthol', 'Allicin', 'Capsaicin'], 'Capsaicin activates TRPV1 heat receptors on the tongue, measured on the Scoville scale.'),
      q('si-4', 2, 'True "Ceylon" cinnamon is made from the dried inner bark of trees native primarily to:', ['Brazil', 'Madagascar', 'Sri Lanka', 'Mexico'], 'Cassia is a thicker, stronger-tasting relative commonly sold as cinnamon in North America.'),
      q('si-5', 1, 'Black pepper, white pepper, and green peppercorns all come from:', ['Three unrelated plants', 'The same Piper nigrum vine, harvested at different ripeness and processed differently', 'Dried chili seeds', 'Juniper berries'], 'Green peppercorns are unripe, black are cooked and sun-dried, and white have the outer skin removed.'),
      q('si-6', 0, 'Why are white and black truffles so prized and expensive in gastronomy?', ['They are subterranean fungi growing symbiotically with tree roots, hard to cultivate and found by trained dogs', 'They grow only on glaciers', 'They are imported from Antarctica', 'They take 100 years to ripen'], 'Périgord black truffles and Alba white truffles are among the most aromatic ingredients in cooking.'),
      q('si-7', 3, 'Which spice is a staple of both Scandinavian baking (kardemummabullar) and Indian curries/chai?', ['Star anise', 'Sumac', 'Fenugreek', 'Cardamom'], 'Green cardamom pods are aromatic, citrusy, and slightly eucalyptus-like.'),
      q('si-8', 2, 'What gives turmeric its vivid golden-yellow color?', ['Beta-carotene', 'Lycopene', 'Curcumin', 'Chlorophyll'], 'Turmeric is a rhizome related to ginger, central to curries and mustard.'),
      q('si-9', 1, 'Which pungent compound is released when fresh garlic cloves are crushed or chopped?', ['Vanillin', 'Allicin', 'Eugenol', 'Limonene'], 'Crushing breaks cell walls, letting alliinase enzymes convert alliin into allicin.'),
      q('si-10', 0, 'Nutmeg and mace are two distinct spices harvested from:', ['The seed (nutmeg) and lacy outer covering (mace) of the same Myristica fragrans fruit', 'Two different trees in Peru', 'Roots and leaves of ginger', 'Pine cones'], 'Native to Indonesia’s Banda Islands ("Spice Islands"), they were once worth more than gold.'),
    ],
  },

  // 6. World Desserts & Cheeses
  {
    id: 'world_desserts_cheese',
    category: 'world',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'world',
    coverImage: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('wd-1', 2, 'Which classic Italian dessert layers espresso-soaked ladyfingers (savoiardi) with mascarpone cream and cocoa?', ['Panna cotta', 'Cannoli', 'Tiramisu', 'Zabaglione'], '"Tiramisù" literally translates to "pick me up" in Italian.'),
      q('wd-2', 0, 'Roquefort—aged in the natural Combalou limestone caves of southern France—is a blue cheese made from:', ['Sheep’s milk', 'Goat’s milk', 'Cow’s milk', 'Buffalo’s milk'], 'Penicillium roqueforti mold gives Roquefort its blue veins and tangy bite.'),
      q('wd-3', 3, 'Baklava—crispy phyllo pastry layered with chopped nuts and sweetened with honey or syrup—is iconic across:', ['Scandinavia', 'Andean South America', 'West Africa', 'Turkey, Greece, and the Middle East / Balkans'], 'Pistachios are classic in Gaziantep baklava, while walnuts are common in Greece and the Balkans.'),
      q('wd-4', 1, 'Which French almond-meringue sandwich cookie is filled with ganache, buttercream, or jam?', ['Madeleine', 'Macaron', 'Éclair', 'Canele'], 'Modern Parisian macarons were popularized in the 1930s by Ladurée.'),
      q('wd-5', 2, 'Authentic Parmigiano Reggiano can only be produced in specific provinces of northern Italy and is aged for at least:', ['2 weeks', '2 months', '12 months (often 24–36 months)', '10 years'], 'Its hard granular texture develops savory tyrosine crystals as it ages.'),
      q('wd-6', 0, 'Pastel de Nata—a crisp puff-pastry custard tart dusted with cinnamon—originated in which city?', ['Lisbon (Belém), Portugal', 'Madrid, Spain', 'Vienna, Austria', 'Brussels, Belgium'], 'Catholic monks at Jerónimos Monastery created the recipe before 1837.'),
      q('wd-7', 3, 'Traditional Italian Mozzarella di Bufala is made from the milk of:', ['Alpine goats', 'Highland cows', 'Merino sheep', 'Mediterranean water buffalo'], 'Campania in southern Italy is famous for fresh Mozzarella di Bufala.'),
      q('wd-8', 1, 'Mochi—a chewy Japanese sweet often wrapped around red bean paste (daifuku)—is made by pounding:', ['Wheat flour', 'Glutinous (sweet) rice', 'Potato starch', 'Almond meal'], 'Pounding steamed mochigome rice creates its elastic texture.'),
      q('wd-9', 2, 'Which Dutch semi-hard cheese, named after a town near Rotterdam, is often sold in yellow or aged black wax?', ['Brie', 'Manchego', 'Gouda', 'Feta'], 'Gouda accounts for more than half of the Netherlands’ cheese production.'),
      q('wd-10', 0, 'Pavlova—a crisp meringue cake topped with whipped cream and fresh fruit—was named after which Russian ballerina?', ['Anna Pavlova', 'Maya Plisetskaya', 'Galina Ulanova', 'Matilda Kshesinskaya'], 'Both Australia and New Zealand claim credit for inventing it during her 1920s tour.'),
    ],
  },

  // 7. Legendary Cars & Automakers
  {
    id: 'legendary_cars',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('lc-1', 1, 'Which 1908 automobile made car ownership affordable for millions thanks to Henry Ford’s moving assembly line?', ['Ford Mustang', 'Ford Model T', 'Chevrolet Bel Air', 'Cadillac Model A'], 'Over 15 million Model Ts were built between 1908 and 1927.'),
      q('lc-2', 0, 'What is the best-selling car nameplate in automotive history (over 50 million sold worldwide since 1966)?', ['Toyota Corolla', 'Volkswagen Golf', 'Ford F-Series', 'Honda Civic'], 'The Corolla passed 50 million cumulative sales in 2021.'),
      q('lc-3', 3, 'Which iconic German sports car, introduced in 1963/1964, is famous for its rear-mounted flat-six engine and timeless silhouette?', ['BMW M3', 'Audi R8', 'Mercedes 300SL', 'Porsche 911'], 'Designed by Ferdinand "Butzi" Porsche, the 911 has evolved continuously for over 60 years.'),
      q('lc-4', 2, 'Which country is the home of automakers Škoda, Tatra, and Praga?', ['Poland', 'Slovakia', 'Czechia (Czech Republic)', 'Hungary'], 'Škoda Auto was founded in Mladá Boleslav in 1895 (originally as Laurin & Klement).'),
      q('lc-5', 1, 'In 1959, Alec Issigonis designed which revolutionary small British car with a transverse engine and wheels pushed to the corners?', ['Jaguar E-Type', 'Mini', 'Austin-Healey', 'Land Rover Defender'], 'The Mini maximized interior cabin space inside a tiny 3-meter footprint.'),
      q('lc-6', 0, 'What does "ABS" stand for in modern car braking safety?', ['Anti-lock Braking System', 'Automatic Brake Boost', 'Active Balance Suspension', 'Axle Braking Sensor'], 'ABS pulses brake pressure rapidly to prevent wheels from skidding so the driver can still steer.'),
      q('lc-7', 3, 'Which Italian supercar manufacturer uses a charging bull on its emblem and names many models after famous fighting bulls?', ['Ferrari', 'Maserati', 'Pagani', 'Lamborghini'], 'Ferruccio Lamborghini founded the company in 1963 in Sant’Agata Bolognese.'),
      q('lc-8', 2, 'Which 1997 Toyota model became the world’s first mass-produced gasoline-electric hybrid car?', ['Camry Hybrid', 'Mirai', 'Prius', 'Yaris'], '"Prius" means "prior" or "first" in Latin.'),
      q('lc-9', 1, 'Which French automaker created the iconic 1948 "2CV" ("Deux Chevaux")—designed to carry farmers across rough fields without breaking eggs?', ['Renault', 'Citroën', 'Peugeot', 'Bugatti'], 'Citroën also pioneered hydropneumatic suspension on the 1955 DS.'),
      q('lc-10', 0, 'What is the main advantage of an electric vehicle’s "regenerative braking"?', ['It converts kinetic energy back into electricity to recharge the battery when slowing down', 'It cools the tires', 'It increases exhaust pressure', 'It locks the steering wheel'], 'Regen braking also reduces wear on physical brake pads.'),
    ],
  },

  // 8. Aviation & World Airports
  {
    id: 'aviation_airports',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('aa-1', 2, 'At what cruising speed did the Anglo-French supersonic airliner Concorde fly (roughly twice the speed of sound)?', ['Mach 0.85', 'Mach 1.2', 'Mach 2.04 (~2,180 km/h)', 'Mach 3.5'], 'Concorde crossed the Atlantic between London/Paris and New York in under 3.5 hours.'),
      q('aa-2', 0, 'What color are aircraft "black boxes" (flight data & cockpit voice recorders) actually painted so crash investigators can spot them easily?', ['Bright orange', 'Matte black', 'Neon green', 'Metallic silver'], 'They are built to survive extreme impact, fire, and deep-sea pressure.'),
      q('aa-3', 3, 'Which double-deck wide-body jetliner is the world’s largest passenger airliner?', ['Boeing 747-8', 'Boeing 777X', 'Airbus A350', 'Airbus A380'], 'The A380’s full-length double deck can seat over 500–850 passengers.'),
      q('aa-4', 1, 'Why do commercial flights from North America to Europe usually take less time than the return flight westward?', ['Earth spins faster going east', 'High-altitude west-to-east Jet Stream tailwinds', 'European runways are downhill', 'Shorter curved routes only going east'], 'Jet stream winds at 10–12 km altitude can exceed 250 km/h.'),
      q('aa-5', 2, 'Which 3-letter IATA airport code belongs to Paris Charles de Gaulle Airport?', ['ORY', 'PAR', 'CDG', 'FRA'], 'ORY is Paris Orly, while CDG is Charles de Gaulle.'),
      q('aa-6', 0, 'In 1927, who completed the first solo nonstop transatlantic flight from New York to Paris in the "Spirit of St. Louis"?', ['Charles Lindbergh', 'Amelia Earhart', 'Howard Hughes', 'Chuck Yeager'], 'The flight lasted 33.5 hours in a single-engine monoplane.'),
      q('aa-7', 3, 'Which aerodynamic force pushes an airplane wing upward as air flows faster over its curved upper surface and is deflected downward?', ['Thrust', 'Drag', 'Gravity', 'Lift'], 'Both Bernoulli’s principle and Newton’s third law (downward deflection of air) explain aerodynamic lift.'),
      q('aa-8', 1, 'Which US Air Force test pilot became the first human to break the sound barrier in level flight (Mach 1.06) in 1947?', ['Neil Armstrong', 'Chuck Yeager', 'John Glenn', 'Jimmy Doolittle'], 'Yeager flew the rocket-powered Bell X-1 ("Glamorous Glennis").'),
      q('aa-9', 2, 'Which Singapore airport is repeatedly voted the world’s best, famous for its indoor Rain Vortex waterfall?', ['Incheon (ICN)', 'Haneda (HND)', 'Changi (SIN)', 'Hamad (DOH)'], 'Jewel Changi’s Rain Vortex is the world’s tallest indoor waterfall at 40 meters.'),
      q('aa-10', 0, 'What does "ATC" stand for in aviation?', ['Air Traffic Control', 'Automatic Thrust Computer', 'Altitude Calibration Tool', 'Airline Terminal Code'], 'ATC separates aircraft safely in the sky and on airport taxiways.'),
    ],
  },

  // 9. Higher or Lower: Transport & Speeds
  {
    id: 'trains_metros_speed',
    category: 'higher_lower',
    mode: 'higher_lower',
    mechanic: 'higher_lower',
    previewIcon: 'higher_lower',
    coverImage: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=640&q=75',
    higherLowerItems: [
      hl('tm-1', 3529, '3,529 km/h', 'Lockheed SR-71 Blackbird', 'Fastest jet aircraft record', 'km/h'),
      hl('tm-2', 2179, '2,179 km/h', 'Concorde', 'Supersonic passenger cruise', 'km/h'),
      hl('tm-3', 603, '603 km/h', 'L0 Series Maglev (Japan)', 'Rail speed world record', 'km/h'),
      hl('tm-4', 574, '574.8 km/h', 'French TGV V150', 'Conventional wheeled rail record', 'km/h'),
      hl('tm-5', 490, '490 km/h', 'Bugatti Chiron Super Sport 300+', 'Production car test run', 'km/h'),
      hl('tm-6', 320, '320 km/h', 'Shinkansen E5 (Hayabusa)', 'Operating bullet train speed', 'km/h'),
      hl('tm-7', 9289, '9,289 km', 'Trans-Siberian Railway', 'Moscow to Vladivostok route length', 'kilometers'),
      hl('tm-8', 472, '472 stations', 'New York City Subway', 'Most stations of any metro', 'stations'),
      hl('tm-9', 402, '402 km', 'London Underground', 'Total metro route length', 'kilometers'),
      hl('tm-10', 831, '831 km', 'Beijing Subway', 'One of the longest metro networks', 'kilometers'),
      hl('tm-11', 28000, '28,000 km/h', 'International Space Station', 'Low Earth orbital speed', 'km/h'),
      hl('tm-12', 1235, '1,235 km/h', 'Speed of Sound (Mach 1)', 'At sea level (20 °C)', 'km/h'),
    ],
  },

  // 10. Bridges & Skyscrapers
  {
    id: 'bridges_skyscrapers',
    category: 'culture',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('bs-1', 1, 'Which Japanese suspension bridge near Kobe has one of the longest central spans in the world (1,991 m)?', ['Rainbow Bridge', 'Akashi Kaikyō Bridge', 'Seto Ohashi', 'Yokohama Bay Bridge'], 'It survived the 1995 Kobe earthquake while under construction.'),
      q('bs-2', 0, 'Which iconic 102-story Art Deco skyscraper in Manhattan was the world’s tallest building for nearly 40 years (1931–1970)?', ['Empire State Building', 'Chrysler Building', 'One World Trade Center', 'Flatiron Building'], 'Built in just 410 days during the Great Depression.'),
      q('bs-3', 3, 'The Petronas Twin Towers (451.9 m) are a landmark of which Southeast Asian capital?', ['Bangkok', 'Jakarta', 'Singapore', 'Kuala Lumpur'], 'Designed by César Pelli, they feature a 58-meter-long skybridge on floors 41–42.'),
      q('bs-4', 2, 'What type of bridge uses diagonal cables radiating directly from towers to support the deck (like the Millau Viaduct)?', ['Arch bridge', 'Beam bridge', 'Cable-stayed bridge', 'Truss bridge'], 'Cable-stayed bridges differ from suspension bridges, where vertical hangers drop from one main curved cable.'),
      q('bs-5', 1, 'In which city stands the 54-km-long Hong Kong–Zhuhai–Macau Bridge, the longest sea-crossing bridge-tunnel system?', ['Tokyo Bay', 'Pearl River Delta (China)', 'Singapore Strait', 'Persian Gulf'], 'Opened in 2018, it includes artificial islands and an undersea tunnel.'),
      q('bs-6', 0, 'Which Chicago skyscraper (1973, formerly Sears Tower) held the world’s tallest building title for 25 years using a "bundled tube" design?', ['Willis Tower', 'John Hancock Center', 'Trump Tower Chicago', 'Marina City'], 'Engineer Fazlur Rahman Khan’s bundled-tube system revolutionized supertall structural engineering.'),
      q('bs-7', 3, 'Which London bridge features twin Gothic Revival towers and a central bascule section that lifts for tall ships?', ['London Bridge', 'Westminster Bridge', 'Millennium Bridge', 'Tower Bridge'], 'Opened in 1894, Tower Bridge is often mistakenly called "London Bridge".'),
      q('bs-8', 2, 'Taipei 101 in Taiwan famously houses a massive 660-metric-ton golden steel sphere near its top to:', ['Generate solar power', 'Store emergency water', 'Act as a tuned mass damper against earthquakes and typhoons', 'Reflect radio waves'], 'The pendulum sways opposite to wind or seismic motion to stabilize the tower.'),
      q('bs-9', 1, 'Which Danish–Swedish combined bridge and tunnel connects Copenhagen and Malmö across the strait?', ['Storebælt Bridge', 'Øresund Bridge', 'Vasco da Gama Bridge', 'Bosphorus Bridge'], 'Opened in 2000, trains and cars cross from a bridge onto artificial island Peberholm and into a tunnel.'),
      q('bs-10', 0, 'What is the second-tallest building in the world (678.9 m), completed in Kuala Lumpur in 2023?', ['Merdeka 118', 'Shanghai Tower', 'Abraj Al-Bait', 'Lotte World Tower'], 'Merdeka 118 stands second only to Dubai’s Burj Khalifa (828 m).'),
    ],
  },

  // 11. Typography, Color & Design
  {
    id: 'typography_color_design',
    category: 'culture',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('tc-d1', 2, 'Which Swiss sans-serif typeface, designed in 1957 by Max Miedinger and Eduard Hoffmann, became ubiquitous in signage and branding?', ['Futura', 'Times New Roman', 'Helvetica', 'Garamond'], 'Originally named Neue Haas Grotesk, it was renamed Helvetica after Switzerland’s Latin name (Helvetia).'),
      q('tc-d2', 0, 'In typography, what is a "serif"?', ['The small decorative stroke or foot at the ends of a letter’s main strokes', 'The space between two lines', 'Italic slant angle', 'Capital letter height'], 'Sans-serif literally means "without serif" in French.'),
      q('tc-d3', 3, 'Which color model is used by digital screens (additive light), versus print (subtractive ink)?', ['CMYK for screens, RGB for print', 'Pantone for screens, HSL for print', 'LAB for screens, HEX for print', 'RGB for screens, CMYK for print'], 'Combining Red, Green, and Blue light creates white; combining Cyan, Magenta, Yellow, and Key (Black) ink prints on paper.'),
      q('tc-d4', 1, 'What does "kerning" adjust in typography?', ['Line height', 'The horizontal spacing between specific pairs of individual characters', 'Font file weight', 'Page margins'], 'Proper kerning prevents awkward gaps in pairs like "AV" or "To".'),
      q('tc-d5', 2, 'German industrial designer Dieter Rams—famous for Braun radios and calculators—formulated "Ten Principles for Good Design", famously saying:', ['"More decoration is better"', '"Design for obsolescence"', '"Good design is as little design as possible"', '"Never use grids"'], 'Rams’s minimalist aesthetic heavily inspired Apple’s product design.'),
      q('tc-d6', 0, 'In hex color codes like #FF5733, what do the three pairs of hexadecimal digits represent?', ['Red, Green, and Blue intensity (00 to FF / 0 to 255)', 'Hue, Saturation, Brightness', 'Cyan, Magenta, Yellow', 'Width, Height, Opacity'], '#000000 is pure black and #FFFFFF is pure white.'),
      q('tc-d7', 3, 'Why did Massimo Vignelli’s 1972 New York City Subway map become a landmark of graphic design?', ['It was painted in watercolor', 'It listed every restaurant', 'It used 3D photorealism', 'It replaced literal street geography with clean geometric 45°/90° lines and color-coded routes'], 'Inspired by Harry Beck’s 1931 London Underground diagram, schematic transit maps prioritize clarity over exact scale.'),
      q('tc-d8', 1, 'What is the "60–30–10 rule" in UI and interior color design?', ['60 fonts, 30 icons, 10 borders', '60% dominant neutral base, 30% secondary surface, 10% accent color', '60 px padding, 30 px margin, 10 px radius', '60% opacity'], 'This balance keeps interfaces calm while making primary actions pop.'),
      q('tc-d9', 2, 'Which company standardized global spot-color matching guides used by printers and designers since 1963?', ['Adobe', 'Kodak', 'Pantone', 'Wacom'], 'Each year Pantone also announces a "Color of the Year".'),
      q('tc-d10', 0, 'What is "negative space" (white space) in graphic design?', ['Empty background space around and between elements that improves readability and focus', 'Corrupted image pixels', 'Dark mode only', 'Deleted layers'], 'Classic logos like FedEx hide clever shapes inside negative space (the arrow between E and x).'),
    ],
  },

  // 12. Iconic 20th-Century Design & Furniture
  {
    id: 'modern_design_icons',
    category: 'culture',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('md-1', 1, 'Which husband-and-wife American design duo created the molded plywood and leather "Lounge Chair and Ottoman" in 1956?', ['Frank & Lillian Gilbreth', 'Charles & Ray Eames', 'Alvar & Aino Aalto', 'Massimo & Lella Vignelli'], 'The Eames Lounge Chair is in the permanent collection of MoMA in New York.'),
      q('md-2', 0, 'Which iconic 1925 tubular-steel chair was designed by Marcel Breuer at the Bauhaus and named after a painter?', ['Wassily Chair (Model B3)', 'Barcelona Chair', 'Egg Chair', 'Panton Chair'], 'Breuer was inspired by the lightweight strength of bicycle handlebars.'),
      q('md-3', 3, 'Which Danish architect and designer created the sculpted "Egg Chair" and "Swan Chair" in 1958 for the SAS Royal Hotel in Copenhagen?', ['Verner Panton', 'Hans Wegner', 'Poul Henningsen', 'Arne Jacobsen'], 'Jacobsen designed the hotel’s architecture, furniture, lighting, and even cutlery.'),
      q('md-4', 2, 'What flat-pack innovation helped IKEA revolutionize global furniture retail starting in the 1950s?', ['Inflatable plastic sofas', '3D-printed metal frames', 'Disassembled flat packaging that customers transport and assemble themselves', 'Renting furniture by the hour'], 'Flat-packing drastically cut shipping volume, damage, and cost.'),
      q('md-5', 1, 'Which bright red pocket multi-tool has been manufactured in Ibach, Switzerland by Victorinox since 1897?', ['Leatherman', 'Swiss Army Knife', 'Opinel', 'Buck Knife'], 'The classic Officer’s Knife paired blades, can opener, screwdriver, and corkscrew.'),
      q('md-6', 0, 'In 1960, Verner Panton designed the "Panton Chair", famous as the world’s first:', ['Single-piece injection-molded cantilevered plastic chair', 'Foldable wooden rocking chair', 'Solar-powered desk lamp', 'Inflatable armchair'], 'Its fluid S-curve needs no rear legs.'),
      q('md-7', 3, 'Which distinctive contour-shaped glass bottle was patented in 1915 so consumers could recognize it even in the dark or by touch?', ['Perrier bottle', 'Heinz ketchup bottle', 'Tabasco bottle', 'Coca-Cola bottle'], 'The Root Glass Company designed the fluted silhouette inspired by a cocoa pod.'),
      q('md-8', 2, 'Which 1932 Finnish glass vase by Alvar Aalto features fluid, organic wave curves inspired by lakes?', ['Murano Orb', 'Tiffany Favrile', 'Savoy (Aalto) Vase', 'Baccarat Harcourt'], 'It remains a symbol of Scandinavian functionalism.'),
      q('md-9', 1, 'Which Italian designer created the iconic bulbous 1990 citrus juicer "Juicy Salif" on three long spider-like legs for Alessi?', ['Ettore Sottsass', 'Philippe Starck', 'Joe Colombo', 'Achille Castiglioni'], 'Starck joked it was made "not to squeeze lemons, but to start conversations."'),
      q('md-10', 0, 'What made the 1932 "Anglepoise" desk lamp by George Carwardine revolutionary?', ['Its balanced spring-and-arm mechanism held any position effortlessly with a light touch', 'It ran on batteries', 'It used LEDs', 'It floated magnetically'], 'Its articulated silhouette later inspired Pixar’s Luxo Jr. mascot.'),
    ],
  },

  // 13. True or Myth? Health & Medicine
  {
    id: 'health_myths_tf',
    category: 'myths',
    mode: 'true_false',
    mechanic: 'true_false',
    previewIcon: 'myths',
    coverImage: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('hm-1', 1, 'Antibiotics are effective at curing common colds and influenza.', ['True', 'False'], 'Myth! Colds and flu are caused by viruses, whereas antibiotics only kill bacteria.'),
      q('hm-2', 1, 'Cracking your knuckles directly causes arthritis.', ['True', 'False'], 'Myth! The popping sound comes from gas bubbles collapsing in synovial fluid; studies show no link to arthritis.'),
      q('hm-3', 0, 'Vitamin D is produced in human skin when exposed to UVB sunlight.', ['True', 'False'], 'True! That is why Vitamin D is often called the "sunshine vitamin".'),
      q('hm-4', 1, 'Shaving hair makes it grow back thicker and darker.', ['True', 'False'], 'Myth! Shaving cuts the hair shaft at a blunt angle at the surface, making stubble feel coarser, without changing root thickness.'),
      q('hm-5', 0, 'Washing hands with plain soap and running water for 20 seconds removes most germs effectively.', ['True', 'False'], 'True! Soap molecules break apart viral lipid envelopes and lift microbes off skin.'),
      q('hm-6', 1, 'Reading in dim light causes permanent eye damage.', ['True', 'False'], 'Myth! Dim light causes temporary eye strain and fatigue, not permanent structural damage.'),
      q('hm-7', 0, 'Fever is often a controlled immune response where the hypothalamus raises body temperature to slow pathogens.', ['True', 'False'], 'True! Moderate fever helps immune cells work more efficiently.'),
      q('hm-8', 1, 'You must wait 24 hours before reporting a missing person, or wait 1 hour after eating before swimming or you will drown from cramps.', ['True', 'False'], 'Myth! Digestion slightly diverts blood flow, but there is no medical evidence that eating causes dangerous swimming cramps.'),
      q('hm-9', 0, 'The human stomach lining replaces itself every few days to avoid being digested by its own hydrochloric acid.', ['True', 'False'], 'True! Protective mucus and rapid epithelial cell turnover shield the stomach wall.'),
      q('hm-10', 1, 'Eating carrots gives you superhuman night vision.', ['True', 'False'], 'Myth! Vitamin A prevents deficiency blindness, but extra carrots won’t boost normal vision above baseline (a WWII RAF propaganda story helped spread the myth).'),
      q('hm-11', 0, 'Regular aerobic exercise stimulates neurogenesis and improves sleep quality and mood.', ['True', 'False'], 'True! Exercise increases BDNF (brain-derived neurotrophic factor) and cardiovascular health.'),
      q('hm-12', 1, 'Sugar directly causes hyperactivity in children.', ['True', 'False'], 'Myth! Double-blind randomized trials consistently show no behavioral difference between sugar and placebo—excitement at parties explains the behavior.'),
    ],
  },

  // 14. Vitamins, Hormones & Metabolism
  {
    id: 'vitamins_hormones',
    category: 'science',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'anatomy',
    coverImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('vh-1', 2, 'A severe deficiency of Vitamin C (ascorbic acid) causes which historic sailors’ disease?', ['Rickets', 'Beriberi', 'Scurvy', 'Pellagra'], 'Vitamin C is essential for collagen synthesis; citrus fruits prevented scurvy on long voyages.'),
      q('vh-2', 0, 'Which hormone triggers the rapid "fight-or-flight" response, raising heart rate and blood flow to muscles?', ['Adrenaline (epinephrine)', 'Melatonin', 'Prolactin', 'Thyroxine'], 'Released by the adrenal glands within seconds of perceived danger.'),
      q('vh-3', 3, 'Which mineral is central to hemoglobin for carrying oxygen in red blood cells?', ['Calcium', 'Zinc', 'Magnesium', 'Iron'], 'Low iron levels can lead to iron-deficiency anemia and fatigue.'),
      q('vh-4', 1, 'Which gland at the base of the neck produces hormones (T3 and T4) that regulate the body’s metabolic rate?', ['Pituitary gland', 'Thyroid gland', 'Thymus', 'Pineal gland'], 'Iodine is required to synthesize thyroid hormones.'),
      q('vh-5', 2, 'Vitamin K plays an essential role in which vital process?', ['Night vision', 'Hearing', 'Blood clotting (coagulation)', 'Sweat production'], 'Its name comes from the German "Koagulationsvitamin".'),
      q('vh-6', 0, 'Which neurotransmitter/hormone is strongly tied to reward prediction, motivation, and motor control?', ['Dopamine', 'Glucagon', 'Calcitonin', 'Histamine'], 'Parkinson’s disease involves loss of dopamine-producing neurons in the substantia nigra.'),
      q('vh-7', 3, 'Lack of Vitamin D in growing children can lead to soft, weakened bones, a condition known as:', ['Anemia', 'Goiter', 'Gout', 'Rickets'], 'Vitamin D enables the intestines to absorb calcium and phosphorus.'),
      q('vh-8', 1, 'Which hormone raises blood glucose levels by signaling the liver to release stored glycogen (the opposite of insulin)?', ['Cortisol', 'Glucagon', 'Oxytocin', 'Estrogen'], 'Insulin lowers blood sugar; glucagon raises it to maintain homeostasis.'),
      q('vh-9', 2, 'Which hormone, often associated with social bonding, childbirth, and trust, is released by the posterior pituitary?', ['Testosterone', 'Aldosterone', 'Oxytocin', 'Ghrelin'], 'Oxytocin stimulates uterine contractions and social attachment.'),
      q('vh-10', 0, 'What are the four fat-soluble vitamins stored in body fat and the liver (unlike water-soluble B and C)?', ['Vitamins A, D, E, and K', 'Vitamins B1, B6, B12, and C', 'Vitamins C, D, B2, and F', 'Vitamins B3, B5, C, and K'], 'Excess water-soluble vitamins are excreted in urine, while A, D, E, and K accumulate in fat.'),
    ],
  },
];
