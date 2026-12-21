# Video Assets Workflow — The Traveler Ticket

Repeatable workflow for adding new program videos and storing their **original** platform thumbnails locally inside `public/assets/videos/` (no backend required; no temporary external CDN URLs in production JSON).

---

## 1. Golden Rules

1. **Always use the original video thumbnail** from the source platform (`og:image` or official YouTube thumbnail endpoint).
2. **Never** use generated, random, or unrelated destination photos as video covers.
3. **Never** hotlink signed/expiring CDN URLs (`fbcdn.net`, `cdninstagram.com`, `tiktokcdn.com`) in `src/data/programs.json`.
4. **If an original thumbnail cannot be retrieved**, leave `"thumbnail": null` so `VideoSection.jsx` displays the explicit localized missing-thumbnail state until the owner supplies the original image manually.
5. **Do not duplicate files** if a verified local thumbnail for the same video URL already exists in `public/assets/videos/`.

---

## 2. Step-by-Step Process for Adding a New Video

### Step 1 — Choose a unique, descriptive filename
Save all thumbnails inside `public/assets/videos/` using lowercase kebab-case:

```text
public/assets/videos/<program-id>-<platform>-thumb.jpg
```

Examples:
- `public/assets/videos/trabzon-fb-thumb.jpg` (existing)
- `public/assets/videos/istanbul-ig-thumb.jpg`
- `public/assets/videos/istanbul-yt-thumb.jpg`
- `public/assets/videos/istanbul-tt-thumb.jpg`

### Step 2 — Retrieve the original thumbnail

#### Option A: YouTube (`youtube.com` / `youtu.be`)
Extract the 11-character `<VIDEO_ID>` and download its official thumbnail:

```powershell
$videoId = "<VIDEO_ID>"
$out = "public\assets\videos\<program-id>-yt-thumb.jpg"
Invoke-WebRequest -Uri "https://i.ytimg.com/vi/$videoId/hqdefault.jpg" -OutFile $out -UseBasicParsing
```

*(Optionally try `maxresdefault.jpg` first if higher resolution is available, falling back to `hqdefault.jpg`.)*

#### Option B: Facebook / Instagram / TikTok (Open Graph `og:image`)
> **Note:** TikTok's `/oembed` endpoint can return `HTTP 200` **without** `thumbnail_url`. Always extract `og:image` directly instead of relying on TikTok oEmbed alone.

```powershell
$videoUrl = "<ORIGINAL_VIDEO_URL>"
$out = "public\assets\videos\<program-id>-<platform>-thumb.jpg"

$res = Invoke-WebRequest -Uri $videoUrl -UserAgent "WhatsApp/2.23.20.0" -MaximumRedirection 5 -UseBasicParsing
$match = [regex]::Match($res.Content, 'property=["'']og:image["''][^>]*content=["'']([^"'']+)["'']')
if (-not $match.Success) {
  $match = [regex]::Match($res.Content, 'content=["'']([^"'']+)["''][^>]*property=["'']og:image["'']')
}
if (-not $match.Success) {
  Write-Error "og:image not exposed for $videoUrl — leave thumbnail as null or supply original frame manually."
} else {
  $imgUrl = $match.Groups[1].Value -replace '&amp;', '&'
  Invoke-WebRequest -Uri $imgUrl -OutFile $out -UseBasicParsing
  Write-Output "Saved $out"
}
```

#### Option C: WhatsApp-shared links or restricted posts
1. Open the shared link to resolve the original platform URL (Facebook, Instagram, TikTok, or YouTube).
2. Run Option A or B against that original URL.
3. If the platform restricts metadata access, ask the owner for the original cover image/frame and save it under `public/assets/videos/`. Otherwise set `"thumbnail": null`.

### Step 3 — Verify the downloaded image
Confirm the file is a real image (not an HTML error/login page) with reasonable dimensions:

```powershell
python -c "from PIL import Image; im=Image.open(r'public\assets\videos\<FILENAME>.jpg'); print(im.format, im.size, im.mode)"
```

Expected output example: `JPEG (780, 1387) RGB`.
Visually open the image once to confirm it matches the exact video URL.

### Step 4 — Add the entry to `src/data/programs.json`
Append an entry inside the target program's `"videos"` array using the **local relative path** (`/assets/videos/...`):

```json
{
  "platform": "Instagram",
  "url": "https://www.instagram.com/reel/<CODE>/",
  "thumbnail": "/assets/videos/<program-id>-ig-thumb.jpg",
  "title": {
    "ar": "شاهد فيديو الرحلة",
    "en": "Watch Trip Video",
    "tr": "Tur Videosunu İzleyin"
  }
}
```

- Supported `"platform"` labels: `"Facebook"`, `"Instagram"`, `"YouTube"`, `"TikTok"`, etc.
- No changes to `VideoSection.jsx` are required — multiple videos per program automatically render in a responsive grid.
- If the original thumbnail could not be obtained, use `"thumbnail": null`.

### Step 5 — Rebuild and verify before deployment
```powershell
npm.cmd run build
npm.cmd run preview
```

Confirm:
1. The new thumbnail appears inside `dist/assets/videos/`.
2. The video card displays the thumbnail with the centered Play icon.
3. Clicking the card opens the exact original URL in a new tab (`target="_blank" rel="noopener noreferrer"`).
4. Zero temporary external CDN URLs exist in `src/data/programs.json`.
