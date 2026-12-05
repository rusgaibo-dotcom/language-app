// Spracherkennung für die Sprach-App: nimmt eine Audioaufnahme (POST) und gibt {text} zurück.
// Läuft als Cloudflare Worker mit Workers AI (Whisper large v3 turbo).
const ORIGIN = "https://rusgaibo-dotcom.github.io";
export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST audio", { status: 405, headers: cors });
    const buf = await req.arrayBuffer();
    if (buf.byteLength < 500 || buf.byteLength > 3_000_000) return Response.json({ text: "" }, { status: 400, headers: cors });
    const u = new Uint8Array(buf); let bin = "";
    for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
    try {
      const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: btoa(bin), language: "es", vad_filter: true });
      return Response.json({ text: (r.text || "").trim() }, { headers: cors });
    } catch (e) {
      return Response.json({ text: "", error: "stt_failed" }, { status: 502, headers: cors });
    }
  }
};
