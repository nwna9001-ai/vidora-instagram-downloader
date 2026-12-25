# VIDORA

A minimal Arabic/English Instagram public-link downloader starter with a black modern UI.

## Requirements

- Node.js 20+
- An authorized video-processing provider that supports public Instagram URLs and returns direct download URLs.
- For HD monetization: an approved rewarded-ad provider and server-side reward verification.

## Run locally

```bash
cp .env.example .env
npm start
```

Open http://localhost:3000.

No third-party packages are required.

## Important: connect the real video provider

The website and API server run locally, but extraction intentionally returns a clear configuration error until you connect a provider you are authorized to use.

Set in `.env`:

```env
VIDORA_PROVIDER_URL=https://YOUR-PROVIDER.example/api/extract
VIDORA_PROVIDER_TOKEN=your_server_side_token
DOWNLOAD_HOST_ALLOWLIST=cdn.your-provider.example
```

Provider request:

```json
{ "url": "https://www.instagram.com/reel/EXAMPLE/", "quality": "480" }
```

Expected provider response:

```json
{ "downloadUrl": "https://cdn.your-provider.example/file.mp4", "quality": "480" }
```

The server only sends requests to the fixed provider URL configured by the site owner. Download URLs must use HTTPS. Configure `DOWNLOAD_HOST_ALLOWLIST` in production.

## Rewarded ads and HD quality

720p and 1080p are locked by default. This is intentional: a client-side button or timer is not proof that an ad was watched. Before monetizing:

1. Apply to an ad network that explicitly supports rewarded ads on your web property and complies with its policies.
2. Implement its documented server-side callback / signature verification.
3. Have `/api/reward/verify` validate the signed reward and issue a short-lived, single-use server-signed entitlement.
4. Require that entitlement on the HD extraction endpoint.
5. Never unlock HD based only on JavaScript state or a client-supplied `adWatched: true`.

The included endpoint returns HTTP 501 until that verification is implemented. Do not represent the current HD flow as live ad monetization.

## Legal and platform notes

Use only public content you own or have permission to download. Respect Instagram's terms, copyright, privacy, and the rights of creators. Do not request or store Instagram passwords, bypass private-account restrictions, or use this service to evade access controls.

## Production checklist

- HTTPS and a real domain
- Provider agreement and stable API
- Server-side rate limiting and abuse monitoring
- Privacy policy and terms of service
- Ad-network approval and server-side reward verification
- Provider download-host allowlist
- Logging that avoids storing full user-submitted URLs longer than necessary
