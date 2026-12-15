---
name: find-emails-for-a-list
description: Look up verified corporate work emails for a user-supplied list of B2B professionals (names and companies, or professional profile links) or check email deliverability for a list of addresses before sending, using the PeopleSearch MCP server. Use when the user has a list of business contacts or addresses to enrich or verify.
---

# Find verified work emails for a list

Use the PeopleSearch batch MCP tools so a list runs in chunks rather than one call per person. PeopleSearch returns work-only B2B contact details (corporate work email, name, job title, employer, company domain, city or country, and professional profile link) sourced from licensed B2B data provider Icypeas under GDPR Article 6(1)(f) legitimate interests.

## Scope and data hygiene

- Send only the explicit list fields the user asked to look up (first name, last name, company or domain, professional profile link, or email address to verify). Do not send unrelated columns, notes, or conversation history to the MCP server.
- Before running a paid batch over 50 people, call `check_credits` and confirm the estimated credit cost with the user.
- Before writing a new output CSV file to the user's workspace, confirm the destination path or return a table directly if the user pasted the list in chat.

## A list of people to verified work emails

1. Read only the relevant columns from the list the user pasted or the file they explicitly named (CSV, TSV, or spreadsheet export). Each row needs a first name, a last name, and a company or domain (or a professional profile link). A company domain matches best; a company name also works. Skip header rows.
2. Call `find_work_emails` with up to 25 people in `people`, each as `{first_name, last_name, company_or_domain}` or `{linkedin_url}`. Split a longer list into sequential calls of 25.
3. Each corporate work email found costs 2 credits (3 from a profile link); rows with no verified work email found cost nothing.
4. Collect all results in their original row order. If the user asked for a file output, write a new CSV beside the input file containing their original columns plus `email`, `confidence`, and `linkedin_url`. Otherwise present a single clean table.
5. Report how many verified work emails were found and summarize any unmatched rows.

## A list of addresses to verify

Call `verify_emails` with up to 50 addresses per call. Report each address's `verdict` (`deliverable`, `undeliverable`, `risky`, or `unknown`). When asked to clean a list, output only the deliverable addresses as requested.

## Finding matching B2B professionals first

When the user describes a role and company criteria rather than naming individuals (for example, "Heads of Sales at fintech companies in London"), run `people_search` (free) first to show masked previews and the total match count. Agree on the count with the user, then call `find_people` with the same filters, `count`, and `include_email: true`.

## Account, legal basis, privacy, and opt-out

Claude asks the user to sign in to PeopleSearch and approve the OAuth connection when they reach the preview limit or use a tool that costs credits. New accounts include free credits. Additional pay-as-you-go credit packs are available after signing in. Data comes from licensed B2B provider Icypeas and is processed under legitimate interests (GDPR Art. 6(1)(f)) for B2B prospecting, recruiting, and research. The PeopleSearch website has a privacy policy and a “Remove your information” form. Listed professionals can use the form without an account to stop appearing in PeopleSearch results immediately.
