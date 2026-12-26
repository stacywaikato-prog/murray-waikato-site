import { site, nav } from "@/content/site";
import { works } from "@/content/works";

export const dynamic = "force-static";

// A plain-text summary of the site for AI assistants and answer engines (the llms.txt convention).
// Built from the same content as the pages, so it only repeats what Murray has supplied.
export function GET() {
  const u = (p: string) => new URL(p, site.url).toString();
  const body = `# ${site.name}

> ${site.name} is a ${site.role.toLowerCase()} from ${site.place}, Aotearoa New Zealand, of Ngāti Awa ki Rangitaiki, working in timber and pounamu.

## Works

${works.map((w) => `- [${w.title}${w.reo && w.reo !== w.title ? ` (${w.reo})` : ""}](${u(`/works/${w.slug}/`)}): ${w.summary} Materials: ${w.material}.`).join("\n")}

## Pages

${[{ href: "/", label: "Home" }, ...nav].map((n) => `- [${n.label}](${u(n.href)})`).join("\n")}

## Contact

- Phone: ${site.phone}
- Email: ${site.email}
- Commissions: ${u("/commissioning/")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
