// CallMeBot WhatsApp sender
// Free API — no WhatsApp Business account needed.
// Setup: https://www.callmebot.com/blog/free-api-whatsapp-messages/
// 1. Save +34 644 59 73 67 in your contacts as "CallMeBot"
// 2. Send "I allow callmebot to send me messages" to that number on WhatsApp
// 3. You'll receive your apikey within 2 minutes
// Then set CALLMEBOT_PHONE and CALLMEBOT_APIKEY in Vercel env vars.

async function sendWhatsApp(message) {
  const phone = process.env.CALLMEBOT_PHONE;
  const apikey = process.env.CALLMEBOT_APIKEY;

  if (!phone || !apikey) {
    console.log('[WhatsApp] CALLMEBOT_PHONE or CALLMEBOT_APIKEY not set, skipping.');
    return { skipped: true };
  }

  const encoded = encodeURIComponent(message);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encoded}&apikey=${apikey}`;

  const res = await fetch(url);
  const text = await res.text();
  console.log('[WhatsApp] Response:', text);
  return { status: res.status, body: text };
}

// Build a clean WhatsApp message from a list of due items
function buildDailySummary(dueItems, today) {
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  if (dueItems.length === 0) {
    return `🟢 *LifePilot AI — ${dateStr}*\n\nAll clear today! Nothing urgent due.`;
  }

  const lines = dueItems.map((item) => {
    const emoji = {
      today: '🔴',
      overdue: '🚨',
      soon: '🟡',
      upcoming: '🔵',
    }[item.urgency] || '📌';

    return `${emoji} *${item.title}*\n   ${item.subtitle} — due *${item.dueLabel}*`;
  });

  return [
    `📋 *LifePilot AI — ${dateStr}*`,
    '',
    ...lines,
    '',
    `_${dueItems.length} item${dueItems.length > 1 ? 's' : ''} need your attention._`,
  ].join('\n');
}

module.exports = { sendWhatsApp, buildDailySummary };
