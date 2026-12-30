#!/usr/bin/env node
/**
 * peoplesearch-mcp: a local (stdio) Model Context Protocol server for PeopleSearch.im.
 *
 * A zero-dependency bridge: it speaks MCP over stdio to your client (Claude Desktop, Cursor, …) and
 * forwards each tool call to the PeopleSearch.im REST API using your API key, so an agent can search
 * people and companies, reveal profiles, and fetch verified professional emails, billed to your credits.
 *
 * There is nothing to build: `npx peoplesearch-mcp` runs this file directly on Node 18+ (global fetch).
 *
 * Config:
 *   PEOPLESEARCH_API_KEY   required. Your key (sk_sift_…) from https://peoplesearch.im/developers
 *   PEOPLESEARCH_BASE_URL  optional. Defaults to https://peoplesearch.im
 *
 * Most users of a REMOTE MCP client should instead point straight at https://peoplesearch.im/api/mcp
 * (see /developers). This package exists for stdio-only clients and for the Official MCP Registry.
 */

import { createInterface } from "node:readline";

const BASE = (process.env.PEOPLESEARCH_BASE_URL || "https://peoplesearch.im").replace(/\/+$/, "");
const API_KEY = process.env.PEOPLESEARCH_API_KEY || "";
const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const S = (props, required, additional = false) => ({ type: "object", properties: props, required, additionalProperties: additional });
const str = (description) => ({ type: "string", description });

/** Each tool maps its MCP arguments to a PeopleSearch.im REST call. */
const TOOLS = [
  { name: "people_search", title: "Search people",
    description: "Search a global professional database in plain English or exact filters and get masked previews plus the true total. Free; spends no credits (set pay_past_free=true to pay 1 credit per search past your free allowance, only when somebody matches). Each result has a `token` for reveal_profile.",
    inputSchema: S({ query: str("Who you are looking for, in plain English."), filters: { type: "object", description: "Optional exact filters (job_titles, companies, locations, industries, company_size_min, company_size_max)." }, limit: { type: "integer", minimum: 1, maximum: 25, description: "1-25, default 10." }, pay_past_free: { type: "boolean", description: "Once free searches are used, pay 1 credit per matching search instead of stopping at spend_limit." } }, []),
    rest: (a) => ({ method: "POST", path: "/api/v1/search", body: { ...(a.query ? { query: a.query } : {}), ...(a.filters ? { filters: a.filters } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(a.pay_past_free !== undefined ? { payPastFree: a.pay_past_free === true } : {}) } }) },
  { name: "reveal_profile", title: "Reveal a person",
    description: "Unlock one person from a people_search result by `token`. 1 credit. Set include_email to also fetch their verified work email (a second credit, refunded if none). Idempotent.",
    inputSchema: S({ token: str("A person's token from people_search."), include_email: { type: "boolean", description: "Also fetch the verified work email." } }, ["token"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/reveal", body: { token: a.token, ...(a.include_email !== undefined ? { withEmail: a.include_email === true } : {}) } }) },
  { name: "find_people", title: "Find & unlock a batch of people",
    description: "Re-run a search and unlock up to `count` full profiles in one atomic charge (1 credit each; already-owned are free). Set include_email=true to also look up verified work emails (+1 credit each, misses refunded). Set new_only=true to skip people already unlocked on your account.",
    inputSchema: S({ query: str("Who you want, in plain English."), filters: { type: "object", description: "Optional exact filters (job_titles, companies, locations, industries)." }, count: { type: "integer", minimum: 1, maximum: 100, description: "1-100, default 25." }, include_email: { type: "boolean", description: "Also look up verified work emails (+1 credit per found email, misses refunded)." }, new_only: { type: "boolean", description: "Skip people already unlocked on this account so recurring runs return only new contacts." } }, []),
    rest: (a) => ({ method: "POST", path: "/api/v1/deliver", body: { ...(a.query ? { query: a.query } : {}), ...(a.filters ? { filters: a.filters } : {}), count: a.count || 25, ...(a.include_email !== undefined ? { withEmail: a.include_email === true } : {}), ...(a.new_only !== undefined ? { newOnly: a.new_only === true } : {}) } }) },
  { name: "find_people_at_companies", title: "Find the same people at a list of companies",
    description: "Find the same role across up to 25 companies in one call (a target account list, CRM export, or prospecting sheet). Give each company as a website (acme.com), LinkedIn company URL, or name, plus `who` in plain words ('VP of Sales or Founder') or `filters`. 1 credit per new person (+1 per verified work email found, misses refunded); companies with nobody matching are free, and already-owned people are free.",
    inputSchema: S({
      companies: { type: "array", minItems: 1, maxItems: 25, items: { type: "string" }, description: "1-25 companies: each a website (acme.com), LinkedIn company page, or company name." },
      who: str("Who to find at each company, in plain words (e.g. 'Head of Sales or Founder'). Optional when `filters` is given."),
      filters: { type: "object", description: "Optional exact filters in place of `who` (e.g. {\"job_titles\": [\"CEO\", \"VP of Sales\"]})." },
      per_company: { type: "integer", minimum: 1, maximum: 10, description: "Max people to unlock per company, 1-10 (default 2)." },
      include_email: { type: "boolean", description: "Also look up each person's verified work email (+1 credit per found email, misses refunded)." },
    }, ["companies"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/companies/people", body: { companies: a.companies, ...(a.who ? { who: a.who } : {}), ...(a.filters ? { filters: a.filters } : {}), ...(a.per_company ? { perCompany: a.per_company } : {}), ...(a.include_email !== undefined ? { withEmail: a.include_email === true } : {}) } }) },
  { name: "find_hiring_manager", title: "Find who is hiring for a job",
    description: "Identify the most likely hiring manager for an open role at an employer, with reasoning, confidence (`named`, `likely`, or `guess`), alternate contacts, and a first outreach draft. Free preview (returns a `token` for reveal_profile).",
    inputSchema: S({
      job: str("Job title as posted (e.g. 'Founding SDR')."),
      company: str("Employer name from the posting."),
      posting_url: str("Public URL of the job posting, if available."),
      place: str("Job location (e.g. 'Berlin')."),
      company_website: str("Employer website domain when the name is common."),
    }, []),
    rest: (a) => ({ method: "POST", path: "/api/v1/hiring-manager", body: { ...(a.job ? { job: a.job } : {}), ...(a.company ? { company: a.company } : {}), ...(a.posting_url ? { post: a.posting_url } : {}), ...(a.place ? { place: a.place } : {}), ...(a.company_website ? { site: a.company_website } : {}) } }) },
  { name: "fetch_email", title: "Fetch a verified work email",
    description: "Look up the verified professional email for a person id from find_people/reveal_profile. 1 credit, refunded if none is found. May return emailStatus 'searching'; call again (no extra charge) to collect it.",
    inputSchema: S({ profile_id: str("A person's id from find_people or reveal_profile.") }, ["profile_id"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/email", body: { id: a.profile_id } }) },
  { name: "find_work_email", title: "Find a person's work email",
    description: "Find and verify the professional (work) email of a person you can name: first name, last name and their company (its domain is most exact). 2 credits, refunded if no email is found.",
    inputSchema: S({ first_name: str("First name."), last_name: str("Last name."), company_or_domain: str("The company's domain (most exact, e.g. stripe.com) or its name."), domain_or_company: str("Alias for company_or_domain.") }, ["first_name", "last_name"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "work-email-finder", input: { firstname: a.first_name, lastname: a.last_name, domainOrCompany: a.company_or_domain || a.domain_or_company || "" } } }) },
  { name: "find_work_emails", title: "Find work emails for a list of people",
    description: "Find and verify the work emails of a whole list of people in one call (a lead list, candidates, attendees, a CRM export): up to 25 people, each as first name, last name and company (its domain is most exact) or as their LinkedIn profile URL. Answers every person in the order given with their email and confidence, or why none was found. 2 credits per email found by name, 3 from a LinkedIn URL; people with no email found cost nothing, and a person listed twice is looked up once.",
    inputSchema: S({ people: { type: "array", minItems: 1, maxItems: 25, description: "1-25 people, each {first_name, last_name, company_or_domain} or {linkedin_url}.",
      items: S({ first_name: str("First name (a full name also works when last_name is empty)."), last_name: str("Last name."), company_or_domain: str("The company's domain (most exact, e.g. stripe.com) or its name."), linkedin_url: str("Their LinkedIn profile URL, instead of name and company.") }, []) } }, ["people"]),
    // Run by the remote server's own tool (one implementation: the same lookups, charges and refunds as find_work_email).
    remote: true },
  { name: "verify_emails", title: "Verify a list of email addresses",
    description: "Check up to 50 email addresses in one call before sending (format, the domain's mail servers, then the mailbox itself, without sending). Answers every address in order with verdict (deliverable, undeliverable, risky, unknown) and reason. 1 credit per live mailbox check; malformed addresses and domains that take no email are free, and a repeat is checked once.",
    inputSchema: S({ emails: { type: "array", minItems: 1, maxItems: 50, items: { type: "string" }, description: "1-50 email addresses." } }, ["emails"]),
    remote: true },
  { name: "verify_email", title: "Verify an email address",
    description: "Check whether an email exists and is safe to send to, without sending. 1 credit per live mailbox check.",
    inputSchema: S({ email: str("The email to verify.") }, ["email"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "email-verifier", input: { email: a.email } } }) },
  { name: "find_company_emails", title: "Find a company's emails",
    description: "Return role-based email addresses for a company domain or name. 2 credits, refunded if none found.",
    inputSchema: S({ domain_or_company: str("A company domain (preferred) or name.") }, ["domain_or_company"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "email-finder", input: { domainOrCompany: a.domain_or_company } } }) },
  { name: "reverse_email_lookup", title: "Reverse email lookup",
    description: "Turn a professional email into the person behind it and their LinkedIn profile. 13 credits (the most expensive lookup), refunded if no match.",
    inputSchema: S({ email: str("The email to identify.") }, ["email"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "reverse-email-lookup", input: { email: a.email } } }) },
  { name: "find_linkedin_profiles", title: "Find LinkedIn profiles for a list of people",
    description: "Find the LinkedIn profiles of a whole list of named people in one call: up to 25 people, each with first and last name plus their company (name or website) and/or job title when known. Answers every person in the order given with their profile URL, current title, company and location, or why none was found (a name several people share needs their company or job title). 2 credits per profile found; no confident match costs nothing, and a person listed twice is looked up once.",
    inputSchema: S({ people: { type: "array", minItems: 1, maxItems: 25, description: "1-25 people, each {first_name, last_name} with company_or_domain and/or job_title when known.",
      items: S({ first_name: str("First name (a full name also works when last_name is empty)."), last_name: str("Last name."), company_or_domain: str("Their company's name or website."), job_title: str("Their job title, which tells apart people who share a name.") }, []) } }, ["people"]),
    remote: true },
  { name: "find_linkedin_profile", title: "Find a LinkedIn profile",
    description: "Find a person's LinkedIn URL from their name; add company/domain or job_title to disambiguate. 2 credits, refunded if no confident match.",
    inputSchema: S({ first_name: str("First name."), last_name: str("Last name."), company_or_domain: str("Optional company name or domain."), job_title: str("Optional current job title.") }, ["first_name", "last_name"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "linkedin-profile-finder", input: { firstname: a.first_name, lastname: a.last_name, companyOrDomain: a.company_or_domain || "", ...(a.job_title ? { jobTitle: a.job_title } : {}) } } }) },
  { name: "lookup_linkedin_profile", title: "Look up a LinkedIn profile",
    description: "Turn a LinkedIn profile URL into structured data. 2 credits, refunded if it cannot be retrieved.",
    inputSchema: S({ linkedin_url: str("A LinkedIn profile URL.") }, ["linkedin_url"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "linkedin-profile-lookup", input: { url: a.linkedin_url } } }) },
  { name: "find_email_from_linkedin", title: "Find the email behind a LinkedIn profile",
    description: "Given a LinkedIn profile URL, return that person's professional email, verified live, with their current role and company. 3 credits, refunded if no email is found.",
    inputSchema: S({ linkedin_url: str("A LinkedIn profile URL (linkedin.com/in/...).") }, ["linkedin_url"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "linkedin-email-finder", input: { url: a.linkedin_url } } }) },
  { name: "lookup_company", title: "Look up a company",
    description: "Turn a LinkedIn company URL into firmographic data. 1 credit, refunded if it cannot be retrieved.",
    inputSchema: S({ linkedin_company_url: str("A LinkedIn company URL.") }, ["linkedin_company_url"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "company-lookup", input: { url: a.linkedin_company_url } } }) },
  { name: "company_search", title: "Search companies",
    description: "Search a global company database in plain English. Free; spends no credits.",
    inputSchema: S({ query: str("The companies you want, in plain English.") }, ["query"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "company-search", input: { query: a.query } } }) },
  { name: "domain_intel", title: "Enrich a company domain (live 24/7 public intel)",
    description: "Run live public-web enrichment on any company domain: website emails and phones, socials, tech stack, RDAP/WHOIS age, MX/SPF/DMARC, open ATS jobs, and legal directors. 1 credit, refunded if unreachable.",
    inputSchema: S({ domain: str("Company domain or website URL, e.g. stripe.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "company-intel", input: { domain: a.domain } } }) },
  { name: "domain_whois", title: "Domain WHOIS & age lookup",
    description: "Authoritative RDAP/WHOIS lookup returning registrar, creation date, domain age, expiry, nameservers, and DNSSEC. 1 credit, refunded if unregistered.",
    inputSchema: S({ domain: str("Domain name, e.g. stripe.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "domain-whois", input: { domain: a.domain } } }) },
  { name: "website_contacts", title: "Extract website contacts & socials",
    description: "Crawl a company's homepage, contact, about, team, and legal pages live for emails, phone numbers, social links, and team LinkedIn URLs. 1 credit, refunded if none found.",
    inputSchema: S({ domain: str("Website domain or URL, e.g. linear.app.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "website-contacts", input: { domain: a.domain } } }) },
  { name: "tech_stack", title: "Detect website tech stack",
    description: "Identify CMS, ecommerce, analytics, CRM, payments, CDN/hosting, and JS frameworks on any live website. 1 credit, refunded if nothing recognized.",
    inputSchema: S({ domain: str("Website domain or URL, e.g. shopify.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "tech-stack", input: { domain: a.domain } } }) },
  { name: "email_provider_audit", title: "Audit domain email provider, SPF & DMARC",
    description: "Check live MX, SPF, and DMARC records to detect Google Workspace, Microsoft 365, Mimecast, Proofpoint, authorized SPF tools, and DMARC enforcement. 1 credit.",
    inputSchema: S({ domain: str("Domain or email address, e.g. stripe.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "email-provider", input: { domain: a.domain } } }) },
  { name: "company_jobs", title: "Find company open job postings",
    description: "Detect a company's public ATS job board (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters) and return live open roles. 1 credit, refunded if none found.",
    inputSchema: S({ domain: str("Company domain or website, e.g. stripe.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "company-jobs", input: { domain: a.domain } } }) },
  { name: "ssl_ct_subdomains", title: "Inspect SSL certificate & CT subdomains",
    description: "Run a live TLS handshake and read public Certificate Transparency logs (crt.sh) for issuer, expiry countdown, SANs, and subdomains. 1 credit, refunded if unreachable.",
    inputSchema: S({ domain: str("Domain name, e.g. stripe.com.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "ssl-ct-lookup", input: { domain: a.domain } } }) },
  { name: "github_org_signals", title: "Read GitHub org engineering signals",
    description: "Inspect a company's public GitHub organization for repo count, verified badge, primary languages, followers, and 30-day shipping velocity. 1 credit, refunded if not found.",
    inputSchema: S({ domain: str("GitHub org handle, URL, or company domain, e.g. stripe.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "github-org-signals", input: { domain: a.domain } } }) },
  { name: "sec_edgar_filings", title: "Search SEC EDGAR & Form D filings",
    description: "Search official US SEC EDGAR Form D private funding notices and 10-K / S-1 / 8-K corporate filings for a company name or domain. 1 credit, refunded if none found.",
    inputSchema: S({ domain: str("US company name or domain, e.g. stripe.") }, ["domain"]),
    rest: (a) => ({ method: "POST", path: "/api/v1/tools", body: { tool: "sec-edgar-filings", input: { domain: a.domain } } }) },
  { name: "check_credits", title: "Check credit balance",
    description: "Return the current credit balance for your API key. Free and read-only.",
    inputSchema: S({}, []),
    rest: () => ({ method: "GET", path: "/api/v1/credits" }) },
];
const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}
function ok(id, result) { return { jsonrpc: "2.0", id, result }; }
function rpcError(id, code, message) { return { jsonrpc: "2.0", id: id ?? null, error: { code, message } }; }

async function callRest(tool, args) {
  if (!API_KEY) {
    return { content: [{ type: "text", text: "Set PEOPLESEARCH_API_KEY to your key from https://peoplesearch.im/developers." }], isError: true };
  }
  if (tool.remote) return callRemote(tool, args);
  const { method, path, body } = tool.rest(args || {});
  let res, data;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(body || {}),
    });
    data = await res.json();
  } catch (e) {
    return { content: [{ type: "text", text: `Request to PeopleSearch.im failed: ${e && e.message ? e.message : "network error"}.` }], isError: true };
  }
  const failed = !res.ok || (data && data.ok === false);
  const topUpUrl = data && data.topUp && typeof data.topUp.buyUrl === "string" ? data.topUp.buyUrl : null;
  const lead = failed
    ? (res.status === 401 ? "Unauthorized: check PEOPLESEARCH_API_KEY."
      : res.status === 402
        ? `${(data && data.message) || "Out of credits."} Top up in 1 click: ${topUpUrl || "https://peoplesearch.im/pricing"}`
        : (data && data.message) || `Request failed (HTTP ${res.status}).`)
    : `${tool.title} result:`;
  return {
    content: [{ type: "text", text: `${lead}\n${JSON.stringify(data, null, 2)}` }],
    structuredContent: data && typeof data === "object" ? data : undefined,
    isError: failed,
  };
}

/** One JSON-RPC call to the remote MCP server (https://peoplesearch.im/api/mcp, the same key as a Bearer). Answers
 *  { result } or { error: { code, message } }, never throws. */
async function remoteRpc(method, params) {
  let res, text;
  try {
    res = await fetch(BASE + "/api/mcp", {
      method: "POST",
      headers: { ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}), "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params || {} }),
    });
    text = await res.text();
  } catch (e) {
    return { error: { code: -32603, message: `Request to PeopleSearch.im failed: ${e && e.message ? e.message : "network error"}.` } };
  }
  if (res.status === 401) return { error: { code: -32001, message: "Unauthorized: check PEOPLESEARCH_API_KEY." } };
  // A Streamable HTTP server may answer as an event stream: the JSON-RPC message is its data line.
  const json = (res.headers.get("content-type") || "").includes("text/event-stream")
    ? (text.split("\n").find((l) => l.startsWith("data:")) || "").slice(5).trim()
    : text;
  let msg;
  try { msg = JSON.parse(json); } catch { return { error: { code: -32603, message: `Unexpected answer from PeopleSearch.im (HTTP ${res.status}).` } }; }
  if (msg.error) return { error: { code: msg.error.code ?? -32603, message: msg.error.message || "The call failed." } };
  return { result: msg.result };
}

/** A tool the remote MCP server runs itself. */
async function callRemote(tool, args) {
  const answer = await remoteRpc("tools/call", { name: tool.name, arguments: args || {} });
  if (answer.error) return { content: [{ type: "text", text: answer.error.message }], isError: true };
  return answer.result;
}

async function handle(msg) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return rpcError(msg && msg.id, -32600, "Invalid Request");
  const isNotification = msg.method.startsWith("notifications/") || !("id" in msg) || msg.id === undefined;
  if (isNotification) return null;
  const { id, method, params } = msg;
  switch (method) {
    case "initialize": {
      const requested = params && params.protocolVersion;
      const version = PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0];
      return ok(id, {
        protocolVersion: version,
        capabilities: { tools: { listChanged: false }, prompts: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: { name: "peoplesearch.im", title: "PeopleSearch.im", version: "1.10.0" },
        instructions: "PeopleSearch.im people-data tools. Searching is free; reveals and lookups cost credits (most 1, refunded when nothing is found). Set PEOPLESEARCH_API_KEY from https://peoplesearch.im/developers.",
      });
    }
    case "ping": return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema })) });
    case "tools/call": {
      const name = params && params.name;
      const tool = TOOL_BY_NAME.get(name);
      if (!tool) return rpcError(id, -32602, `Unknown tool: ${name || "(none)"}`);
      return ok(id, await callRest(tool, params && params.arguments));
    }
    case "resources/list": {
      const answer = await remoteRpc("resources/list", params);
      return ok(id, answer.result && Array.isArray(answer.result.resources) ? answer.result : { resources: [] });
    }
    case "resources/read": {
      const answer = await remoteRpc("resources/read", params);
      return answer.error ? rpcError(id, answer.error.code, answer.error.message) : ok(id, answer.result);
    }
    // The ready-made requests (find work emails for a list, build a lead list, decision makers at a list of
    // companies) are the remote server's own, so they stay the same here as in Claude's connector.
    case "prompts/list": {
      const answer = await remoteRpc("prompts/list", params);
      return ok(id, answer.result && Array.isArray(answer.result.prompts) ? answer.result : { prompts: [] });
    }
    case "prompts/get": {
      const answer = await remoteRpc("prompts/get", params);
      return answer.error ? rpcError(id, answer.error.code, answer.error.message) : ok(id, answer.result);
    }
    default: return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

const rl = createInterface({ input: process.stdin });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try { msg = JSON.parse(trimmed); } catch { return send(rpcError(null, -32700, "Parse error")); }
  try {
    const res = await handle(msg);
    if (res) send(res);
  } catch (e) {
    send(rpcError(msg && msg.id, -32603, `Internal error: ${e && e.message ? e.message : "unknown"}`));
  }
});

process.stderr.write(`peoplesearch-mcp ready (base ${BASE}${API_KEY ? "" : ", no PEOPLESEARCH_API_KEY set"})\n`);
