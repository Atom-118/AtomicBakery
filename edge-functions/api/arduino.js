import { getStore } from "@edgeone/pages-blob";

export async function onRequest(context) {
  const { request } = context;
  const store = getStore("arduino-store");
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };

  try {
    // 1. Arduino pushes sensor data via POST
    if (request.method === "POST") {
      const sensorData = await request.json();
      await store.set("sensors", JSON.stringify(sensorData));

      const relayRaw = await store.get("relay");
      const relayState = relayRaw === "true";
      return new Response(JSON.stringify({ relay: relayState }), { headers });
    }

    // 2. Webpage toggles the relay via PUT
    if (request.method === "PUT") {
      const body = await request.json();
      await store.set("relay", body.relay ? "true" : "false");
      return new Response(JSON.stringify({ relay: !!body.relay }), { headers });
    }

    // 3. Webpage fetches latest state via GET
    const rawSensors = await store.get("sensors");
    const sensors = rawSensors ? JSON.parse(rawSensors) : {};
    const relay = (await store.get("relay")) === "true";

    return new Response(JSON.stringify({ ...sensors, relay }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
