import { useEffect } from 'react';
import { githubAccounts } from '../../lib/github';
import { usePortfolio } from '../../context/usePortfolio';

const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
};

const trim = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

/** Keeps <head> metadata + JSON-LD in sync with the (admin-editable) portfolio data. */
export const Seo: React.FC = () => {
  const { data, isAdminOpen } = usePortfolio();
  const { profile } = data;

  useEffect(() => {
    const origin = window.location.origin;
    const title = `${profile.name} — ${profile.title}`;
    const description = trim(`${profile.subtitle} ${profile.bio}`, 158);
    const image = `${origin}/images/${data.theme.activePortrait === 'bw' ? 'prashanth-bw' : 'prashanth-hero'}.jpg`;

    document.title = isAdminOpen ? `Admin — ${profile.name}` : title;
    setMeta('name', 'description', description);
    setMeta('name', 'author', profile.name);
    setMeta('name', 'robots', isAdminOpen ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:url', `${origin}/`);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);

    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.rel = 'canonical';
      document.head.appendChild(canon);
    }
    canon.href = `${origin}/`;

    const skills = data.skillCategories.flatMap((c) => c.skills);
    const person = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: profile.name,
      jobTitle: profile.title,
      description,
      image,
      url: `${origin}/`,
      email: `mailto:${profile.email}`,
      telephone: profile.phone,
      address: { '@type': 'PostalAddress', addressLocality: 'Bangalore', addressRegion: 'Karnataka', addressCountry: 'IN' },
      sameAs: [profile.linkedinUrl, ...githubAccounts(profile).map((g) => g.url)].filter(Boolean),
      knowsAbout: Array.from(new Set(skills)),
      knowsLanguage: data.languages,
      worksFor: data.experience[0] ? { '@type': 'Organization', name: data.experience[0].company } : undefined,
      alumniOf: data.education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
      hasCredential: data.certifications.map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        name: c.title,
        url: c.url || undefined,
        recognizedBy: { '@type': 'Organization', name: c.issuer },
      })),
    };
    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: `${profile.name} — Portfolio`, inLanguage: 'en', publisher: { '@id': `${origin}/#person` } },
        { '@type': 'ProfilePage', '@id': `${origin}/#profilepage`, url: `${origin}/`, isPartOf: { '@id': `${origin}/#website` }, mainEntity: { '@id': `${origin}/#person` }, dateModified: data.lastUpdated },
        person,
        ...data.projects.map((p) => ({
          '@type': 'CreativeWork',
          name: p.title,
          description: p.summary,
          keywords: p.tech.join(', '),
          url: p.liveUrl || p.githubUrl,
          author: { '@id': `${origin}/#person` },
        })),
      ],
    };
    let ld = document.getElementById('ld-json');
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'ld-json';
      ld.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify(graph);
  }, [data, profile, isAdminOpen]);

  return null;
};
