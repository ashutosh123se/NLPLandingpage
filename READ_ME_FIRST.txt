CHANGEWORX — LATEST GITHUB UPLOAD
28 December 2026

UPLOAD
1. Unzip this download.
2. Open https://github.com/ashutosh123se/NLPLandingpage
3. Choose Add file > Upload files.
4. Drag ALL extracted contents into the upload area, including the api folder.
   index.html must be at the repository's main level, not inside another folder.
5. Commit to main. Your connected Vercel project can then deploy this version.

The api folder is the enquiry handler. Keep it as supplied.
No assets folder or website build is required; fonts, images and styles are embedded.

ONE-TIME PRIVATE VERCEL CONNECTION
The pages display immediately after deployment, but the enquiry forms need:

  CW_LEADS_SITE_TOKEN

Set this in Vercel > your project > Settings > Environment Variables for Production,
then redeploy. Its value is the private service credential for the existing
Changeworx NLP Certification ChatGPT Site. That credential must be configured
privately; it is intentionally not included in these public-repository files.
Ask for the private Vercel connection to be configured if it is not already set.
Until this setting is present, forms show a save error instead of a false success.

Vercel settings: Framework Preset = Other; Root Directory = repository root;
Build Command = no override; Output Directory = default.

LEAD STORAGE
Both forms use the included /api/leads handler, which forwards enquiries to the
existing ChatGPT Site backend. Keep that Site active. Leads remain in its database
and sync to the existing Jan 2027 NLP Foundation Google Sheet. Repeated enquiries
use the existing deduplication, and the thank-you page opens after a confirmed save.
This export does not contain a separate lead database or existing lead records.
GitHub Pages alone cannot run the enquiry handler; use the connected Vercel host.

TRACKING
GTM-KLDJV5TJ is included once on both pages. Meta Pixel 1493740839490891 is
managed through the published GTM container. The older direct pixel loader
has been removed from this exported copy to avoid competing pixel setup.

WHAT IS INCLUDED
index.html          Latest landing page, programme content and brain animation
thank-you.html      Confirmation page
api/leads.js        Vercel form handler; keep this folder
package.json        Node.js configuration; no extra dependencies
vercel.json         Vercel configuration
READ_ME_FIRST.txt   These instructions

The live ChatGPT Site, existing GitHub repository and Apps Script projects have
not been modified by making this export.
