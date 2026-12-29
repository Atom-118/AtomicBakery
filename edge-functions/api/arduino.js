import { getStore } from "@edgeone/pages-blob";

const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

// 1. Webpage fetches latest sensor + relay state (GET /api/arduino)
export async function onRequestGet() {
  try {
    const store = getStore("arduino-store");
    const sensors = (await store.get("sensors", { type: "json", consistency: "strong" })) || {};
    const relay = (await store.get("relay", { consistency: "strong" })) === "true";

    return new Response(JSON.stringify({ ...sensors, relay }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}

// 2. Arduino pushes sensor data (POST /api/arduino)
export async function onRequestPost({ request }) {
  try {
    const store = getStore("arduino-store");
    const sensorData = await request.json();
    await store.setJSON("sensors", sensorData);

    const relayState = (await store.get("relay", { consistency: "strong" })) === "true";
    return new Response(JSON.stringify({ relay: relayState }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}

// 3. Webpage toggles relay (PUT /api/arduino)
export async function onRequestPut({ request }) {
  try {
    const store = getStore("arduino-store");
    const body = await request.json();
    await store.set("relay", body.relay ? "true" : "false");

    return new Response(JSON.stringify({ relay: !!body.relay }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
