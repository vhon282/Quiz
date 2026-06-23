import { Quiz } from "./types";

export const PRESET_QUIZZES: Quiz[] = [
  {
    title: "Grade 4 Science - Formative Assessment (Week 1-2)",
    grade: "Grade 4",
    subject: "Science",
    quizType: "Formative",
    week: "Week 1-2",
    topic: "Properties of Matter: Ability of Materials to Float, Sink, Absorb Water, and Undergo Decaying",
    questions: [
      {
        id: "g4-sci-q1",
        question: "Teacher Lani placed a dry coconut husk (bunot) in a basin of water. After a few minutes, she noticed that the coconut husk floated on top of the water and had absorbed water. Which properties did the coconut husk demonstrate?",
        imagePrompt: "A clear, close-up photo of a textured brown coconut husk floating buoyantly inside a blue plastic basin of water, with light reflecting off the water surface and wet droplets glistening on the husk fibers.",
        options: [
          "A. It floats and undergoes decaying easily.",
          "B. It floats and absorbs water.",
          "C. It sinks and absorbs water.",
          "D. It sinks and decays easily."
        ],
        correctAnswer: "B",
        explanation: "Coconut husks are fibrous and contain tiny spaces filled with air, which allows them to float on water (buoyancy). These same porous fibers can absorb and trap water, making them wet but still buoyant."
      },
      {
        id: "g4-sci-q2",
        question: "During a barangay clean-up drive in Cebu, students are sorting garbage. Which of the following materials is biodegradable and will undergo decaying (decomposition) over time?",
        imagePrompt: "A clear, close-up photo of an organic waste pile showing yellow banana peels, fresh green kangkong (water spinach) stems, and wet brown mango leaves decaying on soft dark soil.",
        options: [
          "A. An empty plastic water bottle",
          "B. A discarded rubber slipper (tsinelas)",
          "C. Banana peelings and kangkong stems",
          "D. An empty aluminum soda can"
        ],
        correctAnswer: "C",
        explanation: "Banana peelings and kangkong stems are organic plant matters. Under the influence of moisture, warmth, and decomposers like bacteria and fungi, they decompose or decay naturally, returning rich nutrients back to the soil."
      },
      {
        id: "g4-sci-q3",
        question: "Carlo is testing different school supplies in a bucket of water. He notices that his steel paperclip sinks immediately to the bottom, but his plastic ruler floats on the surface. Why does the steel paperclip sink?",
        options: [
          "A. Because it is much heavier than the plastic ruler.",
          "B. Because the steel paperclip is denser than water.",
          "C. Because it has tiny invisible holes that absorb water.",
          "D. Because it decays immediately when wet."
        ],
        correctAnswer: "B",
        explanation: "An object sinks if its density is greater than the density of water. Steel is denser than water, which is why the paperclip sinks immediately, regardless of how small or light it is compared to the plastic ruler."
      },
      {
        id: "g4-sci-q4",
        question: "Mango leaves fell on wet garden soil in a backyard in Bulacan. After a few weeks, the leaves became dark, soft, and started to crumble into the soil. What process did the mango leaves undergo?",
        options: [
          "A. Absorbency",
          "B. Buoyancy",
          "C. Decaying (Decomposition)",
          "D. Solidification"
        ],
        correctAnswer: "C",
        explanation: "Decaying (or decomposition) is the natural process where dead organic matter, such as fallen mango leaves, breaks down into simpler substances with the help of moisture, heat, and decomposers like earthworms and fungi."
      },
      {
        id: "g4-sci-q5",
        question: "Why is it important for Filipino families to separate decaying waste (nabubulok) from non-decaying waste (di-nabubulok) in their households?",
        options: [
          "A. To make sure non-decaying waste will sink safely in the ocean.",
          "B. To turn decaying waste into useful organic fertilizer (compost) and properly recycle non-decaying items.",
          "C. To prevent the non-decaying waste from absorbing too much rainwater in the landfill.",
          "D. To prevent decaying waste from floating on local river waters."
        ],
        correctAnswer: "B",
        explanation: "Proper waste segregation allows organic, decaying materials to be converted into compost (natural fertilizer) which is excellent for school gardens and farms, while non-decaying recyclables (plastics, metals, glass) are sorted for reuse or safe processing."
      }
    ]
  },
  {
    title: "Grade 5 Science - Formative Assessment (Week 1-2)",
    grade: "Grade 5",
    subject: "Science",
    quizType: "Formative",
    week: "Week 1-2",
    topic: "Properties of Matter: Classifying Materials as Useful or Harmful based on their Properties",
    questions: [
      {
        id: "g5-sci-q1",
        question: "Aling Maria uses empty plastic ice cream tubs to store leftover food like pork adobo inside her refrigerator. How should this material be classified in this situation?",
        imagePrompt: "A clear, close-up photo of a clean, recycled white plastic container stored neatly on a clean glass refrigerator shelf. The container is labeled with masking tape reading 'Leftover Adobo' in neat handwriting.",
        options: [
          "A. Harmful, because all plastics are chemical waste and must be thrown away.",
          "B. Useful, because it is reused for a safe, hygienic, and practical household purpose.",
          "C. Harmful, because plastic materials decay very quickly in cold temperatures.",
          "D. Useful, because plastic can be burned in the backyard to warm the house."
        ],
        correctAnswer: "B",
        explanation: "The plastic tub is useful in this scenario because it is clean and reused practically to store food, which reduces waste, prevents food spoilage, and saves money. Reusing is one of the key waste management strategies."
      },
      {
        id: "g5-sci-q2",
        question: "Mang Juan found an old, rusty pesticide container in his backyard garden in Laguna. He noticed there was still a small amount of liquid inside. What makes this material harmful?",
        imagePrompt: "A clear, close-up photo of a weathered, rusted metal pesticide can with a warning skull-and-crossbones symbol partially visible on its peeling paper label, sitting in overgrown damp garden weeds.",
        options: [
          "A. It can be easily washed and reused for storing household drinking water.",
          "B. It contains highly toxic chemical substances that can poison living things and contaminate soil.",
          "C. It sinks when thrown into local rivers or fishponds.",
          "D. It is made of metal that decays too quickly in the rain."
        ],
        correctAnswer: "B",
        explanation: "Pesticide cans contain toxic chemical residues. If they are left exposed, they are highly harmful because they can contaminate soil and water systems, poison garden plants, and pose serious health hazards to children or pets who touch them."
      },
      {
        id: "g5-sci-q3",
        question: "Which of the following practices shows the CORRECT and SAFE way of handling household materials that can be harmful?",
        options: [
          "A. Burning old rubber car tires in the backyard to produce smoke that drives away mosquitoes.",
          "B. Keeping expired household medicines in a locked cabinet out of children's reach.",
          "C. Throwing used flashlight batteries and broken fluorescent bulbs into the general organic trash bin.",
          "D. Pouring unused muriatic acid directly down the bathroom floor and into the public storm drain."
        ],
        correctAnswer: "B",
        explanation: "Keeping expired medicines locked up is a safe and responsible practice that prevents accidental ingestion. Burning tires causes air pollution; dumping toxic batteries in general trash leaks heavy metals; and dumping acid down drains destroys waterways."
      },
      {
        id: "g5-sci-q4",
        question: "Sarah learned about the '5Rs' of waste management in school. She decided to cut up her old, outgrown cotton t-shirts to make cleaning rags (basahan) for their kitchen. Which 5Rs practice did Sarah demonstrate?",
        options: [
          "A. Reduce",
          "B. Recycle",
          "C. Reuse",
          "D. Recover"
        ],
        correctAnswer: "C",
        explanation: "Sarah is demonstrating 'Reuse'. She is taking an item that is no longer usable for its original purpose (small clothing) and using it for a different, productive purpose (cleaning rag) without changing its chemical structure, thus extending its lifespan."
      },
      {
        id: "g5-sci-q5",
        question: "Glass bottles of soft drinks are very common in the Philippines. Why are these bottles considered both useful and potentially harmful?",
        options: [
          "A. They are useful for drinking, but harmful because they decompose into toxic gases under the sun.",
          "B. They are useful because they can be sterilized and refilled many times, but harmful because they can shatter and cause deep cuts if handled carelessly.",
          "C. They are useful because they float on floodwaters, but harmful because they absorb water.",
          "D. They are useful because they decay, but harmful because they sink in rivers."
        ],
        correctAnswer: "B",
        explanation: "Glass bottles are highly useful because they are chemical-resistant, airtight, and completely reusable (refillable). However, they are also potentially harmful because glass is brittle and can shatter into sharp fragments that cause physical injuries if dropped or mishandled."
      }
    ]
  },
  {
    title: "Grade 4 Mathematics - Diagnostic Assessment (Week 1)",
    grade: "Grade 4",
    subject: "Mathematics",
    quizType: "Diagnostic",
    week: "Week 1",
    topic: "Numbers and Number Sense: Reading, Writing, Comparing, and Rounding Whole Numbers up to 1,000,000",
    questions: [
      {
        id: "g4-math-q1",
        question: "The local health center of Barangay San Jose recorded its population as 'three hundred forty-two thousand, eighty-five'. How is this number written in standard figures?",
        options: [
          "A. 342,850",
          "B. 342,085",
          "C. 304,285",
          "D. 34,285"
        ],
        correctAnswer: "B",
        explanation: "'Three hundred forty-two thousand' represents the thousands period (342,000). 'Eighty-five' has 8 tens and 5 ones, with 0 in the hundreds place (085). Combining them gives 342,085."
      },
      {
        id: "g4-math-q2",
        question: "An agricultural cooperative in Davao harvested 847,512 kilograms of premium cacao beans this season. What is the place value of the digit '7' in this number?",
        options: [
          "A. Thousands",
          "B. Ten Thousands",
          "C. Hundreds",
          "D. Hundred Thousands"
        ],
        correctAnswer: "A",
        explanation: "Let's review the place value chart for 847,512 starting from the right: 2 is Ones, 1 is Tens, 5 is Hundreds, 7 is Thousands, 4 is Ten Thousands, and 8 is Hundred Thousands. Therefore, the digit 7 is in the Thousands place."
      },
      {
        id: "g4-math-q3",
        question: "Teacher Ana wrote four large numbers on the board. She asked Juan to select the number that is GREATER than 562,490 but LESS than 563,100. Which number should Juan choose?",
        imagePrompt: "A clear, close-up photo of a green elementary school classroom chalkboard with four whole numbers written neatly in white chalk: '562,399', '563,150', '562,905', and '561,990', inside circles labeled A, B, C, and D.",
        options: [
          "A. 562,399",
          "B. 563,150",
          "C. 562,905",
          "D. 561,990"
        ],
        correctAnswer: "C",
        explanation: "562,905 is greater than 562,490 (since 562,905 > 562,490) and it is less than 563,100 (since 562,905 is in the 562-thousands range, making it smaller than any number in the 563-thousands range)."
      },
      {
        id: "g4-math-q4",
        question: "A relief operation distributed 25,684 food packs to families affected by a volcanic ashfall in Albay. What is 25,684 rounded to the nearest thousand?",
        options: [
          "A. 25,000",
          "B. 25,700",
          "C. 26,000",
          "D. 30,000"
        ],
        correctAnswer: "C",
        explanation: "To round 25,684 to the nearest thousand, look at the digit to its right (the hundreds place), which is 6. Since 6 is 5 or greater, we round UP. The thousands digit (5) increases by 1 to become 6, and all digits to the right become zero, giving 26,000."
      },
      {
        id: "g4-math-q5",
        question: "Compare the total agricultural crop yields in Benguet: cabbage harvest is 624,930 kg and potato harvest is 624,390 kg. Which comparison statement is mathematically CORRECT?",
        imagePrompt: "A clear, close-up photo of two plastic crates of fresh crops side-by-side in a farmer's market: one crate filled with large green cabbages labeled '624,930 kg', and the other filled with brown potatoes labeled '624,390 kg'.",
        options: [
          "A. 624,930 < 624,390",
          "B. 624,930 = 624,390",
          "C. 624,930 > 624,390",
          "C. 624,390 > 624,930"
        ],
        correctAnswer: "C",
        explanation: "We compare place values from left to right: both numbers have 6 hundred-thousands, 2 ten-thousands, and 4 thousands. In the hundreds place, the cabbage harvest has a 9, while the potato harvest has a 3. Since 9 > 3, then 624,930 > 624,390."
      }
    ]
  }
];
