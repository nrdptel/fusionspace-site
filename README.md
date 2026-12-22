<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/brand/readme-banner-dark@2x.png">
  <source media="(prefers-color-scheme: light)" srcset=".github/brand/readme-banner-light@2x.png">
  <img alt="fusionspace.co · FS · SITE 001" src=".github/brand/readme-banner-dark@2x.png" width="100%">
</picture>

# fusionspace.co

This is the source of fusionspace.co, FusionSpace's front page (`FS · SITE 001`). The page shows
what I make under the name FusionSpace. It opens with HPR Sim's own flight, then its check against
real flights, its output, what comes next with each product's status, the brand system's tools,
and the four older web tools, which stay on it until their rebuilds in FusionSpace HPR ship.

It's one static page: plain HTML and CSS, with two small scripts, one for the theme switch and one
that redraws the page's two figures to fit. It's built on the
[FusionSpace design system](https://github.com/nrdptel/fusionspace-design)'s web rules, as a front
page (the system's `product/principles.md`, *Three levels*). There's no build step: `site/` is what
the host serves.

## What's here

| Path | What |
|---|---|
| `site/index.html` | The page: HPR Sim's flight, its check against 60 logged flights, its output in a terminal, what comes next, the brand system's tools, the web tools, and how I build them. Each figure is drawn into the page too, so it shows without the script |
| `site/404.html` | The page for an address that doesn't exist |
| `site/site.css` | The page's own layout, on the design system's roles |
| `site/flight.js` | Redraws the flight and the 60-flight check at the width they're shown, and lets a reader move along the flight with a pointer or the arrow keys. The flight is HPR Sim 0.1.0's recording of Loft Demo 54mm on an H54 |
| `site/fusionspace.css` | The design system's stylesheet, copied unchanged (Apache-2.0) |
| `site/fonts.css`, `site/fonts/` | Archivo (with its wide cut for headings) and Cascadia Mono, self-hosted (SIL OFL) |
| `site/theme.js` | The theme switch: Auto, Light, Dark, Field |
| `site/notice.js` | The notice strip under the header and the line at the footer's end, picked in the reader's browser by date: an exact copy of `theme/awareness.js` from [the HPR repository](https://github.com/nrdptel/fusionspace-eridanus/blob/main/theme/awareness.js), whose table names each notice's organizer and when it was read ([ADR-275](https://github.com/nrdptel/fusionspace-eridanus/blob/main/docs/decisions/0275-the-2026-10-14-awareness-and-care.md)). Copy it over when that file changes; a year after its oldest row was read it shows nothing, and the checks fail, until it's copied again |
| `site/sw.js` | Removes the service worker the previous site installed |
| `site/_headers`, `site/_redirects` | Response headers (a strict content security policy) and redirects from the previous site's pages, for Cloudflare Pages |
| `.github/workflows/ci.yml` | The checks, and the deploy to Cloudflare Pages once they pass on `main` |
| `site/brand/` | The FusionSpace lockup, mark, icons, link preview and the email signature's logo (not openly licensed; see [notices](THIRD-PARTY-NOTICES.md)) |
| `comparisons.json` | The committed comparisons a claim such as "faster" may link to |
| `checks/` | The checks below, needing Node and Chrome, and Playwright's WebKit for the WebKit pass |
| `package.json`, `package-lock.json` | The checks' one dependency, Playwright, pinned, for the WebKit pass |

## Checks

Each needs [Node](https://nodejs.org/) 22 or later and Google Chrome (or Chromium; set `CHROME`
to its path if it isn't in the usual place).

```sh
node checks/check.mjs                 # the page, at every width, in every theme
node checks/figure.mjs                # the flight clear of the headline, at every width
node --test checks/checks.test.mjs    # the checks' own tests
node checks/links.mjs                 # links and release numbers (needs a network)
```

The page check and the tests also run in WebKit, the engine Safari is built on, which sizes some
boxes differently from Chrome. That needs Playwright's WebKit build, once:

```sh
npm ci && npx playwright-core install webkit   # add --with-deps on Linux
node checks/check.mjs --browser webkit
CHECK_BROWSER=webkit node --test checks/checks.test.mjs
```

CI runs the page check and the tests in Chrome on Linux, macOS and Windows, and in WebKit on Linux
and macOS. It runs the link check on Linux. On `main`, once they pass, it deploys the site (see
below).

### Nothing clipped

`check.mjs` serves `site/` locally, with the headers in `site/_headers`. It lays every page out at
each width from 320 to 1,920 px, 40 px apart, and on both sides of each breakpoint in the
stylesheets. It does that in the light and dark themes, as the system asks for them, and in the
field theme, as a reader picks it. It fails when:

- the page is wider than the window;
- a box cuts off or scrolls its content: an ellipsis, a table that scrolls sideways, too much text
  for a fixed height;
- a box around text cuts it, by overflow, a clip-path or paint containment;
- text or a box reaches past the window's left, right or top edge, or past its bottom when it's
  fixed to the window;
- a box reaches past its parent's content, into the page's margin;
- a line of text reaches past the content of the box it's set in, out of a chip or over its border;
- two pieces of text overlap, or something else, or nothing, is drawn at a control's centre;
- CSS draws text, or a clip-path takes a shape other than `inset()` or a corner cut off the top
  right, since neither can be measured. The corner cut is the designation tag's, and it's measured
  against each line of text;
- a font doesn't load, or the browser reports an error, such as a request the security policy
  refused.

### The flight clear of the headline

On a wide window the headline and its buttons sit over the flight, in the sky above its descent.
`flight.js` grows the chart until the flight passes at least 40 px under them. `figure.mjs` lays
the page out at each width `check.mjs` uses, in the light and field themes. It fails when a point
of the flight's line, or an event's label, comes within 16 px of the words, or when a label of
either figure reaches past its drawing.

### No claim without a comparison

Anything that compares is a claim. That's any "than" ("smaller error than", "more reliable than")
and any multiple, wherever it stands ("twice", "doubles", "ten times", "10×", "one third"). Words
such as "better", "fastest", "most accurate" or "outperforms" are claims too. A claim passes only
in the same block of text as a link to one of the comparisons in `comparisons.json`. Each of those
is committed with its inputs and the tools' versions.

Some text can't carry a link: the title, the description and social-card tags, and attributes such
as `alt` and `aria-label`. A claim there always fails. Plain comparisons and multiples are caught
too ("wider than the window", "half the flights"), so I word them another way. Only "rather than"
and "other than" pass.

### Nothing from elsewhere

Every file the page loads comes from the site itself.

### The checks can fail

All but two of the pages in `checks/canaries/` are built to fail one way. The tests require the
check to find exactly that problem there. The other two, a clean page and a claim beside its
comparison, must pass, and so must the site.

A canary built on one engine's layout says what the other finds. `chip-icon.html` is a status chip
whose icon WebKit sized as nothing. It fails in WebKit and passes in Chrome, which lays it out
right.

### Links and releases

`links.mjs` fails on a link out of the site that doesn't answer. It also fails when a release
number the page states isn't the latest on PyPI and crates.io.

## Publishing it at fusionspace.co

Cloudflare Pages serves the site, as it did the site before it. CI's `deploy` job uploads `site/`
with [wrangler](https://developers.cloudflare.com/workers/wrangler/) (Pages' Direct Upload) once
every check has passed on `main`. Without the two secrets below, it warns and does nothing.

Deploying this way, rather than through Cloudflare's Git integration, means a deploy only follows
green checks. A project made with the Git integration can never be switched to Direct Upload later.
And no Cloudflare app needs access to the GitHub account.

Setting it up and moving the domain takes the eight steps below. All eight are done, and they stay
here for a rebuild. On October 17, 2026, `fusionspace-landing` was archived, its secrets and Cloudflare API token removed, and its
Pages project deleted, so there's no old site to go back to. Cloudflare's menus move from time to
time, so a label may differ. Its guides to
[API tokens](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/),
[Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) and
[custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) have the
current ones.

1. Create an API token. In the Cloudflare dashboard, go to *My Profile* → *API Tokens* → *Create
   Token* → *Custom token*. Set the permission to *Account* · *Cloudflare Pages* · *Edit*, and the
   account resources to the account that owns the site only. Then *Continue to summary* → *Create Token*, and copy the
   token, since it's shown once.
2. Add the repository's secrets. Run `gh secret set CLOUDFLARE_API_TOKEN -R
   nrdptel/fusionspace-site` and paste the token. Then run `gh secret set CLOUDFLARE_ACCOUNT_ID -R
   nrdptel/fusionspace-site` and paste the account ID. That's the long hex string in the
   dashboard's address, or on the *Workers & Pages* overview.
3. Run CI on `main` again (*Actions* → *CI* → *Run workflow*, or `gh workflow run ci.yml -R
   nrdptel/fusionspace-site --ref main`). The `deploy` job creates the `fusionspace-site` project
   (production branch `main`) and deploys. Look it over at `fusionspace-site.pages.dev`. Leave the
   project's Web Analytics off, and leave the zone's Rocket Loader and other injected scripts off
   too. The page allows only its own scripts, so an injected one would be refused, and it would
   load something from another site.
4. Note how `www` reaches the site today. `https://www.fusionspace.co` answers with a redirect to
   `https://fusionspace.co`. See whether that's a rule in the zone (*Rules* → *Redirect Rules*, or
   *Bulk Redirects*) or the old Pages project's own `www` domain. You'll need it in step 6.
5. Move the domain, in one sitting. Between these two the domain serves nothing, and a new
   certificate takes a few minutes:
   - In the old project (`fusionspace-landing`) → *Custom domains*, remove `fusionspace.co` and
     `www.fusionspace.co`.
   - In the new project → *Custom domains* → *Set up a custom domain* → `fusionspace.co`. Then, in
     the zone's *DNS* → *Records*, confirm the `fusionspace.co` record points at
     `fusionspace-site.pages.dev`.
6. Keep `www` redirecting. If the redirect was a zone rule, nothing more is needed. If it came from
   the old project, add `www.fusionspace.co` to the new project's custom domains. Then add a
   Redirect Rule from `www.fusionspace.co/*` to `https://fusionspace.co/${1}` (301).
7. Check it in a private window. A browser that visited the old site may show its cached copy
   once, until `site/sw.js` removes the old service worker. <https://fusionspace.co> shows
   `FS · SITE 001` at the top, and <https://www.fusionspace.co> leads there.
   <https://fusionspace.co/projects/charge> leads to Charge, and the browser's console shows no
   errors.
8. Retire the previous site, in this order. First, on GitHub, delete `fusionspace-landing`'s
   `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets and archive the repository
   (*Settings* → *Archive this repository*). Without them, its deploy workflow can't recreate a
   project. Then delete its Cloudflare Pages project, or keep it a while as a fallback.

## License

The code and text are licensed under either of [MIT](LICENSE-MIT) or
[Apache-2.0](LICENSE-APACHE), at your option. The FusionSpace name, the lockup, mark and icons in
`site/brand/`, and the icons drawn in the page are not: see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
