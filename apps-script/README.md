# Inquiry form setup (free, about 5 minutes)

The contact form sends each inquiry to a Google Sheet you own and emails you a copy.

1. Create a new Google Sheet named **Lassmann & Co Inquiries** (signed in with the business Gmail).
2. In the Sheet: **Extensions → Apps Script**. Delete the sample code and paste in everything from `Code.gs`. Save.
3. Click **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, approve the permissions (it needs to write to your Sheet and send you email), and copy the **Web app URL**.
5. Paste that URL into `_config.yml` as `form_endpoint: "https://script.google.com/macros/s/…/exec"` and commit.

That's it. Submit a test inquiry on the live site and check the Sheet and your inbox.
If you ever edit `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the same URL keeps working.
