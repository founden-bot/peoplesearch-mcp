---
name: work-email-finder
description: Find and SMTP-verify professional work email addresses for one person or a whole list (CSV, CRM export, names + companies, or LinkedIn URLs) using PeopleSearch.im via MCP or pay-per-call x402/MPP API.
---

# PeopleSearch.im: Verified Work Email Finder & Verifier

Use this skill when the user wants to find a person's verified work email from their name and company or LinkedIn URL, enrich a spreadsheet or list of contacts with verified work emails, or verify email deliverability before outreach.

## Rules for accurate, low-cost runs
1. For a list of people (CSV, pasted table, CRM export), use `find_work_emails` (up to 25 people per call) instead of calling single-person lookups one by one.
2. For a list of email addresses to check before sending, use `verify_emails` (up to 50 addresses per call).
3. Always confirm batch size and estimated cost before spending credits on large lists (2 credits per found work email, 3 from a LinkedIn URL, 1 per verified mailbox; refunded automatically when nothing is found).
4. Only professional work emails are returned (never personal addresses).

## Two ways to call PeopleSearch.im

### 1. Remote MCP server
Endpoint: `https://peoplesearch.im/api/mcp` (OAuth 2.1 or `Authorization: Bearer sk_sift_...`)
- Single lookups: `find_work_email`, `find_email_from_linkedin`, `verify_email`, `find_company_emails`, `reverse_email_lookup`
- Batch lookups: `find_work_emails` (25/call), `verify_emails` (50/call)
- One-time credit packs start at $5 (100 credits, no subscription): https://peoplesearch.im/pricing?pack=starter

### 2. Zero-account pay-per-call HTTP 402 API (x402 on Base USDC & MPP on Tempo USDC.e)
- `POST https://peoplesearch.im/api/pay/work-email` ($0.03): name + company/domain to verified work email
- `POST https://peoplesearch.im/api/pay/linkedin-email` ($0.05): LinkedIn profile URL to verified work email
- `POST https://peoplesearch.im/api/pay/email-verify` ($0.02): live SMTP/MX deliverability check

Discovery: `https://peoplesearch.im/.well-known/x402` and `https://peoplesearch.im/openapi.json`.
