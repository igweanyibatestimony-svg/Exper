# Exper

Exper is a lightweight, browser-based expense tracker. It lets a person record income and expenses, see a live balance summary, filter their records, and keep their data in the browser on the device they use.

## What it does

- Adds income and expense transactions with a description and category
- Calculates balance, total income, and total expenses
- Saves transactions in `localStorage` so they remain after a refresh
- Filters transactions by type and searches descriptions or categories
- Deletes individual transactions and can clear all saved records after confirmation
- Provides an export of saved transactions as a JSON file

## Pages

- `index.html` — a short introduction and links to the tracker and guide
- `new.html` — the working expense tracker
- `guide.html` — how Exper stores and handles data

## Technology

The project is a static website built with vanilla HTML, CSS, and JavaScript. It has no package manager, build process, external API, or third-party dependency.

## Project structure

```text
index.html      Home page
new.html        Expense tracker
guide.html      Usage and privacy guide
new.css         Shared responsive styles
java-1.js       Tracker behaviour and local data handling
README.md       Project documentation
```

## Run locally

Open `index.html` in a modern browser. For the most reliable `localStorage` behaviour, serve the folder with any static web server, for example:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

Upload the contents of this repository to any static hosting provider. No build command or environment variables are needed.

## Data and limitations

Transactions are only stored in the current browser's local storage; they are not synced, backed up automatically, shared between devices, or protected with authentication. Export records if a backup is needed. Currency display is USD.
