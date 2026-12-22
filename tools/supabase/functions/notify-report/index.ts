// Emails the administrator about one new row in public.puzzle_reports.
// Called only by the database (reports-notify.sql), which sends { report_id } and
// a secret kept in Supabase Vault; the database checks it and hands each report
// out once. RESEND_API_KEY is an Edge Function secret, never in this repository.
import { buildEmail } from "./email.ts";

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function rpc(name: string, args: unknown) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`${name}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : await r.json();
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply(405, { error: "method" });
  const secret = req.headers.get("x-report-secret") ?? "";
  const id = Number((await req.json().catch(() => ({})))?.report_id);
  if (!secret || !Number.isSafeInteger(id) || id < 1) return reply(401, { error: "unauthorized" });

  // Without a key the report simply stays "pending" and is tried again later.
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return reply(503, { error: "email not configured" });

  const job = await rpc("claim_report_notification", { p_report_id: id, p_secret: secret });
  if (!job) return reply(200, { skipped: true });

  let ok = false, provider: string | null = null, error: string | null = null;
  try {
    const mail = buildEmail(job.report);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json",
        "Idempotency-Key": `qgz-puzzle-report-${id}`,   // Resend drops a repeat of the same report
      },
      body: JSON.stringify({
        from: job.mail_from, to: [job.mail_to], ...mail,
        headers: { "X-Entity-Ref-ID": `qgz-puzzle-report-${id}` },   // one conversation per report
      }),
    });
    const body = await r.json().catch(() => ({}));
    ok = r.ok; provider = body?.id ?? null;
    if (!ok) error = `${r.status} ${body?.message ?? ""}`.slice(0, 300);
  } catch (e) {
    error = String(e).slice(0, 300);
  }
  await rpc("finish_report_notification", { p_report_id: id, p_ok: ok, p_provider_id: provider, p_error: error });
  return reply(ok ? 200 : 502, { sent: ok });
});
