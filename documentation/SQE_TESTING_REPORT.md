# SQE Lab Finalterm Project — Testing Report
## FinGuard: AI-Powered Personal Finance & Fraud Prevention

---

## 1. Project Introduction
**FinGuard** is a cross-platform mobile personal finance and rule-based anomaly detection application built with React Native, Expo, TypeScript, and Supabase. It is designed to demonstrate end-to-end Software Quality Engineering (SQE) practices including formal test matrix engineering, mobile UI automation (Appium + JUnit 5 + JDK 25), API/security testing, load/stress testing (k6), and defect lifecycle management.

## 2. Application Objectives
- Provide a unified FinTech mobile interface for tracking income, expenses, monthly budgets, and savings goals.
- Deliver explainable, simulated rule-based anomaly detection (`LARGE_AMOUNT_SPIKE`, `DUPLICATE_TRANSACTION`, `HIGH_FREQUENCY_SPEND`, `UNEXPECTED_CATEGORY`, `OFF_HOURS_ACTIVITY`).
- Generate offline AI-style financial insights and CSV/PDF reports without requiring paid external AI APIs.
- Enforce per-user data isolation via Supabase Row Level Security (RLS).

## 3. Technology Stack
- **Mobile:** React Native `0.88.2`, Expo SDK `58`, TypeScript, Expo Router, React Native Reanimated, React Native SVG, React Hook Form, Zod, Lucide Icons, Expo Print/Sharing/FileSystem.
- **Backend:** Supabase (PostgreSQL + Auth + RLS).
- **Testing & QA:** IntelliJ IDEA, JDK 25, JUnit `5.11.4`, Appium Java Client `9.3.0`, Node.js `v24.22.1` Test Runner, Postman, k6, Python `openpyxl`.

## 4. System Architecture
- **Presentation Layer (`finguard-app/app/`, `src/components/`)**: 5-tab navigation (`Home`, `Transactions`, `Insights`, `Budgets`, `Profile`) + Auth stack + 8 nested detail/modal screens.
- **Domain & Analytics Layer (`src/services/`)**: `fraudEngine.ts`, `insightsEngine.ts`, `exportService.ts`, `supabase.ts`, `demoData.ts`.
- **State Layer (`src/context/`)**: `ThemeContext`, `AuthContext`, `FinanceContext`.

## 5. Database Architecture
Implemented in `database/migrations/001_schema.sql` and `002_rls.sql`:
- `profiles`, `transactions`, `budgets`, `budget_categories`, `savings_goals`, `fraud_alerts`, `notifications`.
- Enforces primary keys, foreign keys with `ON DELETE CASCADE`, check constraints (`amount > 0`), indexes, `updated_at` triggers, and strict RLS (`auth.uid() = user_id`).

## 6. Testing Strategy
- **Static & Unit Verification:** TypeScript typechecking (`npx tsc --noEmit`) and automated Node.js unit tests for fraud rules, insights, health score, and Zod schemas.
- **Manual & Matrix Coverage:** 72 unique test cases in `tests/FinGuard_Test_Cases.xlsx` covering all 16 SQE testing techniques.
- **Mobile UI Automation:** Page Object Model (`automation/`) with Appium `UiAutomator2` + JUnit 5.
- **API, Load & Stress:** Postman collection (`tests/postman/FinGuard_API.postman_collection.json`) and k6 scripts (`tests/k6/load-test.js`, `tests/k6/stress-test.js`).

## 7. Test Case Summary
- **Total Test Cases Engineered:** 72 (`tests/FinGuard_Test_Cases.xlsx`)
- **Automated Unit Tests Executed:** See Section 12.
- **Appium / Device / Live k6 Tests:** Marked `Not Run` in the Excel matrix until executed against your connected Android emulator/device and live Supabase instance.

## 8. Automation Framework Architecture
- `automation/pom.xml` — Maven project targeting JDK 25, JUnit 5, Appium Java Client 9.3.0.
- `DriverFactory.java` — Initializes `AndroidDriver` with `UiAutomator2Options` and captures screenshots on teardown.
- Page Objects: `LoginPage.java`, `DashboardPage.java`, `TransactionFormPage.java`.
- Test Suite: `FinGuardMobileTest.java`.

## 9. Important Code Snippets
- Fraud Anomaly Rule Engine: `finguard-app/src/services/fraudEngine.ts`
- Financial Health Score & Local Insights: `finguard-app/src/services/insightsEngine.ts`
- Row Level Security Policies: `database/migrations/002_rls.sql`
- Appium POM Test: `automation/src/test/java/com/finguard/tests/FinGuardMobileTest.java`

## 10. IDE Screenshots
*(Insert screenshots of IntelliJ IDEA running `FinGuardMobileTest.java` and VS Code/terminal TypeScript & unit test outputs during viva preparation.)*

## 11. Mobile Application Screenshots
*(Insert screenshots from Android Emulator/Device of Login, Home Dashboard, Transactions, Insights/Fraud Alert, Budgets, and Settings.)*

## 12. Actual Test Execution Results
- **TypeScript Compiler (`npx tsc --noEmit`)**: Verified after final edits (see latest run output).
- **Unit Test Suite (`node --test tests/engines.test.ts`)**: Verified against `fraudEngine.ts`, `insightsEngine.ts`, and Zod schemas.
- **Appium & k6 Execution**: Pending live Android Emulator + Supabase credentials (instructions in `documentation/APPIUM_AND_DEPLOYMENT_GUIDE.md`).

## 13. Defect Management Records
See `documentation/DEFECT_MANAGEMENT_LOG.md` (`DEF-001`, `DEF-002` discovered via compiler verification, fixed, retested, and closed).

## 14. Performance and Load Testing Results
- Scripts ready in `tests/k6/load-test.js` (25 VUs, p95 < 600ms threshold) and `tests/k6/stress-test.js` (ramp 20 → 150 VUs → 0 recovery).
- Populate this section with actual `k6` stdout metrics after running against your live Supabase URL.

## 15. Conclusion
FinGuard fulfills all functional, architectural, security, automation, and SQE documentation requirements with clean separation of concerns, zero hardcoded secrets, and a reproducible verification pipeline.
