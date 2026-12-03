// KoMet Wrestling Worker - handles static assets + /api/join endpoint
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle form submission
    if (url.pathname === '/api/join' && request.method === 'POST') {
      return handleJoin(request, env);
    }

    // Everything else is handled by the assets binding
    return env.ASSETS.fetch(request);
  }
};

async function handleJoin(request, env) {
  try {
    const formData = await request.formData();
    const name = (formData.get('name') || '').trim();
    const email = (formData.get('email') || '').trim();
    const type = (formData.get('type') || '').trim();
    const years = (formData.get('years') || '').trim();

    if (!name || !email) {
      return new Response(JSON.stringify({ error: 'Name and email required' }), {
        status: 400, headers: { 'Content-Type': 'application/json' }
      });
    }

    // Load wrestler data via ASSETS binding (avoids self-fetch loop)
    const rosterReq = new Request(new URL('/data/roster-lookup.json', request.url));
    const rosterResp = await env.ASSETS.fetch(rosterReq);
    const wrestlers = await rosterResp.json();

    // Build personalized content
    const personalized = buildPersonalizedContent(name, years, type, wrestlers);

    // Send welcome email
    if (env.RESEND_API_KEY) {
      await sendWelcomeEmail(env.RESEND_API_KEY, email, name, personalized);
    }

    // Also forward to info@ so the team knows
    if (env.RESEND_API_KEY) {
      await sendNotification(env.RESEND_API_KEY, name, email, type, years);
    }

    return new Response(JSON.stringify({ success: true, message: 'Welcome email sent!' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Server error', detail: err.message }), {
      status: 500, headers: { 'Content-Type': 'application/json' }
    });
  }
}

function buildPersonalizedContent(name, years, type, wrestlers) {
  const firstName = name.split(' ')[0];
  const lastName = name.split(' ').slice(-1)[0].toLowerCase();
  const fullName = name.toLowerCase();

  let matchType = 'none'; // 'exact', 'lastname', 'none'
  let matchedWrestler = null;
  let familyMembers = [];
  let seasonLinks = [];
  let highlights = [];

  // Try exact name match
  if (wrestlers[fullName]) {
    matchType = 'exact';
    matchedWrestler = wrestlers[fullName];
  }

  // Try last name match for family
  for (const [key, seasons] of Object.entries(wrestlers)) {
    const wLastName = key.split(' ').slice(-1)[0];
    if (wLastName === lastName && key !== fullName) {
      familyMembers.push({ name: seasons[0].name, seasons });
    }
  }
  if (familyMembers.length > 0 && matchType === 'none') {
    matchType = 'lastname';
  }

  // Parse years input (e.g. "2010-2014" or "2012")
  let yearStart = null, yearEnd = null;
  if (years) {
    const ym = years.match(/(\d{4})/g);
    if (ym) {
      yearStart = parseInt(ym[0]);
      yearEnd = ym.length > 1 ? parseInt(ym[1]) : yearStart;
      // Convert graduation years to season file years (grad year = season end year)
      for (let y = yearStart; y <= yearEnd; y++) {
        seasonLinks.push({ year: y, label: `${y-1}-${String(y).slice(2)}` });
      }
    }
  }

  // Build highlights based on match
  if (matchType === 'exact' && matchedWrestler) {
    const seasons = matchedWrestler;
    const totalWins = seasons.reduce((sum, s) => {
      const w = parseInt(s.record.split('-')[0]) || 0;
      return sum + w;
    }, 0);
    const totalLosses = seasons.reduce((sum, s) => {
      const l = parseInt(s.record.split('-')[1]) || 0;
      return sum + l;
    }, 0);
    const statePlacings = seasons.filter(s => s.state && s.state.includes('state'));
    const champs = seasons.filter(s => s.state && s.state.includes('1st'));

    highlights.push(`We found your record in our database! You wrestled ${seasons.length} season${seasons.length > 1 ? 's' : ''} for the KoMets with a combined record of ${totalWins}-${totalLosses}.`);

    if (champs.length > 0) {
      highlights.push(`You were a ${champs.length}x State Champion — that's KoMet royalty!`);
    } else if (statePlacings.length > 0) {
      highlights.push(`You placed at the state tournament ${statePlacings.length} time${statePlacings.length > 1 ? 's' : ''} — outstanding!`);
    }

    // Add season links from their actual years
    seasonLinks = seasons.map(s => ({
      year: s.year,
      label: `${s.year-1}-${String(s.year).slice(2)}`,
      detail: `${s.weight} (${s.record})`
    }));
  }

  if (familyMembers.length > 0) {
    const names = familyMembers.map(f => f.name).join(', ');
    highlights.push(`We also found ${familyMembers.length} other KoMet wrestler${familyMembers.length > 1 ? 's' : ''} with the ${name.split(' ').slice(-1)[0]} family name: ${names}. The KoMet wrestling family runs deep!`);
  }

  return { matchType, matchedWrestler, familyMembers, seasonLinks, highlights, firstName };
}

async function sendWelcomeEmail(apiKey, toEmail, toName, personalized) {
  const { matchType, seasonLinks, highlights, firstName } = personalized;

  // Build season links HTML
  let seasonLinksHtml = '';
  if (seasonLinks.length > 0) {
    seasonLinksHtml = `
      <div style="margin: 24px 0; padding: 20px; background: #f0f2f8; border-radius: 6px;">
        <p style="font-weight: 700; color: #383e8a; margin: 0 0 12px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Your Seasons</p>
        ${seasonLinks.map(s => `
          <a href="https://kometwrestling.com/seasons/${s.year}" style="display: inline-block; margin: 4px 8px 4px 0; padding: 8px 16px; background: #383e8a; color: white; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 14px;">
            ${s.label}${s.detail ? ` — ${s.detail}` : ''}
          </a>
        `).join('')}
      </div>`;
  }

  // Build highlights HTML
  let highlightsHtml = '';
  if (highlights.length > 0) {
    highlightsHtml = highlights.map(h => `<p style="font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 12px;">${h}</p>`).join('');
  }

  const emailHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin: 0; padding: 0; background: #f4f4f8; font-family: Georgia, 'Times New Roman', serif;">
  <div style="max-width: 600px; margin: 0 auto; background: white;">

    <!-- Header -->
    <div style="background: #383e8a; padding: 32px 24px; text-align: center;">
      <h1 style="font-family: Helvetica, Arial, sans-serif; color: white; margin: 0; font-size: 28px; letter-spacing: 2px;">KOMET WRESTLING</h1>
      <p style="color: #a0a8c0; margin: 8px 0 0; font-size: 13px; letter-spacing: 3px; text-transform: uppercase;">Kasson-Mantorville</p>
    </div>

    <!-- Body -->
    <div style="padding: 32px 24px;">
      <h2 style="font-family: Helvetica, Arial, sans-serif; color: #383e8a; font-size: 22px; margin: 0 0 16px;">
        Welcome${matchType === 'exact' ? ' back' : ''}, ${firstName}!
      </h2>

      <p style="font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 16px;">
        Thank you for joining the KoMet Wrestling network. Whether you wrestled on the mat, cheered from the stands, or just love the sport — you're part of this family.
      </p>

      ${highlightsHtml}

      ${seasonLinksHtml}

      <!-- Program History -->
      <div style="margin: 24px 0; padding: 20px; border-left: 4px solid #a0a8c0; background: #fafafa;">
        <p style="font-weight: 700; color: #383e8a; margin: 0 0 8px; font-size: 14px;">DID YOU KNOW?</p>
        <p style="font-size: 14px; line-height: 1.6; color: #555; margin: 0;">
          KoMet Wrestling has produced <strong>33 individual state championships</strong> across <strong>18 wrestlers</strong> since the program's first champion, Chad Morrow, in 1997. The program has been building champions on and off the mat since 1956 — that's nearly 70 years of KoMet wrestling history, all documented at <a href="https://kometwrestling.com" style="color: #383e8a;">kometwrestling.com</a>.
        </p>
      </div>

      <!-- Explore -->
      <div style="text-align: center; margin: 32px 0;">
        <a href="https://kometwrestling.com/#history" style="display: inline-block; padding: 14px 28px; background: #383e8a; color: white; text-decoration: none; border-radius: 4px; font-family: Helvetica, Arial, sans-serif; font-weight: 700; font-size: 15px; letter-spacing: 1px;">
          EXPLORE EVERY SEASON SINCE 1956
        </a>
      </div>

      <p style="font-size: 15px; line-height: 1.6; color: #333; margin: 24px 0 0;">
        Stay tuned for monthly updates on the program, upcoming events, and ways to stay involved. Once a KoMet, always a KoMet.
      </p>

      <p style="font-size: 15px; color: #333; margin: 16px 0 0;">
        — KoMet Wrestling
      </p>
    </div>

    <!-- Footer -->
    <div style="background: #383e8a; padding: 20px 24px; text-align: center;">
      <a href="https://kometwrestling.com" style="color: #a0a8c0; font-family: Helvetica, Arial, sans-serif; font-size: 12px; text-decoration: none; letter-spacing: 2px;">KOMETWRESTLING.COM</a>
      <p style="color: #666e8a; font-size: 11px; margin: 8px 0 0; font-family: Helvetica, Arial, sans-serif;">
        Kasson-Mantorville KoMet Wrestling &bull; Kasson, Minnesota
      </p>
    </div>
  </div>
</body>
</html>`;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'KoMet Wrestling <info@kometwrestling.com>',
      to: [toEmail],
      subject: `Welcome to the KoMet Wrestling Network${matchType === 'exact' ? ', ' + firstName + '!' : '!'}`,
      html: emailHtml
    })
  });
}

async function sendNotification(apiKey, name, email, type, years) {
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'KoMet Wrestling <info@kometwrestling.com>',
      to: ['info@kometwrestling.com'],
      subject: `New signup: ${name}`,
      html: `<p><strong>${name}</strong> (${email}) just joined the KoMet Wrestling network.</p>
             <p>Type: ${type || 'Not specified'}<br>Years: ${years || 'Not specified'}</p>`
    })
  });
}
