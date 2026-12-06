# Updating the NestLife website

**Easiest way: open `/admin` on your phone** (nestlifecoliving.com/admin) to change photos, rent, phone, menu and social links.
Everything in this folder can also be changed right here on GitHub, with no coding.
After each change the website updates by itself in about **2 minutes**.

| I want to…                         | Open                                   |
| ---------------------------------- | -------------------------------------- |
| Change a price or phone number     | `gowlidoddi.yaml` or `financial-district.yaml` |
| Change the Gowlidoddi food menu    | `gowlidoddi.yaml`                      |
| Add, remove or reorder photos      | the `photos` folder                    |
| Add Instagram / Google review links | `site.yaml`                           |

---

## Change a price, phone number or the menu

If AC rooms cost more, fill the **AC** box next to the rent in `/admin` → Rent (or add `ac-prices:` in the file). The website then shows both prices.

1. Click the branch file, for example **gowlidoddi.yaml**.
2. Click the **pencil icon ✏️** (top right of the file).
3. Change only the text **after the colon**. Prices are plain numbers: `13000`.
4. Click the green **Commit changes…** button, then **Commit changes** again.

Menu dishes are separated by commas. Don't use a colon ( : ) inside a dish name.

## Add a photo

1. Open `photos` → the branch → the right folder:
   - `single-room`, `double-room`, `triple-room` – shown under that room type
   - `common-areas` – dining hall, lobby, corridors, building, etc.
   - `game-zone` – shown in its own “Game zone” section on the branch page
2. Click **Add file → Upload files**, drag the photo in, click **Commit changes**.

**Name the photo before uploading.** The name decides its order and its caption:

```
08-Double-sharing-room-with-balcony.jpg
│   └──────────── caption shown on the site
└── position (01 is the first photo people see)
```

- Use JPG or PNG photos. iPhone users: share/export as JPG
  (or set *Settings → Camera → Formats → Most Compatible*).
- Large phone photos are fine; the site shrinks them automatically.

## Remove or rename a photo

Open the photo → click **⋯** (top right) → **Delete file**, then commit.
To rename (e.g. change its position), you'll need to delete it and upload it again with the new name.

## If something goes wrong

If a change has a mistake, the website **keeps showing the previous version**.
Nothing breaks. On GitHub you'll see a red ✗ next to your change; click it to see
the reason in plain English, fix the file, and commit again.

## Change the amenities

Open `/admin` → **Amenities**. Add, rename, remove or reorder what is listed under
“In your room” and “Services”. The list is also used for Google (search results and AI assistants),
so keep it accurate.

## Write an SEO article

Open `/admin` → **SEO** → **Write a new article**. Paste the text (from ChatGPT or your own),
add a title and a short description, and publish. Each article gets its own page at
`/articles/<web-address>`, is added to the sitemap for Google, and the latest three show in the footer.
Cover photo is optional. Files are stored as `articles/YYYY-MM-DD-web-address.md`.
