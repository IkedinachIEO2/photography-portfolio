# The Ikedinachi Photography Portfolio Site

A static portfolio site hosted on GitHub Pages. All content is managed
through a Google Sheet. No build step, no framework, no server.

## How it works (the short version)

- **Photos and text** live in a Google Sheet (`Gallery` tab).
- **Contact form submissions** are saved to a `Contact` tab and emailed to you.
- **A Google Apps Script** exposes the Sheet as a JSON endpoint.
- **The website** reads that JSON and renders the pages.
- **Images** are hosted on Cloudinary (not in this repo).

The repo itself contains only the site shell — HTML, CSS, JS. No image files.

## The files you'll touch

| File                         | What it's for                                      |
| ---------------------------- | -------------------------------------------------- |
| Google Sheet → `Gallery` tab | Add, edit, hide, reorder photos and collections    |
| Google Sheet → `Contact` tab | Read contact form submissions                      |
| Google Sheet → `Config` tab  | Change the "Now booking" text (optional)           |
| `assets/logo.svg`            | The header logo                                    |
| `index.html`                 | Homepage copy (hero, intro, testimonials, callout) |
| `about.html`                 | About page copy                                    |
| `contact.html`               | Contact details, packages, "what you get" copy     |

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

## Changing the "Now booking" text

Two options:

- **Quick edit:** open `index.html` and `contact.html`, find the
  `.status-badge` block, change the text, commit and push.
- **Sheet-driven:** add a `Config` tab with columns `key` and `value`,
  add a row `booking_status` → your text, and update the Apps Script
  `doGet` to return it (see the setup notes below). The site will read
  it on load.

## Contact form submissions

- Every submission appears as a new row in the **`Contact`** tab.
- You also get an email at the address the script is deployed under
  (your Google account). If you want it sent elsewhere, edit `doPost`
  and hardcode the recipient.
- Replies go to the visitor's email if you hit **Reply** in Gmail
  (the `replyTo` is set).
- The form has a hidden honeypot field. Bots that fill it are silently
  discarded.
- Every submission appears as a new row in the **`Contact`** tab with
  columns: `timestamp, name, email, phone, preferred, subject, message`.
- `preferred` records how the visitor wants to be contacted
  (`email`, `phone`, or `whatsapp`).

## The Apps Script (Google Sheet backend)

The Sheet is exposed to the website by a Google Apps Script Web App.

**Where it lives:** open the Sheet → Extensions → Apps Script.

**Two functions:**

- `doGet` — reads the `Gallery` tab (and `Config` if present) and returns
  JSON for the website.
- `doPost` — receives contact form submissions, writes to the `Contact`
  tab, sends an email.

**When you change the script, you must redeploy:**

1. Apps Script editor → **Deploy** → **Manage deployments**.
2. Click the pencil icon on the existing deployment.
3. Under **Version**, choose **New version**.
4. Click **Deploy**.
5. Keep access as **Anyone**.

Just saving the script is **not** enough — the `/exec` URL keeps running
the old version until you redeploy.

**The two URLs you need:**

| What                     | Where it goes                                                              |
| ------------------------ | -------------------------------------------------------------------------- |
| Web App URL (`.../exec`) | `SHEET_API_URL` in `js/sheets.js`                                          |
| Same Web App URL         | `SCRIPT_URL` in the contact form handler (`js/main.js` or `js/contact.js`) |

If you ever create a **new deployment** (not just a new version), the
URL changes. Update both places.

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

**No email notification**
- Check Apps Script → **Executions** for a `MailApp` error (quota,
  permission).
- Check your spam folder.
- Confirm the `Contact` tab exists and is named exactly `Contact`.

**The "Now booking" text is outdated**
- Edit it in `index.html` and `contact.html`, or add a `Config` tab
  and wire it up (see above).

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
