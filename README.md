<img src="assets/logo-400.png" alt="PeopleSearch.im" width="80" height="80">

# PeopleSearch.im MCP server

Give your AI agent [PeopleSearch.im](https://peoplesearch.im/mcp?utm_source=github&utm_medium=readme&utm_campaign=mcp-repo):
search a global professional database in plain English, reveal full profiles, and fetch verified
professional (work) emails for one person or a whole list (paste a lead list, a candidate list or a CRM
export into the chat and `find_work_emails` answers up to 25 people per call), plus email verification
(one address or a list of 50 with `verify_emails`),
reverse email lookup, LinkedIn lookups, and company lookups. Searching is free; lookups are refunded
automatically when nothing is found.

Listed in the [Official MCP Registry](https://registry.modelcontextprotocol.io) as `im.peoplesearch/email-finder`, the [Claude Plugin Directory](https://claude.ai/plugins/id/2b4a1146-dc3a-4763-9255-5293552d882d%40anthropic-plugin-directory?via=directory), the [Gemini CLI Extensions Gallery](https://geminicli.com/extensions/), [LobeHub MCP](https://lobehub.com/mcp/founden-bot-peoplesearch-mcp), and [Glama](https://glama.ai/mcp/servers/founden-bot/peoplesearch-mcp).

[![PeopleSearch.im MCP server](https://glama.ai/mcp/servers/founden-bot/peoplesearch-mcp/badge.svg)](https://glama.ai/mcp/servers/founden-bot/peoplesearch-mcp)
[![skills.sh](https://skills.sh/b/founden-bot/peoplesearch-mcp)](https://skills.sh/founden-bot/peoplesearch-mcp)

Browse all 28 tools, check the server quality score, or test the server online using [MCP Inspector](https://glama.ai/mcp/inspector) from the [Glama MCP server listing](https://glama.ai/mcp/servers/founden-bot/peoplesearch-mcp).

## Connect (remote server, recommended)

No install. The server runs at:

```
https://peoplesearch.im/api/mcp
```

Searching people and companies works without an account a few times a day. When your assistant needs a
tool that spends credits, it asks you to sign in and approve the connection (OAuth), with no API key to
copy. Your first search is free, then one-time credit packs from $5 to $499 Volume Team (19,000 credits, valid for 12 months, optional threshold Auto-Top-Up on $19 to $499) or monthly rollover
plans from $19/mo (unused credits roll over for up to 12 months, cancel anytime).

**Claude (Web, Desktop & Claude Code):** install the verified [PeopleSearch plugin](https://claude.ai/plugins/id/2b4a1146-dc3a-4763-9255-5293552d882d%40anthropic-plugin-directory?via=directory) from the Claude Plugin Directory, or add `https://peoplesearch.im/api/mcp` under Settings > Connectors.

**Perplexity (Desktop, Comet & Agent API):** add `https://peoplesearch.im/api/mcp` as a Custom MCP Connector (Streamable HTTP) in Settings > Connectors or your Perplexity Project Connectors, with OAuth or `Authorization: Bearer sk_sift_...`.

**Gemini CLI:** install the official extension listed in the [Gemini CLI Extensions Gallery](https://geminicli.com/extensions/), which adds all 28 MCP tools and batch instructions:

```bash
gemini extensions install https://github.com/founden-bot/peoplesearch-mcp
```

Then run `/mcp auth peoplesearch` once to sign in when a tool asks for an account.

**ChatGPT:** install the PeopleSearch.im app from ChatGPT's app directory, or add the URL above as a custom connector (choose OAuth).

**Claude Code:** install the plugin, which adds the server and a skill for working through a whole list of people or addresses (a CSV, a CRM export, pasted rows):

```bash
/plugin install peoplesearch --marketplace founden-bot/peoplesearch-mcp
```

**Codex CLI:**

```bash
codex mcp add peoplesearch --url https://peoplesearch.im/api/mcp
```

**Agent Skills (Claude Code, Cursor, Codex, Windsurf, Cline, Gemini CLI):** install all five skills (`people-search`, `work-email-finder`, `find-emails-for-a-list`, `linkedin-profile-enrichment`, `company-domain-intelligence`) in one command:

```bash
npx skills add founden-bot/peoplesearch-mcp
```

or add the server alone:

```bash
claude mcp add --transport http peoplesearch https://peoplesearch.im/api/mcp
```

**Cursor** (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "peoplesearch": {
      "url": "https://peoplesearch.im/api/mcp"
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "peoplesearch": {
      "type": "http",
      "url": "https://peoplesearch.im/api/mcp"
    }
  }
}
```

### Prefer an API key? (Windsurf, scripts, clients without OAuth)

Create a key (`sk_sift_...`) on the
[developer page](https://peoplesearch.im/developers?utm_source=github&utm_medium=readme&utm_campaign=mcp-repo)
and send it as a Bearer header:

```bash
claude mcp add --transport http peoplesearch https://peoplesearch.im/api/mcp \
  --header "Authorization: Bearer sk_sift_..."
```

```json
{
  "mcpServers": {
    "peoplesearch": {
      "serverUrl": "https://peoplesearch.im/api/mcp",
      "headers": { "Authorization": "Bearer sk_sift_..." }
    }
  }
}
```

## Connect (local stdio bridge)

For clients that only speak stdio, this repository is a zero-dependency bridge (`index.mjs`, Node 18+, on npm as
[`peoplesearch-mcp`](https://www.npmjs.com/package/peoplesearch-mcp)). It
speaks MCP over stdio and forwards each tool call to the PeopleSearch.im REST API with your API key:

```json
{
  "mcpServers": {
    "peoplesearch": {
      "command": "npx",
      "args": ["-y", "peoplesearch-mcp"],
      "env": { "PEOPLESEARCH_API_KEY": "sk_sift_..." }
    }
  }
}
```

Agents setting this up for a user (Cline and the like): see [llms-install.md](llms-install.md).

Or clone the repository and run `node index.mjs` with `PEOPLESEARCH_API_KEY` set.
`PEOPLESEARCH_BASE_URL` optionally overrides the API base (default `https://peoplesearch.im`).

## Tools

| Tool | What it does | Cost |
| --- | --- | --- |
| `people_search` | Search people in plain English or with exact filters (masked previews and the true total) | free |
| `company_search` | Search companies by description, website or name | free |
| `check_credits` | Your credit balance | free |
| `reveal_profile` | Unlock one person from a search result | 1 credit (+1 for the email) |
| `find_people` | Search and unlock a batch of people in one charge (supports `new_only: true` for recurring lists) | 1 credit per person unlocked |
| `find_people_at_companies` | Find the same role across up to 25 target companies in one call, with optional verified work emails | 1 credit per new person (+1 per email found; misses free) |
| `find_hiring_manager` | Identify the most likely hiring manager for an open job posting, with confidence and outreach draft | free preview |
| `fetch_email` | Verified work email for an unlocked person | 1 credit (refunded if none) |
| `find_work_email` | A named person's verified work email from their name and company | 2 credits (refunded if none) |
| `find_work_emails` | Verified work emails for a list of up to 25 people (names and companies, or LinkedIn URLs) in one call | 2 credits per email found (3 from a LinkedIn URL); none found costs nothing |
| `find_email_from_linkedin` | The verified work email behind a LinkedIn profile URL | 3 credits (refunded if none) |
| `verify_emails` | Check a list of up to 50 addresses in one call | 1 credit per live mailbox checked (free for malformed or no-mail domains) |
| `verify_email` | Check whether an address exists and is safe to send to | 1 credit per live mailbox check |
| `find_company_emails` | Role-based addresses (sales@, support@...) for a company | 2 credits (refunded if none) |
| `find_linkedin_profile` | A person's LinkedIn URL from their name | 2 credits (refunded if no match) |
| `find_linkedin_profiles` | LinkedIn profiles for a list of up to 25 names (with companies or job titles where known) in one call | 2 credits per profile found; no match costs nothing |
| `lookup_linkedin_profile` | Structured data from a LinkedIn profile URL | 2 credits (refunded if none) |
| `lookup_company` | Firmographics from a LinkedIn company URL | 1 credit (refunded if none) |
| `reverse_email_lookup` | The person behind a professional email | 13 credits (refunded if no match) |
| `domain_intel` | All-in-one live public-web domain intelligence (contacts, socials, tech stack, WHOIS, DNS, ATS jobs) | 1 credit (refunded if unreachable) |
| `domain_whois` | Authoritative RDAP/WHOIS registrar, domain age, expiry, nameservers | 1 credit (refunded if unregistered) |
| `website_contacts` | Live public emails, phones, socials, and team LinkedIn links | 1 credit (refunded if none found) |
| `tech_stack` | Detect CMS, frameworks, analytics, CRM, payments, and CDN | 1 credit (refunded if none found) |
| `email_provider_audit` | Inspect MX, SPF, and DMARC security posture | 1 credit |
| `company_jobs` | Find live open ATS job postings (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters) | 1 credit (refunded if none found) |
| `ssl_ct_subdomains` | Live TLS certificate and Certificate Transparency subdomains | 1 credit (refunded if unreachable) |
| `github_org_signals` | GitHub org repos, primary languages, followers, and 30-day velocity | 1 credit (refunded if not found) |
| `sec_edgar_filings` | US SEC EDGAR Form D funding notices and corporate filings | 1 credit (refunded if none found) |

## Prompts

Ready-made requests the server offers beside its tools (in Claude, under PeopleSearch.im in the + menu; in Claude Desktop and Claude Code, as slash commands; the stdio bridge passes them through too):

| Prompt | What you paste | What you get |
| --- | --- | --- |
| `find_emails_for_list` | People, one a line: name and company, or a LinkedIn URL | A table of their verified work emails |
| `build_lead_list` | Who you want, in plain English | A lead list with LinkedIn profiles and work emails |
| `contacts_at_companies` | Companies, one a line: website, LinkedIn page or name, and who you want at each | The founder, head of sales or any role you name at each company, with work emails; each company is checked free before anyone is unlocked |

The same company-list job runs on the website without code: [peoplesearch.im/tools/company-list](https://peoplesearch.im/tools/company-list).

- `source_candidates_recruiting`: Source passive candidates for an open role with LinkedIn profiles and verified work emails (independent recruiters and search firms).
- `find_research_experts`: Find current or former operators and executives for market research, journalism, or VC/PE diligence interviews.

## High-Volume Packs ($5 to $499), Auto-Top-Up & Teams

- **One-time prepaid packs (valid for 12 months, $0 seat fees):** Trial **$5** (100 cr; 150 cr with week-1 +50% Welcome bonus), Starter **$19** (500 cr), Scale **$50** (1,800 cr), Agency **$150** (5,600 cr), Enterprise Bulk **$299** (11,000 cr), and Volume Team **$499** (19,000 cr, $0.026/cr).
- **Threshold Auto-Top-Up:** Opt in on any $19 to $499 pack so your balance refills automatically at 50 credits (configurable threshold 5 to 10,000 cr and monthly cap up to $20,000/mo, off anytime).
- **Verified-only CSV deliverability & zero duplicate spend:** Separate mail-server-confirmed (`Verified`) addresses from uncertain rows, refund unfound emails automatically, skip previously unlocked people (`newOnly` / `new_only`), and download instant Stripe PDF team invoices.
- **Built for recruiters, outbound sales teams, researchers, and AI-agent developers:** Estimate shared team credit pools at <https://peoplesearch.im/teams?utm_source=github&utm_medium=readme>, or read the [2027 pay-as-you-go contact lookup guide](https://peoplesearch.im/blog/pay-as-you-go-b2b-contact-lookup-without-annual-contracts-2027?utm_source=github&utm_medium=readme).

## Data sources, legal basis, and opt-out

- **Data sources:** Professional directory data comes from **Icypeas**, a licensed B2B data provider, paired with live DNS MX and SMTP mail-server verification. Returned fields are strictly work-only business details (corporate work email address, name, job title, employer, company domain, city or country, and professional profile URL). A lookup with no match is refunded automatically.
- **Legal basis:** PeopleSearch.im (operated by O-mega Enterprise, Inc.) processes B2B professional contact data on the legal basis of **legitimate interests** (GDPR Article 6(1)(f), UK GDPR Article 6(1)(f), and equivalent B2B data protection laws) for sales prospecting, recruiting, and commercial research.
- **Opt-out and removal:** Any listed person can request immediate removal with no account required at <https://peoplesearch.im/opt-out> or by emailing `hello@peoplesearch.im`. Removals take effect immediately across the website, REST API, and MCP server.

## Pay per call without an account (x402 & MPP)

Autonomous agents and scripts can call PeopleSearch.im per request with no signup or API key over HTTP 402 using **x402 (USDC on Base)** or **MPP (USDC.e on Tempo, gasless Stripe hosted fee payer)**. An unpaid `POST` answers `402` with both payment rails; pay and retry the request. Invalid parameters return `400` before any charge.

| Endpoint | What it does | Price |
| --- | --- | --- |
| `POST https://peoplesearch.im/api/pay/people-search` | Plain-English or filtered B2B people search (up to 5 full profiles) | $0.03 |
| `POST https://peoplesearch.im/api/pay/work-email` | Find and SMTP-verify a work email from name and company | $0.03 |
| `POST https://peoplesearch.im/api/pay/linkedin-email` | Verified work email from a LinkedIn profile URL | $0.05 |
| `POST https://peoplesearch.im/api/pay/linkedin-profile` | Find or enrich a structured LinkedIn profile | $0.05 |
| `POST https://peoplesearch.im/api/pay/company-lookup` | Firmographics from a LinkedIn company URL | $0.02 |
| `POST https://peoplesearch.im/api/pay/email-verify` | Live email deliverability verification | $0.02 |
| `POST https://peoplesearch.im/api/pay/company-intel` | All-in-one live company domain intelligence (contacts, tech, WHOIS, DNS, ATS jobs) | $0.02 |
| `POST https://peoplesearch.im/api/pay/website-contacts` | Extract public website emails, phones, and socials | $0.01 |
| `POST https://peoplesearch.im/api/pay/tech-stack` | Detect website tech stack and infrastructure | $0.01 |
| `POST https://peoplesearch.im/api/pay/company-jobs` | Find live open ATS job postings | $0.01 |
| `POST https://peoplesearch.im/api/pay/github-signals` | Inspect GitHub organization engineering signals | $0.01 |
| `POST https://peoplesearch.im/api/pay/ssl-ct` | Inspect SSL certificate and CT log subdomains | $0.01 |
| `POST https://peoplesearch.im/api/pay/domain-whois` | Authoritative RDAP/WHOIS registrar, domain age, expiry, and nameservers | $0.01 |
| `POST https://peoplesearch.im/api/pay/email-provider` | Live MX, SPF, and DMARC security posture audit | $0.01 |
| `POST https://peoplesearch.im/api/pay/impressum-lookup` | DACH/EU legal Impressum contact and company registry extraction | $0.01 |
| `POST https://peoplesearch.im/api/pay/sec-edgar-filings` | US SEC EDGAR Form D funding notices and corporate filings | $0.01 |

Discovery: `https://peoplesearch.im/.well-known/x402` and `https://peoplesearch.im/openapi.json` (includes `x-payment-info` and Bazaar schemas). Independently benchmarked at **92/100 accuracy** by Datacircle (#1 among plain-English people search APIs).

## Links

- MCP setup guide: <https://peoplesearch.im/mcp?utm_source=github&utm_medium=readme&utm_campaign=mcp-repo>
- Developer docs, API keys, and x402/MPP: <https://peoplesearch.im/developers?utm_source=github&utm_medium=readme&utm_campaign=mcp-repo>
- Pricing: <https://peoplesearch.im/pricing?utm_source=github&utm_medium=readme&utm_campaign=mcp-repo>
- Privacy Policy: <https://peoplesearch.im/legal/privacy>
- Terms of Service: <https://peoplesearch.im/legal/terms>
- Opt-out / Data removal: <https://peoplesearch.im/opt-out>
- OpenAPI spec: <https://peoplesearch.im/openapi.json>
- x402 discovery: <https://peoplesearch.im/.well-known/x402>

## License

[MIT](LICENSE)
