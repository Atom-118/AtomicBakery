
export async function onRequest(context) {
  const { request } = context;
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };

  // EdgeOne injects bound KV namespaces as global variables, not on context.env
  if (typeof ARDUINO_KV === "undefined") {
    return new Response(
      JSON.stringify({ error: "ARDUINO_KV global variable is not bound to this project." }),
      { status: 500, headers }
    );
  }

  try {
    // 1. Arduino pushes sensor data via POST
    if (request.method === "POST") {
      const sensorData = await request.json();
      await ARDUINO_KV.put("sensors", JSON.stringify(sensorData));

      const relayState = (await ARDUINO_KV.get("relay")) === "true";
      return new Response(JSON.stringify({ relay: relayState }), { headers });
    }

    // 2. Webpage toggles the relay via PUT
    if (request.method === "PUT") {
      const body = await request.json();
      await ARDUINO_KV.put("relay", body.relay ? "true" : "false");
      return new Response(JSON.stringify({ relay: !!body.relay }), { headers });
    }

    // 3. Webpage fetches latest state via GET
    const rawSensors = await ARDUINO_KV.get("sensors");
    const sensors = rawSensors ? JSON.parse(rawSensors) : {};
    const relay = (await ARDUINO_KV.get("relay")) === "true";

    return new Response(JSON.stringify({ ...sensors, relay }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
