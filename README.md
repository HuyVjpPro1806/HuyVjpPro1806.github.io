# Blue Team Lab · HuyVjpPro1806

This personal website brings together 14 labs from the [Blue_Team_Lab repository](https://github.com/HuyVjpPro1806/Blue_Team_Lab/tree/main/Lab). When you open a lab, the site loads its original Markdown write-up and displays the text, evidence screenshots, tables, code, and table of contents.

## Run locally

Extract all files into the same folder and open `index.html` in your browser. You can also run `python -m http.server 8000` from that folder and open `http://localhost:8000`. The site retrieves write-ups from the public repository through `raw.githubusercontent.com` and loads the Markdown reader from jsDelivr. You need an internet connection to read write-ups and view evidence screenshots.

## Publish on GitHub Pages

1. Create a public repository named `HuyVjpPro1806.github.io` under the `HuyVjpPro1806` account.
2. Place `index.html`, `style.css`, `site.js`, `writeups.js`, and `labs.js` in the root of the `main` branch.
3. Under **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, and click **Save**.
4. When GitHub Pages finishes publishing, open `https://huyvjppro1806.github.io/`.

To update an existing write-up, edit its Markdown or evidence screenshots in `Blue_Team_Lab`. Update `labs.js` when adding a lab or changing its path. The `date` field is the lab folder’s last update date in Vietnam time. The `path` field is relative to the `Lab/` directory and includes the Markdown filename.

## Artwork

The site loads artwork directly from JoJo Portal when an internet connection is available.

- [Stardust Crusaders key visual](https://jojo-portal.com/anime/sc/), JoJo Portal.
- [Stardust Crusaders Episode 1 stills](https://jojo-portal.com/anime/sc/story/#story01), JoJo Portal.
