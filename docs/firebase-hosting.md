# Firebase Hosting

## Live site

- Site ID: `crudangfb`
- Live URL: `https://crudangfb.web.app`

## Deploy commands

- Live deploy:
  - `npm run deploy:live`
- Preview deploy:
  - `npm run deploy:preview`
- Staging preview deploy:
  - `npm run deploy:staging`

## Hosting behavior

- `index.html` is served with `no-cache`
- hashed JS and CSS bundles are served as `immutable`
- images, icons, and fonts are cached for 7 days
- legacy routes redirect:
  - `/LoginComponent` -> `/login`
  - `/TopbarComponent` -> `/home`
- all app routes rewrite to `/index.html`

## Custom domain

Firebase Hosting custom domain mapping has been created for `www.crudjobs.com`.

Current status:

- host state: `HOST_UNHOSTED`
- ownership state: `OWNERSHIP_MISSING`
- certificate state: `CERT_VALIDATING`

Add these DNS records at your domain registrar:

1. CNAME
   - host/name: `www`
   - value/target: `crudangfb.web.app`

2. TXT
   - host/name: `_acme-challenge.www`
   - value: `rFHdroFOT6FPDh2ltVCbXmeDx262emBFe1MwBdidDfk`

After the DNS records propagate, Firebase will verify ownership, issue the SSL certificate, and start serving the site from:

- `https://www.crudjobs.com`

Notes:

- The root domain `crudjobs.com` is not configured yet. Only `www.crudjobs.com` has been mapped.
- If you want both `crudjobs.com` and `www.crudjobs.com`, add the apex domain separately in Firebase Hosting and then choose which one should be primary.
