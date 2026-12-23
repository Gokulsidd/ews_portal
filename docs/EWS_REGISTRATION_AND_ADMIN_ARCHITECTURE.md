# EWS Portal — End-to-End Registration Architecture & Admin Onboarding Specification

> **Purpose of this Document**
> This document provides the complete end-to-end functional flow, data architecture, API contracts, and field-level specifications of the **EWS Portal** (Pricing → Registration Wizard → OTP Verification → Registration Status Page).
> It is specifically structured so you can use it as the **source-of-truth specification** to build the companion **Admin Onboarding Dashboard** (Pending / Approved / Rejected registration list, detailed account review screen, manual provisioning fields, and `managerComment` feedback loop).

---

## 1. High-Level System Architecture

The EWS Portal follows a **Configuration-Driven, Single-Source-of-Truth Architecture**:

```mermaid
flowchart TD
    ENV[".env\nNEXT_PUBLIC_BASE_PATH_URL='/EWS_Portal'"] --> INIT["AppInitializer.jsx\n(Initial App Mount)"]
    INIT --> STORE["Zustand Global Store\n(src/store/useStore.js)"]
    STORE --> API["Centralized Axios Service Layer\n(src/services/api.js)"]
    API --> CFG["Runtime Config\n(public/config.json)"]
    API --> I18N["Language Dictionaries\n(public/EWS.labels.en.json, th.json)"]
    API --> BFF["Portal BFF API\n(/EWS_Portal/api/auth/check-ms-account)"]
    API --> BACKEND["EWS.RegistrationAPI\n(https://app.xectec.in/EWS.RegistrationAPI)"]
    BACKEND --> DB[("Registration Database")]
    ADMIN["Admin Onboarding Dashboard\n(Companion Admin App)"] --> BACKEND
```

### Core Layers in EWS Portal
| Layer | File Path | Responsibility |
| :--- | :--- | :--- |
| **Environment** | `.env`, `src/lib/basePath.js` | Holds `NEXT_PUBLIC_BASE_PATH_URL="/EWS_Portal"` for IIS subpath routing. |
| **Runtime Configuration** | `public/config.json` | Single source of truth for API Base URLs, Endpoints, Pricing Plans, Account Types, Verification Rules, and Terms of Service. |
| **Localization** | `public/EWS.labels.{en,th}.json` | Per-language UI label dictionaries loaded dynamically on startup and language switch. |
| **API Service Layer** | `src/services/api.js` | Manages dedicated Axios instances (`staticApiClient`, `registrationApiClient`, `authApiClient`, `portalBffClient`) bound from `config.json`. |
| **Global State Store** | `src/store/useStore.js` | Zustand store managing `configs`, `labels`, `accountTypes`, `registrationPlans`, `paidPlans`, `freePlan`, `terms`, `verificationSettings`, and `statusSession` (persisted in `sessionStorage`). |
| **UI Components** | `src/components/pricing/*`, `src/components/register/*` | Pure presentation & step-wizard components consuming state and actions from `useStore` and `services/api.js`. |

---

## 2. End-to-End User Flow (Pricing → Registration → Status Page)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Portal as EWS Portal (Next.js)
    participant BFF as Portal BFF (/api/auth/check-ms-account)
    participant API as EWS.RegistrationAPI
    actor Admin as Admin Dashboard

    User->>Portal: 1. Visits /pricing or /register
    Portal->>Portal: Loads plans & account types from config.json / useStore
    User->>Portal: 2. Step 1: Selects Account Type (Individual or Enterprise)
    User->>Portal: 3. Step 2: Selects Plan (Basic, Silver, Gold, or Free)
    User->>Portal: 4. Step 3A (Details): Enters Full Name, Company ("Personal" for Individual, editable for Enterprise), Country (auto-detected)
    User->>Portal: 5. Step 3B (Email): Enters Microsoft Email
    Portal->>BFF: GET /auth/check-ms-account/?email=...
    BFF-->>Portal: { isMicrosoft: true, type: "MicrosoftAccount" | "Managed" }
    User->>Portal: Clicks "Verify Email"
    Portal->>API: POST /api/registration/email/send { email }
    API-->>Portal: { success: true, data: { verificationId }, code: "OTP_SENT" }
    User->>Portal: Enters 6-digit Email OTP
    Portal->>API: POST /api/registration/email/verify { verificationId, code }
    API-->>Portal: { success: true, code: "OTP_VERIFIED" }
    Portal->>API: POST /api/registration/status { email, verificationId }
    API-->>Portal: { success: false, code: "REGISTRATION_NOT_FOUND" } (New user proceeds)
    User->>Portal: 6. Step 3C (Phone): Enters valid Phone matching Step 1 Country dial code
    alt User verifies Phone via OTP (when SMS enabled)
        Portal->>API: POST /api/registration/phone/send { phone }
        Portal->>API: POST /api/registration/phone/verify { verificationId, code }
    else User clicks "Skip without verify" (when phoneRequired = false)
        Portal->>Portal: Validates E.164 phone against countryCode; sets phoneVerificationId = null
    end
    User->>Portal: 7. Step 3D (Terms): Accepts Terms & clicks "Create Account"
    Portal->>API: POST /api/registration/submit { company, name, countryCode, email, phone, emailVerificationId, phoneVerificationId, licenseType }
    API-->>Portal: { success: true, data: { registrationId, status: "Pending", ... } }
    Portal->>Portal: Saves statusSession & redirects to /register/status
    Admin->>API: Reviews Pending registration, fills manual provisioning fields, sets status & managerComment
    User->>Portal: 8. Checks / refreshes status at /register/status (Email -> OTP -> Status)
    Portal->>API: POST /api/registration/status { email, verificationId }
    API-->>Portal: { success: true, code: "STATUS_FOUND", data: { registrationId, licenseType, status, managerComment, createdUtc } }
```

---

## 3. Detailed Step-by-Step Breakdown of the Portal Flow

### Stage 1: Pricing Page (`/pricing`)
- **Components**: `src/components/pricing/PricingPlans.jsx`, `src/components/landing/PricingPreview.jsx`
- **Data Source**: `useStore.paidPlans`, `useStore.freePlan`, `useStore.billingPeriod` (`annual` vs `monthly`) seeded from `public/config.json`.
- **Plans Offered**:
  1. **Free (`id: "free"`)**: Up to 2 users, 100 GB storage, no OCR/support. CTA: `/register?plan=free`.
  2. **Basic (`id: "basic"`)**: \$29/mo (\$24/mo annual), Min 10 users, 300 GB storage, Remote support (1,000 ฿/hr), Restricted license, 30-day free trial. CTA: `/register?plan=basic`.
  3. **Silver (`id: "silver"`, Featured/Recommended)**: \$69/mo (\$55/mo annual), Min 7 users, 1 TB storage, Remote support (3 months free), 3-year minimum term, AI classification & auto-filing. CTA: `/register?plan=silver`.
  4. **Gold (`id: "gold"`)**: \$149/mo (\$119/mo annual), Min 5 users, 1–5 TB storage, Remote & onsite support (6 months free), 5-year minimum term, LMS integration & Knowledge Pack. CTA: `/register?type=individual&plan=gold`.

---

### Stage 2: Registration Wizard (`/register`)
Managed by `src/components/register/RegisterWizard.jsx`.

#### Step 1 — Account Type Selection (`AccountTypeStep.jsx`)
Users choose how they will use EWS:
| Account Type ID | Display Name | Behavior in Wizard | Secondary Action |
| :--- | :--- | :--- | :--- |
| `individual` | **Individual** | Proceeds to Plan Selection. In the Details step, `Organization / Company name` is locked to `"Personal"`. | — |
| `enterprise` | **Enterprise** | Proceeds to Plan Selection. In the Details step, `Organization / Company name` is unlocked and required so the user enters their company/institution name. | Includes a secondary **"Talk to sales"** button (`/enterprise`) for custom volume inquiries. |

#### Step 2 — Subscription Plan Selection (`PlanStep.jsx`)
- Displays the 3 self-serve tiers (`Basic`, `Silver`, `Gold`) with monthly pricing and key features from `config.json` (`REGISTRATION.PLANS`).
- If the user arrived via `/register?plan=silver`, the plan is pre-selected once the account type is chosen.

#### Step 3A — User & Organization Details (`DetailsStep.jsx`)
Collects 3 required fields before identity verification:
1. **Full Name (`details.name`)**: Required, minimum 2 characters.
2. **Organization / Company Name (`details.companyName`)**:
   - If `accountType.id === "individual"`: Automatically set to `"Personal"` (`readOnly`).
   - If `accountType.id === "enterprise"`: Editable text input, required (minimum 2 characters).
   - *Admin Note*: In the backend payload, `company === "Personal"` indicates an **Individual** registration, whereas any other string indicates an **Enterprise / Organization** registration.
3. **Country (`details.country`)**:
   - Auto-detected safely on client mount via `detectUserCountry()` in `src/config/countries.js` (using OS IANA Timezone `Intl.DateTimeFormat().resolvedOptions().timeZone` + `Intl.Locale` region subtag, e.g., `IN`, `TH`, `MY`, `SG`, `US`).
   - Stored as a 2-letter ISO 3166-1 alpha-2 code (e.g., `"IN"`, `"MY"`, `"TH"`).

#### Step 3B — Microsoft Email & OTP Verification (`VerificationField.jsx` + `useVerification("email")`)
1. **Microsoft Account Check**:
   - Debounced call to `GET /EWS_Portal/api/auth/check-ms-account/?email={email}`.
   - Checks consumer domains (`outlook.com`, `hotmail.com`, `live.com`, etc.) and queries Microsoft Identity (`GetCredentialType` & `userrealm`) to verify the email is an active Microsoft Account or Microsoft 365 / Entra ID tenant account.
   - Blocks non-Microsoft emails (`msState === "invalid"`) with a link to create a Microsoft account.
2. **Email OTP Verification**:
   - **Send OTP**: `POST /api/registration/email/send` with `{ "email": "user@example.com" }` → returns `data.verificationId` (UUID).
   - **Verify OTP**: `POST /api/registration/email/verify` with `{ "verificationId": "<uuid>", "code": "804049" }` → returns `code: "OTP_VERIFIED"` (or `"ALREADY_VERIFIED"`).
3. **Existing Registration Pre-Check**:
   - Immediately after email OTP verification succeeds, the wizard calls `POST /api/registration/status` with `{ email, verificationId }`.
   - If a registration already exists (`STATUS_FOUND`), an inline banner appears with a **"View status"** button that redirects straight to `/register/status`.
   - If `REGISTRATION_NOT_FOUND`, the user is confirmed as a new registrant and advances to the Phone step.

#### Step 3C — Country-Matched Phone Number & Optional OTP (`PhoneInput.jsx` + `VerificationField.jsx`)
1. **Default Dial Code Synchronization**:
   - `PhoneInput` receives `countryCode={details.country}` from Step 3A and automatically sets the dial code (e.g., `IN +91`, `MY +60`, `TH +66`).
   - Changing the country in either Step 3A or the phone dial-code dropdown keeps both synchronized.
2. **Strict Country + Number Validation**:
   - Validated via `normalizePhone(input, countryCode)` using `libphonenumber-js/min` (`phone.isValid()`, matching `countryCallingCode` and ISO `country`).
   - **Entering a valid phone number is mandatory** (`required={true}`). Users cannot advance with an empty or mismatched phone number.
3. **Verification Behavior**:
   - **Option 1 (Verify via OTP)**: User clicks **Send code** (`POST /api/registration/phone/send` with `{ "phone": "+918778189879" }`) and verifies the 6-digit SMS code (`POST /api/registration/phone/verify`).
   - **Option 2 (Skip Without Verify)**: When `REGISTRATION.VERIFICATION.phoneRequired` is `false` in `config.json` (or when SMS is disabled on the backend returning `code: "SMS_DISABLED"`), once the phone number is valid for the selected country, the user can click **"Skip without verify"**. The validated E.164 phone number is saved and `phoneVerificationId` is sent as `null`.

#### Step 3D — Terms Acceptance & Final Submission (`TermsAcceptance.jsx`)
- User accepts the Terms & Conditions (`REGISTRATION.TERMS`) and clicks **Create Account**.
- Calls `POST /api/registration/submit` with the final payload.
- Upon success, stores the session in `useStore.statusSession` (`sessionStorage`) and redirects to `/register/status`.

---

### Stage 3: Dedicated Registration Status Lookup & Dashboard (`/register/status`)
Managed by `src/app/(registration)/register/status/StatusView.jsx` and `src/components/register/RegistrationDetailedStatus.jsx`.

1. **Direct Access / Returning User Flow (`Email → OTP → Status`)**:
   - User navigates to `/register/status` (via **"Check status"** in the header or Login footer).
   - **Step 1**: Enters their registered email → clicks **Send OTP** (`POST /api/registration/email/send`).
   - **Step 2**: Enters the 6-digit OTP (`POST /api/registration/email/verify`).
   - **Automatic Status Fetch**: Calls `POST /api/registration/status` with `{ email, verificationId }`.
     - **`STATUS_FOUND`**: Renders `RegistrationDetailedStatus.jsx` with live backend data and persists the session in `sessionStorage` so page refreshes do not require re-entering an OTP.
     - **`REGISTRATION_NOT_FOUND`**: Displays a friendly **No Registration Found** card with a **Create New Account** button (which carries the already-verified `email` and `verificationId` into `/register` via `useStore.preverifiedEmail` so the user does not have to verify their email again).

---

## 4. Complete API Reference (`EWS.RegistrationAPI`)

Base URL in `public/config.json`: `https://app.xectec.in/EWS.RegistrationAPI`

### 4.1 Send Email OTP
- **Endpoint**: `POST /api/registration/email/send`
- **Request**:
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Verification code sent to your email.",
    "data": {
      "verificationId": "0e3f6a3e-e3a4-42e1-9447-df06fb040040"
    },
    "code": "OTP_SENT"
  }
  ```

### 4.2 Verify Email OTP
- **Endpoint**: `POST /api/registration/email/verify`
- **Request**:
  ```json
  {
    "verificationId": "0e3f6a3e-e3a4-42e1-9447-df06fb040040",
    "code": "804049"
  }
  ```
- **Success Responses (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Verification successful.",
    "data": null,
    "code": "OTP_VERIFIED"
  }
  ```
  ```json
  {
    "success": true,
    "message": "Already verified.",
    "data": null,
    "code": "ALREADY_VERIFIED"
  }
  ```
- **Error Responses**:
  - Invalid OTP:
    ```json
    {
      "success": false,
      "message": "Incorrect verification code.",
      "data": null,
      "code": "INVALID_OTP"
    }
    ```
  - RFC 9110 Validation Error (`400 Bad Request`):
    ```json
    {
      "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
      "title": "One or more validation errors occurred.",
      "status": 400,
      "errors": {
        "Code": ["The field Code must match the regular expression '^\\d{6}$'."]
      }
    }
    ```

### 4.3 Send & Verify Phone OTP
- **Send Endpoint**: `POST /api/registration/phone/send`
  - **Request**: `{ "phone": "+918778189879" }`
  - **Disabled Response**:
    ```json
    {
      "success": false,
      "message": "Phone verification is disabled.",
      "data": null,
      "code": "SMS_DISABLED"
    }
    ```
- **Verify Endpoint**: `POST /api/registration/phone/verify`
  - **Request**: `{ "verificationId": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "code": "905586" }`

### 4.4 Submit Registration
- **Endpoint**: `POST /api/registration/submit`
- **Request Payload**:
  ```json
  {
    "company": "Acme Corporation",
    "name": "Gokul Sidharth",
    "countryCode": "IN",
    "email": "gokul@siliconhominids.in",
    "phone": "+918778189879",
    "emailVerificationId": "0e3f6a3e-e3a4-42e1-9447-df06fb040040",
    "phoneVerificationId": null,
    "licenseType": "silver"
  }
  ```
  - **Field Notes**:
    - `company`: `"Personal"` when user selected **Individual** account type; custom organization name when user selected **Enterprise** account type.
    - `countryCode`: 2-letter ISO code (`"IN"`, `"MY"`, `"TH"`, etc.).
    - `phone`: E.164 validated phone number matching `countryCode`.
    - `emailVerificationId`: UUID from `/api/registration/email/send` verified via `/email/verify`.
    - `phoneVerificationId`: UUID from `/api/registration/phone/send` if SMS-verified, or `null` if skipped without verify.
    - `licenseType`: `"basic"` | `"silver"` | `"gold"` | `"free"`.

### 4.5 Check Registration Status
- **Endpoint**: `POST /api/registration/status`
- **Request Payload**:
  ```json
  {
    "email": "gokul@siliconhominids.in",
    "verificationId": "c5ae2b6e-c264-4528-9925-91f950ed3313"
  }
  ```
- **Success Response (`STATUS_FOUND`)**:
  ```json
  {
    "success": true,
    "message": "Registration status retrieved.",
    "data": {
      "registrationId": "af76ed8f-572e-4dfe-8edd-07a615b77102",
      "licenseType": "silver",
      "status": "Pending",
      "managerComment": null,
      "createdUtc": "2026-10-29T07:12:14.917"
    },
    "code": "STATUS_FOUND"
  }
  ```
- **Not Found Response (`REGISTRATION_NOT_FOUND`)**:
  ```json
  {
    "success": false,
    "message": "No registration was found for this email.",
    "data": null,
    "code": "REGISTRATION_NOT_FOUND"
  }
  ```

---

## 5. Admin Onboarding Dashboard Specification (Companion Admin App)

Use the specification below to build the screens and components in the **Admin Onboarding Dashboard** application.

### 5.1 Admin User Flow Overview

```mermaid
flowchart LR
    A["Admin Onboarding Dashboard\n(List of Registrations)"] --> B{"Filter by Status"}
    B -->|Pending| C["Pending Review Queue"]
    B -->|Approved| D["Approved / Active Accounts"]
    B -->|Rejected| E["Rejected Requests"]
    C --> F["Click Account Row ->\nAdmin Registration Detail Page"]
    D --> F
    E --> F
    F --> G["1. View User Submitted Info\n(Name, Email, Phone, Company, Country, License Type)"]
    F --> H["2. Fill Manual Admin Provisioning Info\n(Tenant URL, Seats, Storage Quota, Contract Dates, Billing Ref, RM)"]
    F --> I["3. Set Status (Approved / Rejected / Pending)\n& Write managerComment"]
    I --> J["Save & Notify User\n(Updates /api/registration/status for User Portal)"]
```

---

### 5.2 Screen 1: Admin Registration List / Queue (`AdminOnboardingList`)

#### A. Top KPI Summary Cards
Display 4 summary counter cards at the top of the dashboard:
1. **Total Registrations** (Count of all requests)
2. **Pending Review** (Amber badge — requires admin action)
3. **Approved & Active** (Green badge — provisioned accounts)
4. **Rejected / Action Needed** (Red badge)

#### B. Filter & Search Bar
- **Status Tabs**: `All` | `Pending` | `Approved` | `Rejected`
- **Search Input**: Search by `name`, `email`, `company`, `phone`, or `registrationId`
- **Dropdown Filters**:
  - **Account Type** (derived from `company`): `All` | `Individual (company === "Personal")` | `Enterprise (company !== "Personal")`
  - **License Plan (`licenseType`)**: `All` | `Free` | `Basic` | `Silver` | `Gold`
  - **Country (`countryCode`)**: ISO country filter (`IN`, `MY`, `TH`, `SG`, etc.)

#### C. Registration Table Columns
| Column | Source Field | Rendering / Badge Format |
| :--- | :--- | :--- |
| **Registration ID** | `registrationId` | Monospace short ID (`af76ed8f...`) with copy button |
| **Applicant** | `name` + `email` | Primary bold `name`, secondary muted `email` |
| **Account & Organization** | `company` | If `company === "Personal"` → Badge `Individual`; otherwise bold `company` name + Badge `Enterprise` |
| **Country & Phone** | `countryCode` + `phone` | Country flag/code (`IN`) + E.164 `phone` + badge (`OTP Verified` if `phoneVerificationId != null`, else `Saved`) |
| **Plan (`licenseType`)** | `licenseType` | Pill badge: `Basic` (\$29), `Silver` (\$69), `Gold` (\$149), `Free` |
| **Submitted Date** | `createdUtc` | Formatted local date/time (e.g., `Oct 29, 2026, 12:42 PM`) |
| **Status** | `status` | `Pending` (Amber), `Approved` (Green), `Rejected` (Red) |
| **Action** | — | **"View / Manage →"** button opening Screen 2 (`AdminRegistrationDetail`) |

---

### 5.3 Screen 2: Admin Registration Detail & Manual Onboarding View (`AdminRegistrationDetail`)

When an admin clicks any registration row from the list, navigate to `/admin/registrations/:registrationId` (or open a full-height detail view) divided into **3 structured panels**:

#### Panel 1: User-Submitted Registration Data (Read-Only from EWS Portal)
Displays the exact fields captured from the user during `/register`:
| Field Label | Property Key | Example Value | Verification / Metadata |
| :--- | :--- | :--- | :--- |
| **Registration ID** | `registrationId` | `"af76ed8f-572e-4dfe-8edd-07a615b77102"` | UUID |
| **Submitted At (UTC)** | `createdUtc` | `"2026-10-29T07:12:14.917"` | Display in both UTC and Admin local time |
| **Full Name** | `name` | `"Gokul Sidharth"` | — |
| **Account Type** | Derived from `company` | `"Enterprise"` or `"Individual"` | `company === "Personal" ? "Individual" : "Enterprise"` |
| **Organization / Company** | `company` | `"Silicon Hominids"` or `"Personal"` | — |
| **Country** | `countryCode` | `"IN"` (`India`) | Resolved via `Intl.DisplayNames` |
| **Microsoft Email** | `email` | `"gokul@siliconhominids.in"` | Badge: `Email OTP Verified` (`emailVerificationId`) |
| **Phone Number** | `phone` | `"+918778189879"` | Badge: `Phone Verified` if `phoneVerificationId` present, else `Unverified (Skipped OTP)` |
| **Requested Plan** | `licenseType` | `"silver"` | Show plan defaults from `config.json` (e.g., Silver = Min 7 users, 1 TB storage, 3-yr term) |

---

#### Panel 2: Extra Info Fields (Manual Admin Onboarding & Provisioning Form)
These are the **additional fields yet to be received/configured manually** by the admin team during onboarding before or while approving the account:

1. **Organization & Billing Verification (Manual Entry)**
   - `organizationLegalName` *(Text)* — Official registered entity name (pre-filled from `company`)
   - `taxIdOrRegistrationNumber` *(Text)* — Tax ID / GST / Company Registration Number
   - `billingAddress` *(Textarea)* — Full billing address
   - `billingContactEmail` *(Email)* — Finance / invoice contact email
   - `billingCycle` *(Select)* — `Annual` | `Monthly` | `Custom Enterprise Contract`
   - `paymentStatus` *(Select)* — `Trial (30 Days)` | `Payment Pending` | `Paid` | `Invoice Issued`
   - `invoiceOrContractRef` *(Text)* — ERP / Stripe / PO reference number

2. **License & Quota Entitlements (Pre-seeded by `licenseType`, editable by Admin)**
   - `approvedLicenseType` *(Select)* — `free` | `basic` | `silver` | `gold`
   - `seatCount` *(Number)* — Allocated user seats (Defaults: Free=`2`, Basic=`10`, Silver=`7`, Gold=`5`)
   - `storageQuotaGb` *(Number)* — Allocated storage in GB (Defaults: Free=`100`, Basic=`300`, Silver=`1024`, Gold=`5120`)
   - `ocrSearchEnabled` *(Toggle)* — Default `false` for Free, `true` for Basic/Silver/Gold
   - `aiClassificationEnabled` *(Toggle)* — Default `true` for Silver/Gold
   - `lmsIntegrationEnabled` *(Toggle)* — Default `true` for Gold
   - `contractTermMonths` *(Number)* — Default `1` (Basic), `36` (Silver - 3 yrs), `60` (Gold - 5 yrs)
   - `subscriptionStartDate` *(Date)* & `subscriptionEndDate` *(Date)*

3. **Technical Workspace & Microsoft Entra Provisioning**
   - `microsoftTenantId` *(Text)* — Customer's Microsoft 365 / Entra ID Tenant GUID (if federated/managed)
   - `workspaceSubdomainOrUrl` *(Text)* — Provisioned EWS workspace URL (e.g., `https://app.xectec.in/EWS_Workspace/...`)
   - `deploymentType` *(Select)* — `Shared Cloud` | `Dedicated Cloud VPC` | `On-Premises / Hybrid`
   - `assignedRelationshipManager` *(Text)* — Assigned School/Enterprise Relationship Manager or Partner name
   - `supportTier` *(Select)* — `None (Free)` | `Remote Paid (1,000 ฿/hr)` | `Remote (3 Months Free)` | `Remote & Onsite (6 Months Free)`
   - `internalAdminNotes` *(Textarea)* — Private internal notes for the admin/ops team (NOT shown to the end user)

---

#### Panel 3: Admin Decision & Customer-Facing Feedback (`status` + `managerComment`)
This panel directly controls what the user sees on the EWS Portal `/register/status` page!

- **Registration Status (`status`)**:
  - `Pending` — Shows **Pending Review** (amber badge) on the user's status page.
  - `Approved` — Shows **Approved / Your Account is Ready!** (green badge) on the user's status page and marks all 3 onboarding steps complete.
  - `Rejected` — Shows **Registration Update / Rejected** (red badge) on the user's status page.
- **Customer-Facing Message (`managerComment`)**:
  - Textarea labeled **"Message to User (`managerComment`)"**.
  - Whatever the admin types here is returned in `data.managerComment` by `POST /api/registration/status` and is prominently displayed in the **"Message from our team"** callout box on the user's `/register/status` page!
  - *Examples*:
    - When `Approved`: `"Your Silver plan workspace has been provisioned for 10 seats. You can now sign in with your Microsoft account."`
    - When `Pending`: `"We are verifying your organization's domain details. Our team will reach out within 24 hours."`
    - When `Rejected`: `"Please register using your official organization domain email rather than a personal address."`

---

### 5.4 Recommended Admin API Endpoints & Combined Data Model

To connect the Admin Onboarding Dashboard to the same backend (`EWS.RegistrationAPI`), use the following REST endpoints and payload structures:

1. **`GET /api/admin/registrations`**
   - Query params: `?status=Pending&licenseType=silver&search=gokul&page=1&pageSize=20`
   - Returns paginated list of registration records and status counts.

2. **`GET /api/admin/registrations/{registrationId}`**
   - Returns full registration record (both User-Submitted fields + Manual Admin Provisioning fields):
   ```json
   {
     "success": true,
     "data": {
       "registrationId": "af76ed8f-572e-4dfe-8edd-07a615b77102",
       "name": "Gokul Sidharth",
       "company": "Silicon Hominids",
       "accountType": "enterprise",
       "countryCode": "IN",
       "email": "gokul@siliconhominids.in",
       "phone": "+918778189879",
       "emailVerificationId": "0e3f6a3e-e3a4-42e1-9447-df06fb040040",
       "phoneVerificationId": null,
       "licenseType": "silver",
       "status": "Pending",
       "managerComment": null,
       "createdUtc": "2026-10-29T07:12:14.917",
       "adminOnboarding": {
         "organizationLegalName": "Silicon Hominids Pvt Ltd",
         "taxIdOrRegistrationNumber": "",
         "billingCycle": "Annual",
         "paymentStatus": "Trial (30 Days)",
         "invoiceOrContractRef": "",
         "seatCount": 7,
         "storageQuotaGb": 1024,
         "contractTermMonths": 36,
         "subscriptionStartDate": null,
         "subscriptionEndDate": null,
         "microsoftTenantId": "",
         "workspaceSubdomainOrUrl": "",
         "deploymentType": "Shared Cloud",
         "assignedRelationshipManager": "",
         "supportTier": "Remote (3 Months Free)",
         "internalAdminNotes": ""
       }
     }
   }
   ```

3. **`PUT /api/admin/registrations/{registrationId}`** (or `PATCH /api/admin/registrations/{registrationId}/status`)
   - Saves the manual `adminOnboarding` fields, updates `status` (`"Pending"` | `"Approved"` | `"Rejected"`), updates `licenseType` if modified, and sets `managerComment`.
   - Once saved, the user's `/register/status` page in **EWS Portal** immediately reflects the updated `status`, `licenseType`, and `managerComment` on their next status check!

