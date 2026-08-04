/**
 * groq.js — ExportPilot AI
 *
 * AI service using Groq (llama-3.1-8b-instant).
 * Groq is free, requires no credit card, and is extremely fast.
 *
 * Set VITE_GROQ_API_KEY in your .env file.
 * Get a key at: https://console.groq.com/keys
 */
import Groq from 'groq-sdk'

const API_KEY = import.meta.env.VITE_GROQ_API_KEY

/** Returns true when a real key is configured. */
export function hasApiKey() {
  return Boolean(
    API_KEY &&
    API_KEY.trim() &&
    API_KEY !== 'gsk_your_groq_key_here'
  )
}

/**
 * Ask Groq/Llama to suggest an HS Code for the given product.
 *
 * @param {{ name: string, description: string, category?: string, origin?: string }} product
 * @returns {Promise<{
 *   hsCode: string,
 *   confidence: number,
 *   explanation: string,
 *   alternates: Array<{ code: string, description: string, confidence: number }>,
 *   markets: Array<{ country: string, flag: string, rationale: string }>,
 * }>}
 */
export async function suggestHSCode(product) {
  if (!hasApiKey()) throw new Error('NO_API_KEY')

  const client = new Groq({ apiKey: API_KEY, dangerouslyAllowBrowser: true })

  const completion = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    temperature: 0.2,          // low temp = more consistent classification
    max_tokens: 800,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are an expert Indian trade and customs consultant with deep knowledge of the ' +
          'Harmonized System (HS) and India\'s ITC-HS classification schedule. ' +
          'Always respond with valid JSON only — no markdown, no explanation outside the JSON.',
      },
      {
        role: 'user',
        content: buildPrompt(product),
      },
    ],
  })

  const raw = completion.choices[0]?.message?.content ?? ''
  return parseResponse(raw)
}

// ── Prompt ────────────────────────────────────────────────────

function buildPrompt({ name, description, category, origin }) {
  return `A user wants to export this product from India:

Product Name: ${name}
${category ? `Category: ${category}` : ''}
${origin   ? `Origin / State: ${origin}, India` : ''}
Description: ${description}

Respond with a JSON object in exactly this structure:
{
  "hsCode": "<6-8 digit HS code, e.g. 5208.52>",
  "confidence": <integer 0-100>,
  "explanation": "<2-3 sentence plain-language explanation of why this code fits>",
  "alternates": [
    { "code": "<HS code>", "description": "<brief description>", "confidence": <integer> },
    { "code": "<HS code>", "description": "<brief description>", "confidence": <integer> }
  ],
  "markets": [
    { "country": "<country name>", "flag": "<emoji flag>", "rationale": "<one sentence>" },
    { "country": "<country name>", "flag": "<emoji flag>", "rationale": "<one sentence>" },
    { "country": "<country name>", "flag": "<emoji flag>", "rationale": "<one sentence>" }
  ]
}

Rules:
- hsCode must be a real ITC-HS / HS code that exists.
- confidence is your certainty 0-100 that this is the correct code.
- alternates must have lower confidence than the primary.
- markets = the 3 best export destinations from India for this product.
- Use the correct emoji flag for each country.`
}

// ── Response parser ───────────────────────────────────────────

function parseResponse(raw) {
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/gi, '')
    .trim()

  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      parsed = JSON.parse(match[0])
    } else {
      throw new Error('PARSE_ERROR: ' + raw.slice(0, 200))
    }
  }

  return {
    hsCode:      String(parsed.hsCode      ?? '').trim(),
    confidence:  Number(parsed.confidence  ?? 80),
    explanation: String(parsed.explanation ?? '').trim(),
    alternates:  Array.isArray(parsed.alternates) ? parsed.alternates.slice(0, 3) : [],
    markets:     Array.isArray(parsed.markets)    ? parsed.markets.slice(0, 3)    : [],
  }
}
