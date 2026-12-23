import { projects as defaultProjects, experiences as defaultExperiences, roles as defaultRoles, tools as defaultTools } from './data';

export const defaultContent = {
  settings: {
    showWhatIDo: false,
    showTools: false
  },
  meta: {
    pageTitle: 'Namrutha Bhasi | AI/ML Engineer & Data Analyst'
  },
  nav: {
    home: 'Home',
    about: 'About',
    works: 'Works',
    experience: 'Experience',
    tools: 'Tools',
    contact: 'Contact',
    resumeLabel: 'Resume →',
    resumeMenuLabel: 'Resume',
    resumeUrl: 'https://drive.google.com/file/d/1ci3hFd0ctlU21gvIZJyaOynOsgLgdbjk/view?usp=sharing'
  },
  hero: {
    firstName: 'Namrutha',
    lastName: 'Bhasi',
    cursorText: 'AI/ML Engineer | Data Analyst | Creative Brainer'
  },
  about: {
    title: 'About',
    row1Paragraph1: "I've always been curious about how things work.",
    row1Paragraph2: "Not just how they're built, but why they matter and what they could become.",
    row1Highlight: 'That curiosity found its way into technology.',
    row1Caption: 'Somewhere Between AI, Data,\nAnd Curiosity, I Build Things\nThat Matter.',
    row2Paragraph1: 'Building with AI, data, and code, exploring ideas, breaking things, fixing them, and learning along the way.',
    row2Paragraph2: "But it's never just about technology.",
    row2Highlight: "It's about people, ideas, and turning a blank page into something useful.",
    row2Paragraph3: 'Always curious. Always building.',
    row2Caption: 'I turn questions into ideas,\nideas into systems, and\nsystems into something real.'
  },
  rolesSection: {
    title: 'What I Do',
    intro: 'A quick look at the roles I step into and the problems I enjoy solving. (Placeholder copy — ready to customize.)',
    placeholderBadge: 'Placeholder',
    items: defaultRoles.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      highlights: [...r.highlights]
    }))
  },
  worksSection: {
    title: 'Works',
    liveDemoLabel: 'Live Demo ↗',
    githubLabel: 'GitHub ↗',
    keyFeaturesLabel: 'Key Features',
    technologiesLabel: 'Technologies',
    items: defaultProjects.map((p) => ({
      id: p.id,
      title: p.title,
      image: p.image,
      imageBase: p.imageBase,
      tags: [...p.tags],
      description: p.description,
      dataset: p.dataset || '',
      architecture: p.architecture || '',
      features: p.features ? [...p.features] : [],
      technologies: p.technologies || '',
      link: p.link || '',
      github: p.github || ''
    }))
  },
  experienceSection: {
    title: 'Experience',
    items: defaultExperiences.map((exp) => ({
      company: exp.company,
      logo: exp.logo,
      roles: exp.roles.map((r) => ({
        title: r.title,
        date: r.date,
        description: r.description,
        tags: [...r.tags]
      }))
    }))
  },
  toolsSection: {
    title: 'Tools',
    intro: 'Everyday design, collaboration, and workspace tools I rely on to plan, build, and ship.',
    items: defaultTools.map((t) => ({ name: t.name, category: t.category }))
  },
  contact: {
    linkedinLabel: 'Linkedin',
    linkedinUrl: 'https://www.linkedin.com/in/namruthabhasi/',
    githubLabel: 'GitHub',
    githubUrl: 'https://github.com/namruthabhasi',
    instagramLabel: 'Instagram',
    instagramUrl: '#',
    emailLabel: 'Email',
    email: 'namruthabhasi03@gmail.com',
    availabilityText: 'Currently available*',
    name: 'Namrutha Bhasi',
    copyright: '©2026',
    quote: 'Curious by Nature.\nGuided by Data.',
    reachLeft: 'REACH ME',
    reachRight: 'UT'
  }
};
