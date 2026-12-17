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

    if (!env.RESEND_API_KEY) {
      return new Response(
        JSON.stringify({ success: false, message: 'RESEND_API_KEY is missing in EdgeOne settings!' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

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
      verifiedItems.push({ name: item.name, qty, lineTotal: (unitPrice * qty).toFixed(2) });
    }

    const deliveryFee = (orderMethod === 'pickup' || verifiedSubtotal >= 30) ? 0 : 5.00;
    const grandTotal = (verifiedSubtotal + deliveryFee).toFixed(2);
    const orderNumber = Math.floor(1000 + Math.random() * 9000);

    const itemsHtml = verifiedItems
      .map(i => `<li><strong>${i.qty}x ${i.name}</strong> — $${i.lineTotal}</li>`)
      .join('');

    const resendUrl = ['https://', 'api.', 'resend.', 'com', '/emails'].join('');

    const resendRes = await fetch(resendUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Atomic Bakery <onboarding@resend.dev>',
        to: ['artem.kulediamov@gmail.com'],
        subject: `🍕 New Order #${orderNumber} (${orderMethod.toUpperCase()}) — $${grandTotal} NZD`,
        html: `
          <h2>Atomic Bakery — Order #${orderNumber}</h2>
          <p><strong>Method:</strong> ${orderMethod}</p>
          <p><strong>Customer:</strong> ${customer.name} (${customer.phone})</p>
          ${orderMethod === 'delivery' ? `<p><strong>Address:</strong> ${customer.address}</p>` : ''}
          ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
          <ul>${itemsHtml}</ul>
          <p><strong>Total: $${grandTotal} NZD</strong></p>
        `
      })
    });

    const resendData = await resendRes.json();

    if (!resendRes.ok) {
      return new Response(
        JSON.stringify({ success: false, message: `Resend rejected email: ${resendData.message || JSON.stringify(resendData)}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, orderNumber, grandTotal, verifiedItems, emailId: resendData.id }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, message: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
