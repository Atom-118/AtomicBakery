export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { username, password } = await request.json();

    // Check credentials against EdgeOne Environment Variables
    if (username === env.ADMIN_USER && password === env.ADMIN_PASS) {

      // Put your protected HTML content here—never in index.html
      const protectedContent = `
        <h1>Private Dashboard</h1>
        <p>Welcome back. This content was loaded securely from the server.</p>
        <div class="secret-box">
          <strong>Confidential Note:</strong> Launch code is 8492-ALPHA.
        </div>
      `;

      return new Response(
        JSON.stringify({ success: true, secretHtml: protectedContent }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: 'Invalid credentials' }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, message: 'Bad request' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}