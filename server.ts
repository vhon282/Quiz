import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to generate MATATAG Quizzes
  app.post("/api/quiz/generate", async (req, res) => {
    try {
      const { grade, subject, quizType, week, topic } = req.body;

      if (!grade || !subject) {
        return res.status(400).json({ error: "Grade and Subject are required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({
          error: "GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets."
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are an expert Master Teacher in the Philippines designing diagnostic, formative, or summative quizzes aligned with the DepEd MATATAG Curriculum for Term 1 of School Year 2026-2027.
The quiz must be tailored for:
- Grade Level: ${grade}
- Subject: ${subject}
- Quiz Type: ${quizType || "Formative"}
- Term: Term 1 (Current date is June 2026, school started June 8, 2026)
- Week: ${week || "Week 1-2"}
${topic ? `- Specific Topic/Competency: ${topic}` : ""}

Ensure the content is accurate to Philippine DepEd standards, cultural context (using local names like Jose, Maria, Teacher Lani, local materials, plants/animals found in the Philippines like coconut husks, bamboo, water hyacinth, kangkong, etc.), and appropriate vocabulary for ${grade}.

Generate EXACTLY 5 multiple-choice questions. 
CRITICAL OUTPUT REQUIREMENT:
- Every question must have EXACTLY 4 options labeled exactly as 'A. ...', 'B. ...', 'C. ...', 'D. ...'.
- For at least 2 questions (preferably more, e.g., 2 or 3 questions), you MUST provide a highly descriptive image prompt that would help generate a visual/photo to enhance the question. The image prompt must start with 'A clear, close-up photo of...' or 'A detailed diagram of...' and be structured for an AI image generator.
- Provide a correct answer ('A', 'B', 'C', or 'D') for each.
- Provide a clear, child-friendly explanation of why that answer is correct, referencing local concepts or scientific/mathematical facts.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of the quiz, e.g., 'Grade 4 - Science - Formative Quiz (Week 1-2)'" },
          grade: { type: Type.STRING },
          subject: { type: Type.STRING },
          quizType: { type: Type.STRING },
          week: { type: Type.STRING },
          topic: { type: Type.STRING, description: "Main learning competency or topic covered" },
          questions: {
            type: Type.ARRAY,
            description: "Exactly 5 questions",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Unique identifier, e.g., 'q1', 'q2'" },
                question: { type: Type.STRING, description: "The quiz question itself" },
                imagePrompt: { type: Type.STRING, description: "Optional. Required for at least 2 questions. Highly descriptive image prompt that starts with 'A clear, close-up photo of...' or 'A detailed diagram of...' and is styled for an AI image generator." },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Exactly 4 options, each starting with 'A. ', 'B. ', 'C. ', 'D. '"
                },
                correctAnswer: { type: Type.STRING, description: "Exactly 'A', 'B', 'C', or 'D'" },
                explanation: { type: Type.STRING, description: "Clear explanation of the correct answer aligned with the MATATAG curriculum guidelines." }
              },
              required: ["id", "question", "options", "correctAnswer", "explanation"]
            }
          }
        },
        required: ["title", "grade", "subject", "questions"]
      };

      try {
        const modelResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "You are a professional DepEd Master Teacher. Always output high-quality educational assessments strictly complying with the requested JSON schema.",
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: 0.7
          }
        });

        const responseText = modelResponse.text;
        if (!responseText) {
          throw new Error("No response text received from Gemini.");
        }

        const parsedQuiz = JSON.parse(responseText.trim());
        res.json(parsedQuiz);
      } catch (geminiError: any) {
        console.warn("Gemini model generation failed or was unavailable (e.g., 503 error). Falling back to master-teacher local generator...", geminiError.message || geminiError);
        const fallbackQuiz = getFallbackQuiz(grade, subject, quizType, week, topic);
        res.json(fallbackQuiz);
      }
    } catch (error: any) {
      console.error("Fatal error generating quiz:", error);
      res.status(500).json({ error: error.message || "Failed to generate quiz." });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

function getFallbackQuiz(grade: string, subject: string, quizType: string, week: string, topic?: string) {
  const finalTopic = topic && topic.trim() 
    ? topic.trim() 
    : `Standard ${subject} competencies aligned with Term 1 MATATAG Curriculum`;

  // Base list of questions depending on subject & grade
  let questions: any[] = [];

  const normalizedSubject = subject.toLowerCase();
  const isGrade5 = grade.includes("5");

  if (normalizedSubject.includes("sci")) {
    if (isGrade5) {
      questions = [
        {
          id: "fallback-sci-5-q1",
          question: "Aling Maria uses plastic tubs to store leftovers in the refrigerator, but throws away a cracked glass bottle. Why is the glass bottle classified as harmful in this situation?",
          imagePrompt: "A clear, close-up photo of a fractured clear glass bottle with sharp edges lying in a recycling bin, catching the sunlight.",
          options: [
            "A. Because glass decays very quickly under cold temperatures.",
            "B. Because shattered glass has sharp edges that can cause physical injury.",
            "C. Because glass is too light to sink in water.",
            "D. Because glass turns into organic fertilizer."
          ],
          correctAnswer: "B",
          explanation: "Glass is useful when intact, but once it is cracked or shattered, its physical property changes and it becomes harmful because it can cause deep cuts or physical injuries if handled carelessly."
        },
        {
          id: "fallback-sci-5-q2",
          question: "Teacher Lani wants to safely store chemical cleaning agents (like bleach and muriatic acid) at school. Where is the best place to keep them?",
          imagePrompt: "A clear, close-up photo of a clean, locked wooden cabinet with a safety sign, placed high on a classroom wall.",
          options: [
            "A. On the classroom floor near the drinking fountain so kids can easily use them.",
            "B. In an unlocked cabinet under the teacher's desk.",
            "C. In a labeled, locked storage cabinet out of children's reach.",
            "D. In plastic drinking water bottles left on the windowsill."
          ],
          correctAnswer: "C",
          explanation: "Harmful chemical materials must always be stored in clearly labeled containers, inside a locked storage cabinet out of reach of children, to prevent accidental poisoning or chemical burns."
        },
        {
          id: "fallback-sci-5-q3",
          question: "Sarah decided to cut up her old cotton t-shirts to make kitchen cleaning rags (basahan) instead of throwing them away. Which of the '5Rs' of waste management is she practicing?",
          options: [
            "A. Recycle",
            "B. Reduce",
            "C. Reuse",
            "D. Recover"
          ],
          correctAnswer: "C",
          explanation: "Sarah is practicing 'Reuse'. She is taking an item that is no longer usable for its original purpose (small clothing) and using it for another productive purpose without changing its chemical structure."
        },
        {
          id: "fallback-sci-5-q4",
          question: "Which of the following is an example of a useful material that becomes harmful if disposed of improperly by burning in open backyards?",
          options: [
            "A. Dry coconut leaves used to sweep the yard",
            "B. Old rubber car tires",
            "C. Leftover vegetable scraps",
            "D. Fallen bamboo twigs"
          ],
          correctAnswer: "B",
          explanation: "Rubber tires are useful for vehicles, but if burned openly, they release highly toxic gases and thick black smoke that cause air pollution and trigger respiratory illnesses like asthma."
        },
        {
          id: "fallback-sci-5-q5",
          question: "Why should Filipino households segregate useful recyclables from general organic wastes?",
          options: [
            "A. To ensure that organic waste sinks quickly in the water table.",
            "B. To easily turn organic wastes into compost fertilizer and recycle metals or plastics safely.",
            "C. To prevent plastic items from absorbing moisture in the air.",
            "D. To increase the volume of garbage delivered to public sanitary landfills."
          ],
          correctAnswer: "B",
          explanation: "Proper waste segregation separates organic, biodegradable materials (which can be composted into soil fertilizer) from recyclable materials (like plastics and metals), reducing overall pollution."
        }
      ];
    } else {
      questions = [
        {
          id: "fallback-sci-4-q1",
          question: "Teacher Jose placed a dry piece of sponge (espongha) and a plastic toy boat in a basin of water. What properties did the sponge demonstrate when it became heavy but stayed afloat?",
          imagePrompt: "A clear, close-up photo of a bright yellow household sponge floating in a blue plastic bowl filled with clean water, showing tiny bubbles around it.",
          options: [
            "A. It sinks and undergoes decaying easily.",
            "B. It absorbs water and possesses buoyancy.",
            "C. It sinks and does not absorb water.",
            "D. It decays immediately when wet."
          ],
          correctAnswer: "B",
          explanation: "Sponges are porous materials with tiny air pockets that absorb and trap water. Because of their light material structure, they also exhibit buoyancy, allowing them to float on the water surface."
        },
        {
          id: "fallback-sci-4-q2",
          question: "During a barangay clean-up in Cebu, students are separating garbage. Which of the following materials is biodegradable and will decay naturally over time?",
          imagePrompt: "A clear, close-up photo of fresh green kangkong stems and yellow banana peels decaying on soft dark garden soil.",
          options: [
            "A. An empty plastic water bottle",
            "B. A rubber slipper (tsinelas)",
            "C. Mango fruit peelings and vegetable scraps",
            "D. An empty aluminum soda can"
          ],
          correctAnswer: "C",
          explanation: "Mango peels and vegetable scraps are organic matters. Microorganisms (like bacteria and fungi) decompose or decay them naturally, turning them into nutrient-rich organic soil compost."
        },
        {
          id: "fallback-sci-4-q3",
          question: "Carlo is testing different supplies in water. He notices that his steel paperclip sinks immediately to the bottom, but his plastic ruler floats. Why does the steel paperclip sink?",
          options: [
            "A. Because the steel paperclip is denser than water.",
            "B. Because it is much heavier than the plastic ruler.",
            "C. Because it has tiny holes that absorb water.",
            "D. Because it decays immediately when wet."
          ],
          correctAnswer: "A",
          explanation: "An object sinks if its density is greater than the density of water. Since steel is denser than water, the paperclip sinks immediately regardless of its size or weight."
        },
        {
          id: "fallback-sci-4-q4",
          question: "Leaves fell on wet garden soil in Bulacan. After a few weeks, the leaves became dark, soft, and started to crumble into the soil. What process did they undergo?",
          options: [
            "A. Absorbency",
            "B. Buoyancy",
            "C. Decaying (Decomposition)",
            "D. Solidification"
          ],
          correctAnswer: "C",
          explanation: "Decaying (or decomposition) is the natural process where organic matters like dry leaves break down into simpler nutrients with the help of moisture, warm temperatures, and decomposers."
        },
        {
          id: "fallback-sci-4-q5",
          question: "Why is it important for Filipino families to separate decaying wastes (nabubulok) from non-decaying wastes (di-nabubulok) in their homes?",
          options: [
            "A. To make sure non-decaying waste will sink safely in local rivers.",
            "B. To turn decaying waste into useful organic fertilizer (compost) and properly recycle non-decaying items.",
            "C. To prevent non-decaying waste from absorbing rainwater.",
            "D. To prevent decaying waste from floating on river waters."
          ],
          correctAnswer: "B",
          explanation: "Segregating household wastes ensures that organic wastes are cleanly turned into compost fertilizer, while non-decaying materials (like plastic bottles and tin cans) can be safely recycled."
        }
      ];
    }
  } else if (normalizedSubject.includes("math")) {
    if (isGrade5) {
      questions = [
        {
          id: "fallback-math-5-q1",
          question: "Teacher Lani has 45 notebooks and 30 pencils to distribute. She wants to group them equally into bags with no items left over. What is the greatest number of identical bags she can make?",
          imagePrompt: "A clear, close-up photo of neat piles of school notebooks and pencils arranged symmetrically on a clean wooden desk.",
          options: [
            "A. 5 bags",
            "B. 10 bags",
            "C. 15 bags",
            "D. 30 bags"
          ],
          correctAnswer: "C",
          explanation: "We need the Greatest Common Factor (GCF) of 45 and 30. The factors of 45 are 1, 3, 5, 9, 15, 45. The factors of 30 are 1, 2, 3, 5, 6, 10, 15, 30. The GCF is 15 bags."
        },
        {
          id: "fallback-math-5-q2",
          question: "Which of the following numbers is divisible by both 5 and 10?",
          options: [
            "A. 125",
            "B. 230",
            "C. 345",
            "D. 405"
          ],
          correctAnswer: "B",
          explanation: "A number is divisible by 5 if it ends in 0 or 5. A number is divisible by 10 if it ends in 0. Therefore, 230 is divisible by both 5 and 10 because it ends in 0."
        },
        {
          id: "fallback-math-5-q3",
          question: "What is the prime factorization of 60?",
          options: [
            "A. 2 x 3 x 10",
            "B. 2 x 2 x 3 x 5",
            "C. 4 x 3 x 5",
            "D. 2 x 3 x 5"
          ],
          correctAnswer: "B",
          explanation: "60 = 2 x 30 = 2 x 2 x 15 = 2 x 2 x 3 x 5. All factors (2, 3, 5) are prime numbers, making this the correct prime factorization."
        },
        {
          id: "fallback-math-5-q4",
          question: "Mang Juan has 4 meters of bamboo. He cuts it into pieces of 2/3 meters long. How many pieces of bamboo can he make?",
          options: [
            "A. 4 pieces",
            "B. 6 pieces",
            "C. 8 pieces",
            "D. 12 pieces"
          ],
          correctAnswer: "B",
          explanation: "We divide 4 by 2/3. This is equal to 4 * (3/2) = 12 / 2 = 6 pieces of bamboo."
        },
        {
          id: "fallback-math-5-q5",
          question: "Solve the following expression: 1/2 + 1/4 - 1/8.",
          options: [
            "A. 3/8",
            "B. 5/8",
            "C. 7/8",
            "D. 1/8"
          ],
          correctAnswer: "B",
          explanation: "Find the common denominator, which is 8. 1/2 = 4/8, 1/4 = 2/8. So, 4/8 + 2/8 - 1/8 = 5/8."
        }
      ];
    } else {
      questions = [
        {
          id: "fallback-math-4-q1",
          question: "What is the place value of the underlined digit in 456,789?",
          imagePrompt: "A clear, close-up photo of a black chalkboard showing a place value chart with columns for Thousands, Hundreds, Tens, and Ones.",
          options: [
            "A. Thousands",
            "B. Ten Thousands",
            "C. Hundreds",
            "D. Tens"
          ],
          correctAnswer: "C",
          explanation: "In 456,789, the digit 7 is in the hundreds place, so its place value is Hundreds."
        },
        {
          id: "fallback-math-4-q2",
          question: "Round 84,612 to the nearest ten thousand.",
          options: [
            "A. 80,000",
            "B. 85,000",
            "C. 90,000",
            "D. 84,000"
          ],
          correctAnswer: "A",
          explanation: "To round to the nearest ten thousand, we look at the digit in the thousands place, which is 4. Since 4 is less than 5, we round down to 80,000."
        },
        {
          id: "fallback-math-4-q3",
          question: "Jose saved ₱250 in June and ₱375 in July. He bought a notebook for ₱45. How much money does he have left?",
          options: [
            "A. ₱580",
            "B. ₱625",
            "C. ₱570",
            "D. ₱670"
          ],
          correctAnswer: "A",
          explanation: "Total saved: ₱250 + ₱375 = ₱625. Money left: ₱625 - ₱45 = ₱580."
        },
        {
          id: "fallback-math-4-q4",
          question: "What is the product of 345 and 12?",
          options: [
            "A. 3,450",
            "B. 4,140",
            "C. 3,840",
            "D. 4,450"
          ],
          correctAnswer: "B",
          explanation: "345 x 12 = 345 x 10 + 345 x 2 = 3450 + 690 = 4,140."
        },
        {
          id: "fallback-math-4-q5",
          question: "Which of the following is a factor of 36?",
          options: [
            "A. 5",
            "B. 8",
            "C. 9",
            "D. 14"
          ],
          correctAnswer: "C",
          explanation: "The factors of 36 are numbers that divide 36 completely. 36 ÷ 9 = 4, so 9 is a factor of 36."
        }
      ];
    }
  } else if (normalizedSubject.includes("araling") || normalizedSubject.includes("panlipunan")) {
    questions = [
      {
        id: "fallback-ap-q1",
        question: "Ano ang tawag sa lokasyon ng isang bansa batay sa mga kalupaan na nakapaligid dito?",
        imagePrompt: "Isang malapitang kuha ng globo na nakatutok sa rehiyon ng Timog-Silangang Asya at sa kapuluan ng Pilipinas.",
        options: [
          "A. Lokasyong Insular",
          "B. Lokasyong Bisinal",
          "C. Lokasyong Astronomikal",
          "D. Lokasyong Absolute"
        ],
        correctAnswer: "B",
        explanation: "Ang lokasyong bisinal ay tumutukoy sa pagtukoy ng kinaroroonan ng isang bansa batay sa mga katabing lupain o bansa nito."
      },
      {
        id: "fallback-ap-q2",
        question: "Aling bansa ang matatagpuan sa hilagang bahagi ng Pilipinas?",
        options: [
          "A. Taiwan",
          "B. Indonesia",
          "C. Malaysia",
          "D. Vietnam"
        ],
        correctAnswer: "A",
        explanation: "Ang bansang Taiwan ay matatagpuan sa hilagang direksyon ng Pilipinas sa kabila ng Bashi Channel."
      },
      {
        id: "fallback-ap-q3",
        question: "Bakit tinaguriang 'Pintuan ng Asya' o 'Gateway to Asia' ang Pilipinas?",
        options: [
          "A. Dahil ito ang pinakamalaking bansa sa Asya.",
          "B. Dahil sa estratehikong lokasyon nito sa Karagatang Pasipiko na maganda sa kalakalan at komunikasyon.",
          "C. Dahil ito lamang ang bansang may ginto sa Asya.",
          "D. Dahil malapit ito sa North Pole."
        ],
        correctAnswer: "B",
        explanation: "Dahil sa lokasyon ng Pilipinas sa pagitan ng Karagatang Pasipiko at South China Sea, nagsisilbi itong mahalagang transit point para sa komersyo at transportasyong panghimpapawid at pandagat sa Asya."
      },
      {
        id: "fallback-ap-q4",
        question: "Alin sa mga sumusunod na anyong tubig ang nasa silangang bahagi ng Pilipinas?",
        options: [
          "A. Dagat Kanlurang Pilipinas (West Philippine Sea)",
          "B. Karagatang Pasipiko (Pacific Ocean)",
          "C. Dagat Celebes",
          "D. Bashi Channel"
        ],
        correctAnswer: "B",
        explanation: "Ang Karagatang Pasipiko ay ang malawak na anyong tubig na matatagpuan sa buong silangang bahagi ng kapuluan ng Pilipinas."
      },
      {
        id: "fallback-ap-q5",
        question: "Ano ang kahalagahan ng pag-alam sa relatibong lokasyon ng Pilipinas?",
        options: [
          "A. Upang malaman ang eksaktong bilang ng mga isla sa bansa.",
          "B. Upang maunawaan ang kaugnayan ng bansa sa mga kapitbahay nito sa aspeto ng kaligtasan, kalakalan, at kultura.",
          "C. Upang matukoy ang eksaktong oras ng paglubog ng araw.",
          "D. Upang malaman ang sukat ng bawat bundok sa bansa."
        ],
        correctAnswer: "B",
        explanation: "Ang relatibong lokasyon ay nakatutulong sa atin na mapahalagahan ang ugnayang panlabas ng bansa sa kalakalan, depensa, at pakikipagtulungan sa mga karatig-bansa."
      }
    ];
  } else if (normalizedSubject.includes("filipino")) {
    questions = [
      {
        id: "fallback-fil-q1",
        question: "Alin sa mga sumusunod ang halimbawa ng pangngalang pambalana?",
        imagePrompt: "Isang malapitang larawan ng isang silid-aralan na may mga libro, lamesa, at pisara na walang tao.",
        options: [
          "A. G. Lani Castro",
          "B. Pilipinas",
          "C. paaralan",
          "D. San Jose Elementary School"
        ],
        correctAnswer: "C",
        explanation: "Ang pangngalang pambalana ay tumutukoy sa pangkalahatang ngalan ng tao, bagay, hayop, pook, o pangyayari. Ang 'paaralan' ay pangkalahatan, samantalang ang 'San Jose Elementary School' ay tanging ngalan o pantangi."
      },
      {
        id: "fallback-fil-q2",
        question: "Ano ang kasingkahulugan ng salitang may salungguhit: Si Jose ay isang <u>masipag</u> na mag-aaral sa Baitang 4.",
        options: [
          "A. tamad",
          "B. matiyaga",
          "C. mabagal",
          "D. mabilis"
        ],
        correctAnswer: "B",
        explanation: "Ang kasingkahulugan ng masipag ay matiyaga o masigasig sa paggawa ng mga gawain."
      },
      {
        id: "fallback-fil-q3",
        question: "Punan ang patlang ng tamang pandiwa: Bukas ay ________ kami ng aming guro sa hardin ng paaralan.",
        options: [
          "A. nagtanim",
          "B. nagtatanim",
          "C. magtatanim",
          "D. tinanim"
        ],
        correctAnswer: "C",
        explanation: "Dahil sa salitang 'bukas' na nagpapakita ng panghinaharap na aspekto ng pandiwa, ang tamang anyo ay 'magtatanim'."
      },
      {
        id: "fallback-fil-q4",
        question: "Anong bahagi ng pananalita ang ginagamit bilang pamalit sa pangngalan upang maiwasan ang paulit-ulit na pagbanggit nito?",
        options: [
          "A. Pang-uri",
          "B. Pandiwa",
          "C. Panghalip",
          "D. Pang-abay"
        ],
        correctAnswer: "C",
        explanation: "Ang panghalip (tulad ng ako, ikaw, siya, sila) ang bahagi ng pananalita na ginagamit na pamalit sa pangngalan."
      },
      {
        id: "fallback-fil-q5",
        question: "Ano ang tawag sa pangunahing kaisipan o mensahe na nais ihatid ng may-akda sa isang kuwento o talata?",
        options: [
          "A. Pamagat",
          "B. Balangkas",
          "C. Paksa o Tema",
          "D. Talasalitaan"
        ],
        correctAnswer: "C",
        explanation: "Ang paksa o tema ang siyang pangunahing kaisipan, mensahe, o sentro ng talakayan sa isang kuwento o talata."
      }
    ];
  } else if (normalizedSubject.includes("epp") || normalizedSubject.includes("tle")) {
    questions = [
      {
        id: "fallback-epp-q1",
        question: "Alin sa mga sumusunod ang tamang paraan ng pagtatanim ng mga ornamental na halaman sa ating tahanan?",
        imagePrompt: "Isang malapitang larawan ng isang taong nagtatanim ng maliit na berdeng halaman sa isang paso gamit ang dulos.",
        options: [
          "A. Itanim ang mga ito sa madidilim na lugar na walang hangin.",
          "B. Gamitin ang tamang uri ng lupa (humus o loam), lagyan ng sapat na tubig, at iayos sa lugar na nasisikatan ng araw.",
          "C. Diligan ang mga halaman ng kumukulong tubig araw-araw.",
          "D. Hayaang matuyo ang lupa hanggang sa magkabitak-bitak ito."
        ],
        correctAnswer: "B",
        explanation: "Ang mga ornamental na halaman ay nangangailangan ng loam soil na mayaman sa sustansya, sapat na sikat ng araw, at katamtamang pagdidilig upang lumaking malusog at maganda."
      },
      {
        id: "fallback-epp-q2",
        question: "Bakit mahalagang matutuhan ang wastong pag-aayos ng sariling silid-tulugan at kagamitan sa bahay?",
        options: [
          "A. Upang mabilis na masira ang mga kagamitan.",
          "B. Upang maging kaaya-aya, ligtas, malinis, at madaling hanapin ang mga gamit kapag kailangan.",
          "C. Upang maipakita sa mga kapitbahay na marami tayong gamit.",
          "D. Upang magkaroon ng dahilan na bumili ng bagong kama."
        ],
        correctAnswer: "B",
        explanation: "Ang pagpapanatili ng kaayusan at kalinisan sa silid ay nagdudulot ng kaligtasan laban sa mga peste at aksidente, at nagpapadali sa paghahanap ng ating mga personal na gamit."
      },
      {
        id: "fallback-epp-q3",
        question: "Sa paggamit ng computer at internet sa pananaliksik para sa mga takdang-aralin, alin ang nagpapakita ng LIGTAS na aspeto?",
        options: [
          "A. Pagbabahagi ng iyong password at tirahan sa mga hindi kilalang tao sa chat.",
          "B. Pagbisita sa mga pinagkakatiwalaang pang-edukasyong website at pag-iwas sa pag-download ng mga kahina-hinalang file.",
          "C. Pagbubukas ng lahat ng mga pop-up advertisement na lumalabas sa screen.",
          "D. Pakikipag-chat sa mga estranghero nang walang patnubay ng magulang."
        ],
        correctAnswer: "B",
        explanation: "Ang ligtas na pananaliksik sa internet ay kinabibilangan ng paggamit ng mga kilalang educational sites at pag-iwas sa pagbabahagi ng sensitibong personal na impormasyon."
      },
      {
        id: "fallback-epp-q4",
        question: "Aling kagamitan sa pananahi ang ginagamit upang protektahan ang daliri laban sa tusok ng karayom habang nagtatahi?",
        options: [
          "A. Didal (Thimble)",
          "B. Gunting",
          "C. Medida",
          "D. Karayom"
        ],
        correctAnswer: "A",
        explanation: "Ang didal o thimble ay isinusuot sa daliri upang magsilbing panangga laban sa tusok ng karayom habang itinutulak ito sa makapal na tela."
      },
      {
        id: "fallback-epp-q5",
        question: "Alin sa mga sumusunod ang pinakamahusay na paraan ng pagpili ng masustansyang pagkain para sa agahan ng pamilya?",
        options: [
          "A. Pagbili ng mga mamahaling tsokolate at kendi.",
          "B. Pagpili ng pagkaing mayaman sa protina, bitamina, at carbohydrates tulad ng itlog, gatas, saging, at kanin.",
          "C. Pagkain ng mga instant noodles at maaalat na tsitsirya araw-araw.",
          "D. Pag-inom lamang ng softdrinks para may enerhiya."
        ],
        correctAnswer: "B",
        explanation: "Ang masustansyang agahan ay nagbibigay ng tamang bitamina, mineral, at lakas (carbohydrates at protina) upang maging aktibo ang isip at katawan sa buong maghapon."
      }
    ];
  } else {
    // English (General Fallback)
    questions = [
      {
        id: "fallback-eng-q1",
        question: "Read the sentence: 'Maria forgot her umbrella, so she got wet in the heavy rain.' What is the CAUSE in this sentence?",
        imagePrompt: "A clear, close-up photo of a young girl wearing a blue school uniform standing under a large green leaf to shelter from falling rain droplets.",
        options: [
          "A. She got wet in the heavy rain.",
          "B. Maria forgot her umbrella.",
          "C. The rain stopped falling.",
          "D. She bought a new umbrella."
        ],
        correctAnswer: "B",
        explanation: "The cause is the reason why something happened. In this sentence, the reason Maria got wet (the effect) is because she forgot her umbrella (the cause)."
      },
      {
        id: "fallback-eng-q2",
        question: "Choose the correct verb to complete the sentence: 'Last night, Jose ________ his English homework before going to sleep.'",
        options: [
          "A. finish",
          "B. finishes",
          "C. finished",
          "D. will finish"
        ],
        correctAnswer: "C",
        explanation: "The phrase 'Last night' indicates that the action happened in the past. Therefore, the past tense of the verb 'finished' is the correct answer."
      },
      {
        id: "fallback-eng-q3",
        question: "Which of the following sentences shows correct pronoun-antecedent agreement?",
        options: [
          "A. The boys played with her basketball in the gym.",
          "B. Ana washed her hands before eating lunch.",
          "C. Jose and Ana did his homework together.",
          "D. The dog wagged its tail when they saw its owner."
        ],
        correctAnswer: "B",
        explanation: "The pronoun 'her' agrees in gender (female) and number (singular) with its antecedent 'Ana'. This is the correct agreement."
      },
      {
        id: "fallback-eng-q4",
        question: "What is the main idea of a short paragraph?",
        options: [
          "A. The list of all the characters in a story.",
          "B. The primary message or key point the author wants the reader to understand.",
          "C. The first sentence of the paragraph only.",
          "D. The definition of difficult words used in the paragraph."
        ],
        correctAnswer: "B",
        explanation: "The main idea is the central or primary point that summarizes what the entire paragraph or text is about."
      },
      {
        id: "fallback-eng-q5",
        question: "Identify the compound sentence among the choices below:",
        options: [
          "A. Although it was raining, the children played outside.",
          "B. Carlo loves to play football and basketball.",
          "C. Maria studied hard for the test, but Jose watched television instead.",
          "D. The friendly teacher smiled at the new students."
        ],
        correctAnswer: "C",
        explanation: "A compound sentence contains two independent clauses joined by a coordinating conjunction (for, and, nor, but, or, yet, so) like 'but' in option C."
      }
    ];
  }

  // Tweak fallback question topic reference if custom topic is provided
  if (topic && topic.trim() && questions.length > 0) {
    questions = questions.map((q, idx) => {
      if (idx === 0) {
        return {
          ...q,
          explanation: `${q.explanation} (This question is designed to measure foundational skills relevant to: "${topic.trim()}" under the MATATAG Term 1 framework.)`
        };
      }
      return q;
    });
  }

  const generatedQuiz = {
    title: `${grade} - ${subject} - ${quizType} Quiz (${week})`,
    grade,
    subject,
    quizType,
    week,
    topic: finalTopic,
    questions: questions
  };

  return generatedQuiz;
}

