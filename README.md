# MoviesFlix Native

An Expo Go app for browsing TMDB movies and TV shows, cast, reviews, seasons, official trailers, and the existing player routes.

## Run on your phone

```sh
npm install
npx expo start --clear
```

Set `EXPO_PUBLIC_TMDB_KEY` in `.env` to your TMDB API Read Access Token; `.env.example` contains the configuration names. Scan the Expo QR code from Expo Go while your phone and computer are on the same Wi-Fi network.

## Navigation and media actions

- The six Expo Router tabs keep your place while you switch between screens. Home loads additional rows as you scroll.
- In Movies or TV Shows, tap a platform logo or open **All** to search for a service. Use the country code beside JustWatch to change the catalog. The default is US. TMDB supplies separate movie and TV providers for each country. Selecting a genre or platform switches the default list to Popular. Reset returns to the original list.
- **Where to watch** on a title loads JustWatch availability through TMDB on demand. The country setting applies to both tabs and title details. Availability can include subscriptions, rentals and purchases.
- Use a card’s bookmark for **Watch Later** or open its details to add it to **Favorites**. Manage both lists from **Library**. Search remembers up to 12 successful queries. Tap a recent search to run it again, use the cross to remove one or select **Clear all**.
- The library, searches and country stay in the app’s document directory on mobile and local storage on web. They work without an account. Clearing app data removes them. Saved titles can be browsed offline, while fresh details and streams need a connection.
- Home autoplay pauses during touch/drag/momentum and resumes from the last settled card after 4.5 seconds. It pauses when Home loses focus or the app enters the background.
- Movie and TV details offer Watch, Trailer, and Download. TV Watch and Download open the season and episode picker first.
- Season posters fit fully inside the modal, with more space above and below it than at the sides. The episode content scrolls independently, with Watch and Download always visible in the footer. Reopening a season resets the episode selection to 1.
- Download opens the matching VidVault movie or selected TV episode directly in the phone's system browser. Choose MP4/MKV and quality there; the browser handles the file and its download location. This flow works with Expo Go and does not request media-library permissions. Existing download routes offer the same browser handoff with a retry option.
- Trailer and watch routes retain the existing fullscreen presentation. Downloads use a portrait screen with their own Back button. The top status bar stays hidden on all screens and in the season modal.

## Interaction sounds

Cuelume's semantic cues play for cards, navigation, category choices, seasons, episode selection, modal dismissal, and download actions. Navigation uses a short tap cue, including when reselecting a tab. Finished clips rewind for each new tap, and the first tap waits briefly for a cue that is still loading. Search adds focus, typing, deletion, clearing, and submit feedback. Manual horizontal swipes have selection feedback; carousel autoplay stays silent and haptic feedback has been removed. Main-page buttons and links in the player WebView also send interaction cues to native audio. Cross-origin embedded frames and system video controls remain controlled by their providers.

Sounds are always enabled in the app, including in silent mode; there is no Home toggle. Media action buttons use stronger cues, ordinary taps use normal cues, and typing stays softer. Audio mixes with the existing player rather than stopping it.

Cuelume synthesizes with browser Web Audio. For Expo Go, `assets/sounds/*.wav` contains offline renders of the installed Cuelume engine, played using `expo-audio`. The WAVs are bundled and work without a sound service or network connection. Their MIT attribution is included in `assets/sounds/LICENSE-cuelume.txt`.

To regenerate the cues after a Cuelume update:

```sh
npx playwright install chromium
npm run sounds:render
```

On Windows with Microsoft Edge already installed, you can use it for the offline renderer:

```powershell
$env:SOUND_BROWSER_CHANNEL = 'msedge'
npm run sounds:render
```

## Expo Go checks

1. Switch between all six navigation destinations and check Back behavior.
2. Swipe Home several cards ahead, let go, and wait: autoplay should advance from that card. Hold a card and confirm autoplay pauses.
3. Open a season with many episodes. Scroll from the complete poster to the last episode, select it, and use Watch or Download.
4. Test Trailer, Watch, and Download on a movie. On TV, test the selected season/episode handoff.
5. Tap Download for a movie, then for a selected TV episode. Confirm the phone browser opens the correct title/episode and choose MP4/MKV and quality there.
6. Tap cards, categories, episode choices, and media buttons; type, delete, and submit a search; manually swipe a slider. Check the different sound cues and confirm autoplay stays silent.
7. Open and dismiss the season picker and navigate between pages; confirm the status bar stays hidden and the modal has visible space above and below.

8. Save a movie and a TV show, restart, then check both lists and recent searches. Remove one item and check the other list stays intact.
9. Combine platform, genre and category filters. Scroll to the next page, change country, then check that the old platform is cleared.

Run the source checks with Node 22.18 or newer.

```sh
npm run typecheck
node scripts/check-tmdb.mjs
npx expo export --platform android --output-dir .expo/validation-native --no-bytecode
```

## Project structure

- `src/app/`: Expo Router Stack screens, including movie and TV download routes.
- `src/components/`: Shared cards, navigation, media actions, season picker, WebView download screen, and native sound wrappers.
- `src/hooks/`: TMDB fetching hooks and device library storage.
- `src/lib/`: TMDB helpers, VidVault route construction, and native sound playback.
- `src/constants/`: Existing theme and font tokens.
- `scripts/render-sounds.mjs`: Offline Cuelume audio generation.
