// Lightweight NL parser for quick-add reminders, with an optional upgrade
// path to call the Anthropic API for harder phrasings (see parseWithAI below).
import { formatISO } from './recurrence';

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

const MODULE_KEYWORDS = {
  vehicle: ['car', 'bike', 'vehicle', 'puc', 'tyre', 'tire', 'engine oil', 'scooter'],
  maintenance: ['inverter', 'ro service', 'water purifier', 'ac service', 'fridge', 'refrigerator', 'washing machine', 'water tank', 'solar panel', 'generator', 'gas cylinder', 'refill'],
  health: ['checkup', 'blood test', 'dental', 'dentist', 'eye', 'vaccination', 'vaccine', 'doctor'],
  family: ['birthday', 'anniversary', 'wish'],
  subscription: ['netflix', 'subscription', 'renewal', 'hosting', 'domain', 'chatgpt', 'recharge', 'plan'],
  bill: ['premium', 'insurance', 'tax', 'fee', 'bill', 'payment', 'lic'],
};

function detectModule(text) {
  const lower = text.toLowerCase();
  for (const [moduleName, keywords] of Object.entries(MODULE_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) return moduleName;
  }
  return 'reminder';
}

function extractName(text) {
  // "wish Rahul on his birthday" -> Rahul
  const wishMatch = text.match(/wish\s+([A-Z][a-zA-Z]+)/);
  if (wishMatch) return wishMatch[1];
  const onMatch = text.match(/([A-Z][a-zA-Z]+)(?:'s)?\s+(birthday|anniversary)/i);
  if (onMatch) return onMatch[1];
  return null;
}

function extractIntervalDays(text) {
  const everyMatch = text.match(/every\s+(\d+)\s*day/i);
  if (everyMatch) return parseInt(everyMatch[1], 10);
  const weekMatch = text.match(/every\s+(\d+)\s*week/i);
  if (weekMatch) return parseInt(weekMatch[1], 10) * 7;
  const monthMatch = text.match(/every\s+(\d+)\s*month/i);
  if (monthMatch) return parseInt(monthMatch[1], 10) * 30;
  if (/every\s+month/i.test(text)) return 30;
  if (/every\s+week/i.test(text)) return 7;
  if (/every\s+6\s*months?|every\s+six\s*months?|half.?yearly/i.test(text)) return 182;
  if (/every\s+year|yearly|annually/i.test(text)) return 365;
  return null;
}

function extractRecurrenceType(text) {
  const lower = text.toLowerCase();
  if (/every\s+day|daily/.test(lower)) return 'daily';
  if (/every\s+week|weekly/.test(lower)) return 'weekly';
  if (/every\s+\d+\s*day/.test(lower)) return 'custom_days';
  if (/every\s+month|monthly/.test(lower)) return 'monthly';
  if (/every\s+year|yearly|annually|birthday|anniversary/.test(lower)) return 'yearly';
  if (/every\s+\d+\s*week|every\s+\d+\s*month|every\s+6\s*months?/.test(lower)) return 'custom_days';
  return 'once';
}

function extractDate(text) {
  // dd/mm/yyyy or dd-mm-yyyy
  const numeric = text.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (numeric) {
    let [, d, m, y] = numeric;
    if (y.length === 2) y = '20' + y;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // "15 March" or "March 15" or "15th March 2026"
  const monthName = text.match(
    /(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+(\d{4}))?/i
  );
  if (monthName) {
    const day = parseInt(monthName[1], 10);
    const month = MONTHS.indexOf(monthName[2].toLowerCase());
    const year = monthName[3] ? parseInt(monthName[3], 10) : new Date().getFullYear();
    return formatISO(new Date(year, month, day));
  }
  if (/today/i.test(text)) return formatISO(new Date());
  if (/tomorrow/i.test(text)) {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return formatISO(t);
  }
  return null;
}

function isCompletionLog(text) {
  return /was (completed|done)|completed today|just (did|finished|completed)|did the/i.test(text);
}

// Main parser: returns a structured draft the UI can show for confirmation.
export function parseReminderText(text) {
  const trimmed = text.trim();
  const moduleGuess = detectModule(trimmed);
  const recurrenceType = extractRecurrenceType(trimmed);
  const intervalDays = extractIntervalDays(trimmed);
  const explicitDate = extractDate(trimmed);
  const personName = extractName(trimmed);
  const loggedCompletion = isCompletionLog(trimmed);

  const today = formatISO(new Date());
  const anchorDate = explicitDate || today;

  let title = trimmed
    .replace(/^remind me to\s*/i, '')
    .replace(/^remind me\s*/i, '')
    .replace(/every\s+\d+\s*(days|weeks|months|day|week|month)\b/i, '')
    .replace(/every\s+(day|week|month|year)s?\b/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  title = title.charAt(0).toUpperCase() + title.slice(1);
  if (!title) title = 'New reminder';

  return {
    title,
    module: moduleGuess,
    personName,
    recurrenceType,
    intervalDays: recurrenceType === 'custom_days' ? (intervalDays || 30) : null,
    anchorDate,
    loggedCompletion,
    rawText: trimmed,
    confidence: explicitDate || intervalDays || personName || recurrenceType !== 'once' ? 'high' : 'low',
  };
}

// Optional: hand off ambiguous input to the Anthropic API for a sharper parse.
// Only called if the user has set an API-backed assistant mode; falls back
// to the local parser if the request fails or is unavailable offline.
export async function parseWithAI(text) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `Parse this life-management reminder request into JSON only, no preamble, no markdown fences.
Schema: {"title": string, "module": "vehicle"|"maintenance"|"health"|"family"|"subscription"|"bill"|"reminder", "personName": string|null, "recurrenceType": "once"|"daily"|"weekly"|"monthly"|"yearly"|"custom_days", "intervalDays": number|null, "anchorDate": "YYYY-MM-DD", "loggedCompletion": boolean}
Today's date is ${formatISO(new Date())}.
Input: "${text}"`,
          },
        ],
      }),
    });
    const data = await response.json();
    const textBlock = data.content?.find((b) => b.type === 'text')?.text || '';
    const clean = textBlock.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return { ...parsed, rawText: text, confidence: 'high' };
  } catch (err) {
    console.warn('AI parse failed, falling back to local parser:', err);
    return parseReminderText(text);
  }
}
