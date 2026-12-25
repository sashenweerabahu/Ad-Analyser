# SW® Ad analyser, version 3

By Sashen Weerabahu. Attach a Facebook or Instagram ad and get a score with numbered fixes, audience, captions, new ad ideas, Ads Manager steps, budget and stop rules.

No server and no build step. All files sit in one folder.

## Put it online or update it

1. Open your GitHub repository, choose **Add file > Upload files** and drag in every file from this folder. Commit. Files with the same name are replaced.
2. First time only: **Settings > Pages > Deploy from a branch > main > / (root)**.
3. Wait two minutes, then reload the site. An old `fonts` folder is no longer needed.

Your saved plans, brands and key stay in your browser when you update.

## Connect the free AI

Create a key at https://aistudio.google.com/apikey, then choose **Connect free AI** on the site.

**Never put a key or token in these files.** Anyone can read a public repository. On the free tier Google may use what you send to improve its products, so don't upload confidential client work.

## Use my Meta data (optional)

Uses a read-only token (`ads_read`) from Graph API Explorer to check interests, estimate audience size and learn from your last 90 days. The token is forgotten when you close the tab.

## How it decides

- The AI answers yes, partly or no to fixed checks. `data.js` holds the checks and their weights, and the page works out the score.
- Sri Lankan costs in `data.js` come from published agency ranges. Your own logged or Meta results replace them.
- Stop rule: three times your target cost with no result. If the ad really met the target, that would happen about 5% of the time.
- Costs and returns are estimates, not promises. The claims check is not legal advice.
