// Marks <html> with the chosen settings; the style sheets do the rest. It never clicks, plays or sends anything.
const root = document.documentElement;
const user = document.createElement('style');
const lightDevice = matchMedia('(prefers-color-scheme: light)');
let latest = {};

// Black or white text, whichever reads better on the chosen accent
const inkOn = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#000' : '#fff';
};

function apply({ settings, picture, off }) {
  for (const k of Object.keys(root.dataset)) if (k.startsWith('edg')) delete root.dataset[k];
  user.textContent = '';
  if (off) return;
  const s = EDG.clean(settings);
  if (s.mode === 'auto') s.mode = lightDevice.matches ? 'light' : 'dark';
  const own = typeof picture === 'string' && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(picture);
  if (s.backdrop === 'own' && !own) s.backdrop = 'plain';
  root.dataset.edg = '';
  for (const [k, [, kind]] of Object.entries(EDG.options)) {
    if (kind === true) root.dataset[`edg-${k}`.replace(/-(.)/, (_, c) => c.toUpperCase())] = s[k] ? 'on' : 'off';
    else if (kind !== 'color' && !Array.isArray(kind)) root.dataset[`edg-${k}`.replace(/-(.)/, (_, c) => c.toUpperCase())] = s[k];
  }
  user.textContent = `html:not(${'#x'.repeat(24)}){--edg-accent:${s.accent};--edg-ink:${inkOn(s.accent)};--size:${s.size}px;--gap:${s.gap}px;--corner:${s.corners}px;--scale:${s.text / 100};--backdrop-dim:${s.dim}%;${s.backdrop === 'own' ? `--picture:url(${picture});` : ''}}`;
  if (!user.isConnected) root.append(user);
}

const saved = () => chrome.storage.local.get(['settings', 'picture', 'off']);
saved().then((s) => apply((latest = s)));
chrome.storage.onChanged.addListener(async () => apply((latest = await saved())));
lightDevice.addEventListener('change', () => apply(latest));
