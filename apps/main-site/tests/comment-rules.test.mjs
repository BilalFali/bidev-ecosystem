import { test } from "node:test";
import assert from "node:assert/strict";
import { needsReview } from "../src/lib/comment-rules.ts";

test("comments with links wait for approval", () => {
  for (const text of ["see https://spam.example", "go to www.spam.example", '<a href="x">y</a>', "HTTP://A.B"]) assert.equal(needsReview(text), true, text);
});

test("ordinary Flutter comments do not", () => {
  for (const text of ["Thanks! setState() fixed it.", "Use Theme.of(context) or package:dio/dio.dart", "List<Widget> works"]) assert.equal(needsReview(text), false, text);
});
