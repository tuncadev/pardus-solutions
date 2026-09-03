# Dynamic case folders

Selected Work reads cases directly from `public/cases/` on every Projects-page request. Each published case owns one folder:

```text
public/cases/
└── example-case/
    ├── case.json
    └── screenshot.webp
```

To add a case, copy an existing case folder, rename it with a unique lowercase kebab-case slug, replace the screenshot, and edit `case.json`. Refresh `/en/work` after saving; no React or registry edit is required.

## `case.json` contract

```json
{
  "slug": "example-case",
  "order": 40,
  "published": true,
  "categoryIds": ["web"],
  "image": { "file": "screenshot.webp", "width": 1440, "height": 900 },
  "factOrder": ["primary", "system", "proof"],
  "nonTranslatableFacts": ["system"],
  "locales": {
    "en": {
      "tag": "Platform type",
      "title": "Example case study",
      "summary": "Concise verified summary.",
      "imageAlt": "Meaningful screenshot description",
      "facts": {
        "primary": { "label": "Role", "value": "Verified role" },
        "system": { "label": "System", "value": "Technology stack" },
        "proof": { "label": "Proof", "value": "Verified evidence" }
      }
    },
    "uk": {},
    "tr": {},
    "uk-ru": {}
  }
}
```

All four locale objects must have the same complete structure as `en`; the shortened objects above only keep this example readable. Supported categories are `web`, `commerce`, and `ai`. Multiple categories are allowed. Set `published` to `false` to keep a folder available without showing it.

`order` is optional and accepts a positive integer. Cases with an order are shown first in ascending numeric order. When multiple cases use the same order, they are sorted alphabetically by slug. Cases without an order follow all numbered cases and are also sorted alphabetically. Gaps such as `10`, `20`, and `30` are recommended because they leave room for later insertions.

The image filename must stay inside its case folder. Update its `width` and `height` whenever the screenshot dimensions change. The server adds the image modification time to its URL, so replacing the image and refreshing the page bypasses stale browser copies.

`npm run build` begins with `npm run cases:validate` and reports malformed JSON, unsupported categories, missing translations, fact mismatches, missing images, or invalid metadata before compiling the site.
