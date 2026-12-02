# Frontend Developer Guide

This guide documents the shared Angular 20 architecture, design system, and conventions created by Member 1 for the Procurement and Purchase Order Management System.

## 1. Tech Stack & Configuration

- **Framework:** Angular 20 (standalone components, strict TypeScript, signals, new control flow `@if` / `@for`).
- **Styling:** Bootstrap 5 + Bootstrap Icons + shared design tokens in `frontend/src/styles.css`.
- **API Base URL:**
  - Development (`environment.development.ts`): `/api` (proxied to `http://localhost:8080` via `frontend/proxy.conf.json`).
  - Production (`environment.ts`): `http://localhost:8080/api`.
- **HTTP Error Normalization:** `apiErrorInterceptor` (`src/app/core/interceptors/api-error.interceptor.ts`) converts Spring Boot `ApiExceptionHandler` payloads (`{ timestamp, status, error, message, fieldErrors }`) into typed `ApiError` instances.

## 2. Folder Structure

```text
frontend/src/app/
├── core/
│   ├── interceptors/
│   │   └── api-error.interceptor.ts
│   └── layout/
│       ├── app-shell.component.ts
│       ├── app-shell.component.html
│       └── app-shell.component.css
├── features/
│   ├── dashboard/          (Member 1 - Complete)
│   ├── suppliers/          (Member 1 - Complete)
│   ├── products/           (Member 1 - Complete)
│   ├── requisitions/       (Member 2 - Placeholder)
│   ├── quotations/         (Member 2 - Placeholder)
│   └── purchase-orders/    (Member 2 - Placeholder)
├── models/                 (TypeScript interfaces matching API_CONTRACT.md)
├── services/               (HttpClient services + NotificationService + ApiConfigService)
└── shared/
    ├── components/         (Reusable UI building blocks)
    └── utils/              (Reactive Form backend error mapping)
```

## 3. UI Design System & Shared CSS Classes

Defined in `frontend/src/styles.css`:

- **Color Tokens:**
  - `--pm-primary`: `#1e3a5f` (Enterprise Navy)
  - `--pm-accent`: `#2563eb` (Active/Focus Blue)
  - `--pm-bg`: `#f4f6f9` (Page Canvas)
  - `--pm-surface`: `#ffffff` (Card Surface)
  - `--pm-border`: `#e2e8f0`
- **Reusable Classes:**
  - `.pm-card`, `.pm-card-header`, `.pm-card-body` — standard bordered card container.
  - `.btn-pm-primary` — primary enterprise action button.
  - `.pm-table-wrapper`, `.pm-table`, `.pm-sort-btn` — responsive enterprise table with uppercase headers and sort buttons.
  - `.pm-num` — tabular numerals (`font-variant-numeric: tabular-nums`) for IDs, prices, dates, and counts.
  - `.pm-form-label`, `.pm-required` — consistent form labels with required asterisk.
  - `.pm-detail-label`, `.pm-detail-value` — key-value metadata display on detail pages.
  - `.pm-badge` + `.pm-badge-<status>` — lowercase status pills (`active`, `inactive`, `draft`, `submitted`, `approved`, `rejected`, `cancelled`, `pending`, `accepted`, `expired`, `issued`, `partially_received`, `received`).

## 4. Shared Components (`src/app/shared/components/`)

| Component | Selector | Purpose |
| --- | --- | --- |
| `PageHeaderComponent` | `app-page-header` | Page title, subtitle, and right-aligned action buttons (`ng-content`). |
| `LoadingSpinnerComponent` | `app-loading-spinner` | Accessible loading indicator with configurable message. |
| `EmptyStateComponent` | `app-empty-state` | Empty table/section state with icon, title, message, and optional CTA. |
| `ErrorBannerComponent` | `app-error-banner` | Alert banner for API failures with optional `(retry)` event. |
| `StatusBadgeComponent` | `app-status-badge` | Renders normalized status pill for any domain enum/status string. |
| `ConfirmDialogComponent` | `app-confirm-dialog` | Accessible modal confirmation dialog with busy state. |
| `ToastContainerComponent` | `app-toast-container` | Top-right toast notifications driven by `NotificationService`. |

## 5. Services & Utilities

- `ApiConfigService` (`src/app/services/api-config.service.ts`): constructs endpoint URLs and `HttpParams` (`q`, `status`, `sort`, `direction`).
- `NotificationService` (`src/app/services/notification.service.ts`): `success()`, `error()`, `warning()`, `info()` toast triggers.
- `DashboardService`, `SupplierService`, `ProductService`: typed `HttpClient` wrappers.
- `applyBackendFieldErrors(form, err)` & `getControlErrorMessage(control, label)` in `src/app/shared/utils/form-errors.util.ts`: maps Spring Boot `fieldErrors` directly onto Reactive Form controls.

## 6. Routing Conventions

Each feature uses child routes under `src/app/app.routes.ts`:
- `/<feature>` -> List view
- `/<feature>/new` -> Create form
- `/<feature>/:id` -> Detail view
- `/<feature>/:id/edit` -> Edit form
