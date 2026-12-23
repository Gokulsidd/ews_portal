# EWS Registration — End-to-End System Architecture & Flow

> **Living Cross-Project Architecture Document**  
> This document traces the complete lifecycle of an EWS user registration—from plan selection and identity verification in the public portal, through administrative review and approval in the Registration Admin project, to tenant provisioning and workspace activation in downstream services.
>
> **How to Continue This Document Across Projects:**  
> Copy or link this file into each subsequent repository and fill in the designated continuation part (`Part 2`, `Part 3`, etc.) while keeping the shared **Cross-Project Handoff Contract** synchronized.

---

## Master Cross-Project Documentation Tracker

| Part | Project / System | Responsibility | Status | Last Updated |
| :--- | :--- | :--- | :--- | :--- |
| **Part 1** | **EWS Portal (`EWS_Portal`)** | Public marketing/pricing funnel, 4-step user registration wizard, Microsoft account check BFF, OTP verification, scroll-gated Terms acceptance, and OTP-protected registration status portal | **Completed** | 2026-12-01 |
| **Part 2** | **Registration Admin Portal** | Internal reviewer dashboard, pending registration queue, approval/rejection actions, `managerComment` feedback, license adjustments, and audit trail | **To Be Documented** | _Pending_ |
| **Part 3** | **Registration API / Provisioning / Workspace** | Backend persistence, OTP issuance/validation, idempotency enforcement, tenant/database provisioning, email notifications, and first-time SSO login activation | **To Be Documented** | _Pending_ |

---

# Part 1: Public User Registration Portal (`EWS_Portal`)

## 1.1 High-Level System Architecture

```mermaid
flowchart LR
    User["End User Browser"]

    subgraph Portal["EWS Portal (Next.js 16 App Router)"]
        Pricing["Landing / Pricing<br/>(Plan + Billing Selection)"]
        Wizard["RegisterWizard<br/>(4-Step Flow)"]
        StatusUI["StatusView<br/>(/register/status)"]
        Store["Zustand Store +<br/>sessionStorage"]
        BFF["Portal BFF Route<br/>/api/auth/check-ms-account"]
        Config["Runtime Config<br/>public/config.json"]
    end

    subgraph External["External & Downstream Services"]
        MS["Microsoft Identity<br/>login.microsoftonline.com"]
        RegAPI["EWS.RegistrationAPI<br/>(Backend Service)"]
        Admin["Part 2: Registration Admin<br/>(Review & Approval)"]
        Provision["Part 3: Provisioning &<br/>EWS Workspace"]
    end

    User --> Pricing
    Pricing -- "?plan=&billing=" --> Wizard
    User --> StatusUI
    Wizard <--> Store
    StatusUI <--> Store
    Config -. "Bootstrap URLs, Plans,<br/>Terms, Verification Flags" .-> Store
    Wizard -- "GET ?email=" --> BFF
    BFF -- "GetCredentialType +<br/>userrealm" --> MS
    Wizard -- "OTP Send / Verify /<br/>Submit / Status" --> RegAPI
    StatusUI -- "OTP Send / Verify /<br/>Status" --> RegAPI
    RegAPI <--> Admin
    Admin --> Provision
```

### Technology Stack (`EWS_Portal`)
- **Framework**: Next.js `16.3.8` (App Router, `output: "standalone"`, IIS `basePath` support via `NEXT_PUBLIC_BASE_PATH_URL`)
- **UI & Styling**: React `19.2.8`, Tailwind CSS v4, `lucide-react`
- **State & Networking**: Zustand (`src/store/useStore.js`), Axios (`src/services/api.js`), `libphonenumber-js/min`
- **Localization**: `i18next` + `react-i18next` with runtime JSON dictionaries (`public/EWS.labels.{en|th}.json`)

---

## 1.2 Runtime Configuration & Bootstrap Lifecycle

The portal is engineered for **zero-rebuild IIS deployments**. All backend base URLs, endpoint templates, verification flags, account types, plans, and terms metadata are loaded dynamically from `public/config.json` at runtime (pre-seeded with the bundled JSON for instant zero-latency hydration).

### Bootstrap Sequence (`AppInitializer.jsx` → `useStore.initializeApp()`)
1. `staticApiClient` fetches live `${basePath}/config.json` (with fallback to `/config.json` and bundled `defaultConfig`).
2. `configureApiClients(config)` binds dedicated Axios instances from `API_CONFIG.BASE_URLS`:
   - `REGISTRATION_API` → `https://app.xectec.in/EWS.RegistrationAPI`
   - `AUTH_API` → `https://app.xectec.in/EWS.RegistrationAPI`
   - `PORTAL_BFF` → `/EWS_Portal/api`
   - `MICROSOFT_IDENTITY_API` → `https://login.microsoftonline.com` (used server-side by the BFF route)
3. Resolves active language (`en` / `th`) and fetches `/${appName}.labels.${lang}.json`.
4. Preloads catalogue data (`getAccountTypes`, `getPlans`, `getTerms`) either from `public/config.json` (default when `FETCH_CATALOG_FROM_API: false`) or live backend endpoints (when `FETCH_CATALOG_FROM_API: true`).
5. Hydrates `verificationSettings`:
   - `phoneRequired` (`boolean`, currently `false` in `config.json` — controls whether SMS OTP is mandatory or optional)
   - `resendCooldownSeconds` (`60`)
   - `otpLength` (`6`)
   - `msCreateAccountUrl` (`https://signup.live.com`)
   - `directMicrosoftDomains` (`outlook.com`, `hotmail.com`, `live.com`, `msn.com`, `microsoft.com`, `office.com`, `office365.com`, `windows.net`)

---

## 1.3 Entry Points, Routes & URL Query Contract

| Route | Component | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/(marketing)/page.js` | Enterprise landing page with actionable `PricingPreview` linking directly to registration |
| `/pricing` | `src/app/(marketing)/pricing/page.js` | Full plan comparison (`Free`, `Bronze`, `Silver`, `Gold`) with Monthly/Annual billing toggle |
| `/register` | `src/app/(registration)/register/page.js` | Primary 4-step registration wizard (`RegisterWizard`) |
| `/signup` | `src/app/(registration)/signup/page.js` | Alias route rendering the exact same `RegisterWizard` |
| `/register/status` | `src/app/(registration)/register/status/page.js` | Dedicated OTP-protected registration status lookup and detailed status dashboard (`StatusView`) |
| `/api/auth/check-ms-account` | `src/app/api/auth/check-ms-account/route.js` | Next.js BFF endpoint validating whether an email belongs to a Microsoft / Entra ID account |

### Pricing → Registration Query Parameter Handoff
Every plan CTA on `/` and `/pricing` routes directly to `/register` with preserved context:
```text
/register?plan={free|bronze|silver|gold}&billing={annual|monthly}&type={individual|enterprise}
```
- **`plan`**: Pre-selects the plan immediately in Step 1 (defaults to `bronze` 30-day free trial if omitted or unavailable).
- **`billing`**: Synchronizes Zustand `billingPeriod` (`annual` or `monthly`) and pricing display in the left context rail.
- **`type`**: Optional override (`individual` or `enterprise`). If omitted, `free` defaults to `individual` while `bronze`/`silver`/`gold` default to `enterprise`.
- **URL Synchronization**: Changing account type, plan, or billing inside the wizard updates the URL via `window.history.replaceState` to avoid router scroll jumps or component remounts.

---

## 1.4 UI Layout & State Architecture

### Unified Equal-Height Split Shell (`RegistrationShell.jsx`)
- **Active Registration / Status Lookup (`isCompleted === false`)**: Renders a single unified two-column card (`41%` Left Executive Context Panel / `59%` Right Active Task Canvas) with guaranteed equal height and a single stable parent DOM node so `{children}` is never unmounted when `isCompleted` toggles.
- **Completed / Status Dashboard (`isCompleted === true`)**: Collapses the left context panel and expands `RegistrationDetailedStatus` across the full container width.
- **Left Panel (`RegistrationBrandPanel.jsx`)**:
  - Displays the **Selected Plan Anchor** (plan name, live price, billing note, and 1-click `Change` trigger opening `PlanSwitcherModal` without losing form state).
  - Displays the **Live Interactive Progress Ledger** showing real-time completed values for Steps 1–4 with click-to-edit jump navigation.

### State Ownership Map

| State Layer | File | What It Stores | Persistence |
| :--- | :--- | :--- | :--- |
| **Global App Store** | `src/store/useStore.js` | `configs`, `accountTypes`, `registrationPlans`, `paidPlans`, `freePlan`, `terms`, `verificationSettings`, `billingPeriod`, `statusSession`, `preverifiedEmail` | Memory + `sessionStorage` (`ews_registration_status_session`) for `statusSession` |
| **Shell Context** | `src/components/register/RegistrationContext.jsx` | `isCompleted` (layout toggle), `summary` (live plan + ledger data fed from `RegisterWizard` to `RegistrationBrandPanel`) | Memory (mounted per registration layout) |
| **Wizard Local State** | `src/components/register/RegisterWizard.jsx` | `step` (`0..3`), `accountType`, `plan`, `details` (`name`, `companyName`, `country`, `email`, `phone`), `msState`, `terms`, `hasScrolledToBottom`, `accepted`, `idempotencyKey`, `result` | Memory |
| **Channel Verification Hook** | `src/hooks/useVerification.js` | Per-channel (`email` / `phone`) OTP lifecycle: `status` (`idle \| sending \| sent \| verifying \| verified`), `verificationId`, `boundValue`, `resendAt`, `expiresAt`, `error` | Memory |

---

## 1.5 End-to-End User & Technical Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as RegisterWizard (EWS_Portal)
    participant BFF as /api/auth/check-ms-account
    participant MS as login.microsoftonline.com
    participant API as EWS.RegistrationAPI
    participant Status as StatusView (/register/status)

    Note over User,UI: Step 1 — Workspace & Profile
    User->>UI: Select Enterprise/Individual, Name, Org (if Enterprise), Country
    UI->>UI: Validate details (validateDetails) -> Advance to Step 2

    Note over User,MS: Step 2 — Work Email & Microsoft Account Verification
    User->>UI: Enter email (debounced 550ms)
    UI->>BFF: GET /api/auth/check-ms-account?email=...
    alt Direct MS Domain (outlook.com, etc.)
        BFF-->>UI: { isMicrosoft: true, type: "MicrosoftAccount" }
    else Custom Corporate / School Domain
        BFF->>MS: POST /common/GetCredentialType + GET /common/userrealm/{email}
        MS-->>BFF: IfExistsResult (0/5/6) & NameSpaceType (Managed/Federated)
        BFF-->>UI: { isMicrosoft: true|false|null, federationBrandName }
    end

    User->>UI: Click "Send code"
    UI->>API: POST /api/registration/email/send { email }
    API-->>UI: 200 { success: true, data: { verificationId }, code: "OTP_SENT" }
    User->>UI: Enter 6-digit OTP (auto-submits on 6th digit)
    UI->>API: POST /api/registration/email/verify { verificationId, code }
    API-->>UI: 200 { success: true, code: "OTP_VERIFIED" }

    Note over UI,API: Automatic Duplicate / Existing Registration Check
    UI->>API: POST /api/registration/status { email, verificationId }
    alt Existing Registration Found
        API-->>UI: 200 { success: true, data: { registrationId, status, ... } }
        UI-->>User: Banner "Account already registered -> View status"
    else No Existing Registration
        API-->>UI: REGISTRATION_NOT_FOUND (continue registration)
    end

    Note over User,API: Step 3 — Contact Phone (Optional or Required OTP via config)
    User->>UI: Enter phone (auto-synced country dial code -> E.164 via libphonenumber-js)
    opt User clicks "Verify SMS" or phoneRequired === true
        UI->>API: POST /api/registration/phone/send { phone }
        API-->>UI: { verificationId } (or code: "SMS_DISABLED")
        User->>UI: Enter 6-digit SMS OTP
        UI->>API: POST /api/registration/phone/verify { verificationId, code }
        API-->>UI: { success: true, code: "OTP_VERIFIED" }
    end

    Note over User,UI: Step 4 — Mandatory Full-Scroll Terms & Final Submit
    User->>UI: Scroll Terms & Conditions reader to bottom (100%)
    UI->>UI: Unlock agreement checkbox (hasScrolledToBottom = true)
    User->>UI: Check "I agree" -> Click "Create Account"
    UI->>API: POST /api/registration/submit + Header: Idempotency-Key
    API-->>UI: 200 { success: true, data: { registrationId, licenseType, status: "Pending", createdUtc } }
    UI->>UI: Save statusSession (Zustand + sessionStorage) & setIsCompleted(true)
    UI->>Status: router.push("/register/status")
    Status->>API: POST /api/registration/status (live refresh)
    Status-->>User: Render RegistrationDetailedStatus Dashboard
```

### Detailed Step Rules & Guards

1. **Step 1 — Workspace (`DetailsStep.jsx`)**
   - Account type toggle: `enterprise` vs `individual`.
   - Validation: `name.trim().length >= 2`, `country` selected, and `companyName.trim().length >= 2` (required only when `accountType !== "individual"`).
   - When `accountType === "individual"`, the organization field is hidden in the UI and automatically submitted as `"Personal"` (`PERSONAL_COMPANY_NAME`).
   - Changing `country` automatically resets any prior phone verification (`phoneV.reset()`) to guarantee dial code & phone consistency.

2. **Step 2 — Work Email (`VerificationField.jsx` + `check-ms-account`)**
   - Debounced Microsoft check (`550ms`):
     - `isMicrosoft === true` → green recognition message (`Managed`, `Federated`, or `MicrosoftAccount`).
     - `isMicrosoft === false` → blocks advancing (`msBlocked = true`) and displays an alert with a link to `msCreateAccountUrl`.
     - `isMicrosoft === null` → graceful offline/intranet fallback (`Unverified`), does not hard-block.
   - Email OTP verification is **always mandatory** (`emailV.verified && !msBlocked`).
   - Immediately upon `emailV.verified`, the wizard silently calls `POST /api/registration/status` to detect if this email already has a registration; if found, it surfaces a direct **"View status →"** shortcut.

3. **Step 3 — Contact Phone (`VerificationField.jsx` + `PhoneInput.jsx`)**
   - Uses `libphonenumber-js/min` (`normalizePhone`) to validate and format into strict E.164 (`+919876543210`) matching the selected country calling code.
   - Controlled by `verificationSettings.phoneRequired`:
     - `false` (current default): Any valid E.164 phone number satisfies the step; SMS OTP is offered via a secondary **"Verify SMS"** button. `phoneVerificationId` is sent as `null` if unverified.
     - `true`: User must complete SMS OTP verification before advancing.

4. **Step 4 — Mandatory Full-Scroll Terms & Conditions (`TermsAcceptance.jsx`)**
   - Source resolution: If `terms.content` from API/config is a route/URL (e.g., `"/terms"`), renders the full structured legal document from `src/config/termsContent.js` inline; if live plain text is returned, renders that verbatim.
   - Scroll tracking: Monitors `scrollTop + clientHeight >= scrollHeight - 16` (with `overscroll-contain` to prevent outer page scroll chaining, and automatic unlock if content fits without overflow).
   - Dual lock:
     - Agreement checkbox stays `disabled` until `hasScrolledToBottom === true`.
     - **Create Account** button stays `disabled` until `hasScrolledToBottom && accepted && terms.status === "ready" && !submitting`.
   - Changing account type or retrying terms resets `hasScrolledToBottom` and `accepted` to `false`.

---

## 1.6 Complete API Contract (`EWS_Portal` ↔ `EWS.RegistrationAPI` & BFF)

All endpoint paths are resolved dynamically from `public/config.json` → `API_CONFIG.ENDPOINTS`.

### 1. Check Microsoft Account (Portal BFF)
- **Endpoint**: `GET /EWS_Portal/api/auth/check-ms-account/?email={email}`
- **Downstream Calls**: `POST login.microsoftonline.com/common/GetCredentialType?mkt=en-US` and `GET login.microsoftonline.com/common/userrealm/{email}?api-version=2.1`
- **Response (`200`)**:
  ```json
  {
    "isMicrosoft": true,
    "domain": "organization.com",
    "type": "Managed | Federated | MicrosoftAccount | Unknown | Unverified",
    "federationBrandName": "Organization Name",
    "message": "Registered Microsoft organization account (Organization Name)."
  }
  ```

### 2. Send / Resend Email OTP
- **Endpoint**: `POST /api/registration/email/send`
- **Request**: `{ "email": "user@organization.com" }`
- **Success Response (`200`)**:
  ```json
  {
    "success": true,
    "message": "Verification code sent to your email.",
    "data": { "verificationId": "uuid-string" },
    "code": "OTP_SENT"
  }
  ```
- **Special Case**: `code: "ALREADY_VERIFIED"` immediately marks the channel verified in `useVerification`.

### 3. Verify Email OTP
- **Endpoint**: `POST /api/registration/email/verify`
- **Request**: `{ "verificationId": "uuid-string", "code": "123456" }`
- **Success Response (`200`)**:
  ```json
  {
    "success": true,
    "message": "Verification successful.",
    "data": null,
    "code": "OTP_VERIFIED"
  }
  ```

### 4. Send / Resend & Verify Phone OTP
- **Send Endpoint**: `POST /api/registration/phone/send` → Request: `{ "phone": "+919876543210" }`
- **Verify Endpoint**: `POST /api/registration/phone/verify` → Request: `{ "verificationId": "uuid-string", "code": "123456" }`
- **Disabled Handling**: If backend returns `code: "SMS_DISABLED"`, `classifyError` maps it to `{ kind: "disabled" }` and displays a clear non-crashing notice.

### 5. Submit Registration
- **Endpoint**: `POST /api/registration/submit`
- **Headers**:
  - `Content-Type: application/json`
  - `Idempotency-Key: <uuid-v4>` (generated once per submission attempt; preserved across network failures `status === 0`, cleared on non-zero HTTP responses)
- **Request Payload**:
  ```json
  {
    "company": "Acme Corporation",
    "name": "Jane Doe",
    "countryCode": "IN",
    "email": "jane@acme.com",
    "phone": "+919876543210",
    "emailVerificationId": "uuid-string",
    "phoneVerificationId": "uuid-string-or-null",
    "licenseType": "silver"
  }
  ```
- **Success Response (`200`)**:
  ```json
  {
    "success": true,
    "message": "Registration submitted successfully.",
    "data": {
      "registrationId": "af76ed8f-572e-4dfe-8edd-07a615b77102",
      "licenseType": "silver",
      "status": "Pending",
      "managerComment": null,
      "createdUtc": "2026-12-01T06:22:14.917"
    },
    "code": "REGISTRATION_SUBMITTED"
  }
  ```

### 6. Check Registration Status
- **Endpoint**: `POST /api/registration/status`
- **Request Payload**:
  ```json
  {
    "email": "jane@acme.com",
    "verificationId": "uuid-string"
  }
  ```
- **Success Response (`200`)**:
  ```json
  {
    "success": true,
    "message": "Registration status retrieved.",
    "data": {
      "registrationId": "af76ed8f-572e-4dfe-8edd-07a615b77102",
      "licenseType": "silver",
      "status": "Pending | Approved | Active | Completed | Rejected | Declined | Cancelled",
      "managerComment": "Optional reviewer message displayed to the user",
      "createdUtc": "2026-12-01T06:22:14.917"
    },
    "code": "STATUS_FOUND"
  }
  ```

### Error Classification & Recovery Matrix (`src/services/api.js`)

| HTTP / Business Code | Classified `kind` | Portal Behavior |
| :--- | :--- | :--- |
| `400` / ASP.NET `ProblemDetails.errors` | `invalid` | Extracts first field validation error and displays inline |
| `INVALID_OTP` / `INVALID_CODE` | `invalid` | Highlights OTP boxes, shakes error message |
| `410` / `VERIFICATION_EXPIRED` | `expired` | Resets `emailV` & `phoneV`, returns user to Email step with notice |
| `409` / `ALREADY_EXISTS` / `DUPLICATE` | `conflict` | Calls `/api/registration/status`; if found, redirects to `/register/status` with live status |
| `429` / `ATTEMPT` / `RATE` | `attempts` / `rate` | Disables OTP input on max attempts and prompts resend |
| `SMS_DISABLED` | `disabled` | Displays service-disabled notice without blocking optional phone step |
| `REGISTRATION_NOT_FOUND` | `unavailable` | On `/register/status`, offers **"Create New Account"** carrying over `preverifiedEmail` (skipping re-verification!) |
| `502` / `503` | `delivery` | Shows delivery retry prompt |
| `0` (Network Error) | `network` | Keeps `Idempotency-Key` intact so safe retry won't double-submit |

---

## 1.7 Standalone Status Lookup & Pre-Verified Carry-Over (`/register/status`)

```mermaid
stateDiagram-v2
    [*] --> CheckSession: Mount StatusView
    CheckSession --> StatusDashboard: Active statusSession found (Zustand / sessionStorage)
    CheckSession --> EmailOtpGate: No active session
    EmailOtpGate --> VerifyOtp: User sends & enters 6-digit OTP
    VerifyOtp --> LookupStatus: Auto-POST /api/registration/status
    LookupStatus --> StatusDashboard: STATUS_FOUND
    LookupStatus --> NotFoundState: REGISTRATION_NOT_FOUND
    NotFoundState --> RegisterWizard: Click "Create New Account" (sets preverifiedEmail)
    StatusDashboard --> EmailOtpGate: Click "Check another email" (clears session)
```

- **Status Visual Mapping (`RegistrationDetailedStatus.jsx`)**:
  - `Pending` (default) → Amber badge, Step 1 done, Step 2 in-progress (*Account Review*), Step 3 waiting.
  - `Approved` / `Active` / `Completed` → Emerald badge, all 3 timeline steps done, ready for Sign In.
  - `Rejected` / `Declined` / `Cancelled` → Crimson badge, displays `managerComment` banner and Support CTA.
- **Pre-Verified Email Handoff**: If a user looks up an email on `/register/status` that has no registration (`REGISTRATION_NOT_FOUND`), clicking **"Create New Account"** stores `{ email, verificationId }` in `useStore.preverifiedEmail` and routes to `/register`, where Step 2 starts **already verified**.

---

## 1.8 Key File Map (`EWS_Portal`)

| File | Responsibility |
| :--- | :--- |
| `public/config.json` | Runtime URLs, endpoints, verification flags, plans, and terms pointer |
| `src/services/api.js` | Axios clients, config loader, mock mode, error classifier, E.164 phone normalizer, all registration API calls |
| `src/store/useStore.js` | Global Zustand store, app bootstrap, language/theme state, `statusSession` & `preverifiedEmail` |
| `src/hooks/useVerification.js` | Reusable Email/Phone OTP state machine (`send`, `verify`, `resend`, `reset`, countdown timers) |
| `src/config/registration.js` | 4-step definition (`details`, `email`, `phone`, `terms`) and personal account constants |
| `src/config/termsContent.js` | Single source of truth for structured Terms & Conditions (shared by `/terms` and Step 4) |
| `src/components/register/RegistrationShell.jsx` | Unified `41% / 59%` equal-height split shell & minimal header |
| `src/components/register/RegistrationContext.jsx` | Shared layout state (`isCompleted`, live `summary` for left rail) |
| `src/components/register/RegistrationBrandPanel.jsx` | Left panel: Plan Anchor + Live Interactive 4-Step Progress Ledger |
| `src/components/register/RegisterWizard.jsx` | Master 4-step wizard controller, Microsoft check, duplicate detection, idempotent submission |
| `src/components/register/PlanSwitcherModal.jsx` | In-place plan & billing switcher preserving entered form data |
| `src/components/register/DetailsStep.jsx` | Step 1: `Enterprise | Individual` toggle, Name, Organization, Country |
| `src/components/register/VerificationField.jsx` | Step 2 & 3: Shared Email/Phone verification input + OTP flow |
| `src/components/register/TermsAcceptance.jsx` | Step 4: Scroll-tracked legal reader (`0% → 100%`) + strict checkbox/submit lock |
| `src/app/(registration)/register/status/StatusView.jsx` | Standalone OTP-protected status lookup gate |
| `src/components/register/RegistrationDetailedStatus.jsx` | Live status dashboard with copyable summary, timeline, refresh, and `managerComment` display |
| `src/app/api/auth/check-ms-account/route.js` | Server-side BFF verifying Microsoft / Entra ID email accounts |

---

## Cross-Project Handoff Contract (Shared Data Model)

The following fields form the **contractual boundary** between **Part 1 (`EWS_Portal`)**, **Part 2 (Registration Admin)**, and **Part 3 (Backend / Provisioning)**:

| Field | Produced By | Consumed By | Notes |
| :--- | :--- | :--- | :--- |
| `registrationId` | Registration API (Part 3) | Portal Status UI (Part 1), Admin Portal (Part 2) | Primary reference ID shown to user & support |
| `company` | Portal Wizard (Part 1) | API (Part 3), Admin Portal (Part 2) | `"Personal"` for `individual` accounts; organization name for `enterprise` |
| `name`, `countryCode`, `email`, `phone` | Portal Wizard (Part 1) | API (Part 3), Admin Portal (Part 2) | `email` normalized lowercase; `phone` in E.164 format |
| `emailVerificationId` | Registration API (Part 3) | Portal Submit & Status Lookup (Part 1) | Proof of OTP-verified email ownership |
| `phoneVerificationId` | Registration API (Part 3) | Portal Submit (Part 1) | UUID if SMS verified; `null` when `phoneRequired: false` and skipped |
| `licenseType` | Portal Wizard (Part 1) | API (Part 3), Admin Portal (Part 2), Provisioning (Part 3) | `"free" \| "bronze" \| "silver" \| "gold"` |
| `status` | API & Admin Action (Part 2/3) | Portal Status UI (Part 1) | `"Pending"` → `"Approved"` / `"Active"` / `"Completed"` OR `"Rejected"` / `"Declined"` / `"Cancelled"` |
| `managerComment` | Admin Reviewer (Part 2) | Portal Status UI (Part 1) | Optional string surfaced directly in `RegistrationDetailedStatus` banner |
| `createdUtc` | Registration API (Part 3) | Portal Status UI (Part 1), Admin Portal (Part 2) | UTC ISO timestamp |

---

# Part 2: Registration Admin Project _(Continuation Section)_

> **Instructions for Continuation in the Registration Admin Repository:**  
> Document the internal admin application below, linking directly back to the **Cross-Project Handoff Contract** above.

## 2.1 Admin Portal System Architecture
- _[Document framework, authentication (Entra ID / Admin RBAC), and API clients]_
- _[Add Mermaid diagram showing Admin Reviewer → Admin UI → Registration API → Notification / Provisioning triggers]_

## 2.2 Registration Review Queue & Filtering
- _[Document how `Pending`, `Approved`, and `Rejected` registrations are listed, searched, filtered by `licenseType` / `countryCode`, and paginated]_

## 2.3 Approval, Rejection & `managerComment` Workflow
- _[Document exact API endpoints called when an admin approves, rejects, or modifies a registration]_
- _[Document validation rules, mandatory rejection comments, and how `status` + `managerComment` propagate back to `POST /api/registration/status` in Part 1]_

## 2.4 Admin API Contracts & Error Handling
- _[Document admin-only endpoints, auth headers/tokens, request/response JSON schemas, and audit logging]_

## 2.5 Key File Map (Registration Admin Project)
- _[List core pages, services, stores, and components]_

---

# Part 3: Registration Backend API & Tenant Provisioning _(Continuation Section)_

> **Instructions for Continuation in the Backend / Provisioning / Workspace Repository:**  
> Document the server-side persistence, OTP engine, tenant provisioning pipeline, and final user login activation below.

## 3.1 Backend Architecture & Database Schema
- _[Document database tables for registrations, OTP challenges (`verificationId`), idempotency keys, terms versions, and tenants]_

## 3.2 OTP Lifecycle & Security Controls
- _[Document OTP generation, expiry TTL, max attempts, rate limiting, `SMS_DISABLED` toggle, and `Idempotency-Key` deduplication]_

## 3.3 Post-Approval Provisioning & Workspace Activation
- _[Document what happens after Admin Approval in Part 2: tenant creation, storage quota assignment (`100 GB` / `300 GB` / `1 TB` / `1–5 TB`), license binding, Microsoft Entra ID onboarding, welcome email dispatch, and first sign-in into EWS Workspace]_

## 3.4 Complete Lifecycle State Machine (Portal → Admin → Provisioning → Active Workspace)
- _[Add end-to-end state diagram uniting Parts 1, 2, and 3]_
