# Andrei-Emil Muntean — B2B Cloud FinOps, Data & AI Engineering

Static B2B consulting & engineering site deployed on GitHub Pages.

**Live:** [munteanandrei.github.io](https://munteanandrei.github.io)

## Stack

- Pure static HTML, CSS, and zero-dependency vanilla JavaScript (instant load, no build step)
- Google Fonts — Space Grotesk · Inter · JetBrains Mono
- Semantic HTML5 + JSON-LD (`ProfessionalService`)

## Key Features

- **Outcome-driven B2B positioning:** Cloud Cost & FinOps Audit (AWS & Azure, FOCUS), Serverless Data Pipelines & Automation, Applied AI & Cloud Engineering
- **Interactive FinOps Savings Estimator:** Lets prospects estimate conservative recoverable cloud waste and pre-fill an inquiry brief
- **Case Studies:** Structured in Problem → Architecture → Outcome format
- **Dual-path Contact:** Discovery call booking (`Cal.com` / `Calendly`) + quick project brief form (`Formspree` / `Web3Forms` or instant mailto/clipboard fallback)

## Quick Setup (Booking & Form)

Edit `SITE_CONFIG` at the top of `js/main.js`:

```js
var SITE_CONFIG = {
  email: 'muntean.andrei_emil@outlook.com',
  bookingUrl: 'https://cal.com/your-handle/15min',   // optional
  formEndpoint: 'https://formspree.io/f/your-id'     // optional
};
```

## Run locally

```bash
python3 -m http.server 5173
# open http://localhost:5173
```
