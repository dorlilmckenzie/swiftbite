
import { useMemo, useState } from "react";
import "./App.css";

const categories = [
  "All",
  "Rice & Pasta",
  "Swallow & Soup",
  "Grills",
  "Seafood",
  "Small Chops",
];

const meals = [
  {
    id: 1,
    name: "Smoky Jollof Rice",
    category: "Rice & Pasta",
    description: "Party-style jollof served with golden plantain",
    price: 3500,
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85",
    tag: "Bestseller",
  },
  {
    id: 2,
    name: "Grilled Chicken & Chips",
    category: "Grills",
    description: "Juicy grilled chicken with crispy golden fries",
    price: 6500,
    image:
      "https://images.unsplash.com/photo-1532634896-26909d0d4b8a?auto=format&fit=crop&w=900&q=85",
    tag: "Popular",
  },
  {
    id: 3,
    name: "Creamy Seafood Pasta",
    category: "Rice & Pasta",
    description: "Creamy pasta tossed with fresh seafood",
    price: 7500,
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
    tag: "Chef's pick",
  },
  {
    id: 4,
    name: "Egusi Soup & Pounded Yam",
    category: "Swallow & Soup",
    description: "Rich melon-seed soup with assorted meat",
    price: 5500,
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    tag: "",
  },
  {
    id: 5,
    name: "Crispy Chicken Burger",
    category: "Grills",
    description: "Crispy chicken, fresh lettuce and signature sauce",
    price: 5000,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
    tag: "Popular",
  },
  {
    id: 6,
    name: "Fresh Seafood Bowl",
    category: "Seafood",
    description: "A delicious mix of seafood and fresh ingredients",
    price: 8500,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85",
    tag: "",
  },
  {
    id: 7,
    name: "Golden Fried Rice",
    category: "Rice & Pasta",
    description: "Colourful fried rice with vegetables and chicken",
    price: 4000,
    image:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85",
    tag: "",
  },
  {
    id: 8,
    name: "Loaded Chicken Salad",
    category: "Small Chops",
    description: "Fresh greens, grilled chicken and house dressing",
    price: 4500,
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=85",
    tag: "Fresh",
  },
];

const formatPrice = (amount) =>
  `₦${amount.toLocaleString("en-NG")}`;

function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [note, setNote] = useState("");

  const visibleMeals = useMemo(() => {
    return meals.filter((meal) => {
      const matchesCategory =
        activeCategory === "All" ||
        meal.category === activeCategory;

      const matchesSearch =
        meal.name.toLowerCase().includes(search.toLowerCase()) ||
        meal.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const addToCart = (meal) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === meal.id);

      if (existing) {
        return current.map((item) =>
          item.id === meal.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...meal, quantity: 1 }];
    });
  };

  const updateQuantity = (id, change) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="swiftbite">
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-mark">S</span>
          Swift<span className="brand-accent">Bite</span>
          <span className="brand-period">.</span>
        </a>

        <div className="delivery-location">
          <span className="location-pin">⌖</span>
          <div>
            <small>DELIVERING TO</small>
            <strong>Lagos, Nigeria</strong>
          </div>
          <span className="location-chevron">⌄</span>
        </div>

        <label className="search-box">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search meals, dishes and more..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>

        <button className="icon-button favourites-button" aria-label="Favourites">
          ♡
        </button>

        <button
          className="cart-trigger"
          onClick={() => setCartOpen(true)}
          aria-label={`Open cart, ${cartCount} items`}
        >
          <span className="cart-icon">🛒</span>
          <span>Cart</span>
          <span className="cart-count">{cartCount}</span>
        </button>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-copy">
            <span className="hero-kicker">
              <span className="kicker-dot" />
              GOOD FOOD, GOOD MOOD
            </span>

            <h1>
              Your cravings,
              <br />
              <span>our priority.</span>
            </h1>

            <p>
              From local favourites to exciting new flavours,
              discover delicious meals made to brighten your day.
            </p>

            <a href="#menu" className="hero-button">
              Explore meals <span>→</span>
            </a>

            <div className="hero-trust">
              <div className="trust-avatars">
                <span>J</span>
                <span>A</span>
                <span>M</span>
              </div>
              <p>
                <strong>Made for food lovers</strong>
                <small>Fresh meals. Happy moments.</small>
              </p>
            </div>
          </div>

          <div className="hero-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=90"
              alt="A freshly prepared, colourful meal"
              className="hero-image"
            />
            <div className="hero-image-overlay" />

            <div className="hero-floating-card">
              <span className="floating-icon">✦</span>
              <div>
                <strong>Freshly made</strong>
                <small>Just the way you love it</small>
              </div>
            </div>

            <div className="hero-image-caption">
              <span>GOOD FOOD, DELIVERED WITH LOVE</span>
              <strong>Every bite tells a story.</strong>
            </div>
          </div>
        </section>

        <section className="marketplace" id="menu">
          <div className="section-topline">
            <div>
              <span className="section-kicker">MADE FOR YOUR CRAVINGS</span>
              <h2>What are you hungry for?</h2>
              <p>Find your next favourite meal.</p>
            </div>
            <span className="meal-count">
              {visibleMeals.length} meals to explore
            </span>
          </div>

          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-chip ${
                  activeCategory === category ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="menu-heading">
            <div>
              <span className="section-kicker">HANDPICKED FOR YOU</span>
              <h2>Popular right now</h2>
            </div>
            <span className="menu-subtitle">A little something delicious</span>
          </div>

          {visibleMeals.length > 0 ? (
            <div className="meal-grid">
              {visibleMeals.map((meal, index) => {
                const inCart = cart.find((item) => item.id === meal.id);

                return (
                  <article
                    className="meal-card"
                    key={meal.id}
                    style={{ "--card-index": index }}
                  >
                    <div className="meal-photo-wrap">
                      <img
                        src={meal.image}
                        alt={meal.name}
                        className="meal-photo"
                        loading="lazy"
                      />

                      {meal.tag && (
                        <span className="meal-tag">{meal.tag}</span>
                      )}

                      <button
                        className="meal-favourite"
                        aria-label={`Add ${meal.name} to favourites`}
                      >
                        ♡
                      </button>
                    </div>

                    <div className="meal-info">
                      <span className="meal-category">{meal.category}</span>
                      <h3>{meal.name}</h3>
                      <p>{meal.description}</p>

                      <div className="meal-card-bottom">
                        <strong>{formatPrice(meal.price)}</strong>

                        {inCart ? (
                          <div className="card-quantity">
                            <button
                              onClick={() => updateQuantity(meal.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span>{inCart.quantity}</span>
                            <button
                              onClick={() => updateQuantity(meal.id, 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            className="add-button"
                            onClick={() => addToCart(meal)}
                          >
                            <span>+</span> Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <h3>No meals found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
              >
                Show all meals
              </button>
            </div>
          )}
        </section>

        <section className="bottom-promo">
          <div>
            <span>YOUR NEXT FAVOURITE MEAL IS WAITING</span>
            <h2>Good food makes everything better.</h2>
            <p>Explore the menu and find something you'll love.</p>
          </div>
          <a href="#menu">Browse the menu →</a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">S</span>
          Swift<span className="brand-accent">Bite</span>
          <span className="brand-period">.</span>
        </a>
        <p>Good food. Great moments. Delivered with care.</p>
        <small>© 2026 SwiftBite. All rights reserved.</small>
      </footer>

      {cartOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-drawer"
            onClick={(event) => event.stopPropagation()}
            aria-label="Shopping cart"
          >
            <div className="drawer-header">
              <div>
                <span className="section-kicker">YOUR SELECTION</span>
                <h2>Your cart <span>({cartCount})</span></h2>
              </div>
              <button
                className="drawer-close"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="drawer-empty">
                <div className="empty-cart-icon">♡</div>
                <h3>Your cart is looking hungry.</h3>
                <p>Add something delicious and it will appear here.</p>
                <button onClick={() => setCartOpen(false)}>
                  Explore meals
                </button>
              </div>
            ) : (
              <>
                <div className="drawer-items">
                  {cart.map((item) => (
                    <article className="drawer-item" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div className="drawer-item-info">
                        <h3>{item.name}</h3>
                        <strong>{formatPrice(item.price)}</strong>
                        <button onClick={() => removeItem(item.id)}>
                          Remove
                        </button>
                      </div>
                      <div className="drawer-quantity">
                        <button onClick={() => updateQuantity(item.id, -1)}>
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}>
                          +
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                <label className="order-note">
                  Special instructions
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Anything we should know about your order?"
                    rows={3}
                  />
                </label>

                <div className="drawer-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>
                  <small>Delivery fee will be calculated at checkout.</small>
                  <button
                    className="checkout-button"
                    onClick={() => alert("Checkout will be connected to your SwiftBite ordering API in the next stage.")}
                  >
                    Continue to checkout <span>→</span>
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
