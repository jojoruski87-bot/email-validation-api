# Email Validation API

A lightweight email validation API service for Nightmarket marketplace.

## Features

- **Format validation** — RFC 5322 compliant email format checking
- **MX record lookup** — Verifies domain has valid mail servers
- **Disposable email detection** — 500+ disposable email domains blocked
- **Free provider detection** — Gmail, Yahoo, Outlook, etc.
- **Risk scoring** — 0.0 (low) to 1.0 (high) risk assessment
- **Typo suggestions** — Catches common typos (gmial.com → gmail.com)
- **Batch validation** — Validate up to 100 emails in one request

## API

### POST /validate
```json
{
  "email": "user@example.com",
  "check_mx": true
}
```

### POST /validate/batch
```json
{
  "emails": ["user@example.com", "test@disposable.com"]
}
```

### GET /health
Returns service status.

## Pricing
$0.01/call on Nightmarket marketplace.

## Tech Stack
- Express.js
- Node.js built-in DNS module for MX lookups
- 500+ disposable domain database
- PM2 process manager
- Cloudflare tunnel for public access
