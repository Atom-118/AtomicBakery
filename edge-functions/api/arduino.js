export async function onRequest(context) {
  const { request, env } = context;
  const kv = env.ARDUINO_KV;

  // 1. Arduino pushes sensor data via POST -> returns current relay state
  if (request.method === "POST") {
    const sensorData = await request.json();
    await kv.put("sensors", JSON.stringify(sensorData));

    const relayState = (await kv.get("relay")) === "true";
    return new Response(JSON.stringify({ relay: relayState }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // 2. Webpage toggles the relay via PUT
  if (request.method === "PUT") {
    const body = await request.json();
    await kv.put("relay", body.relay ? "true" : "false");
    return new Response(JSON.stringify({ relay: !!body.relay }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // 3. Webpage fetches latest sensor + relay state via GET
  const sensors = JSON.parse((await kv.get("sensors")) || "{}");
  const relay = (await kv.get("relay")) === "true";

  return new Response(JSON.stringify({ ...sensors, relay }), {
    headers: { "Content-Type": "application/json" },
  });
}
