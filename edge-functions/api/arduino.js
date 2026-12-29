import { getStore } from "@edgeone/pages-blob";

export async function onRequest(context) {
  const { request } = context;
  const store = getStore("arduino-store"); // Auto-creates on first run
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };

  try {
    // 1. Arduino pushes sensor data via POST -> returns current relay state
    if (request.method === "POST") {
      const sensorData = await request.json();
      await store.setJSON("sensors", sensorData);

      const relayState = (await store.get("relay", { consistency: "strong" })) === "true";
      return new Response(JSON.stringify({ relay: relayState }), { headers });
    }

    // 2. Webpage toggles the relay via PUT
    if (request.method === "PUT") {
      const body = await request.json();
      await store.set("relay", body.relay ? "true" : "false");
      return new Response(JSON.stringify({ relay: !!body.relay }), { headers });
    }

    // 3. Webpage fetches latest sensor + relay state via GET
    const sensors = (await store.get("sensors", { type: "json", consistency: "strong" })) || {};
    const relay = (await store.get("relay", { consistency: "strong" })) === "true";

    return new Response(JSON.stringify({ ...sensors, relay }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
