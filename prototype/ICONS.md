# App icon files

Source art: "M + quill" in light sage (#E9F7DB) on a dark green → black gradient.

| File | Use |
|---|---|
| icon-1024.png | Square master. Anything that rounds corners itself (app stores) |
| apple-touch-icon.png (180) | iPhone "Add to Home Screen" — SQUARE on purpose; iOS rounds it |
| icon-192.png, icon-512.png | Web app manifest, purpose "any" (square) |
| icon-maskable-512.png | Web app manifest, purpose "maskable" (Android) — logo shrunk to 80% and centered so it survives circle crops |
| icon-rounded-1024.png, icon-rounded-256.png | Apple-style rounded corners (continuous "squircle") with transparent corners — previews and inside the app (welcome screen) |
| favicon-64.png, favicon-32.png | Browser tab icon |

**Rule:** never ship a pre-rounded icon as the installed app icon. Phones add their own mask, and pre-rounded files get rounded twice with dark slivers in the corners. Use the square files for installs; use the rounded files only where the app shows the icon itself.

HTML head:
```html
<link rel="icon" type="image/png" href="icons/favicon-64.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#33452A">
```
