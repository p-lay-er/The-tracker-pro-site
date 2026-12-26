# The-tracker (TT) website

The public website for The-tracker, an iPhone expense tracker for India that reads bank emails on the device.

**Live site:** https://p-lay-er.github.io/The-tracker-pro-site/

Feedback is welcome in [Issues](https://github.com/p-lay-er/The-tracker-pro-site/issues) or on [LinkedIn](https://www.linkedin.com/in/lay-p/). Please don't post real bank emails or account details in an issue; they are public.

## Working on the site

Plain HTML, CSS and JavaScript with no build step. Only `public/` is deployed.

```bash
python3 -m http.server 8000 --directory public   # preview at http://localhost:8000
./check.sh                                        # run before pushing
```

- Google Form links are in `public/js/config.js`.
- `public/js/banks.js` is generated from the app; don't edit it.
- To replace a screenshot, save the new one under the same name in `public/assets/screenshots/`.
