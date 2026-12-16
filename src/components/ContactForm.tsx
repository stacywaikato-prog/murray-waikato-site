"use client";
import { useState } from "react";
import { site } from "@/content/site";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [draft, setDraft] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get("bot-field")) return;
    setState("sending");
    const body = new URLSearchParams();
    body.append("form-name", "enquiry");
    f.forEach((v, k) => body.append(k, String(v)));
    try {
      // A form service if one is set; otherwise Netlify Forms (works only on Netlify hosting).
      const url = site.formEndpoint || "/__forms.html";
      const r = await fetch(url, {
        method: "POST",
        headers: site.formEndpoint ? { Accept: "application/json" } : { "Content-Type": "application/x-www-form-urlencoded" },
        body: site.formEndpoint ? f : body.toString(),
      });
      if (!r.ok) throw new Error(String(r.status));
      setState("sent");
    } catch {
      // No form service on this host: hand the enquiry to the visitor's email app, already written.
      const text = [
        String(f.get("message") ?? ""), "",
        `Enquiry type: ${f.get("kind") ?? ""}`,
        `From: ${f.get("name") ?? ""}`,
        f.get("phone") ? `Phone: ${f.get("phone")}` : "",
      ].filter((l, i) => l !== "" || i === 1).join("\n");
      const href = `mailto:${site.email}?subject=${encodeURIComponent(`Enquiry for Murray: ${f.get("kind") ?? ""}`)}&body=${encodeURIComponent(text)}`;
      setDraft(href);
      setState("mailto");
      window.location.href = href;
    }
  }
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Enquiry for Murray")}`;
  const field = "mt-2 block w-full border border-stone/60 bg-transparent px-4 py-3 text-parchment placeholder:text-stone/70 focus:border-rimu";
  if (state === "sent") return <p role="status" className="display text-3xl">Thank you. Murray will be in touch.</p>;
  if (state === "mailto") return (
    <div role="status" className="space-y-5">
      <p className="display text-3xl">Your email is ready to send.</p>
      <p className="text-bone">Your email app should have opened with your message to Murray. Press send there to finish.</p>
      <p className="text-sm text-stone">Nothing opened? <a className="text-parchment underline decoration-rimu underline-offset-4" href={draft}>Open it again</a>, email <a className="text-parchment underline decoration-rimu underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a> or call <a className="text-parchment underline decoration-rimu underline-offset-4" href={site.phoneHref}>{site.phone}</a>.</p>
      <button type="button" onClick={() => setState("idle")} className="min-h-11 border border-stone px-6 text-sm transition-colors hover:border-parchment">Back to the form</button>
    </div>
  );
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate={false}>
      <div><label htmlFor="name">Name</label><input id="name" name="name" required autoComplete="name" className={field} /></div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className={field} /></div>
        <div><label htmlFor="phone">Phone <span className="text-stone">(optional)</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" className={field} /></div>
      </div>
      <div><label htmlFor="kind">This enquiry is for</label>
        <select id="kind" name="kind" className={field + " bg-ink"}>
          <option>Marae or wharenui carving</option><option>A cultural commission</option><option>A local or international project</option><option>A collaboration or partnership</option><option>Something else</option>
        </select></div>
      <div><label htmlFor="message">Tell Murray about the work</label><textarea id="message" name="message" rows={6} required className={field} placeholder="Who it’s for, where it will live, when you need it." /></div>
      <p className="hidden" aria-hidden="true"><label>Leave this empty <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <button type="submit" disabled={state === "sending"} className="min-h-12 bg-parchment px-10 text-sm font-medium text-ink transition-colors hover:bg-bone disabled:opacity-60">{state === "sending" ? "Sending…" : "Send enquiry"}</button>
      <p className="text-sm text-stone">Your details are used only to reply to you. See the <a className="underline decoration-rimu underline-offset-4" href="/privacy/">privacy statement</a>.</p>
      {state === "error" && <p role="alert" className="text-rimu">That didn’t send. Please call Murray on {site.phone} or <a className="underline" href={mailto}>email him</a>.</p>}
    </form>
  );
}
