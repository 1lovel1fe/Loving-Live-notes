// Supabase Edge Function "ical": fetches a calendar feed (ICS) for the app, because
// calendar servers don't allow browsers to read their feeds directly (CORS).
// Only signed-in users of the app can call it: the login is checked below, so the
// "Verify JWT" setting of the function can be off.
const ALLOWED = /^https:\/\/(calendar\.proton\.me|calendar\.google\.com|outlook\.office365\.com|outlook\.live\.com)\//;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const who = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
      headers: { Authorization: req.headers.get("Authorization") ?? "", apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
    });
    if (!who.ok) return new Response("Not signed in", { status: 401, headers: cors });
    const { url } = await req.json();
    if (typeof url !== "string" || !ALLOWED.test(url)) {
      return new Response("Calendar link not allowed", { status: 400, headers: cors });
    }
    const r = await fetch(url, { headers: { "User-Agent": "LovingLiveNotes/1.0" } });
    const body = await r.text();
    return new Response(body, {
      status: r.ok ? 200 : 502,
      headers: { ...cors, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return new Response(String(e), { status: 500, headers: cors });
  }
});
