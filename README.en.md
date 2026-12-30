<p align="right"><a href="README.md">🇹🇷 Türkçe</a> | <strong>🇬🇧 English</strong></p>

# OtoEksper AI — AI Car Listing Analyzer

An independent, open-source Chrome / Edge (Manifest V3) browser extension for popular Turkish car listing platforms. It automatically extracts vehicle listing details, calculates official **2026 Turkish semi-annual vehicle tax (MTV)**, researches **brand-new prices & known mechanical issues** using AI, scores each car **out of 100 across 6 categories**, and injects **automatic deal badges** directly onto search results pages.

## Features
- **Automatic Browser Language + 🇹🇷 Turkish / 🇬🇧 English Support:** Automatically adapts to your browser language on launch, with instant switching in the Welcome Setup Wizard and Settings. Both the UI and AI evaluation reports follow your chosen language.
- **3-Step First-Install Setup Wizard:** Opens automatically upon installation to configure **Language**, **🌙 Dark / ☀️ Light Mode**, **AI Provider** (Google Gemini, free cardless **Groq Llama 3.3 70B**, or OpenAI), and your API key.
- **Automatic Listing Extraction:** Reads title, description, price, mileage, model year, make/series/model, fuel, transmission, engine displacement, horsepower, and paint/damage details automatically.
- **Search Results Deal & Mileage Badges:** While browsing search lists, compares each car against the median price of peer listings in its model-year group (±1/±2 yrs) and displays `🔥 Great Deal`, `✅ Good Price`, `⚖️ Market`, `⬆️ High`, plus `✨ Low KM` / `⚠️ High KM` pills.
- **Passive Comps Memory (`🔁 Comps (Beta)`) & 3 Same-Budget Alternatives:** Remembers listings you browse to compute real market averages/medians and recommends the top **3 alternative models** in the same budget.
- **Official 2026 Turkish Vehicle Tax (MTV):** Computes exact 6-month (January / July) and annual MTV under the official 2026 tariffs — `(I)` (2018+), `(I/A)` (2017 & older), and **25% EV tariff** by kW.
- **100-Point 6-Category AI Scoring:** Price & Value (25), Mileage & Age (20), Damage & Paint (20), Reliability & Issues (15), Running Cost — Tax & Fuel (10), and Market Liquidity (10).
- **Why Buy / Why Avoid & 4-Tier Panel Severity:** Differentiates minor cosmetic paintwork (fender/bumper) from doors, hood, roof, structural, and salvage records with strict score caps and instant top warning banners.
- **📉 Price History & Drop Tracking:** Automatically remembers seen listing prices and alerts you with a timeline whenever a car drops or rises in price.
- **🏦 Auto Loan & True Turnkey Cost Calculator:** Calculates monthly installments (with optional Turkish KKDF+BSMV taxes) plus true out-of-pocket cost (notary, certified inspection, first 6-mo tax, traffic insurance & optional Kasko).
- **📲 One-Click WhatsApp Summary & 🖨️ Print/PDF Report:** Copy a clean emoji report to share with a friend/mechanic or export a printable PDF report.
- **🔄 Automatic GitHub Update Checker, Left/Right Side Panel (`⇄`), and Listing Comparison.**

## Installation (Chrome / Edge)
1. Download the latest `.zip` archive from the [Releases](https://github.com/kriyus-del/oto-eksper-ai/releases) page and extract it to a folder (or `git clone` this repository).
2. Open `chrome://extensions` (or `edge://extensions` in Edge).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.
5. The Welcome Setup Wizard opens automatically — pick your language, theme, and AI key to start!

## Permissions & Privacy (Least-Privilege)
- **`storage` only:** Stores your settings, theme/language preference, and saved comparison listings strictly locally in your browser.
- **No broad site access:** There is **no** `<all_urls>` permission; content scripts run exclusively on the two supported Turkish car listing platforms and never access banking, email, or other sites.
- **AI API & GitHub Update Check:** Used solely to send listing analysis requests to your chosen AI provider (Gemini / Groq / OpenAI) and to check the public GitHub Releases API for newer extension versions.

## Running Automated Tests
```bash
deno run --allow-read tests/verify.mjs
```

---

## Contact & Bug Reports
For bug reports, feature suggestions, or takedown/contact inquiries:
- **GitHub:** [github.com/kriyus-del](https://github.com/kriyus-del)
- **Report a Bug / Issue:** [GitHub Issues](https://github.com/kriyus-del/oto-eksper-ai/issues/new?labels=bug)

---

## Legal Notice & Disclaimer

- **Independent Project:** OtoEksper AI is a completely independent, open-source browser extension. It has no official affiliation, partnership, or endorsement from any car listing platform, government tax authority, automotive manufacturer, or AI provider. All trademarks and brand names belong to their respective owners.
- **Informational Purposes Only:** All scores out of 100, AI commentary, new/used price estimates, deal badges, chronic issue notes, running cost estimates, and tax calculations are provided **for informational purposes only** and do not constitute professional vehicle inspection, financial, tax, or legal advice.
- **Limitation of Liability:** The developer(s) assume no responsibility or liability for any inaccuracies, third-party AI outputs, or financial/legal outcomes resulting from vehicle purchase or sale decisions made using this extension. All decisions remain solely the user's responsibility.
- **Official Verification Recommended:** Before purchasing any vehicle, always obtain an independent certified physical inspection, official damage/mileage history checks, and official tax portal verification.
- **Privacy & API Keys:** API keys are stored strictly in your local browser storage (`chrome.storage.local`) and are never transmitted to any third-party backend operated by the developer. Any API usage limits or billing from third-party AI providers are the user's responsibility.
