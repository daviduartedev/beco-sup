/**
 * Dados de teste do catálogo para o seed local.
 * Marcas e preços são fictícios. As fotos vêm do Unsplash (veja fotos/CREDITOS.md).
 */
export const categories = [
  { slug: "whey", name: "Whey", position: 1 },
  { slug: "creatina", name: "Creatina", position: 2 },
  { slug: "pre-treino", name: "Pré-treino", position: 3 },
  { slug: "vitaminas", name: "Vitaminas", position: 4 },
  { slug: "aminoacidos", name: "Aminoácidos", position: 5 },
];

export const products = [
  { slug: "whey-concentrado-900-chocolate", name: "Whey concentrado", brand: "Beco Lab", category: "whey", size: "900 g", flavor: "Chocolate", price_cents: 12990, availability: "disponivel", status: "publicado", description: "Proteína concentrada do soro do leite para o pós-treino e para completar a proteína do dia.", photos: ["whey-concentrado-900-chocolate.jpg", "whey-concentrado-900-chocolate-2.jpg"] },
  { slug: "creatina-monohidratada-300", name: "Creatina monohidratada", brand: "Ponto Forte", category: "creatina", size: "300 g", flavor: "Sem sabor", price_cents: 7990, availability: "disponivel", status: "publicado", description: "Creatina pura em pó, sem sabor, para misturar em água ou no shake.", photos: ["creatina-monohidratada-300.jpg", "creatina-monohidratada-300-2.jpg"] },
  { slug: "pre-treino-citrico-200-limao", name: "Pré-treino cítrico", brand: "Beco Lab", category: "pre-treino", size: "200 g", flavor: "Limão", price_cents: 8990, availability: "disponivel", status: "publicado", photos: ["pre-treino-citrico-200-limao.jpg"] },
];
