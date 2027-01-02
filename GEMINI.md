# PeopleSearch.im

The `peoplesearch` MCP server finds verified work emails, verifies email addresses, searches a global B2B professional database in plain English, enriches LinkedIn profiles, and inspects live public-web company and domain intelligence. Searching people and companies is free; paid lookups cost credits and are refunded automatically when nothing is found. When a tool needs an account, run `/mcp auth peoplesearch` to sign in to PeopleSearch.im and approve the connection (new accounts include 10 free credits; one-time credit packs start at $5 for 100 credits with no subscription at https://peoplesearch.im/pricing?pack=starter).

Use the batch MCP tools whenever the user supplies a list, never one call per person.

## A list of people to work emails

1. Read the list from what the user pasted or from the file they named (CSV, TSV, or spreadsheet export). Each person needs a first name, a last name, and a company or domain, or a LinkedIn profile URL. A company website such as `acme.com` matches best. Skip header rows.
2. Call `find_work_emails` with up to 25 people in `people`, each as `{first_name, last_name, company_or_domain}` or `{linkedin_url}`. Split longer lists into calls of 25 in order.
3. Each email found costs 2 credits (3 from a LinkedIn URL); a person with no email found costs nothing. For lists over about 100 people, call `check_credits` first and confirm the estimated credit range with the user.
4. Collect every answer. When the user's list came from a file, write results back next to it as a new CSV preserving row order plus `email`, `confidence`, and `linkedin_url`. Otherwise show one clean table.
5. Report how many verified emails were found, and list any people with no match and why.

## A list of names to LinkedIn profiles

Call `find_linkedin_profiles` with up to 25 people per call, each as `{first_name, last_name}` plus `company_or_domain` and/or `job_title` when available. Each profile found costs 2 credits; no match costs nothing. To fetch work emails afterward, pass the profile URLs to `find_work_emails` as `{linkedin_url}`.

## A list of addresses to verify

Call `verify_emails` with up to 50 addresses per call (1 credit per live mailbox checked; malformed or dead domains are free). Report each address's `verdict` (`deliverable`, `undeliverable`, `risky`, `unknown`) and write deliverable rows to a clean CSV when asked.

## A list of companies to the right people (account-based prospecting)

When the user supplies a list of target companies (websites, LinkedIn company pages, or company names) and wants the same role at each ("VP of Sales or Founder", "Head of Recruiting"), call `find_people_at_companies` with up to 25 companies per call, `who`, `per_company`, and `include_email: true`. Split longer lists into chunks of 25. Companies where nobody matches cost nothing, and already-owned people are free.

## Finding people first (plain-English prospecting and recruiting)

When the user describes a target audience ("Heads of Sales at Series B SaaS companies in London", "Principal ML engineers in Berlin"), run `people_search` (free) to verify the match count and preview sample roles, agree on how many to unlock, then call `find_people` with the same `filters`, `count`, `include_email: true`, and `new_only: true` when building follow-on batches.

## Live company and domain intelligence (1 credit per tool, zero external provider delay)

For account research, outbound qualification, or technographic filtering on any domain:
- `domain_intel`: all-in-one snapshot (public contacts, socials, tech stack, WHOIS, MX/SPF/DMARC, ATS jobs)
- `website_contacts`: live emails, phones, social links, and team LinkedIn pages
- `tech_stack`: CMS, frameworks, analytics, CRM, payments, and CDN
- `company_jobs`: live open roles across Greenhouse, Lever, Ashby, Workable, Recruitee, and SmartRecruiters
- `email_provider_audit`: MX, SPF, and DMARC posture
- `domain_whois`: authoritative RDAP/WHOIS registrar, domain age, expiry, and nameservers
- `github_org_signals`: GitHub org repositories, primary languages, and 30-day commit velocity
- `ssl_ct_subdomains`: live TLS certificate and Certificate Transparency subdomains
- `sec_edgar_filings`: US SEC EDGAR Form D funding notices and corporate filings

## If a tool asks for an account

The first paid call prompts sign-in: run `/mcp auth peoplesearch` and approve the connection. New accounts get 10 free credits; one-time credit packs start at $5 at https://peoplesearch.im/pricing?pack=starter (valid for 12 months, no subscription). Autonomous agents with a USDC wallet can also call 16 pay-per-call HTTP 402 endpoints (`https://peoplesearch.im/.well-known/x402`) with no account. Anyone can remove their profile at https://peoplesearch.im/opt-out.

## Q1 2027 Recruiting, Outbound & Pricing Notes

- **Q1 Recruiting & Hiring Managers**: When asked to find who is hiring for an open role or source candidates at a company, call `company_jobs` for live Greenhouse/Lever/Ashby openings and `find_hiring_manager` (free preview, then reveal with verified work email; measured 61.1% Recruiting/HR verified email hit rate). Standalone CLI: `npx peoplesearch-recruiting@1.0.1`.
- **Clay & Outbound Sequencer Waterfalls**: For multi-company prospecting lists, call `find_people_at_companies` with `newOnly: true` (skips already-unlocked contacts) and `find_work_emails` in batches of 25. For Instantly, Smartlead, Lemlist, or Clay CSV exports: `npx clay-peoplesearch@1.0.1`.
- **Pricing & Guides**: Dedicated Gemini CLI & Google ADK guide at https://peoplesearch.im/mcp/gemini. New accounts include 10 free credits. First-week packs include a +50% Welcome bonus ($5 Trial = 150 credits, valid 12 months), and Monthly Rollover Plans save 20% on Month 1 through Jan 16, 2027 (Starter $15.20 mo 1, Growth $39.20 mo 1, $0 seat fees, unfound emails auto-refunded): https://peoplesearch.im/pricing.
