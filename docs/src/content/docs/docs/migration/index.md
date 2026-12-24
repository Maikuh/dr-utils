---
title: Migration guides
sidebar:
  label: Overview
---

Each guide covers one major version. If you are several versions behind, follow them in order, starting from the version you use now.

| From | To  | Guide                                           | Main changes                                                              |
| ---- | --- | ----------------------------------------------- | ------------------------------------------------------------------------- |
| v3   | v4  | [Migrating to v4](/dr-utils/docs/migration/v4/) | `calculateISR` signature, 2027 ISR scale, stricter NCFs and phone numbers |
| v2   | v3  | [Migrating to v3](/dr-utils/docs/migration/v3/) | `dr-utils/utils` removed, formatter options object, `DrUtilsError`        |
| v1   | v2  | [Migrating to v2](/dr-utils/docs/migration/v2/) | Formatters add dashes by default, ESM only, international phone format    |

To see which version you have installed, run `npm ls dr-utils`. Every release is listed on [GitHub](https://github.com/Maikuh/dr-utils/releases).
