# Keeping the Lassmann & Co site up to date

You never need to touch code for everyday changes. Edit these files on GitHub (pencil icon), click **Commit changes**, and the site rebuilds itself in about a minute.

| I want to… | Edit this file |
|---|---|
| Add my email, phone, booking link or social links | `_config.yml` |
| Connect the inquiry form | `_config.yml` → `form_endpoint` (setup in `apps-script/README.md`) |
| Change a service description, FAQ on a service page, or "Sound familiar?" lines | `_data/services.yml` |
| Change the general FAQ | `_data/faq.yml` |
| Add an Insights article | Add a file to `_posts/` named `YYYY-MM-DD-short-title.md` (copy an existing one as a template) |
| Add my headshot | Upload `assets/img/brooke.jpg`, then follow the note in `about.html` |
| Change home page sections | `index.html` |
| Change colors or fonts | `assets/css/site.css` (top of file) |

## Writing a new article
Copy an existing file in `_posts/`, change the date in the filename, and update the top section:
```
---
title: "Your headline"
description: "One or two sentences for Google and AI search."
dek: "A short line under the headline."
category: "Digital advertising"
related_service: google-ads
tldr: "A one-sentence summary. AI search tools love this."
---
```
Then write in plain text. `## ` makes a section heading, `**bold**` makes bold, `- ` makes a bullet.

## Before launch checklist
- [ ] Email, phone, booking link and Instagram filled in `_config.yml`
- [ ] Inquiry form connected and tested
- [ ] Headshot added
- [ ] Screenshots added to the White Castle Events case study
- [ ] Etsy link added
- [ ] Yellow "coming soon" highlights all gone
- [ ] Google Search Console set up and sitemap submitted (`/sitemap.xml`)
- [ ] Google Business Profile created for Lassmann & Co
