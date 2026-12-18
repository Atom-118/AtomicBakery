document.addEventListener('DOMContentLoaded', () => {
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
      desc: 'Soft, pillowy olive-oil flatbread baked golden and topped with toasted sesame and nigella seeds.',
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
      name: 'Gingerbread Tiramisu',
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

  const selectedSizes = { margherita: '12in', vegetarian: '12in', 'cheese-pizza': '12in' };

  let cart = (JSON.parse(localStorage.getItem('atomicBakeryCart')) || [])
    .filter(item => item && item.cartId && !item.cartId.includes('"') && !isNaN(Number(item.price)) && Number(item.qty) > 0);
  let activeCategory = 'all';
  let orderMethod = 'delivery';
  let isSubmitting = false;

  const productGrid = document.getElementById('productGrid');
  if (!productGrid) return;

  const filterBtns = document.querySelectorAll('.filter-btn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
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
              ${size.replace('in', '"')} Inch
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
            <button type="button" class="btn-add-cart" data-id="${item.id}">+ Add to Cart</button>
          </div>
        </article>
      `;
    }).join('');
  }
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderProducts();
    });
  });

  productGrid.addEventListener('click', (e) => {
    const sizeBtn = e.target.closest('.size-btn');
    if (sizeBtn) {
      selectedSizes[sizeBtn.dataset.id] = sizeBtn.dataset.size;
      renderProducts();
      return;
    }

    const addBtn = e.target.closest('.btn-add-cart');
    if (!addBtn) return;

    const itemId = addBtn.dataset.id;
    const product = menuItems.find(p => p.id === itemId);
    const hasSizes = Boolean(product.sizes);
    const chosenSize = hasSizes ? selectedSizes[itemId] : null;

    const cartItemId = hasSizes ? `${itemId}-${chosenSize}` : itemId;
    const cartItemName = hasSizes ? `${product.name} (${chosenSize.replace('in', '"')})` : product.name;
    const cartItemPrice = hasSizes ? product.sizes[chosenSize] : product.price;

    const existing = cart.find(c => c.cartId === cartItemId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ cartId: cartItemId, name: cartItemName, price: cartItemPrice, qty: 1 });
    }

    addBtn.textContent = '✓ Added!';
    addBtn.classList.add('added');
    setTimeout(() => {
      addBtn.textContent = '+ Add to Cart';
      addBtn.classList.remove('added');
    }, 800);

    updateCartUI();
  });

  function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
    const isFree = subtotal === 0 || orderMethod === 'pickup' || subtotal >= 30;
    const deliveryFee = isFree ? 0 : 5.00;
    return { subtotal, deliveryFee, grandTotal: subtotal + deliveryFee };
  }

  function updateCartUI() {
    cart = cart.filter(item => item && !isNaN(Number(item.price)) && Number(item.qty) > 0);
    localStorage.setItem('atomicBakeryCart', JSON.stringify(cart));

    const totalQty = cart.reduce((sum, item) => sum + Number(item.qty), 0);
    const { subtotal, deliveryFee, grandTotal } = calculateTotals();

    document.getElementById('cartCount').textContent = totalQty;
    document.getElementById('cartTotalTop').textContent = subtotal.toFixed(2);

    const banner = document.getElementById('deliveryBanner');
    if (orderMethod === 'pickup') {
      banner.innerHTML = '🖱 <strong>Free Click &amp; Collect</strong> selected!';
    } else if (subtotal >= 30) {
      banner.innerHTML = '🎉 You unlocked <strong>Free Delivery!</strong>';
    } else {
      banner.innerHTML = `Add <strong>$${(30 - subtotal).toFixed(2)}</strong> more for <strong>Free Delivery!</strong>`;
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
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.cartId}">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.cartId}">+</button>
          </div>
        </div>
      `).join('');
    }

    document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cartDelivery').textContent = deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`;
    document.getElementById('cartGrandTotal').textContent = `$${grandTotal.toFixed(2)}`;
  }

  cartItemsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const index = cart.findIndex(item => item.cartId === btn.dataset.id);
    if (index > -1) {
      if (btn.dataset.action === 'inc') cart[index].qty += 1;
      else {
        cart[index].qty -= 1;
        if (cart[index].qty <= 0) cart.splice(index, 1);
      }
      updateCartUI();
    }
  });

  function showDrawerStep(step) {
    cartStepView.classList.toggle('hidden', step !== 'cart');
    checkoutFormView.classList.toggle('hidden', step !== 'checkout');
    confirmationView.classList.toggle('hidden', step !== 'confirm');
    drawerTitle.textContent = step === 'cart' ? 'Your Order' : step === 'checkout' ? 'Checkout Details' : 'Order Complete';
  }

  function toggleCart(open) {
    cartDrawer.classList.toggle('open', open);
    cartOverlay.classList.toggle('open', open);
  }

  openCartBtn.addEventListener('click', () => toggleCart(true));
  closeCartBtn.addEventListener('click', () => toggleCart(false));
  cartOverlay.addEventListener('click', () => toggleCart(false));

  methodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      methodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      orderMethod = btn.dataset.method;
      const isPickup = orderMethod === 'pickup';
      addressGroup.classList.toggle('hidden', isPickup);
      pickupInfoBox.classList.toggle('hidden', !isPickup);
      if (custAddressInput) custAddressInput.required = !isPickup;
      updateCartUI();
      document.getElementById('checkoutFinalTotal').textContent = `$${calculateTotals().grandTotal.toFixed(2)}`;
    });
  });

  proceedCheckoutBtn.addEventListener('click', () => {
    document.getElementById('checkoutFinalTotal').textContent = `$${calculateTotals().grandTotal.toFixed(2)}`;
    showDrawerStep('checkout');
  });

  backToCartBtn.addEventListener('click', () => showDrawerStep('cart'));

    // 9. Submit Order to Backend Endpoint
  checkoutFormView.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    isSubmitting = true;

    const submitOrderBtn = checkoutFormView.querySelector('button[type="submit"]');
    if (submitOrderBtn) {
      submitOrderBtn.disabled = true;
      submitOrderBtn.textContent = 'Sending Order...';
    }

    try {
      const name = document.getElementById('custName')?.value.trim() || '';
      const phone = document.getElementById('custPhone')?.value.trim() || '';
      const email = document.getElementById('custEmail')?.value.trim() || '';
      const address = custAddressInput?.value.trim() || '';
      const notes = document.getElementById('custNotes')?.value.trim() || '';

      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderMethod,
          customer: { name, phone, email, address },
          notes,
          items: cart.map(item => ({
            cartId: item.cartId,
            name: item.name,
            qty: item.qty
          }))
        })
      });

      const orderResult = await response.json();

      if (!response.ok || !orderResult.success) {
        alert(orderResult.message || 'Could not place order. Please try again.');
        return;
      }

      document.getElementById('confirmSummaryText').innerHTML =
        orderMethod === 'pickup'
          ? `Thanks <strong>${name}</strong>! Your Click &amp; Collect order <strong>#${orderResult.orderNumber}</strong> will be ready in <strong>15 minutes</strong>.`
          : `Thanks <strong>${name}</strong>! Your delivery order <strong>#${orderResult.orderNumber}</strong> is heading to <strong>${address}</strong>.`;

      document.getElementById('receiptBox').innerHTML = `
        <strong>Items Ordered:</strong><br>
        ${orderResult.verifiedItems.map(i => `• ${i.qty}x ${i.name} ($${i.lineTotal})`).join('<br>')}
        <hr style="margin: 8px 0; border: none; border-top: 1px dashed #cbd5e1;">
        <strong>Contact:</strong> ${phone}<br>
        ${email ? `<strong>Email:</strong> ${email}<br>` : ''}
        ${notes ? `<strong>Notes:</strong> ${notes}<br>` : ''}
        <strong>Total Paid:</strong> $${orderResult.grandTotal} NZD
      `;

      const selfSubject = encodeURIComponent(`My Atomic Bakery Receipt — Order #${orderResult.orderNumber}`);
      const selfBody = encodeURIComponent(
        `Atomic Bakery — Order #${orderResult.orderNumber}\n` +
        `Type: ${orderMethod === 'pickup' ? 'Click & Collect (123 Bakery Lane, Auckland)' : `Delivery to ${address}`}\n\n` +
        `Items:\n` +
        orderResult.verifiedItems.map(i => `- ${i.qty}x ${i.name}: $${i.lineTotal}`).join('\n') +
        `\n\nTotal Paid: $${orderResult.grandTotal} NZD\n` +
        `Thanks for ordering from Atomic Bakery!`
      );

      const selfReceiptBtn = document.getElementById('customerSelfReceiptBtn');
      if (selfReceiptBtn) {
        selfReceiptBtn.href = `mailto:${encodeURIComponent(email)}?subject=${selfSubject}&body=${selfBody}`;
      }

      cart = [];
      updateCartUI();
      checkoutFormView.reset();
      showDrawerStep('confirm');

    } catch (err) {
      console.error('Order submit error:', err);
      alert(`Order error: ${err.message}`);
    } finally {
      isSubmitting = false;
      if (submitOrderBtn) {
        submitOrderBtn.disabled = false;
        submitOrderBtn.textContent = 'Confirm Order';
      }
    }
  });

  doneOrderBtn.addEventListener('click', () => {
    toggleCart(false);
    setTimeout(() => showDrawerStep('cart'), 300);
  });

  // Initialize
  renderProducts();
  updateCartUI();
});
