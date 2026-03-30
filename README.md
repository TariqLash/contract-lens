# ContractLens

AI-powered smart contract security analyzer built with Next.js and Claude.

![ContractLens code input](./public/screenshot1.png)
![ContractLens analysis results](./public/screenshot2.png)
![ContractLens finding details](./public/screenshot3.png)
---

## What It Does

ContractLens lets you paste a Solidity smart contract and get an instant AI-generated security audit. It identifies vulnerabilities, classifies findings by severity, and provides concrete remediation recommendations — all without leaving your browser.

## Features

- Paste any Solidity contract and analyze it in seconds
- Findings categorized by severity: Critical, High, Medium, Low, Informational
- Overall risk score with a summary and per-severity stats
- Copy report as plain text
- Save and revisit analyses within a session
- Rename and organize saved analyses via the sidebar
- Demo contracts preloaded (VulnerableVault and SecureVault) to explore findings immediately
- Accent color customization
- IP-based rate limiting (5 requests/hour)

## Tech Stack

- **Framework** — Next.js 16 (App Router)
- **Language** — TypeScript
- **AI** — Anthropic Claude (`claude-sonnet-4-20250514`) via `@anthropic-ai/sdk`
- **Styling** — Tailwind CSS v4 + shadcn/ui
- **Font** — JetBrains Mono

## How to Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/TariqLash/contract-lens.git
cd contract-lens

# 2. Install dependencies
npm install

# 3. Set up environment
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. **Paste** — you paste a Solidity contract into the editor
2. **API route** — the client POSTs the code to `/api/analyze`
3. **Claude** — the route calls `claude-sonnet-4-20250514` with a system prompt that instructs it to act as a senior Solidity auditor and return structured JSON
4. **Render** — the response is parsed and rendered as a risk summary, severity stats, and individual finding cards

## Limitations

ContractLens is an educational tool. It should not be used as a substitute for a professional smart contract audit. AI-generated findings may be incomplete, incorrect, or miss context-specific vulnerabilities. Always conduct thorough security reviews — including manual auditing and formal verification where appropriate — before deploying contracts to production.

## Live Demo

https://contract-lens-pi.vercel.app/

---

Built with [Claude](https://anthropic.com) and [Next.js](https://nextjs.org).
