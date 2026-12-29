# EDG Custom Themes

A Chrome extension that gives [Extreme Demon Gacha](https://demongacha.com) cleaner layouts, colours and card styles.
Pick a preset, then change any part of it. Unofficial, and only changes how the site looks: it never clicks, plays or sends anything for you.

## Try it

1. Open `chrome://extensions` and switch on **Developer mode**.
2. Choose **Load unpacked** and pick this folder.
3. Open demongacha.com and click the extension's icon. Settings open beside the page and apply as you change them.

## How it works

- `settings.js` lists every option and preset once. The panel, the page and share codes are all built from it, and `node settings.test.js` checks it.
- `content.js` marks the page with the chosen settings; the style sheets do the rest.
- `themes/colors.css` holds the colours, `layout.css` the menu, home page and hidden parts, `cards.css` the card styles and list view, `base.css` everything shared.
- To add a preset, add one line to `presets` in `settings.js`. Its picture is drawn automatically.
