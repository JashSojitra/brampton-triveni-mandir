/**
 * Newsletter signup. Adds the email to the mandir's Kit form when KIT_FORM_ID is set
 * (Kit dashboard → Grow → Landing pages & forms → the form's numeric id).
 * Kit sends its own confirmation email, so subscribers always opt in themselves.
 * list "bhajan" signs people up for Bhajan Jam alerts instead (the "Bhajan Jam alerts" Kit form).
 */
const BHAJAN_FORM_ID = process.env.KIT_BHAJAN_FORM_ID || "10377067";

export async function POST(request: Request) {
  let email = "";
  let name = "";
  let list = "newsletter";
  try {
    const body = (await request.json()) as { email?: string; name?: string; company?: string; list?: string };
    // honeypot: real people never fill the hidden "company" field
    if (body.company) return Response.json({ ok: true });
    email = (body.email ?? "").trim().toLowerCase();
    name = (body.name ?? "").trim().slice(0, 80);
    if (body.list === "bhajan") list = "bhajan";
  } catch {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const formId = list === "bhajan" ? BHAJAN_FORM_ID : process.env.KIT_FORM_ID;
  if (!formId) return Response.json({ ok: false, reason: "not-configured" }, { status: 503 });

  try {
    const form = new URLSearchParams({ email_address: email });
    if (name) form.set("first_name", name);
    const res = await fetch(`https://app.kit.com/forms/${encodeURIComponent(formId)}/subscriptions`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    if (!res.ok) return Response.json({ ok: false, reason: "provider" }, { status: 502 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, reason: "provider" }, { status: 502 });
  }
}
