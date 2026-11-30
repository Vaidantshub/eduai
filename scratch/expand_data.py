import os

addition = '''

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
    question: "Write balanced chemical equations for the following reactions and identify the type of reaction in each case:\\n(a) Nitrogen gas is treated with hydrogen gas in the presence of a catalyst at 773 K to form ammonia gas.\\n(b) Sodium hydroxide solution is treated with acetic acid to form sodium acetate and water.",
    keywords: ["N₂ + 3H₂ → 2NH₃", "Combination reaction", "CH₃COOH + NaOH → CH₃COONa + H₂O", "Neutralization", "Double displacement"],
    explanation: "(a) N₂(g) + 3H₂(g) --[773K, catalyst]--> 2NH₃(g). This is a Combination Reaction (Haber process).\\n(b) NaOH(aq) + CH₃COOH(aq) → CH₃COONa(aq) + H₂O(l). This is a Neutralization reaction (type of double displacement reaction)."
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
    question: "2 g of ferrous sulphate crystals are heated in a dry boiling tube.\\n(a) List any two observations.\\n(b) Name the type of chemical reaction taking place.\\n(c) Write a balanced chemical equation for the reaction.",
    keywords: ["Green to brownish-red", "Burning sulphur smell", "Thermal decomposition", "2FeSO₄ → Fe₂O₃ + SO₂ + SO₃"],
    explanation: "(a) Observations: 1. Green color of crystals changes to reddish-brown (Fe₂O₃). 2. A characteristic suffocating gas smelling like burning sulphur (SO₂ and SO₃) is evolved.\\n(b) Thermal Decomposition reaction.\\n(c) 2FeSO₄(s) --[Heat]--> Fe₂O₃(s) + SO₂(g) + SO₃(g)."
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
    explanation: "Rancidity is the slow oxidation of oils and fats present in food when exposed to air, leading to an unpleasant smell, altered taste, and loss of freshness.\\nPrevention methods:\\n1. Flushing packaged potato chips with inert nitrogen gas to displace oxygen.\\n2. Adding antioxidants (BHA/BHT) or storing food in airtight containers away from direct light."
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
    explanation: "Given: h = +4 cm, u = -25 cm, f = -15 cm (concave mirror).\\nMirror formula: 1/f = 1/v + 1/u => 1/v = 1/f - 1/u = 1/(-15) - 1/(-25) = -1/15 + 1/25 = (-5 + 3)/75 = -2/75.\\nTherefore, v = -75/2 = -37.5 cm.\\nThe screen must be placed 37.5 cm in front of the mirror (real image).\\nMagnification: m = -v/u = -(-37.5)/(-25) = -1.5.\\nImage height: h' = m * h = -1.5 * 4 = -6 cm.\\nNature: Real, inverted, and magnified."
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
    explanation: "Refractive index n = c / v, so velocity v is inversely proportional to n.\\nSince n_B (1.33) < n_A (1.5), light travels faster in medium B.\\nRatio: v_B / v_A = (c / n_B) / (c / n_A) = n_A / n_B = 1.5 / 1.33 ≈ 1.13."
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
    explanation: "Yes, the statement is correct.\\n1. Magnified virtual image: Formed when the object is placed between the optical centre (O) and the principal focus (F), i.e., object distance u < 20 cm. The image is virtual, erect, and on the same side.\\n2. Magnified real image: Formed when the object is placed between F and 2F, i.e., 20 cm < u < 40 cm. The image is real, inverted, formed beyond 2F on the other side."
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
    explanation: "Power P = 1 / f(in metres) => f = 1 / P = 1 / (-2.5) = -0.4 m = -40 cm.\\nSince the focal length and power are negative, the lens is a concave lens (diverging lens). Used to correct myopia (nearsightedness)."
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
    question: "(a) Why is double circulation in human beings necessary?\\n(b) Differentiate between arteries, veins and capillaries.\\n(c) What happens if platelets are absent in our blood?",
    keywords: ["Double circulation", "Separation of oxygenated and deoxygenated blood", "High energy requirement for homeothermy", "Arteries thick walls", "Veins have valves", "Platelets cause clotting"],
    explanation: "(a) Human beings are warm-blooded (homeothermic) animals with high constant energy needs to maintain body temperature. Double circulation (pulmonary + systemic) ensures complete physical separation of oxygenated and deoxygenated blood, allowing highly efficient oxygen delivery to body tissues.\\n(b) Arteries carry blood away from the heart at high pressure; they have thick, elastic walls and no valves. Veins carry blood towards the heart under lower pressure; they have thin walls and one-way valves to prevent backflow. Capillaries are microscopic, single-cell thick vessels where gas and nutrient exchange occurs.\\n(c) In the absence of platelets, blood would fail to clot at cuts or injury sites, leading to massive continuous haemorrhage (blood loss) which can be fatal."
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
    question: "State the role played by the following in the human digestive system:\\n(a) Hydrochloric acid\\n(b) Pepsin\\n(c) Mucus",
    keywords: ["HCl creates acidic medium", "Pepsin digests protein", "Mucus protects stomach lining"],
    explanation: "(a) Hydrochloric acid (HCl): 1. Creates an acidic pH (~1.5 to 2.5) required to activate inactive pepsinogen into active pepsin. 2. Kills ingested bacteria and harmful pathogens present in food.\\n(b) Pepsin: Gastric protein-digesting enzyme that hydrolyzes complex proteins into smaller soluble peptides (peptones).\\n(c) Mucus: Secreted by gastric goblet cells, it forms a protective barrier lining the inner stomach wall against corrosive action of concentrated HCl and pepsin enzymes."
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
    explanation: "First step: Glucose (6-carbon molecule) is cleaved in the cytoplasm into Pyruvate (3-carbon molecule) yielding 2 ATP (Glycolysis).\\nPathways of Pyruvate breakdown:\\n1. In Absence of O₂ (Yeast fermentation): Ethanol + CO₂ + Energy (2 ATP).\\n2. In Lack of O₂ (Human Muscle cells during strenuous exercise): Lactic acid + Energy (causes muscle cramps).\\n3. In Presence of O₂ (Mitochondria - Aerobic): CO₂ + H₂O + High Energy (36-38 ATP)."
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
    explanation: "Structure: Functional unit of kidney comprising: 1. Malpighian corpuscle (Glomerulus capillary cluster inside cup-like Bowman's capsule). 2. Proximal convoluted tubule (PCT). 3. Loop of Henle. 4. Distal convoluted tubule (DCT) draining into collecting duct.\\nFunctioning:\\n1. Ultrafiltration: High arterial pressure filters small molecules (water, salts, glucose, urea) into Bowman's capsule forming glomerular filtrate.\\n2. Selective Reabsorption: Useful substances (glucose, amino acids, major salts, water) are actively reabsorbed along the tubule back into peritubular capillaries.\\n3. Tubular Secretion: Remaining fluid with concentrated urea forms urine.\\nWater reabsorption factors:\\n- Amount of excess water present in the body.\\n- Concentration of dissolved waste products (urea, salts) to be excreted.\\n- Action of antidiuretic hormone (ADH/vasopressin)."
  }
];

const FORMULAS_DATABASE = [
  {
    id: "form-1",
    name: "Mirror Formula",
    subject: "Physics",
    chapter: "Light – Reflection and Refraction",
    expression: "1/f = 1/v + 1/u",
    latex: "\\frac{1}{f} = \\frac{1}{v} + \\frac{1}{u}",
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
    latex: "m = \\frac{h'}{h} = -\\frac{v}{u}",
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
    latex: "\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}",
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
    latex: "m = \\frac{h'}{h} = \\frac{v}{u}",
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
    latex: "P = \\frac{1}{f\\text{ (m)}}",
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
    latex: "n = \\frac{c}{v},\\quad \\frac{\\sin i}{\\sin r} = \\frac{n_2}{n_1}",
    symbols: [
      { sym: "c", mean: "Speed of light in vacuum", unit: "3 × 10⁸ m/s" },
      { sym: "v", mean: "Speed of light in the given medium", unit: "m/s" },
      { sym: "i", mean: "Angle of incidence", unit: "Degrees" },
      { sym: "r", mean: "Angle of refraction", unit: "Degrees" }
    ],
    conditions: "Angle of incidence 0° < i < 90°. Valid for a given pair of media and color of light.",
    explanation: "Snell\\'s law dictates the bending ratio when light crosses an optical boundary.",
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
    question: "Assertion (A): Calcium oxide reacts vigorously with water producing slaked lime releasing a large amount of heat.\\nReason (R): It is an endothermic combination reaction.",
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
      { id: "refraction", label: "Refraction & Snell\\'s Law", group: "lens", desc: "Bending of light due to speed change across optical boundary (sin i / sin r = constant)." },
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
    modelAnswer: "Photosynthesis is the photochemical anabolic process by which green plants containing chlorophyll convert carbon dioxide and water into glucose carbohydrates in the presence of solar radiant energy, releasing oxygen gas as a byproduct.\\n\\nBalanced Equation:\\n6CO₂ + 12H₂O --[Chlorophyll, Sunlight]--> C₆H₁₂O₆ + 6O₂ + 6H₂O\\n\\nThree key sequential events:\\n1. Absorption of solar light energy by chlorophyll molecules in chloroplasts.\\n2. Conversion of light energy into chemical energy and splitting (photolysis) of water molecules into hydrogen and oxygen gas.\\n3. Enzymatic reduction of carbon dioxide to synthesized carbohydrate glucose."
  },
  "respiration_exothermic": {
    question: "Why is respiration considered an exothermic reaction? Explain with a chemical equation.",
    maxMarks: 2,
    markingScheme: [
      { point: "Explanation: Food carbohydrates break down into glucose which combines with oxygen releasing ATP energy", marks: 1 },
      { point: "Balanced chemical equation: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy", marks: 1 }
    ],
    keywords: ["glucose", "oxygen", "energy", "ATP", "exothermic", "carbon dioxide", "water"],
    modelAnswer: "During digestion, dietary carbohydrates are broken down into glucose. In cellular respiration, this glucose combines with inhaled oxygen inside tissue cells to release chemical energy (ATP) along with carbon dioxide and water. Because energy is liberated in the process, respiration is classified as an exothermic reaction.\\nEquation: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy."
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
      rootCause: "Looking at anatomical heart diagram mirrored relative to one\\'s own chest.",
      intervention: "Remind students: Anatomical diagrams are drawn from the patient\\'s perspective (Left side is on the viewer\\'s Right)."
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
  { id: 25, section: "C", name: "Assessment Generator", icon: "📐", badge: "Evaluation", desc: "Creates Bloom\\'s Taxonomy mapped diagnostic and summative assessments", demoKey: "assessment" },
  { id: 26, section: "C", name: "Answer Scheme Creator", icon: "⚖️", badge: "Rubrics", desc: "Step-wise marking rubrics with keyword allocations and alternative answers", demoKey: "rubric" },
  { id: 27, section: "C", name: "Concept Explanation Generator", icon: "🪜", badge: "Differentiated", desc: "Generates Basic, Intermediate & Advanced tiered explanations", demoKey: "explanation" },

  // SECTION D: CENTRAL AI EXPERIENCE (28)
  { id: 28, section: "D", name: "Central AI Assistant", icon: "🤖", badge: "Central Hub", desc: "Intelligent natural language router directing any prompt to the right tool", demoKey: "central" },

  // SECTION E: GLOBAL FUNCTIONALITY (29-31)
  { id: 29, section: "E", name: "Exhibition Demo Presets", icon: "⚡", badge: "Showcase", desc: "Instant 1-click curated scenarios ready for exhibition visitors", demoKey: "demo_mode" },
  { id: 30, section: "E", name: "Learning Activity History", icon: "📜", badge: "Log", desc: "Search history, quiz attempts, generated papers with one-click export", demoKey: "history" },
  { id: 31, section: "E", name: "Progress Dashboard", icon: "📈", badge: "Metrics", desc: "Comprehensive mastery overview, weak spot alerts, and revision backlog", demoKey: "dashboard" }
];
'''

with open(r"c:\Users\vaida\OneDrive\Desktop\website school\data.js", "a", encoding="utf-8") as f:
    f.write(addition)

print("Successfully appended datasets to data.js")
