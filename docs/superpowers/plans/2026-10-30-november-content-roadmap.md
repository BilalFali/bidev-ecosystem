# November 2026 content roadmap

Goal: grow toward 50k monthly visits. Primary lever identified: content
volume/velocity (tools compound fastest, articles need steady cadence).
Cadence target: 3 new pieces/week (~13 for November), each going through the
normal `article-workflow.md` process (research, outline, questions if
personal experience would help, draft for approval) before publishing.

## Week 0 — cleanup before adding more (do first)

Found while auditing existing content: real keyword cannibalization.

- **3 overlapping state-management comparison articles**: `riverpod-vs-bloc-2026`,
  `flutter-state-management-provider-vs-riverpod-vs-bloc`, and
  `riverpod-vs-bloc-vs-getx-flutter-state-management-2026`.
- **2 overlapping RenderFlex articles**: `flutter-renderflex-overflowed-by-pixels`
  (troubleshooting) and `flutter-renderflex-overflow-every-real-cause`.

Action: pick the strongest of each group, add internal links from the others
pointing to it, or merge/redirect the weaker ones. Don't add more content on
top of this without fixing it first — it splits ranking signal instead of
concentrating it.

## Content gaps identified (category coverage audit)

- **Data & Storage**: 0 dedicated articles.
- **API & Networking**: only 1 (`flutter-rest-api-dio-riverpod`).
- **Architecture**: only 1 (`flutter-clean-architecture-2026`).
- **Troubleshooting**: 6 of 8 categories have a flagship article; missing
  **Networking** and **Performance**.

## Week 1

1. *Hive vs Isar vs Drift vs SharedPreferences: Choosing Local Storage in
   Flutter* — Data & Storage
2. *Flutter Dependency Injection: get_it vs Riverpod vs Provider* — Architecture
3. *Flutter Dio Timeout and Connection Errors: Causes and Fixes* — Networking
   troubleshooting (missing category)

## Week 2

4. *MVVM vs Clean Architecture in Flutter: Which to Pick* — Architecture
5. *Flutter WebSocket Guide: Real-Time Data with web_socket_channel* — API & Networking
6. *Flutter Jank and Dropped Frames: How to Diagnose and Fix* — Performance
   troubleshooting (missing category)

## Week 3

7. *Offline-First Flutter: Syncing Local Data with a Remote API* — Data & Storage
8. *GraphQL in Flutter: graphql_flutter vs ferry* — API & Networking
9. New tool: **cURL to Dio Code Generator** — tools compound traffic fastest
   (built once, ranks forever); real search volume for "curl to dart" / "curl to dio"

## Week 4

10. *SharedPreferences Pitfalls: Why Your Data Disappears (and the Fix)* — Data & Storage
11. *Flutter Repository Pattern Explained with Real Code* — Architecture
12. *Dio Interceptors: Auth Refresh, Logging, and Retry in One Place* — API & Networking
13. Floating slot for whatever Dart/Flutter news breaks that week (news-driven
    pieces rank fast while the topic is hot, like the TLS advisory piece)

## Notes

- Total published articles as of 2026-10-30: 35 (29 regular + 6 troubleshooting).
- Every article still needs Bilal's explicit approval of the specific draft
  before publishing, per `article-workflow.md`.
