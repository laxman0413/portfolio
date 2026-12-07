function getFallbackReply(message, data) {
  const name = data?.personal?.name?.split(' ')[0] || 'the site owner';

  try {
    const q = message.toLowerCase();

    if (/^\s*(hi|hello|hey|yo)\b/.test(q) && q.length < 25) {
      return `Hey! I'm ${name}'s portfolio assistant. Ask me what he can build for you, how projects work, his past work, or how to get a quote.`;
    }

    const freelance = data.freelance || {};
    const nextStep = freelance.bookingUrl
      ? `You can book a free 20-minute call at ${freelance.bookingUrl}, or use the contact form at the bottom of this page.`
      : `The quickest way to start is the contact form at the bottom of this page, or email ${data.personal.email}.`;

    if (/(price|pricing|cost|rate|budget|quote|charge|how much|payment|pay)/.test(q)) {
      return `${name} works on fixed quotes split into milestones, so you know the price before work starts. Share a little about your project and he'll send a written quote within 48 hours. ${nextStep}`;
    }

    if (/(service|offer|build|help|website|web app|mvp|chatbot|\bai\b|api|maintenance|fix)/.test(q)) {
      const titles = (freelance.services || []).map((s) => s.title);
      return titles.length
        ? `${name} helps with: ${titles.join('; ')}. ${nextStep}`
        : nextStep;
    }

    if (/(time ?zone|timezone|hours|availability|available|uk|us|usa|america|britain)/.test(q)) {
      return `${freelance.timezone || `${name} works remotely and replies within one business day.`} ${freelance.availability ? `${freelance.availability}.` : ''}`.trim();
    }

    if (/(contact|email|reach|hire|linkedin|github|start|call)/.test(q)) {
      return `You can reach ${name} at ${data.personal.email}, or find him on GitHub (${data.personal.github}) and LinkedIn (${data.personal.linkedin}). There's also a contact form further down this page.`;
    }

    if (/(experience|work|job|company|career|role)/.test(q)) {
      const current = data.experience?.[0];
      const previous = data.experience?.[1];
      if (!current) {
        return `I don't have ${name}'s work experience loaded right now — the contact form further down this page is the best way to ask him directly.`;
      }
      return `${name} is currently a ${current.title} at ${current.company} (${current.start} - ${current.end}). ${current.description}${
        previous ? ` Before that, he was a ${previous.title} at ${previous.company}, ${previous.description.toLowerCase()}` : ''
      }`;
    }

    if (/(project)/.test(q)) {
      const names = (data.projects || []).slice(0, 4).map((p) => p.name);
      return names.length
        ? `Some of ${name}'s notable projects: ${names.join(', ')}. Ask me about any one of them for more detail.`
        : `I don't have project details loaded right now — check the Projects section further down this page.`;
    }

    if (/(skill|stack|tech|language|framework)/.test(q)) {
      const skillNames = (data.skills || []).map((s) => s.name);
      return skillNames.length
        ? `${name}'s core stack: ${skillNames.join(', ')}.`
        : `Check the Skills section further down this page for ${name}'s full tech stack.`;
    }

    if (/(education|college|degree|university|cgpa|gpa)/.test(q)) {
      const edu = data.education?.[0];
      return edu
        ? `${name} holds a ${edu.degree} in ${edu.field} from ${edu.institution} (${edu.start} - ${edu.end}), GPA ${edu.gpa} — ${edu.distinction}.`
        : `I don't have education details loaded right now — feel free to ask ${name} directly.`;
    }

    if (/(achievement|award|leetcode|codechef|hackerrank|rank|rating)/.test(q)) {
      const achievements = data.achievements || [];
      return achievements.length
        ? achievements.map((a) => `${a.title}: ${a.description}`).join(' ')
        : `I don't have achievements loaded right now — check the Achievements section further down this page.`;
    }

    return `I can tell you what ${name} can build for you, how a project works, his past work, or how to get a quote. What are you working on?`;
  } catch (error) {
    console.error('Fallback responder failed:', error.message);
    return `I'm having trouble answering that right now — please use the contact form further down this page to reach ${name} directly.`;
  }
}

module.exports = { getFallbackReply };
