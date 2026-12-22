// Text of the "New Report" email. No network, no secrets: easy to test.

export type Report = {
  id: number; created_at: string; source: string; puzzle_id: string; kind: string; level: string;
  problem: string; comment: string; fen: string; lang: string;
};

const SITE = "https://queensgambitzurich.ch";
export const SUBJECT = "QGZ Learning Platform | New Report";

const LEVELS: Record<string, string> = {
  easy: "Easy", medium: "Medium", hard: "Hard", l1: "Easy", l2: "Medium", l3: "Hard", l4: "Extra Hard",
};
const KINDS: Record<string, string> = {
  mate: "Checkmate", material: "Win material", best: "Best move", defence: "Defence",
  assessment: "Position assessment", candidates: "Candidate moves", plan: "Find the plan", mistake: "Find the mistake",
  opponent: "Opponent's perspective", prophylaxis: "Prophylactic thinking", play: "Play the position",
  compare: "Compare positions", game: "Game analysis", move: "Find the move", choice: "Choose the answer", squares: "Find the squares",
};
const PROBLEMS: Record<string, string> = {
  position: "Chess position", question: "Question", answer: "Answers", explanation: "Explanation",
  translation: "Translation", other: "Something else",
};

const label = (map: Record<string, string>, v: string) => (Object.hasOwn(map, v) ? map[v] : v);
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function exerciseLink(r: Report): string {
  const page = SITE + (r.lang === "de" ? "/aufgaben/" : "/en/puzzles/"), id = encodeURIComponent(r.puzzle_id);
  return r.source === "path" ? `${page}?mode=path&p=${id}` : `${page}?mode=puzzles&puzzle=${id}`;
}

export function buildEmail(r: Report) {
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Zurich", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(new Date(r.created_at)) + " (Zürich)";
  const link = exerciseLink(r);
  const rows: [string, string][] = [
    ["Section", r.source === "path" ? "Learning Path" : "Puzzles"],
    ["Exercise ID", r.puzzle_id],
    ["Category", label(KINDS, r.kind)],
    ["Difficulty", label(LEVELS, r.level)],
  ];
  if (r.problem) rows.push(["Problem", label(PROBLEMS, r.problem)]);
  rows.push(["Comment", r.comment.trim() || "No comment"], ["Reported on", when], ["Position (FEN)", r.fen]);

  const text = `New report\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen the exercise: ${link}\n\n` +
    `Report no. ${r.id} is saved in Supabase, table puzzle_reports.\n`;

  const tr = rows.map(([k, v]) =>
    `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid #e3e7ef;color:#5b6478;font-size:14px;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
    `<td style="padding:10px 0;border-top:1px solid #e3e7ef;color:#101d40;font-size:15px;line-height:1.5;vertical-align:top;word-break:break-word;` +
    `${k === "Position (FEN)" ? "font-family:Menlo,Consolas,monospace;font-size:13px;" : ""}">${esc(v).replace(/\r?\n/g, "<br>")}</td></tr>`).join("");
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:24px 12px;background:#f4f6fa;font-family:Inter,Helvetica,Arial,sans-serif">` +
    `<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px">` +
    `<p style="margin:0 0 4px;color:#5b6478;font-size:13px">QGZ Learning Platform</p>` +
    `<h1 style="margin:0 0 18px;color:#101d40;font-size:22px">New report</h1>` +
    `<table role="presentation" style="width:100%;border-collapse:collapse">${tr}</table>` +
    `<p style="margin:24px 0 0"><a href="${esc(link)}" style="display:inline-block;background:#101d40;color:#ffffff;text-decoration:none;font-size:15px;padding:12px 20px;border-radius:8px">Open the exercise</a></p>` +
    `<p style="margin:22px 0 0;color:#5b6478;font-size:12px;line-height:1.5">Report no. ${r.id} is saved in Supabase, table puzzle_reports.</p>` +
    `</div></body></html>`;
  return { subject: SUBJECT, text, html };
}
