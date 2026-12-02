# PeopleSearch.im

The `peoplesearch` MCP server finds verified work emails, checks email addresses and searches a global professional database in plain English. Searching people and companies is free; email lookups cost credits and come back when nothing is found. When a tool needs an account, run `/mcp auth peoplesearch` to sign in to PeopleSearch.im and approve the connection (new accounts get free credits, more come in one-time packs at https://peoplesearch.im/pricing).

Use the PeopleSearch.im MCP tools that take a whole list in one call, never one call per person.

## A list of people to work emails

1. Read the list from what the user pasted or from the file they named (CSV, TSV, a spreadsheet export). Each person needs a first name, a last name and a company, or a LinkedIn profile URL. A company website such as acme.com matches best; a company name also works. Skip a header row.
2. Call `find_work_emails` with up to 25 people in `people`, each as `{first_name, last_name, company_or_domain}` or `{linkedin_url}`. Split a longer list into calls of 25, in order.
3. Each email found costs 2 credits (3 from a LinkedIn URL); a person with no email found costs nothing. For a list over about 100 people, call `check_credits` first and tell the user what the list may cost.
4. Collect every answer. When the user's list came from a file, write the results back next to it as a new CSV with the columns they had plus `email`, `confidence` and `linkedin_url`, and keep the rows in their original order. Otherwise show one table.
5. Say how many emails were found, and list the people with no email found and why.

## A list of names to LinkedIn profiles

Call `find_linkedin_profiles` with up to 25 people per call, each as `{first_name, last_name}` plus `company_or_domain` and/or `job_title` when the list has them. Each profile found costs 2 credits; no match costs nothing. A row answered as a name several people share needs their company or job title: ask the user for it and call again with just those rows. To then get their work emails, pass the profile URLs to `find_work_emails` as `{linkedin_url}`.

## A list of addresses to check

Call `verify_emails` with up to 50 addresses per call. Report each address's `verdict` (deliverable, undeliverable, risky, unknown) and, when asked to clean a list, write the deliverable ones to a new file.

## Finding the people first

When the user describes people rather than naming them ("Heads of Sales at fintechs in London"), run `people_search` (free) to show how many match, agree on a number, then call `find_people` with the same filters, a `count` and `include_email: true`.

## If a tool asks for an account

The first paid call asks the user to sign in: run `/mcp auth peoplesearch` and approve the connection. New accounts get free credits; more come in one-time packs at https://peoplesearch.im/pricing. Anyone can remove their profile at https://peoplesearch.im/opt-out.
