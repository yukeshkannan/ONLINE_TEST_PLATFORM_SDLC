# TEST-PLATFORM — SonarQube Verification & Before/After Report

**Project:** SDLC Test Platform (`TEST-PLATFORM`)  
**Path:** `E:\SDLC_TEST_PLATFORM`  
**Verification Date:** 2026-12-19  
**Latest Analysis Task ID:** `ae4be1bb-b321-4654-9f0b-1af14669b71c`  
**Source Verification:** Live SonarQube MCP (`get_project_quality_gate_status`, `get_component_measures`, `search_sonar_issues_in_projects`, `search_duplicated_files`, `search_files_by_coverage`, `get_file_coverage_details`)

---

## 1. Before-and-After Comparison

| Metric | Baseline | Post-Scan | Change |
|---|---:|---:|---|
| **Quality Gate Status** | `OK` (`conditions: []`) | **`ERROR`** | Now evaluated with 3 conditions (1 failing) |
| **Total Issues (`violations`)** | `174` | **`0`** | **-174 (-100%)** |
| **Bugs** | `66` | **`0`** | **-66 (-100%)** |
| **Vulnerabilities** | `6` | **`0`** | **-6 (-100%)** |
| **Code Smells** | `102` | **`0`** | **-102 (-100%)** |
| **Security Hotspots** | `0` | **`0`** | 0 |
| **Technical Debt (`sqale_index`)** | `519 min` (8h 39m) | **`0 min`** | **-519 min (-100%)** |
| **Security Rating** | `C` (`3.0`) | **`A` (`1.0`)** | **+2 grades** |
| **Reliability Rating** | `D` (`4.0`) | **`A` (`1.0`)** | **+3 grades** |
| **Maintainability Rating** | `A` (`1.0`) | **`A` (`1.0`)** | Maintained |
| **Security Review Rating** | `A` (`1.0`) | **`A` (`1.0`)** | Maintained |
| **New Issues (`new_violations`)** | — | **`0`** | `OK` (threshold: `0`) |
| **New Security / Reliability / Maintainability** | — | **`A` / `A` / `A`** | All `1.0` |
| **Overall Coverage** | `0.0%` | **`16.6%`** | **+16.6 pts** (line `14.4%`, branch `89.8%`) |
| **New-Code Coverage (`new_coverage`)** | — | **`38.1%`** | **`ERROR`** (threshold: `80%`; line `34.6%`, branch `90.0%`) |
| **Overall Duplication** | `5.3%` (`1,141` lines / `46` blocks) | **`4.6%`** (`1,009` lines / `42` blocks) | **-0.7 pts (-132 lines, -4 blocks)** |
| **New-Code Duplication** | — | **`0.98%`** (`8` lines / `4` blocks) | **`OK`** (threshold: `3%`) |
| **Files / Lines / NCLOC** | `87` / `21,445` / `19,515` | `89` / `21,930` / `19,957` | +2 files (test files scanned as sources) |

---

## 2. Issue Key Reconciliation (174 / 174)

- **Baseline unique keys (`OPEN` + `CONFIRMED`):** `174` (`OPEN`: 174, `CONFIRMED`: 0)
- **Verified `CLOSED` post-scan:** **`174`**
- **Remaining (`OPEN` / `CONFIRMED`):** **`0`**
- **False-positive / Accepted:** **`0`**
- **Reopened:** **`0`**
- **Newly introduced:** **`0`**

Per-key table: [remediation-tracker.md](./remediation-tracker.md)  
Raw snapshots: [baseline-issues.json](./baseline-issues.json) · [post-scan-issues.json](./post-scan-issues.json)

---

## 3. Quality Gate Conditions

| Condition | Threshold | Actual | Status |
|---|---|---:|---|
| `new_violations` | `≤ 0` | `0` | **OK** |
| `new_duplicated_lines_density` | `≤ 3%` | `0.98039%` | **OK** |
| `new_coverage` | `≥ 80%` | `38.1%` | **ERROR** |

---

## 4. LCOV Coverage Import Verification

**Confirmed: Both client and server LCOV reports were imported into SonarQube.**

### Client LCOV (`client/coverage/lcov.info`)
| File | SonarQube Coverage | Line Coverage | Uncovered / Coverable Lines |
|---|---:|---:|---:|
| `client/src/utils/academicYearHelper.js` | `98.4%` | `100.0%` | `0 / 40` |
| `client/src/utils/questionParser.js` | `93.9%` | `96.15%` | `8 / 208` |
| `client/src/utils/pdfParser.js` | `92.7%` | `92.86%` | `3 / 42` |

### Server LCOV (`server/coverage/lcov.info`)
| File | SonarQube Coverage | Line Coverage | Uncovered / Coverable Lines |
|---|---:|---:|---:|
| `server/models/Question.js` | `100.0%` | `100.0%` | `0 / 46` |
| `server/models/Result.js` | `100.0%` | `100.0%` | `0 / 66` |
| `server/models/Student.js` | `100.0%` | `100.0%` | `0 / 85` |
| `server/models/Test.js` | `100.0%` | `100.0%` | `0 / 81` |
| `server/utils/academicYearHelper.js` | `98.4%` | `100.0%` | `0 / 40` |
| `server/utils/emailSender.js` | `97.7%` | `100.0%` | `0 / 196` |
| `server/utils/excelGenerator.js` | `10.7%` | `8.15%` | `327 / 356` |

### Duplication Verification
- `server/utils/emailSender.js` (previously `132` duplicated lines, `56.2%` density) is **no longer reported in duplicated files**.
- Duplicated files count dropped from `22` → `21`, blocks from `46` → `42`, lines from `1,141` → `1,009`.

---

## 5. Remaining Tasks to Achieve a Passing Quality Gate (`new_coverage ≥ 80%`)

Currently `new_lines_to_cover = 437` and `new_uncovered_lines = 286` (`151 / 437` = `34.6%` line coverage; `90.0%` branch coverage; `38.1%` combined coverage).

1. **Properly classify test files as `sonar.tests` (removes 169 falsely counted uncovered lines — 59% of the gap):**
   - `client/tests/remediation.test.js` (`76` lines) and `server/tests/remediation.test.js` (`93` lines) are currently scanned as production `sonar.sources=.` because `sonar.tests` is not configured.
   - Standard SonarQube configuration (not rule suppression): set `sonar.tests=client/tests,server/tests` and `sonar.test.inclusions=**/*.test.js` (and ensure `sonar.exclusions` excludes test files from source metrics or scope `sonar.sources=client/src,server/controllers,server/middleware,server/models,server/routes,server/utils,server/server.js,server/seed.js` — keeping `client/index.html` if desired).
   - Effect alone: `new_lines_to_cover` drops from `437` → `268` and `new_uncovered_lines` from `286` → `117` (bringing new-code line coverage to ~`56.3%` before adding any extra tests).

2. **Add targeted unit / component tests for the remaining `~117` uncovered new lines in production files:**
   - **Server:**
     - Add unit tests for `server/controllers/authController.js` (`resolveStudentCredential` with `rollNumber`, `enrollmentId`, `DEFAULT_STUDENT_PASSWORD`, and missing-credential error path; `adminForgotPassword` verifying 6-digit OTP via mocked model/email).
     - Add unit tests for `server/utils/excelGenerator.js` (`generateExcelReport` with stubbed Mongoose models, or confirm only `stripHtmlTags` lines remain in new code).
   - **Client:**
     - Extract and unit-test `parseCsvRow` (or test `StudentList` CSV import behavior).
     - Add lightweight Vitest + React Testing Library tests covering the modified handlers/accessibility/empty-state paths in `AdminDashboard.jsx`, `CourseManagement.jsx`, `Dashboard.jsx`, `ProctoringLogs.jsx`, `TestEngine.jsx`, `UserList.jsx`, `BulkQuestionImportModal.jsx`, `QuestionEditor.jsx`, and `TestSettingsForm.jsx`.
     - Cover the remaining 3 lines in `pdfParser.js` (`window.pdfjsLib` already cached branch) and 8 lines in `questionParser.js` (lines 124, 172, 180–183, 195–196).

3. **Credential rotation & non-SonarQube follow-ups (still recommended):**
   - Rotate passwords for any existing student accounts relying on the removed hardcoded fallback password and any trainer accounts created with the old hardcoded default password.
   - Address pre-existing ESLint debt (`client`: 193 errors, 8 warnings) separately from SonarQube Quality Gate work.
   - Optional overall duplication reduction (still `4.6%`): `CollegeStudentDashboard.jsx` / `SdlcStudentDashboard.jsx` (`156` lines each), `StudentActionModals.jsx` (`60` lines), and shared `academicYearHelper.js` (`33` lines each).
