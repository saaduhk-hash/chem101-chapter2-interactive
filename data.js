/* ===== Data for the Chapter 2 interactive lecture ===== */

const SYMBOLS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");

const NAMES = "Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminum Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Cesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson".split(" ");

const NONMETALS = ["H","He","C","N","O","F","Ne","P","S","Cl","Ar","Se","Br","Kr","I","Xe","Rn"]; // 17
const METALLOIDS = ["B","Si","Ge","As","Sb","Te","Po","At"]; // 8
const DIATOMIC = ["H","N","O","F","Cl","Br","I"];

/* Common ions as shown on the periodic table (Fig. 2.11) */
const COMMON_IONS = {
  H:"+1/−1", Li:"+1", Na:"+1", K:"+1", Rb:"+1", Cs:"+1",
  Mg:"+2", Ca:"+2", Sr:"+2", Ba:"+2",
  Al:"+3", C:"−4", N:"−3", P:"−3", O:"−2", S:"−2", Se:"−2", Te:"−2",
  F:"−1", Cl:"−1", Br:"−1", I:"−1",
  Cr:"+2/+3", Mn:"+2/+3", Fe:"+2/+3", Co:"+2/+3", Ni:"+2", Cu:"+1/+2", Zn:"+2",
  Ag:"+1", Cd:"+2", Sn:"+2/+4", Hg:"+1/+2", Pb:"+2/+4"
};

/* Dalton postulates + modern view */
const POSTULATES = [
  { t: "All matter (element, compound or mixture) is made of extremely small particles called <b>atoms</b>.", m: "✅ Still true. Atoms are the building blocks of all matter." },
  { t: "All atoms of a given element are <b>identical</b>: same size, mass and chemical properties. Atoms of different elements have different masses and properties.", m: "⚠ Modified: <b>isotopes</b> of an element have different masses (different numbers of neutrons) but the same chemical properties." },
  { t: "<b>Compounds</b> are made of atoms of two or more different elements, in fixed ratios.", m: "✅ Still true. This explains the Law of Definite Proportions and the Law of Multiple Proportions." },
  { t: "A chemical reaction only separates, combines or rearranges atoms. Atoms are <b>indivisible</b> and are neither created nor destroyed in a reaction.", m: "⚠ Atoms <b>are divisible</b> into electrons, protons and neutrons. It is still true that chemical reactions don't create or destroy atoms (Law of Conservation of Mass)." }
];

/* Law of multiple proportions sets: mass of element2 combining with 1 g of element1 */
const MULTIPLE = [
  { label: "C & O", e1: "C", e2: "O", m1: 12.01, m2: 16.00, comps: [["CO", 1, 1], ["CO₂", 1, 2]] },
  { label: "N & O", e1: "N", e2: "O", m1: 14.01, m2: 16.00, comps: [["N₂O", 2, 1], ["NO", 1, 1], ["NO₂", 1, 2]] },
  { label: "S & O", e1: "S", e2: "O", m1: 32.07, m2: 16.00, comps: [["SO₂", 1, 2], ["SO₃", 1, 3]] },
  { label: "H & O", e1: "H", e2: "O", m1: 1.008, m2: 16.00, comps: [["H₂O", 2, 1], ["H₂O₂", 2, 2]] }
];

/* Conservation of mass reactions */
const MASSES = { H: 1.008, F: 19.00, N: 14.01, Na: 22.99, O: 16.00, Cl: 35.45, C: 12.01 };
const REACTIONS = [
  { eq: "H₂ + F₂ → 2HF", left: [[1, { H: 2 }], [1, { F: 2 }]], right: [[2, { H: 1, F: 1 }]] },
  { eq: "N₂ + 3H₂ → 2NH₃", left: [[1, { N: 2 }], [3, { H: 2 }]], right: [[2, { N: 1, H: 3 }]] },
  { eq: "NaOH + HCl → NaCl + H₂O", left: [[1, { Na: 1, O: 1, H: 1 }], [1, { H: 1, Cl: 1 }]], right: [[1, { Na: 1, Cl: 1 }], [1, { H: 2, O: 1 }]] },
  { eq: "CH₄ + 2O₂ → CO₂ + 2H₂O", left: [[1, { C: 1, H: 4 }], [2, { O: 2 }]], right: [[1, { C: 1, O: 2 }], [2, { H: 2, O: 1 }]] }
];

/* Particle-counting practice (from slides) */
const NUCLIDES = [
  { s: "C", A: 14, Z: 6, q: 0 }, { s: "C", A: 11, Z: 6, q: 0 }, { s: "Cu", A: 63, Z: 29, q: 0 },
  { s: "Pu", A: 239, Z: 94, q: 0 }, { s: "Al", A: 26, Z: 13, q: 0 }, { s: "O", A: 17, Z: 8, q: 0 },
  { s: "Hg", A: 202, Z: 80, q: 0 }, { s: "Ti", A: 48, Z: 22, q: 0 }, { s: "Na", A: 20, Z: 11, q: 0 },
  { s: "Na", A: 22, Z: 11, q: 0 }, { s: "Al", A: 27, Z: 13, q: 3 }, { s: "Se", A: 78, Z: 34, q: -2 },
  { s: "Fe", A: 56, Z: 26, q: 3 }, { s: "S", A: 32, Z: 16, q: -2 }, { s: "U", A: 235, Z: 92, q: 0 },
  { s: "Cl", A: 37, Z: 17, q: -1 }, { s: "Mg", A: 24, Z: 12, q: 2 }, { s: "N", A: 15, Z: 7, q: -3 }
];

/* Molecules/ions sorting game */
const CLASSIFY = [
  { f: "H2", c: "diatomic" }, { f: "N2", c: "diatomic" }, { f: "O2", c: "diatomic" }, { f: "Br2", c: "diatomic" },
  { f: "HCl", c: "diatomic" }, { f: "CO", c: "diatomic" }, { f: "O3", c: "polyatomic" }, { f: "H2O", c: "polyatomic" },
  { f: "NH3", c: "polyatomic" }, { f: "CH4", c: "polyatomic" }, { f: "Na^+", c: "ion" }, { f: "Cl^-", c: "ion" },
  { f: "NH4^+", c: "ion" }, { f: "OH^-", c: "ion" }, { f: "CO3^2-", c: "ion" }, { f: "Mg^2+", c: "ion" },
  { f: "NO3^-", c: "ion" }, { f: "I2", c: "diatomic" }, { f: "CO2", c: "polyatomic" }, { f: "C6H12O6", c: "polyatomic" }
];

/* Table 2.3 cations (H+ excluded) */
const CATIONS = [
  { f: "Al", q: 3, n: "aluminum" }, { f: "NH4", q: 1, n: "ammonium", poly: true }, { f: "Ba", q: 2, n: "barium" },
  { f: "Cd", q: 2, n: "cadmium" }, { f: "Ca", q: 2, n: "calcium" }, { f: "Cs", q: 1, n: "cesium" },
  { f: "Cr", q: 3, n: "chromium(III)", alt: "chromic" }, { f: "Co", q: 2, n: "cobalt(II)", alt: "cobaltous" },
  { f: "Cu", q: 1, n: "copper(I)", alt: "cuprous" }, { f: "Cu", q: 2, n: "copper(II)", alt: "cupric" },
  { f: "Fe", q: 2, n: "iron(II)", alt: "ferrous" }, { f: "Fe", q: 3, n: "iron(III)", alt: "ferric" },
  { f: "Pb", q: 2, n: "lead(II)", alt: "plumbous" }, { f: "Li", q: 1, n: "lithium" }, { f: "Mg", q: 2, n: "magnesium" },
  { f: "Mn", q: 2, n: "manganese(II)", alt: "manganous" }, { f: "Hg2", q: 2, n: "mercury(I)", alt: "mercurous", poly: true },
  { f: "Hg", q: 2, n: "mercury(II)", alt: "mercuric" }, { f: "K", q: 1, n: "potassium" }, { f: "Rb", q: 1, n: "rubidium" },
  { f: "Ag", q: 1, n: "silver" }, { f: "Na", q: 1, n: "sodium" }, { f: "Sr", q: 2, n: "strontium" },
  { f: "Sn", q: 2, n: "tin(II)", alt: "stannous" }, { f: "Zn", q: 2, n: "zinc" }
];

/* Table 2.3 anions */
const ANIONS = [
  { f: "Br", q: 1, n: "bromide" }, { f: "CO3", q: 2, n: "carbonate", poly: true }, { f: "ClO3", q: 1, n: "chlorate", poly: true },
  { f: "Cl", q: 1, n: "chloride" }, { f: "CrO4", q: 2, n: "chromate", poly: true }, { f: "CN", q: 1, n: "cyanide", poly: true },
  { f: "Cr2O7", q: 2, n: "dichromate", poly: true }, { f: "H2PO4", q: 1, n: "dihydrogen phosphate", poly: true },
  { f: "F", q: 1, n: "fluoride" }, { f: "H", q: 1, n: "hydride" },
  { f: "HCO3", q: 1, n: "hydrogen carbonate", alt: "bicarbonate", poly: true },
  { f: "HPO4", q: 2, n: "hydrogen phosphate", poly: true }, { f: "HSO4", q: 1, n: "hydrogen sulfate", alt: "bisulfate", poly: true },
  { f: "OH", q: 1, n: "hydroxide", poly: true }, { f: "I", q: 1, n: "iodide" }, { f: "NO3", q: 1, n: "nitrate", poly: true },
  { f: "N", q: 3, n: "nitride" }, { f: "NO2", q: 1, n: "nitrite", poly: true }, { f: "O", q: 2, n: "oxide" },
  { f: "MnO4", q: 1, n: "permanganate", poly: true }, { f: "O2", q: 2, n: "peroxide", poly: true },
  { f: "PO4", q: 3, n: "phosphate", poly: true }, { f: "SO4", q: 2, n: "sulfate", poly: true }, { f: "S", q: 2, n: "sulfide" },
  { f: "SO3", q: 2, n: "sulfite", poly: true }, { f: "SCN", q: 1, n: "thiocyanate", poly: true }
];

/* Table 2.2 */
const IDE = [
  ["Group 4A", [["C", "carbide", "C^4-"], ["Si", "silicide", "Si^4-"]]],
  ["Group 5A", [["N", "nitride", "N^3-"], ["P", "phosphide", "P^3-"]]],
  ["Group 6A", [["O", "oxide", "O^2-"], ["S", "sulfide", "S^2-"], ["Se", "selenide", "Se^2-"], ["Te", "telluride", "Te^2-"]]],
  ["Group 7A", [["F", "fluoride", "F^-"], ["Cl", "chloride", "Cl^-"], ["Br", "bromide", "Br^-"], ["I", "iodide", "I^-"]]]
];

/* Transition metal compounds: find the charge */
const TM = [
  { f: "FeCl2", metal: "Fe", mn: "iron", nm: 1, an: "Cl", anName: "chloride", na: 2, aq: 1, classical: "ferrous chloride" },
  { f: "FeCl3", metal: "Fe", mn: "iron", nm: 1, an: "Cl", anName: "chloride", na: 3, aq: 1, classical: "ferric chloride" },
  { f: "Cr2S3", metal: "Cr", mn: "chromium", nm: 2, an: "S", anName: "sulfide", na: 3, aq: 2, classical: "chromic sulfide" },
  { f: "CuCl", metal: "Cu", mn: "copper", nm: 1, an: "Cl", anName: "chloride", na: 1, aq: 1, classical: "cuprous chloride" },
  { f: "CuCl2", metal: "Cu", mn: "copper", nm: 1, an: "Cl", anName: "chloride", na: 2, aq: 1, classical: "cupric chloride" },
  { f: "Cu(NO3)2", metal: "Cu", mn: "copper", nm: 1, an: "NO3", anName: "nitrate", na: 2, aq: 1, classical: "cupric nitrate" },
  { f: "PbO2", metal: "Pb", mn: "lead", nm: 1, an: "O", anName: "oxide", na: 2, aq: 2, classical: "plumbic oxide" },
  { f: "MnO", metal: "Mn", mn: "manganese", nm: 1, an: "O", anName: "oxide", na: 1, aq: 2, classical: "manganous oxide" }
];

/* Molecular compound namer */
const MOL_FIRST = [["B","boron"],["C","carbon"],["Si","silicon"],["N","nitrogen"],["P","phosphorus"],["As","arsenic"],["S","sulfur"],["Se","selenium"],["Cl","chlorine"],["Br","bromine"],["I","iodine"],["Xe","xenon"],["H","hydrogen"],["O","oxygen"]];
const MOL_SECOND = [["O","oxide"],["F","fluoride"],["Cl","chloride"],["Br","bromide"],["I","iodide"],["S","sulfide"],["N","nitride"],["P","phosphide"],["Se","selenide"],["C","carbide"]];
const PREFIXES = ["", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa", "nona", "deca"];
const MOL_PRESETS = [["C",1,"O",1],["C",1,"O",2],["S",1,"O",2],["S",1,"O",3],["N",1,"F",3],["N",2,"O",4],["N",2,"O",1],["N",1,"O",2],["P",1,"Cl",3],["P",1,"Cl",5],["Si",1,"Cl",4],["P",4,"O",10],["C",1,"S",2],["N",2,"Cl",4],["Si",1,"C",1]];

/* Binary acids (Table 2.5) */
const BIN_ACIDS = [
  { an: "F^-", ann: "fluoride", f: "HF", gas: "hydrogen fluoride", aq: "hydrofluoric acid" },
  { an: "Cl^-", ann: "chloride", f: "HCl", gas: "hydrogen chloride", aq: "hydrochloric acid" },
  { an: "Br^-", ann: "bromide", f: "HBr", gas: "hydrogen bromide", aq: "hydrobromic acid" },
  { an: "I^-", ann: "iodide", f: "HI", gas: "hydrogen iodide", aq: "hydroiodic acid" },
  { an: "CN^-", ann: "cyanide", f: "HCN", gas: "hydrogen cyanide", aq: "hydrocyanic acid" },
  { an: "S^2-", ann: "sulfide", f: "H2S", gas: "hydrogen sulfide", aq: "hydrosulfuric acid" }
];

/* Oxoacid families: [per, ic, ous, hypo]; each = [acid formula, acid name, anion formula, anion name] or null */
const OXO = {
  Cl: [["HClO4","perchloric acid","ClO4^-","perchlorate"],["HClO3","chloric acid","ClO3^-","chlorate"],["HClO2","chlorous acid","ClO2^-","chlorite"],["HClO","hypochlorous acid","ClO^-","hypochlorite"]],
  Br: [["HBrO4","perbromic acid","BrO4^-","perbromate"],["HBrO3","bromic acid","BrO3^-","bromate"],["HBrO2","bromous acid","BrO2^-","bromite"],["HBrO","hypobromous acid","BrO^-","hypobromite"]],
  I:  [["HIO4","periodic acid","IO4^-","periodate"],["HIO3","iodic acid","IO3^-","iodate"],["HIO2","iodous acid","IO2^-","iodite"],["HIO","hypoiodous acid","IO^-","hypoiodite"]],
  N:  [null,["HNO3","nitric acid","NO3^-","nitrate"],["HNO2","nitrous acid","NO2^-","nitrite"],null],
  S:  [null,["H2SO4","sulfuric acid","SO4^2-","sulfate"],["H2SO3","sulfurous acid","SO3^2-","sulfite"],null],
  P:  [null,["H3PO4","phosphoric acid","PO4^3-","phosphate"],["H3PO3","phosphorous acid","PO3^3-","phosphite"],null],
  C:  [null,["H2CO3","carbonic acid","CO3^2-","carbonate"],null,null]
};

/* Stepwise H+ removal */
const HREMOVE = {
  H3PO4: [["H3PO4","phosphoric acid"],["H2PO4^-","dihydrogen phosphate"],["HPO4^2-","hydrogen phosphate"],["PO4^3-","phosphate"]],
  H2SO4: [["H2SO4","sulfuric acid"],["HSO4^-","hydrogen sulfate (bisulfate)"],["SO4^2-","sulfate"]],
  H2CO3: [["H2CO3","carbonic acid"],["HCO3^-","hydrogen carbonate (bicarbonate)"],["CO3^2-","carbonate"]]
};

/* Hydrates */
const HY_SALTS = [["BaCl2","barium chloride",2],["LiCl","lithium chloride",1],["MgSO4","magnesium sulfate",7],["Sr(NO3)2","strontium nitrate",4],["CuSO4","copper(II) sulfate",5],["Na2CO3","sodium carbonate",10],["CaSO4","calcium sulfate",2]];

/* Table 2.7 */
const COMMON_NAMES = [
  ["H2O","Water","dihydrogen monoxide"],["NH3","Ammonia","trihydrogen nitride"],["CO2","Dry ice","solid carbon dioxide"],
  ["NaCl","Table salt","sodium chloride"],["N2O","Laughing gas","dinitrogen monoxide"],["CaCO3","Marble, chalk, limestone","calcium carbonate"],
  ["CaO","Quicklime","calcium oxide"],["Ca(OH)2","Slaked lime","calcium hydroxide"],["NaHCO3","Baking soda","sodium hydrogen carbonate"],
  ["Na2CO3·10H2O","Washing soda","sodium carbonate decahydrate"],["MgSO4·7H2O","Epsom salt","magnesium sulfate heptahydrate"],
  ["Mg(OH)2","Milk of magnesia","magnesium hydroxide"],["CaSO4·2H2O","Gypsum","calcium sulfate dihydrate"]
];

/* Static quiz bank: [question, [options], correctIndex, explanation] */
const QUIZ_BANK = [
  ["Which part of Dalton's atomic theory was later shown to be wrong because of isotopes?", ["All atoms of an element are identical", "Compounds contain more than one element", "Atoms are rearranged in reactions", "Matter is made of atoms"], 0, "Isotopes are atoms of the same element with different masses."],
  ["Who discovered the electron using the cathode ray tube?", ["J. J. Thomson", "Ernest Rutherford", "Robert Millikan", "James Chadwick"], 0, "Thomson (Nobel Prize 1906)."],
  ["Millikan's oil-drop experiment measured…", ["the charge of the electron", "the mass of the proton", "the size of the nucleus", "the charge-to-mass ratio of α particles"], 0, "e = −1.6022 × 10⁻¹⁹ C; together with e/m this gave the electron's mass."],
  ["Which radiation is NOT deflected by charged plates?", ["Gamma (γ) rays", "Alpha (α) particles", "Beta (β) particles", "Cathode rays"], 0, "γ rays have no charge."],
  ["Beta (β) particles are…", ["electrons", "helium nuclei", "neutrons", "protons"], 0, "β particles are fast electrons (charge −1)."],
  ["In the gold-foil experiment, most α-particles passed straight through. This shows that…", ["most of the atom is empty space", "the nucleus is negatively charged", "electrons are heavy", "atoms are indivisible"], 0, "Only a few were deflected, so most of the atom is empty."],
  ["A few α-particles bounced straight back from the gold foil. This shows that…", ["the positive charge and mass are packed into a tiny nucleus", "electrons repel α-particles", "gold is magnetic", "the atom is a uniform positive sphere"], 0, "Only a tiny, dense, positive nucleus could turn an α particle back."],
  ["Thomson's model is compared to a…", ["watermelon", "solar system", "marble in a stadium", "cloud"], 0, "Positive 'red part' with negative 'seeds' (electrons)."],
  ["Who discovered the neutron?", ["James Chadwick (1932)", "J. J. Thomson (1897)", "Rutherford (1911)", "Dalton (1808)"], 0, "He bombarded beryllium with α particles."],
  ["The mass of a proton is about ___ times the mass of an electron.", ["1840", "100", "2", "10⁵"], 0, "mass p ≈ mass n ≈ 1840 × mass e⁻."],
  ["Atomic radius ÷ nuclear radius is about…", ["10⁵", "10²", "10", "10¹⁰"], 0, "Stadium vs marble."],
  ["Isotopes have the same number of ___ but different numbers of ___.", ["protons; neutrons", "neutrons; protons", "electrons; protons", "protons; electrons"], 0, "Same Z, different A."],
  ["How many metalloids are there (as taught in this chapter)?", ["8", "17", "5", "10"], 0, "B, Si, Ge, As, Sb, Te, Po, At."],
  ["How many nonmetals are there (as taught in this chapter)?", ["17", "8", "22", "11"], 0, "Including H and the noble gases."],
  ["Which elements exist as single (monatomic) atoms?", ["Noble gases", "Halogens", "Alkali metals", "Metalloids"], 0, "He, Ne, Ar, Kr, Xe, Rn."],
  ["A horizontal row in the periodic table is a…", ["period", "group", "family", "block"], 0, "Groups (families) are the vertical columns."],
  ["What is the empirical formula of C₆H₁₂O₆?", ["CH₂O", "C₂H₄O₂", "C₆H₁₂O₆", "CHO"], 0, "Divide every subscript by 6."],
  ["What is the empirical formula of N₂H₄?", ["NH₂", "N₂H₄", "NH₄", "N₂H"], 0, "Divide by 2."],
  ["Which model shows the atoms in a molecule but NOT the bonds?", ["Space-filling model", "Ball-and-stick model", "Structural formula", "Molecular formula"], 0, ""],
  ["A cation is formed when a neutral atom…", ["loses electrons", "gains electrons", "gains protons", "loses neutrons"], 0, ""],
  ["What is the name of FeCl₃ in the classical (-ous/-ic) system?", ["ferric chloride", "ferrous chloride", "iron trichloride", "iron chloride"], 0, "-ic is used for the higher charge (Fe³⁺)."],
  ["What is the name of N₂O₄?", ["dinitrogen tetroxide", "nitrogen oxide", "dinitrogen tetraoxide only", "nitrogen(IV) oxide"], 0, "For oxides the 'a' of tetra is usually dropped."],
  ["What is the name of PCl₃?", ["phosphorus trichloride", "monophosphorus trichloride", "phosphorus chloride", "triphosphorus chloride"], 0, "'mono-' is left off the first element."],
  ["HCl dissolved in water is called…", ["hydrochloric acid", "hydrogen chloride", "chloric acid", "chlorous acid"], 0, ""],
  ["HClO₄ is…", ["perchloric acid", "chloric acid", "chlorous acid", "hypochlorous acid"], 0, "One more O than chloric acid (HClO₃)."],
  ["HNO₂ is…", ["nitrous acid", "nitric acid", "hyponitrous acid", "pernitric acid"], 0, "One fewer O than nitric acid (HNO₃)."],
  ["HBrO is…", ["hypobromous acid", "bromous acid", "bromic acid", "hydrobromic acid"], 0, "Two fewer O than bromic acid (HBrO₃)."],
  ["H₂PO₄⁻ is named…", ["dihydrogen phosphate", "hydrogen phosphate", "phosphite", "phosphoric acid"], 0, "Two H⁺ are still attached."],
  ["H₃PO₃ is named…", ["phosphorous acid", "phosphoric acid", "hypophosphorous acid", "perphosphoric acid"], 0, "One fewer O than phosphoric acid H₃PO₄."],
  ["IO₄⁻ is named…", ["periodate", "iodate", "iodite", "hypoiodite"], 0, "From periodic acid, HIO₄."],
  ["A base is a substance that yields ___ in water.", ["OH⁻ ions", "H⁺ ions", "Cl⁻ ions", "H₂O molecules"], 0, ""],
  ["MgSO₄·7H₂O is named…", ["magnesium sulfate heptahydrate", "magnesium sulfate hexahydrate", "magnesium sulfite heptahydrate", "Epsom sulfate"], 0, "It is also known as Epsom salt."],
  ["The common name of NaHCO₃ is…", ["baking soda", "washing soda", "quicklime", "slaked lime"], 0, "Systematic name: sodium hydrogen carbonate."],
  ["The common name of CaO is…", ["quicklime", "slaked lime", "chalk", "gypsum"], 0, "Ca(OH)₂ is slaked lime."],
  ["Which formula is correct for mercury(I) nitrite?", ["Hg₂(NO₂)₂", "HgNO₂", "Hg(NO₂)₂", "Hg₂NO₂"], 0, "Mercury(I) exists as the pair Hg₂²⁺."],
  ["Law of multiple proportions: the masses of O that combine with 1 g of C in CO and CO₂ are in the ratio…", ["1 : 2", "1 : 1", "3 : 4", "2 : 3"], 0, ""],
  ["What is the formula of calcium phosphate?", ["Ca₃(PO₄)₂", "CaPO₄", "Ca₂(PO₄)₃", "Ca₃PO₄"], 0, "3(+2) + 2(−3) = 0"],
  ["Ionic compounds are usually formed between…", ["a metal and a nonmetal", "two nonmetals", "two noble gases", "two metalloids"], 0, ""]
];
