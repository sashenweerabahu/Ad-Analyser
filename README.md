# SW® Ad analyser

By Sashen Weerabahu. Attach a Facebook or Instagram ad and get a creative score, target audience, captions, hashtags, Ads Manager steps, budget and return estimate.

No server and no build step. It runs on Google Gemini's free tier.

## Put it online

1. Create a **public** GitHub repository, for example `ad-analyser`.
2. Choose **Add file > Upload files** and drag in everything from this folder, including the `fonts` folder. Commit.
3. Open **Settings > Pages**. Under *Build and deployment* choose **Deploy from a branch**, then branch **main** and folder **/ (root)**. Save.
4. After a minute or two it is live at `https://YOUR-USERNAME.github.io/ad-analyser/`.

## Connect the free AI

1. Create a key at https://aistudio.google.com/apikey
2. On the site, choose **Connect free AI**, paste the key and connect.

**Never put the key in these files.** The repository is public and anyone could use it. The site keeps the key in your browser and sends it only to Google. Anyone else who opens the site needs a key of their own.

On the free tier Google may use what you send to improve its products. Don't upload confidential client work.

## Good to know

- Plans and brands are saved in your browser only. Use **Back up my data** to move them or keep them safe.
- Videos under 14 MB are analysed whole, with sound. For longer ones, 8 frames are analysed.
- If the free limit runs out on one model, the next is tried. Model names are at the top of `ai.js`.
- Scores, costs and returns are estimates. Log real results to improve later plans.
