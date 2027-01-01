# EDG Custom Themes

A Chrome extension that lets you make [Extreme Demon Gacha](https://demongacha.com) look the way you want.
Start from a preset, change any setting, or click any part of the page to edit it. Unofficial, and only changes how the site looks: it never clicks, plays or sends anything for you.

![The home page with liquid glass over your own picture](docs/home.jpg)

## Install

1. [Download the latest version](https://github.com/LegitFace/edg-custom-themes/releases/latest/download/edg-custom-themes.zip) and unzip it somewhere you'll keep it. The extension stops working if the folder is deleted.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder, the one with `manifest.json` in it.
4. Open demongacha.com and click the extension's icon. Settings open beside the page and apply as you change them.

Works in Chrome and other browsers based on it.

## Update

1. Download the latest version again and unzip it over the old folder, replacing the files.
2. Press the reload icon on the extension at `chrome://extensions`, then refresh the game.

Keep the folder in the same place and your settings stay. If you used `git clone`, run `git pull` instead of step 1.

## What you can do

- Start from a preset, then change the layout, menu, colours, text, cards and more.
- Press **Pick something on the page** and click any part to hide it, recolour it or resize it.
- Undo anything, save your own themes, share them as a code, or keep a backup file.
- Turn on **Liquid glass** for panels, menus and pop-ups that bend what is behind them. It looks best with a soft glow or a picture as the background.
- Press Alt+Shift+E to switch between your theme and the original look. You can change that key at `chrome://extensions/shortcuts`.

![Four of the presets](docs/presets.jpg)

![The settings panel](docs/settings.jpg)

## How it works

- `settings.js` lists every option and preset once. The panel, the page and share codes are all built from it, and `node settings.test.js` checks it.
- `content.js` puts the settings on the page and runs "Pick on page". `panel.js` is the settings panel.
- `glass.js` and `themes/glass.css` make the liquid glass, and `scroll.js` the smooth mouse wheel.
- `themes/colors.css` holds the colours, `layout.css` the menu, home page and hidden parts, `cards.css` the card styles and list view, `base.css` everything shared.
- To add a preset, add one line to `presets` in `settings.js`. Its picture is drawn automatically.
- To add a slider or colour, add one line to `groups` with a css variable name, then use that variable in a style sheet.

Share codes hold settings only. Changes to single parts, your own CSS and your picture stay out of them, so a code from someone else can't hide or fake parts of the page.
