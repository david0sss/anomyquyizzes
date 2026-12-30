/**
 * Trivia Pack 6B: Quizzes 15–27 (First Aid, Business/Finance, Cyber/IT, Math/Crypto, Culture/Etiquette)
 */

function q(id, correctIndex, question, options, explanation) {
  return { id, correctIndex, locales: { en: { question, options, explanation } } };
}

export const PACK_6B_QUIZZES = [
  // 15. First Aid & Emergency Basics
  {
    id: 'first_aid_basics',
    category: 'science',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'anatomy',
    coverImage: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('fa-1', 1, 'What is the recommended chest compression rate during adult CPR?', ['40–60 compressions per minute', '100–120 compressions per minute', '160–180 compressions per minute', '20 compressions per minute'], 'Songs like "Stayin’ Alive" (~103 BPM) match the ideal 100–120 BPM CPR tempo.'),
      q('fa-2', 0, 'What is the immediate first-aid step for a minor thermal skin burn?', ['Cool the burn under cool (not ice-cold) running water for 10–20 minutes', 'Apply butter or toothpaste', 'Pop blisters immediately', 'Cover tightly with dry cotton wool'], 'Cool running water stops heat from penetrating deeper tissue; butter traps heat and risks infection.'),
      q('fa-3', 3, 'When a person is unconscious but breathing normally, which position keeps their airway open and prevents choking?', ['Flat on their back with head tilted forward', 'Sitting upright', 'Face-down flat', 'The Recovery Position (on their side)'], 'Rolling onto the side lets gravity keep the tongue forward and fluids draining out.'),
      q('fa-4', 2, 'What is the universal emergency telephone number across all European Union countries?', ['911', '999', '112', '110'], '112 also works from GSM mobile phones worldwide, redirecting to local emergency services.'),
      q('fa-5', 1, 'For a typical nosebleed, what should you do?', ['Tilt your head all the way back', 'Lean slightly forward and pinch the soft lower part of the nose for 10–15 minutes', 'Lie flat on the floor', 'Blow your nose forcefully'], 'Tilting back lets blood drip down the throat; leaning forward avoids swallowing blood.'),
      q('fa-6', 0, 'What does an AED (Automated External Defibrillator) do?', ['Analyzes heart rhythm and delivers an electric shock only if a shockable arrhythmia is detected', 'Pumps air into lungs', 'Measures blood sugar', 'Administers painkillers'], 'Modern AEDs give clear voice instructions so any bystander can use them safely.'),
      q('fa-7', 3, 'In the "FAST" stroke recognition acronym, what do F, A, S, T stand for?', ['Fever, Ache, Sleep, Tremor', 'Food, Air, Salt, Tea', 'Foot, Ankle, Spine, Toe', 'Face drooping, Arm weakness, Speech difficulty, Time to call emergency services'], 'Every minute counts in stroke treatment.'),
      q('fa-8', 2, 'How should you stop severe external bleeding from a wound?', ['Rinse with alcohol only and leave open', 'Tie a tight wire above the heart immediately', 'Apply firm, direct pressure with a clean cloth or sterile dressing', 'Wait for clotting without touching'], 'Direct sustained pressure controls most bleeding; dressings are layered if soaked through.'),
      q('fa-9', 1, 'What emergency medication is carried in an EpiPen for severe allergic reactions (anaphylaxis)?', ['Insulin', 'Epinephrine (adrenaline)', 'Aspirin', 'Antibiotics'], 'Epinephrine rapidly opens airways and raises dangerously low blood pressure.'),
      q('fa-10', 0, 'If someone is conscious and choking (unable to cough or speak), what technique is used after 5 back blows?', ['Abdominal thrusts (Heimlich maneuver)', 'Pouring water down their throat', 'Laying them flat', 'Giving them bread'], 'Upward inward thrusts beneath the ribcage expel the lodged object with trapped lung air.'),
    ],
  },

  // 16. Startup Stories & Brand Origins
  {
    id: 'brand_origins_stories',
    category: 'economics',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'economics',
    coverImage: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('bo-1', 2, 'Before becoming a streaming giant, how did Netflix start in 1997?', ['Selling smart TVs', 'Running movie theaters', 'Renting DVDs by mail without late fees', 'Producing video games'], 'Reed Hastings and Marc Randolph launched Netflix with DVD-by-mail rentals in 1997.'),
      q('bo-2', 0, 'What was the very first product category Amazon sold from Jeff Bezos’s garage in 1995?', ['Books', 'Electronics', 'Groceries', 'Shoes'], 'Bezos picked books because millions of titles existed, far more than any physical bookstore could stock.'),
      q('bo-3', 3, 'In 1889 in Kyoto, Japan, what did Nintendo originally manufacture before electronics?', ['Bicycles', 'Sewing machines', 'Cameras', 'Handmade playing cards (Hanafuda)'], 'Nintendo thrived as a card maker for decades before entering arcade and console gaming.'),
      q('bo-4', 1, 'What does the Danish word "LEGO" ("leg godt") translate to in English?', ['"Build tall"', '"Play well"', '"Snap tight"', '"Wood block"'], 'Ole Kirk Christiansen founded Lego in Billund, Denmark in 1932 making wooden toys.'),
      q('bo-5', 2, 'How did Airbnb’s founders pay their San Francisco rent when starting out in 2007?', ['Selling concert tickets', 'Delivering pizza', 'Renting out air mattresses on their living room floor during a design conference', 'Building WordPress themes'], '"AirBed & Breakfast" later shortened to Airbnb.'),
      q('bo-6', 0, 'Which Finnish company began in 1865 as a wood-pulp paper mill before making rubber boots, tires, and later mobile phones?', ['Nokia', 'Ericsson', 'Spotify', 'Rovio'], 'Named after the Nokianvirta river, Nokia’s rubber and cable divisions preceded its telecom era.'),
      q('bo-7', 3, 'Before becoming the world’s largest semiconductor maker, what did Samsung start as in 1938?', ['A radio factory', 'A bank', 'A car dealership', 'A trading company exporting dried fish, groceries, and noodles'], 'Lee Byung-chul founded Samsung ("three stars") in Daegu in 1938.'),
      q('bo-8', 1, 'Which footwear company was originally called "Blue Ribbon Sports" in 1964, importing Japanese running shoes?', ['Reebok', 'Nike', 'New Balance', 'Puma'], 'Phil Knight and Bill Bowerman renamed it Nike in 1971 after the Greek goddess of victory.'),
      q('bo-9', 2, 'Before launching the iPhone, Apple’s 1976 debut product built in a garage by Steve Wozniak and Steve Jobs was:', ['Macintosh', 'iPod', 'Apple I computer (a bare circuit board)', 'Apple Lisa'], 'Only about 200 Apple I units were ever built, selling for $666.66.'),
      q('bo-10', 0, 'Why did Twitter originally limit posts to 140 characters in 2006?', ['To fit inside a single 160-character SMS text message (leaving 20 chars for username)', 'Server RAM limits', 'A typo in CSS', 'Keyboard hardware'], 'Twitter later doubled the standard limit to 280 characters in 2017.'),
    ],
  },

  // 17. Famous Business Flops & Mergers
  {
    id: 'famous_business_flops',
    category: 'economics',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'economics',
    coverImage: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('fb-1', 1, 'In 1985, Coca-Cola changed its secret 99-year-old formula to a sweeter taste, triggering massive backlash. What was it called?', ['Diet Coke', 'New Coke', 'Cola Zero', 'Crystal Pepsi'], 'Just 79 days later, Coca-Cola brought back the original formula as "Coca-Cola Classic".'),
      q('fb-2', 0, 'Which video-rental giant famously turned down an offer in 2000 to buy Netflix for $50 million?', ['Blockbuster', 'Hollywood Video', 'Redbox', 'MGM'], 'Blockbuster filed for bankruptcy in 2010 while Netflix grew into a global streaming leader.'),
      q('fb-3', 3, 'Which photography giant’s engineer Steven Sasson actually invented the first digital camera prototype in 1975, yet the company hesitated to cannibalize film sales?', ['Polaroid', 'Fujifilm', 'Nikon', 'Kodak'], 'Kodak’s reluctance to pivot early became a textbook case of the innovator’s dilemma.'),
      q('fb-4', 2, 'In 1995, Apple CEO Michael Spindler launched which futuristic round-cornered tablet/PDA that suffered from handwriting-recognition jokes?', ['iPad Mini', 'iPod Touch', 'Apple Newton MessagePad', 'Apple Pippin'], 'Though ahead of its time, the Newton laid conceptual groundwork for later handhelds.'),
      q('fb-5', 1, 'Which 2000 megamerger—valued at over $160 billion—is widely cited as one of the worst corporate mergers in history?', ['Disney–Pixar', 'AOL–Time Warner', 'Google–YouTube', 'Facebook–Instagram'], 'Clash of cultures and the dot-com bust led to massive write-downs.'),
      q('fb-6', 0, 'Which 1957 Ford car brand was hyped as "the car of the future" but became synonymous with marketing failure due to styling and quality woes?', ['Edsel', 'Mustang', 'Thunderbird', 'Bronco'], 'Ford lost roughly $250 million on the Edsel before canceling it in 1959.'),
      q('fb-7', 3, 'In 2006, Yahoo! nearly bought which fast-growing social network for $1 billion before lowering its offer to $850 million, causing the deal to collapse?', ['LinkedIn', 'Pinterest', 'Snapchat', 'Facebook'], 'Mark Zuckerberg declined the reduced offer and built Meta into a trillion-dollar company.'),
      q('fb-8', 2, 'Why did "Google Glass" (2013) fail to gain mainstream consumer adoption?', ['It had no camera', 'It only worked underwater', 'High $1,500 price, short battery life, and public privacy concerns over face-worn cameras', 'It required a desktop cable'], 'The product later found niche enterprise use in warehouses and surgery.'),
      q('fb-9', 1, 'Which supersonic passenger jet was a technological triumph but a commercial failure, retiring permanently in 2003?', ['Boeing 747', 'Concorde', 'Airbus A320', 'Lockheed TriStar'], 'High fuel burn, sonic boom bans over land, and maintenance costs limited its profitability.'),
      q('fb-10', 0, 'What happened in 1999 when NASA’s Mars Climate Orbiter burned up in the Martian atmosphere?', ['One engineering team used Imperial (pound-seconds) while another used Metric (newton-seconds)', 'Solar panels melted', 'A meteor hit it', 'Fuel froze'], 'A simple unit-conversion mismatch cost a $125 million spacecraft.'),
    ],
  },

  // 18. Stock Markets & Financial Terms
  {
    id: 'stock_market_finance',
    category: 'economics',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'economics',
    coverImage: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('sm-1', 2, 'What is a "dividend" paid by a public company to shareholders?', ['A fine for late taxes', 'A loan from a bank', 'A portion of corporate profits distributed to stockholders', 'The price of opening an account'], 'Many mature companies pay quarterly cash dividends.'),
      q('sm-2', 0, 'How is a company’s "Market Capitalization" (market cap) calculated?', ['Share price multiplied by total number of outstanding shares', 'Annual revenue minus rent', 'Total cash in the vault', 'Number of employees times salary'], 'A company with 10 million shares at $50 each has a $500 million market cap.'),
      q('sm-3', 3, 'What does "ETF" stand for in investing?', ['Electronic Tax Form', 'Equity Trust Fee', 'External Trade Fund', 'Exchange-Traded Fund'], 'ETFs trade on stock exchanges like individual stocks while holding a diversified basket of assets.'),
      q('sm-4', 1, 'What major index tracks 500 of the largest publicly traded US companies?', ['Nikkei 225', 'S&P 500', 'FTSE 100', 'DAX 40'], 'FTSE 100 is UK, DAX is Germany, and Nikkei 225 is Japan.'),
      q('sm-5', 2, 'What does "diversification" mean in a portfolio?', ['Putting 100% of money into one hot stock', 'Checking prices every minute', 'Spreading investments across different assets/sectors to reduce risk', 'Only holding cash'], '"Don’t put all your eggs in one basket" is the core rule of diversification.'),
      q('sm-6', 0, 'What is "liquidity" of an asset?', ['How quickly and easily an asset can be converted into cash without losing value', 'Whether it is stored in a bank', 'Its annual interest rate', 'Its physical weight'], 'Cash and large-cap stocks are highly liquid; real estate is relatively illiquid.'),
      q('sm-7', 3, 'Which central bank sets interest rates and monetary policy for the Eurozone?', ['Bank of England', 'Federal Reserve', 'Swiss National Bank', 'European Central Bank (ECB)'], 'Headquartered in Frankfurt, Germany, the ECB oversees the euro.'),
      q('sm-8', 1, 'In accounting, what does "ROI" stand for?', ['Rate of Inflation', 'Return on Investment', 'Risk of Insolvency', 'Reserve of Income'], 'ROI = (Net Profit / Cost of Investment) × 100%.'),
      q('sm-9', 2, 'What is "short selling" a stock?', ['Buying a stock for under 10 minutes', 'Buying penny stocks', 'Borrowing shares to sell now, hoping to buy them back cheaper later if the price drops', 'Refusing to pay taxes'], 'Short sellers profit when prices fall, but face theoretically unlimited risk if prices soar.'),
      q('sm-10', 0, 'What is the "2008 Global Financial Crisis" most closely associated with triggering?', ['The collapse of the US subprime mortgage bubble and Lehman Brothers bankruptcy', 'The invention of Wi-Fi', 'A sudden gold shortage', 'The dot-com boom of 1998'], 'It led to stricter banking capital rules worldwide.'),
    ],
  },

  // 19. Famous Bugs & Cyber Incidents
  {
    id: 'famous_hacks_bugs',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('fh-1', 1, 'Why did governments and companies spend billions preparing for the "Y2K Bug" before January 1, 2000?', ['Monitors could not display the digit 2', 'Older software stored years as two digits ("99"), risking "00" being read as 1900', 'CPUs overheated at midnight', 'Satellites lost GPS'], 'Years of proactive patching prevented widespread disruptions.'),
      q('fh-2', 0, 'What happened in 1996 on the maiden flight of the European Ariane 5 rocket (Flight 501)?', ['A 64-bit floating-point number overflowed when converted to a 16-bit integer, causing self-destruction 37 seconds after launch', 'It ran out of fuel', 'A bird hit the nosecone', 'Ground crew forgot the launch key'], 'Reused inertial guidance software from Ariane 4 triggered the fatal overflow.'),
      q('fh-3', 3, 'What was the "Morris Worm" released in 1988 by graduate student Robert Tappan Morris?', ['The first antivirus program', 'A video game virus on Nintendo', 'A smartphone Trojan', 'One of the earliest self-replicating Internet worms, slowing ~10% of ARPANET computers'], 'It led directly to the creation of CERT (Computer Emergency Response Team).'),
      q('fh-4', 2, 'What serious flaw discovered in 2014 in OpenSSL allowed attackers to read sensitive server memory (including keys and passwords)?', ['Spectre', 'WannaCry', 'Heartbleed', 'Log4Shell'], 'Heartbleed affected an estimated ~17% of the world’s secure web servers at the time.'),
      q('fh-5', 1, 'What is "social engineering" in cybersecurity?', ['Building social media apps', 'Manipulating people psychologically into giving up confidential info or access', 'Optimizing server cooling', 'Writing open-source docs'], 'Humans are often targeted when technical firewalls are strong.'),
      q('fh-6', 0, 'In 2017, which global ransomware worm spread rapidly across hospitals and businesses via the EternalBlue Windows exploit?', ['WannaCry', 'ILOVEYOU', 'Code Red', 'Melissa'], 'A security researcher ("MalwareTech") accidentally halted its spread by registering a kill-switch domain.'),
      q('fh-7', 3, 'What is a "Bug Bounty" program?', ['A fine charged to programmers', 'Deleting old code', 'Hardware recycling', 'A reward offered by tech companies to ethical hackers who responsibly report security flaws'], 'Major platforms pay thousands of dollars for critical vulnerability reports.'),
      q('fh-8', 2, 'What does "XSS" stand for in web application security?', ['XML Server Sync', 'Extra Secure Socket', 'Cross-Site Scripting', 'External System Scan'], 'XSS occurs when untrusted user input is executed as JavaScript in another user’s browser.'),
      q('fh-9', 1, 'In 2038, which upcoming 32-bit timekeeping limit will resemble Y2K for older Unix systems?', ['The 12-hour clock bug', 'The Year 2038 Problem (32-bit signed seconds since Jan 1, 1970 overflowing)', 'The Leap Second Crash', 'The IPv4 exhaustion'], 'Modern 64-bit systems push that overflow ~292 billion years into the future.'),
      q('fh-10', 0, 'What does "End-to-End Encryption" (E2EE) guarantee in messaging apps?', ['Only the sender and intended recipient can read messages—even the server provider cannot decrypt them', 'Messages are deleted in 1 second', 'Wi-Fi runs faster', 'Ads are blocked'], 'Signal and WhatsApp use E2EE protocols based on public-key cryptography.'),
    ],
  },

  // 20. History of Websites & Social Media
  {
    id: 'social_media_history',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('smh-1', 2, 'Which 2003 social network let users customize HTML profiles, pick a "Top 8" friends list, and auto-play music?', ['Friendster', 'LinkedIn', 'MySpace', 'Tumblr'], 'Tom Anderson ("MySpace Tom") was automatically everyone’s first friend.'),
      q('smh-2', 0, 'In 2004, Harvard students launched "TheFacebook" initially exclusively for:', ['University students with .edu emails', 'Fortune 500 CEOs', 'High school teachers', 'Gamers only'], 'It opened to the general public (ages 13+) in September 2006.'),
      q('smh-3', 3, 'Which professional networking site was founded in 2002/2003 by Reid Hoffman and later acquired by Microsoft in 2016?', ['Slack', 'Glassdoor', 'Xing', 'LinkedIn'], 'Microsoft acquired LinkedIn for $26.2 billion.'),
      q('smh-4', 1, 'What was Google’s 1998 search ranking algorithm—named after co-founder Larry Page—that ranked pages by incoming link quality?', ['AdRank', 'PageRank', 'WebCrawl', 'SearchNet'], 'PageRank treated links as "votes" of authority across the web.'),
      q('smh-5', 2, 'Which photo-sharing app launched in October 2010 exclusively on iPhone with square retro filters?', ['Snapchat', 'Pinterest', 'Instagram', 'Flickr'], 'Kevin Systrom and Mike Krieger gained 1 million users in two months.'),
      q('smh-6', 0, 'Which news-aggregation and discussion platform, launched in 2005 by Steve Huffman and Alexis Ohanian, is nicknamed "the front page of the internet"?', ['Reddit', 'Digg', '4chan', 'Quora'], 'Its alien mascot is named Snoo ("What’s new?").'),
      q('smh-7', 3, 'Which 6-second looping video app (2013–2017) launched numerous internet comedy creators before TikTok?', ['Periscope', 'Musical.ly', 'Vimeo', 'Vine'], 'Vine’s short looping format proved ultra-short vertical video could go viral.'),
      q('smh-8', 1, 'Which live-streaming platform began in 2011 as a gaming spin-off of Justin.tv?', ['Kick', 'Twitch', 'Mixer', 'YouTube Gaming'], 'Amazon acquired Twitch in 2014 for $970 million.'),
      q('smh-9', 2, 'What does "SEO" stand for in web publishing?', ['System Error Output', 'Secure Email Option', 'Search Engine Optimization', 'Site Entry Order'], 'Clean HTML, fast load speed, and useful content all improve SEO.'),
      q('smh-10', 0, 'Which microblogging platform was originally pitched in 2006 with the working name "twttr" by Jack Dorsey, Noah Glass, Biz Stone, and Evan Williams?', ['Twitter (now X)', 'Tumblr', 'Mastodon', 'Threads'], 'Noah Glass suggested the name inspired by bird chirps and SMS buzzes.'),
    ],
  },

  // 21. IT Easter Eggs & Tech Slang
  {
    id: 'easter_eggs_it_slang',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('ee-1', 1, 'What is the famous "Konami Code" cheat sequence used in dozens of classic video games and websites?', ['Left, Right, A, B', 'Up, Up, Down, Down, Left, Right, Left, Right, B, A', 'Start, Select, A, A', 'Up, Down, Left, Right, Start'], 'Created by Kazuhisa Hashimoto in 1986 while testing the NES port of Gradius.'),
      q('ee-2', 0, 'What classic endless-runner mini-game appears in Google Chrome when you have no internet connection?', ['The jumping T-Rex Dinosaur game', 'Snake', 'Minesweeper', 'Space Invaders'], 'Pressing Spacebar starts the pixel T-Rex running across the desert.'),
      q('ee-3', 3, 'What is "Rubber Duck Debugging" in software engineering?', ['Throwing away broken mice', 'Testing waterproof laptops', 'Automated unit testing', 'Explaining your code line-by-line out loud to a rubber duck until you spot the bug yourself'], 'Forcing yourself to articulate logic clearly often reveals hidden assumptions.'),
      q('ee-4', 2, 'What humorous HTTP status code (from a 1998 April Fools’ RFC 2324) means "I’m a teapot"?', ['HTTP 204', 'HTTP 301', 'HTTP 418', 'HTTP 503'], 'RFC 2324 defined the Hyper Text Coffee Pot Control Protocol (HTCPCP).'),
      q('ee-5', 1, 'What was the very first known video game "Easter egg", hidden in 1980’s Atari 2600 game "Adventure"?', ['A playable Pong table', 'A secret room displaying "Created by Warren Robinett"', 'A flying saucer', 'Unlimited lives'], 'Atari forbade crediting programmers at the time, so Robinett hid his name in a secret room.'),
      q('ee-6', 0, 'In programming, what does "FOSS" stand for?', ['Free and Open-Source Software', 'Fast Operating System Service', 'File Output Storage Standard', 'Full Object Syntax'], 'Linux, Git, Python, and PostgreSQL are landmark FOSS projects.'),
      q('ee-7', 3, 'What does "WYSIWYG" mean in text and design editors?', ['Write Your Script In Word', 'When You Save It Works', 'Web Yield System', 'What You See Is What You Get'], 'Rich-text editors let you see formatted text directly instead of raw markup tags.'),
      q('ee-8', 2, 'Why are software placeholder examples often named "foo" and "bar"?', ['Named after a 1990s startup', 'Short for "File Output Object"', 'Adapted from WWII slang "FUBAR" and early MIT/DEC hacker culture', 'Latin for "first" and "second"'], 'Metasyntactic variables like foo, bar, and baz appear in coding tutorials worldwide.'),
      q('ee-9', 1, 'What does "RTFM" politely (or impatiently) remind a user to do in tech forums?', ['Reboot The Firewall Manually', 'Read The Manual (documentation) first', 'Reset The File Mode', 'Run Tests For Memory'], 'Clear documentation saves both users and maintainers hours.'),
      q('ee-10', 0, 'What happens if you type "do a barrel roll" into Google Search?', ['The entire search results page spins 360 degrees', 'It downloads a wallpaper', 'It opens Street View', 'It plays an alarm'], 'A classic reference to Star Fox 64 ("Do a barrel roll!").'),
    ],
  },

  // 22. Mathematics in Nature & Geometry
  {
    id: 'math_in_nature',
    category: 'science',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'science',
    coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('mn-1', 2, 'Why do honeybees build honeycomb cells in the shape of regular hexagons?', ['Bees can only count to 6', 'Hexagons look prettier', 'Hexagons tile a plane with zero gaps using the least total wax perimeter for a given area', 'Circles are illegal in hives'], 'Known as the Honeycomb Conjecture, proven mathematically by Thomas Hales in 1999.'),
      q('mn-2', 0, 'Approximately what is the Golden Ratio (φ, phi), found in spirals and classical proportions?', ['1.618', '2.718', '3.141', '1.414'], 'φ = (1 + √5) / 2 ≈ 1.61803...'),
      q('mn-3', 3, 'What is a "fractal", popularized by mathematician Benoit Mandelbrot?', ['A 100-sided polygon', 'A negative prime number', 'An imaginary cube', 'A self-similar geometric pattern that repeats at smaller and smaller scales'], 'Romanesco broccoli, coastlines, ferns, and snowflakes exhibit fractal-like geometry.'),
      q('mn-4', 1, 'What is the ONLY even prime number?', ['0', '2', '4', '1'], 'Every other even number is divisible by 2, and 1 is not classified as prime.'),
      q('mn-5', 2, 'In sunflower seed heads and pinecones, how many spiral rows typically twist in each direction?', ['Random powers of 10', 'Always 4 and 8', 'Consecutive Fibonacci numbers (like 21 & 34, or 34 & 55)', 'Prime squares'], 'Phyllotaxis packs seeds efficiently using the golden angle (~137.5°).'),
      q('mn-6', 0, 'What is Euler’s Number (e ≈ 2.71828) most famous for in calculus and finance?', ['Continuous exponential growth and compound interest', 'Measuring circle circumference', 'Calculating triangle angles', 'Counting prime gaps'], 'The derivative of eˣ is simply eˣ itself!'),
      q('mn-7', 3, 'How many degrees do the three interior angles of ANY flat Euclidean triangle add up to?', ['90°', '120°', '360°', '180°'], 'On curved spheres (like Earth), triangle angles actually sum to MORE than 180°.'),
      q('mn-8', 1, 'What famous unsolved math problem—verified by computer for trillions of zeros—asks about the distribution of prime numbers?', ['Pythagorean Theorem', 'Riemann Hypothesis', 'Euclid’s Lemma', 'Pascal’s Triangle'], 'It is one of the Clay Millennium Prize Problems worth $1 million.'),
      q('mn-9', 2, 'What is a "Möbius strip"?', ['A 4-dimensional cube', 'A spiral galaxy', 'A surface with only ONE side and ONE boundary edge, made by twisting a strip 180° and joining the ends', 'A type of abacus'], 'If an ant walks down the middle of a Möbius strip, it covers both "sides" before returning to its start.'),
      q('mn-10', 0, 'What is Pi (π ≈ 3.14159) defined as?', ['The ratio of a circle’s circumference to its diameter', 'The area of a unit square', 'Half of a sphere’s volume', 'The square root of 10'], 'Pi is an irrational and transcendental number whose digits never repeat.'),
    ],
  },

  // 23. Ciphers, Codes & Cryptography
  {
    id: 'cryptography_ciphers',
    category: 'tech',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'tech',
    coverImage: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('cr-1', 1, 'How does a "Caesar Cipher" encrypt a message?', ['Replacing words with random numbers', 'Shifting every letter in the alphabet by a fixed number of positions (e.g. +3: A → D)', 'Writing backwards from right to left', 'Deleting all vowels'], 'Julius Caesar used a shift of 3 for military dispatches; with only 25 possible shifts, it is easy to brute-force.'),
      q('cr-2', 0, 'What German electromechanical rotor machine was used in WWII and cracked by Polish cryptanalysts and Alan Turing’s team at Bletchley Park?', ['Enigma', 'Lorenz', 'Colossus', 'Navajo'], 'Marian Rejewski, Alan Turing, and Gordon Welchman built Bombe machines to break daily Enigma keys.'),
      q('cr-3', 3, 'In theory, which encryption method is mathematically unbreakable if the key is truly random, at least as long as the message, and never reused?', ['AES-128', 'ROT13', 'DES', 'One-Time Pad (Vernam cipher)'], 'Reusing a one-time pad key even once breaks its perfect secrecy.'),
      q('cr-4', 2, 'What mathematical problem makes RSA public-key cryptography hard to break for classical computers?', ['Adding huge numbers', 'Sorting alphabetical lists', 'Factoring the product of two enormous prime numbers', 'Finding square roots of 2'], 'Multiplying two 300-digit primes is instant; factoring the result back is astronomically slow.'),
      q('cr-5', 1, 'What is "steganography"?', ['Compressing ZIP archives', 'Hiding the very existence of a secret message inside an ordinary image, audio file, or text', 'Using stronger passwords', 'Deleting browser cookies'], 'Unlike encryption (which scrambles text visibly), steganography conceals that any message is there.'),
      q('cr-6', 0, 'What does "salt" do when storing hashed passwords in a database?', ['Adds unique random data to each password before hashing so identical passwords produce different hashes', 'Makes passwords shorter', 'Turns hashes back into plaintext', 'Speeds up login forms'], 'Salting defeats precomputed rainbow-table attacks.'),
      q('cr-7', 3, 'Which symmetric block cipher replaced aging DES in 2001 and is used worldwide today (e.g. in Wi-Fi WPA2/3 and TLS)?', ['Blowfish', 'RC4', 'MD5', 'AES (Advanced Encryption Standard)'], 'Originally named Rijndael, AES was created by Belgian cryptographers Joan Daemen and Vincent Rijmen.'),
      q('cr-8', 2, 'What is a "Zero-Knowledge Proof" in cryptography?', ['Guessing a PIN without trying', 'Forgetting your own password', 'Proving to someone that you know a secret without revealing the secret itself', 'Sending unencrypted HTTP'], 'Used in privacy-preserving authentication and blockchain protocols.'),
      q('cr-9', 1, 'Why is "frequency analysis" effective against simple substitution ciphers?', ['Computers run faster on Tuesdays', 'Letters like E, T, A, and O appear far more often than Z or Q in natural English text', 'All keys are 4 digits', 'Vowels never repeat'], 'Al-Kindi described frequency analysis in 9th-century Baghdad.'),
      q('cr-10', 0, 'In Diffie–Hellman key exchange, what amazing feat do two strangers accomplish over a public channel?', ['They agree on a shared secret key even while an eavesdropper sees every message they exchange', 'They send files with zero bandwidth', 'They bypass DNS', 'They compress video 100x'], 'Whitfield Diffie and Martin Hellman revolutionized cryptography in 1976.'),
    ],
  },

  // 24. Quick Math & Probability Puzzles
  {
    id: 'quick_math_puzzles',
    category: 'general',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'general',
    coverImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('qm-1', 1, 'If a jacket’s price increases by 20% and then drops by 20%, how does the final price compare to the original?', ['Exactly the same', '4% lower than the original price', '4% higher than the original price', '10% lower'], '$100 + 20% = $120; $120 − 20% ($24) = $96!'),
      q('qm-2', 0, 'When rolling two standard 6-sided dice, what sum is statistically the MOST likely to appear?', ['7', '6', '8', '12'], 'Seven can be rolled in 6 different ways (1+6, 2+5, 3+4, 4+3, 5+2, 6+1)—a 1/6 chance.'),
      q('qm-3', 3, 'What is 15% of 200?', ['15', '25', '40', '30'], '10% of 200 is 20, plus 5% (10) = 30.'),
      q('qm-4', 2, 'If a clock reads 3:00, what is the smaller angle between the hour hand and minute hand?', ['45°', '60°', '90°', '120°'], 'Each hour mark is 360° / 12 = 30°, so 3 hours = 90°.'),
      q('qm-5', 1, 'You double a single penny every day for 10 days (Day 1 = 1¢, Day 2 = 2¢, Day 3 = 4¢...). How much do you get on Day 10?', ['$1.00', '$5.12 (512 cents)', '$10.24', '$2.56'], '2⁹ = 512 cents = $5.12.'),
      q('qm-6', 0, 'A rectangle has a perimeter of 20 cm and a width of 4 cm. What is its length?', ['6 cm', '8 cm', '16 cm', '5 cm'], '2 × (length + 4) = 20 → length + 4 = 10 → length = 6 cm.'),
      q('qm-7', 3, 'What is the probability of drawing a red card (hearts or diamonds) from a standard 52-card deck?', ['1 in 4 (25%)', '1 in 13', '1 in 3', '1 in 2 (50%)'], '26 of the 52 cards are red.'),
      q('qm-8', 2, 'Which fraction is larger: 3/4 or 5/7?', ['5/7', 'They are equal', '3/4', 'Cannot be compared'], '3/4 = 21/28, while 5/7 = 20/28.'),
      q('qm-9', 1, 'If a train travels at 120 km/h, how far does it travel in 45 minutes?', ['80 km', '90 km', '100 km', '60 km'], '45 minutes is 0.75 hours; 120 × 0.75 = 90 km.'),
      q('qm-10', 0, 'What is the sum of all integers from 1 to 10 (1 + 2 + ... + 10)?', ['55', '45', '50', '60'], 'Using Gauss’s formula n(n+1)/2: 10 × 11 / 2 = 55.'),
    ],
  },

  // 25. World Festivals & Celebrations
  {
    id: 'world_festivals_holidays',
    category: 'culture',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('wf-h1', 1, 'Diwali, celebrated with oil lamps (diyas), fireworks, and sweets across India and the world, is known as the:', ['Harvest Moon Festival', 'Festival of Lights', 'Festival of Colors', 'Water Festival'], 'Diwali symbolizes the spiritual victory of light over darkness and knowledge over ignorance.'),
      q('wf-h2', 0, 'Songkran—celebrated every April with joyful street water fights symbolizing renewal—is the traditional New Year in:', ['Thailand', 'Japan', 'South Korea', 'Indonesia'], 'Water pouring originally began as a respectful blessing for elders and Buddha statues.'),
      q('wf-h3', 3, 'Día de los Muertos (Day of the Dead), featuring marigold flowers and family altars (ofrendas), is a cherished cultural holiday of:', ['Spain', 'Brazil', 'Argentina', 'Mexico'], 'Celebrated on November 1–2, it honors loved ones who have passed away with joy and remembrance.'),
      q('wf-h4', 2, 'In Japan, what does the spring tradition of "Hanami" celebrate?', ['Autumn maple leaves', 'Summer fireworks', 'Viewing blooming cherry blossoms (sakura)', 'Winter snow sculptures'], 'Friends and families gather for picnics beneath blooming sakura trees.'),
      q('wf-h5', 1, 'Holi—famous for people throwing vibrant colored powders (gulal)—marks the arrival of spring in:', ['Egypt and Morocco', 'India and Nepal', 'Vietnam and Laos', 'Peru and Bolivia'], 'Holi celebrates spring, love, and new beginnings.'),
      q('wf-h6', 0, 'Which massive annual festival in Munich, Germany begins in mid-September and ends on the first Sunday in October?', ['Oktoberfest', 'Karneval', 'Walpurgisnacht', 'Weihnachtsmarkt'], 'Started in 1810 to celebrate Crown Prince Ludwig’s royal wedding, Oktoberfest attracts millions of visitors.'),
      q('wf-h7', 3, 'In Scotland, what is "Hogmanay"?', ['Midsummer solstice', 'Burns Night', 'Halloween', 'New Year’s Eve celebration'], 'Edinburgh’s Hogmanay street party and "First-Footing" tradition are world famous.'),
      q('wf-h8', 2, 'In Valencia, Spain, which March festival features giant satirical papier-mâché sculptures burned in a grand finale?', ['La Tomatina', 'Running of the Bulls', 'Las Fallas', 'Feria de Abril'], 'Artisans spend months crafting towering artistic monuments ("fallas") before La Cremà.'),
      q('wf-h9', 1, 'Rio de Janeiro’s world-famous Carnival features dazzling parades by competing:', ['Opera choirs', 'Samba schools in the Sambadrome', 'Orchestras', 'Flamenco troupes'], 'Millions take to the streets across Brazil before Lent.'),
      q('wf-h10', 0, 'Which Chinese and East Asian festival features glowing paper lanterns, dragon dances, and red envelopes (hongbao)?', ['Lunar New Year (Spring Festival)', 'Mid-Autumn Festival', 'Dragon Boat Festival', 'Qingming'], 'Each Lunar New Year corresponds to one of the 12 zodiac animals.'),
    ],
  },

  // 26. Etiquette, Gestures & Table Manners
  {
    id: 'etiquette_gestures',
    category: 'culture',
    mode: 'trivia',
    mechanic: 'trivia',
    previewIcon: 'culture',
    coverImage: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('eg-1', 2, 'In Japanese dining etiquette, why should you NEVER stick your chopsticks vertically upright into a bowl of rice?', ['It cools the rice too fast', 'It bends the wood', 'It resembles incense sticks placed at funeral altars', 'It signals you want dessert'], 'Rest chopsticks horizontally on a chopstick rest (hashioki) or the edge of a dish.'),
      q('eg-2', 0, 'In Japan, slurping hot ramen or soba noodles loudly is traditionally considered:', ['A sign that you are enjoying the meal (and it cools the noodles)', 'A severe insult', 'Illegal in restaurants', 'Only allowed for children'], 'Slurping draws in air to cool hot broth and appreciate the flavor.'),
      q('eg-3', 3, 'In countries like Finland, Sweden, Japan, and Canada, what is standard etiquette upon entering someone’s home?', ['Keep muddy boots on', 'Knock three times and wait outside', 'Ring a bell twice', 'Remove your shoes at the entrance'], 'Hosts often provide indoor slippers for guests.'),
      q('eg-4', 1, 'In South Korea, when pouring a drink for or receiving something from an elder, what is polite?', ['Using only your left hand', 'Using both hands (or supporting your pouring arm with your other hand)', 'Turning away completely', 'Tapping the table'], 'Using two hands shows respect in Korean etiquette.'),
      q('eg-5', 2, 'How does tipping culture in restaurants in Japan differ from the United States?', ['30% tip is mandatory in Japan', 'Only coins are accepted', 'Tipping is not customary and can even confuse staff or feel awkward in Japan', 'Waiters ask for tips upfront'], 'Excellent service is considered standard and included in the bill.'),
      q('eg-6', 0, 'In European Continental table manners, which hand holds the fork and which holds the knife?', ['Fork in the left hand (tines down) and knife in the right hand', 'Fork in the right, knife in the left', 'Switch hands after every bite', 'Only use a spoon'], 'Unlike the American "cut-and-switch" style, Continental style keeps fork and knife in place.'),
      q('eg-7', 3, 'In Thailand, why is touching another person’s head (even a child’s) generally avoided?', ['It ruins hairstyles', 'It brings bad weather', 'It is a greeting for strangers', 'The head is considered the most sacred part of the body'], 'Conversely, pointing the soles of your feet directly at someone or a Buddha image is considered disrespectful.'),
      q('eg-8', 1, 'In business meetings in Japan, how should you handle receiving a person’s business card (meishi)?', ['Stuff it into your back pocket immediately', 'Receive it with two hands, read it respectfully, and place it neatly on the table', 'Write notes on it right away', 'Fold it in half'], 'Treating a meishi with care shows respect for the person it represents.'),
      q('eg-9', 2, 'In France, what should you do with bread served alongside a meal if there is no bread plate?', ['Put it inside your water glass', 'Balance it on your fork', 'Place it directly on the tablecloth beside your plate, tearing off bite-sized pieces', 'Leave it untouched'], 'Biting directly into a whole slice of baguette is less common than tearing off small pieces.'),
      q('eg-10', 0, 'In India and parts of the Middle East, which hand is traditionally used for eating and handing items to others?', ['The right hand', 'The left hand', 'Either hand equally', 'Only chopsticks'], 'The right hand is reserved for eating and social greetings.'),
    ],
  },

  // 27. True or Myth? Unusual Laws & Traditions
  {
    id: 'unusual_laws_myths_tf',
    category: 'myths',
    mode: 'true_false',
    mechanic: 'true_false',
    previewIcon: 'myths',
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=640&q=75',
    questions: [
      q('ul-1', 0, 'In Singapore, importing or selling standard chewing gum has been restricted/banned since 1992 (with medical/dental exceptions).', ['True', 'False'], 'True! Introduced to keep public transit doors and streets clean; sugar-free therapeutic gum from pharmacies was later exempted.'),
      q('ul-2', 0, 'In Switzerland, animal welfare law forbids keeping a single guinea pig alone because they are social animals.', ['True', 'False'], 'True! Owners must keep at least two guinea pigs (or rent a companion if one passes away).'),
      q('ul-3', 1, 'In France, it is illegal to name a pig "Napoleon" under modern active criminal law.', ['True', 'False'], 'Myth! While often repeated online, no such active modern French statute exists in the Penal Code.'),
      q('ul-4', 0, 'In Venice, Italy, feeding pigeons in St. Mark’s Square has been banned since 2008 to protect historic monuments.', ['True', 'False'], 'True! Pigeons damaged marble facades and statues, and violators face fines.'),
      q('ul-5', 1, 'In the UK, sticking a postage stamp upside down on an envelope is prosecutable as treason.', ['True', 'False'], 'Myth! Royal Mail has repeatedly confirmed placing a stamp upside down is not illegal.'),
      q('ul-6', 0, 'In Germany, running out of fuel unnecessarily on the Autobahn is considered an avoidable hazard and can result in a fine.', ['True', 'False'], 'True! Stopping on the Autobahn without a genuine technical emergency is penalized.'),
      q('ul-7', 0, 'In Japan, the "Metabo Law" requires companies and local governments to measure employees’ waistlines annually to promote health.', ['True', 'False'], 'True! Individuals aren’t fined, though companies with high rates may face higher healthcare contributions.'),
      q('ul-8', 1, 'In Australia, it is illegal nationwide to change your own household light bulb without a licensed electrician.', ['True', 'False'], 'Myth! Replacing a standard light bulb is completely legal; fixed hardwired electrical work requires a licensed electrician.'),
      q('ul-9', 0, 'In Greece, wearing high-heeled shoes at certain ancient archaeological sites like the Acropolis is restricted to protect fragile stone.', ['True', 'False'], 'True! Sharp heels concentrate pressure and chip ancient marble.'),
      q('ul-10', 0, 'In Denmark, parents must choose a baby’s first name from an approved government list (or apply for special approval).', ['True', 'False'], 'True! The Danish Law on Personal Names protects children from potentially harmful or confusing names.'),
      q('ul-11', 1, 'In Canada, at least 50% of all radio songs must be about maple syrup or hockey.', ['True', 'False'], 'Myth! CanCon rules require a percentage of Canadian-created content (artists/writers), regardless of topic.'),
      q('ul-12', 0, 'In Bhutan, national progress is famously measured by "Gross National Happiness" alongside economic output.', ['True', 'False'], 'True! Bhutan introduced Gross National Happiness in the 1970s.'),
    ],
  },
];
