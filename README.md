![Frontend Projects](cover.svg)

# Frontend Projects

HTML, CSS aur JavaScript projects — small, genuinely working mini-apps by **Syed Eman (CodeWithSyed786)**, built while learning frontend development. Plain HTML/CSS/JS only: no build step, no frameworks, easy to read and edit.

## Projects

| Project | What it does | Open |
|---|---|---|
| Calculator | Working calculator — add, subtract, multiply, divide, percent, keyboard support | [calculator/](calculator/) |
| Todo List | Add, complete and delete tasks — saved in your browser (localStorage) | [todo/](todo/) |
| Color Palette | Generate colour palettes and click any colour to copy its hex code | [color-palette/](color-palette/) |

Start from the landing page: [index.html](index.html) links to all three.

## How to run

No install needed. Either:

1. Open `index.html` directly in your browser, or
2. Run a tiny local server from this folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000

Each mini-app is a single `index.html` with inline CSS and JavaScript, so you can open, read and change it easily.

## Honest status

These are practice / learning projects — small and simple on purpose, but they really work. They are not production products. More mini projects will be added as I learn.

## Tech

- HTML5, CSS3, vanilla JavaScript
- No dependencies, no build tools

## Test

```bash
node test.js
```

Checks the landing page links and each mini-app's title, viewport, back link and button.
