# Deploying estherbodylawson.com

This folder is a static site (plain HTML/CSS/JS) plus one PHP file (`contact.php`) for the enquiry
form. No build step, no Node/npm required on the server — Hostinger's shared PHP/Apache hosting
can serve it as-is.

## 1. One-time setup: connect GitHub to Hostinger

1. Push this repository to `https://github.com/Philomath00/estherbodylawson` (the coordinator/you
   will do the `git push` — this build only prepared the local commit and remote, it did not push).
2. In Hostinger **hPanel**, go to **Websites → estherbodylawson.com → Advanced → Git**.
3. Click **Create a new repository**, choose "Connect an existing GitHub repository", and
   authorize Hostinger to access `Philomath00/estherbodylawson`.
4. Set the branch to deploy (e.g. `main`) and the deployment path to your domain's document root
   (usually `public_html/` or `domains/estherbodylawson.com/public_html/`).
5. Click **Deploy** once to pull the current branch. From then on, every `git push` to that branch
   (from this or any future session) triggers an automatic re-deploy — this is the "keep editing
   from here, updates go live" workflow you asked for.

**Important:** do not let Hostinger's Git deploy path include an `uploads/` folder from the old
site, and do not create one in this repo. `uploads/` was explicitly excluded from this build
(per your instructions) because it held unoptimized source assets, not site content. If a stray
`uploads/` directory exists in the Hostinger document root from the previous site, delete it after
the first deploy — this repo's `.htaccess` also 404s anything under `/uploads/` as a safety net.

## 2. Replace the live site

The first deploy above will overwrite everything in the configured document root with the
contents of this repo (full replacement, as you asked for — nothing from the old site is
preserved). Make sure the Git deployment path points at the *live* document root, not a
staging subfolder, before you deploy.

## 3. Analytics — Google Tag Manager + GA4

This site loads **Google Tag Manager** (container `GTM-T6V827WP`) as its single tag-management
snippet, gated behind the cookie-consent banner (see `assets/js/analytics.js` — GTM is only
injected after a visitor clicks "Accept"; on "Decline" or no choice, nothing loads).

To finish wiring up GA4 (**no code changes needed** — this is done entirely inside GTM):

1. Go to [tagmanager.google.com](https://tagmanager.google.com) and open container `GTM-T6V827WP`.
2. **Add a new tag** → tag type **Google Analytics: GA4 Configuration**.
3. Set the **Measurement ID** to `G-3KZQTWKHKJ`.
4. Set the trigger to **All Pages**.
5. **Submit** and **Publish** the container.

That's it — GA4 pageviews will start flowing once the container is published, with no further
edits to this repo.

**Why GTM instead of a direct gtag.js snippet:** the site loads GTM only, and GA4 is configured
as a tag *inside* GTM. Hardcoding a separate `gtag('config', 'G-3KZQTWKHKJ')` snippet on every page
in addition to GTM would double-count pageviews, so this build deliberately does not do that.

**Why there's no `<noscript>` GTM fallback:** the standard GTM snippet normally includes a
`<noscript><iframe>` fallback so visitors with JavaScript disabled are still tracked. That fallback
can't be meaningfully gated behind the cookie-consent banner (a no-JS visitor can't interact with
a JS-rendered banner to say yes), so including it would mean tracking those visitors without their
consent. This build omits it — the privacy-safer default — meaning visitors with JavaScript
disabled are simply never tracked. This is documented here so it's a known, intentional tradeoff
rather than a surprise.

## 4. Contact form (PHP `mail()`)

`contact.php` sends enquiries to `info@estherbodylawson.com` (To) and `ebl@estherbodylawson.com`
(Cc) using PHP's built-in `mail()` function — no SMTP credentials or Composer dependencies needed.

- **Deliverability:** shared-hosting `mail()` can land in spam if the sending domain's SPF/DKIM
  aren't set up. In hPanel, go to **Emails → Email Accounts / DNS** and confirm SPF and DKIM
  records exist for estherbodylawson.com (Hostinger usually sets these up automatically for domains
  hosted with them). If enquiries aren't arriving, check the spam folder first, then check
  hPanel's mail logs.
- The form's "From" address is `no-reply@estherbodylawson.com` with the visitor's own address set
  as `Reply-To`, so replying to an enquiry email goes straight back to the visitor.
- All field values are stripped of CR/LF characters before being placed in any mail header, which
  prevents header-injection (a visitor can't smuggle extra `Bcc:`/`To:` headers via form fields).
- A hidden honeypot field (`website`) silently rejects (returns success without sending) anything
  that fills it — real visitors never see or fill this field; bots that auto-fill every input do.

## 5. Search Console & sitemap

- `google4bc5119401d0623f.html` is already in the site root for Google Search Console's HTML-file
  verification method — once deployed, click "Verify" in Search Console.
- After verifying, submit `https://estherbodylawson.com/sitemap.xml` in Search Console
  (**Sitemaps** → add new sitemap → `sitemap.xml`).
- `robots.txt` already references the sitemap and allows all crawlers.
- `llms.txt` is included at the site root as a plain-text summary for AI crawlers/assistants.

## 6. Ongoing updates

Once the Git connection above is set up, your workflow is simply:

```bash
git add -A
git commit -m "..."
git push
```

Hostinger will pick up the push and redeploy automatically — no manual file uploads needed.

## 7. Cache-busting for CSS/JS

Hostinger serves `assets/css/site.css`, `assets/js/site.js` and `assets/js/analytics.js` through
its edge CDN (hcdn) with a 30-day `Cache-Control: max-age`. The CDN does **not** automatically
detect that these files changed on a redeploy — it keeps serving the old cached copy at the same
URL until that cache entry expires or is purged.

To avoid needing a manual "Purge Cache" in hPanel after every CSS/JS change, every page loads
these three files with a version query string, e.g. `/assets/css/site.css?v=2`. **Whenever you
(or a future edit) change `site.css`, `site.js`, or `analytics.js`, bump that `?v=N` number on
every reference across all pages** (a one-line `sed` across all `*.html` files, or ask the
assistant to do it). A different query string is a different URL as far as the CDN is concerned,
so the new version is fetched fresh immediately — no purge needed. HTML pages themselves are
already set to never cache (see `.htaccess`), so they don't need this.
