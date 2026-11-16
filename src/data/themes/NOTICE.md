# Third-party notice: theme presets

`presets.json` contains colour, font, radius and shadow values for built-in themes taken from
**tweakcn** (https://github.com/jnsahaj/tweakcn), copyright its contributors, licensed under the
Apache License, Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0).

Changes made: the preset objects were extracted from `utils/theme-presets.ts` into JSON, unchanged
in value. The export format and generator logic in `src/utils/lib/themes.js` follow
`utils/theme-style-generator.ts` and `utils/color-converter.ts`, reimplemented in plain JavaScript.
The output was checked to be identical to tweakcn's for every preset, Tailwind v3 and v4, and the
hsl, oklch, rgb and hex colour formats.

`custom.json` (Sitecraft Forest, Atelier Paper) is original to this project.

tweakcn is a trademark of its authors; this project is not affiliated with or endorsed by them.