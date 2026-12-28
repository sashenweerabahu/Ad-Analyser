# SW® Ad analyser, version 6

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

## Exact Meta names

Meta publishes no fixed list, and it renames and removes options. So the tool reads the list from your own ad account.

1. Choose **Use my Meta data**, paste a read-only token (`ads_read`) from Graph API Explorer and pick your ad account.
2. The tool saves the interests, demographics and behaviours Meta shows you. Plans then use only names from that list, in Meta's own spelling.
3. The list stays in this browser after the token expires. While a token is active, the tool also searches Meta for niche words. Refresh about once a month.
4. **Save list file** gives you a copy to load in another browser or in the claude.ai version. Don't upload it to GitHub.

Until you connect, the tool shows search words and says clearly that they are not confirmed names. Connecting also replaces estimated costs with your own last 90 days.

## Toolbox

26 jobs in four groups: check the account, control the money, make better ads, test and report. Tools that judge performance need real numbers: in Ads Manager choose Reports > Export table data > CSV, or use **Load from Meta**. The page does the maths and the AI explains it. Add a Day, Age and gender, or Placement breakdown before exporting when a tool asks for it.

Suggestions go to the Approval queue, then to the Change log when you mark them done. The site never changes your ads. Edit `tools.js` to change what a tool does.

## How it decides

- The AI answers yes, partly or no to fixed checks. `data.js` holds the checks and their weights, and the page works out the score.
- Sri Lankan costs in `data.js` come from published agency ranges. Your own logged or Meta results replace them.
- Stop rule: three times your target cost with no result. If the ad really met the target, that would happen about 5% of the time if you check once. Checking every day raises it, so wait at least 3 days.
- Costs and returns are estimates, not promises. The claims check is not legal advice.
