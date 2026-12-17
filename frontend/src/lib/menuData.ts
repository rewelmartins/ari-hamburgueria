export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  categoryId: string;
  categoryName: string;
  badge?: string;
  popular?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  badge: string;
  items: MenuItem[];
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
}

const product = (
  categoryId: string,
  categoryName: string,
  item: Omit<MenuItem, "categoryId" | "categoryName">,
): MenuItem => ({ ...item, categoryId, categoryName });

export const menuCategories: MenuCategory[] = [
  {
    id: "hamburgueres",
    name: "Hambúrgueres",
    badge: "Artesanais & Smash",
    items: [
      product("hamburgueres", "Hambúrgueres", { id: "prod_6738747", name: "O preferido - Linha Baratissímos", price: 21, description: "Pão brioche, dois smashs com queijo cheddar, maionese caseira, bacon defumado. Acompanha batata chips croc croc.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6738747/picture/medium/220218220901", badge: "Mais Pedido", popular: true }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6738757", name: "Cebolari - Linha Baratissímos", price: 20, description: "Pão brioche, dois smashs com queijo cheddar, molho stick e cebola caramelizada.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6738757/picture/medium/220218220904", badge: "Top Vendas", popular: true }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6738716", name: "Millennials - Linha Baratissímos", price: 20, description: "Pão brioche, dois smashs com queijo prato, molho millennials, tomate, picles caseiro.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6738716/picture/medium/220218220908" }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6009833", name: "Kids", price: 14, description: "Pão Brioche selado na manteiga, blend bovino 90g, queijo prato derretido e ketchup.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6009833/picture/medium/220218220916", badge: "Para Crianças" }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6009849", name: "Valente", price: 24, description: "Pão Brioche selado na manteiga, blend bovino 120g, queijo prato derretido, molho barbecue e bacon crocante.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6009849/picture/medium/220320221244", badge: "Destaque da Casa", popular: true }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6009859", name: "Chicken Crispy", price: 24, description: "Pão Brioche selado na manteiga, marinese, sobrecoxa desossada marinada no buttermilk empanada super crocante.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6009859/picture/medium/220214005542", badge: "Frango Crocante" }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6037639", name: "Smashari", price: 30, description: "Pão Brioche selado na manteiga, molho millennials, picles caseiro, três smashs (150g no total) e muito queijo derretido.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6037639/picture/medium/220218220926", badge: "Triplo Smash", popular: true }),
      product("hamburgueres", "Hambúrgueres", { id: "prod_6009886", name: "Chicken Barbecue", price: 22, description: "Pão Brioche selado na manteiga, maionese especial, sobrecoxa desossada marinada no buttermilk com barbecue artesanal.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6009886/picture/medium/220214005555" }),
    ],
  },
  {
    id: "combos",
    name: "Combos Individuais",
    badge: "Burger + Batata + Coca",
    items: [
      product("combos", "Combos Individuais", { id: "combo_6010667", name: "Combo Kids", price: 21, description: "Pão Brioche selado na manteiga, blend bovino 90g, queijo prato derretido e ketchup + Batata Croc Croc + Coca-Cola 220ml.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6010667/picture/medium/220218222940", badge: "Econômico" }),
      product("combos", "Combos Individuais", { id: "combo_6010679", name: "Combo Valente", price: 31, description: "Pão Brioche selado na manteiga, blend bovino 120g, queijo prato derretido, molho barbecue + Batata Croc Croc + Coca-Cola 220ml.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6010679/picture/medium/220320221302", badge: "Combo Campeão", popular: true }),
      product("combos", "Combos Individuais", { id: "combo_6010709", name: "Combo Chicken Crispy", price: 31, description: "Pão Brioche selado na manteiga, maionese, sobrecoxa desossada marinada no buttermilk crocante + Batata Croc Croc + Coca-Cola 220ml.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6010709/picture/medium/220214005511" }),
      product("combos", "Combos Individuais", { id: "combo_6037673", name: "Combo Smashari", price: 37, description: "Pão brioche selado na manteiga, molho millennials, picles caseiro, três smashs (150g) + Batata Croc Croc + Coca-Cola 220ml.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6037673/picture/medium/220218222949", badge: "Mega Combo", popular: true }),
      product("combos", "Combos Individuais", { id: "combo_6010743", name: "Combo Chicken Barbecue", price: 29, description: "Pão Brioche selado na manteiga, maionese, sobrecoxa buttermilk com molho barbecue + Batata Croc Croc + Coca-Cola 220ml.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/6010743/picture/medium/220214005500" }),
    ],
  },
  {
    id: "acompanhamentos",
    name: "Acompanhamentos",
    badge: "Batatas Croc Croc",
    items: [
      product("acompanhamentos", "Acompanhamentos", { id: "acomp_1767027", name: "Croc Croc", price: 6, description: "Batata frita chips caseira com especiarias individual.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/1767027/picture/medium/220107220035", badge: "Clássico", popular: true }),
      product("acompanhamentos", "Acompanhamentos", { id: "acomp_1767067", name: "Croc Croc com Creme de Cheddar e Bacon", price: 10, description: "Batata frita chips caseira com especiarias, creme de cheddar cremoso e cubos de bacon crocante, porção individual.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/1767067/picture/medium/220107220039", badge: "Cheddar & Bacon", popular: true }),
      product("acompanhamentos", "Acompanhamentos", { id: "acomp_2895852", name: "Croc Croc da galera", price: 18, description: "Batata frita chips caseira com especiarias, creme de cheddar e bacon (porção família/amigos para até três pessoas).", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/2895852/picture/medium/220107220052", badge: "Para Compartilhar" }),
    ],
  },
  {
    id: "bebidas",
    name: "Bebidas",
    badge: "Refrescantes",
    items: [
      product("bebidas", "Bebidas", { id: "beb_2829387", name: "Coca-Cola 220ml", price: 3.5, description: "Lata 220ml gelada.", image: "https://www.goomer.app/webmenu/ari-hamburgueria-delivery/product/2829387/picture/medium/211023210128", badge: "Geladinha", popular: true }),
    ],
  },
];

export const meatPoints: AddonOption[] = [
  { id: "ponto_ao_ponto", label: "Ao ponto (suculento e rosado)", price: 0 },
  { id: "ponto_bem_passado", label: "Bem passado", price: 0 },
  { id: "ponto_ponto_menos", label: "Ao ponto para menos", price: 0 },
];

export const addOns: AddonOption[] = [
  { id: "add_smash_extra", label: "Smash extra 50g + queijo", price: 7 },
  { id: "add_bacon_extra", label: "Bacon defumado extra (fatias)", price: 5 },
  { id: "add_cheddar_creme", label: "Pote de creme de cheddar (50g)", price: 4.5 },
  { id: "add_cebola_caram", label: "Cebola caramelizada extra", price: 3.5 },
  { id: "add_molho_millennials", label: "Molho Millennials da casa (pote)", price: 3 },
  { id: "add_picles", label: "Picles caseiro extra", price: 2.5 },
];

export const removals = ["Sem picles", "Sem cebola", "Sem molho", "Sem bacon"];

export const allMenuItems = menuCategories.flatMap((category) => category.items);
