# The-tracker (TT) website

The public website for The-tracker, an expense tracker for India, for iPhone and Android, that reads bank emails on the device.

**Live site:** https://p-lay-er.github.io/The-tracker-pro-site/

Feedback is welcome in [Issues](https://github.com/p-lay-er/The-tracker-pro-site/issues) or on [LinkedIn](https://www.linkedin.com/in/lay-p/). Please don't post real bank emails or account details in an issue; they are public.

## Android downloads

APKs are published as [releases](https://github.com/p-lay-er/The-tracker-pro-site/releases/latest) on this repo, not committed to it. Name the release asset `TT.apk` exactly, so that the site's [download link](https://github.com/p-lay-er/The-tracker-pro-site/releases/latest/download/TT.apk) keeps working. When the version or size changes, update the text in `public/index.html`.

## Working on the site

Plain HTML, CSS and JavaScript with no build step. Only `public/` is deployed.

```bash
python3 -m http.server 8000 --directory public   # preview at http://localhost:8000
./check.sh                                        # run before pushing
```

- Google Form links are in `public/js/config.js`.
- `public/js/banks.js` is generated from the app; don't edit it.
- The iOS / Android switch sets `data-os` on `<html>`. Mark anything that belongs to one app with `data-for="ios"` or `data-for="android"`.
- Android screenshots are in `public/assets/screenshots/android/`, made from `docs/screenshots/android/` in the app repo.
- Screenshots (`public/assets/screenshots/`, 780 px wide WebP) and recordings (`public/assets/clips/`, silent MP4 plus a WebP first frame) use invented data. To replace one, save the new file under the same name.
