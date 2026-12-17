import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Flame,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import {
  addOns,
  allMenuItems,
  meatPoints,
  menuCategories,
  removals,
  type MenuItem,
} from "@/lib/menuData";

interface CartLine {
  id: string;
  product: MenuItem;
  quantity: number;
  meatPoint?: string;
  addons: string[];
  removals: string[];
  note: string;
  extrasPrice: number;
}

interface CheckoutForm {
  name: string;
  phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  reference: string;
  payment: string;
}

const CART_KEY = "ari-hamburgueria-cart";
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const emptyCheckout: CheckoutForm = {
  name: "",
  phone: "",
  street: "",
  number: "",
  neighborhood: "",
  complement: "",
  reference: "",
  payment: "pix",
};

function ProductCard({ item, onOpen }: { item: MenuItem; onOpen: (item: MenuItem) => void }) {
  return (
    <article
      data-testid={`product-card-${item.id}`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-stone-200/80 bg-white shadow-[0_8px_30px_rgba(57,35,18,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(57,35,18,0.13)]"
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onOpen(item);
      }}
      role="button"
      tabIndex={0}
    >
      <div className="relative aspect-[1.35/1] overflow-hidden bg-stone-100">
        <img
          data-testid={`product-image-${item.id}`}
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {item.badge ? (
          <Badge data-testid={`product-badge-${item.id}`} className="absolute left-3 top-3 border-0 bg-[#fff7ed] text-[#9a3412] shadow-sm">
            {item.badge}
          </Badge>
        ) : null}
        <span data-testid={`product-photo-label-${item.id}`} className="absolute bottom-3 right-3 rounded-full bg-stone-950/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
          Ver detalhes
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 data-testid={`product-name-${item.id}`} className="text-[1.05rem] font-extrabold leading-tight text-stone-900">{item.name}</h3>
          <span data-testid={`product-price-${item.id}`} className="price-font shrink-0 text-sm font-bold text-[#d93418]">{money(item.price)}</span>
        </div>
        <p data-testid={`product-description-${item.id}`} className="mt-2 line-clamp-3 text-sm leading-6 text-stone-500">{item.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <span data-testid={`product-category-${item.id}`} className="text-xs font-bold uppercase tracking-[0.13em] text-stone-400">{item.categoryName}</span>
          <Button
            data-testid={`add-to-cart-${item.id}`}
            type="button"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(item);
            }}
            className="rounded-full bg-[#e6391a] px-4 font-bold text-white shadow-[0_6px_18px_rgba(230,57,26,0.22)] hover:bg-[#c92f14] active:scale-95"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Adicionar
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [classicMode, setClassicMode] = useState(false);
  const [activeCategory, setActiveCategory] = useState("todos");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [selectedMeatPoint, setSelectedMeatPoint] = useState("ponto_ao_ponto");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedRemovals, setSelectedRemovals] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as CartLine[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutForm>(emptyCheckout);
  const [confirmation, setConfirmation] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmationText, setConfirmationText] = useState("");

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const visibleCategories = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return menuCategories
      .filter((category) => activeCategory === "todos" || activeCategory === category.id)
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => !normalizedSearch || `${item.name} ${item.description}`.toLocaleLowerCase("pt-BR").includes(normalizedSearch)),
      }))
      .filter((category) => category.items.length > 0);
  }, [activeCategory, search]);

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => sum + (line.product.price + line.extrasPrice) * line.quantity, 0);
  const discount = coupon.trim().toUpperCase() === "ARI10" ? subtotal * 0.1 : 0;
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 50 ? 0 : 6;
  const total = subtotal - discount + deliveryFee;
  const selectedExtrasPrice = addOns.filter((option) => selectedAddons.includes(option.id)).reduce((sum, option) => sum + option.price, 0);
  const productUsesMeatPoint = selectedProduct?.categoryId === "hamburgueres" || selectedProduct?.categoryId === "combos";

  const openProduct = (item: MenuItem) => {
    setSelectedProduct(item);
    setSelectedMeatPoint("ponto_ao_ponto");
    setSelectedAddons([]);
    setSelectedRemovals([]);
    setNote("");
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((current) => current.includes(id) ? current.filter((option) => option !== id) : [...current, id]);
  };

  const toggleRemoval = (label: string) => {
    setSelectedRemovals((current) => current.includes(label) ? current.filter((option) => option !== label) : [...current, label]);
  };

  const addSelectedToCart = () => {
    if (!selectedProduct) return;
    const line: CartLine = {
      id: `${selectedProduct.id}-${Date.now()}`,
      product: selectedProduct,
      quantity: 1,
      meatPoint: productUsesMeatPoint ? meatPoints.find((point) => point.id === selectedMeatPoint)?.label : undefined,
      addons: addOns.filter((option) => selectedAddons.includes(option.id)).map((option) => option.label),
      removals: selectedRemovals,
      note,
      extrasPrice: selectedExtrasPrice,
    };
    setCart((current) => [...current, line]);
    setSelectedProduct(null);
    toast.success(`${selectedProduct.name} foi para o carrinho`, { description: "Você pode revisar seu pedido no botão Entrar no carrinho." });
  };

  const updateQuantity = (id: string, amount: number) => {
    setCart((current) => current.flatMap((line) => line.id === id ? (line.quantity + amount > 0 ? [{ ...line, quantity: line.quantity + amount }] : []) : [line]));
  };

  const removeLine = (id: string) => setCart((current) => current.filter((line) => line.id !== id));

  const openCheckout = () => {
    if (!cart.length) {
      toast.info("Seu carrinho está vazio", { description: "Escolha um burger para começar." });
      return;
    }
    setCartOpen(false);
    setCheckoutStep(1);
    setConfirmation(false);
    setCheckoutOpen(true);
  };

  const updateCheckout = (field: keyof CheckoutForm, value: string) => setCheckoutForm((current) => ({ ...current, [field]: value }));

  const confirmOrder = () => {
    const number = `ARI-${Math.floor(1000 + Math.random() * 9000)}`;
    const summary = `Pedido ${number}\n${cart.map((line) => `${line.quantity}x ${line.product.name}`).join("\n")}\nTotal ${money(total)}`;
    setOrderNumber(number);
    setConfirmedTotal(total);
    setConfirmationText(summary);
    setConfirmation(true);
    setCart([]);
  };

  const copyOrder = async () => {
    await navigator.clipboard?.writeText(confirmationText);
    toast.success("Resumo copiado", { description: "Agora você pode colar o pedido no WhatsApp." });
  };

  return (
    <div data-testid="ari-menu-page" className={`${classicMode ? "classic-mode" : ""} min-h-screen overflow-x-hidden bg-[#faf7f2] text-stone-900`}>
      <Toaster richColors />
      <header data-testid="site-header" className="sticky top-0 z-40 border-b border-stone-200/70 bg-[#faf7f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div data-testid="brand-lockup" className="flex items-center gap-3">
            <div data-testid="brand-logo" className="flex h-11 w-11 rotate-[-4deg] items-center justify-center rounded-xl bg-stone-950 text-center text-[10px] font-black leading-[0.9] text-[#f59e0b] shadow-[4px_4px_0_#e6391a]">ARI<br /><span className="text-[7px] text-white">BURGER</span></div>
            <div className="hidden sm:block">
              <p data-testid="brand-name" className="text-sm font-extrabold tracking-tight text-stone-950">Ari Hamburgueria</p>
              <p data-testid="brand-location" className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-500">Delivery • Juiz de Fora</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <span data-testid="open-status" className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-bold text-green-700"><span className="h-2 w-2 rounded-full bg-green-500" /> Aberto para pedidos</span>
            <span data-testid="delivery-address" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-stone-600 shadow-sm"><MapPin className="h-3.5 w-3.5 text-[#e6391a]" /> Juiz de Fora - MG</span>
          </div>
          <div className="flex items-center gap-2">
            <Button data-testid="cart-drawer-trigger" type="button" onClick={() => setCartOpen(true)} className="relative rounded-full bg-stone-950 px-3.5 font-bold text-white hover:bg-stone-800 active:scale-95">
              <ShoppingBag className="mr-1.5 h-4 w-4" /> Carrinho
              {cartCount > 0 ? <span data-testid="cart-count-badge" className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f59e0b] px-1 text-[11px] font-black text-stone-950">{cartCount}</span> : null}
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section data-testid="hero-section" className="paper-grain relative overflow-hidden border-b border-stone-200/70 bg-[#1c1917] text-white">
          <div className="absolute -right-24 -top-36 h-96 w-96 rounded-full bg-[#e6391a]/25 blur-3xl" />
          <div className="absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-[#f59e0b]/15 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_0.78fr] lg:items-center lg:px-8 lg:py-24">
            <div className="ari-rise max-w-2xl">
              <div data-testid="hero-eyebrow" className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#fcd34d]"><Flame className="h-3.5 w-3.5" /> O sabor da casa voltou</div>
              <h1 data-testid="hero-title" className="max-w-xl text-4xl font-black leading-[0.98] tracking-[-0.06em] sm:text-6xl lg:text-7xl">O hambúrguer mais suculento de <span className="text-[#f59e0b]">Juiz de Fora.</span></h1>
              <p data-testid="hero-subtitle" className="mt-6 max-w-xl text-base leading-7 text-stone-300 sm:text-lg">Smash artesanal na brasa, pão brioche dourado na manteiga e a autêntica batata Croc Croc. Faça seu pedido em segundos!</p>
              <div data-testid="hero-benefits" className="mt-8 flex flex-wrap gap-2.5">
                {["Entrega rápida 35–50 min", "Pão selado na manteiga", "Ingredientes frescos", "Sem taxa escondida"].map((label) => <span data-testid={`hero-benefit-${label.toLowerCase().replaceAll(" ", "-")}`} key={label} className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-stone-200 backdrop-blur">{label}</span>)}
              </div>
            </div>
            <div data-testid="hero-callout" className="ari-rise ari-delay-2 relative mx-auto w-full max-w-sm rotate-2 rounded-[2rem] border border-white/10 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
              <div className="overflow-hidden rounded-[1.5rem] bg-stone-800">
                <img data-testid="hero-product-image" src={allMenuItems[0].image} alt="O preferido da Ari" className="aspect-[4/3] w-full object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3"><p data-testid="hero-product-label" className="font-black">O preferido</p><span data-testid="hero-product-price" className="price-font font-bold text-[#fcd34d]">R$ 21,00</span></div>
                  <p data-testid="hero-product-note" className="mt-2 text-xs leading-5 text-stone-300">Dois smashs, cheddar, maionese caseira e bacon defumado.</p>
                </div>
              </div>
              <div data-testid="hero-order-hint" className="absolute -bottom-4 -left-4 flex items-center gap-2 rounded-2xl bg-[#e6391a] px-4 py-3 text-xs font-extrabold text-white shadow-xl"><Sparkles className="h-4 w-4 text-[#fcd34d]" /> O pedido começa aqui</div>
            </div>
          </div>
        </section>

        <section data-testid="menu-toolbar" className="sticky top-[68px] z-30 border-b border-stone-200/80 bg-[#faf7f2]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div data-testid="category-filters" className="order-2 flex gap-2 overflow-x-auto pb-1 lg:order-1">
              {[{ id: "todos", label: "🔥 Todos" }, ...menuCategories.map((category) => ({ id: category.id, label: category.id === "hamburgueres" ? "🍔 Hambúrgueres" : category.id === "combos" ? "🍟 Combos" : category.id === "acompanhamentos" ? "🥔 Acompanhamentos" : "🥤 Bebidas" }))].map((category) => <button data-testid={`category-filter-${category.id}`} type="button" key={category.id} onClick={() => setActiveCategory(category.id)} className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-extrabold transition active:scale-95 ${activeCategory === category.id ? "border-stone-950 bg-stone-950 text-white shadow-sm" : "border-stone-200 bg-white text-stone-600 hover:border-[#e6391a] hover:text-[#e6391a]"}`}>{category.label}</button>)}
            </div>
            <label data-testid="menu-search-label" className="order-1 flex min-h-10 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 shadow-sm lg:order-2 lg:w-72">
              <Search className="h-4 w-4 text-stone-400" />
              <input data-testid="menu-search-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar no cardápio" className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-stone-400" />
              {search ? <button data-testid="clear-menu-search-button" type="button" onClick={() => setSearch("")} className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-900"><X className="h-3.5 w-3.5" /></button> : null}
            </label>
          </div>
        </section>

        <section data-testid="menu-content" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p data-testid="menu-kicker" className="text-xs font-black uppercase tracking-[0.2em] text-[#e6391a]">Cardápio completo</p>
              <h2 data-testid="menu-title" className="mt-2 text-3xl font-black tracking-[-0.04em] text-stone-950 sm:text-4xl">Escolha seu próximo favorito</h2>
              <p data-testid="menu-description" className="mt-2 max-w-xl text-sm leading-6 text-stone-500">Tudo chega quentinho, crocante e do jeitinho que você gosta.</p>
            </div>
            <button data-testid="view-mode-toggle" type="button" onClick={() => setClassicMode((current) => !current)} className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-stone-200 bg-white px-4 text-xs font-bold text-stone-600 shadow-sm transition hover:border-[#e6391a] hover:text-[#e6391a] sm:self-auto"><Utensils className="h-4 w-4" /> {classicMode ? "Usar novo design" : "Ver modo clássico"}<ChevronDown className="h-3.5 w-3.5" /></button>
          </div>
          {visibleCategories.length ? visibleCategories.map((category, categoryIndex) => <section data-testid={`menu-category-${category.id}`} key={category.id} className={`ari-rise mb-14 ${categoryIndex ? "ari-delay-1" : ""}`}>
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-stone-200 pb-4">
              <div><h3 data-testid={`category-title-${category.id}`} className="text-2xl font-black tracking-[-0.04em] text-stone-950">{category.name}</h3><p data-testid={`category-badge-${category.id}`} className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-stone-400">{category.badge}</p></div>
              <span data-testid={`category-count-${category.id}`} className="rounded-full bg-[#fff7ed] px-3 py-1.5 text-xs font-bold text-[#9a3412]">{category.items.length} {category.items.length === 1 ? "item" : "itens"}</span>
            </div>
            <div data-testid={`category-grid-${category.id}`} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{category.items.map((item) => <ProductCard key={item.id} item={item} onOpen={openProduct} />)}</div>
          </section>) : <div data-testid="empty-search-state" className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center"><Search className="mx-auto h-8 w-8 text-stone-300" /><p data-testid="empty-search-title" className="mt-4 font-extrabold text-stone-800">Nada encontrado por aqui</p><p data-testid="empty-search-description" className="mt-1 text-sm text-stone-500">Tente buscar por burger, batata ou Coca-Cola.</p></div>}
        </section>
      </main>

      <footer data-testid="site-footer" className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div><p data-testid="footer-brand" className="font-black text-stone-950">Ari Hamburgueria Delivery</p><p data-testid="footer-note" className="mt-1 text-sm text-stone-500">Uma experiência gostosa começa com o primeiro clique.</p></div>
          <div className="flex flex-wrap items-center gap-3"><span data-testid="footer-hours" className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500"><Clock3 className="h-4 w-4 text-[#e6391a]" /> Sex a Dom • 19h às 00h</span></div>
        </div>
      </footer>

      {cartCount > 0 ? <button data-testid="mobile-cart-bar" type="button" onClick={() => setCartOpen(true)} className="fixed bottom-4 left-4 right-4 z-40 flex min-h-14 items-center justify-between rounded-2xl bg-stone-950 px-5 text-white shadow-2xl md:hidden"><span className="flex items-center gap-2 text-sm font-bold"><ShoppingBag className="h-4 w-4 text-[#f59e0b]" /> {cartCount} {cartCount === 1 ? "item" : "itens"}</span><span className="flex items-center gap-2 text-sm font-black">{money(total)} <ArrowRight className="h-4 w-4" /></span></button> : null}

      <Dialog open={Boolean(selectedProduct)} onOpenChange={(open) => { if (!open) setSelectedProduct(null); }}>
        <DialogContent data-testid="product-detail-dialog" className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl border-stone-200 p-0">
          {selectedProduct ? <>
            <div className="relative h-48 overflow-hidden sm:h-64"><img data-testid="selected-product-image" src={selectedProduct.image} alt={selectedProduct.name} className="h-full w-full object-cover" /><Badge data-testid="selected-product-badge" className="absolute left-5 top-5 bg-white text-[#9a3412] hover:bg-white">{selectedProduct.badge ?? selectedProduct.categoryName}</Badge></div>
            <div className="p-5 sm:p-7">
              <DialogHeader><DialogTitle data-testid="selected-product-name" className="text-2xl font-black tracking-tight text-stone-950">{selectedProduct.name}</DialogTitle><DialogDescription data-testid="selected-product-description" className="pt-1 text-sm leading-6 text-stone-500">{selectedProduct.description}</DialogDescription></DialogHeader>
              <div data-testid="selected-product-base-price" className="price-font mt-3 text-lg font-bold text-[#e6391a]">{money(selectedProduct.price)}</div>
              <div className="mt-7 grid gap-7 sm:grid-cols-2">
                {productUsesMeatPoint ? <fieldset data-testid="meat-point-options"><legend data-testid="meat-point-title" className="mb-3 text-sm font-extrabold text-stone-900">Ponto da carne</legend><div className="space-y-2">{meatPoints.map((option) => <label data-testid={`meat-point-${option.id}`} key={option.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${selectedMeatPoint === option.id ? "border-[#e6391a] bg-[#fff7ed]" : "border-stone-200 bg-white hover:border-stone-300"}`}><input type="radio" name="meat-point" checked={selectedMeatPoint === option.id} onChange={() => setSelectedMeatPoint(option.id)} className="accent-[#e6391a]" /> <span className="font-medium text-stone-700">{option.label}</span></label>)}</div></fieldset> : <div data-testid="no-meat-point-note" className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-500">Este item já chega pronto para você aproveitar.</div>}
                <fieldset data-testid="addon-options"><legend data-testid="addon-title" className="mb-3 text-sm font-extrabold text-stone-900">Adicionais</legend><div className="space-y-2">{addOns.map((option) => <label data-testid={`addon-${option.id}`} key={option.id} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-sm transition ${selectedAddons.includes(option.id) ? "border-[#e6391a] bg-[#fff7ed]" : "border-stone-200 bg-white hover:border-stone-300"}`}><span className="flex items-center gap-3"><input type="checkbox" checked={selectedAddons.includes(option.id)} onChange={() => toggleAddon(option.id)} className="h-4 w-4 accent-[#e6391a]" /><span className="font-medium text-stone-700">{option.label}</span></span><span className="price-font text-xs font-bold text-stone-500">+ {money(option.price)}</span></label>)}</div></fieldset>
              </div>
              <fieldset data-testid="removal-options" className="mt-7"><legend data-testid="removal-title" className="mb-3 text-sm font-extrabold text-stone-900">Remoções</legend><div className="flex flex-wrap gap-2">{removals.map((removal) => <label data-testid={`removal-${removal.toLowerCase().replaceAll(" ", "-")}`} key={removal} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ${selectedRemovals.includes(removal) ? "border-[#e6391a] bg-[#fff7ed] text-[#9a3412]" : "border-stone-200 bg-white text-stone-600"}`}><input type="checkbox" checked={selectedRemovals.includes(removal)} onChange={() => toggleRemoval(removal)} className="h-3.5 w-3.5 accent-[#e6391a]" />{removal}</label>)}</div></fieldset>
              <label data-testid="product-note-label" className="mt-7 block text-sm font-extrabold text-stone-900">Observação <textarea data-testid="product-note-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Algum cuidado especial?" rows={2} className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm font-medium outline-none ring-[#f59e0b] placeholder:text-stone-400 focus:ring-2" /></label>
              <DialogFooter className="mt-7 flex-col-reverse gap-2 sm:flex-row"><Button data-testid="product-dialog-close-button" type="button" variant="outline" onClick={() => setSelectedProduct(null)} className="rounded-full font-bold">Continuar escolhendo</Button><Button data-testid="confirm-add-to-cart-button" type="button" onClick={addSelectedToCart} className="rounded-full bg-[#e6391a] font-black text-white hover:bg-[#c92f14] active:scale-95"><ShoppingBag className="mr-2 h-4 w-4" /> Adicionar • {money(selectedProduct.price + selectedExtrasPrice)}</Button></DialogFooter>
            </div>
          </> : null}
        </DialogContent>
      </Dialog>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent data-testid="cart-drawer" side="right" className="w-full border-stone-200 bg-[#faf7f2] p-0 sm:max-w-md">
          <SheetHeader className="border-b border-stone-200 bg-white px-5 py-5"><SheetTitle data-testid="cart-title" className="flex items-center gap-2 text-xl font-black"><ShoppingBag className="h-5 w-5 text-[#e6391a]" /> Seu pedido <span data-testid="cart-title-count" className="text-sm font-bold text-stone-400">({cartCount})</span></SheetTitle></SheetHeader>
          <div className="flex h-[calc(100vh-82px)] flex-col">
            <div data-testid="cart-items" className="flex-1 overflow-y-auto px-5 py-5">{cart.length ? <div className="space-y-4">{cart.map((line) => <div data-testid={`cart-line-${line.id}`} key={line.id} className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm"><div className="flex gap-3"><img data-testid={`cart-line-image-${line.id}`} src={line.product.image} alt={line.product.name} className="h-16 w-16 rounded-xl object-cover" /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><p data-testid={`cart-line-name-${line.id}`} className="text-sm font-extrabold leading-5 text-stone-900">{line.product.name}</p><button data-testid={`remove-cart-line-${line.id}`} type="button" onClick={() => removeLine(line.id)} className="rounded-full p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div><p data-testid={`cart-line-price-${line.id}`} className="price-font mt-1 text-xs font-bold text-[#e6391a]">{money((line.product.price + line.extrasPrice) * line.quantity)}</p></div></div><div className="mt-3 flex items-center justify-between gap-2"><div data-testid={`cart-line-customizations-${line.id}`} className="line-clamp-1 text-[11px] font-medium text-stone-400">{line.addons.length ? `+ ${line.addons.join(", ")}` : "Sem adicionais"}{line.removals.length ? ` • ${line.removals.join(", ")}` : ""}</div><div className="flex items-center gap-2 rounded-full bg-stone-100 p-1"><button data-testid={`decrease-cart-line-${line.id}`} type="button" onClick={() => updateQuantity(line.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-stone-700 shadow-sm hover:text-[#e6391a]"><Minus className="h-3.5 w-3.5" /></button><span data-testid={`cart-line-quantity-${line.id}`} className="w-4 text-center text-xs font-black">{line.quantity}</span><button data-testid={`increase-cart-line-${line.id}`} type="button" onClick={() => updateQuantity(line.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-stone-700 shadow-sm hover:text-[#e6391a]"><Plus className="h-3.5 w-3.5" /></button></div></div></div>)}</div> : <div data-testid="empty-cart-state" className="flex h-full flex-col items-center justify-center text-center"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fff7ed] text-[#e6391a]"><ShoppingBag className="h-7 w-7" /></div><p data-testid="empty-cart-title" className="mt-4 font-extrabold text-stone-900">Seu carrinho está vazio</p><p data-testid="empty-cart-description" className="mt-1 max-w-xs text-sm leading-6 text-stone-500">Escolha um smash, combo ou Croc Croc para começar.</p></div>}</div>
            {cart.length ? <div data-testid="cart-summary" className="border-t border-stone-200 bg-white px-5 py-5"><div className="mb-3 flex gap-2"><input data-testid="coupon-input" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Cupom de desconto" className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm outline-none focus:ring-2 focus:ring-[#f59e0b]" /><Button data-testid="apply-coupon-button" type="button" variant="outline" onClick={() => coupon.trim().toUpperCase() === "ARI10" ? toast.success("Cupom ARI10 aplicado") : toast.info("Use ARI10 para testar o desconto")} className="rounded-xl font-bold">Aplicar</Button></div><div className="space-y-2 text-sm"><div data-testid="subtotal-row" className="flex justify-between text-stone-500"><span>Subtotal</span><span className="price-font font-bold">{money(subtotal)}</span></div><div data-testid="delivery-row" className="flex justify-between text-stone-500"><span>Entrega {deliveryFee === 0 ? "grátis" : ""}</span><span className="price-font font-bold">{deliveryFee ? money(deliveryFee) : "R$ 0,00"}</span></div>{discount ? <div data-testid="discount-row" className="flex justify-between font-bold text-green-600"><span>Desconto ARI10</span><span className="price-font">- {money(discount)}</span></div> : null}<div data-testid="total-row" className="flex justify-between border-t border-stone-100 pt-3 text-base font-black text-stone-950"><span>Total</span><span data-testid="cart-total" className="price-font text-[#e6391a]">{money(total)}</span></div></div><Button data-testid="checkout-open-button" type="button" onClick={openCheckout} className="mt-5 min-h-12 w-full rounded-full bg-[#e6391a] font-black text-white shadow-lg shadow-red-200 hover:bg-[#c92f14]">Avançar para checkout <ArrowRight className="ml-2 h-4 w-4" /></Button><p data-testid="demo-checkout-notice" className="mt-3 text-center text-[11px] font-medium text-stone-400">Ambiente demonstrativo • sem cobrança real</p></div> : null}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent data-testid="checkout-dialog" className="max-h-[90vh] max-w-xl overflow-y-auto rounded-3xl border-stone-200">
          {confirmation ? <div className="py-5 text-center"><div data-testid="confirmation-icon" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700"><Check className="h-8 w-8" /></div><DialogHeader className="mt-5"><DialogTitle data-testid="confirmation-title" className="text-2xl font-black">Pedido recebido!</DialogTitle><DialogDescription data-testid="confirmation-description" className="mt-2 leading-6">Tudo certo no ambiente demonstrativo. A Ari já sabe que você está com fome.</DialogDescription></DialogHeader><div data-testid="order-number" className="mx-auto mt-6 w-fit rounded-full bg-[#fff7ed] px-4 py-2 font-black text-[#9a3412]">{orderNumber}</div><p data-testid="confirmation-total" className="price-font mt-4 text-lg font-black text-[#e6391a]">Total simulado: {money(confirmedTotal)}</p><div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center"><Button data-testid="copy-order-button" type="button" variant="outline" onClick={copyOrder} className="rounded-full font-bold">Copiar pedido para WhatsApp</Button><Button data-testid="close-confirmation-button" type="button" onClick={() => setCheckoutOpen(false)} className="rounded-full bg-stone-950 font-bold text-white hover:bg-stone-800">Fechar</Button></div><p data-testid="confirmation-safety-note" className="mt-5 text-xs text-stone-400">Nenhum pagamento ou mensagem foi enviado.</p></div> : <><DialogHeader><div data-testid="checkout-step-indicator" className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-[#e6391a]">Etapa {checkoutStep} de 2</div><DialogTitle data-testid="checkout-title" className="text-2xl font-black">{checkoutStep === 1 ? "Onde entregamos?" : "Como você prefere pagar?"}</DialogTitle><DialogDescription data-testid="checkout-description">{checkoutStep === 1 ? "Preencha seus dados para simular a entrega em Juiz de Fora." : "Escolha uma forma de pagamento para concluir a simulação."}</DialogDescription></DialogHeader>{checkoutStep === 1 ? <div data-testid="checkout-customer-step" className="mt-5 grid gap-4 sm:grid-cols-2"><label data-testid="checkout-name-label" className="text-sm font-bold text-stone-700 sm:col-span-2">Nome<input data-testid="checkout-name-input" value={checkoutForm.name} onChange={(event) => updateCheckout("name", event.target.value)} placeholder="Seu nome" className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-phone-label" className="text-sm font-bold text-stone-700 sm:col-span-2">WhatsApp<input data-testid="checkout-phone-input" value={checkoutForm.phone} onChange={(event) => updateCheckout("phone", event.target.value)} placeholder="(32) 99999-9999" className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-street-label" className="text-sm font-bold text-stone-700 sm:col-span-2">Rua<input data-testid="checkout-street-input" value={checkoutForm.street} onChange={(event) => updateCheckout("street", event.target.value)} placeholder="Rua da entrega" className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-number-label" className="text-sm font-bold text-stone-700">Número<input data-testid="checkout-number-input" value={checkoutForm.number} onChange={(event) => updateCheckout("number", event.target.value)} placeholder="123" className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-neighborhood-label" className="text-sm font-bold text-stone-700">Bairro<input data-testid="checkout-neighborhood-input" value={checkoutForm.neighborhood} onChange={(event) => updateCheckout("neighborhood", event.target.value)} placeholder="Seu bairro" className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-complement-label" className="text-sm font-bold text-stone-700">Complemento<input data-testid="checkout-complement-input" value={checkoutForm.complement} onChange={(event) => updateCheckout("complement", event.target.value)} placeholder="Apto, casa..." className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label><label data-testid="checkout-reference-label" className="text-sm font-bold text-stone-700">Referência<input data-testid="checkout-reference-input" value={checkoutForm.reference} onChange={(event) => updateCheckout("reference", event.target.value)} placeholder="Perto de..." className="mt-1.5 min-h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 font-medium outline-none focus:ring-2 focus:ring-[#f59e0b]" /></label></div> : <div data-testid="checkout-payment-step" className="mt-5 space-y-3"><p data-testid="payment-demo-label" className="rounded-2xl bg-[#fff7ed] p-4 text-sm font-medium leading-6 text-[#9a3412]">Escolha apenas para visualizar o fluxo. Não existe cobrança neste ambiente.</p>{[{ id: "pix", label: "PIX", description: "Chave simulada gerada na confirmação" }, { id: "cartao", label: "Cartão na entrega", description: "Crédito ou débito" }, { id: "dinheiro", label: "Dinheiro", description: "Você pode informar o troco nas observações" }].map((payment) => <label data-testid={`payment-option-${payment.id}`} key={payment.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${checkoutForm.payment === payment.id ? "border-[#e6391a] bg-[#fff7ed]" : "border-stone-200 bg-white"}`}><input type="radio" name="payment" checked={checkoutForm.payment === payment.id} onChange={() => updateCheckout("payment", payment.id)} className="h-4 w-4 accent-[#e6391a]" /><span><span data-testid={`payment-label-${payment.id}`} className="block font-extrabold text-stone-900">{payment.label}</span><span data-testid={`payment-description-${payment.id}`} className="text-xs text-stone-500">{payment.description}</span></span></label>)}</div>}<DialogFooter className="mt-7 flex-col-reverse gap-2 sm:flex-row">{checkoutStep === 2 ? <Button data-testid="checkout-back-button" type="button" variant="outline" onClick={() => setCheckoutStep(1)} className="rounded-full font-bold">Voltar</Button> : null}{checkoutStep === 1 ? <Button data-testid="checkout-next-button" type="button" disabled={!checkoutForm.name || !checkoutForm.phone || !checkoutForm.street || !checkoutForm.number || !checkoutForm.neighborhood} onClick={() => setCheckoutStep(2)} className="rounded-full bg-[#e6391a] font-black text-white hover:bg-[#c92f14]">Continuar <ArrowRight className="ml-2 h-4 w-4" /></Button> : <Button data-testid="checkout-submit-button" type="button" onClick={confirmOrder} className="rounded-full bg-[#e6391a] font-black text-white hover:bg-[#c92f14]"><Check className="mr-2 h-4 w-4" /> Confirmar pedido demonstrativo</Button>}</DialogFooter></>}
        </DialogContent>
      </Dialog>
    </div>
  );
}