# Publishing & distribution status

## Claude plugin and connector (15 December 2026)

The [Peoplesearch plugin in Claude](https://claude.ai/plugins/id/2b4a1146-dc3a-4763-9255-5293552d882d%40anthropic-plugin-directory?via=directory)
is live at **1.5.6** from
[`f2cbdcd`](https://github.com/founden-bot/peoplesearch-mcp/commit/f2cbdcd94d6a0bb0df5e40316dec219223f3e0d5).
After Anthropic approved it, Founden published the plugin and verified the name, version and repository on
the public listing. The review pause has ended. Any change to the shared repository's `main` branch can
trigger a fresh review, even outside the plugin folder. Group related changes in one revision and check
the [plugin status](https://claude.ai/directory/manage/plugins/2b4a1146-dc3a-4763-9255-5293552d882d)
with Founden after a release. The plugin and the MCP package have separate versions.

The marketplace points to `./plugin`. Check its text, including the manifest and skills, for installation
instructions, shell syntax, package manager names, file references and extra URLs before the next release.

Founden is following the separate [connector appeal CASE-2791D5EE](https://claude.ai/directory/manage/cases/2791d5ee-4cfd-520b-93bc-0c2318a2c097).
It remains open. Leave the existing connector submission in place while the appeal is pending.

## MCP package and public repository

**Public repo (2026-11-25):** https://github.com/founden-bot/peoplesearch-mcp is the company's own copy of this
folder (README, index.mjs, package.json, server.json, LICENSE, glama.json, Dockerfile, llms-install.md,
assets/logo-400.png; not this file). It lives under founden-bot, the founder's machine account, created through
Founden's GitHub door (`POST $FOUNDEN_BACKEND_URL/enterprise/companies/$FOUNDEN_COMPANY_ID/github` with
`{method, path, body}`); only PeopleSearch.im can write to it. Update it by PUTting the changed files through the
door (the chat's `mcp-repo.mjs upload` did exactly that). The door lets one post (pull request, issue, comment)
out every 15 minutes across all companies, and Founden cleared it for one request per list. The older
https://github.com/yumaheymans/peoplesearch-mcp is the founder's personal account: never push to it.

**npm (2026-11-25):** `peoplesearch-mcp@1.3.0`, published from the company's npm account `peoplesearch-im`
(token `NPM_TOKEN` in apps/app/.env, granular, bypass 2FA). Bump `version` here and in index.mjs's serverInfo,
then `npm publish --access public` with that token. The registry's `server.json` lists this package, so keep the
two versions equal.

**The remote MCP server is LIVE now** at `https://peoplesearch.im/api/mcp` (see `/developers` and `/mcp`).
It needs no package and no registry: any MCP client can connect today. Everything below is the *additional*
distribution that makes agents and developers **discover** it.

## The credential problem, and how it was solved

Every MCP registry gates listings on identity, and the two obvious paths both dead-end on a credential the
build agent cannot hold:

- **npm** requires an account with 2FA to publish.
- **GitHub** (which Glama auto-indexes and mcp.so asks for) requires the same.

The Official MCP Registry also supports **HTTP domain authentication**, which is the way through. Serving an
Ed25519 public key at `https://peoplesearch.im/.well-known/mcp-registry-auth` proves we control the domain
and grants the reverse-DNS namespace `im.peoplesearch/*`. We own the domain and we own that file, so we
publish ourselves: **no npm token, no GitHub account, nothing from the founder.**

This matters beyond the one listing: the Official Registry is the source that PulseMCP and other directories
crawl, so it is the entry point to the cascade.

## What is done (builder, shipped to the live site)

- Remote MCP server: `apps/app/src/app/api/mcp/route.ts` (stateless Streamable HTTP, Bearer auth, 12 tools).
- Machine-readable spec: `https://peoplesearch.im/openapi.json`.
- Discovery pointer: `https://peoplesearch.im/.well-known/mcp.json`.
- Domain proof: `apps/app/public/.well-known/mcp-registry-auth` (**must stay live** or the registry can no
  longer re-verify us on the next publish).
- `llms.txt`, `/developers` and `/mcp` advertise the server with copy-paste client configs.
- `server.json`: the Official MCP Registry manifest. It is **remote-only** on purpose. It deliberately does
  NOT list an npm package, because advertising an install that does not resolve would send every agent that
  tried it into a hard failure.

## Publishing (one command, no account needed)

```bash
./scripts/publish-mcp-registry.sh
```

It checks the domain proof is live, validates `server.json`, authenticates via the Ed25519 key in
`apps/app/.env` (`MCP_REGISTRY_PRIVATE_KEY`), publishes, then verifies the listing.

The one precondition is that the **latest deploy has landed**, since the proof file ships with the app. The
script fails with that exact diagnosis if it has not. To ship a change later, bump `version` in
`server.json` and re-run; the registry rejects republishing an identical version.

## Still needs a human sign-in

These venues require an account, so they stay with the founder (or a future browser session):

- **mcp.so**, **Glama**, **Smithery**: short web forms; Glama primarily auto-indexes GitHub repos.
- **PulseMCP**: no action needed, it crawls the Official Registry.
- **Postman API Network / RapidAPI**: import `https://peoplesearch.im/openapi.json`.

## The optional stdio package

`index.mjs` is a zero-dependency stdio bridge for clients that cannot do remote HTTP. It is **unpublished**,
and nothing on the site advertises it, so there is no broken promise. Publishing it to npm is a nice-to-have
that would need a founder npm token; it is no longer required for any registry listing.
