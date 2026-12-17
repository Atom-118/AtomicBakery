    // 3. Send instant order email via Resend
    if (env.RESEND_API_KEY) {
      const itemsHtml = verifiedItems
        .map(i => `<li><strong>${i.qty}x ${i.name}</strong> — $${i.lineTotal}</li>`)
        .join('');

      await fetch('https://resend.com', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Atomic Bakery <onboarding@resend.dev>',
          to: ['artem.kulediamov@gmail.com'], // Must match your Resend signup email until you verify a domain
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
    }
