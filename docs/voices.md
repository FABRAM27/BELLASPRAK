# Preferred voices

[Documentation home](handbook.md) · [Voice troubleshooting](troubleshooting.md#voices-and-playback)

Open **Settings**, choose a language and select **Listen** to hear a short example at your current speech rate. **Preferred** marks the first compatible voice for that selection. Available voices vary by browser, Android engine, installed language data and connection. A name or quality rating cannot verify pronunciation.

## Languages and labels

The [language registry](../assets/js/config.js) supplies the selectors, preview phrases, inline SVG flags and preferred voice names. The 17 languages cover these 20 field locales.

| Language | Field locales |
| --- | --- |
| English | en-US, en-GB |
| Spanish | es-MX, es-ES |
| Portuguese | pt-BR, pt-PT |
| Norwegian Bokmål | nb-NO |
| Swedish | sv-SE |
| Danish | da-DK |
| Finnish | fi-FI |
| Icelandic | is-IS |
| Polish | pl-PL |
| Arabic | ar-SA |
| German | de-DE |
| French | fr-FR |
| Italian | it-IT |
| Russian | ru-RU |
| Mandarin Chinese | zh-CN |
| Japanese | ja-JP |
| Korean | ko-KR |

Tagged content uses the language in each field. For instance, `is-IS•Takk!` and `nb-NO•Takk!` both supply **Takk!** to the speech engine, each with its own language. The flag represents the field's locale even if a different regional voice reads the text. Case and underscores are normalized for matching. The field prefix `en•` selects `en-US` and the US flag. `en-US•` and `en-GB•` keep their regional meanings. Bare `es•` selects `es-MX`. The aliases `nb`, `no` and `no-NO` select Bokmål, `pl` selects Polish and `ar` selects Arabic. Nynorsk stays separate.

## Discovery and selection

The [speech controller](../assets/js/speech.js) reads the current inventory at startup, when voices change and before playback. It waits up to about a second for a suitable first voice. Settings uses the same ranking as a manually chosen field language.

1. **Language and availability.** Match the language first. Other accents of that language can be used, even if the region is absent from the list of field locales. Exclude voices marked unavailable, uninstalled or paid-only. Offline, consider only confirmed local voices.
2. **Quality.** Prefer Natural and Neural voices and engines reporting very high quality (Android 500). Enhanced, Premium or high-quality voices (Android 400) come next, followed by standard voices. An online label alone gives no quality advantage.
3. **Accent within a quality tier.** A manual selection prefers the exact locale. Automatic English prefers US, then UK, then other English accents. Automatic Spanish prefers Mexico, then other Latin American voices including `es-419`, then Spain, then other Spanish accents. Other languages prefer the requested locale, followed by other accents in that language.
4. **Ties.** Prefer local availability, then the configured names for the voice's locale, then the order the engine returned. For example, a Norwegian voice called Finn cannot speak a Finnish field.

## Decision table

| Request | Available voices | Expected choice |
| --- | --- | --- |
| Automatic English | Standard US, Neural UK | Neural UK |
| Automatic English | Neural US, Neural UK | Neural US |
| Manual UK English | Neural US, Neural UK | Neural UK |
| Automatic Spanish | Natural Colombia, Natural Spain | Natural Colombia |
| German for Germany | Standard Germany, Natural Switzerland | Natural Switzerland |
| Polish | Uninstalled Polish, installed Russian | Skip this item with a notice |
| Arabic | No voices listed after discovery | Ask for the platform's default Arabic voice |

When the entire inventory stays empty, the platform determines whether the requested language is installed and what actually plays.

## Playback lifecycle

- **Browser.** Web Speech receives the cleaned text, selected locale, available voice and speech rate. Online voices may need internet access.
- **Android app.** The [adapter](../assets/js/android.js) forwards the text, selected locale, voice ID and rate to the [native Android engine](../android/src/org/bellasprak/app/AndroidSpeech.java). The device can refresh its voices when the app resumes. If the chosen voice is missing, Android checks whether it can set the requested language.
- **Practice.** A row button plays that cell. A column button reads the current group in order and skips empty or silent cells. The queue keeps each item's language, so one column can contain several languages.
- **Retry.** A failed network voice gets one local retry where available. The rest of that play sequence uses local voices for the affected language. Other languages in the queue still receive their normal ranking. A new play action checks the full inventory again.
- **Stop.** Tap the active button again, start another item or leave the current practice group to stop. The controller ignores callbacks from cancelled requests. The [Android adapter](../assets/js/android.js) also checks the current utterance ID.

## Persistence

The [library](../assets/js/library.js) stores language choices and global speech rate in IndexedDB and JSON backups. Importing a backup recalculates voice selection on the current device. The engine's voice IDs and inventory stay out of the backup.

## Verification

To verify a new setup, listen to the preview and a real cell in every language you use. Check a mixed column, stop it partway through and repeat while offline. If a language is missing, install speech data in the device's text-to-speech settings and reopen the app. [Verification notes](verification.md) distinguish automated checks from listening checks.

| Historical baseline | What was checked | Listening result |
| --- | --- | --- |
| Chromium on Linux | [Mock Web Speech](../tests/browser.test.cjs) checked text, language, voice, speed, queue order and cancellation. The real browser probe exposed an empty inventory. | No listening check |
| Shared Android ranking | [Mock engine metadata](../tests/modules.test.cjs) exercised installation status, quality and local availability. | No listening check |
| Android 1.0.0 | The historical delivery reported a simulated bridge test. The signed APK installed on an Android 15 emulator sized for Galaxy A26. WebView renderer crashes blocked runtime checks. | Pending a [device check](troubleshooting.md#resume-android-verification) |
