# TF2 Server Browser

Team Fortress 2 Server Browser with powerful filtering features.

### [CLICK HERE TO OPEN](https://theothertored.github.io/tf2-server-browser/)

Loads data from [serverbrowser.tf](https://serverbrowser.tf).  
Also try [quickplay.tf](https://quickplay.tf/).

## How to use

The basic functionality of this app is a classic server browser. Select your filters, the server list is narrowed down. Click on column headers to sort the list. Double-click to play, right-click to access more options like favoriting and blacklisting. By default, your last filters, sort and selected tab will be stored in the browser and loaded the next time you open the app. You can adjust this behaviour in settings.

You can save your server or map filters as a preset. Choosing a preset from the dropdown menu restores saved filters. The app remembers all saved presets and which one you used last.

### Name, tags and map filters

TL;DR: `-,things,you,dont,want,+,things,you,want`

- The text you enter is treated as a list of items, separated by commas
- Start an item with `-` to negate (blacklist) it:
    - Use `-` by itself to negate all following items: `allow,-,deny1,deny2`
    - Use `+` to un-negate after a blanket negation: `-,deny1,deny2,+allow`
    - `+` by itself un-negates all following items: `-,deny1,deny2,+,allow1,allow2`
- Start an item with one of the following modifiers to change how the item is matched:
    - `~` contains item (default for name and maps)
    - `=` equals item (default for tags)
    - `?` regex (invalid items are ignored, check console for errors)
- Use `@` to make item case-sensitive, `%` to restore case-insensitivity
- Use `\` to escape modifiers, commas or leading/trailing whitespace:
    - `\- dash` to match `- dash` literally
    - `a\ ,\ b` to match `a` and `b` with the spaces
    - Modifiers don't need to be escaped after the first non-modifier character: Ex. `-negate-with-dashes` is a negated item with dashes inside.

For a server to match the filter:

- **Name** must not match any negative items, and if there are positive items, name must match at least one of them.
- **Tags** cannot contain a tag that matches a negative item, and if there are positive items, tags must match all of them.
- **Maps**: the longest matching item must not be negative, and if there are positive items, it must match at least one of them.
    - `-pl_,+pl_upward` will filter out maps containing `pl_`, except `pl_upward`.
    - `+pl_,-pl_upward` lets through maps containing `pl_`, except `pl_upward`.
    - If there are positive items, only positive maps are allowed through. Otherwise, all maps except negative ones are allowed.

Insignificant tags:

- In the tags field, use `#` to mark an item as insignificant:
    - Insignificant items are ignored when filtering.
    - If the filter contains an insignificant tag, servers must contain at least one significant tag.
    - Ex. `#payload,#koth` will hide servers with tags = `payload` and `payload,koth`, but will show `payload,koth,alltalk`.

Probably overengineered, but I really wanted to do it :)

## How to build

1. Clone the repo
2. `npm install` to install dependencies
2. `npm run dev` to run for development
2. `npm run type-check` to check for typescript errors
2. `npm run build` to build for production

## Tech/libraries/assets/resources:

- [Vite](https://vite.dev/)
- [Vue.js](https://vuejs.org/) (Typescript & SCSS)
- [Pinia](https://pinia.vuejs.org/)
- [VueUse](https://vueuse.org/)
- [TanStack Virtual](https://tanstack.com/virtual/latest) (list virtualization)
- [Material Design Icons](https://pictogrammers.com/library/mdi/)


P.S.: All colours use CSS vars to allow colour scheme customization. Enjoy!
