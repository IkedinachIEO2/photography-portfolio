# The Ikedinachi Photography Portfolio Site

A static portfolio site hosted on GitHub Pages. All content is managed
through a Google Sheet. No build step, no framework, no server.

## How it works (the short version)

- **Photos and text** live in a Google Sheet (`Gallery` tab).
- **Packages, add-ons, and terms** live in the Sheet (`Packages`, `Addons`, `Terms` tabs).
- **Client reviews** live in the `Reviews` tab. The top 2 visible reviews
  appear on the homepage; up to 10 appear on the Reviews page.
- **Contact form submissions** are saved to a `Contact` tab and emailed to you.
- **A Google Apps Script** exposes the Sheet as a JSON endpoint.
- **The website** reads that JSON and renders the pages.
- **Images** are hosted on Cloudinary (not in this repo).
- **Typography** uses DM Sans (body/UI) and DM Serif Display (headings).

The repo itself contains only the site shell — HTML, CSS, JS. No image files.

## The files you'll touch

| File                          | What it's for                                                |
| ----------------------------- | ------------------------------------------------------------ |
| Google Sheet → `Gallery` tab  | Add, edit, hide, reorder photos and collections              |
| Google Sheet → `Packages` tab | Edit package tiers, prices, descriptions, features           |
| Google Sheet → `Addons` tab   | Edit add-ons (drone, extra photographer, frames, photobooks) |
| Google Sheet → `Terms` tab    | Edit terms & conditions shown on the packages page           |
| Google Sheet → `Reviews` tab  | Add/edit reviews, control which show and their order         |
| Google Sheet → `Contact` tab  | Read contact form submissions                                |
| Google Sheet → `Config` tab   | Change booking status, availability, response time, etc.     |
| `assets/logo.svg`             | The header logo                                              |
| `index.html`                  | Homepage copy (hero, intro, stats, callout)                  |
| `about.html`                  | About page copy (founder bio, values, stats)                 |
| `contact.html`                | Contact details, packages teaser, form copy                  |

You generally won't need to edit `css/style.css`, `js/*.js`, or the
Apps Script unless you're changing how the site behaves.

## Adding a photo

1. Resize the image to **max 2560px on the long edge**, export as **WebP
   (quality ~85)**. Don't upload camera originals — they're 5–15MB each and
   will slow the site and burn through Cloudinary credits.
2. Upload to **Cloudinary** (free account). Copy the **delivery URL** with
   transformations, e.g.:
   `https://res.cloudinary.com/YOUR_CLOUD/image/upload/w_1200,f_auto,q_auto/v1234/photo.jpg`
3. Open the Sheet → `Gallery` tab. Add a new row.
4. Fill in the columns (see the table below).
5. Save. Refresh the website — the photo appears.

## The `Gallery` columns

| Column        | What it does                                                               | Example                          |
| ------------- | -------------------------------------------------------------------------- | -------------------------------- |
| `id`          | Unique slug for the photo. Used in URLs. Lowercase, hyphenated, no spaces. | `wedding-ada-01`                 |
| `category`    | Broad filter on the Work page: `events`, `documentary`, `portrait`         | `events`                         |
| `collection`  | Album or series name. All photos from one event share this.                | `Wedding — Ada & Tunde`          |
| `image_url`   | Cloudinary delivery URL                                                    | `https://res.cloudinary.com/...` |
| `title`       | Short title shown on cards and project pages                               | `Morning light`                  |
| `caption`     | Longer description under the large image                                   | `Bride getting ready...`         |
| `alt_text`    | Accessibility text for screen readers                                      | `Bride in morning light`         |
| `sort_order`  | Order (lower = earlier). Use multiples of 10 so you can insert between.    | `10`, `20`, `30`                 |
| `visible`     | `no` hides the photo from the site                                         | `yes`                            |
| `featured`    | `yes` = candidate for hero and collection cover                            | `yes`                            |
| `orientation` | `portrait`, `landscape`, or `square` (reserved for future use)             | `portrait`                       |
| `camera_meta` | Optional subtle metadata overlay                                           | `35mm · f/2 · 1/250`             |
| `tags`        | Comma-separated keywords (reserved for future search)                      | `wedding,prep`                   |

**Rules that matter:**

- Every visible row needs an `image_url`. Rows without one are dropped.
- `id` must be unique. Don't reuse an id.
- `collection` groups photos into an album. Photos from the same event
  should share the same `collection` value.
- `featured: yes` on **one photo per collection** makes it the cover on
  the homepage marquee. `featured: yes` on multiple photos cycles them
  in the hero crossfade.
- `sort_order` ascending controls everything: marquee order, work grid,
  collection page, prev/next.

## Hiding a photo without deleting it

Set `visible` to `no`. The row stays in the Sheet but disappears from
the site. To bring it back, set it to `yes`.

## Removing a photo entirely

Delete the row in the Sheet. Optionally also delete the file from
Cloudinary to free storage.

## Packages, add-ons, and terms

These are managed in three separate tabs:

### `Packages` tab

| Column        | What it does                                                                          |
| ------------- | ------------------------------------------------------------------------------------- |
| `id`          | Unique slug (used in `contact.html?package=<id>` links)                               |
| `tier`        | `Essential`, `Signature`, or `Custom` — shown as a small label above the package name |
| `name`        | Package name                                                                          |
| `description` | Short description                                                                     |
| `price`       | Price text (e.g. `From ₦800,000` or `On request`)                                     |
| `price_note`  | Secondary note (e.g. `Up to 4 hours`)                                                 |
| `image_url`   | Cover image for the package row                                                       |
| `features`    | Pipe-separated list of included items (`Full-day coverage                             | 400+ photos | ...`) |
| `sort_order`  | Lower = earlier. The General events package sits at `5` so it appears first.          |
| `visible`     | `no` hides the package                                                                |
| `featured`    | `yes` = featured package                                                              |

### `Addons` tab

Columns: `id, name, description, price, image_url, sort_order, visible`.
Rendered in the Add-ons grid on `packages.html`.

### `Terms` tab

Columns: `sort_order, title, body`.
Rendered in a 2-column grid below the add-ons on `packages.html`.

### "Book this package" CTA

Each package has a **Book this package** button that links to
`contact.html?package=<id>`. The contact form auto-fills the subject
line with a readable version of the package id (e.g. `wedding-full` →
"Booking enquiry — Wedding Full"). No extra setup needed.

## Reviews

Client reviews live in the `Reviews` tab and appear on `reviews.html`.
The **top 2 visible reviews** also appear in the testimonials section on
the homepage.

### `Reviews` columns

| Column       | What it does                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| `id`         | Unique slug for the review                                                                             |
| `name`       | Reviewer name (or "Anonymous")                                                                         |
| `event`      | Context — e.g. `Wedding, March 2025`                                                                   |
| `quote`      | The review text                                                                                        |
| `rating`     | 1–5 (shown as stars on the Reviews page)                                                               |
| `date`       | Date (YYYY-MM-DD)                                                                                      |
| `visible`    | `yes` = show on site; `no` = hidden                                                                    |
| `featured`   | `yes` = featured (for future use)                                                                      |
| `sort_order` | Lower = earlier. This controls **both** the Reviews page order **and** which 2 appear on the homepage. |

### Ordering and the top 10

- The site returns **up to 10 visible reviews**, sorted by `sort_order`.
- The **first 2** of those are used on the homepage.
- To control the order: edit `sort_order` values (10, 20, 30, …).
- To swap a review in: set `visible = yes` and give it a low `sort_order`.
- To swap one out: set `visible = no`.
- No code changes needed — just edit the Sheet.

### Visitor review submissions

Visitors can submit a review via the form on `reviews.html`. Submissions
are appended to the `Reviews` tab with:

- `visible = no` (so nothing appears on the site automatically)
- `featured = no`
- `sort_order = 999`

You'll get an email notification if `MailApp` is authorized. To publish
a submitted review, open the Sheet, read it, edit the name/event if
needed, set `visible = yes`, and give it a `sort_order`. Refresh the site.

## Contact form submissions

- Every submission appears as a new row in the **`Contact`** tab with
  columns: `timestamp, name, email, phone, preferred, subject, message`.
- `preferred` records how the visitor wants to be contacted
  (`email`, `phone`, or `whatsapp`).
- You also get an email notification. Replies go to the visitor's email
  if you hit **Reply** in Gmail (`replyTo` is set).
- The form has a hidden honeypot field. Bots that fill it are silently
  discarded.

## Changing the "Now booking" and availability text

These are editable from the `Config` tab in the Sheet.

Current keys:

| Key                  | What it controls                             | Where it appears                        |
| -------------------- | -------------------------------------------- | --------------------------------------- |
| `booking_status`     | "Now booking 2026–27"                        | Hero badge, contact head, packages head |
| `booking_note`       | "Three slots left this season"               | Packages section, contact packages head |
| `availability_line`  | "Next availability March 2026"               | Contact head / hero                     |
| `response_time`      | "Replies within 24 hours, usually same day." | Under contact form submit button        |
| `home_reviews_count` | Number of reviews on homepage (default 2)    | Homepage testimonials                   |

Change the `value` cell next to any key, save, refresh the site.

If a key is missing or blank, the site falls back to the hardcoded text
in the HTML.

## The Apps Script (Google Sheet backend)

The Sheet is exposed to the website by a Google Apps Script Web App.

**Where it lives:** open the Sheet → Extensions → Apps Script.

**Functions:**

- `doGet` — reads `Gallery`, `Packages`, `Addons`, `Terms`, `Reviews`,
  and `Config`, and returns JSON for the website.
- `doPost` — handles two kinds of submissions:
  - Contact form → appends to `Contact`, sends email.
  - Review form → appends to `Reviews` with `visible = no`, sends email.

**When you change the script, you must redeploy:**

1. Apps Script editor → **Deploy** → **Manage deployments**.
2. Click the pencil icon on the existing deployment.
3. Under **Version**, choose **New version**.
4. Click **Deploy**.
5. Keep access as **Anyone**.

Just saving the script is **not** enough — the `/exec` URL keeps running
the old version until you redeploy.

**The URL you need:**

| What                     | Where it goes                                           |
| ------------------------ | ------------------------------------------------------- |
| Web App URL (`.../exec`) | `SHEET_API_URL` in `js/sheets.js`                       |
| Same Web App URL         | `SCRIPT_URL` in the contact form handler (`js/main.js`) |
| Same Web App URL         | `REVIEWS_SCRIPT_URL` in `js/reviews.js`                 |

If you ever create a **new deployment** (not just a new version), the
URL changes. Update all three places.

## Publishing changes to the live site

```bash
git add .
git commit -m "describe the change"
git push
```

If you host on GitHub Pages, the site updates within a minute or two of
the push. To enable Pages: repo → **Settings** → **Pages** → Source:
`main` branch, `/ (root)` folder.

## Testing locally

```bash
# From the project folder
python3 -m http.server 5500
# or
npx serve .
```

Open `http://localhost:5500`. The Apps Script fetch works from localhost
(Apps Script has permissive CORS), so data loads normally. Images come
from Cloudinary, so they load too.

## Troubleshooting

**No photos on the site**
- Open the browser console. Run `Sheets.loadPhotos().then(console.log)`.
- If it returns `[]`, the Apps Script URL is wrong or the deployment
  isn't set to "Anyone".
- If it returns data, the issue is in rendering — check the console for
  errors from `render.js`.

**Photos not loading (broken image icons)**
- Open the `image_url` in a browser tab. If it doesn't load there, the
  Cloudinary URL is wrong or the file was deleted.
- Check the Cloudinary transformation params (`w_1200,f_auto,q_auto`)
  are spelled correctly.

**Contact form doesn't submit**
- Browser console will show a network error or CORS issue.
- Most likely: Apps Script deployment access isn't "Anyone", or the
  `SCRIPT_URL` doesn't match the deployed `/exec` URL.
- Check Apps Script → **Executions** for the latest run — it shows
  success or the exact error.
- If you see `You do not have permission to call MailApp.sendEmail`,
  the script needs re-authorization: open the Apps Script editor, select
  any function that calls `MailApp`, click **Run**, and approve the
  permissions. Then redeploy a new version.

**Reviews not showing**
- Confirm the review row has `visible = yes` and a low enough `sort_order`.
- The site returns up to 10 visible reviews. If you have more than 10 with
  `visible = yes`, only the first 10 by `sort_order` show.
- For the homepage, only the **first 2** of those appear.
- Check `js/reviews.js` is loaded on both `index.html` and `reviews.html`.

**The "Now booking" text is outdated**
- Edit the value in the `Config` tab, save, refresh the site.
- If the text still doesn't change, check the Apps Script `doGet`
  returns the `Config` tab (browser console:
  `fetch(SHEET_API_URL).then(r => r.json()).then(console.log)` — you
  should see a `config` object with your keys).

**Packages page shows nothing**
- Check the `Packages` tab exists and has a header row.
- Check the `doGet` returns `packages` (browser console:
  `Sheets.loadAll().then(() => console.log(window.SheetsPackages))`).

## What not to do

- **Don't upload camera originals to Cloudinary.** Resize to 2560px and
  WebP first. Originals blow through the free tier and slow the site.
- **Don't put images in the GitHub repo.** GitHub Pages has a 1GB site
  limit and 100GB/month bandwidth. Images belong on Cloudinary.
- **Don't rename columns in the Sheet.** The Apps Script and frontend
  both look for the exact lowercase names listed above.
- **Don't edit `js/sheets.js` `SHEET_API_URL` casually** — it's easy to
  paste a `/dev` URL instead of `/exec`, which only works for the
  script owner and breaks for visitors.
- **Don't skip redeploying the Apps Script** after changes. Saving the
  script does nothing until a new version is deployed.

## Quick reference — adding a new collection

1. Upload the collection's photos to Cloudinary.
2. Add one row per photo to `Gallery`.
3. Use the **same `collection` value** for all photos in the set.
4. Set `featured: yes` on **one** photo to make it the cover.
5. Set `sort_order` so the collection appears where you want it.
6. Save the Sheet → refresh the site.

The homepage marquee, the work page filter, and the collection page
(`collection.html?name=...`) all pick it up automatically.