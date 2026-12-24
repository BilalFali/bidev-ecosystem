import { test } from "node:test";
import assert from "node:assert/strict";
import { analyticsState, analyticsCookieNames } from "../src/lib/consent.ts";

const trace = (loc) => `fl=1\nh=www.bidev.dev\nloc=${loc}\ntls=TLSv1.3\n`;

test("visitors in the EEA, UK and Switzerland are asked first", () => {
  for (const loc of ["FR", "DE", "IE", "NO", "IS", "LI", "GB", "CH"]) assert.equal(analyticsState(null, trace(loc)), "ask", loc);
});

test("visitors elsewhere are not asked", () => {
  for (const loc of ["DZ", "US", "IN"]) assert.equal(analyticsState(null, trace(loc)), "granted", loc);
});

test("when the country is unknown the visitor is asked", () => {
  assert.equal(analyticsState(null, null), "ask");
  assert.equal(analyticsState(null, "<html>error</html>"), "ask");
  assert.equal(analyticsState(null, trace("XX")), "ask");
  assert.equal(analyticsState(null, trace("T1")), "ask");
});

test("a saved choice wins everywhere", () => {
  assert.equal(analyticsState("denied", trace("US")), "denied");
  assert.equal(analyticsState("granted", trace("FR")), "granted");
  assert.equal(analyticsState("garbage", trace("FR")), "ask");
});

test("only analytics cookies are picked for removal", () => {
  assert.deepEqual(analyticsCookieNames("_ga=1; _ga_C04=2; _clck=a; _clsk=b; theme=dark; my_ga=1"), ["_ga", "_ga_C04", "_clck", "_clsk"]);
  assert.deepEqual(analyticsCookieNames(""), []);
});
