// Run with Node 22.18+ using "node scripts/check-tmdb.mjs". No network or API key required.
import assert from "node:assert/strict";
import { cardImage, getTmdbPage, loadMedia, loadPerson, loadTrailer, tmdb } from "../src/lib/tmdb.ts";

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
console.log("TMDB checks passed");
