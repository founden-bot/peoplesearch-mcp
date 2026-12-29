---
name: people-search
description: Find B2B professionals, decision makers, hiring managers, and verified work emails from a plain-English description or exact filters using PeopleSearch.im (MCP server or pay-per-call x402/MPP API with no signup).
---

# PeopleSearch.im: B2B People Search & Lead Lists

Use this skill when the user wants to find professionals by role, company, industry, location, or seniority, build a lead or recruiting candidate list, or enrich LinkedIn profiles and companies with verified work emails.

## Two ways to call PeopleSearch.im

### 1. Remote MCP server (Claude, Perplexity, Gemini CLI, ChatGPT, Cursor, Claude Code, Codex, Windsurf)
Endpoint: `https://peoplesearch.im/api/mcp` (Streamable HTTP, OAuth 2.1 or `Authorization: Bearer sk_sift_...`).
- Free masked previews: `people_search`, `company_search`
- Unlock full profiles & verified work emails: `find_people` (batch up to 100), `reveal_profile`, `fetch_email`
- Lookup LinkedIn profiles & companies: `find_linkedin_profile`, `find_linkedin_profiles` (batch up to 25), `lookup_linkedin_profile`, `lookup_company`
- New accounts get 10 free credits; credit packs start at $5 for 100 credits (no subscription, valid for 12 months) at https://peoplesearch.im/pricing?pack=starter. Nothing found is refunded automatically.

### 2. Zero-account pay-per-call HTTP 402 API (x402 on Base USDC & MPP on Tempo USDC.e)
For autonomous agents with a USDC wallet (no signup or API key needed):
- `POST https://peoplesearch.im/api/pay/people-search` ($0.03): plain-English query or filters, returns up to 5 full profiles
- `POST https://peoplesearch.im/api/pay/linkedin-profile` ($0.05): enrich a LinkedIn profile
- `POST https://peoplesearch.im/api/pay/company-lookup` ($0.02): structured company details from a LinkedIn company URL

Discovery: `https://peoplesearch.im/.well-known/x402` and `https://peoplesearch.im/openapi.json`.
