# Catalog Viewer

**Author**: Harrison Goeldner  
**Date**: March 1, 2026  

🔗 [Live Demo](https://catalog-viewer.funkyavocado.dev)

## Overview

A client-side web application that allows users to upload a CSV containing a catalog of items. The application parses the CSV file using vanilla JavaScript and displays the contents as a grid of cards to browse. Each card can be clicked, bringing up a Bootstrap modal with more details.

## Features

**Dark Mode Toggle:** A button at the bottom of the page toggles between light and dark mode via a JavaScript event listener that updates the root `data-bs-theme` attribute. The theme choice persists in `sessionStorage` for the duration of the session.

**Interactive Genre Filtering:** Clicking the genre label on any card automatically filters the catalog for that genre, allowing for quick browsing.

**Reduced Motion Accessibility:** If the user has reduced motion enabled in their browser, the webpage respects that preference and reduces motion accordingly.

## Technical Highlights

- Converting the `.csv` file to a list of objects was the first hurdle. A file input button handles the file selection, and a JavaScript function opens, parses, and maps the contents to the `CatalogItem` class. A `toCard` method on `CatalogItem` handles adding HTML to the DOM, with a `renderCatalog` function iterating over the array to render each item.
- Implementing filtering and sorting required some experimentation to find the right approach. Upon any change to the filter or sort selectors, `renderCatalog` re-runs, filtering and sorting the catalog before repopulating the DOM. A `sortStrategy` object was used to hold all sort strategies, eliminating a chain of if/else statements.
- Bootstrap modal initialization caused some unexpected issues. The root cause was that the custom JS was loading before Bootstrap, causing the modal to initialize before Bootstrap was ready. Reordering the script tags and deferring modal initialization until it was actually needed resolved the issue.

## File Structure

```text
/ (Root)
├── index.html          # Main HTML entry point
├── css/
│   └── styles.css      # Custom stylesheet
├── img/
│   ├── favicon-32x32.png
│   ├── icon.png        # Site icon
│   └── menu.png
└── js/
    └── script.js       # Main logic script
```

## References

**Documentation**
- [JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference) — MDN reference for JavaScript functions and APIs
- [Bootstrap Docs](https://getbootstrap.com/docs/5.3/getting-started/introduction/) — used for grid layout, modals, and theming

**Assets**
- Logo/favicon sourced from [Flaticon](https://www.flaticon.com/free-icon/text-book_7505034?term=textbooks&page=1&position=9&origin=search&related_id=7505034)

## AI Usage

[Gemini](https://gemini.google.com) Pro was used to explain JavaScript functions, suggest solutions when stuck, and assist with understanding the Bootstrap class system. It was not used to generate any of the code.
