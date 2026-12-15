# Draco Borg's Hord

Link page for Dr. Draco Borg, meant to replace [lnk.bio/Dr._Drena_Borg](https://lnk.bio/Dr._Drena_Borg) at [draco-borgs-hord.net](https://draco-borgs-hord.net/).

Static HTML and CSS. No analytics, no third-party scripts, no API key. Fonts are files in `fonts/`.

## Edit the links

`data/links.json` is the only content file. Labels and URLs live there, including the three YouTube channels in one section.

After editing, rebuild the page:

```sh
node scripts/build.mjs
node scripts/verify.mjs
```

GitHub Pages runs both steps on every push to `main`. A host that just serves the files, including the Grok Build preview, uses the committed `index.html`, so rebuild before you commit.

To show a channel's latest uploads, add `"channelId": "UCxxxxxxxxxxxxxxxxxxxxxx"` on that YouTube link. The page then offers a closed "Latest uploads" control that loads `youtube-nocookie.com` only after it is opened. The playlist id is the channel id with `UC` changed to `UU`. Without a channel id, the channel link stands on its own. YouTube's feed is not readable from a static page without an API key, so this embed is the no-key path.

TikTok and X marks are from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0). The YouTube mark and the spot.fund coin are drawn for this page.

## Preview on Grok Build

The publish tools for a Grok Build app serve it on the app's own address. They do not attach a custom domain or return DNS records for one, and they do not issue a certificate for `draco-borgs-hord.net`. Use that preview URL to look at the page. Point the domain at GitHub Pages, below.

## GitHub Pages

This repo includes `CNAME` (`draco-borgs-hord.net`) and `.github/workflows/pages.yml`.

1. Push the repository to GitHub.
2. In the GitHub repo: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. After the workflow succeeds, open Settings → Pages → Custom domain and confirm `draco-borgs-hord.net`. The `CNAME` file sets this when the site is deployed.
4. Turn on **Enforce HTTPS** only after the certificate is issued. Checking it too early can fail issuance.

The `www` CNAME target is the GitHub Pages host for the account that owns the site: `<github-account>.github.io`. GitHub shows that host on the Pages settings screen (for a user site it looks like `dracoborg.github.io` only if that is the account name). Do not point `www` at `*.pages.github.io` or at the apex domain.

## DNS at Squarespace

Nameservers stay where they are (`ns-cloud-c1` through `ns-cloud-c4.googledomains.com`). Edit records in the Squarespace DNS panel. Do not change nameservers.

Checked on 14 Dec 2026, the domain still points at the Squarespace parking page:

| Type | Host | Current value | Action |
| --- | --- | --- | --- |
| A | `@` | `198.49.23.144`, `198.49.23.145`, `198.185.159.144`, `198.185.159.145` | Remove these four |
| CNAME | `www` | `ext-sq.squarespace.com` | Replace |
| MX | `@` | `1 smtp.google.com.` | Leave |
| TXT | `@` | `v=spf1 include:_spf.google.com ~all` | Leave |
| TXT | `google._domainkey` | Google Workspace DKIM | Leave |

There is no AAAA record today. Add GitHub's four AAAA records; do not delete mail records to do it.

Set these for GitHub Pages. Remove the Squarespace A records first so traffic is not split.

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `<github-account>.github.io` |

These A and AAAA addresses are the ones in [GitHub's custom-domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

If GitHub asks you to verify the domain, add the TXT record it displays as a **new** record. Do not edit or replace the existing SPF TXT. More than one TXT record on `@` is normal.

Leave these alone:

- MX `1 smtp.google.com.`
- TXT `v=spf1 include:_spf.google.com ~all`
- TXT on `google._domainkey` (DKIM)

`dig` should then show the four GitHub A records, the four AAAA records, and the same MX and SPF as before.
