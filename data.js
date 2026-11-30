/* ======================================================================
 *  StudyPath AI — Multi-Chapter CBSE Class 10 Dataset (data.js)
 *
 *  Chapters:
 *    1. Chemical Reactions and Equations (Chemistry)
 *    2. Light – Reflection and Refraction (Physics)
 *    3. Life Processes (Biology)
 *
 *  CHUNK RULES:
 *    yearsAppeared >= 8  →  A  (Must Do)
 *    yearsAppeared 5–7   →  B  (Should Do)
 *    yearsAppeared < 5   →  C  (Nice to Have)
 * ====================================================================== */

const STUDENT_NAME  = "Your Name";
const STUDENT_CLASS = "10";
const SCHOOL_NAME   = "Your School Name";

const CHAPTERS = [
  /* ═══════════════════════════════════════════════════════════════════
     CHAPTER 1: Chemical Reactions and Equations (Chemistry)
     ═══════════════════════════════════════════════════════════════════ */
  {
    id: "chem-reactions",
    name: "Chemical Reactions and Equations",
    subject: "Chemistry",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    topics: [
      {
        id: 1,
        name: "Balancing Chemical Equations",
        yearsAppeared: 10,
        averageMarks: 5,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Balance: Fe + H₂O → Fe₃O₄ + H₂ and identify oxidized substance.",
          "State the Law of Conservation of Mass applicable to chemical equations.",
          "Write balanced equation: Lead nitrate heated gives lead oxide, nitrogen dioxide and oxygen."
        ],
        sampleQA: [
          {
            q: "Write a balanced equation: Fe(s) + H₂O(g) → Fe₃O₄(s) + H₂(g).",
            a: "3Fe + 4H₂O → Fe₃O₄ + 4H₂. Iron is oxidized to Fe₃O₄, water acts as the oxidizing agent.",
            years: "CBSE 2024, 2022, 2018"
          },
          {
            q: "Why must a chemical equation be balanced?",
            a: "According to the Law of Conservation of Mass, atoms are neither created nor destroyed. The total mass of reactants must equal the total mass of products.",
            years: "CBSE 2023, 2019"
          }
        ]
      },
      {
        id: 2,
        name: "Decomposition Reactions",
        yearsAppeared: 9,
        averageMarks: 4,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:false, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Differentiate thermal, electrolytic, and photolytic decomposition with equations.",
          "What happens when Ferrous sulphate crystals are heated? State observation.",
          "Why is silver chloride kept in dark colored bottles?"
        ],
        sampleQA: [
          {
            q: "What change in colour is observed when green ferrous sulphate crystals are heated?",
            a: "Green crystals (FeSO₄·7H₂O) lose water of crystallization turning white, then decompose to reddish-brown Fe₂O₃ with pungent SO₂ and SO₃ gases.",
            years: "CBSE 2024, 2020, 2017"
          },
          {
            q: "Give an example of photolytic decomposition used in black and white photography.",
            a: "2AgCl(s) (White) ⎯(Sunlight)→ 2Ag(s) (Grey) + Cl₂(g).",
            years: "CBSE 2023, 2019"
          }
        ]
      },
      {
        id: 3,
        name: "Combination Reactions",
        yearsAppeared: 9,
        averageMarks: 2.5,
        studyTimeHours: 1,
        yearGrid: { 2015:true, 2016:true, 2017:false, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "What happens when quicklime reacts vigorously with water? Write equation and state type.",
          "Write the reaction used for white-washing walls and explain why walls shine after 2-3 days."
        ],
        sampleQA: [
          {
            q: "Explain why white-washed walls develop a shiny finish after 2 to 3 days.",
            a: "Ca(OH)₂ applied on walls reacts slowly with CO₂ in air to form a thin shiny layer of calcium carbonate (CaCO₃) + H₂O.",
            years: "CBSE 2023, 2021, 2016"
          }
        ]
      },
      {
        id: 4,
        name: "Displacement Reactions",
        yearsAppeared: 8,
        averageMarks: 2,
        studyTimeHours: 1,
        yearGrid: { 2015:true, 2016:false, 2017:true, 2018:true, 2019:true, 2020:false, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Iron nails dipped in copper sulphate solution: explain the colour changes.",
          "Explain reactivity series role in single displacement."
        ],
        sampleQA: [
          {
            q: "Why does the blue colour of copper sulphate fade when zinc granule is added?",
            a: "Zinc is more reactive than copper; it displaces copper to form colorless zinc sulphate (ZnSO₄) and reddish-brown copper deposit.",
            years: "CBSE 2024, 2022"
          }
        ]
      },
      {
        id: 5,
        name: "Double Displacement & Precipitation",
        yearsAppeared: 8,
        averageMarks: 2,
        studyTimeHours: 1,
        yearGrid: { 2015:false, 2016:true, 2017:true, 2018:true, 2019:false, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Define precipitation reaction with example: Sodium sulphate + Barium chloride.",
          "Identify insoluble substance formed in Pb(NO₃)₂ + KI."
        ],
        sampleQA: [
          {
            q: "What is observed when barium chloride solution is added to sodium sulphate solution?",
            a: "A white precipitate of barium sulphate (BaSO₄) is formed instantly via mutual exchange of ions: Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl.",
            years: "CBSE 2024, 2020, 2017"
          }
        ]
      },
      {
        id: 6,
        name: "Oxidation and Reduction (Redox)",
        yearsAppeared: 7,
        averageMarks: 2,
        studyTimeHours: 1.5,
        yearGrid: { 2015:false, 2016:true, 2017:false, 2018:true, 2019:true, 2020:true, 2021:false, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "In CuO + H₂ → Cu + H₂O, identify substance oxidized, reduced, oxidizing agent, reducing agent."
        ],
        sampleQA: [
          {
            q: "Identify oxidizing and reducing agents in MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂.",
            a: "MnO₂ is the oxidizing agent (itself reduced to MnCl₂); HCl is the reducing agent (oxidized to Cl₂).",
            years: "CBSE 2023, 2018"
          }
        ]
      },
      {
        id: 7,
        name: "Exothermic & Endothermic Reactions",
        yearsAppeared: 6,
        averageMarks: 1.5,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:false, 2017:true, 2018:true, 2019:false, 2020:true, 2021:true, 2022:false, 2023:true, 2024:true },
        sampleQuestions: ["Why is respiration considered an exothermic reaction? Write the equation."],
        sampleQA: [
          {
            q: "Why is glucose breakdown in respiration exothermic?",
            a: "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy. Energy is released in the form of ATP during cellular oxidation.",
            years: "CBSE 2022, 2019"
          }
        ]
      },
      {
        id: 8,
        name: "Corrosion and Prevention",
        yearsAppeared: 5,
        averageMarks: 1,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:true, 2017:false, 2018:true, 2019:false, 2020:true, 2021:false, 2022:true, 2023:false, 2024:true },
        sampleQuestions: ["What are conditions for rusting? Name two methods to prevent it."],
        sampleQA: [
          {
            q: "Name the coating formed on silver and copper upon prolonged exposure to air.",
            a: "Silver forms black Ag₂S (silver sulphide); copper forms a green coating of basic copper carbonate CuCO₃·Cu(OH)₂.",
            years: "CBSE 2023, 2016"
          }
        ]
      },
      {
        id: 9,
        name: "Rancidity",
        yearsAppeared: 4,
        averageMarks: 1,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:false, 2017:false, 2018:true, 2019:false, 2020:true, 2021:false, 2022:false, 2023:true, 2024:true },
        sampleQuestions: ["Why are potato chip bags flushed with nitrogen gas?"],
        sampleQA: [
          {
            q: "What is rancidity and how is it prevented in packaged snacks?",
            a: "Oxidation of fats and oils causing foul smell and taste. Prevented by flushing unreactive Nitrogen gas or adding antioxidants.",
            years: "CBSE 2024, 2020"
          }
        ]
      },
      {
        id: 10,
        name: "Effects of Oxidation in Everyday Life",
        yearsAppeared: 3,
        averageMarks: 0.5,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:false, 2017:false, 2018:false, 2019:true, 2020:false, 2021:false, 2022:true, 2023:false, 2024:true },
        sampleQuestions: ["State two daily life phenomena caused by aerial oxidation."],
        sampleQA: [
          {
            q: "How does aerial oxidation affect cut fruits like apples?",
            a: "Polyphenol oxidases in apples react with atmospheric oxygen, creating brownish melanin pigments.",
            years: "CBSE 2022"
          }
        ]
      }
    ]
  },

  /* ═══════════════════════════════════════════════════════════════════
     CHAPTER 2: Light – Reflection and Refraction (Physics)
     ═══════════════════════════════════════════════════════════════════ */
  {
    id: "light-physics",
    name: "Light – Reflection and Refraction",
    subject: "Physics",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    topics: [
      {
        id: 101,
        name: "Ray Diagrams for Concave & Convex Mirrors",
        yearsAppeared: 10,
        averageMarks: 4.5,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Draw ray diagram when object is between F and C of a concave mirror.",
          "Why is a convex mirror preferred as a rear-view mirror in vehicles?"
        ],
        sampleQA: [
          {
            q: "Draw ray diagram for an object placed between focus F and pole P of concave mirror. State nature.",
            a: "Virtual, erect, and magnified image formed behind the mirror. Used in dentist mirrors and shaving mirrors.",
            years: "CBSE 2024, 2022, 2020"
          }
        ]
      },
      {
        id: 102,
        name: "Mirror Formula, Lens Formula & Numericals",
        yearsAppeared: 9,
        averageMarks: 4,
        studyTimeHours: 2.5,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:false, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "A convex lens of focal length 20 cm forms a real image at 40 cm. Find object distance and magnification.",
          "State Cartesian sign conventions for spherical mirrors."
        ],
        sampleQA: [
          {
            q: "State the Cartesian sign convention for focal length of concave and convex mirrors.",
            a: "Concave mirror focal length is always NEGATIVE (-f); Convex mirror focal length is always POSITIVE (+f).",
            years: "CBSE 2024, 2023, 2021"
          }
        ]
      },
      {
        id: 103,
        name: "Refraction & Snell's Law",
        yearsAppeared: 8,
        averageMarks: 3,
        studyTimeHours: 1.5,
        yearGrid: { 2015:true, 2016:false, 2017:true, 2018:true, 2019:true, 2020:true, 2021:false, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "State laws of refraction of light. Express Snell's law in formula.",
          "Trace path of light ray through rectangular glass slab. Define lateral displacement."
        ],
        sampleQA: [
          {
            q: "Define absolute refractive index of a medium.",
            a: "n = c / v (Speed of light in vacuum divided by speed of light in medium). It is unitless and always >= 1.",
            years: "CBSE 2023, 2019"
          }
        ]
      },
      {
        id: 104,
        name: "Power of a Lens & Combination",
        yearsAppeared: 8,
        averageMarks: 2.5,
        studyTimeHours: 1,
        yearGrid: { 2015:false, 2016:true, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:false, 2023:true, 2024:true },
        sampleQuestions: [
          "Define 1 Dioptre of power of a lens.",
          "A doctor prescribes a corrective lens of power -2.5 D. Find its focal length and type."
        ],
        sampleQA: [
          {
            q: "A lens has focal length f = -50 cm. Find its power and nature.",
            a: "f = -0.5 m. Power P = 1 / f = 1 / (-0.5) = -2.0 Dioptres (D). Negative power means it is a CONCAVE (diverging) lens.",
            years: "CBSE 2024, 2022"
          }
        ]
      },
      {
        id: 105,
        name: "Ray Diagrams for Convex & Concave Lenses",
        yearsAppeared: 7,
        averageMarks: 3,
        studyTimeHours: 1.5,
        yearGrid: { 2015:true, 2016:false, 2017:true, 2018:true, 2019:false, 2020:true, 2021:true, 2022:true, 2023:false, 2024:true },
        sampleQuestions: [
          "Draw image formation by a convex lens when object is at 2F1."
        ],
        sampleQA: [
          {
            q: "Where should an object be placed in front of convex lens to get real image of same size?",
            a: "At 2F₁ (twice the focal length / center of curvature). Image forms at 2F₂: real, inverted, same size.",
            years: "CBSE 2023, 2018"
          }
        ]
      },
      {
        id: 106,
        name: "Magnification in Mirrors & Lenses",
        yearsAppeared: 6,
        averageMarks: 1.5,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:true, 2017:false, 2018:true, 2019:true, 2020:false, 2021:true, 2022:true, 2023:false, 2024:true },
        sampleQuestions: ["What does magnification m = -1 signify?"],
        sampleQA: [
          {
            q: "What does m = -1 for a spherical mirror indicate?",
            a: "Negative sign indicates real and inverted image; magnitude 1 indicates image is of same size as object.",
            years: "CBSE 2024, 2020"
          }
        ]
      },
      {
        id: 107,
        name: "Refraction through Glass Prism",
        yearsAppeared: 5,
        averageMarks: 2,
        studyTimeHours: 1,
        yearGrid: { 2015:false, 2016:false, 2017:true, 2018:false, 2019:true, 2020:true, 2021:false, 2022:true, 2023:true, 2024:false },
        sampleQuestions: ["Label angle of incidence, emergence, and deviation in a triangular prism."],
        sampleQA: [
          {
            q: "Define Angle of Deviation (D) in a glass prism.",
            a: "The angle between the incident ray produced forward and emergent ray produced backward.",
            years: "CBSE 2022, 2017"
          }
        ]
      },
      {
        id: 108,
        name: "Optical Density vs Mass Density",
        yearsAppeared: 4,
        averageMarks: 1,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:true, 2017:false, 2018:false, 2019:false, 2020:true, 2021:false, 2022:false, 2023:true, 2024:true },
        sampleQuestions: ["Kerosene has higher refractive index than water but floats on water. Explain."],
        sampleQA: [
          {
            q: "Why is kerosene optically denser than water even though its mass density is less?",
            a: "Optical density depends on speed of light (refractive index), not mass per unit volume. Light travels slower in kerosene than in water.",
            years: "CBSE 2023, 2016"
          }
        ]
      }
    ]
  },

  /* ═══════════════════════════════════════════════════════════════════
     CHAPTER 3: Life Processes (Biology)
     ═══════════════════════════════════════════════════════════════════ */
  {
    id: "life-processes",
    name: "Life Processes",
    subject: "Biology",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    topics: [
      {
        id: 201,
        name: "Human Excretory System & Nephron Function",
        yearsAppeared: 10,
        averageMarks: 5,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Draw structure of a nephron and explain urine formation (filtration, reabsorption, secretion).",
          "What is the principle behind dialysis (artificial kidney)?"
        ],
        sampleQA: [
          {
            q: "Describe the three steps of urine formation in human nephrons.",
            a: "1. Glomerular Filtration: Blood filtered under pressure in Bowman's capsule. 2. Tubular Selective Reabsorption: Glucose, amino acids, salts and water reabsorbed. 3. Tubular Secretion: Extra waste secreted into collecting duct.",
            years: "CBSE 2024, 2023, 2021, 2017"
          }
        ]
      },
      {
        id: 202,
        name: "Double Circulation & Heart Anatomy",
        yearsAppeared: 9,
        averageMarks: 4,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:true, 2019:true, 2020:false, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Explain why double circulation is necessary in birds and mammals.",
          "Differentiate arteries, veins, and capillaries with valve locations."
        ],
        sampleQA: [
          {
            q: "Why is separation of oxygenated and deoxygenated blood useful in human heart?",
            a: "Prevents mixing of blood, ensuring highly efficient oxygen delivery to meet high energy needs for maintaining constant body temperature (warm-blooded).",
            years: "CBSE 2024, 2022, 2019"
          }
        ]
      },
      {
        id: 203,
        name: "Human Alimentary Canal & Enzymes",
        yearsAppeared: 9,
        averageMarks: 4,
        studyTimeHours: 2,
        yearGrid: { 2015:true, 2016:false, 2017:true, 2018:true, 2019:true, 2020:true, 2021:true, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Role of hydrochloric acid, pepsin, and mucus in human stomach.",
          "How is small intestine designed to maximize absorption of digested food?"
        ],
        sampleQA: [
          {
            q: "Mention functions of bile juice secreted by liver.",
            a: "1. Makes acidic chyme alkaline for pancreatic enzymes. 2. Emulsifies large fat globules into smaller droplets.",
            years: "CBSE 2023, 2020, 2018"
          }
        ]
      },
      {
        id: 204,
        name: "Respiration: Aerobic vs Anaerobic & Fermentation",
        yearsAppeared: 8,
        averageMarks: 3,
        studyTimeHours: 1.5,
        yearGrid: { 2015:true, 2016:true, 2017:true, 2018:false, 2019:true, 2020:true, 2021:true, 2022:false, 2023:true, 2024:true },
        sampleQuestions: [
          "Flowchart of glucose breakdown pathways in cytoplasm, mitochondria, and yeast.",
          "Why do athletes get muscle cramps after vigorous sprinting?"
        ],
        sampleQA: [
          {
            q: "Why do muscle cramps occur during sudden sprint?",
            a: "Lack of oxygen causes anaerobic breakdown of pyruvate in muscle cells, producing Lactic acid + energy. Lactic acid accumulation causes painful cramps.",
            years: "CBSE 2024, 2021, 2016"
          }
        ]
      },
      {
        id: 205,
        name: "Transport in Plants: Xylem vs Phloem",
        yearsAppeared: 7,
        averageMarks: 2.5,
        studyTimeHours: 1,
        yearGrid: { 2015:false, 2016:true, 2017:true, 2018:true, 2019:false, 2020:true, 2021:false, 2022:true, 2023:true, 2024:true },
        sampleQuestions: [
          "Explain mechanism of water transport via transpiration pull.",
          "Define translocation and explain how sucrose is loaded using ATP."
        ],
        sampleQA: [
          {
            q: "What is transpiration pull and why is it important?",
            a: "Evaporation of water molecules from stomata creates suction pressure that pulls water and minerals upward from roots through xylem vessels.",
            years: "CBSE 2023, 2019"
          }
        ]
      },
      {
        id: 206,
        name: "Photosynthesis: Steps & Stomatal Regulation",
        yearsAppeared: 6,
        averageMarks: 2.5,
        studyTimeHours: 1,
        yearGrid: { 2015:true, 2016:false, 2017:false, 2018:true, 2019:true, 2020:false, 2021:true, 2022:true, 2023:false, 2024:true },
        sampleQuestions: [
          "State three events during photosynthesis.",
          "How do guard cells regulate opening and closing of stomatal pores?"
        ],
        sampleQA: [
          {
            q: "How do guard cells open and close stomatal pores?",
            a: "When water flows into guard cells, they swell and curve, opening the pore. When they lose water, they shrink and become flaccid, closing the pore.",
            years: "CBSE 2022, 2017"
          }
        ]
      },
      {
        id: 207,
        name: "Excretion in Plants",
        yearsAppeared: 4,
        averageMarks: 1,
        studyTimeHours: 0.5,
        yearGrid: { 2015:false, 2016:false, 2017:true, 2018:false, 2019:false, 2020:true, 2021:false, 2022:false, 2023:true, 2024:true },
        sampleQuestions: ["Describe methods used by plants to get rid of excretory products."],
        sampleQA: [
          {
            q: "Mention two ways plants excrete waste products.",
            a: "1. Storing wastes in cellular vacuoles and shed leaves/bark. 2. Releasing resins and gums in old xylem vessels.",
            years: "CBSE 2024, 2020"
          }
        ]
      }
    ]
  }
];

// ─── Auto-assign chunks (never edit manually) ───────────────────────────
function assignChunks(chapters) {
  chapters.forEach(ch => {
    ch.topics.forEach(t => {
      if (t.yearsAppeared >= 8)      t.chunk = "A";
      else if (t.yearsAppeared >= 5) t.chunk = "B";
      else                           t.chunk = "C";
    });
  });
}
assignChunks(CHAPTERS);

// ─── Helpers used by app.js ─────────────────────────────────────────────

function getActiveChapter() {
  const idx = window._selectedChapterIndex || 0;
  return CHAPTERS[idx] || CHAPTERS[0];
}

function calculate8020(topics) {
  const sorted = [...topics].sort((a, b) =>
    (b.yearsAppeared * b.averageMarks) - (a.yearsAppeared * a.averageMarks)
  );
  const totalMarks    = topics.reduce((s, t) => s + t.averageMarks, 0);
  const top20Count    = Math.max(1, Math.ceil(topics.length * 0.2));
  const top20Topics   = sorted.slice(0, top20Count);
  const top20Marks    = top20Topics.reduce((s, t) => s + t.averageMarks, 0);
  const percentage    = Math.round((top20Marks / totalMarks) * 100);
  return { sortedTopics: sorted, top20Topics, top20Count, totalMarks, top20Marks, percentage };
}

function generateStudyPlan(topics, strategy, hoursPerDay, confidence) {
  const active = topics.filter(t => {
    if (strategy === "crash")    return t.chunk === "A";
    if (strategy === "balanced") return t.chunk === "A" || t.chunk === "B";
    return true;
  });

  const order = { A: 0, B: 1, C: 2 };
  active.sort((a, b) => order[a.chunk] - order[b.chunk]);

  const totalNeeded  = active.reduce((s, t) => s + t.studyTimeHours, 0);
  const totalAvail   = 6 * hoursPerDay;
  const scale        = totalNeeded > totalAvail ? totalAvail / totalNeeded : 1;

  const practiceRatio = confidence === "weak" ? 0.25
                      : confidence === "strong" ? 0.65
                      : 0.45;

  const days = [];
  let tIdx = 0;
  for (let d = 1; d <= 6; d++) {
    const day = { day: d, topics: [], totalHours: 0, practiceTask: "", completed: false, missed: false };
    let remaining = hoursPerDay;

    while (tIdx < active.length && remaining > 0.1) {
      const t = active[tIdx];
      const needed = t.studyTimeHours * scale;
      const alloc  = Math.min(needed, remaining);
      const learn  = +(alloc * (1 - practiceRatio)).toFixed(2);
      const practice = +(alloc - learn).toFixed(2);

      day.topics.push({
        name: t.name, chunk: t.chunk, id: t.id,
        allocatedTime: +alloc.toFixed(2), learnTime: learn, practiceTime: practice,
        sampleQuestion: t.sampleQuestions ? t.sampleQuestions[0] : "",
        sampleQA: t.sampleQA || []
      });
      day.totalHours += alloc;
      remaining -= alloc;
      tIdx++;
    }

    day.totalHours = +day.totalHours.toFixed(1);
    if (day.topics.length) {
      const last = day.topics[day.topics.length - 1];
      day.practiceTask = last.sampleQuestion || "Is topic ke PYQ practice karo.";
    }
    days.push(day);
  }

  // Day 7 — Revision + Mock
  days.push({
    day: 7, isRevision: true, completed: false, missed: false,
    totalHours: hoursPerDay,
    topics: [{ name: "Full Chapter Rapid Revision + CBSE Mock Test", chunk: "A", allocatedTime: hoursPerDay }],
    practiceTask: "Timed Mock Exam: Solve 5 sample PYQ questions under real exam conditions!"
  });

  return days;
}

function redistributeMissedDay(plan, missedIndex) {
  const missed = plan[missedIndex];
  if (!missed || missed.isRevision) return plan;
  missed.missed = true;

  const remaining = plan.filter((d, i) =>
    i > missedIndex && !d.completed && !d.missed && !d.isRevision
  );

  if (remaining.length === 0) return plan;

  const topicsToMove = [...missed.topics];
  const perDay = Math.ceil(topicsToMove.length / remaining.length);
  let idx = 0;
  remaining.forEach(day => {
    for (let i = 0; i < perDay && idx < topicsToMove.length; i++, idx++) {
      day.topics.push(topicsToMove[idx]);
      day.totalHours = +(day.totalHours + topicsToMove[idx].allocatedTime).toFixed(1);
    }
  });

  return plan;
}


/* ═══════════════════════════════════════════════════════════════════════
   EDUAI FULL SPECIFICATION DATASETS (Sections A - E, Tools 1 - 31)
   ═══════════════════════════════════════════════════════════════════════ */

const VERIFIED_PYQS = [
  {
    id: "pyq-1",
    board: "CBSE",
    class: "10",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Balancing Chemical Equations",
    year: 2024,
    marks: 3,
    type: "Short Answer",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Board Examination 2024 (Set 31/1/1, Q.22)",
    question: "Write balanced chemical equations for the following reactions and identify the type of reaction in each case:\n(a) Nitrogen gas is treated with hydrogen gas in the presence of a catalyst at 773 K to form ammonia gas.\n(b) Sodium hydroxide solution is treated with acetic acid to form sodium acetate and water.",
    keywords: ["N₂ + 3H₂ → 2NH₃", "Combination reaction", "CH₃COOH + NaOH → CH₃COONa + H₂O", "Neutralization", "Double displacement"],
    explanation: "(a) N₂(g) + 3H₂(g) --[773K, catalyst]--> 2NH₃(g). This is a Combination Reaction (Haber process).\n(b) NaOH(aq) + CH₃COOH(aq) → CH₃COONa(aq) + H₂O(l). This is a Neutralization reaction (type of double displacement reaction)."
  },
  {
    id: "pyq-2",
    board: "CBSE",
    class: "10",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Decomposition Reactions",
    year: 2023,
    marks: 3,
    type: "Short Answer",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Board Examination 2023 (Set 31/2/2, Q.24)",
    question: "2 g of ferrous sulphate crystals are heated in a dry boiling tube.\n(a) List any two observations.\n(b) Name the type of chemical reaction taking place.\n(c) Write a balanced chemical equation for the reaction.",
    keywords: ["Green to brownish-red", "Burning sulphur smell", "Thermal decomposition", "2FeSO₄ → Fe₂O₃ + SO₂ + SO₃"],
    explanation: "(a) Observations: 1. Green color of crystals changes to reddish-brown (Fe₂O₃). 2. A characteristic suffocating gas smelling like burning sulphur (SO₂ and SO₃) is evolved.\n(b) Thermal Decomposition reaction.\n(c) 2FeSO₄(s) --[Heat]--> Fe₂O₃(s) + SO₂(g) + SO₃(g)."
  },
  {
    id: "pyq-3",
    board: "CBSE",
    class: "10",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Redox & Exothermic Reactions",
    year: 2022,
    marks: 2,
    type: "Very Short Answer",
    difficulty: "Easy",
    verified: true,
    source: "CBSE Term-2 Examination 2022 (Set 31/3/1)",
    question: "Why is respiration considered an exothermic reaction? Explain with a chemical equation.",
    keywords: ["Glucose breakdown", "Energy release", "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy"],
    explanation: "During digestion, food containing carbohydrates is broken down into glucose. In cellular respiration, glucose combines with oxygen in cells to release energy (ATP) along with carbon dioxide and water. Since energy is released, it is exothermic: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy."
  },
  {
    id: "pyq-4",
    board: "CBSE",
    class: "10",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Corrosion and Rancidity",
    year: 2020,
    marks: 2,
    type: "Very Short Answer",
    difficulty: "Easy",
    verified: true,
    source: "CBSE Board Examination 2020 (Set 31/1/3, Q.18)",
    question: "What is rancidity? Mention two methods used to prevent rancidity of fat-containing foods.",
    keywords: ["Oxidation of fats", "Unpleasant smell and taste", "Nitrogen flushing", "Antioxidants", "Airtight containers"],
    explanation: "Rancidity is the slow oxidation of oils and fats present in food when exposed to air, leading to an unpleasant smell, altered taste, and loss of freshness.\nPrevention methods:\n1. Flushing packaged potato chips with inert nitrogen gas to displace oxygen.\n2. Adding antioxidants (BHA/BHT) or storing food in airtight containers away from direct light."
  },
  {
    id: "pyq-5",
    board: "CBSE",
    class: "10",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Spherical Mirrors & Mirror Formula",
    year: 2024,
    marks: 3,
    type: "Numerical",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Board Examination 2024 (Set 31/4/1, Q.27)",
    question: "An object 4 cm in height is placed at a distance of 25.0 cm in front of a concave mirror of focal length 15.0 cm. At what distance from the mirror should a screen be placed in order to obtain a sharp image? Find the nature and height of the image.",
    keywords: ["u = -25 cm", "f = -15 cm", "1/f = 1/v + 1/u", "v = -37.5 cm", "Real, inverted", "h' = -6 cm"],
    explanation: "Given: h = +4 cm, u = -25 cm, f = -15 cm (concave mirror).\nMirror formula: 1/f = 1/v + 1/u => 1/v = 1/f - 1/u = 1/(-15) - 1/(-25) = -1/15 + 1/25 = (-5 + 3)/75 = -2/75.\nTherefore, v = -75/2 = -37.5 cm.\nThe screen must be placed 37.5 cm in front of the mirror (real image).\nMagnification: m = -v/u = -(-37.5)/(-25) = -1.5.\nImage height: h' = m * h = -1.5 * 4 = -6 cm.\nNature: Real, inverted, and magnified."
  },
  {
    id: "pyq-6",
    board: "CBSE",
    class: "10",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Refraction & Snell's Law",
    year: 2023,
    marks: 2,
    type: "Numerical",
    difficulty: "Easy",
    verified: true,
    source: "CBSE Board Examination 2023 (Set 31/1/2, Q.20)",
    question: "The absolute refractive index of medium A is 1.5 and that of medium B is 1.33. In which medium does light travel faster? Calculate the ratio of speed of light in medium B to that in medium A.",
    keywords: ["n = c/v", "v = c/n", "Medium B faster", "v_B / v_A = 1.5 / 1.33 = 1.128"],
    explanation: "Refractive index n = c / v, so velocity v is inversely proportional to n.\nSince n_B (1.33) < n_A (1.5), light travels faster in medium B.\nRatio: v_B / v_A = (c / n_B) / (c / n_A) = n_A / n_B = 1.5 / 1.33 ≈ 1.13."
  },
  {
    id: "pyq-7",
    board: "CBSE",
    class: "10",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Refraction through Lenses",
    year: 2022,
    marks: 3,
    type: "Short Answer",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Term-2 Examination 2022 (Set 31/2/1, Q.12)",
    question: "A convex lens of focal length 20 cm can produce a magnified virtual as well as a magnified real image. Is this statement correct? Justify your answer by giving the position of object in both cases.",
    keywords: ["Convex lens", "Between F and Optical centre", "Magnified virtual", "Between F and 2F", "Magnified real"],
    explanation: "Yes, the statement is correct.\n1. Magnified virtual image: Formed when the object is placed between the optical centre (O) and the principal focus (F), i.e., object distance u < 20 cm. The image is virtual, erect, and on the same side.\n2. Magnified real image: Formed when the object is placed between F and 2F, i.e., 20 cm < u < 40 cm. The image is real, inverted, formed beyond 2F on the other side."
  },
  {
    id: "pyq-8",
    board: "CBSE",
    class: "10",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Power of a Lens & Combinations",
    year: 2020,
    marks: 2,
    type: "Very Short Answer",
    difficulty: "Easy",
    verified: true,
    source: "CBSE Board Examination 2020 (Set 31/5/1, Q.15)",
    question: "A doctor prescribes a corrective lens of power -2.5 D. Find the focal length of the lens. Is the prescribed lens diverging or converging?",
    keywords: ["P = 1/f", "f = -0.4 m = -40 cm", "Negative power means concave", "Diverging lens"],
    explanation: "Power P = 1 / f(in metres) => f = 1 / P = 1 / (-2.5) = -0.4 m = -40 cm.\nSince the focal length and power are negative, the lens is a concave lens (diverging lens). Used to correct myopia (nearsightedness)."
  },
  {
    id: "pyq-9",
    board: "CBSE",
    class: "10",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Circulation in Humans & Heart Mechanism",
    year: 2024,
    marks: 5,
    type: "Long Answer",
    difficulty: "Hard",
    verified: true,
    source: "CBSE Board Examination 2024 (Set 31/1/1, Q.36)",
    question: "(a) Why is double circulation in human beings necessary?\n(b) Differentiate between arteries, veins and capillaries.\n(c) What happens if platelets are absent in our blood?",
    keywords: ["Double circulation", "Separation of oxygenated and deoxygenated blood", "High energy requirement for homeothermy", "Arteries thick walls", "Veins have valves", "Platelets cause clotting"],
    explanation: "(a) Human beings are warm-blooded (homeothermic) animals with high constant energy needs to maintain body temperature. Double circulation (pulmonary + systemic) ensures complete physical separation of oxygenated and deoxygenated blood, allowing highly efficient oxygen delivery to body tissues.\n(b) Arteries carry blood away from the heart at high pressure; they have thick, elastic walls and no valves. Veins carry blood towards the heart under lower pressure; they have thin walls and one-way valves to prevent backflow. Capillaries are microscopic, single-cell thick vessels where gas and nutrient exchange occurs.\n(c) In the absence of platelets, blood would fail to clot at cuts or injury sites, leading to massive continuous haemorrhage (blood loss) which can be fatal."
  },
  {
    id: "pyq-10",
    board: "CBSE",
    class: "10",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Nutrition in Humans & Digestive Enzymes",
    year: 2023,
    marks: 3,
    type: "Short Answer",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Board Examination 2023 (Set 31/3/2, Q.28)",
    question: "State the role played by the following in the human digestive system:\n(a) Hydrochloric acid\n(b) Pepsin\n(c) Mucus",
    keywords: ["HCl creates acidic medium", "Pepsin digests protein", "Mucus protects stomach lining"],
    explanation: "(a) Hydrochloric acid (HCl): 1. Creates an acidic pH (~1.5 to 2.5) required to activate inactive pepsinogen into active pepsin. 2. Kills ingested bacteria and harmful pathogens present in food.\n(b) Pepsin: Gastric protein-digesting enzyme that hydrolyzes complex proteins into smaller soluble peptides (peptones).\n(c) Mucus: Secreted by gastric goblet cells, it forms a protective barrier lining the inner stomach wall against corrosive action of concentrated HCl and pepsin enzymes."
  },
  {
    id: "pyq-11",
    board: "CBSE",
    class: "10",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Respiration: Aerobic vs Anaerobic",
    year: 2022,
    marks: 3,
    type: "Short Answer",
    difficulty: "Medium",
    verified: true,
    source: "CBSE Term-2 Examination 2022 (Set 31/1/1, Q.14)",
    question: "Draw the flow chart showing the three pathways of glucose breakdown in living organisms. Name the intermediate 3-carbon compound formed in the first step.",
    keywords: ["Pyruvate", "Glycolysis in cytoplasm", "Mitochondria CO₂ + H₂O + ATP", "Yeast ethanol + CO₂", "Muscle lactic acid"],
    explanation: "First step: Glucose (6-carbon molecule) is cleaved in the cytoplasm into Pyruvate (3-carbon molecule) yielding 2 ATP (Glycolysis).\nPathways of Pyruvate breakdown:\n1. In Absence of O₂ (Yeast fermentation): Ethanol + CO₂ + Energy (2 ATP).\n2. In Lack of O₂ (Human Muscle cells during strenuous exercise): Lactic acid + Energy (causes muscle cramps).\n3. In Presence of O₂ (Mitochondria - Aerobic): CO₂ + H₂O + High Energy (36-38 ATP)."
  },
  {
    id: "pyq-12",
    board: "CBSE",
    class: "10",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Excretion & Nephron Function",
    year: 2020,
    marks: 5,
    type: "Long Answer",
    difficulty: "Hard",
    verified: true,
    source: "CBSE Board Examination 2020 (Set 31/2/1, Q.35)",
    question: "Explain the structure and functioning of a nephron. Mention three factors on which the amount of water reabsorbed depends.",
    keywords: ["Bowman capsule", "Glomerulus ultrafiltration", "Selective reabsorption in tubules", "Henle loop", "Collecting duct", "Excess water", "Dissolved waste amount"],
    explanation: "Structure: Functional unit of kidney comprising: 1. Malpighian corpuscle (Glomerulus capillary cluster inside cup-like Bowman's capsule). 2. Proximal convoluted tubule (PCT). 3. Loop of Henle. 4. Distal convoluted tubule (DCT) draining into collecting duct.\nFunctioning:\n1. Ultrafiltration: High arterial pressure filters small molecules (water, salts, glucose, urea) into Bowman's capsule forming glomerular filtrate.\n2. Selective Reabsorption: Useful substances (glucose, amino acids, major salts, water) are actively reabsorbed along the tubule back into peritubular capillaries.\n3. Tubular Secretion: Remaining fluid with concentrated urea forms urine.\nWater reabsorption factors:\n- Amount of excess water present in the body.\n- Concentration of dissolved waste products (urea, salts) to be excreted.\n- Action of antidiuretic hormone (ADH/vasopressin)."
  }
];

const FORMULAS_DATABASE = [
  {
    id: "form-1",
    name: "Mirror Formula",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "1/f = 1/v + 1/u",
    latex: "\frac{1}{f} = \frac{1}{v} + \frac{1}{u}",
    symbols: [
      { sym: "f", mean: "Focal length of mirror", unit: "cm or m" },
      { sym: "v", mean: "Image distance from pole", unit: "cm or m" },
      { sym: "u", mean: "Object distance from pole", unit: "cm or m (always negative in standard sign convention)" }
    ],
    conditions: "Applicable to all spherical mirrors (concave and convex) when all distances are measured from the mirror pole (P) following Cartesian sign conventions.",
    explanation: "Relates object distance (u), image distance (v), and focal length (f). For concave mirror f is negative; for convex mirror f is positive.",
    exampleProblem: "A concave mirror has a focal length of 20 cm. An object is placed 30 cm in front of it. Find image distance.",
    solutionSteps: [
      "Identify given values: f = -20 cm, u = -30 cm.",
      "Write formula: 1/v = 1/f - 1/u.",
      "Substitute: 1/v = 1/(-20) - 1/(-30) = -1/20 + 1/30 = (-3 + 2)/60 = -1/60.",
      "Solve: v = -60 cm. The image is formed 60 cm in front of the mirror (real and inverted)."
    ]
  },
  {
    id: "form-2",
    name: "Spherical Mirror Magnification",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "m = h'/h = -v/u",
    latex: "m = \frac{h'}{h} = -\frac{v}{u}",
    symbols: [
      { sym: "m", mean: "Linear magnification", unit: "Dimensionless" },
      { sym: "h'", mean: "Height of the image", unit: "cm or mm" },
      { sym: "h", mean: "Height of the object", unit: "cm or mm" },
      { sym: "v", mean: "Image distance", unit: "cm or m" },
      { sym: "u", mean: "Object distance", unit: "cm or m" }
    ],
    conditions: "Applies to spherical mirrors. Negative magnification denotes a real & inverted image; positive denotes a virtual & erect image.",
    explanation: "Measures the ratio of the height of image to the height of object. Notice the negative sign for mirrors.",
    exampleProblem: "If an object 3 cm high forms an image 6 cm high inverted in a concave mirror, find magnification.",
    solutionSteps: [
      "Given: h = +3 cm, h' = -6 cm (inverted).",
      "Calculate: m = h'/h = -6 / 3 = -2.",
      "Conclusion: The image is twice as large, real, and inverted."
    ]
  },
  {
    id: "form-3",
    name: "Lens Formula",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "1/f = 1/v - 1/u",
    latex: "\frac{1}{f} = \frac{1}{v} - \frac{1}{u}",
    symbols: [
      { sym: "f", mean: "Focal length of lens", unit: "cm or m" },
      { sym: "v", mean: "Image distance from optical centre", unit: "cm or m" },
      { sym: "u", mean: "Object distance from optical centre", unit: "cm or m" }
    ],
    conditions: "Applicable to thin spherical lenses with small aperture. Notice the MINUS sign before 1/u, contrasting with the mirror formula.",
    explanation: "For convex lens f is positive; for concave lens f is negative.",
    exampleProblem: "A convex lens of focal length 10 cm forms an image of an object placed 15 cm away. Find image distance.",
    solutionSteps: [
      "Given: f = +10 cm, u = -15 cm.",
      "Write formula: 1/v = 1/f + 1/u.",
      "Substitute: 1/v = 1/10 + 1/(-15) = 1/10 - 1/15 = (3 - 2)/30 = 1/30.",
      "Solve: v = +30 cm. Image is formed 30 cm on the other side of the lens (real and inverted)."
    ]
  },
  {
    id: "form-4",
    name: "Lens Magnification",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "m = h'/h = +v/u",
    latex: "m = \frac{h'}{h} = \frac{v}{u}",
    symbols: [
      { sym: "m", mean: "Magnification produced by lens", unit: "Dimensionless" },
      { sym: "v", mean: "Image distance", unit: "cm" },
      { sym: "u", mean: "Object distance", unit: "cm" }
    ],
    conditions: "Thin lenses. Positive sign (+v/u), unlike mirrors.",
    explanation: "For real images (v positive, u negative), m is negative. For virtual images (v negative, u negative), m is positive.",
    exampleProblem: "If v = +30 cm and u = -15 cm, calculate magnification.",
    solutionSteps: [
      "Formula: m = v / u = 30 / (-15) = -2.",
      "Conclusion: Magnification is -2 (image is 2 times magnified, real, and inverted)."
    ]
  },
  {
    id: "form-5",
    name: "Power of a Lens",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "P = 1 / f (in metres)",
    latex: "P = \frac{1}{f\text{ (m)}}",
    symbols: [
      { sym: "P", mean: "Power of lens", unit: "Dioptre (D) or m⁻¹" },
      { sym: "f", mean: "Focal length", unit: "Must be converted into metres (m)" }
    ],
    conditions: "Focal length MUST be in metres. If f is in cm, use P = 100 / f(cm).",
    explanation: "Represents the degree of convergence or divergence of light rays achieved by a lens.",
    exampleProblem: "Find the power of a concave lens of focal length 50 cm.",
    solutionSteps: [
      "Given: f = -50 cm = -0.5 m (concave lens has negative focal length).",
      "Calculate: P = 1 / f = 1 / (-0.5) = -2.0 D.",
      "Unit: Dioptre (D). Prescribed for myopia."
    ]
  },
  {
    id: "form-6",
    name: "Absolute Refractive Index & Snell's Law",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "n = c / v  |  n₂₁ = sin(i) / sin(r) = v₁ / v₂ = n₂ / n₁",
    latex: "n = \frac{c}{v},\quad \frac{\sin i}{\sin r} = \frac{n_2}{n_1}",
    symbols: [
      { sym: "c", mean: "Speed of light in vacuum", unit: "3 × 10⁸ m/s" },
      { sym: "v", mean: "Speed of light in the given medium", unit: "m/s" },
      { sym: "i", mean: "Angle of incidence", unit: "Degrees" },
      { sym: "r", mean: "Angle of refraction", unit: "Degrees" }
    ],
    conditions: "Angle of incidence 0° < i < 90°. Valid for a given pair of media and color of light.",
    explanation: "Snell\'s law dictates the bending ratio when light crosses an optical boundary.",
    exampleProblem: "If speed of light in water is 2.25 × 10⁸ m/s, find its refractive index.",
    solutionSteps: [
      "Given: c = 3 × 10⁸ m/s, v = 2.25 × 10⁸ m/s.",
      "Calculate: n = c / v = (3 × 10⁸) / (2.25 × 10⁸) = 3 / 2.25 = 4/3 ≈ 1.33.",
      "Conclusion: Water has a refractive index of 1.33."
    ]
  }
];

const QUIZ_BANK = [
  {
    id: "q-1",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Balancing Chemical Equations",
    difficulty: "Easy",
    format: "MCQ",
    question: "Which of the following is a balanced chemical equation?",
    options: [
      "Fe + H₂O → Fe₃O₄ + H₂",
      "3Fe + 4H₂O → Fe₃O₄ + 4H₂",
      "3Fe + H₂O → Fe₃O₄ + 2H₂",
      "2Fe + 3H₂O → Fe₂O₃ + 3H₂"
    ],
    correctAnswer: 1,
    explanation: "3Fe + 4H₂O → Fe₃O₄ + 4H₂ has 3 Fe atoms, 8 H atoms, and 4 O atoms on both reactant and product sides, satisfying the Law of Conservation of Mass."
  },
  {
    id: "q-2",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Types of Reactions",
    difficulty: "Medium",
    format: "AssertionReason",
    question: "Assertion (A): Calcium oxide reacts vigorously with water producing slaked lime releasing a large amount of heat.\nReason (R): It is an endothermic combination reaction.",
    options: [
      "Both A and R are true and R is the correct explanation of A.",
      "Both A and R are true but R is NOT the correct explanation of A.",
      "A is true but R is false.",
      "A is false but R is true."
    ],
    correctAnswer: 2,
    explanation: "Assertion A is true (quicklime slaking is vigorous). Reason R is false because heat is released, making it an EXOTHERMIC combination reaction, not endothermic."
  },
  {
    id: "q-3",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Refraction & Lenses",
    difficulty: "Medium",
    format: "MCQ",
    question: "Where should an object be placed in front of a convex lens to get a real image of the same size as the object?",
    options: [
      "At the principal focus of the lens",
      "At twice the focal length (2F)",
      "At infinity",
      "Between the optical centre and principal focus"
    ],
    correctAnswer: 1,
    explanation: "When an object is placed at twice the focal length (u = -2F) of a convex lens, its image is formed at 2F on the other side, which is real, inverted, and of the exact same size (m = -1)."
  },
  {
    id: "q-4",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Spherical Mirrors",
    difficulty: "Easy",
    format: "TF",
    question: "A convex mirror always forms a virtual, erect, and diminished image irrespective of the distance of the object from the mirror.",
    options: ["True", "False"],
    correctAnswer: 0,
    explanation: "True. Because the focal point and centre of curvature lie behind the reflective surface, light rays always diverge upon reflection, producing only virtual, erect, and diminished images behind the mirror."
  },
  {
    id: "q-5",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Nutrition in Humans",
    difficulty: "Medium",
    format: "FillBlank",
    question: "The enzyme present in human saliva that hydrolyzes starch into maltose sugar is called salivary _________.",
    options: ["amylase", "pepsin", "trypsin", "lipase"],
    correctAnswer: 0,
    explanation: "Salivary amylase (also known as ptyalin) initiates chemical digestion in the buccal cavity by converting complex starch carbohydrates into simpler disaccharide maltose."
  },
  {
    id: "q-6",
    subject: "Biology",
    chapter: "Life Processes",
    topic: "Circulation in Humans",
    difficulty: "Hard",
    format: "MCQ",
    question: "Which blood vessel carries oxygen-rich blood from the lungs directly into the left atrium of the human heart?",
    options: [
      "Pulmonary artery",
      "Pulmonary vein",
      "Vena cava",
      "Aorta"
    ],
    correctAnswer: 1,
    explanation: "The pulmonary vein is an exception among veins; it carries freshly oxygenated blood from the lungs into the left atrium."
  },
  {
    id: "q-7",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    topic: "Power of a Lens",
    difficulty: "Easy",
    format: "ShortAnswer",
    question: "Calculate the focal length of a thin convex lens whose optical power is +4.0 Dioptres.",
    correctAnswer: "+0.25 m or +25 cm",
    explanation: "Formula: f = 1 / P = 1 / (+4.0) = +0.25 m = +25 cm."
  },
  {
    id: "q-8",
    subject: "Chemistry",
    chapter: "Chemical Reactions and Equations",
    topic: "Corrosion and Rancidity",
    difficulty: "Easy",
    format: "TF",
    question: "Flushing potato chips packets with nitrogen gas accelerates rancidity.",
    options: ["True", "False"],
    correctAnswer: 1,
    explanation: "False. Nitrogen is an unreactive inert gas used to displace oxygen from the sealed bag, effectively preventing oxidative spoilage (rancidity)."
  }
];

const CONCEPT_RELATIONS = {
  "Light – Reflection and Refraction": {
    nodes: [
      { id: "light_rays", label: "Rectilinear Rays", group: "core", desc: "Light propagates in straight lines in homogeneous media." },
      { id: "reflection", label: "Reflection Laws", group: "mirror", desc: "Angle i = Angle r; incident ray, normal, and reflected ray lie in same plane." },
      { id: "concave_mirror", label: "Concave Mirrors", group: "mirror", desc: "Converges parallel rays. Produces real & inverted or virtual magnified images." },
      { id: "convex_mirror", label: "Convex Mirrors", group: "mirror", desc: "Diverges rays. Always produces virtual, erect, diminished image. Used as rear-view mirror." },
      { id: "mirror_formula", label: "Mirror Formula (1/f)", group: "formula", desc: "1/f = 1/v + 1/u with Cartesian sign convention." },
      { id: "refraction", label: "Refraction & Snell\'s Law", group: "lens", desc: "Bending of light due to speed change across optical boundary (sin i / sin r = constant)." },
      { id: "refractive_index", label: "Refractive Index (n)", group: "lens", desc: "Ratio c/v; measures optical density and light retardation." },
      { id: "convex_lens", label: "Convex Lens", group: "lens", desc: "Converging lens. Forms real or virtual images depending on object distance." },
      { id: "lens_formula", label: "Lens Formula (1/f)", group: "formula", desc: "1/f = 1/v - 1/u and magnification m = +v/u." },
      { id: "power_lens", label: "Optical Power (P = 1/f)", group: "formula", desc: "Degree of convergence/divergence measured in Dioptres (D)." }
    ],
    links: [
      { source: "light_rays", target: "reflection", relation: "Governs boundary bounce" },
      { source: "reflection", target: "concave_mirror", relation: "Forms convergent focus" },
      { source: "reflection", target: "convex_mirror", relation: "Forms divergent field" },
      { source: "concave_mirror", target: "mirror_formula", relation: "Quantitative prediction" },
      { source: "convex_mirror", target: "mirror_formula", relation: "Quantitative prediction" },
      { source: "light_rays", target: "refraction", relation: "Governs medium transition" },
      { source: "refraction", target: "refractive_index", relation: "Defines bending angle" },
      { source: "refractive_index", target: "convex_lens", relation: "Curved refraction" },
      { source: "convex_lens", target: "lens_formula", relation: "Quantitative prediction" },
      { source: "lens_formula", target: "power_lens", relation: "Reciprocal focal power" }
    ]
  },
  "Chemical Reactions and Equations": {
    nodes: [
      { id: "chemical_change", label: "Chemical Change", group: "core", desc: "Rearrangement of atoms forming new substances with different properties." },
      { id: "conservation_mass", label: "Conservation of Mass", group: "core", desc: "Atoms cannot be created or destroyed in chemical reactions." },
      { id: "balanced_equation", label: "Balanced Equations", group: "formula", desc: "Equal number of each atom on reactant and product sides." },
      { id: "combination", label: "Combination Reactions", group: "type", desc: "Two or more reactants combine to form a single product (A + B → AB)." },
      { id: "decomposition", label: "Decomposition Reactions", group: "type", desc: "Single reactant breaks down into simpler products via heat, light, or electricity." },
      { id: "displacement", label: "Displacement Reactions", group: "type", desc: "More reactive element displaces less reactive element from compound." },
      { id: "redox", label: "Oxidation & Reduction", group: "type", desc: "Simultaneous loss and gain of electrons/oxygen/hydrogen." },
      { id: "corrosion_rancidity", label: "Corrosion & Rancidity", group: "application", desc: "Everyday harmful consequences of spontaneous oxidation." }
    ],
    links: [
      { source: "chemical_change", target: "conservation_mass", relation: "Mass invariant" },
      { source: "conservation_mass", target: "balanced_equation", relation: "Mandates stoichiometric balance" },
      { source: "balanced_equation", target: "combination", relation: "Reaction classification" },
      { source: "balanced_equation", target: "decomposition", relation: "Reaction classification" },
      { source: "balanced_equation", target: "displacement", relation: "Reaction classification" },
      { source: "displacement", target: "redox", relation: "Electron transfer mechanism" },
      { source: "redox", target: "corrosion_rancidity", relation: "Real-world manifestation" }
    ]
  }
};

const ANSWER_EVAL_BENCHMARKS = {
  "photosynthesis": {
    question: "Explain the process of photosynthesis in green plants. State the balanced equation and list three events that occur during this process.",
    maxMarks: 5,
    markingScheme: [
      { point: "Definition: Process by which autotrophs synthesize carbohydrates from CO₂ and H₂O using sunlight and chlorophyll", marks: 1 },
      { point: "Correct balanced chemical equation: 6CO₂ + 12H₂O --[Chlorophyll, Sunlight]--> C₆H₁₂O₆ + 6O₂ + 6H₂O", marks: 1.5 },
      { point: "Event 1: Absorption of light energy by chlorophyll pigment", marks: 0.8 },
      { point: "Event 2: Conversion of light energy to chemical energy and photolysis of water into hydrogen and oxygen", marks: 0.9 },
      { point: "Event 3: Reduction of carbon dioxide to carbohydrates", marks: 0.8 }
    ],
    keywords: ["chlorophyll", "sunlight", "carbon dioxide", "water", "glucose", "absorption", "photolysis", "reduction"],
    modelAnswer: "Photosynthesis is the photochemical anabolic process by which green plants containing chlorophyll convert carbon dioxide and water into glucose carbohydrates in the presence of solar radiant energy, releasing oxygen gas as a byproduct.\n\nBalanced Equation:\n6CO₂ + 12H₂O --[Chlorophyll, Sunlight]--> C₆H₁₂O₆ + 6O₂ + 6H₂O\n\nThree key sequential events:\n1. Absorption of solar light energy by chlorophyll molecules in chloroplasts.\n2. Conversion of light energy into chemical energy and splitting (photolysis) of water molecules into hydrogen and oxygen gas.\n3. Enzymatic reduction of carbon dioxide to synthesized carbohydrate glucose."
  },
  "respiration_exothermic": {
    question: "Why is respiration considered an exothermic reaction? Explain with a chemical equation.",
    maxMarks: 2,
    markingScheme: [
      { point: "Explanation: Food carbohydrates break down into glucose which combines with oxygen releasing ATP energy", marks: 1 },
      { point: "Balanced chemical equation: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy", marks: 1 }
    ],
    keywords: ["glucose", "oxygen", "energy", "ATP", "exothermic", "carbon dioxide", "water"],
    modelAnswer: "During digestion, dietary carbohydrates are broken down into glucose. In cellular respiration, this glucose combines with inhaled oxygen inside tissue cells to release chemical energy (ATP) along with carbon dioxide and water. Because energy is liberated in the process, respiration is classified as an exothermic reaction.\nEquation: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy."
  }
};

const TEACHER_TOOLKIT = {
  lessonPlans: {
    "chem-reactions": {
      title: "Chemical Reactions and Equations: Balancing & Types",
      duration: "45 Minutes",
      grade: "Class 10",
      subject: "Science (Chemistry)",
      objectives: [
        "Students will differentiate physical vs chemical changes with observational criteria.",
        "Students will master step-by-step balancing applying Law of Conservation of Mass.",
        "Students will identify and write equations for thermal decomposition and displacement reactions."
      ],
      sequence: [
        { time: "00-05 min", phase: "Hook & Introduction", activity: "Teacher burns a magnesium ribbon in air (demonstration with safety glasses). Ask students: What did you observe? White dazzling light and white ash (MgO)." },
        { time: "05-20 min", phase: "Concept Delivery", activity: "Explain symbolic chemical equations. Demonstrate the algebraic and trial-and-error balancing method using the Fe + H₂O reaction on blackboard." },
        { time: "20-30 min", phase: "Active Classroom Practice", activity: "Students work in pairs to balance 3 equations: 1. Pb(NO₃)₂ heating, 2. Zn + HCl, 3. BaCl₂ + Na₂SO₄." },
        { time: "30-40 min", phase: "Formative Assessment Check", activity: "Quick 3-question clicker/whiteboard quiz checking stoichiometric coefficients." },
        { time: "40-45 min", phase: "Summary & Homework", activity: "Summarize key rules. Assign NCERT In-Text Questions 1-3 on page 6." }
      ],
      materialsNeeded: "Magnesium ribbon, Bunsen burner, pair of tongs, watch glass, sand paper."
    }
  },
  doubtClusters: [
    {
      topic: "Balancing Chemical Equations",
      doubtSummary: "Students frequently alter subscripts (e.g., writing H₂O₂ instead of 2H₂O) instead of stoichiometric coefficients.",
      frequencyPercent: 38,
      rootCause: "Confusion between molecular formula stability and mole quantities.",
      intervention: "Use physical ball-and-stick atomic models to show that altering subscripts changes the chemical identity entirely."
    },
    {
      topic: "Sign Convention in Mirror & Lens Formulas",
      doubtSummary: "Mixing up minus signs: using +v/u for mirrors or 1/f = 1/v + 1/u for lenses.",
      frequencyPercent: 32,
      rootCause: "Rote memorization without applying Cartesian coordinate axes origin at optical center/pole.",
      intervention: "Mandate drawing Cartesian XY axes on every ray diagram before writing numerical given values."
    },
    {
      topic: "Heart Circulation Blood Paths",
      doubtSummary: "Confusing which chamber pumps oxygenated vs deoxygenated blood and which valves prevent backflow.",
      frequencyPercent: 30,
      rootCause: "Looking at anatomical heart diagram mirrored relative to one\'s own chest.",
      intervention: "Remind students: Anatomical diagrams are drawn from the patient\'s perspective (Left side is on the viewer\'s Right)."
    }
  ]
};

const MODULE_DIRECTORY = [
  // SECTION A: STUDENT FEATURES (1-12)
  { id: 1, section: "A", name: "PYQ Finder", icon: "🔍", badge: "Student", desc: "Previous year examination questions with verified marks & papers", demoKey: "pyq" },
  { id: 2, section: "A", name: "80/20 Study Optimizer", icon: "📊", badge: "Pareto", desc: "Intelligent revision prioritization based on 10-year exam patterns", demoKey: "pareto" },
  { id: 3, section: "A", name: "AI Personal Tutor", icon: "🧑‍🏫", badge: "Tutor", desc: "Interactive multi-mode Socratic learning assistant (5 modes)", demoKey: "tutor" },
  { id: 4, section: "A", name: "Smart Quiz", icon: "📝", badge: "Adaptive", desc: "Adaptive testing across MCQs, True/False, Fill in Blanks & Assertion-Reason", demoKey: "quiz" },
  { id: 5, section: "A", name: "Answer Evaluator", icon: "✅", badge: "Scoring", desc: "Intelligent answer evaluation against official CBSE marking schemes", demoKey: "eval" },
  { id: 6, section: "A", name: "Question Paper Generator", icon: "📑", badge: "Exam", desc: "Custom printable examination generator with blueprint & answer keys", demoKey: "paper" },
  { id: 7, section: "A", name: "Smart Notes Generator", icon: "📖", badge: "Notes", desc: "Synthesizes Quick Revision, Formulas, Definitions & Exam Notes", demoKey: "notes" },
  { id: 8, section: "A", name: "Flashcard Creator", icon: "🗂️", badge: "Active Recall", desc: "Spaced active recall with Need Revision / Learning / Mastered tracking", demoKey: "flashcards" },
  { id: 9, section: "A", name: "Formula Finder", icon: "🧮", badge: "Formulas", desc: "Subject-wise formulas with symbol meanings, units & worked examples", demoKey: "formula" },
  { id: 10, section: "A", name: "Weakness Detector", icon: "🎯", badge: "Diagnosis", desc: "Pinpoints conceptual misconceptions vs careless exam errors", demoKey: "weakness" },
  { id: 11, section: "A", name: "Study Planner", icon: "📅", badge: "Schedule", desc: "Personal revision scheduler with daily targets and catch-up redistribution", demoKey: "planner" },
  { id: 12, section: "A", name: "Doubt Solver", icon: "💡", badge: "Resolution", desc: "Step-by-step resolution of specific academic questions with pitfall warnings", demoKey: "doubt" },

  // SECTION B: ADVANCED STUDENT FEATURES (13-19)
  { id: 13, section: "B", name: "Voice AI Tutor", icon: "🎙️", badge: "Voice", desc: "Hands-free spoken educational tutor with real-time audio synthesis", demoKey: "voice" },
  { id: 14, section: "B", name: "Image Question Solver", icon: "📷", badge: "Vision OCR", desc: "Camera/image diagram & question reader with step-by-step breakdown", demoKey: "image" },
  { id: 15, section: "B", name: "PDF Intelligence", icon: "📄", badge: "Documents", desc: "Upload textbook PDFs for grounded question answering with page citations", demoKey: "pdf" },
  { id: 16, section: "B", name: "Multilingual Assistant", icon: "🌐", badge: "Languages", desc: "Seamless explanations in English, Pure Hindi, and Natural Hinglish", demoKey: "multilingual" },
  { id: 17, section: "B", name: "Concept Relationship Map", icon: "🕸️", badge: "Mindmap", desc: "Interactive visual knowledge graph connecting foundational ideas", demoKey: "concept_map" },
  { id: 18, section: "B", name: "Smart Revision Assistant", icon: "🔄", badge: "Retention", desc: "Automated spaced repetition queue for difficult & bookmarked questions", demoKey: "revision" },
  { id: 19, section: "B", name: "AI Learning Path", icon: "🗺️", badge: "Milestones", desc: "Prerequisite concept sequence and roadmap for mastering complex chapters", demoKey: "path" },

  // SECTION C: TEACHER FEATURES (20-27)
  { id: 20, section: "C", name: "Lesson Plan Generator", icon: "📋", badge: "Teacher", desc: "Timetable-structured lesson blueprints with hooks, activities & homework", demoKey: "lesson" },
  { id: 21, section: "C", name: "Worksheet Generator", icon: "✍️", badge: "Printable", desc: "Generates classroom-ready student worksheets with separate teacher keys", demoKey: "worksheet" },
  { id: 22, section: "C", name: "Question Bank", icon: "🏛️", badge: "Repository", desc: "Searchable test-building repository with bookmarks and custom question sets", demoKey: "qbank" },
  { id: 23, section: "C", name: "Classroom Doubt Analyser", icon: "👥", badge: "Analytics", desc: "Clusters anonymous student doubts to identify concepts needing reteaching", demoKey: "doubt_analyser" },
  { id: 24, section: "C", name: "Teaching Material Creator", icon: "🎨", badge: "Pedagogy", desc: "Generates vivid analogies, real-world examples and interactive demos", demoKey: "material" },
  { id: 25, section: "C", name: "Assessment Generator", icon: "📐", badge: "Evaluation", desc: "Creates Bloom\'s Taxonomy mapped diagnostic and summative assessments", demoKey: "assessment" },
  { id: 26, section: "C", name: "Answer Scheme Creator", icon: "⚖️", badge: "Rubrics", desc: "Step-wise marking rubrics with keyword allocations and alternative answers", demoKey: "rubric" },
  { id: 27, section: "C", name: "Concept Explanation Generator", icon: "🪜", badge: "Differentiated", desc: "Generates Basic, Intermediate & Advanced tiered explanations", demoKey: "explanation" },

  // SECTION D: CENTRAL AI EXPERIENCE (28)
  { id: 28, section: "D", name: "Central AI Assistant", icon: "🤖", badge: "Central Hub", desc: "Intelligent natural language router directing any prompt to the right tool", demoKey: "central" },

  // SECTION E: GLOBAL FUNCTIONALITY (29-31)
  { id: 29, section: "E", name: "Exhibition Demo Presets", icon: "⚡", badge: "Showcase", desc: "Instant 1-click curated scenarios ready for exhibition visitors", demoKey: "demo_mode" },
  { id: 30, section: "E", name: "Learning Activity History", icon: "📜", badge: "Log", desc: "Search history, quiz attempts, generated papers with one-click export", demoKey: "history" },
  { id: 31, section: "E", name: "Progress Dashboard", icon: "📈", badge: "Metrics", desc: "Comprehensive mastery overview, weak spot alerts, and revision backlog", demoKey: "dashboard" }
];


if (typeof window !== 'undefined') {
  window.STUDENT_NAME = STUDENT_NAME;
  window.STUDENT_CLASS = STUDENT_CLASS;
  window.SCHOOL_NAME = SCHOOL_NAME;
  window.CHAPTERS = CHAPTERS;
  window.VERIFIED_PYQS = VERIFIED_PYQS;
  window.FORMULAS_DATABASE = FORMULAS_DATABASE;
  window.QUIZ_BANK = QUIZ_BANK;
  window.CONCEPT_RELATIONS = CONCEPT_RELATIONS;
  window.ANSWER_EVAL_BENCHMARKS = ANSWER_EVAL_BENCHMARKS;
  window.TEACHER_TOOLKIT = TEACHER_TOOLKIT;
  window.MODULE_DIRECTORY = MODULE_DIRECTORY;
}
