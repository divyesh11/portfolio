import portfolioData from '../../data/portfolio_data.json';

export function getPortfolioText(): string {
  const d = portfolioData;

  const experience = d.experience
    .map(
      (e) =>
        `${e.role} at ${e.company} (${e.period}, ${e.location}):\n${e.highlights.map((h) => `  - ${h}`).join('\n')}`
    )
    .join('\n\n');

  const personalProjects = d.projects.personal
    .map(
      (p) =>
        `${p.name}: ${p.description} | Stack: ${p.stack.join(', ')} | Metrics: ${p.metrics.join(', ')}${p.playStoreUrl ? ` | Play Store: ${p.playStoreUrl}` : ''}${(p as { websiteUrl?: string }).websiteUrl ? ` | Website: ${(p as { websiteUrl?: string }).websiteUrl}` : ''}`
    )
    .join('\n');

  const professionalProjects = d.projects.professional
    .map(
      (p) =>
        `${p.name}: ${p.description} | Impact: ${p.impact} | Stack: ${p.stack.join(', ')} | Play Store: ${p.playStoreUrl}`
    )
    .join('\n');

  const cpProfiles = d.competitiveProgramming.profiles
    .map((p) => `${p.platform}: ${p.rating} (${p.detail}) — @${p.handle}`)
    .join(', ');

  const cpAchievements = d.competitiveProgramming.achievements
    .map((a) => `${a.title}: ${a.detail}`)
    .join('\n');

  return `
=== IDENTITY ===
Name: ${d.identity.name}
Title: ${d.identity.title}
Location: ${d.identity.location}
Status: ${d.identity.status}
Summary: ${d.identity.summary}

=== CONTACT ===
Email: ${d.contact.email}
Phone: ${d.contact.phone}
LinkedIn: ${d.contact.linkedin}
GitHub: ${d.contact.github}

=== STATS ===
Years of Experience: ${d.stats.yearsExperience}
Monthly Active Users (apps): ${d.stats.monthlyActiveUsers}
Problems Solved: ${d.stats.problemsSolved}
Play Store Rating: ${d.stats.playStoreRating}

=== EXPERIENCE ===
${experience}

=== PERSONAL PROJECTS ===
${personalProjects}

=== PROFESSIONAL WORK ===
${professionalProjects}

=== SKILLS ===
Languages: ${d.skills.languages.join(', ')}
Technologies: ${d.skills.technologies.join(', ')}
Tools: ${d.skills.tools.join(', ')}
Core: ${d.skills.core.join(', ')}

=== COMPETITIVE PROGRAMMING ===
${d.competitiveProgramming.summary}
Profiles: ${cpProfiles}
${cpAchievements}

=== EDUCATION ===
${d.education.map((e) => `${e.degree} — ${e.institution} (${e.gpa}, ${e.period})`).join('\n')}
`.trim();
}

export { portfolioData };
