// Run with Node 22.18+ using "node scripts/check-tmdb.mjs". No network or API key required.
import assert from "node:assert/strict";
import { cardImage, getTmdbPage, loadAvailability, loadGenres, loadMedia, loadPerson, loadProviders, loadRegions, loadTrailer, tmdb } from "../src/lib/tmdb.ts";
import { browsePath } from "../src/lib/discovery.ts";
import { emptyLibrary, readLibrary, recentSearches, toggleTitle } from "../src/lib/library.ts";

const { signal } = new AbortController();
const requests = [];
let response;
tmdb.defaults.adapter = async (config) => {
  requests.push(config);
  return { config, data: response, status: 200, statusText: "OK", headers: {} };
};

const trailer = { site: "YouTube", type: "Trailer", key: "abcdefghijk" };
response = {
  id: 1,
  credits: { cast: Array.from({ length: 30 }, (_, id) => ({ id })) },
  videos: { results: [{ ...trailer, type: "Teaser" }, trailer] },
};
const movie = await loadMedia("/movie/1", signal);
assert.equal(requests.length, 1);
assert.equal(requests[0].params.append_to_response, "credits,recommendations,videos,reviews");
assert.equal(movie.cast.length, 12);
assert.equal(movie.trailer.key, trailer.key);
assert.deepEqual(movie.recommended, []);
assert.deepEqual(movie.reviews, []);
assert.equal(movie.detail.credits, undefined);
response = { id: 2, seasons: [{ season_number: 1 }] };
assert.equal((await loadMedia("/tv/2", signal)).detail.seasons.length, 1);
response = { id: 3, movie_credits: { cast: [{ id: 4 }] } };
assert.equal((await loadPerson("/person/3", signal)).credits.cast[0].id, 4);
assert.equal(requests.at(-1).params.append_to_response, "movie_credits");
response = { results: [trailer] };
assert.equal(await loadTrailer("/tv/2/videos", signal), trailer.key);

requests.length = 0;
response = { results: [{ id: 1 }] };
const path = "trending/movie/day?page=1";
await getTmdbPage(path, signal);
await getTmdbPage(path, signal);
assert.equal(requests.length, 1);
for (let i = 0; i < 2; i++) {
  await getTmdbPage("search/multi?query=test", signal);
  await getTmdbPage("trending/movie/day?page=2", signal, false);
}
assert.equal(requests.length, 5);
await assert.rejects(getTmdbPage("tv/airing_today", AbortSignal.abort()));
assert.equal(requests.length, 5);
response = {};
await assert.rejects(getTmdbPage("tv/airing_today", signal));
response = { results: [] };
await getTmdbPage("tv/airing_today", signal);
assert.equal(requests.length, 7);
assert.match(cardImage({ backdrop_path: "/a" }), /w300\/a$/);
assert.match(cardImage({ poster_path: "/a" }), /w342\/a$/);
assert.match(cardImage({ profile_path: "/a" }), /w185\/a$/);
const movieTitle = { id: 7, media_type: "movie", title: "Film" };
const series = { id: 7, media_type: "tv", title: "Series" };
const saved = toggleTitle(toggleTitle([], movieTitle), series);
assert.deepEqual(saved, [series, movieTitle]);
assert.deepEqual(toggleTitle(saved, movieTitle), [series]);
const searches = Array.from({ length: 15 }, (_, i) => "Item " + i).reduce(recentSearches, []);
assert.equal(searches.length, 12);
assert.deepEqual(recentSearches(searches, " ITEM 10 ").filter(s => s.toLowerCase() === "item 10"), ["ITEM 10"]);
assert.equal(recentSearches(searches, " "), searches);
const library = { watchLater: saved, favorites: [series], region: "PK", searches };
assert.deepEqual(readLibrary(JSON.stringify(library)), library);
assert.equal(readLibrary(null), emptyLibrary);
assert.throws(() => readLibrary("{"));
assert.throws(() => readLibrary(JSON.stringify({ ...library, favorites: [{ id: "oops" }] })));
assert.equal(browsePath("movie", "trending", "", "US"), "trending/movie/day");
assert.equal(browsePath("tv", "airing_today", "", "US"), "tv/airing_today?language=en-US");
assert.equal(browsePath("movie", "upcoming", "", "PK"), "movie/upcoming?language=en-US&region=PK");
const now = new Date("2026-12-31T23:59:00Z");
assert.match(browsePath("tv", "on_the_air", "18", "PK", 119, now), /air_date.gte=2026-12-31&air_date.lte=2027-01-06/);
assert.match(browsePath("movie", "latest", "", "US", 337, now), /sort_by=primary_release_date.desc/);
assert.match(browsePath("tv", "latest", "", "US", 350, now), /sort_by=first_air_date.desc/);
const filtered = browsePath("tv", "top_rated", "18", "PK", 119);
assert.match(filtered, /^discover\/tv\?.*with_genres=18&watch_region=PK&with_watch_providers=119&sort_by=vote_average.desc/);
assert.doesNotMatch(browsePath("movie", "popular", "16", "US"), /watch_region|watch_providers/);
const prime = { provider_id: 119, provider_name: "Amazon Prime Video", logo_path: "/prime.jpg" };
response = { results: [{ ...prime, display_priorities: { PK: 1 } }] };
assert.deepEqual(await loadProviders("watch/providers/tv?watch_region=PK", signal), [prime]);
response = { results: { PK: { flatrate: [prime] } } };
assert.deepEqual((await loadAvailability("tv/7/watch/providers", signal)).PK.flatrate, [prime]);
response = { genres: [{ id: 18, name: "Drama" }] };
assert.deepEqual(await loadGenres("genre/tv/list", signal), [{ label: "Drama", value: "18" }]);
response = { results: [{ iso_3166_1: "PK", english_name: "Pakistan" }] };
const countries = await loadRegions("watch/providers/regions", signal);
assert.equal(countries[0].iso_3166_1, "PK");
assert.equal(await loadRegions("watch/providers/regions", signal), countries);
console.log("TMDB, discovery and library checks passed");
