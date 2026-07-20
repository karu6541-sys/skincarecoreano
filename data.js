// data.js — Catálogo precargado de Skin Control (no editable por el usuario)
// Los productos/ingredientes son de referencia general, no recomendaciones médicas.

const STEP_LABELS = {
  cleanser: "Limpiador",
  double_cleanse: "Doble limpieza",
  toner: "Tónico",
  essence: "Esencia",
  serum: "Sérum",
  eye_cream: "Contorno de ojos",
  moisturizer: "Hidratante",
  spf: "Protector solar",
  exfoliant: "Exfoliante",
  mask: "Mascarilla",
  facial_oil: "Aceite facial",
  other: "Otro",
};

const MORNING_STEPS = ["cleanser", "toner", "essence", "serum", "eye_cream", "moisturizer", "spf"];
const NIGHT_STEPS = ["double_cleanse", "toner", "exfoliant", "essence", "serum", "eye_cream", "mask", "facial_oil", "moisturizer"];

const CATALOG = [
  { id: "c1", name: "Limpiador en aceite", category: "Limpiador", skinTypes: ["grasa", "mixta", "seca", "sensible"],
    description: "Primer paso de la doble limpieza. Disuelve protector solar, maquillaje y exceso de sebo sin resecar la piel." },
  { id: "c2", name: "Limpiador en espuma o gel", category: "Limpiador", skinTypes: ["grasa", "mixta"],
    description: "Segundo paso de la doble limpieza. Termina de limpiar impurezas solubles en agua y deja la piel lista para el tónico." },
  { id: "c3", name: "Agua micelar", category: "Limpiador", skinTypes: ["sensible", "seca"],
    description: "Alternativa suave para retirar maquillaje ligero sin fricción, ideal para pieles sensibles o días sin productos pesados." },
  { id: "c4", name: "Tónico hidratante", category: "Tónico/Esencia", skinTypes: ["seca", "sensible", "mixta"],
    description: "Reequilibra el pH de la piel después de limpiar y prepara la superficie para absorber mejor los siguientes pasos." },
  { id: "c5", name: "Esencia fermentada", category: "Tónico/Esencia", skinTypes: ["mixta", "seca", "grasa"],
    description: "Paso característico del skincare coreano: aporta hidratación ligera y nutrientes fermentados antes del sérum." },
  { id: "c6", name: "Sérum de niacinamida", category: "Ingrediente activo", skinTypes: ["grasa", "mixta"],
    description: "Ayuda a afinar la apariencia de los poros y a equilibrar el brillo a lo largo del día." },
  { id: "c7", name: "Sérum de centella asiática", category: "Ingrediente activo", skinTypes: ["sensible", "grasa"],
    description: "Muy usado para calmar la piel y dar sensación de confort después de la limpieza o la exfoliación." },
  { id: "c8", name: "Ácido hialurónico", category: "Ingrediente activo", skinTypes: ["seca", "mixta", "sensible", "grasa"],
    description: "Ayuda a retener agua en las capas superficiales de la piel, aportando sensación de hidratación y suavidad." },
  { id: "c9", name: "Extracto de caracol", category: "Ingrediente activo", skinTypes: ["seca", "mixta"],
    description: "Ingrediente clásico del K-beauty, asociado a la sensación de piel más elástica y con brillo saludable." },
  { id: "c10", name: "Contorno de ojos con cafeína", category: "Tratamiento", skinTypes: ["seca", "mixta", "grasa", "sensible"],
    description: "Textura ligera pensada para la zona más fina de la piel, usada por la mañana o por la noche." },
  { id: "c11", name: "Hidratante en gel", category: "Hidratante", skinTypes: ["grasa", "mixta"],
    description: "Textura liviana que hidrata sin dejar sensación grasosa, ideal para climas cálidos o pieles con tendencia a brillar." },
  { id: "c12", name: "Crema hidratante nutritiva", category: "Hidratante", skinTypes: ["seca", "sensible"],
    description: "Textura más rica pensada para sellar la hidratación en pieles secas o durante la rutina de noche." },
  { id: "c13", name: "Protector solar tipo 'sunscreen' coreano", category: "Protector solar", skinTypes: ["grasa", "mixta", "seca", "sensible"],
    description: "Textura ligera, de rápida absorción, pensada para usarse todos los días como último paso de la mañana." },
  { id: "c14", name: "Exfoliante químico suave (PHA/BHA)", category: "Tratamiento", skinTypes: ["grasa", "mixta"],
    description: "Se usa algunas noches por semana para ayudar a renovar la superficie de la piel, no todos los días." },
  { id: "c15", name: "Mascarilla en lámina (sheet mask)", category: "Mascarilla", skinTypes: ["seca", "mixta", "sensible", "grasa"],
    description: "Paso opcional de la rutina de noche para un extra de hidratación puntual, empapada en esencia." },
  { id: "c16", name: "Aceite facial de rosa mosqueta", category: "Tratamiento", skinTypes: ["seca", "sensible"],
    description: "Último paso de la rutina de noche en pieles secas, ayuda a sellar todos los productos anteriores." },
];

// Sugerencia de rutina según resultado del quiz (a nivel orientativo, no médico)
const ROUTINE_SUGGESTIONS = {
  grasa: {
    morning: ["cleanser", "toner", "serum", "moisturizer", "spf"],
    night: ["double_cleanse", "toner", "serum", "moisturizer"],
    tip: "Priorizá texturas livianas en gel y no te saltees el protector solar aunque tu piel sea grasa.",
  },
  seca: {
    morning: ["cleanser", "toner", "essence", "serum", "moisturizer", "spf"],
    night: ["double_cleanse", "toner", "essence", "serum", "facial_oil", "moisturizer"],
    tip: "Sumá capas de hidratación (esencia + sérum + aceite) y elegí una crema más rica para la noche.",
  },
  mixta: {
    morning: ["cleanser", "toner", "essence", "serum", "moisturizer", "spf"],
    night: ["double_cleanse", "toner", "essence", "serum", "moisturizer"],
    tip: "Podés usar texturas livianas en la zona T y algo más nutritivo en las mejillas.",
  },
  sensible: {
    morning: ["cleanser", "toner", "serum", "moisturizer", "spf"],
    night: ["cleanser", "toner", "serum", "moisturizer"],
    tip: "Simplificá los pasos y evitá introducir varios productos nuevos a la vez.",
  },
};
