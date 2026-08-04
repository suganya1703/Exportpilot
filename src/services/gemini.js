/**
 * gemini.js — ExportPilot AI
 *
 * Thin wrapper around @google/generative-ai.
 * All prompts related to HS Code suggestion live here so the component
 * stays clean and the prompt is easy to iterate on.
 */
import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY

/** Returns true when a real key is configured. */
export function hasApiKey() {
  return Boolean(API_KEY && API_KEY.trim() && API_KEY !== 'your_gemini_api_key_here')
}

/**
 * Ask Gemini to suggest an HS Code for the given product.
 *
 * @param {{name: string, description: string, category?: string, origin?: string}} product
 * @returns {Promise<{
 *   hsCode: string,
 *   confidence: number,
 *   explanation: string,
 *   alternates: Array<{code: string, description: string, confidence: number}>,
 *   markets: Array<{country: string, flag: string, rationale: string}>,
 *   raw: string
 * }>}
 */
export async function suggestHSCode(product) {
  if (!hasApiKey()) {
    throw new Error('NO_API_KEY')
  }

  const genAI = new GoogleGenerativeAI(API_KEY)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = buildPrompt(product)

  const result = await model.generateContent(prompt)
  const text = result.response.text()

  return parseResponse(text)
}

// ─── Prompt ───────────────────────────────────────────────────────────────────

function buildPrompt({ name, description, category, origin }) {
  return `You are an expert Indian trade and customs consultant with deep knowledge of the Harmonized System (HS) and India's ITC-HS classification schedule.

A user wants to export the following product from India:

Product Name: ${name}
${category ? `Category: ${category}` : ''}
${origin ? `Origin / State: ${origin}, India` : ''}
Description: ${description}

Please respond with ONLY a valid JSON object (no markdown, no code fences, no extra text) in exactly this structure:

{
  "hsCode": "<6-8 digit HS code, e.g. 5208.52>",
  "confidence": <integer 0-100>,
  "explanation": "<2-3 sentence plain-language explanation of why this code fits this product>",
  "alternates": [
    { "code": "<HS code>", "description": "<brief description>", "confidence": <integer 0-100> },
    { "code": "<HS code>", "description": "<brief description>", "confidence": <integer 0-100> }
  ],
  "markets": [
    { "country": "<country name>", "flag": "<single emoji flag>", "rationale": "<one sentence why this market suits the product>" },
    { "country": "<country name>", "flag": "<single emoji flag>", "rationale": "<one sentence>" },
    { "country": "<country name>", "flag": "<single emoji flag>", "rationale": "<one sentence>" }
  ]
}

Rules:
- Respond with JSON only — no markdown fences, no commentary before or after.
- The hsCode must be a real ITC-HS / HS code that exists in the Harmonized System.
- confidence is your certainty percentage (0–100) that this is the correct code.
- alternates should have lower confidence than the primary code.
- markets should be the 3 best export destinations for this specific product from India.
- Use real country names and the correct single-character emoji flag for each country.`
}

// ─── Response parser ───────────────────────────────────────────────────────────

function parseResponse(raw) {
  // Strip any accidental markdown fences Gemini may still include
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/gi, '')
    .trim()

  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    // Try to extract a JSON object if surrounded by stray text
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      parsed = JSON.parse(match[0])
    } else {
      throw new Error('PARSE_ERROR: ' + raw.slice(0, 200))
    }
  }

  // Normalise & validate shape
  return {
    hsCode:      String(parsed.hsCode || '').trim(),
    confidence:  Number(parsed.confidence) || 80,
    explanation: String(parsed.explanation || '').trim(),
    alternates:  Array.isArray(parsed.alternates) ? parsed.alternates.slice(0, 3) : [],
    markets:     Array.isArray(parsed.markets)    ? parsed.markets.slice(0, 3)    : [],
    raw,
  }
}
