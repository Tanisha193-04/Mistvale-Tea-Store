import { apiRequest } from "../api/api.js";
import { saveProducts, getProducts } from "../utils/productStorage.js";
import { useEffect, useState } from "react";
import Header from "../components/Header.jsx";
import Hero from "../components/Hero.jsx";
import TrustStrip from "../components/sections/TrustStrip.jsx";
import ShopSection from "../components/sections/ShopSection.jsx";
import DeliverySection from "../components/sections/DeliverySection.jsx";
import StorySection from "../components/sections/StorySection.jsx";
import FaqSection from "../components/sections/FaqSection.jsx";
import NewsletterSection from "../components/sections/NewsletterSection.jsx";
import Footer from "../components/Footer.jsx";
import QuickViewModal from "../components/QuickViewModal.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Home() {
  const [quickView, setQuickView] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [products, setProducts] = useState(() => getProducts());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const {
    cart,
    addItem,
    updateQuantity,
    removeItem,
  } = useCart();

  const cartItems = cart;
  const changeQuantity = updateQuantity;

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        const data = await apiRequest("/products?limit=100");

        const backendProducts = (data.products || []).map((product) => ({
          ...product,
          id: product._id || product.id,
          stock: Number(product.stock ?? 0),
          soldOut: Number(product.stock ?? 0) <= 0,
        }));

        if (!cancelled) {
          setProducts(backendProducts);
          saveProducts(backendProducts);
          setLoadError("");
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load products from backend:", error);
          setLoadError("Unable to load latest teas from the server. Showing saved collection.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  function addToCart(product) {
    const currentProduct = products.find(
      (item) => String(item.id) === String(product.id)
    );

    if (!currentProduct || currentProduct.soldOut) {
      setQuickView(null);
      return;
    }

    addItem({
      id: currentProduct.id,
      name: currentProduct.name,
      price: Number(currentProduct.price),
      image: currentProduct.image || "",
      stock: Number(currentProduct.stock ?? 10),
    });

    setQuickView(null);
    setCartOpen(true);
  }

  return (
    <div id="top" className="min-h-screen">
      <Header onOpenCart={() => setCartOpen(true)} />

      <main>
        <Hero />
        <TrustStrip />

        {loadError && (
          <div className="mx-auto mt-4 max-w-xl px-5">
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-800">
              {loadError}
            </p>
          </div>
        )}

        <ShopSection
          products={products}
          loading={loading}
          onQuickView={setQuickView}
          onAdd={addToCart}
        />

        <DeliverySection />
        <StorySection />
        <FaqSection />
        <NewsletterSection />
      </main>

      <Footer />

      <QuickViewModal
        product={quickView}
        onClose={() => setQuickView(null)}
        onAdd={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onChangeQuantity={changeQuantity}
        onRemoveItem={removeItem}
      />
    </div>
  );
}
