/** Search-identity constants shared by the runtime <head> sync and the build-time snapshot. */
export const SEO = {
  alternateNames: ['Prashanth NCET', 'Prashanth Torii', 'Prashanth Toriiminds', 'Prashanthncet', 'prashanth.b', 'prashanthb05'],
  title: 'Prashanth B (Prashanth NCET / Prashanth Torii) | MERN Stack Developer & Technical Trainer',
  description:
    'Prashanth B (Prashanth NCET, Prashanth Torii, Prashanthncet, prashanthb05): MERN stack developer, AI/NLP engineer and technical trainer at Toriiminds (Torii Minds), Yelahanka, Bangalore. Builds the NCET, NCMS, NDC and NPUC web platforms.',
  ogDescription:
    'Portfolio of Prashanth B (Prashanthncet / prashanthb05) at Toriiminds in Yelahanka, Bangalore: MERN stack, NLP & deep learning, and Nagarjuna institutional projects.',
  address: { streetAddress: 'Yelahanka', addressLocality: 'Bangalore', addressRegion: 'Karnataka', postalCode: '560064', addressCountry: 'IN' },
  keywords:
    'Prashanth B, Prashanth NCET, Prashanth Torii, Prashanth Toriiminds, Prashanth Torii Minds, Prashanthncet, prashanth.b, prashanthb05, Prashanth Nagarjuna College, Prashanth Yelahanka, MERN stack developer, technical trainer, Bangalore, NCET, NCMS, MERN stack developer in Bangalore, full stack developer Yelahanka, technical trainer Bangalore, React developer, Node.js developer, NLP engineer, AI engineer Bangalore, hire MERN developer, Toriiminds',
} as const;

/**
 * One crawlable page per section (/about, /projects …). The build writes dist/<slug>.html for each
 * with its own title, description and canonical, and lists them in sitemap.xml; in the browser the
 * address bar, title and canonical follow the section in view. Google picks sitelinks from these.
 */
export const PAGES = [
  {
    id: 'about', slug: 'about', name: 'About', priority: '0.9',
    title: 'About Prashanth B | MERN Developer & Technical Trainer at Toriiminds',
    description: 'Who Prashanth B (Prashanth NCET / Prashanth Torii) is: technical trainer and MERN stack developer at Toriiminds, Yelahanka, Bangalore, who has mentored 50+ developers and builds the Nagarjuna institutions\' web platforms.',
  },
  {
    id: 'projects', slug: 'projects', name: 'Projects', priority: '0.9',
    title: 'Projects by Prashanth B | NCET, NCMS, NDC, NPUC & NLP Tools',
    description: 'Projects by Prashanth B: the NCET, NCMS, NDC and NPUC websites, the KCETCoded counselling toolkit, Kalika-loka, a copyrighted Kannada keyword extractor (NLP) and a deep-learning document verification system.',
  },
  {
    id: 'experience', slug: 'experience', name: 'Experience', priority: '0.8',
    title: 'Experience | Prashanth B, Technical Trainer at Toriiminds',
    description: 'Prashanth B\'s work history: Technical Trainer and MERN Stack Developer at Toriiminds (Feb 2025 to present), Technical Intern at TechHub (under NGI) and Technical Intern at VCNR Technologies.',
  },
  {
    id: 'skills', slug: 'skills', name: 'Skills', priority: '0.7',
    title: 'Skills | Prashanth B: MERN, TypeScript, Python, NLP & Azure',
    description: 'The technical skills of Prashanth B: JavaScript, TypeScript, Python, C and SQL; MongoDB, Express.js, React.js and Node.js; Microsoft Azure; NLP and deep learning; Git and GitHub.',
  },
  {
    id: 'education', slug: 'education', name: 'Education', priority: '0.7',
    title: 'Education & Certifications | Prashanth B, MCA (NCMS)',
    description: 'Prashanth B: MCA from Nagarjuna College of Management Studies (CGPA 8.02, 2023 to 2025), BCA from Seshadripuram First Grade College (CGPA 8.45), and certifications from OpenAI, NPTEL, Cisco and freeCodeCamp.',
  },
  {
    id: 'recognition', slug: 'recognition', name: 'Recognition', priority: '0.6',
    title: 'Awards & Volunteering | Prashanth B, Software Copyright SW-19104/2024',
    description: 'Official software copyright SW-19104/2024 for Prashanth B\'s Kannada keyword extractor and NLP classifier, and volunteering as a STEM educator at Dr H N Science Center.',
  },
  {
    id: 'contact', slug: 'contact', name: 'Contact', priority: '0.8',
    title: 'Contact Prashanth B | MERN Developer & Technical Trainer, Bangalore',
    description: 'Get in touch with Prashanth B for MERN stack development, technical training and AI/NLP work: email, phone, LinkedIn (prashanthb05) and GitHub (Prashanthncet).',
  },
] as const

export type SeoPage = (typeof PAGES)[number]

/** "/projects" → the projects page; "/", "/admin" or unknown → undefined */
export const pageForPath = (path: string): SeoPage | undefined =>
  PAGES.find((p) => `/${p.slug}` === path.replace(/\/+$/, ''))

/** section id → its URL ("home" → "/") */
export const pathForId = (id: string): string => {
  const p = PAGES.find((x) => x.id === id)
  return p ? `/${p.slug}` : '/'
}
