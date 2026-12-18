// === RECIPES PAGE INTERACTIVITY ===
const recipeFilterBtns = document.querySelectorAll('[data-recipe-cat]');
const recipeCards = document.querySelectorAll('.recipe-card');

if (recipeFilterBtns.length > 0 && recipeCards.length > 0) {
  // 1. Filter recipes by category (All / Pizza / Bakery / Desserts)
  recipeFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      recipeFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.recipeCat;

      recipeCards.forEach(card => {
        const matches = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden-recipe', !matches);
      });
    });
  });

  // 2. Per-card 1x / 2x Batch Scaler & Checkbox Reset
  recipeCards.forEach(card => {
    const scaleBtns = card.querySelectorAll('.scale-btn');
    const qtyEls = card.querySelectorAll('.qty');
    const yieldBadge = card.querySelector('.yield-badge');
    const resetBtn = card.querySelector('.reset-checks-btn');

    scaleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        scaleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const multiplier = Number(btn.dataset.scale);

        qtyEls.forEach(el => {
          const baseVal = Number(el.dataset.base);
          el.textContent = baseVal * multiplier;
        });

        if (yieldBadge) {
          const baseYield = yieldBadge.dataset.baseYield;
          yieldBadge.textContent = multiplier === 1 ? `Yield: ${baseYield}` : `Yield: ${baseYield} (Double Batch)`;
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        card.querySelectorAll('input[type="checkbox"]').forEach(cb => {
          cb.checked = false;
        });
      });
    }
  });
}
(function() {
    const marquee = document.getElementById('js-marquee');
    const track = document.getElementById('js-track');
    const originalGroup = document.getElementById('original-group');

    // Automatically clone the original group for a seamless loop
    const clone = originalGroup.cloneNode(true);
    clone.removeAttribute('id'); // Avoid duplicate IDs in the DOM
    clone.setAttribute('aria-hidden', 'true'); // Hide duplicate from screen readers
    track.appendChild(clone);

    let position = 0;
    let isPaused = false;
    const speed = 1; // Increase for faster scrolling

    // Pause and resume on hover
    marquee.addEventListener('mouseenter', () => isPaused = true);
    marquee.addEventListener('mouseleave', () => isPaused = false);

    function animate() {
      if (!isPaused) {
        position -= speed;
        if (Math.abs(position) >= track.scrollWidth / 2) {
          position = 0;
        }
        track.style.transform = `translateX(${position}px)`;
      }
      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  })();
    let currentIndex = 0;
    let slideTimer;
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    function showSlide(index) {
      // Loop back to start or end if out of bounds
      if (index >= slides.length) currentIndex = 0;
      else if (index < 0) currentIndex = slides.length - 1;
      else currentIndex = index;

      // Hide all slides and deactivate all dots
      slides.forEach(slide => slide.style.display = "none");
      dots.forEach(dot => dot.classList.remove("active"));

      // Show current slide and highlight current dot
      slides[currentIndex].style.display = "block";
      dots[currentIndex].classList.add("active");
    }
    function changeSlide(step) {
      showSlide(currentIndex + step);
      resetTimer();
    }
    function goToSlide(index) {
      showSlide(index);
      resetTimer();
    }
    function resetTimer() {
      clearInterval(slideTimer);
      // Auto-advance every 4 seconds
      slideTimer = setInterval(() => changeSlide(1), 4000);
    }
    showSlide(currentIndex);

const loginModal = document.getElementById('loginModal');
if (loginModal) {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');
    const submitBtn = document.getElementById('submitBtn');
    const appContainer = document.getElementById('app');

    // Check if you already logged in during this browser tab session
    window.addEventListener('DOMContentLoaded', () => {
      const savedContent = sessionStorage.getItem('unlockedContent');

      if (savedContent) {
        // Restore content immediately without showing the popup
        appContainer.innerHTML = savedContent;
      } else {
        // New session: show the mandatory login popup
        loginModal.showModal();
      }
    });

    // Block closing with the Escape key
    loginModal.addEventListener('cancel', (event) => {
      event.preventDefault();
    }
    );
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorMsg.style.display = 'none';
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';

      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Save to sessionStorage so page refreshes stay logged in
          sessionStorage.setItem('unlockedContent', data.secretHtml);

          appContainer.innerHTML = data.secretHtml;
          loginModal.close();
        } else {
          errorMsg.textContent = data.message || 'Invalid credentials.';
          errorMsg.style.display = 'block';
        }
      } catch (err) {
        errorMsg.textContent = 'Connection error. Please try again.';
        errorMsg.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Unlock';
      }
    });}



    document.addEventListener('DOMContentLoaded', () => {
      // 1. Full Atomic Bakery Menu Data
      const menuItems = [
        {
          id: 'margherita',
          name: 'Pizza Margherita',
          category: 'pizza',
          sizes: { '8"': 13.00, '10"': 16.50 },
          badge: 'Classic',
          desc: 'Hand-stretched sourdough base, crushed tomato sauce, fresh mozzarella & sweet basil.',
          image: 'margherita.jpg'
        },
        {
          id: 'vegetarian',
          name: 'Vegetarian Pizza',
          category: 'pizza',
          sizes: { '8"': 14.50, '10"': 18.00 },
          badge: 'Veggie',
          desc: 'Roasted bell peppers, mushrooms, red onion, olives, sweetcorn & melted mozzarella.',
          image: 'vegetarian.jpg'
        },
        {
          id: 'cheese-pizza',
          name: 'Triple Cheese Pizza',
          category: 'pizza',
          sizes: { '8"': 14.00, '10"': 17.50 },
          badge: 'New!',
          desc: 'Melted mozzarella, sharp aged cheddar, and parmesan on our signature tomato base.',
          image: 'cheese.jpg'
        },
        {
          id: 'sourdough',
          name: 'Artisan Sourdough Loaf',
          category: 'bakery',
          price: 9.00,
          badge: 'Baked Daily',
          desc: 'Naturally leavened 24-hour fermented sourdough with a crisp golden crust & soft crumb.',
          image: 'sourdough.jpg'
        },
        {
          id: 'gingerbread-cheesecake',
          name: 'Gingerbread Cheesecake',
          category: 'desserts',
          price: 10.50,
          badge: 'Seasonal',
          desc: 'Creamy spiced vanilla cheesecake on a crunchy ginger biscuit base with caramel drizzle.',
          image: 'gingerbread-cheesecake.jpg'
        },
        {
          id: 'tiramisu',
          name: 'Classic Tiramisu',
          category: 'desserts',
          price: 9.50,
          badge: 'New!',
          desc: 'Espresso-soaked savoiardi biscuits layered with whipped mascarpone & dusted cocoa.',
          image: 'tiramisu.jpg'
        },
        {
          id: 'cookies',
          name: 'Bakery Choc-Chip Cookies',
          category: 'desserts',
          price: 6.50,
          badge: '3 Pack',
          desc: 'Warm, chewy brown-butter cookies loaded with dark and milk chocolate chunks.',
          image: 'cookies.jpg'
        }
      ];

      // Track currently selected size per pizza card (defaults to 10")
      const selectedSizes = {
        margherita: '10"',
        vegetarian: '10"',
        'cheese-pizza': '10"'
      };

      // 2. State & DOM Elements
      let cart = JSON.parse(localStorage.getItem('atomicBakeryCart')) || [];
      let activeCategory = 'all';

      const productGrid = document.getElementById('productGrid');
      const filterBtns = document.querySelectorAll('.filter-btn');
      const cartDrawer = document.getElementById('cartDrawer');
      const cartOverlay = document.getElementById('cartOverlay');
      const openCartBtn = document.getElementById('openCartBtn');
      const closeCartBtn = document.getElementById('closeCartBtn');
      const cartItemsContainer = document.getElementById('cartItemsContainer');
      const checkoutBtn = document.getElementById('checkoutBtn');

      // 3. Render Product Cards
      function renderProducts() {
        const filtered = activeCategory === 'all'
          ? menuItems
          : menuItems.filter(item => item.category === activeCategory);

        productGrid.innerHTML = filtered.map(item => {
          const hasSizes = Boolean(item.sizes);
          const currentSize = hasSizes ? selectedSizes[item.id] : null;
          const displayPrice = hasSizes ? item.sizes[currentSize] : item.price;

          const sizeSelectorHtml = hasSizes ? `
            <div class="size-selector" role="group" aria-label="Select pizza size">
              ${Object.keys(item.sizes).map(size => `
                <button type="button"
                  class="size-btn ${currentSize === size ? 'active' : ''}"
                  data-id="${item.id}"
                  data-size="${size}">
                  ${size} Inch
                </button>
              `).join('')}
            </div>
          ` : '';

          return `
            <article class="product-card">
              <div class="product-img-wrap">
                ${item.badge ? `<span class="product-badge">${item.badge}</span>` : ''}
                <img src="${item.image}" alt="${item.name}" loading="lazy">
              </div>
              <div class="product-body">
                <div class="product-title-row">
                  <h3 class="product-title">${item.name}</h3>
                  <span class="product-price">$${displayPrice.toFixed(2)}</span>
                </div>
                <p class="product-desc">${item.desc}</p>
                ${sizeSelectorHtml}
                <button class="btn-add-cart" data-id="${item.id}">+ Add to Cart</button>
              </div>
            </article>
          `;
        }).join('');
      }

      // 4. Category Filter Clicks
      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCategory = btn.dataset.category;
          renderProducts();
        });
      });

      // 5. Handle Size Toggle & Add to Cart Clicks
      productGrid.addEventListener('click', (e) => {
        // Handle 8" / 10" size selection
        const sizeBtn = e.target.closest('.size-btn');
        if (sizeBtn) {
          const { id, size } = sizeBtn.dataset;
          selectedSizes[id] = size;
          renderProducts();
          return;
        }

        // Handle Add to Cart
        const addBtn = e.target.closest('.btn-add-cart');
        if (!addBtn) return;

        const itemId = addBtn.dataset.id;
        const product = menuItems.find(p => p.id === itemId);
        const hasSizes = Boolean(product.sizes);
        const chosenSize = hasSizes ? selectedSizes[itemId] : null;

        // Create unique cart ID so 8" and 10" pizzas stay separate in cart
        const cartItemId = hasSizes ? `${itemId}-${chosenSize}` : itemId;
        const cartItemName = hasSizes ? `${product.name} (${chosenSize})` : product.name;
        const cartItemPrice = hasSizes ? product.sizes[chosenSize] : product.price;

        const existing = cart.find(c => c.cartId === cartItemId);
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({
            cartId: cartItemId,
            name: cartItemName,
            price: cartItemPrice,
            qty: 1
          });
        }

        // Button confirmation feedback
        addBtn.textContent = '✓ Added!';
        addBtn.classList.add('added');
        setTimeout(() => {
          addBtn.textContent = '+ Add to Cart';
          addBtn.classList.remove('added');
        }, 800);

        updateCartUI();
      });

      // 6. Update Cart Drawer & Totals
      function updateCartUI() {
        localStorage.setItem('atomicBakeryCart', JSON.stringify(cart));

        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const freeDeliveryThreshold = 30;
        const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : 5.00;
        const grandTotal = subtotal + deliveryFee;

        document.getElementById('cartCount').textContent = totalQty;
        document.getElementById('cartTotalTop').textContent = subtotal.toFixed(2);

        const banner = document.getElementById('deliveryBanner');
        if (subtotal >= freeDeliveryThreshold) {
          banner.innerHTML = '🎉 You unlocked <strong>Free Delivery!</strong>';
        } else {
          const remaining = (freeDeliveryThreshold - subtotal).toFixed(2);
          banner.innerHTML = `Add <strong>$${remaining}</strong> more for <strong>Free Delivery!</strong>`;
        }

        if (cart.length === 0) {
          cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty. Pick something delicious!</p>';
          checkoutBtn.disabled = true;
        } else {
          checkoutBtn.disabled = false;
          cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
              <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>$${(item.price * item.qty).toFixed(2)}</span>
              </div>
              <div class="qty-controls">
                <button class="qty-btn" data-action="dec" data-id="${item.cartId}" aria-label="Decrease quantity">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" data-action="inc" data-id="${item.cartId}" aria-label="Increase quantity">+</button>
              </div>
            </div>
          `).join('');
        }

        document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('cartDelivery').textContent = deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`;
        document.getElementById('cartGrandTotal').textContent = `$${grandTotal.toFixed(2)}`;
      }

      // 7. Quantity Controls Inside Cart
      cartItemsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.qty-btn');
        if (!btn) return;

        const cartId = btn.dataset.id;
        const action = btn.dataset.action;
        const index = cart.findIndex(item => item.cartId === cartId);

        if (index > -1) {
          if (action === 'inc') {
            cart[index].qty += 1;
          } else if (action === 'dec') {
            cart[index].qty -= 1;
            if (cart[index].qty <= 0) cart.splice(index, 1);
          }
          updateCartUI();
        }
      });

      // 8. Drawer Open/Close & Checkout
      function toggleCart(open) {
        cartDrawer.classList.toggle('open', open);
        cartOverlay.classList.toggle('open', open);
      }

      openCartBtn.addEventListener('click', () => toggleCart(true));
      closeCartBtn.addEventListener('click', () => toggleCart(false));
      cartOverlay.addEventListener('click', () => toggleCart(false));

      checkoutBtn.addEventListener('click', () => {
        alert('Thank you for your order with Atomic Bakery! Ready in 15 minutes.');
        cart = [];
        updateCartUI();
        toggleCart(false);
      });

      // Initialize
      renderProducts();
      updateCartUI();
    });
