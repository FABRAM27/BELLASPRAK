# User workflow and data

[Documentation home](handbook.md) · [Troubleshooting](troubleshooting.md)

The controls below are shared by the browser and APK. Browser downloads and file inputs use the browser. Android routes those actions through its system document picker and uses its active TTS engine. The [runtime verification record](verification.md#platform-verification) distinguishes source behavior from tested platform behavior.

## Sample session

Use a new browser profile or an unused local origin. In Source, **Anki data** starts blank. Select **Try sample** to import the 18 built-in records into the current library. **Retrieve data** loads the selected sample deck, then **Practice** opens its current group. Use a row eye to reveal references. Use **Next** or the range selector to reach another group when one exists. **Mark completed** is optional and records the selected deck's review date.

To try a file import, save the following UTF-8 text as `handbook-demo.txt`. Use **Source → Add file → Parse data**. Select **Handbook** in the deck tree and **Retrieve data** to include its child deck. Go to Practice, open Settings, set **Entries per practice group** to 2 and enable **Answers**. Close Settings, type `bird` in the first answer, and press Enter. The answer is checked and focus advances. Select **Next** to reach the third entry. The second source column defaults to German in a fresh library.

```text
#separator:pipe
#html:true
#notetype column:1
#deck column:2
Basic|Handbook::Animals|bird↑Vogel
Basic|Handbook::Animals|dog↑Hund
Basic|Handbook::Animals|cat↑Katze
```

Open **Settings → Back up library** and save the JSON. To verify a round trip safely, open a second fresh profile or a different test origin. Choose **Settings → Restore backup**, select the JSON, and check the sample and Animals decks, last ordered group, and settings. For an Android round trip, use only throwaway study data and complete the [device verification steps](troubleshooting.md#resume-android-verification).

## Source and decks

| Action | Result and persistence |
| --- | --- |
| Paste into **Anki data** or choose **Add file** | The button changes to **Parse data**. Check the text, then click the button or press Enter. Shift+Enter inserts a line break. Clearing the input brings back **Try sample**. |
| Confirm an import | Check the record and deck counts for skipped rows. **Update saved decks?** lets you cancel or replace the records in matching deck paths. Other decks, saved column settings and review dates stay intact. The first incoming deck is selected for retrieval. |
| Open the deck picker, expand branches, choose a deck or parent, then **Retrieve data** | The parent includes records whose paths begin with that path followed by `::`. Source shows read-only vocabulary in stored order. The status and counters show loaded records, decks and fields. **All decks / Completed decks** changes the displayed library tree. |
| Edit a title or select a language in Source | A custom title and a manual language apply independently to the selected deck. Clear the title to restore its suggestion. Select **Auto** in a tagged column to use the imported languages again. |
| Enable **Keep titles** or **Keep languages** | Reuse the current titles or languages on each deck load, aligned from the right. Each switch works independently and starts off. Both settings and the retained values travel with your backup. |
| **Delete selected deck** | Confirmation removes the selected path and its subtree, including matching deck settings and completion markers. Recovery uses a previous library backup. |

### Supported import text

Paste text or choose a UTF-8 `.txt`, `.tsv` or `.csv` file. Bellasprak reads text exports. For an Anki package, export the notes as plain text in Anki first.

- **Anki exports** can specify a separator, HTML mode, deck and note type. Column numbers start at 1. Use `#columns` for names or include a heading row such as `ID|Front|Back|Deck`. Special columns for the deck, note type, GUID and tags stay out of practice.
- **Delimited text** supports tabs, pipes, commas and semicolons. Quote a field that contains a separator or a line break. Double a quote inside a quoted field. A one- or two-column file without a deck uses the filename without its extension.
- **Original Bellasprak text** uses `Basic|Deck|word↑translation`. Use `↓` or a new line between records and `::` between deck levels. With `↑` between fields, pipes inside the field text are preserved. Short rows are padded to align columns.

Try this small LL2 example. The ID stays in the library and the fourth column sends each record to its deck. Only Front and Back appear in practice.

```text
#separator:Pipe
#html:false
#notetype:LL2
#deck column:4
demo-1|en-US•rain|pl-PL•deszcz|Handbook::Weather::English first
demo-2|pl-PL•deszcz|en-US•rain|Handbook::Weather::Polish first
```

Retrieve **Handbook::Weather** to see both directions. The suggested title **Mixed** and **Auto · Per row** indicate that each row uses its own language. A single-language column suggests the language name. Recognized prefixes guide pronunciation and stay out of displayed text and answer checks. A manual language choice applies to the whole column. Untagged columns use imported headings when available, with English as the default language and German in the second column.

With `#html:false`, markup appears as literal text. With `#html:true`, Bellasprak sanitizes formatting and permits only `lang` and `dir` attributes on allowed elements. Answer comparison normalizes Unicode, case, quotes and whitespace. Accents remain significant. See [parser and sanitization](../assets/js/content.js) and [file failure checks](troubleshooting.md#import-restore-and-storage).

## Practice

| Action | Result and persistence |
| --- | --- |
| Range dropdown, Previous and Next | Work through the selected deck in groups. The header bar represents group position and can move backward. The in-card indicator shows the current group. Empty and single-group rounds have no header-bar progress. The ordered checkpoint and active deck/view persist. |
| Settings → **Entries per practice group** | Enter a positive safe whole number and commit with Enter or by leaving the field. Default 5. Invalid inputs keep the previous value. Resizing anchors the previous group's first entry and recalculates saved checkpoints in other decks. |
| **Fields** dialog, checkboxes, Apply or close | Choose at least one included column. In a Practice header use the eye to show or hide the included column, and Play to read the current group including hidden references. Inclusion and visibility are saved per deck. |
| Row eye, **Reveal all / Hide all**, **Reset** | A row eye reveals or hides its own references. Revealing clears and disables that row's answer. Global controls apply to all included references and Reset clears answers and hides references. Row/global overrides and attempts are temporary. Use an individual Play button on a visible reference for one pronunciation. |
| Settings → **Enable Answers column** and **Check typed answers against** | Answers default off. Enable optional typing and choose any included field or a specific field for checking. Enter checks and moves to the next editable row. The Answer header eye collapses or expands inputs without clearing attempts. Enablement is global. Target field and collapse are saved per deck. |
| Settings → **Enable Repeat group**, then **Repeat group** | Clears current attempts and individual reveal overrides while preserving group position, order, fields, column visibility and global reveal. The setting persists and the action is temporary. |
| **Shuffle**, **Review loop**, **Focus mode** | Shuffle generates one complete round using every entry, including separate identical entries. **No loop** ends at the last group. **Loop** restarts the same sequence when Next is clicked. **Loop and shuffle** starts a shuffled round and creates another at the end when Next is clicked. Retrieve or reload returns to ordered practice and No loop. Focus mode hides the Practice heading and local-file reminder, preserves the live practice and audio, and persists. |
| **Mark completed / Reviewed today / Undo completion** | Writes, updates or removes the selected deck's review date. A parent's review marker does not mark children. Source shows completion labels and a Completed decks filter. |
| **Useful keys**, language, **Uppercase** | With editable Answers available, use the letter palette to insert at the last focused answer's cursor or replace its selection. Palette toggle and language persist. Uppercase selection is a UI control. For Japanese and Korean use the system input method. |
| Settings → **Enable keyboard shortcuts** | Enabled by default. Use B/N or braces for group navigation, Up/Down between editable answers, 1–9 for included columns, V for references, R for replay when the reference is visible, F for Fields, K for Useful Keys, P for Repeat and ? for Settings. Context and modifier guards preserve ordinary text editing, dialogs and IME. [Full shortcut reference](../README.md#keyboard-shortcuts) |

If Practice is empty, retrieve a deck in Source. When an expected field is absent, check **Fields** first, then the column and row eye states. If Answers are unavailable, check the global enablement, current Answer collapse and reference reveal before troubleshooting keyboard input.

## Appearance and Voices

In **Settings → Appearance**, select a palette by its swatch or keyboard. The ten palettes include Default and five gradients. **Display scale** applies immediately at 85%, 100%, 110%, or 125%. Theme and scale persist globally in the library and round-trip in backups. Use 100% and Default to return to the baseline. Practice tables can scroll horizontally on narrow screens. [Palette reference](../README.md#appearance)

In **Settings → Voices**, choose a preview locale, expand **Available voices · preferred first**, and click **Listen** or **Stop**. The preview locale starts at English (US) after a reload. **Playback speed** is global and saved. For practice, check the automatic or manual language in Source, then use the row or column speaker. The list is an automatic ranking, and the actual fallback may be a different voice. [Preferred Voices](voices.md) · [Diagnose silent or incorrect speech](troubleshooting.md#voices-and-playback)

## Library backup and restore

Settings closes with its close button, Escape or a backdrop click. Android Back closes an open app dialog before leaving the activity. **Back up library** exports UTF-8 version-1 JSON named `bellasprak-library-YYYY-MM-DD.json` using the UTC date. The browser triggers a download. Android prompts for a destination using the document picker. **Restore backup** reads JSON, checks compatibility, and asks before replacing a nonempty library. Cancel the confirmation to keep the current library. Export a backup first if you want to retain it.

The library stores records and order, per-deck field names/languages/inclusion/visibility, answer target and collapse, ordered checkpoints, review dates, global preferences and the last deck/view. Backups use version 1, with `records`, `deckSettings`, `completed`, `preferences` and `session`. Records need a nonempty deck and a nonempty array of string fields. Bellasprak 1.1.0 keeps the version-1 backup format. Restore rebuilds internal row IDs, preserves imported source IDs and treats older saved titles and languages as manual choices. Missing preferences receive defaults. Typed attempts, temporary shuffle order, loop choice, preview locale and voice inventory are absent from the backup. [Schema and defaults](../assets/js/library.js) · [Compatibility contracts](architecture.md#compatibility-contracts)

Browser storage depends on the origin and browser profile. Android stores at a private WebView origin inside the app. Use JSON to transfer between editions or from another origin/profile. If a storage warning appears, back up the live session before closing it. A success toast following an import or restore alone cannot establish durable storage when a storage warning is present. [Recovery steps](troubleshooting.md#import-restore-and-storage)
