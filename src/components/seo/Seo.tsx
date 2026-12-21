import { useEffect, useState } from 'react';
import { githubAccounts } from '../../lib/github';
import { PAGES, SEO, pageForPath } from '../../lib/seo';
import { SECTION_EVENT } from '../../lib/useSectionRoutes';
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

/** Keeps <head> metadata + JSON-LD in sync with the (admin-editable) portfolio data. */
export const Seo: React.FC = () => {
  const { data, isAdminOpen } = usePortfolio();
  const { profile } = data;
  // the section URL in the address bar (/projects …); its page gets its own title, description and canonical
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const on = () => setPath(window.location.pathname);
    window.addEventListener(SECTION_EVENT, on);
    window.addEventListener('popstate', on);
    return () => { window.removeEventListener(SECTION_EVENT, on); window.removeEventListener('popstate', on); };
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const page = pageForPath(path);
    const url = page ? `${origin}/${page.slug}` : `${origin}/`;
    const title = page ? page.title : SEO.title;
    const description = page ? page.description : SEO.description;
    const image = `${origin}/images/${data.theme.activePortrait === 'bw' ? 'prashanth-bw' : 'prashanth-hero'}.jpg`;

    document.title = isAdminOpen ? `Admin — ${profile.name}` : title;
    setMeta('name', 'description', description);
    setMeta('name', 'author', profile.name);
    setMeta('name', 'robots', isAdminOpen ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1');
    setMeta('name', 'keywords', SEO.keywords);
    setMeta('property', 'og:title', page ? page.title : `${profile.name} — MERN Stack Developer & Technical Trainer`);
    setMeta('property', 'og:description', page ? page.description : SEO.ogDescription);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);

    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.rel = 'canonical';
      document.head.appendChild(canon);
    }
    canon.href = url;

    const skills = data.skillCategories.flatMap((c) => c.skills);
    const person = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: profile.name,
      alternateName: [...SEO.alternateNames],
      jobTitle: 'Technical Trainer and MERN Stack Developer',
      description,
      image,
      url: `${origin}/`,
      email: `mailto:${profile.email}`,
      telephone: profile.phone,
      address: { '@type': 'PostalAddress', ...SEO.address },
      sameAs: [profile.linkedinUrl, ...githubAccounts(profile).map((g) => g.url)].filter(Boolean),
      knowsAbout: Array.from(new Set(skills)),
      knowsLanguage: data.languages,
      worksFor: data.experience[0] ? { '@type': 'Organization', name: data.experience[0].company } : undefined,
      alumniOf: [
        ...data.education.map((e) => e.institution),
        'Nagarjuna College of Engineering and Technology',
      ]
        .filter((n, i, a) => a.indexOf(n) === i)
        .map((name) => ({ '@type': 'EducationalOrganization', name })),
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
        { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: profile.name, alternateName: [...SEO.alternateNames, `${profile.name} Portfolio`], inLanguage: 'en', publisher: { '@id': `${origin}/#person` } },
        { '@type': 'ItemList', name: 'Site navigation', itemListElement: PAGES.map((p, i) => ({ '@type': 'SiteNavigationElement', position: i + 1, name: p.name, url: `${origin}/${p.slug}` })) },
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
  }, [data, profile, isAdminOpen, path]);

  return null;
};
