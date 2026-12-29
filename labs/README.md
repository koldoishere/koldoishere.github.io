# Fieldwork by Koldo

Twenty original, AI-assisted interface studies. The gallery opens a working textile studio and loads one app at a time. The sample data is fictional. The apps require no accounts, analytics, remote data services or production credentials.

## Explore

Serve the entire `labs` directory over HTTP so ES modules and gallery return links work.

```sh
python3 -m http.server 8000
```

Visit [the gallery](http://localhost:8000/) or [start with Metroloom](http://localhost:8000/#metroloom). Each project has its own standalone entry under `projects/<slug>/`. Its **Open project** and **Source** links open a new tab.

- Press `/` in the gallery to search. Combine terms with a category, then press Enter to preview the first match.
- Use Up and Down to move through the list, Home and End to reach the edges, and Enter to choose. On small screens open **Projects** first. Escape closes the list.
- Switch between Desktop, Tablet and Mobile to try different layouts without restarting the current app. For a scaled-down desktop or tablet preview, **100%** lets you pan at natural size.
- Use the expand icon beside the Fieldwork wordmark to work at full window width. **Back to gallery** restores your previous preview size and leaves the app running.
- Save or export any work you want to keep before switching projects. Some labs persist data in browser storage. A new tab, different device or separate host may have a different state.

## Verify

Run `bash run-tests.sh` with a recent Node.js release from this directory. It checks the gallery, all twenty deterministic suites and script syntax. Individual README files describe optional browser tests and project-specific limitations. [Project playbook](PROJECT-PLAYBOOK.md) records design principles and goals. [Field notes](FIELD-NOTES.md) documents the comparison and observed results.
