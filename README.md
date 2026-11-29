# Val’s Books

A small, static reading journal with interactive maps for authors’ countries and story settings, plus a browsable book list. The site is plain HTML, CSS, and JavaScript; it has no build step or package dependencies.

## Preview

Open `index.html` in a browser. The page includes an embedded data copy for offline previews. When served over HTTP (including GitHub Pages), it reads the current book list from `vals-books-2026.csv`.

## Update the reading list

Edit `vals-books-2026.csv` and keep its header row and column order. The page uses these columns: Year, Title, Author, Country, Setting, Setting countries, Genres, Original title, First published, Language, Cover, Month. For multiple setting countries, separate country names or two-letter codes with commas or semicolons. Quote CSV cells that contain commas.

Book covers are optional. Put cover images in `covers/` and set the `Cover` cell to its path from the project root (for example, `covers/the-book.jpg`). `config.js` can optionally point to a published Google Sheet CSV; leave it empty to use this repository’s CSV.

## Publish with GitHub Pages

In the repository’s GitHub settings, open **Pages**, choose **Deploy from a branch**, select `main` and the repository root (`/`), then save. GitHub Pages will publish `index.html` and its neighboring assets directly.

## Files

- `index.html` — responsive book journal and interactive maps
- `vals-books-2026.csv` — editable reading log
- `config.js` — optional Google Sheet CSV URL
- `photo.jpg` — page portrait
