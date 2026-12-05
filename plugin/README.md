# PeopleSearch.im Plugin for Claude

Connect Claude to [PeopleSearch.im](https://peoplesearch.im) for business-to-business (B2B) professional contact lookup and email deliverability verification via the remote MCP server at `https://peoplesearch.im/api/mcp`.

## What this plugin includes

- **Remote MCP server (`peoplesearch`):** Connects over HTTPS (`https://peoplesearch.im/api/mcp`) with OAuth 2.0 authentication.
- **Skill (`find-emails-for-a-list`):** Guides Claude to use the batch tools (`find_work_emails`, `verify_emails`, `people_search`, and `find_people`) when working through a user-provided list of professionals or email addresses.

## Key tools

- `people_search` and `company_search` (free): Search licensed B2B professional and company directories using plain-English descriptions or structured filters. Search results show masked previews and total counts before any credits are spent.
- `find_work_emails` and `find_work_email`: Look up verified corporate (work) email addresses for a user-supplied list of up to 25 people per call (by name and company/domain, or professional profile URL). Lookups with no match cost nothing.
- `verify_emails` and `verify_email`: Check deliverability for up to 50 email addresses per call (deliverable, undeliverable, risky, or unknown).
- `find_people`, `reveal_profile`, `fetch_email`, `find_company_emails`, `lookup_company`, `find_linkedin_profiles`, and `check_credits`: Complete B2B prospecting, recruiting, and account-research workflows.

## Setup and authentication

1. Install the plugin in Claude, or in Claude Code with:

```
/plugin install peoplesearch --marketplace founden-bot/peoplesearch-mcp
```

2. Free preview searches (`people_search` and `company_search`) work immediately.
3. On the first credit-using tool call, Claude prompts you to sign in to PeopleSearch.im and approve the OAuth connection. New accounts include free credits; additional pay-as-you-go credit packs are available at [peoplesearch.im/pricing](https://peoplesearch.im/pricing) with no subscription required.
4. You can review or revoke connected apps at any time on the [Developers page](https://peoplesearch.im/developers).

## Data handling, privacy, and compliance

- **Business contact data only:** PeopleSearch.im is built strictly for B2B professional use (sales outreach, recruiting, and business research). Data comes from licensed B2B data provider Icypeas. We do not scrape websites, and we never return personal email addresses, home addresses, phone numbers, or sensitive consumer data.
- **Minimal data transmitted:** Only the explicit tool inputs you provide (such as a search query, a name and company domain, or an email address to verify) are sent to `https://peoplesearch.im/api/mcp`. PeopleSearch.im never receives your chat history, conversation context, or unrelated local files.
- **Immediate opt-out:** Any professional can remove their profile from PeopleSearch.im at any time with no account required at [peoplesearch.im/opt-out](https://peoplesearch.im/opt-out). Removals take effect immediately across the website, API, and MCP server.

## Legal and support

- **Privacy Policy:** [https://peoplesearch.im/legal/privacy](https://peoplesearch.im/legal/privacy)
- **Terms of Service:** [https://peoplesearch.im/legal/terms](https://peoplesearch.im/legal/terms)
- **Opt-out / Data removal:** [https://peoplesearch.im/opt-out](https://peoplesearch.im/opt-out)
- **Documentation:** [https://peoplesearch.im/mcp/bulk-email-finder](https://peoplesearch.im/mcp/bulk-email-finder)
- **Support:** hello@peoplesearch.im
