import { useEffect, useMemo, useState } from "react";
import "./App.css";
import AdminDashboard from "./AdminDashboard.jsx";
const menuItems = [
  { id: 1, name: "Smoky Nigerian Jollof Rice", category: "Rice & Pasta", description: "Party-style jollof rice served with grilled chicken and sweet plantain.", price: 2500, image: "/images/jollof-rice-new.jpg" },
  { id: 2, name: "Nigerian Fried Rice", category: "Rice & Pasta", description: "Colourful vegetable fried rice served with seasoned chicken.", price: 3000, image: "/images/fried-rice-new.jpg" },
  { id: 3, name: "Chicken and Chips", category: "Grills", description: "Juicy grilled chicken with golden, crispy chips.", price: 4500, image: "/images/chicken-and-chips-new.jpg" },
  { id: 4, name: "Rich Nigerian Egusi Soup", category: "Soups", description: "Rich traditional egusi prepared with fresh ingredients.", price: 3500, image: "/images/egusi-soup.jpg" },
  { id: 5, name: "Traditional Efo Riro", category: "Soups", description: "Delicious leafy vegetable stew with authentic Nigerian flavours.", price: 3500, image: "/images/efo-riro-new.jpg" },
  { id: 6, name: "Nigerian Ogbono Soup", category: "Soups", description: "A delicious traditional soup, rich and satisfying.", price: 3500, image: "/images/ogbono-soup.jpg" },
  { id: 7, name: "Seafood Okra Soup", category: "Soups", description: "Fresh seafood cooked in a rich Nigerian okra soup.", price: 5000, image: "/images/seafood-okra-soup.jpg" },
  { id: 8, name: "Classic Small Chops", category: "Small Chops", description: "A tasty mix of puff-puff, samosas, spring rolls and dipping sauce.", price: 4000, image: "/images/small-chops-new.jpg" },
  { id: 9, name: "Peppered Goat Meat", category: "Grills", description: "Juicy goat meat seasoned and grilled to perfection.", price: 4500, image: "/images/peppered-goat-meat.jpg" },
  { id: 10, name: "Grilled Fish and Plantain", category: "Grills", description: "Fresh grilled fish served with sweet fried plantain.", price: 5000, image: "/images/grilled-fish-and-plantain.jpg" },
  { id: 11, name: "Peppered Chicken", category: "Grills", description: "Well-seasoned chicken with a spicy pepper glaze.", price: 4000, image: "/images/peppered-chicken.jpg" },
  { id: 12, name: "Small Chops Platter", category: "Small Chops", description: "A generous platter of savoury bites, pastries and peppered treats.", price: 5500, image: "/images/small-chops-platter.jpg" },
];

const categories = ["All", "Rice & Pasta", "Grills", "Soups", "Seafood", "Small Chops"];
const money = (amount) => `₦${amount.toLocaleString("en-NG")}`;

function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("pay-on-delivery");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [placedOrderId, setPlacedOrderId] = useState(
  () => localStorage.getItem("swiftbiteLastOrderId") || ""
);
const [trackingOpen, setTrackingOpen] = useState(false);
const [trackingOrderId, setTrackingOrderId] = useState("");
const [trackedOrder, setTrackedOrder] = useState(null);
const [trackingLoading, setTrackingLoading] = useState(false);
const [trackingError, setTrackingError] = useState("");
  const [vendorNote, setVendorNote] = useState("");
  const [riderInstructions, setRiderInstructions] = useState("");
  const [tipAmount, setTipAmount] = useState(0);
  const [savedCardAdded, setSavedCardAdded] = useState(false);
  const deliveryFee = 1000;
  const serviceFee = 300;
  const [favourites, setFavourites] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("Lagos, Nigeria");
  const [locationOpen, setLocationOpen] = useState(false);
  const deliveryLocations = ["Lagos, Nigeria", "Abuja, Nigeria", "Port Harcourt, Nigeria", "Ibadan, Nigeria", "Enugu, Nigeria", "Benin City, Nigeria", "Kano, Nigeria", "Uyo, Nigeria"];

  useEffect(() => {
    if (!cartOpen && !checkoutOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") { setCartOpen(false); setCheckoutOpen(false); }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("cart-is-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("cart-is-open");
    };
  }, [cartOpen, checkoutOpen]);

  const filteredMeals = useMemo(() => menuItems.filter((item) => {
    const categoryMatch = activeCategory === "All" || item.category === activeCategory;
    const searchMatch = `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(search.toLowerCase().trim());
    return categoryMatch && searchMatch;
  }), [activeCategory, search]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const orderTotal = cartTotal + deliveryFee + serviceFee + tipAmount;

  const addToCart = (item) => setCart((current) => {
    const existing = current.find((entry) => entry.id === item.id);
    return existing
      ? current.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry)
      : [...current, { ...item, quantity: 1 }];
  });

  const updateQuantity = (id, change) => setCart((current) => current
    .map((item) => item.id === id ? { ...item, quantity: item.quantity + change } : item)
    .filter((item) => item.quantity > 0));

  const toggleFavourite = (id) => setFavourites((current) => current.includes(id)
    ? current.filter((itemId) => itemId !== id)
    : [...current, id]);


const trackOrder = async (event) => {
  event.preventDefault();

  if (!trackingOrderId.trim()) {
    setTrackingError("Please enter your order number.");
    return;
  }

  try {
    setTrackingLoading(true);
    setTrackingError("");
    setTrackedOrder(null);

    const response = await fetch(
      `/api/orders/${trackingOrderId.trim()}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to find this order.");
    }

    setTrackedOrder(data.order);
  } catch (error) {
    setTrackingError(error.message || "Something went wrong.");
  } finally {
    setTrackingLoading(false);
  }
};
    
if (window.location.pathname === "/admin") {
  return <AdminDashboard />;
}
  return (
    <div className="swiftbite">
      <style>{`
        /* SwiftBite order tracking: desktop and mobile */
        .tracking-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow-y: auto;
          background: rgba(10, 30, 20, 0.66);
          backdrop-filter: blur(5px);
          -webkit-backdrop-filter: blur(5px);
          box-sizing: border-box;
        }
        .tracking-modal {
          width: 100%;
          max-width: 480px;
          max-height: calc(100dvh - 48px);
          overflow-y: auto;
          box-sizing: border-box;
          padding: 32px;
          border: 1px solid #edf0e9;
          border-radius: 22px;
          background: #fff;
          color: #173d2a;
          box-shadow: 0 24px 80px rgba(0,0,0,.24);
          text-align: left;
        }
        .tracking-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 12px;
          text-align: left;
        }
        .tracking-heading-copy { min-width: 0; }
        .tracking-eyebrow {
          display: block;
          margin-bottom: 8px;
          color: #f58220;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }
        .tracking-header h2 {
          margin: 0;
          color: #173d2a;
          font-size: 25px;
          font-weight: 800;
          line-height: 1.25;
          text-align: left;
        }
        .tracking-close {
          display: flex;
          flex: 0 0 42px;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          padding: 0;
          border: 1px solid #dfe8de;
          border-radius: 50%;
          background: #f0f5ef;
          color: #173d2a;
          font-size: 29px;
          font-weight: 500;
          line-height: 1;
          cursor: pointer;
        }
        .tracking-close span { display: block; transform: translateY(-1px); }
        .tracking-close:hover { background: #173d2a; color: #fff; }
        .tracking-description {
          margin: 0 0 25px;
          color: #778078;
          font-size: 13px;
          line-height: 1.7;
          text-align: left;
        }
        .tracking-form {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 10px;
          width: 100%;
          text-align: left;
        }
        .tracking-form label {
          display: block;
          margin: 0;
          color: #173d2a;
          font-size: 12px;
          font-weight: 700;
          text-align: left;
        }
        .tracking-form input {
          display: block;
          width: 100%;
          min-width: 0;
          min-height: 52px;
          box-sizing: border-box;
          padding: 14px 15px;
          border: 1px solid #dfe5dc;
          border-radius: 10px;
          outline: none;
          background: #fff;
          color: #173d2a;
          font: inherit;
          font-size: 14px;
          text-align: left;
        }
        .tracking-form input:focus {
          border-color: #f58220;
          box-shadow: 0 0 0 3px rgba(245,130,32,.14);
        }
        .tracking-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 52px;
          margin: 3px 0 0;
          padding: 14px 18px;
          border: 0;
          border-radius: 10px;
          background: #f58220;
          color: #fff;
          font: inherit;
          font-size: 14px;
          font-weight: 800;
          text-align: center;
          cursor: pointer;
        }
        .tracking-submit:hover { background: #e97112; }
        .tracking-submit:disabled { opacity: .7; cursor: wait; }
        .tracking-error {
          margin: 15px 0 0;
          padding: 12px 14px;
          border-radius: 9px;
          background: #fff2f0;
          color: #c0392b;
          font-size: 13px;
          line-height: 1.5;
          text-align: left;
        }
        .tracking-result {
          margin-top: 22px;
          padding: 20px;
          border: 1px solid #e4eee3;
          border-radius: 13px;
          background: #f3f8f2;
          text-align: left;
        }
        .tracking-result-label {
          display: block;
          color: #778078;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .8px;
          text-align: left;
        }
        .tracking-result h3 {
          margin: 9px 0 17px;
          color: #173d2a;
          font-size: 23px;
          line-height: 1.3;
          text-align: left;
          text-transform: capitalize;
        }
        .tracking-result-details { display: grid; gap: 13px; }
        .tracking-result-details p {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin: 0;
          font-size: 12px;
          line-height: 1.5;
          text-align: left;
        }
        .tracking-result-details p span { flex-shrink: 0; color: #778078; }
        .tracking-result-details p strong {
          color: #173d2a;
          font-weight: 700;
          text-align: right;
          overflow-wrap: anywhere;
        }
        @media (max-width: 700px) {
          .header-actions {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 8px;
            min-width: 0;
            flex-wrap: nowrap;
          }
          .header-actions .track-order-trigger {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 auto;
            min-height: 40px;
            margin: 0;
            padding: 0 12px;
            white-space: nowrap;
            font-size: 12px;
            line-height: 1;
          }
          .header-actions .cart-trigger {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 auto;
            min-height: 40px;
            margin: 0;
            white-space: nowrap;
          }
          .tracking-overlay { padding: 16px; }
          .tracking-modal {
            max-width: 440px;
            max-height: calc(100dvh - 32px);
            padding: 24px 20px;
            border-radius: 18px;
          }
          .tracking-header h2 { font-size: 22px; }
          .tracking-close { flex-basis: 40px; width: 40px; height: 40px; }
          .tracking-description { margin-bottom: 21px; font-size: 12px; }
          .tracking-result { padding: 17px 15px; }
          .tracking-result h3 { font-size: 21px; }
        }
        @media (max-width: 380px) {
          .tracking-modal { padding: 21px 16px; }
          .tracking-header h2 { font-size: 20px; }
          .tracking-result-details p { flex-direction: column; gap: 3px; }
          .tracking-result-details p strong { text-align: left; }
        }
      `}</style>
      <header className="topbar">
        <a href="#home" className="brand" aria-label="SwiftBite home">
          <span className="brand-mark">S</span><span>Swift<span className="brand-accent">Bite</span><span className="brand-period">.</span></span>
        </a>
        <div className="delivery-location-wrap">
          <button
            type="button"
            className="delivery-location"
            aria-haspopup="listbox"
            aria-expanded={locationOpen}
            onClick={() => setLocationOpen((open) => !open)}
          >
            <span className="location-pin" aria-hidden="true">⌖</span>
            <span className="location-copy"><small>DELIVERING TO</small><strong>{selectedLocation}</strong></span>
            <span className={`location-chevron ${locationOpen ? "is-open" : ""}`} aria-hidden="true">⌄</span>
          </button>
          {locationOpen && <div className="location-menu" role="listbox" aria-label="Choose delivery location">
            <span className="location-menu-title">Choose your delivery city</span>
            {deliveryLocations.map((location) => <button
              type="button"
              role="option"
              aria-selected={selectedLocation === location}
              className={`location-option ${selectedLocation === location ? "selected" : ""}`}
              key={location}
              onClick={() => { setSelectedLocation(location); setLocationOpen(false); }}
            >
              <span>{location}</span>{selectedLocation === location && <span className="location-check" aria-hidden="true">✓</span>}
            </button>)}
          </div>}
        </div>
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Search for your favourite meals..." value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search meals" />
        </label>
        <div className="header-actions">
  <button
    type="button"
    className="track-order-trigger"
    onClick={() => {
      setTrackingOpen(true);
      setTrackedOrder(null);
      setTrackingError("");
      setTrackingOrderId(placedOrderId);
    }}
  >
    Track Order
  </button>
{trackingOpen && (
  <div
    className="tracking-overlay"
    onClick={() => setTrackingOpen(false)}
  >
    <section
      className="tracking-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-title"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="tracking-header">
        <div className="tracking-heading-copy">
          <span className="tracking-eyebrow">SWIFTBITE DELIVERY</span>
          <h2 id="tracking-title">Track your order</h2>
        </div>
        <button
          type="button"
          className="tracking-close"
          onClick={() => setTrackingOpen(false)}
          aria-label="Close tracking panel"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <p className="tracking-description">
        Enter your order number to check its latest status.
      </p>

      <form className="tracking-form" onSubmit={trackOrder}>
        <label htmlFor="tracking-order-id">Order number</label>
        <input
          id="tracking-order-id"
          type="text"
          value={trackingOrderId}
          onChange={(event) => setTrackingOrderId(event.target.value)}
          placeholder="Enter your order ID"
          required
        />
        <button
          type="submit"
          className="tracking-submit"
          disabled={trackingLoading}
        >
          {trackingLoading ? "Checking order..." : "Track my order"}
        </button>
      </form>

      {trackingError && (
        <p className="tracking-error" role="alert">
          {trackingError}
        </p>
      )}

      {trackedOrder && (
        <div className="tracking-result" aria-live="polite">
          <span className="tracking-result-label">ORDER #{trackedOrder.id}</span>
          <h3>
            {String(trackedOrder.order_status || "Pending").replaceAll("_", " ")}
          </h3>
          <div className="tracking-result-details">
            <p>
              <span>Customer</span>
              <strong>{trackedOrder.customer_name || "Not available"}</strong>
            </p>
            <p>
              <span>Item</span>
              <strong>{trackedOrder.food_item || "Not available"}</strong>
            </p>
          </div>
        </div>
      )}
    </section>
  </div>
)}
  <button
    className="cart-trigger"
    onClick={() => setCartOpen(true)}
    aria-label={`Open shopping cart, ${cartCount} items`}
  >
    <span className="cart-icon" aria-hidden="true">♧</span>
    <span>My Cart</span>
    <span className="cart-count">{cartCount}</span>
  </button>
</div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <img className="hero-scene" src="/images/swiftbite-hero.png" alt="SwiftBite delivery mascot bringing jollof rice and grilled chicken" fetchPriority="high" />
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="hero-kicker"><span className="kicker-dot" /> FRESHLY MADE. HAPPILY DELIVERED.</span>
            <h1>Delicious meals,<br />delivered to <span>you.</span></h1>
            <p>Enjoy your favourite Nigerian and continental dishes, freshly prepared and delivered straight to your doorstep.</p>
            <a href="#menu" className="hero-button">Order your favourite meal <span>→</span></a>
            <div className="hero-trust">
              <div className="trust-avatars" aria-hidden="true"><span>S</span><span>J</span><span>A</span></div>
              <p><strong>Good food brings people together</strong><small>Fresh meals. Great moments. Every time.</small></p>
            </div>
          </div>
          <img className="hero-rider" src="/images/swiftbite-rider-loop.gif" alt="SwiftBite delivery rider riding an orange scooter" aria-hidden="true" />
          <div className="hero-scene-note"><span className="scene-note-star">✦</span><div><strong>Made with love</strong><small>Freshly prepared for you</small></div></div>
          <a className="hero-scroll-cue" href="#menu"><span /> Scroll to explore</a>
        </section>

        <section className="marketplace" id="menu">
          <div className="section-topline">
            <div><span className="section-kicker">A LITTLE SOMETHING DELICIOUS</span><h2>What are you craving today?</h2><p>Discover delicious meals made fresh and full of flavour.</p></div>
            <span className="meal-count"><span aria-hidden="true">✦</span> {filteredMeals.length} meals available</span>
          </div>
          <div className="category-list" aria-label="Filter meals by category">
            {categories.map((category) => <button key={category} className={`category-chip ${activeCategory === category ? "active" : ""}`} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>)}
          </div>
          <div className="menu-heading"><h2>Explore our menu</h2><span className="menu-subtitle">Prepared fresh. Served with love.</span></div>
          {filteredMeals.length ? (
            <div className="meal-grid" id="meal-grid">
              {filteredMeals.map((item, index) => {
                const cartItem = cart.find((entry) => entry.id === item.id);
                const isFavourite = favourites.includes(item.id);
                return <article className="meal-card" key={item.id} style={{ "--card-index": index }}>
                  <div className="meal-photo-wrap">
                    <img src={item.image} alt={item.name} className="meal-photo" loading="lazy" />
                    <span className="meal-tag">FRESHLY MADE</span>
                    <button className={`meal-favourite ${isFavourite ? "selected" : ""}`} aria-label={`${isFavourite ? "Remove" : "Add"} ${item.name} ${isFavourite ? "from" : "to"} favourites`} aria-pressed={isFavourite} onClick={() => toggleFavourite(item.id)}>{isFavourite ? "♥" : "♡"}</button>
                  </div>
                  <div className="meal-info"><span className="meal-category">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p>
                    <div className="meal-card-bottom"><strong>{money(item.price)}</strong>
                      {cartItem ? <div className="card-quantity"><button onClick={() => updateQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button><span>{cartItem.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button></div> : <button className="add-button" onClick={() => addToCart(item)}><span>+</span> Add</button>}
                    </div>
                  </div>
                </article>;
              })}
            </div>
          ) : <div className="no-results"><h3>No meals found</h3><p>Try another search or choose a different category.</p><button onClick={() => { setSearch(""); setActiveCategory("All"); }}>View all meals</button></div>}
        </section>

        <section className="bottom-promo"><div><span>GOOD FOOD IS ALWAYS A GOOD IDEA</span><h2>Your next favourite meal is waiting.</h2><p>Explore the menu and let us bring something delicious to you.</p></div><a href="#menu">Explore the menu →</a></section>
      </main>

      <footer className="site-footer"><a href="#home" className="brand footer-brand"><span className="brand-mark">S</span><span>Swift<span className="brand-accent">Bite</span><span className="brand-period">.</span></span></a><p>Good food. Great moments. Delivered with care.</p><small>© 2026 SwiftBite. All rights reserved.</small></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="drawer-header"><div><span className="section-kicker">YOUR SELECTION</span><h2 id="cart-title">Your Cart <span>({cartCount})</span></h2></div><button type="button" className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Close cart">×</button></div>
          {cart.length === 0 ? <div className="drawer-empty"><div className="empty-cart-icon">♧</div><h3>Your cart is waiting!</h3><p>Your favourite meals are just a few clicks away. Explore our menu and add something delicious.</p><button type="button" onClick={() => setCartOpen(false)}>Explore the menu</button></div> : <div className="drawer-items">{cart.map((item) => <article className="drawer-item" key={item.id}><img src={item.image} alt={item.name} /><div className="drawer-item-info"><h3>{item.name}</h3><strong>{money(item.price * item.quantity)}</strong><button type="button" onClick={() => setCart((current) => current.filter((entry) => entry.id !== item.id))}>Remove</button></div><div className="drawer-quantity"><button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button><span>{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button></div></article>)}</div>}
          {cart.length > 0 && <label className="order-note">Note for the restaurant<textarea rows={3} placeholder="Any special requests?" value={vendorNote} onChange={(event) => setVendorNote(event.target.value)} /></label>}
          <div className="drawer-summary"><div><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><small>Delivery fee will be calculated at checkout.</small><button type="button" className="checkout-button" disabled={cart.length === 0} onClick={() => { setCartOpen(false); setCheckoutMessage(""); setCheckoutOpen(true); }}>Continue to checkout <span>→</span></button></div>
        </aside>
      </div>}

      
      {checkoutOpen && <div className="checkout-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}>
        <section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <header className="checkout-header">
            <button type="button" className="checkout-back" onClick={() => { setCheckoutOpen(false); setCartOpen(true); }} aria-label="Back to cart">← <span>Back to cart</span></button>
            <span className="checkout-brand"><span className="brand-mark">S</span> Swift<span>Bite</span></span>
            <button type="button" className="drawer-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout">×</button>
  
</header>
          <div className="checkout-content">
            <div className="checkout-main">
              <span className="section-kicker">ALMOST THERE</span>
              <h2 id="checkout-title">Checkout</h2>
              <form id="swiftbite-checkout-form" className="checkout-form"
               onSubmit={async (event) => {
  event.preventDefault();

  if (cart.length === 0) {
    setCheckoutMessage("Please add meals to your cart before placing an order.");
    return;
  }

  try {
    setCheckoutMessage("Submitting your order...");

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer_name: customerName,
        customer_phone: customerPhone,
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        delivery_address: deliveryAddress,
        vendor_note: vendorNote,
        rider_instructions: riderInstructions,
        payment_method: paymentMethod,
        delivery_fee: deliveryFee,
        service_fee: serviceFee,
        tip_amount: tipAmount,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to place your order.");
    }

    setCheckoutMessage(
      `Your order #${data.order.id} has been placed successfully!`
    );
setPlacedOrderId(String(data.order.id));
localStorage.setItem("swiftbiteLastOrderId", String(data.order.id));
  } catch (error) {
    console.error("Order submission error:", error);
    setCheckoutMessage(error.message || "Something went wrong. Please try again.");
  }
}}>
                <section className="checkout-block">
                  <div className="checkout-block-heading">
                    <div><span className="checkout-step">01</span><div><h3>Delivery address</h3><p>Where should we bring your order?</p></div></div>
                    <button type="button" className="checkout-edit" onClick={() => document.getElementById("checkout-address")?.focus()}>Edit <span>↗</span></button>
                  </div>
                  <div className="checkout-address-card">
                    <span className="checkout-address-icon">⌖</span>
                    <div><strong>{customerName || "Delivery recipient"}{customerPhone ? ` · ${customerPhone}` : ""}</strong><p>{deliveryAddress || `${selectedLocation} · Add your street address below`}</p></div>
                  </div>
                  <div className="checkout-fields">
                    <label>Full name<input required autoComplete="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Enter your full name" /></label>
                    <label>Phone number<input required type="tel" inputMode="tel" autoComplete="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="e.g. 08012345678" /></label>
                    <label className="checkout-address-field">Street address<input id="checkout-address" required autoComplete="street-address" value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} placeholder="House number, street and area" /></label>
                  </div>
                </section>
                <section className="checkout-block">
                  <div className="checkout-block-heading"><div><span className="checkout-step">02</span><div><h3>Rider instructions</h3><p>Help your rider find you easily</p></div></div></div>
                  <label className="checkout-full-field"><textarea rows={2} value={riderInstructions} onChange={(event) => setRiderInstructions(event.target.value)} placeholder="E.g. Call when you arrive, use the gate on the left..." /></label>
                </section>
                <section className="checkout-block">
                  <div className="checkout-block-heading">
                    <div><span className="checkout-step">03</span><div><h3>Payment method</h3><p>Select your preferred payment option</p></div></div>
                    <button type="button" className="checkout-edit" onClick={() => { setSavedCardAdded(true); setPaymentMethod("card-demo"); }}>+ Add new</button>
                  </div>
                  <div className="payment-method-grid">
                    <label className={`payment-option ${paymentMethod === "pay-on-delivery" ? "selected" : ""}`}>
                      <input type="radio" name="payment" value="pay-on-delivery" checked={paymentMethod === "pay-on-delivery"} onChange={(event) => setPaymentMethod(event.target.value)} />
                      <span className="payment-icon">₦</span><span className="payment-copy"><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span><span className="payment-check">✓</span>
                    </label>
                    <label className={`payment-option ${paymentMethod === "online-demo" ? "selected" : ""}`}>
                      <input type="radio" name="payment" value="online-demo" checked={paymentMethod === "online-demo"} onChange={(event) => setPaymentMethod(event.target.value)} />
                      <span className="payment-icon">▣</span><span className="payment-copy"><strong>Online payment</strong><small>Secure demo payment option</small></span><span className="payment-check">✓</span>
                    </label>
                    {savedCardAdded && <label className={`payment-option ${paymentMethod === "card-demo" ? "selected" : ""}`}>
                      <input type="radio" name="payment" value="card-demo" checked={paymentMethod === "card-demo"} onChange={(event) => setPaymentMethod(event.target.value)} />
                      <span className="payment-icon">▤</span><span className="payment-copy"><strong>New card</strong><small>Card payment setup (demo only)</small></span><span className="payment-check">✓</span>
                    </label>}
                  </div>
                </section>
              </form>
            </div>
            <aside className="checkout-order-summary">
              <div className="summary-title-row"><div><span className="section-kicker">SWIFTBITE ORDER</span><h3>Order summary</h3></div><span className="summary-item-count">{cartCount} items</span></div>
              <p className="checkout-summary-location">Delivering to <strong>{selectedLocation}</strong></p>
              <div className="checkout-summary-items">{cart.map((item) => <div className="checkout-summary-item" key={item.id}><img src={item.image} alt={item.name} /><div><strong>{item.name}</strong><small>Qty: {item.quantity}</small></div><b>{money(item.price * item.quantity)}</b></div>)}</div>
              <div className="tip-section">
                <div className="tip-heading"><strong>Add a tip for your rider</strong><small>100% goes to your rider</small></div>
                <div className="tip-options">{[0, 200, 500, 1000].map((amount) => <button type="button" key={amount} className={tipAmount === amount ? "active" : ""} aria-pressed={tipAmount === amount} onClick={() => setTipAmount(amount)}>{amount === 0 ? "No tip" : money(amount)}</button>)}</div>
              </div>
              <div className="checkout-costs">
                <div><span>Subtotal</span><strong>{money(cartTotal)}</strong></div>
                <div><span>Delivery fee</span><strong>{money(deliveryFee)}</strong></div>
                <div><span>Service fee</span><strong>{money(serviceFee)}</strong></div>
                {tipAmount > 0 && <div><span>Rider tip</span><strong>{money(tipAmount)}</strong></div>}
              </div>
              <div className="checkout-grand-total"><span>Total</span><strong>{money(orderTotal)}</strong></div>
              {vendorNote && <p className="checkout-vendor-note"><strong>Restaurant note:</strong> {vendorNote}</p>}
              <button
                className="checkout-place-order"
                type="button"
                onClick={() => {
                  const form = document.getElementById("swiftbite-checkout-form");
                  if (form && form.reportValidity()) form.requestSubmit();
                  else setCheckoutMessage("Please complete your name, phone number and delivery address before placing your order.");
                }}
              >Place order <span>→</span></button>
              {checkoutMessage && <p className="checkout-feedback checkout-summary-feedback" role="status">{checkoutMessage}</p>}
              <p className="checkout-secure-note">By placing your order, you agree to SwiftBite's order terms.</p>
            </aside>
          </div>
        </section>
      </div>}
    </div>
  );
}

export default App;
