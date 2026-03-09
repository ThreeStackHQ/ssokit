# SSOKit 🔐

Enterprise SAML 2.0 + OIDC SSO for indie SaaS — WorkOS at $9/mo.

Let your customers authenticate via Okta, Azure AD, Google Workspace, and any SAML/OIDC provider. Drop-in SSO without the enterprise price tag.

## Features

- **SAML 2.0** — Full SP-initiated + IdP-initiated SSO
- **OIDC** — OpenID Connect with PKCE
- **Just-In-Time Provisioning** — Auto-create users on first SSO login
- **Audit Log** — Immutable SSO event log per workspace
- **Connection Management** — Dashboard to manage IdP connections
- **Multi-tenant** — Per-workspace SSO configurations

## Pricing

| Plan | Price | Connections |
|------|-------|-------------|
| Free | $0 | 1 SSO connection |
| Pro | $9/mo | 5 connections |
| Team | $29/mo | Unlimited + SCIM |

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict)
- **Database:** PostgreSQL + Drizzle ORM
- **Auth:** NextAuth.js v5
- **Styling:** TailwindCSS + shadcn/ui
- **Email:** Resend
- **Payments:** Stripe

## Getting Started

```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Repository Structure

```
ssokit/
├── apps/
│   └── web/          # Next.js 14 dashboard + SSO endpoints
├── packages/
│   ├── db/           # Drizzle ORM schema + client
│   └── config/       # Shared TypeScript + Tailwind configs
```
