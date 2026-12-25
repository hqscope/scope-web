# Scope web design system

The home page puts the three student apps side by side on a white background.
Each app has a familiar object, a short description, and a direct link to get it.
On phones the objects sit beside their labels in a single column.

## Type and color

Schibsted Grotesk carries the interface, headings, and body text. Titles have a
weight of 550, tight spacing, and balanced lines. Reading text is 17px with a
line height of 1.72. Use sentence case and keep each paragraph under about 70
characters per line on desktop.

The Tailwind theme in `src/app/globals.css` defines the shared colors.

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#ffffff` | Page background |
| `ink` | `#241e18` | Titles, links, primary actions |
| `ink-soft` | `#3d352d` | Body copy |
| `stone` | `#6b635b` | Captions, secondary text, navigation |
| `wash` | `#f6f5f2` | Light controls and selected rows |
| `line` | `#e7e3dd` | Rules and borders |
| `red` | `#c42b26` | Scope mark, focus rings, small active indicators |
| `red-deep` / `red-tint` | `#a3221e` / `#fbeceb` | Error text and highlights |
| `pen` | `#2447c9` | Notebook plots |

## Page structure

- Wrap each page in `PageShell` from `src/components/site/`. It provides the skip
  link, main landmark, navigation, search, and footer directory. Scope Neuro uses
  the standalone version with its own navigation.
- The shared layouts and transparent WebP illustrations live in
  `src/components/desk/`. `AppShelf` renders home and campus landing pages.
  `DeskPage` pairs a title, description, and actions with a single object.
  `DeskMessage` handles short flows like sign-in and confirmation.
- Use `DeskSection`, `DetailsList`, `ReadingList`, and `ProductQuestions` for
  information that follows the introduction. Let whitespace and fine rules
  separate sections. Give interactive examples and product screenshots a frame.
- Use `PageHead` and `ArticleShell` for guides, comparisons, and policies.
  Keep each outline entry in document order and give its heading or section the
  matching ID. The right-hand outline follows the current section on desktop.
  On phones it opens above the text. Tables scroll within their own region.
- Use `buttonClasses` or `ButtonLink` for actions, `StoreLink` for store visits,
  and `.link` in paragraphs. The homepage uses quieter controls so all three
  apps have equal visual weight. On touch screens, where Chrome can't add an
  extension, `SendToLaptop` takes the place of the Chrome Web Store link.

## Interaction and search

The magnifier in the header opens the `SiteSearch` dialog. Command-K or Control-K opens it. Arrow keys move through
matches, Enter follows the selected link, and Escape returns to the page.
Search runs in the browser. See the [search index instructions](../README.md#search-index)
when content changes.

Keep the example course search on the extension page separate from site
search. Its files and answers are samples. The Lectra gallery, notebook plot,
Polya modes, and Agent Workspace example change only in response to the reader.
Motion on the app illustrations respects reduced-motion preferences.
