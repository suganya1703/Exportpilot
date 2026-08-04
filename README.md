# ExportPilot AI 🚀

> **AI-powered export enablement platform for Indian MSMEs, artisans, startups, and Farmer Producer Organizations (FPOs).**

ExportPilot AI guides first-time exporters through every step of the export journey — from registering a product to generating documents, building multilingual catalogs, and finding the right global buyers — all in one guided, low-friction interface.

---

## ✨ Features

| Feature | Status |
|---|---|
| 6-step export wizard (HS Code → Documents → Catalog → Markets → Ready) | ✅ |
| **AI HS Code Suggestion** — powered by **Google Gemini 1.5 Flash** | ✅ Live AI |
| Auto-generated export documents (Invoice, Packing List, Certificate of Origin) | ✅ |
| Multilingual catalog builder (EN / AR / FR / ES / DE) | ✅ |
| AI market recommendations by product category | ✅ |
| Export cost calculator with FOB / CIF / EXW Incoterm breakdown | ✅ |
| Dynamic compliance checklist (FSSAI, APEDA, BIS, AYUSH, etc.) | ✅ |
| Buyer matchmaking — verified international importer profiles | ✅ |
| Government scheme finder (RoDTEP, APEDA, Districts as Export Hubs…) | ✅ |
| Floating AI chatbot (export education — HS codes, LC, Incoterms…) | ✅ |
| Voice / regional language input on product form | ✅ (mock) |
| Notification bell with activity feed | ✅ |
| Low-bandwidth mode toggle | ✅ |
| Insights dashboard with charts (Recharts) | ✅ |

---

## 🤖 AI Integration — Google Gemini

The **AI HS Code Suggestion** feature uses [Google Gemini 1.5 Flash](https://ai.google.dev/) to:

1. **Classify the product** into the correct ITC-HS / Harmonized System code
2. **Explain in plain language** why this code fits the product
3. **Suggest 2–3 alternate codes** with lower confidence scores
4. **Recommend the best export markets** for the specific product

When no API key is configured the app runs in **Demo Mode** — it uses pre-written mock data with the same UX, so the full flow is always usable.

### Getting a free Gemini API key

1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API key"** — the free tier includes generous quota
4. Copy the key

### Configuring the key

Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

Open `.env` and paste your key:

```env
VITE_GEMINI_API_KEY=AIzaSy...your_key_here
```

Restart the dev server — the "Gemini AI — Live" badge will appear in Step 2 of the wizard and on the **AI HS Code** dashboard page.

> ⚠️ **Never commit your `.env` file.** It is already listed in `.gitignore`.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install & run

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
npm run preview
```

---

## 🗂️ Project Structure

```
src/
├── components/
│   ├── ai/
│   │   └── HSCodeSuggestion.jsx   ← Standalone AI component (reusable)
│   ├── chat/
│   │   └── ChatBot.jsx            ← Floating export advisor chatbot
│   ├── dashboard/                 ← All dashboard section panels
│   ├── layout/
│   │   ├── Navbar.jsx             ← Top bar with notifications + bandwidth toggle
│   │   └── Sidebar.jsx            ← Left nav with all sections
│   ├── ui/
│   │   └── Icons.jsx              ← Inline SVG icon library
│   └── wizard/                    ← 6-step wizard steps + sub-components
├── context/
│   └── AppContext.jsx             ← Global state (products, notifications, etc.)
├── data/
│   └── mockData.js                ← All seed data, KB, mock responses
├── pages/
│   ├── Landing.jsx
│   ├── Dashboard.jsx
│   └── Wizard.jsx
└── services/
    └── gemini.js                  ← Gemini API wrapper + prompt builder
```

---

## 🛠️ Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS 3 |
| AI API | Google Gemini 1.5 Flash (`@google/generative-ai`) |
| Charts | Recharts |
| Routing | React Router v6 (SPA-mode with state-based navigation) |

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_GEMINI_API_KEY` | Optional | Google Gemini API key. App works in demo mode without it. |

---

## 📝 Notes

- All AI responses other than HS Code suggestion (market data, documents, buyer profiles) use pre-written realistic mock data — no other API calls are made.
- The HS Code AI result should always be verified with a licensed customs broker or DGFT before use in a real shipment.
- This is a prototype / demo; no data is persisted between page refreshes.

---

## 🇮🇳 Made in India

Built to empower Indian MSMEs, FPOs, artisans, and first-time exporters to access global markets with confidence.
