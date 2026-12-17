document.addEventListener('DOMContentLoaded', () => {
      // 1. Full Atomic Bakery Menu Data
      const menuItems = [
        {
          id: 'margherita',
          name: 'Pizza Margherita',
          category: 'pizza',
          sizes: { '8in': 13.00, '12in': 16.50 },
          badge: 'Classic',
          desc: 'Hand-stretched sourdough base, crushed tomato sauce, fresh mozzarella & sweet basil.',
          image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThaHUu6lPwm-_KNgKnYYp4osnRsdcnJVin8LZQyxLrmw&s=10'
        },
        {
          id: 'vegetarian',
          name: 'Vegetarian Pizza',
          category: 'pizza',
          sizes: { '8in': 14.50, '12in': 18.00 },
          badge: 'Veggie',
          desc: 'Roasted bell peppers, mushrooms, red onion, olives, sweetcorn & melted mozzarella.',
          image: 'https://cdn.loveandlemons.com/wp-content/uploads/2023/02/vegetarian-pizza.jpg'
        },
        {
          id: 'cheese-pizza',
          name: 'Triple Cheese Pizza',
          category: 'pizza',
          sizes: { '8in': 14.00, '12in': 17.50 },
          badge: 'New!',
          desc: 'Melted mozzarella, sharp aged cheddar, and parmesan on our signature tomato base.',
          image: 'https://kitchenatics.com/wp-content/uploads/2020/09/Cheese-pizza-1.jpg'
        },
        {
          id: 'sourdough',
          name: 'Artisan Sourdough Loaf',
          category: 'bakery',
          price: 9.00,
          badge: 'Baked Daily',
          desc: 'Naturally leavened 24-hour fermented sourdough with a crisp golden crust & soft crumb.',
          image: 'https://www.theclevercarrot.com/wp-content/uploads/2013/12/sourdough-bread-round-1-of-1.jpg'
        },
  	    {
	  id: 'turkish-bread',
	  name: 'Warm Turkish Bread',
	  category: 'bakery',
	  price: 7.50,
	  badge: 'Fresh',
	  desc: 'Soft, pillowy flatbread brushed with olive oil and topped with toasted sesame and nigella seeds.',
	  image: 'https://cdn77-s3.lazycatkitchen.com/wp-content/uploads/2015/09/no-knead-turkish-bread-top-down-800x534.jpg'
        },
        {
          id: 'gingerbread-cheesecake',
          name: 'Gingerbread Cheesecake',
          category: 'desserts',
          price: 10.50,
          badge: 'Seasonal',
          desc: 'Creamy spiced vanilla cheesecake on a crunchy ginger biscuit base with caramel drizzle.',
          image: 'https://cdn.phototourl.com/anon/2026-12-16-fbbbad3d-c298-4569-b995-b9e90567d32c.png'
        },
        {
          id: 'Gingerbread tiramisu',
          name: 'Classic Tiramisu',
          category: 'desserts',
          price: 9.50,
          badge: 'New!',
          desc: 'Espresso-soaked gingernut biscuits layered with whipped mascarpone & dusted cocoa.',
          image: 'https://au-images.contentstack.com/v3/assets/blt49c8ba44aabcc4e3/blt68a76ced9a10377b/690bda6c90bf9026c07bb492/gingerbread-tiramisu.jpg?width=360&height=360&fit=crop&format=webp&disable=upscale&dpr=1&quality=70&auto=webp'
        },
        {
          id: 'cookies',
          name: 'Bakery Choc-Chip Cookies',
          category: 'desserts',
          price: 6.50,
          badge: '3 Pack',
          desc: 'Warm, chewy brown-butter cookies loaded with dark and milk chocolate chunks.',
          image: 'https://www.chelsea.co.nz/hs-fs/hubfs/Recipe%20images/Best%20Chocolate%20Chip%20Cookie%20Recipe%20NZ%20Chelsea%20Sugar.jpg?width=789&height=645&name=Best%20Chocolate%20Chip%20Cookie%20Recipe%20NZ%20Chelsea%20Sugar.jpg'
        }
      ];

      // Track currently selected size per pizza card (defaults to 12")
      const selectedSizes = {
        margherita: '12in',
        vegetarian: '12in',
        'cheese-pizza': '12in'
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
        // Remove any corrupted items from old localStorage tests
        cart = cart.filter(item => item && !isNaN(Number(item.price)) && Number(item.qty) > 0);
        localStorage.setItem('atomicBakeryCart', JSON.stringify(cart));

        const totalQty = cart.reduce((sum, item) => sum + Number(item.qty), 0);
        const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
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
          proceedCheckoutBtn.disabled = true;
        } else {
          proceedCheckoutBtn.disabled = false;
          cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
              <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>$${(Number(item.price) * Number(item.qty)).toFixed(2)}</span>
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

      // === CHECKOUT STATE & ELEMENTS ===
      let orderMethod = 'delivery'; // 'delivery' or 'pickup'

      const drawerTitle = document.getElementById('drawerTitle');
      const cartStepView = document.getElementById('cartStepView');
      const checkoutFormView = document.getElementById('checkoutFormView');
      const confirmationView = document.getElementById('confirmationView');

      const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');
      const backToCartBtn = document.getElementById('backToCartBtn');
      const doneOrderBtn = document.getElementById('doneOrderBtn');

      const methodBtns = document.querySelectorAll('.method-btn');
      const addressGroup = document.getElementById('addressGroup');
      const custAddressInput = document.getElementById('custAddress');
      const pickupInfoBox = document.getElementById('pickupInfoBox');

      function showDrawerStep(step) {
        cartStepView.classList.toggle('hidden', step !== 'cart');
        checkoutFormView.classList.toggle('hidden', step !== 'checkout');
        confirmationView.classList.toggle('hidden', step !== 'confirm');

        if (step === 'cart') drawerTitle.textContent = 'Your Order';
        if (step === 'checkout') drawerTitle.textContent = 'Checkout Details';
        if (step === 'confirm') drawerTitle.textContent = 'Order Complete';
      }

      // Helper to calculate totals consistently across Cart & Checkout
      function calculateTotals() {
        const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
        const freeDeliveryThreshold = 30;
        const isFree = subtotal === 0 || orderMethod === 'pickup' || subtotal >= freeDeliveryThreshold;
        const deliveryFee = isFree ? 0 : 5.00;
        return { subtotal, deliveryFee, grandTotal: subtotal + deliveryFee };
      }

      // Switch between Delivery and Click & Collect
      methodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          methodBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          orderMethod = btn.dataset.method;

          const isPickup = orderMethod === 'pickup';
          addressGroup.classList.toggle('hidden', isPickup);
          pickupInfoBox.classList.toggle('hidden', !isPickup);
          custAddressInput.required = !isPickup;

          updateCartUI();
          document.getElementById('checkoutFinalTotal').textContent = `$${calculateTotals().grandTotal.toFixed(2)}`;
        });
      });

      // Navigate to Checkout Form
      proceedCheckoutBtn.addEventListener('click', () => {
        document.getElementById('checkoutFinalTotal').textContent = `$${calculateTotals().grandTotal.toFixed(2)}`;
        showDrawerStep('checkout');
      });

      // Navigate Back to Cart
      backToCartBtn.addEventListener('click', () => {
        showDrawerStep('cart');
      });
let isSubmitting = false;
      // Submit Order & Show Receipt
      checkoutFormView.addEventListener('submit', async (e) => {
		  const name = document.getElementById('custName').value.trim();
		const phone = document.getElementById('custPhone').value.trim();
		const email = document.getElementById('custEmail').value.trim(); // <-- Add this
		const address = custAddressInput.value.trim();
		const notes = document.getElementById('custNotes').value.trim();
		
		// Inside fetch('/api/order', { ... }):
		body: JSON.stringify({
		  orderMethod,
		  customer: { name, phone, email, address }, // <-- Include email here
		  notes,
		  items: cart.map(item => ({
		    cartId: item.cartId,
		    name: item.name,
		    qty: item.qty
		  }))
		})
              e.preventDefault();
  if (isSubmitting) return; // Blocks duplicate submissions immediately!
  isSubmitting = true;

  const submitOrderBtn = checkoutFormView.querySelector('button[type="submit"]');
  submitOrderBtn.disabled = true;
  submitOrderBtn.textContent = 'Sending Order...';

        const name = document.getElementById('custName').value.trim();
        const phone = document.getElementById('custPhone').value.trim();
        const address = custAddressInput.value.trim();
        const notes = document.getElementById('custNotes').value.trim();

        try {
          const response = await fetch('/api/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderMethod,
              customer: { name, phone, address },
              notes,
              items: cart.map(item => ({
                cartId: item.cartId,
                name: item.name,
                qty: item.qty
              }))
            })
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
            alert(data.message || 'Could not place order. Please try again.');
            return;
          }

          // Populate confirmed receipt from server response
          document.getElementById('confirmSummaryText').innerHTML =
            orderMethod === 'pickup'
              ? `Thanks <strong>${name}</strong>! Your Click &amp; Collect order <strong>#${data.orderNumber}</strong> will be ready in <strong>15 minutes</strong>.`
              : `Thanks <strong>${name}</strong>! Your delivery order <strong>#${data.orderNumber}</strong> is heading to <strong>${address}</strong>.`;

          document.getElementById('receiptBox').innerHTML = `
            <strong>Items Ordered:</strong><br>
            ${data.verifiedItems.map(i => `• ${i.qty}x ${i.name} ($${i.lineTotal})`).join('<br>')}
            <hr style="margin: 8px 0; border: none; border-top: 1px dashed #cbd5e1;">
            <strong>Contact:</strong> ${phone}<br>
            ${notes ? `<strong>Notes:</strong> ${notes}<br>` : ''}
            <strong>Total Paid:</strong> $${data.grandTotal} NZD
          `;

          // Clear cart & show receipt
          cart = [];
          updateCartUI();
          checkoutFormView.reset();
          showDrawerStep('confirm');

        } catch (err) {
          alert('Network error while sending order. Please check your connection.');
        } finally {
              isSubmitting = false;
    submitOrderBtn.disabled = false;
    submitOrderBtn.textContent = 'Confirm Order';
          submitOrderBtn.disabled = false;
          submitOrderBtn.textContent = 'Confirm Order';
        }
      });

      // Close after confirmation
      doneOrderBtn.addEventListener('click', () => {
        toggleCart(false);
        setTimeout(() => showDrawerStep('cart'), 300);
      });


      // Initialize
      renderProducts();
      updateCartUI();
    });
