---
name: linkedin-profile-enrichment
description: Convert LinkedIn profile URLs or lists of names and companies into structured career profiles, company firmographics, and verified work emails via PeopleSearch.im MCP or pay-per-call HTTP 402 API (Proxycurl alternative).
---

# PeopleSearch.im: LinkedIn Profile & Company Enrichment (Proxycurl Alternative)

Use this skill when the user wants structured JSON data from a LinkedIn profile URL or company URL, wants to match a list of names and companies to their LinkedIn URLs, or needs a pay-as-you-go Proxycurl replacement without LinkedIn cookies or monthly subscriptions.

## Recommended workflow
1. **Name + company to LinkedIn URL:** call `find_linkedin_profile` (single) or `find_linkedin_profiles` (batch up to 25 per call, 2 credits per match, 0 if not found).
2. **LinkedIn URL to structured profile:** call `lookup_linkedin_profile` (2 credits, refunded if not found).
3. **LinkedIn URL to verified work email:** call `find_email_from_linkedin` (single, 3 credits) or `find_work_emails` with `{linkedin_url}` (up to 25 per call).
4. **LinkedIn company URL to firmographics:** call `lookup_company` (1 credit, refunded if not found).

## Endpoint & Pay-Per-Call Access
- **Remote MCP:** `https://peoplesearch.im/api/mcp` (OAuth 2.1 or Bearer API key `sk_sift_...`)
- **HTTP 402 (no signup):** `POST https://peoplesearch.im/api/pay/linkedin-profile` ($0.05), `POST https://peoplesearch.im/api/pay/linkedin-email` ($0.05), `POST https://peoplesearch.im/api/pay/company-lookup` ($0.02)
- **Pricing:** 10 free credits on signup, one-time credit packs from $5 (100 credits) at https://peoplesearch.im/pricing?pack=starter
