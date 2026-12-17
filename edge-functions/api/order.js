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
  'turkish-bread': 7.50,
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
        let customerActionHtml = '';
    if (customer.email) {
      const itemsPlainText = verifiedItems
        .map(i => `- ${i.qty}x ${i.name}: $${i.lineTotal}`)
        .join('\n');

      const receiptSubject = encodeURIComponent(`Your Atomic Bakery Receipt — Order #${orderNumber}`);
      const receiptBody = encodeURIComponent(
        `Hi ${customer.name},\n\n` +
        `Thank you for ordering from Atomic Bakery! Here is your receipt for Order #${orderNumber}:\n\n` +
        `${itemsPlainText}\n\n` +
        `Order Type: ${orderMethod === 'pickup' ? 'Click & Collect (123 Bakery Lane — ready in ~15 mins)' : `Delivery to ${customer.address}`}\n` +
        `Total: $${grandTotal} NZD\n\n` +
        `Warm regards,\nAtomic Bakery`
      );

      const contactSubject = encodeURIComponent(`Question about your Atomic Bakery Order #${orderNumber}`);
      const contactBody = encodeURIComponent(
        `Hi ${customer.name},\n\n` +
        `We're preparing your Atomic Bakery order #${orderNumber} and wanted to check with you regarding...\n\n` +
        `Thanks,\nAtomic Bakery`
      );

      customerActionHtml = `
        <p><strong>Email:</strong> <a href="mailto:${customer.email}">${customer.email}</a></p>
        <div style="margin: 16px 0; padding: 14px; background-color: #f8eee2; border-radius: 8px;">
          <p style="margin: 0 0 10px 0; font-weight: bold; color: #1e6f69;">Quick Customer Actions:</p>
          <a href="mailto:${customer.email}?subject=${receiptSubject}&body=${receiptBody}"
             style="display: inline-block; background-color: #ff694f; color: #ffffff; text-decoration: none; padding: 10px 14px; border-radius: 6px; font-weight: bold; margin-right: 8px; margin-bottom: 6px;">
            🧾 Send Autofilled Receipt
          </a>
          <a href="mailto:${customer.email}?subject=${contactSubject}&body=${contactBody}"
             style="display: inline-block; background-color: #1e6f69; color: #ffffff; text-decoration: none; padding: 10px 14px; border-radius: 6px; font-weight: bold; margin-bottom: 6px;">
            💬 Contact Customer
          </a>
        </div>
      `;
    }
    // === STEP 3 ENDS HERE ===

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
        reply_to: customer.email || undefined,
        subject: `🍕 New Order #${orderNumber} (${orderMethod.toUpperCase()}) — $${grandTotal} NZD`,
        html: `
          <div style="font-family: sans-serif; max-width: 520px; padding: 20px; border: 2px solid #1e6f69; border-radius: 10px;">
            <h2 style="color: #ff694f; margin-top: 0;">Atomic Bakery — Order #${orderNumber}</h2>
            <p><strong>Method:</strong> ${orderMethod === 'pickup' ? '🖱 Click & Collect (15 mins)' : '🛵 Delivery'}</p>
            <p><strong>Customer:</strong> ${customer.name} (<a href="tel:${customer.phone}">${customer.phone}</a>)</p>
            ${customerActionHtml}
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
            <div style="font-family: sans-serif; max-width: 520px; padding: 20px; border: 2px solid #1e6f69; border-radius: 10px;">
          <h2 style="color: #ff694f; margin-top: 0;">Atomic Bakery — Order #${orderNumber}</h2>
          <p><strong>Method:</strong> ${orderMethod === 'pickup' ? '🖱 Click & Collect (15 mins)' : '🛵 Delivery'}</p>
          <p><strong>Customer:</strong> ${customer.name} (<a href="tel:${customer.phone}">${customer.phone}</a>)</p>
          ${customerActionHtml}
          ${orderMethod === 'delivery' ? `<p><strong>Delivery Address:</strong> ${customer.address}</p>` : ''}
          ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
          <hr style="border: none; border-top: 1px dashed #ccc;">
          <h3>Items Ordered:</h3>
          <ul>${itemsHtml}</ul>
          <hr style="border: none; border-top: 1px dashed #ccc;">
          <p style="font-size: 18px;"><strong>Total: $${grandTotal} NZD</strong></p>
        </div>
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
