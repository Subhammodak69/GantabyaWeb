# Gantabyaa Project Audit Report

Audit date: 2026-12-13

This report records the test, build, lint, and TypeScript checks run sequentially against the Gantabyaa web app, admin app, and mobile app.

## Overall Summary

| Project | Tests | Build | Lint / Type check |
| --- | --- | --- | --- |
| Web app | PASS - 1 suite, 1 test | PASS, with 8 ESLint warnings | Not separately run |
| Admin app | PASS - 2 suites, 8 tests | PASS, with 24 ESLint warnings | Not separately run |
| Mobile app | FAIL before tests execute | No build script is defined | Lint FAIL - 9 errors, 130 warnings; TypeScript FAIL - 5 errors |

## Gantabyaa Web App

Location: `C:\Users\Subham\Desktop\GantabyaWeb`

### Commands Run

```powershell
npm test -- --watchAll=false
npm run build
```

### Results

- Test suite passed: 1 suite, 1 test.
- Production build completed successfully.
- Sitemap generation completed and wrote 24 URLs.
- Build emitted one Node deprecation warning: `fs.F_OK` is deprecated; use `fs.constants.F_OK`.
- Build emitted 8 ESLint warnings.

### Bugs and Improvements

1. **Medium - Remove unused imports and variables**
   - `src/components/layout/Header.jsx`: unused `Files`, `ReceiptText`, and `Gift`.
   - `src/pages/ProfilePage.jsx`: unused `sessionsLoading`, `profileFile`, `toggleSessionExpanded`, and `isExpanded`.
   - These warnings make the build noisier and can hide accidental dead code.

2. **Low - Replace deprecated `fs.F_OK` usage**
   - `scripts/generate-sitemap.js` currently triggers the Node `DEP0176` warning.
   - Use `fs.constants.F_OK` instead.

3. **Improvement - Expand test coverage**
   - Only one test suite and one test currently exist.
   - Core routes, authentication, API error handling, tour search/filtering, profile/session behavior, and responsive UI are not covered by the current suite.

## Gantabyaa Admin App

Location: `C:\Users\Subham\Desktop\GantabyaaAdmin`

### Commands Run

```powershell
npm test -- --watchAll=false
npm run build
```

### Results

- Test suites passed: 2 suites, 8 tests.
- Production build completed successfully.
- Build emitted one Node deprecation warning: `fs.F_OK` is deprecated; use `fs.constants.F_OK`.
- Build emitted 24 ESLint warnings.

### Bugs and Improvements

1. **Medium - Fix a React hook dependency warning**
   - `src/pages/QuotationManagement.jsx` has a `useEffect` that references `handleEnquiryChange` but does not include it in the dependency array.
   - A stale callback can cause the enquiry form to use outdated state or skip required reinitialization.
   - Include the callback in dependencies or memoize it with `useCallback` and then include it.

2. **Medium - Remove unused delete-modal state and functions**
   - `CustomerDetails.jsx`, `LeadManagement.jsx`, `TourOffers.jsx`, and `VehicleManagement.jsx` contain unused delete modal variables/functions.
   - This suggests incomplete or abandoned delete workflows and increases the risk of inconsistent UI behavior.

3. **Low - Remove unused imports and variables**
   - `CustomerDetails.jsx`: unused `Shield`, `ConfirmDeleteModal`, `isDeleteModalOpen`, and `confirmDeleteCustomer`.
   - `CustomerManagement.jsx`: unused `Shield` and `totalPages`.
   - `DocumentManagement.jsx`: unused `totalPages`.
   - `FinancialManagement.jsx`: unused `FileSpreadsheet`, `reportTypeOptions`, `summaryMetrics`, and `getMetricAccent`.
   - `LeadManagement.jsx`: unused `ConfirmDeleteModal`, `isDeleteActivityModalOpen`, `deletingActivity`, and `confirmDeleteActivity`.
   - `TourOffers.jsx`: unused `ConfirmDeleteModal`, `deletingOffer`, `isDeleteModalOpen`, and `confirmDeleteOffer`.
   - `VehicleManagement.jsx`: unused `ConfirmDeleteModal`, `isDeleteModalOpen`, `deletingVehicle`, and `confirmDeleteVehicle`.

4. **Low - Replace deprecated `fs.F_OK` usage**
   - The build emits `DEP0176` from the Node filesystem API usage.

5. **Improvement - Expand test coverage**
   - Existing tests only cover WhatsApp customer matching and enquiry parsing.
   - Authentication, permissions, CRUD flows, financial calculations, quotation creation, and API failure handling need tests.

## Gantabyaa Mobile App

Location: `C:\Mobile Apps\Gantabyaa`

### Commands Run

```powershell
npm test -- --runInBand
npm run lint
npx tsc --noEmit
```

### Results

- Jest failed before running any tests.
- Lint failed with 9 errors and 130 warnings.
- TypeScript failed with 5 errors.
- The mobile project does not define a build script in `package.json`.

### Bugs

1. **High - Mobile tests cannot start**
   - `jest.config.js` mocks `react-native-vector-icons/Ionicons`, but `TourDetailScreen.tsx` imports `react-native-vector-icons/FontAwesome`.
   - Jest attempts to load the real ESM `FontAwesome.js` and fails with:
     `SyntaxError: Cannot use import statement outside a module`.
   - No test executes because the test suite fails during module loading.
   - Add a Jest mock or mapper for `react-native-vector-icons/FontAwesome`, or configure Jest to transform the vector-icons package.

2. **High - Runtime ReferenceError in custom tour selection**
   - `src/components/CustomTourModal.tsx` calls `setVehicleId(...)` in three handlers, but no `vehicleId` state or `setVehicleId` setter is declared.
   - Selecting a package or destination can throw `ReferenceError: setVehicleId is not defined`.
   - Declare and use a `vehicleId` state setter, or remove those calls if vehicle selection is intentionally unsupported.

3. **Medium - Mobile TypeScript type is incomplete**
   - `src/types/index.ts` defines `TourPackageDetail` without `cover_image`.
   - `src/screens/TourDetailScreen.tsx` directly reads `tour.cover_image` at lines 270 and 1067.
   - `npx tsc --noEmit` reports two `TS2339` errors for this property.
   - Add `cover_image?: string` to `TourPackageDetail`, or normalize the API response to a typed shape that includes it.

4. **Medium - React hook dependencies are incomplete**
   - `src/components/ImageCropModal.tsx` has a `useEffect` that uses `pan` and `scale` but only declares `visible` and `imageUri` dependencies.
   - The effect can retain stale Animated.Value references if they change.
   - Include `pan` and `scale`, or make the values stable and document why they are omitted.

### Lint Errors

The following 9 lint errors should be addressed:

1. `src/components/DrawerMenu.tsx`: unused `userPhone` and `isLoggedIn`.
2. `src/components/ImageCropModal.tsx`: unused `COLORS`; missing `pan` and `scale` hook dependencies.
3. `src/components/Skeleton.tsx`: unused `StyleSheet`, `AppColors`, and `C`.
4. `src/screens/SessionsScreen.tsx`: unused `ActivityIndicator` and `onLogout`.

### Improvements

1. **High - Resolve TypeScript errors before release**
   - `npx tsc --noEmit` currently reports 5 errors:
     - 3 `setVehicleId` errors in `CustomTourModal.tsx`.
     - 2 `cover_image` errors in `TourDetailScreen.tsx`.

2. **Medium - Reduce lint warning volume**
   - The lint run reports 130 warnings, mainly inline React Native styles and a few shadowed variables.
   - Extract repeated styles into `StyleSheet.create` blocks and remove shadowed/repeated color declarations.

3. **Medium - Add a mobile build/typecheck script**
   - `package.json` has test and lint scripts but no build or TypeScript check script.
   - Add scripts such as `"typecheck": "tsc --noEmit"` and use them in CI.

4. **Medium - Add CI validation**
   - Run tests, lint, and TypeScript checks on every pull request.
   - The current test setup prevents the only test suite from executing, so CI would otherwise provide a false sense of coverage.

5. **Improvement - Expand mobile test coverage**
   - The only test suite is `__tests__/App.test.tsx`, but it cannot load.
   - Once fixed, add focused tests for custom-tour selection, tour detail image fallback, authentication, API error handling, and session logout behavior.

## Recommended Priority Order

1. Fix mobile test module mapping so the Jest suite can execute.
2. Fix the undefined `setVehicleId` calls in `CustomTourModal.tsx`.
3. Resolve the five mobile TypeScript errors.
4. Fix the admin quotation hook dependency warning.
5. Remove unused code and stale delete-modal state from admin pages.
6. Add CI checks and expand test coverage across all three projects.
7. Replace deprecated `fs.F_OK` usage and clean up build warnings.

## Applied Bug Fixes

The following reported bugs were fixed after the initial audit:

- Mobile Jest setup now maps `FontAwesome`, `Feather`, `MaterialCommunityIcons`, `react-native-blob-util`, and `@react-native-clipboard/clipboard` to test-safe mocks.
- `CustomTourModal.tsx` no longer calls the undefined `setVehicleId`; it now clears `preferredVehicle` when package or destination selection changes.
- `TourPackageDetail` now declares the optional `cover_image` property.
- `ImageCropModal.tsx` now includes `pan` and `scale` in the reset effect dependencies.
- `QuotationManagement.jsx` now memoizes `handleEnquiryChange` and includes it in the enquiry-loading effect dependencies.

### Fix Validation

- Mobile Jest: PASS - 1 suite, 1 test.
- Mobile TypeScript: PASS - `npx tsc --noEmit`.
- Admin production build: PASS.
- Admin build still emits the pre-existing ESLint warnings listed above.
