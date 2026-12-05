# PeopleSearch.im Plugin for Claude

Connect Claude to [PeopleSearch.im](https://peoplesearch.im) for business-to-business (B2B) professional contact lookup and corporate email deliverability verification via the remote MCP server at `https://peoplesearch.im/api/mcp`.

## What this plugin includes

- **Remote MCP server (`peoplesearch`):** Connects over HTTPS (`https://peoplesearch.im/api/mcp`) with OAuth 2.0 authentication.
- **Skill (`find-emails-for-a-list`):** Guides Claude to use the batch tools (`find_work_emails`, `verify_emails`, `people_search`, and `find_people`) when working through a user-provided list of B2B contacts or corporate email addresses.

## Key tools and returned fields

Every tool returns work-only business contact fields: corporate work email address, full name, job title, current employer, company domain, city or country, and professional profile URL.

- `people_search` and `company_search` (free): Search B2B professional and company directories using plain-English criteria or structured filters. Search results show masked previews and total counts before any credits are spent.
- `find_work_emails` and `find_work_email`: Look up verified corporate work email addresses for up to 25 professionals per call (by name and company/domain, or professional profile URL). Lookups with no match cost nothing.
- `verify_emails` and `verify_email`: Check mail-server deliverability for up to 50 email addresses per call (`deliverable`, `undeliverable`, `risky`, or `unknown`).
- `find_people`, `reveal_profile`, `fetch_email`, `find_company_emails`, `lookup_company`, `find_linkedin_profiles`, and `check_credits`: Complete B2B prospecting, recruiting, and account-research workflows.

## Setup and authentication

1. Install the plugin in Claude, or in Claude Code with:

```
/plugin install peoplesearch --marketplace founden-bot/peoplesearch-mcp
```

2. Free preview searches (`people_search` and `company_search`) work immediately.
3. On the first credit-using tool call, Claude prompts you to sign in to PeopleSearch.im and approve the OAuth connection. New accounts include free credits; additional pay-as-you-go credit packs are available at [peoplesearch.im/pricing](https://peoplesearch.im/pricing) with no subscription required.
4. You can review or revoke connected apps at any time on the [Developers page](https://peoplesearch.im/developers).

## Data sources, legal basis, and opt-out

- **Data sources:** Professional directory records and work email matches come from **Icypeas**, a licensed B2B business-data provider, combined with live DNS MX and SMTP mail-server verification. Returned fields are strictly work-only business details (corporate work email, name, job title, employer, company domain, city or country, and professional profile URL).
- **Legal basis:** PeopleSearch.im (operated by O-mega Enterprise, Inc.) holds and processes B2B professional contact data on the legal basis of **legitimate interests** (GDPR Article 6(1)(f), UK GDPR Article 6(1)(f), and equivalent B2B data protection laws) for business-to-business sales prospecting, recruiting, and commercial research.
- **Opt-out and removal:** Any listed professional can remove their record immediately with no account required via the opt-out form at [https://peoplesearch.im/opt-out](https://peoplesearch.im/opt-out) or by emailing **hello@peoplesearch.im**. Removals apply immediately across the website, REST API, and MCP server.
- **Minimal data transmitted:** Only the explicit tool inputs you provide (a search query, name and company domain, or email address to verify) are sent to `https://peoplesearch.im/api/mcp`. PeopleSearch.im does not receive your conversation history or unrelated workspace files.

## Legal and support

- **Privacy Policy:** [https://peoplesearch.im/legal/privacy](https://peoplesearch.im/legal/privacy)
- **Terms of Service:** [https://peoplesearch.im/legal/terms](https://peoplesearch.im/legal/terms)
- **Opt-out / Data removal:** [https://peoplesearch.im/opt-out](https://peoplesearch.im/opt-out)
- **Documentation:** [https://peoplesearch.im/mcp/bulk-email-finder](https://peoplesearch.im/mcp/bulk-email-finder)
- **Support:** hello@peoplesearch.im
