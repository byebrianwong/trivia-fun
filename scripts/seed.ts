import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { questions, distractors, lessons } from "../src/db/schema";

const client = createClient({ url: "file:local.db" });
const db = drizzle(client);

// Dev seed data: real trivia questions with pre-generated distractors, hints, and lessons
// In production, these would come from J-Archive with AI-generated distractors/lessons
const seedData = [
  // HISTORY
  {
    category: "World History",
    normalizedCategory: "History",
    text: "This ancient wonder of the world was a massive lighthouse built on the island of Pharos around 280 BC.",
    answer: "Lighthouse of Alexandria",
    difficulty: 3,
    distractors: ["Colossus of Rhodes", "Hanging Gardens of Babylon", "Temple of Artemis", "Great Pyramid of Giza"],
    hint: "It stood in an Egyptian port city founded by a famous Macedonian conqueror.",
    lesson: "The Lighthouse of Alexandria stood roughly 100 meters tall, making it one of the tallest structures in the ancient world for centuries. It was damaged by earthquakes between 956 and 1323 AD, and its ruins were discovered on the seafloor in 1994 by French archaeologists.",
  },
  {
    category: "American History",
    normalizedCategory: "History",
    text: "This 1803 land deal doubled the size of the United States, purchasing territory from France for about $15 million.",
    answer: "Louisiana Purchase",
    difficulty: 2,
    distractors: ["Gadsden Purchase", "Treaty of Guadalupe Hidalgo", "Alaska Purchase", "Oregon Treaty"],
    hint: "Napoleon sold this territory because he needed funds for his European wars.",
    lesson: "The Louisiana Purchase added 828,000 square miles to the US at roughly 3 cents per acre. Thomas Jefferson initially only wanted to buy New Orleans, but Napoleon offered the entire territory. It included land that would eventually become 15 states.",
  },
  {
    category: "Ancient Civilizations",
    normalizedCategory: "History",
    text: "This ancient writing system used wedge-shaped marks pressed into clay tablets and was developed in Mesopotamia around 3400 BC.",
    answer: "Cuneiform",
    difficulty: 3,
    distractors: ["Hieroglyphics", "Linear B", "Sanskrit", "Phoenician alphabet"],
    hint: "Its name comes from the Latin word 'cuneus' meaning wedge.",
    lesson: "Cuneiform was used for over 3,000 years by multiple civilizations including the Sumerians, Akkadians, and Babylonians. It was deciphered in the 1800s using the Behistun Inscription, a multilingual text carved into a cliff in Iran. Over half a million cuneiform tablets have been discovered.",
  },
  {
    category: "European History",
    normalizedCategory: "History",
    text: "This 1215 document, signed by King John of England, established that the king was not above the law.",
    answer: "Magna Carta",
    difficulty: 2,
    distractors: ["English Bill of Rights", "Domesday Book", "Treaty of Westphalia", "Petition of Right"],
    hint: "Its Latin name translates to 'Great Charter.'",
    lesson: "The Magna Carta was originally a peace treaty between King John and rebellious barons. It was annulled by Pope Innocent III within weeks of signing. The document was reissued multiple times, and its principles, especially the right to due process, influenced the US Constitution and Bill of Rights.",
  },
  {
    category: "World War II",
    normalizedCategory: "History",
    text: "This German cipher machine, used to encode military communications during WWII, was famously cracked by Alan Turing and his team at Bletchley Park.",
    answer: "Enigma",
    difficulty: 2,
    distractors: ["Lorenz cipher", "PURPLE", "SIGABA", "Typex"],
    hint: "Its name is a word meaning something mysterious or puzzling.",
    lesson: "The Enigma machine could produce 158 million million million possible settings. Breaking it shortened WWII by an estimated 2 years and saved millions of lives. Turing's work at Bletchley Park was kept secret until the 1970s, and he never received public recognition during his lifetime.",
  },
  // SCIENCE
  {
    category: "Chemistry",
    normalizedCategory: "Science",
    text: "This element, with atomic number 79, has been used as currency for thousands of years and doesn't corrode or tarnish.",
    answer: "Gold",
    difficulty: 1,
    distractors: ["Silver", "Copper", "Platinum", "Iron"],
    hint: "Its chemical symbol Au comes from the Latin word 'aurum.'",
    lesson: "Gold is so malleable that a single ounce can be beaten into a sheet covering 100 square feet. All the gold ever mined in human history, about 190,000 tonnes, would fit into roughly three Olympic swimming pools. Gold is formed in neutron star collisions, making every gold atom older than our solar system.",
  },
  {
    category: "Biology",
    normalizedCategory: "Science",
    text: "These organelles, often called the powerhouses of the cell, generate most of the cell's supply of ATP.",
    answer: "Mitochondria",
    difficulty: 1,
    distractors: ["Ribosomes", "Chloroplasts", "Lysosomes", "Golgi apparatus"],
    hint: "They have their own DNA, separate from the cell's nucleus.",
    lesson: "Mitochondria are believed to have once been free-living bacteria that were engulfed by an ancestral cell about 2 billion years ago. They still carry their own circular DNA, which is inherited exclusively from your mother. The average human cell contains 1,000-2,000 mitochondria, and they produce about 40kg of ATP per day.",
  },
  {
    category: "Physics",
    normalizedCategory: "Science",
    text: "This phenomenon, predicted by Einstein in 1916 and first detected in 2015, involves ripples in the fabric of spacetime caused by massive accelerating objects.",
    answer: "Gravitational waves",
    difficulty: 4,
    distractors: ["Dark energy", "Cosmic microwave background", "Hawking radiation", "Quantum entanglement"],
    hint: "The detector that first observed them is called LIGO.",
    lesson: "The first gravitational waves detected came from two black holes merging 1.3 billion light-years away. The signal stretched and compressed LIGO's 4km arms by less than a thousandth of the width of a proton. The discovery won the 2017 Nobel Prize in Physics for Rainer Weiss, Kip Thorne, and Barry Barish.",
  },
  {
    category: "Astronomy",
    normalizedCategory: "Science",
    text: "This planet in our solar system has a Great Red Spot, a storm that has been raging for at least 350 years.",
    answer: "Jupiter",
    difficulty: 1,
    distractors: ["Saturn", "Neptune", "Mars", "Uranus"],
    hint: "It's the largest planet in our solar system, with a mass greater than all other planets combined.",
    lesson: "Jupiter's Great Red Spot is so large that Earth could fit inside it. The storm's winds reach speeds of 400 mph. Jupiter also has at least 95 known moons, including Europa, which scientists believe may harbor a liquid water ocean beneath its icy surface, making it a prime candidate for extraterrestrial life.",
  },
  {
    category: "Earth Science",
    normalizedCategory: "Science",
    text: "This layer of Earth's atmosphere, located about 15-35km above the surface, contains a high concentration of O3 that absorbs UV radiation.",
    answer: "Ozone layer",
    difficulty: 3,
    distractors: ["Ionosphere", "Troposphere", "Mesosphere", "Thermosphere"],
    hint: "A hole in this layer over Antarctica was discovered in 1985, leading to the Montreal Protocol.",
    lesson: "The ozone layer absorbs 97-99% of the sun's harmful ultraviolet radiation. CFCs used in refrigerants and aerosols were destroying it, but the 1987 Montreal Protocol banned these chemicals. It's one of the most successful environmental treaties ever, and the ozone hole is projected to fully recover by about 2066.",
  },
  // GEOGRAPHY
  {
    category: "World Geography",
    normalizedCategory: "Geography",
    text: "This African country is the only one in the world whose flag features a building, specifically the ruins of Great Zimbabwe.",
    answer: "Zimbabwe",
    difficulty: 4,
    distractors: ["Zambia", "Mozambique", "Botswana", "Malawi"],
    hint: "The country itself is named after this ancient stone city.",
    lesson: "Great Zimbabwe was a medieval city built between the 11th and 15th centuries. At its peak, it housed 18,000 people and was the capital of the Kingdom of Zimbabwe, which controlled gold trade routes. The stone walls were built without mortar and stand up to 11 meters high.",
  },
  {
    category: "Rivers & Lakes",
    normalizedCategory: "Geography",
    text: "This is the longest river in South America, stretching approximately 6,400 kilometers from the Andes to the Atlantic Ocean.",
    answer: "Amazon River",
    difficulty: 1,
    distractors: ["Nile River", "Parana River", "Orinoco River", "Rio de la Plata"],
    hint: "It flows through the world's largest tropical rainforest.",
    lesson: "The Amazon carries more water than the next seven largest rivers combined, accounting for about 20% of all freshwater that flows into the world's oceans. During the wet season, it can be 30 miles wide in some places. It's home to the boto, a pink river dolphin found nowhere else on Earth.",
  },
  {
    category: "Capital Cities",
    normalizedCategory: "Geography",
    text: "This city replaced Rio de Janeiro as the capital of Brazil in 1960, designed by architect Oscar Niemeyer and urban planner Lucio Costa.",
    answer: "Brasilia",
    difficulty: 3,
    distractors: ["Sao Paulo", "Salvador", "Belo Horizonte", "Recife"],
    hint: "When viewed from above, the city's layout is shaped like an airplane.",
    lesson: "Brasilia was built from scratch in just 41 months. President Juscelino Kubitschek moved the capital inland to stimulate development of Brazil's interior. The city became a UNESCO World Heritage Site in 1987, just 27 years after its founding, making it the youngest site to receive that designation at the time.",
  },
  // LITERATURE
  {
    category: "Classic Literature",
    normalizedCategory: "Literature",
    text: "This 1851 novel opens with the line 'Call me Ishmael' and follows a whaling voyage aboard the Pequod.",
    answer: "Moby-Dick",
    difficulty: 2,
    distractors: ["The Old Man and the Sea", "Twenty Thousand Leagues Under the Sea", "Lord Jim", "Billy Budd"],
    hint: "The ship's captain is obsessed with hunting a great white whale.",
    lesson: "Moby-Dick was a commercial failure when published, selling only 3,215 copies during Herman Melville's lifetime. It wasn't recognized as a masterpiece until the 1920s. Melville based the story partly on the real sinking of the Essex in 1820, when a sperm whale rammed and sank a Nantucket whaling ship.",
  },
  {
    category: "World Literature",
    normalizedCategory: "Literature",
    text: "Written in the early 11th century by Murasaki Shikibu, this Japanese work is often considered the world's first novel.",
    answer: "The Tale of Genji",
    difficulty: 4,
    distractors: ["The Pillow Book", "The Tale of the Bamboo Cutter", "Don Quixote", "The Canterbury Tales"],
    hint: "It follows the life and romantic adventures of the son of a Japanese emperor.",
    lesson: "The Tale of Genji was written by a lady-in-waiting at the Japanese imperial court. It spans 54 chapters and features over 400 characters across three generations. Murasaki Shikibu wrote it on paper that was a luxury item, and the original manuscript no longer exists, only copies made by later scribes.",
  },
  {
    category: "Poetry",
    normalizedCategory: "Literature",
    text: "This American poet, known for living as a recluse in Amherst, Massachusetts, wrote nearly 1,800 poems, but fewer than a dozen were published during her lifetime.",
    answer: "Emily Dickinson",
    difficulty: 2,
    distractors: ["Sylvia Plath", "Elizabeth Bishop", "Edna St. Vincent Millay", "Anne Bradstreet"],
    hint: "She was famous for her unconventional use of dashes and capitalization.",
    lesson: "Emily Dickinson's poems were discovered by her sister Lavinia after her death in 1886, bundled in hand-sewn booklets called fascicles. Her first full collection wasn't published until 1955, nearly 70 years after her death. She rarely left her family home in her later years and often communicated with visitors from behind closed doors.",
  },
  // POP CULTURE
  {
    category: "Movies",
    normalizedCategory: "Pop Culture",
    text: "This 1994 film, directed by Frank Darabont, is based on a Stephen King novella and stars Tim Robbins as a banker sentenced to life in prison.",
    answer: "The Shawshank Redemption",
    difficulty: 2,
    distractors: ["The Green Mile", "Stand By Me", "Misery", "The Fugitive"],
    hint: "It takes place in a Maine state prison and co-stars Morgan Freeman as Red.",
    lesson: "The Shawshank Redemption was a box office disappointment, earning only $16 million against a $25 million budget. It found its audience through VHS rentals and TV broadcasts, eventually becoming the #1 rated film on IMDb, where it has held the top spot for most of the last two decades.",
  },
  {
    category: "Music",
    normalizedCategory: "Pop Culture",
    text: "This rock band's 1973 album 'The Dark Side of the Moon' spent a record 937 weeks on the Billboard 200 chart.",
    answer: "Pink Floyd",
    difficulty: 2,
    distractors: ["Led Zeppelin", "The Rolling Stones", "The Beatles", "Fleetwood Mac"],
    hint: "The album's iconic cover features a prism dispersing white light into a rainbow.",
    lesson: "The Dark Side of the Moon has sold over 45 million copies worldwide. The album was partly inspired by the mental breakdown of original band member Syd Barrett. It was recorded at Abbey Road Studios and was one of the first rock albums to use synthesizers extensively. The heartbeat that opens and closes the album was a real recording.",
  },
  {
    category: "Television",
    normalizedCategory: "Pop Culture",
    text: "This animated series, which premiered in 1989, holds the record as the longest-running American animated program and primetime scripted series.",
    answer: "The Simpsons",
    difficulty: 1,
    distractors: ["South Park", "Family Guy", "King of the Hill", "Futurama"],
    hint: "The main family lives at 742 Evergreen Terrace in a fictional city.",
    lesson: "The Simpsons started as short segments on The Tracey Ullman Show before getting its own series. Creator Matt Groening named the characters after his own family members, except for Bart, which is an anagram of 'brat.' The show has accurately predicted numerous real-world events, from Disney buying Fox to a Trump presidency.",
  },
  {
    category: "Video Games",
    normalizedCategory: "Pop Culture",
    text: "This 1985 Nintendo game, designed by Shigeru Miyamoto, became the best-selling video game for nearly three decades.",
    answer: "Super Mario Bros",
    difficulty: 1,
    distractors: ["The Legend of Zelda", "Donkey Kong", "Pac-Man", "Tetris"],
    hint: "The protagonist is an Italian plumber who rescues a princess from a turtle-like villain.",
    lesson: "Super Mario Bros sold over 40 million copies on the NES. Mario was originally called 'Jumpman' in Donkey Kong and was a carpenter, not a plumber. He was given a mustache because the pixel art couldn't render a mouth clearly. The game's entire code fits in about 32 kilobytes, less than a single modern emoji image.",
  },
  // FOOD & DRINK
  {
    category: "Culinary History",
    normalizedCategory: "Food & Drink",
    text: "This fermented tea drink, originating in Northeast China around 220 BC, has become a popular health beverage known for its probiotic properties.",
    answer: "Kombucha",
    difficulty: 3,
    distractors: ["Kefir", "Sake", "Kvass", "Jun tea"],
    hint: "It's made using a SCOBY, which stands for 'symbiotic culture of bacteria and yeast.'",
    lesson: "Kombucha is produced by fermenting sweetened tea with a SCOBY, a rubbery disc of bacteria and yeast. The SCOBY is sometimes called a 'mushroom' though it isn't one. The drink became popular in the US in the 2010s, growing into a $1.8 billion market. Each batch takes 7-14 days to ferment.",
  },
  {
    category: "World Cuisine",
    normalizedCategory: "Food & Drink",
    text: "This Japanese word refers to the 'fifth taste,' a savory flavor found in foods like parmesan cheese, soy sauce, and tomatoes.",
    answer: "Umami",
    difficulty: 2,
    distractors: ["Dashi", "Miso", "Togarashi", "Wasabi"],
    hint: "It was identified by chemist Kikunae Ikeda in 1908 while studying the flavor of seaweed broth.",
    lesson: "Umami was not officially recognized as a basic taste by Western scientists until 2002, nearly a century after Ikeda's discovery. The taste comes from glutamate, an amino acid. Ikeda's research led him to invent MSG (monosodium glutamate) as a seasoning. Breast milk is naturally rich in umami, which may explain why humans are drawn to the taste from birth.",
  },
  // ART & MUSIC
  {
    category: "Art History",
    normalizedCategory: "Art & Music",
    text: "This Dutch post-impressionist painter created 'The Starry Night' while staying at a mental asylum in Saint-Remy-de-Provence in 1889.",
    answer: "Vincent van Gogh",
    difficulty: 1,
    distractors: ["Claude Monet", "Paul Gauguin", "Edvard Munch", "Paul Cezanne"],
    hint: "He famously cut off part of his own ear and only sold one painting during his lifetime.",
    lesson: "Van Gogh created about 2,100 artworks in just over a decade, including 860 oil paintings, mostly in the last two years of his life. The Starry Night was painted from memory during the day, not while looking at the night sky. His paintings now sell for tens of millions, but during his lifetime he was supported financially by his brother Theo.",
  },
  {
    category: "Classical Music",
    normalizedCategory: "Art & Music",
    text: "This German composer wrote his Ninth Symphony, including the famous 'Ode to Joy,' while almost completely deaf.",
    answer: "Ludwig van Beethoven",
    difficulty: 1,
    distractors: ["Johann Sebastian Bach", "Wolfgang Amadeus Mozart", "Johannes Brahms", "Richard Wagner"],
    hint: "He bridged the Classical and Romantic periods and his works include 'Fur Elise.'",
    lesson: "Beethoven began losing his hearing in his late 20s and was almost completely deaf by age 44. At the premiere of his Ninth Symphony, he continued conducting even after the orchestra had finished. A soloist had to turn him around to see the audience's thunderous applause. He reportedly sawed the legs off his piano to feel the vibrations through the floor.",
  },
  // LANGUAGE
  {
    category: "Etymology",
    normalizedCategory: "Language",
    text: "This English word for a large destructrial wave comes from the Japanese words for 'harbor' and 'wave.'",
    answer: "Tsunami",
    difficulty: 2,
    distractors: ["Typhoon", "Monsoon", "Maelstrom", "Cyclone"],
    hint: "It was originally a term used by Japanese fishermen who noticed the phenomenon upon returning to port.",
    lesson: "The word tsunami literally means 'harbor wave' because fishermen at sea wouldn't notice the wave passing beneath them. They'd only see the destruction upon returning to port. Before the word entered English in the 1960s, these waves were incorrectly called 'tidal waves' even though they have nothing to do with tides.",
  },
  {
    category: "Languages",
    normalizedCategory: "Language",
    text: "This constructed language, created by L.L. Zamenhof in 1887, was designed to be a universal second language for international communication.",
    answer: "Esperanto",
    difficulty: 3,
    distractors: ["Volapuk", "Interlingua", "Ido", "Lojban"],
    hint: "Its creator published it under the pseudonym 'Doktoro Esperanto,' meaning 'one who hopes.'",
    lesson: "Esperanto has between 100,000 and 2 million speakers worldwide and is the most successful constructed language ever created. It has a completely regular grammar with no irregular verbs. There are even native speakers, people raised bilingual with Esperanto from birth. Google Translate added it in 2012, and Duolingo offers a course in it.",
  },
  // SPORTS
  {
    category: "Olympic History",
    normalizedCategory: "Sports",
    text: "This sprinter, known as the 'Fastest Man Alive,' holds the world record in the 100m dash at 9.58 seconds, set at the 2009 World Championships.",
    answer: "Usain Bolt",
    difficulty: 1,
    distractors: ["Carl Lewis", "Tyson Gay", "Yohan Blake", "Justin Gatlin"],
    hint: "This Jamaican athlete's signature victory pose involves leaning back and pointing to the sky.",
    lesson: "Usain Bolt's top speed during his record run was 27.8 mph (44.72 km/h). He won 8 Olympic gold medals across three Games. During his 9.58-second world record, he was actually decelerating in the final meters. Scientists estimated he could have run 9.44 seconds if he had maintained his peak speed throughout.",
  },
  {
    category: "Baseball",
    normalizedCategory: "Sports",
    text: "This Japanese baseball player made history in 2021 by serving as both a starting pitcher and designated hitter in the MLB All-Star Game.",
    answer: "Shohei Ohtani",
    difficulty: 2,
    distractors: ["Ichiro Suzuki", "Yu Darvish", "Hideki Matsui", "Masahiro Tanaka"],
    hint: "He's often compared to Babe Ruth for his ability to both pitch and hit at an elite level.",
    lesson: "Ohtani's two-way ability hadn't been seen at an elite level since Babe Ruth in the 1920s. In 2021, he hit 46 home runs while also posting a 3.18 ERA as a pitcher. He won back-to-back AL MVPs in 2021 and 2023, then signed the largest contract in sports history, a $700 million deal with the Los Angeles Dodgers.",
  },
  // MISCELLANEOUS
  {
    category: "Inventions",
    normalizedCategory: "Miscellaneous",
    text: "This household appliance, patented by James Spangler in 1908 and later sold to his cousin's husband William Hoover, revolutionized home cleaning.",
    answer: "Vacuum cleaner",
    difficulty: 3,
    distractors: ["Washing machine", "Dishwasher", "Electric iron", "Toaster"],
    hint: "Spangler was a janitor who built the first portable electric version to help with his asthma.",
    lesson: "Spangler's original design used a pillowcase as a dust collector, a fan, a broom handle, and a rotating brush. William Hoover saw its potential and founded the Hoover Company, which became so dominant that 'hoover' became a verb meaning 'to vacuum' in British English. Before electric models, people cleaned carpets by hanging them outside and beating them.",
  },
  {
    category: "Technology",
    normalizedCategory: "Miscellaneous",
    text: "This data structure, invented by Ralph Merkle in 1979, forms the backbone of blockchain technology by allowing efficient verification of large data sets.",
    answer: "Merkle tree",
    difficulty: 5,
    distractors: ["Binary search tree", "Red-black tree", "B-tree", "Trie"],
    hint: "It uses cryptographic hash functions to create a tree of hashes, where each leaf node contains a hash of a data block.",
    lesson: "A Merkle tree lets you verify that a single piece of data belongs to a large set without downloading the entire set. Bitcoin uses them so lightweight wallets can verify transactions without storing the full blockchain. The concept was part of Merkle's PhD thesis and was originally patented, but the patent expired in 2002.",
  },
];

async function seed() {
  console.log("Seeding database with", seedData.length, "questions...");

  for (const item of seedData) {
    const [inserted] = await db
      .insert(questions)
      .values({
        category: item.category,
        normalizedCategory: item.normalizedCategory,
        text: item.text,
        answer: item.answer,
        difficulty: item.difficulty,
        source: "seed",
      })
      .returning();

    await db.insert(distractors).values({
      questionId: inserted.id,
      options: JSON.stringify(item.distractors),
      hint: item.hint,
      generatedAt: new Date().toISOString(),
    });

    await db.insert(lessons).values({
      questionId: inserted.id,
      text: item.lesson,
      generatedAt: new Date().toISOString(),
    });
  }

  console.log("Done! Seeded", seedData.length, "questions with distractors and lessons.");
}

seed().catch(console.error);
