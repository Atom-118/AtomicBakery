export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { customer, orderMethod, items, notes } = body;

    if (!customer?.name || !customer?.phone || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing customer details or cart items.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (orderMethod === 'delivery' && !customer?.address) {
      return new Response(
        JSON.stringify({ success: false, message: 'Delivery address is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Matches your exact menuItems IDs and 8in / 12in sizes
    const CATALOG = {
      'margherita-8in': 13.00,
      'margherita-12in': 16.50,
      'vegetarian-8in': 14.50,
      'vegetarian-12in': 18.00,
      'cheese-pizza-8in': 14.00,
      'cheese-pizza-12in': 17.50,
      'sourdough': 9.00,
      'gingerbread-cheesecake': 10.50,
      'Gingerbread tiramisu': 9.50,
      'cookies': 6.50
    };

    let verifiedSubtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const unitPrice = CATALOG[item.cartId];
      const qty = Math.max(1, Math.min(20, Number(item.qty) || 1));

      if (!unitPrice) {
        return new Response(
          JSON.stringify({ success: false, message: `Invalid menu item: ${item.name}` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      verifiedSubtotal += unitPrice * qty;
      verifiedItems.push({
        name: item.name,
        qty,
        lineTotal: (unitPrice * qty).toFixed(2)
      });
    }

    const deliveryFee = (orderMethod === 'pickup' || verifiedSubtotal >= 30) ? 0 : 5.00;
    const grandTotal = (verifiedSubtotal + deliveryFee).toFixed(2);
    const orderNumber = Math.floor(1000 + Math.random() * 9000);

    // Send instant order email via Resend API
    if (env.RESEND_API_KEY) {
      const itemsHtml = verifiedItems
        .map(i => `<li><strong>${i.qty}x ${i.name}</strong> — $${i.lineTotal}</li>`)
        .join('');
const RESEND_ENDPOINT = 'https://' + 'https://resend.com' + '/emails';
      const resendRes = await fetch('RESEND_ENDPOINT', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Atomic Bakery <onboarding@resend.dev>',
          to: ['<anything>@uuziloirka.resend.app'],
          subject: `🍕 New Order #${orderNumber} (${orderMethod.toUpperCase()}) — $${grandTotal} NZD`,
          html: `
            <div style="font-family: sans-serif; max-width: 500px; padding: 20px; border: 2px solid #1e6f69; border-radius: 10px;">
              <h2 style="color: #ff694f; margin-top: 0;">Atomic Bakery — Order #${orderNumber}</h2>
              <p><strong>Method:</strong> ${orderMethod === 'pickup' ? '🖱 Click & Collect (15 mins)' : '🛵 Delivery'}</p>
              <p><strong>Customer:</strong> ${customer.name} (<a href="tel:${customer.phone}">${customer.phone}</a>)</p>
              ${orderMethod === 'delivery' ? `<p><strong>Delivery Address:</strong> ${customer.address}</p>` : ''}
              ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
              <hr style="border: none; border-top: 1px dashed #ccc;">
              <h3>Items Ordered:</h3>
              <ul>${itemsHtml}</ul>
              <hr style="border: none; border-top: 1px dashed #ccc;">
              <p style="font-size: 18px;"><strong>Total: $${grandTotal} NZD</strong></p>
            </div>
          `
        })
      });

      if (!resendRes.ok) {
        const errDetail = await resendRes.text();
        return new Response(
          JSON.stringify({ success: false, message: `Email failed: ${errDetail}` }),
          { status: 502, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderNumber,
        grandTotal,
        verifiedItems
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, message: err.message || 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
