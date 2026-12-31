/**
 * Scripted answers built from content.json. No AI model and no network:
 * anything the portfolio does not state gets an honest "I don't know".
 */
const links = {
  trial: { label: 'Play the game', href: '#trial' },
  tale: { label: 'Read the tale', href: '#tale' },
  origin: { label: 'Read the origin chapter', href: '#origin' },
  skills: { label: 'See all skills', href: '#skills' },
  experience: { label: 'See experience', href: '#experience' },
  triage: { label: 'Walk through the triage steps', href: '#triage' },
  projects: { label: 'See projects', href: '#projects' },
  defense: { label: 'See the security headers', href: '#defense' },
  chamber: { label: 'See the pipeline', href: '#chamber' },
  achievements: { label: 'See achievements', href: '#achievements' },
  resume: { label: 'Download resume', href: '/assets/resume.pdf', download: true },
};

const NOT_LISTED = /\b(docker|kubernetes|k8s|terraform|ansible|jenkins|aws|azure|gcp|java|javascript|typescript|golang|rust|php|ruby|react|angular|zap|nikto|nessus|splunk|oscp|ceh|cissp)\b/i;

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (question, name) => new RegExp(`(?<![\\w+])${escape(name)}(?![\\w+])`, 'i').test(question);

/** "Linux (Kali, Ubuntu)" is also found by "linux", "kali" or "ubuntu". */
function aliases(item) {
  const names = [item, ...item.split(/[(),]/)].map((name) => name.trim()).filter(Boolean);
  const short = item.replace(/ (Suite|API|Top 10)$/, '');
  return [...new Set([...names, short])];
}

export function createAnswers(content) {
  const { identity, education, experience, projects, sideQuests, achievements, skills } = content;
  const [current] = experience;
  const mail = { label: 'Email Prince', href: `mailto:${identity.email}` };
  const allProjects = [...projects, ...sideQuests];

  const describe = (project) => {
    const summary = project.detail || project.approach;
    return {
      text: `${project.title} (${project.tech.join(', ')}). ${summary}`,
      links: [links.projects],
    };
  };

  const topics = [
    { match: /\b(phone|mobile number|call|whatsapp number)\b/i, reply: () => ({ text: 'I don\'t share a phone number here. Email is the best way to reach Prince.', links: [mail] }) },
    { match: /\b(salary|notice period|visa|relocat\w*|ctc|rate)\b/i, reply: () => ({ text: 'That isn\'t written in this grimoire. It\'s best to ask Prince directly.', links: [mail] }) },
    { match: /\b(triag\w*|false positives?|validate)\b/i, reply: () => ({ text: `Prince works through five steps: ${content.triage.map((step) => step.label.toLowerCase()).join(', ')}. Scanner output is treated as a lead, not proof.`, links: [links.triage] }) },
    { match: /\b(vulnerability scanner|web scanner|scanner)\b/i, reply: () => describe(projects[0]) },
    { match: /\b(bidding|procurement|multi-?agent|agentic)\b/i, reply: () => describe(projects[1]) },
    { match: /\b(drowsiness|drowsy)\b/i, reply: () => describe(sideQuests[0]) },
    { match: /\b(cert (chatbot|advisor\w*)|advisories)\b/i, reply: () => describe(sideQuests[1]) },
    { match: /\b(devops|devsecops|ci\/?cd|pipeline)\b/i, reply: () => ({ text: 'Prince doesn\'t list DevOps tools as a skill here. What you can inspect is this site\'s own setup: a CI workflow with linting, audit, secret scan, CodeQL and an image scan.', links: [links.chamber] }) },
    { match: /\b(csp|headers?|hardened|hardening|this (site|website) secure|site security)\b/i, reply: () => ({ text: 'This site is configured with a strict Content Security Policy and no third-party scripts. The full list of headers is in the Siege of the capital chapter.', links: [links.defense] }) },
  ];

  const general = [
    { match: /\b(black clover|asta|yuno|anime|manga)\b/i, reply: () => ({ text: 'The look of this site is a fan tribute to magic-knight stories. The tale, the art and I are original, and the site isn\'t affiliated with any series.', links: [links.tale] }) },
    { match: /\b(story|tale|legend|arcs?|chapters?)\b/i, reply: () => ({ text: `The tale has ${content.tale.length} arcs: ${content.tale.map((arc) => arc.title).join(', ')}. Each one is paired with something real from Prince's career.`, links: [links.tale] }) },
    { match: /\b(contact|email|e-mail|reach|hire|hiring|interview|linkedin|github|touch)\b/i, reply: () => ({ text: `You can reach Prince at ${identity.email}.`, links: [mail, links.resume] }) },
    { match: /\b(resume|résumé|cv)\b/i, reply: () => ({ text: 'Here is Prince\'s resume as a PDF.', links: [links.resume] }) },
    { match: /\b(certifi\w*|credentials?|certs?|hackathons?|awards?|achievements?|olympiads?|won|wins?)\b/i, reply: () => ({ text: achievements.map((item) => `${item.kind}: ${item.title}. ${item.detail}.`).join('\n'), links: [links.achievements] }) },
    { match: /\b(stud(y|ied)|education|degree|college|university|graduat\w*|sgpa|gpa)\b/i, reply: () => ({ text: `${education.degree} at ${education.institute}, ${education.years}, with an SGPA of ${education.sgpa}.`, links: [links.origin] }) },
    { match: /\b(intern\w*|dfir|forensics?)\b/i, reply: () => ({ text: `${experience[1].role} at ${experience[1].org}, ${experience[1].period}. ${experience[1].points.join(' ')}`, links: [links.experience] }) },
    { match: /\b(experience|work\w*|job|role|career|checkmarx|company|current\w*)\b/i, reply: () => ({ text: `Prince is an ${current.role} at ${current.org} (${current.period}). ${current.points.slice(0, 2).join(' ')}`, links: [links.experience] }) },
    { match: /\b(projects?|built|build|portfolio)\b/i, reply: () => ({ text: `The two main builds are the ${projects.map((project) => project.title).join(' and the ')}. There are also ${sideQuests.length} smaller ones: ${sideQuests.map((quest) => quest.title).join(' and ')}.`, links: [links.projects] }) },
    { match: /\b(skills?|tools?|tech|stack|languages?|know|good at|strengths?)\b/i, reply: () => ({ text: skills.map((group) => `${group.group} (${group.level.toLowerCase()}): ${group.items.join(', ')}`).join('\n'), links: [links.skills] }) },
    { match: /\b(games?|play|quiz|challenge|trial)\b/i, reply: () => ({ text: `Try "Real or false positive?". You judge ${content.trial.length} scanner findings and see the reasoning behind each one.`, links: [links.trial] }) },
    { match: /\b(clovers?|secret|easter egg)\b/i, reply: () => ({ text: 'Seven clovers are hidden, one in each main chapter. Find them all to awaken the fifth leaf and earn me a crown. Filling the mana meter wakes my other form.' }) },
    { match: /\b(are you|you) (an? )?(ai|bot|robot|human|real|person)\b|\bwho are you\b|\byour name\b/i, reply: () => ({ text: 'I\'m Page, a squire who carries this grimoire. I\'m a scripted guide, not an AI: I only repeat what Prince has written on this site.' }) },
    { match: /\b(who|about|prince|yourself|summary)\b/i, reply: () => ({ text: `${identity.name} is an ${identity.title} at ${current.org} who validates real vulnerabilities, not just scanner output, and builds security tooling in Python.`, links: [links.origin] }) },
    { match: /\b(thanks?|thank you|cheers|great|awesome)\b/i, reply: () => ({ text: 'Happy to help! Ask me anything else about Prince.' }) },
    { match: /\b(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, reply: () => ({ text: 'Hello, traveller! Ask me about Prince\'s skills, experience or projects.' }) },
    { match: /\bhelp\b/i, reply: () => ({ text: 'You can ask about skills, a specific tool like Burp Suite, experience, projects, education, achievements or how to get in touch.' }) },
  ];

  const findSkill = (question) => {
    for (const group of skills) {
      const item = group.items.find((name) => aliases(name).some((alias) => mentions(question, alias)));
      if (!item) continue;
      const usedIn = allProjects.filter((project) => project.tech.some((tech) => aliases(item).includes(tech)));
      const usage = usedIn.length ? ` It was used in: ${usedIn.map((project) => project.title).join(', ')}.` : '';
      return { text: `Yes. Prince lists ${item} under ${group.group}, level: ${group.level.toLowerCase()}.${usage}`, links: [links.skills] };
    }
    return null;
  };

  return function answer(question) {
    const text = question.trim();
    const topic = topics.find(({ match }) => match.test(text));
    if (topic) return topic.reply();
    const skill = findSkill(text);
    if (skill) return skill;
    const missing = text.match(NOT_LISTED);
    if (missing) return { text: `Prince doesn't list ${missing[0]} on this site, so I won't claim it.`, links: [links.skills, mail] };
    const match = general.find((entry) => entry.match.test(text));
    if (match) return match.reply();
    return { text: 'That page is blank in my grimoire. Try skills, experience, projects or contact, or ask Prince directly.', links: [mail], unknown: true };
  };
}
