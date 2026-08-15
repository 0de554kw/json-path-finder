<a href="#"><img alt="first release" src="https://img.shields.io/badge/release-v1.0-brightgreen.svg" /></a>


<strong>JSON Path Finder</strong> is a web-app designed to take some of the hassle out of accessing JSON data with dot/bracket notation.

<a href="http://jsonpathfinder.com" target="_blank">Give it a whirl</a>

## Features

- Display JSON data in a collapsible/expandable tree structure
- Output the dot-notation of the currently selected piece of data
- Edit, minify, and prettify JSON

## Local development

Install Node.js 18 or newer and pnpm 9, then run:

```sh
npm install --global pnpm@9
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:5173>.

## Production build

```sh
pnpm build
pnpm preview
```

The generated static site is written to `dist/`.

## Demo

<img src="http://i.imgur.com/NH4XA5Z.gif"></img>
