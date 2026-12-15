# PeopleSearch Plugin for Claude

Connect Claude to PeopleSearch for business-to-business (B2B) professional contact lookup and corporate email deliverability verification via the PeopleSearch remote MCP server.

## What this plugin includes

- **Remote MCP server (`peoplesearch`):** Connects over HTTPS with OAuth 2.0 authentication.
- **Skill (`find-emails-for-a-list`):** Guides Claude to use the batch tools (`find_work_emails`, `verify_emails`, `people_search`, and `find_people`) when working through a user-provided list of B2B contacts or corporate email addresses.

## Key tools and returned fields

Every tool returns work-only business contact fields: corporate work email address, full name, job title, current employer, company domain, city or country, and professional profile link.

- `people_search` and `company_search` (free): Search B2B professional and company directories using plain-English criteria or structured filters. Search results show masked previews and total counts before any credits are spent.
- `find_work_emails` and `find_work_email`: Look up verified corporate work email addresses for up to 25 professionals per call (by name and company or domain, or professional profile link). Lookups with no match cost nothing.
- `verify_emails` and `verify_email`: Check mail-server deliverability for up to 50 email addresses per call (`deliverable`, `undeliverable`, `risky`, or `unknown`).
- `find_people`, `reveal_profile`, `fetch_email`, `find_company_emails`, `lookup_company`, `find_linkedin_profiles`, and `check_credits`: Complete B2B prospecting, recruiting, and account-research workflows.

## Account access

1. You can preview a limited number of people and company searches (`people_search` and `company_search`) each day for free without signing in.
2. When you reach the preview limit or use a tool that costs credits, Claude asks you to sign in to PeopleSearch and approve the OAuth connection. New accounts include free credits. Additional credit packs are available on the PeopleSearch pricing page without a subscription.
3. You can review or revoke Claude’s access at any time in your PeopleSearch developer settings.

## Data sources, legal basis, and opt-out

- **Data sources:** Professional directory records and work email matches come from **Icypeas**, a licensed B2B business-data provider, combined with live DNS MX and SMTP mail-server verification. Returned fields are strictly work-only business details (corporate work email, name, job title, employer, company domain, city or country, and professional profile link).
- **Legal basis:** PeopleSearch (operated by O-mega Enterprise, Inc.) holds and processes B2B professional contact data on the legal basis of **legitimate interests** (GDPR Article 6(1)(f), UK GDPR Article 6(1)(f), and equivalent B2B data protection laws) for business-to-business sales prospecting, recruiting, and commercial research.
- **Opt-out and removal:** Any listed professional can remove their record immediately with no account required via the opt-out form on the PeopleSearch website or by contacting PeopleSearch support. Removals apply immediately across the website, REST API, and MCP server.
- **Minimal data transmitted:** Only the explicit tool inputs you provide (a search query, name and company domain, or email address to verify) are sent to the PeopleSearch MCP server. PeopleSearch does not receive your conversation history or unrelated workspace files.

## Legal and support

The Privacy Policy, Terms of Service, Opt-out page, documentation, and support contact are published on the PeopleSearch website.
