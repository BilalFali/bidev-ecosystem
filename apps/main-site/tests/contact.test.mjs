import { test } from "node:test";
import assert from "node:assert/strict";
import { parseContactMessage, isRateLimited } from "../src/lib/contact.ts";

const valid = { name: " Sam ", email: " Sam@Mail.com ", subject: "Hi", message: " Hello there " };

test("a valid message is trimmed and accepted", () => {
  assert.deepEqual(parseContactMessage(valid), {
    ok: true, value: { name: "Sam", email: "sam@mail.com", subject: "Hi", message: "Hello there" },
  });
});

test("subject is optional", () => {
  assert.equal(parseContactMessage({ ...valid, subject: undefined }).value.subject, null);
});

for (const [why, over] of [
  ["missing name", { name: " " }], ["missing message", { message: "" }], ["bad email", { email: "nope" }],
  ["message too long", { message: "x".repeat(5001) }], ["non-text field", { name: { a: 1 } }],
]) {
  test(`rejects: ${why}`, () => assert.equal(parseContactMessage({ ...valid, ...over }).ok, false));
}

test("rejects a body that is not an object", () => assert.equal(parseContactMessage(null).ok, false));

test("limits a burst of messages but not ones spread over time", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  const at = (minutes) => new Date(now - minutes * 60_000).toISOString();
  assert.equal(isRateLimited([at(1), at(2), at(3)], 3, now), true);
  assert.equal(isRateLimited([at(1), at(2)], 3, now), false);
  assert.equal(isRateLimited([at(1), at(2), at(90)], 3, now), false);
});
