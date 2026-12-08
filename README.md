# Home Summaries

A device-first home dashboard for Home Assistant. Instead of a wall of entities, it shows what is going on: a summary of the whole home, a card per area with only what is active there, and device cards that show the device itself.

[![Open your Home Assistant and add this repository to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=marcinbauer-ohf&repository=home-summaries&category=plugin)

> **Early prototype.** This is an OHF UX exploration. Expect the cards, their options and their look to change between versions.

## What's in it

| Card | What it shows |
|---|---|
| `custom:home-summary-card` | The home (or one area) as a row of summaries: lights on, climate, media, energy. Tapping a summary opens its kind: the device cards in every area (or the one area), with an action for all of them (turn all off, pause all, lock all). |
| `custom:area-summary-card` | One area: its temperature and humidity when quiet, or a row of summaries (icon and count) when something is going on. |
| `custom:area-summary-grid` | A grid of area cards, up to 4 across on desktop. |
| `custom:area-device-grid` | The devices in an area as device cards, grouped by kind. Each card shows the device's artwork and a button for its main entity; tapping the card opens the more-info sheet: the device's entities as chips, and Control, History and Settings views. With `kind_path`, each kind's heading opens that kind in every area. |
| `custom:kind-device-grid` | One kind of device (Lights, Climate, …) in every area, under each area's name. Put it alone in a subview; it reads the kind from the address (`?kind=Lights&from=<area id>`), which a heading in `area-device-grid` sets. |
| `custom:favorite-devices-card` | Starred devices, plus the ones you use often. |
| `custom:discovered-devices-card` | Devices Home Assistant found but nobody has added yet (admins only). |

Device cards and the device dialog use device artwork and redrawn icons from [ha-icons](https://github.com/marcinbauer-ohf/ha-icons). With the [Design 01](https://github.com/mbb365/design-01) plugin on the page, the cards follow the rules switched on there.

## Install

**One click:** [![Open your Home Assistant and add this repository to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=marcinbauer-ohf&repository=home-summaries&category=plugin)

The button opens My Home Assistant, which asks for your instance once and then opens this repository there: in the Marketplace on Home Assistant 2026.11 and later, in HACS before that. Install **Home Summaries** and reload the browser.

**By hand**, until it is in the Marketplace catalog:

1. In Home Assistant, go to **Settings** > **Marketplace**. Adding a repository by its link needs a GitHub account connected there.
2. Choose **Add from link** and add `https://github.com/marcinbauer-ohf/home-summaries` as a **Dashboard** repository.
3. Install **Home Summaries** and reload the browser.

## Example

```yaml
type: sections
max_columns: 3
sections:
  - type: grid
    column_span: 3
    cards:
      - type: custom:home-summary-card
        title: Home
        energy_entities: [sensor.energy_meter_power]
  - type: grid
    column_span: 3
    cards:
      - type: heading
        heading: Ground Floor
        icon: mdi:home-floor-0
      - type: custom:area-summary-grid
        areas: [living_room, kitchen, hallway]
        images: true
        navigation_base: /my-dashboard/area-
```

### Options

| Card | Options |
|---|---|
| `home-summary-card` | `title`, `area`, `energy_entities`, `show_header`, `mobile_rows`, `navigation_base`, `hide_header` (hides Home Assistant's top bar on this dashboard, except in edit mode and on phones; open `?edit=1` to edit); with `area`: `back` (default `true`, a button back to the floor) and `back_path` (where it goes; otherwise the previous page) |
| `area-summary-card` | `area` (required), `name`, `icon`, `images`, `layout` (`banner`, `cover`, `thumb`, `fade`), `navigation_path`, `show_labels` |
| `area-summary-grid` | `areas` (required), `images`, `layout`, `navigation_base`, `layout_switcher`, `mobile_rows` |
| `area-device-grid` | `area` or `unassigned: true`, `title`, `hint`, `collapsible`, `flat`, `hide_when_empty`, `tiles`, `kind_path` (the subview with `kind-device-grid`), `navigation_base` |
| `kind-device-grid` | `navigation_base` (where an area's page is, for the area names), `hide_header`, `all: true` (every device, whatever its kind: a page for testing the cards), `title` |

When the dashboard's resource points to a newer build than the page runs, a pill at the top offers to reload.

In a device's more-info sheet, Settings > Entities sorts its entities into Main, Shown, Hidden and Disabled (drag, or use each row's menu). Hidden and Disabled are Home Assistant's own entity settings; the main entity is kept in your Home Assistant user data under `home-summaries`, and every card follows it.

Tapping a summary (in the summary bar or on an area card) opens its kind in a dialog: the device cards in every area or the one area, a count, and an action for all of them (turn all off or on, pause or play all, lock all). Area names in it link to the area when a card has `navigation_base`.
| `favorite-devices-card` | `title`, `suggested_count`, `limit`, `limit_mobile`, `mobile_rows`, `hide_when_empty` |
| `discovered-devices-card` | `title`, `hint`, `simulate` (adds example discoveries, for trying the layout) |

With `layout_switcher: true`, press **L** on the dashboard (Shift+L to go back) to cycle the area card designs, or add `?area_layout=cover` to the address.

## Develop

The source is in `src/`, split by card. `scripts/build.mjs` joins it, in file-name order, into `dist/home-summaries.js`. It has no dependencies.

```sh
npm run dev     # or: bun run dev
```

This rebuilds on every save and serves the file on `http://localhost:5173/home-summaries.js`. Add that address as a JavaScript module under **Settings** > **Dashboards** > **Resources** in a development Home Assistant, then refresh the dashboard after each change.

`npm run build` builds once. Commit `dist/home-summaries.js` with your changes: the Marketplace installs that file.
