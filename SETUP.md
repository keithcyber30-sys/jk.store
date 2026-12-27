# Put JK Store live

1. GitHub: upload all these files to the top level of your repository (no folders needed). Replace the old index.html.
2. Cloudflare: use a **Pages** project connected to that repository. No build command; output directory is `/`.
3. Cloudflare: Storage & databases > KV > create a namespace (any name).
4. Pages project > Settings > Bindings > add KV namespace, variable name `STORE`.
5. Google Cloud Console: create an OAuth client ID (type: Web application). Add your site address, e.g. https://jk-store.pages.dev, to Authorized JavaScript origins.
6. Pages project > Settings > Variables: add `GOOGLE_CLIENT_ID` and `ADMIN_EMAIL` (your Gmail, lowercase).
7. Redeploy. Open the site, tap the three dots, sign in, then set up your fingerprint.
