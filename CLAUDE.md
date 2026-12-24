# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun test                        # run all tests
bun test src/validators/cedula.validator.test.ts  # run a single test file
bun run build                   # type-check (excluding tests) + bundle with tsdown → lib/
bun run typecheck               # tsc --noEmit over src, tests, scripts, bench
bun run format                  # oxfmt (format everything)
bun run lint                    # oxlint --deny-warnings (type-aware + type-check via tsgolint)
bun run check                   # oxfmt --check && oxlint (what CI runs, no auto-fix)
bun run test:smoke              # check the built package on Node (run build first)
bun run generate-cedulas        # regenerate synthetic cedula fixtures
bun run generate-rncs           # regenerate RNC fixtures (downloads from DGII, needs unzip)
bun run generate-provincias-municipios  # regenerate provinces/municipalities data
```

There is no separate `dev` or `watch` mode — run tests directly with `bun test`.

## Architecture

`dr-utils` is a zero-dependency TypeScript utility library published to npm. Source lives in `src/`, compiled output goes to `lib/` (gitignored, produced by `tsdown`).

**Module layout** — each subdirectory maps to a named package export:

| Source dir        | Export path           | Contents                                                                                                                        |
| ----------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/validators/` | `dr-utils/validators` | Cedula (Luhn), RNC (mod-11), NCF, phone and plate validators                                                                    |
| `src/formatters/` | `dr-utils/formatters` | Cedula/RNC/NCF/phone/plate/DOP formatting, as-you-type `format*Partial`                                                         |
| `src/schemas/`    | `dr-utils/schemas`    | Standard Schema factories (`cedulaSchema`, …) built on the validators; spec types in `src/types/standard-schema.type.ts`        |
| `src/parsers/`    | `dr-utils/parsers`    | `parseCedula`, `parseRNC`, `parseNCF`, `parsePhoneNumber`, `parsePlate`, `safeParse*`                                           |
| `src/masks/`      | `dr-utils/masks`      | `maskCedula`, `maskRNC`, `maskPhoneNumber`                                                                                      |
| `src/helpers/`    | `dr-utils/helpers`    | Province/municipio lookup + ISO codes, `amountToWords`, ITBIS, payroll (TSS/ISR)                                                |
| `src/ecf/`        | `dr-utils/ecf`        | e-CF QR URLs, security code, DGII date formats, e-NCF expiration, buyer RNC and credit note rules, invoice totals and tolerance |
| `src/constants/`  | `dr-utils/constants`  | Provinces, municipios, ISO codes, ITBIS rate, TSS rates/minimum wage, ISR scale, DGII e-CF catalogs and location codes          |
| `src/types/`      | `dr-utils/types`      | `FormatStyle`, `MunicipioByProvincia` types                                                                                     |
| `src/errors/`     | `dr-utils/errors`     | `DrUtilsError` and its `DrUtilsErrorCode` codes                                                                                 |
| `src/internal/`   | not exported          | Shared normalization, phone/plate matching and rounding                                                                         |
| `src/index.ts`    | `dr-utils` (root)     | Re-exports everything above                                                                                                     |

**Validation note**: Cedula validation uses the Luhn (mod 10) algorithm; 9-digit RNCs use DGII's mod-11 check digit. Approximately 0.01% of real cedulas issued by the Dominican government fail this check due to suspected changes in issuance — this is a known, accepted limitation documented in the README.

**Data generation**: `scripts/generate-cedulas.ts` writes synthetic cedulas (unassigned 900–999 prefixes) to `assets/cedulas.json`. `scripts/generate-rncs.ts` downloads the DGII RNC registry (~760k lines, extracted to `tmp/DGII_RNC.TXT`) and writes `assets/rncs.json`. Both use `scripts/check-digits.ts`, kept independent from the validators on purpose. For the RNC script, pass `--skip-download` to reuse an existing TXT when the DGII link is down. `scripts/generate-provincias-municipios.ts` reads `assets/municipios-por-provincia.csv` and generates the province/municipio constants, types and helpers in `src/`. Run these when upstream government data changes. The TSS wages and the `ISR_SCALE_*` constants in `src/constants/payroll.constant.ts` are hand-maintained and change yearly (Ley 30-26 adjusts the ISR scale for inflation); new values go in `TSS_MINIMUM_WAGES`, `ISR_SCALES` and `PayrollYear`, and `DEFAULT_YEAR` in `src/helpers/payroll.ts` selects the default.

**Build**: `tsdown` bundles the library. `tsconfig.build.json` extends `tsconfig.json`, excludes test files, allows only ES2022 APIs without Bun/Node types, and enables `isolatedDeclarations`, so `.d.ts` files are emitted by oxc (fast, independent of the TypeScript version). Exported values need inferable or explicit types (e.g. `: RegExp`, `as const` literals with plain keys); `bun run build` fails otherwise. TypeScript 7 (`tsc`) is only used for type-checking.

**Linting/formatting**: Oxlint (config `.oxlintrc.json`, type-aware rules and type-check enabled; needs `oxlint-tsgolint`) and Oxfmt (config `.oxfmtrc.json`, also formats Markdown/YAML/JSON). The `preversion` and `prepublishOnly` hooks enforce lint before version bumps or publishing. CI (`.github/workflows/ci.yaml`) runs format check, lint, typecheck, tests, build, a Node 18 smoke test and the docs build on every push/PR.
