import { SEO } from '../src/lib/seo.ts'
import { DEFAULT_PORTFOLIO_DATA as d } from '../src/data/defaultPortfolio.ts'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

/**
 * Semantic, crawlable snapshot of the portfolio. It is injected into #root at build
 * time so search engines and social bots see real content before JavaScript runs;
 * React replaces it on mount.
 */
export function renderStaticHtml(): string {
  const p = d.profile
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
  return `<div id="seo-static" style="max-width:56rem;margin:0 auto;padding:5rem 1.25rem;font:16px/1.6 system-ui,sans-serif;color:#f4f4f5;background:#000">
<header><h1>${esc(p.name)} — ${esc(p.title)}</h1><p>${esc(p.subtitle)}</p><p>${esc(p.location)}</p><p>Also known as ${SEO.alternateNames.map(esc).join(', ')}. Technical Trainer and MERN Stack Developer at Toriiminds; MCA at Nagarjuna College of Management Studies.</p></header>
<nav aria-label="Sections"><a href="#about">About</a> · <a href="#skills">Skills</a> · <a href="#experience">Experience</a> · <a href="#projects">Projects</a> · <a href="#education">Education</a> · <a href="#contact">Contact</a></nav>
<main>
<section id="about"><h2>About ${esc(p.name)}</h2><p>${esc(p.bio)}</p>${list(p.heroStats.map((s) => `${s.value} — ${s.label}`))}</section>
<section id="skills"><h2>Skills</h2>${d.skillCategories.map((c) => `<h3>${esc(c.title)}</h3><p>${esc(c.description)}</p>${list(c.skills)}`).join('')}</section>
<section id="experience"><h2>Experience</h2>${d.experience.map((e) => `<article><h3>${esc(e.role)} — ${esc(e.company)}</h3><p>${esc(e.period)} · ${esc(e.location)}</p>${list(e.highlights)}</article>`).join('')}</section>
<section id="projects"><h2>Projects</h2>${d.projects.map((x) => `<article><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p>${list(x.highlights)}<p>Tech: ${esc(x.tech.join(', '))}</p><a href="${esc(x.githubUrl)}">Source code</a></article>`).join('')}</section>
<section id="education"><h2>Education &amp; Certifications</h2>${list(d.education.map((e) => `${e.degree}, ${e.institution} (${e.period}) — ${e.score}`))}${list(d.certifications.map((c) => `${c.title} — ${c.issuer}`))}</section>
<section id="recognition"><h2>Awards &amp; Volunteering</h2>${list(d.awards.map((a) => `${a.title} (${a.regNumber})`))}${list(d.volunteer.map((v) => `${v.role}, ${v.organization} (${v.period})`))}</section>
<section id="contact"><h2>Contact</h2><p><a href="mailto:${esc(p.email)}">${esc(p.email)}</a> · ${esc(p.phone)}</p><p><a href="${esc(p.linkedinUrl)}">LinkedIn</a> · <a href="${esc(p.githubUrl)}">GitHub (${esc(p.githubHandle)})</a>${p.githubUrl2 ? ` · <a href="${esc(p.githubUrl2)}">GitHub (${esc(p.githubHandle2 ?? '')})</a>` : ''}</p></section>
</main></div>`
}
