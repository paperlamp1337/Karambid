# Karambid

Look up a skin, compare listings and see what it sold for. Track CS2, Rust and S&box inventories for free.

[Open Karambid in your browser](https://karambid.com/?via=github) · [Get Karambid for Windows](https://github.com/paperlamp1337/Karambid/releases/latest)

### In your browser

Browse without an account. [Check an inventory](https://karambid.com/?via=github#/vault) with a public Steam link or sign in through Steam. The website only sees public items.

### On Windows

Quit any old copy from the tray, then pick a file from the [latest release](https://github.com/paperlamp1337/Karambid/releases/latest).

- **Setup (.msi)** adds Karambid to Start. It checks GitHub at startup and installs verified updates on the next launch. You can turn this off in Settings.
- **Portable (.zip)** updates manually. Extract both files and run **Karambid.exe**.

For private items and CS2 Storage Units, open **Stash** and approve with Steam Guard. Storage is read-only. Move items in CS2.

Closing the window keeps alerts running. Choose **Quit** in the tray to exit.

Windows x64 · .NET Framework 4.8 · Edge WebView2. Windows may show an unknown publisher warning. The first download has no Windows publisher signature. Check its SHA-256 against the release. Future automatic updates require a Karambid signature and a matching installer hash.

This repository contains the Windows releases and the [public sales updater](.github/workflows/sales.yml). It checks CS2 and Rust sales from Skinport every 20 minutes when GitHub Actions runs on schedule. Provider data can be older. The updater handles public prices and volumes only.

Independent project. Not affiliated with Valve.
