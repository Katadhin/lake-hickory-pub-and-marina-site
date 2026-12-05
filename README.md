# LR Prevailing Path — site template

The reusable starter every property on the platform begins from. It carries the
LR Prevailing Path house look (warm paper, green accent, Instrument Serif + IBM Plex)
and one working self-updating surface. You copy it, then reskin and fill it.

Full method: `../docs/BUILD-A-PROPERTY-GUIDE.md`.

## Use it

```
cp -R site-template <property>-site
cd <property>-site
npm install
npm run dev        # http://localhost:4321
npm run build      # static output to dist/
npm run preview    # serve the built dist/
```

## What is here

```
src/
  layouts/Base.astro     page shell + the noindex gate + house fonts
  pages/index.astro      LABELED EMPTY sections you fill + a working next-event block
  components/Wordmark.astro  placeholder wordmark, swap for the real logo
  data/events.json       example data the next-event surface reads
  styles/global.css      the house system as TOKENS you change to reskin
public/
  robots.txt             the noindex gate
  assets/                your images
```

## Reskin, in order

1. `src/styles/global.css` — change the color and type TOKENS at the top. That is most of the look. Update the font `<link>` in `Base.astro` to match any new fonts.
2. `src/pages/index.astro` — fill each labeled section with your content. Every real claim traces to a fact or data file, not a guess.
3. `src/components/Wordmark.astro` — swap for the real logo.
4. `src/data/events.json` — your own dated entries. The next-event block updates itself from this; you do not touch its logic.

## Keep the noindex gate on

Ships noindex on purpose. Remove only at go-public, with the owner's go-ahead:
1. Delete the `noindex, nofollow` meta tags in `src/layouts/Base.astro`.
2. Remove the `Disallow: /` in `public/robots.txt`.
3. Set the real `site` in `astro.config.mjs`.

## Deploy

Netlify preview first, GitHub second. Never push without the owner's go-ahead in chat. Full steps in the guide, section 6.
