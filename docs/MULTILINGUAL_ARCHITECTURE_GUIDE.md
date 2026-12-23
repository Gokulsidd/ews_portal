# Dynamic Multilingual Architecture Guide: Runtime Configuration & Static Label Dictionaries

> **Overview**: This guide analyzes the multilingual localization architecture used in **Document Workspace** via `public/config.json`, `public/DW.labels.en.json`, and `public/DW.labels.th.json`. It provides an architectural breakdown and a complete step-by-step implementation guide to replicate this exact setup in any Next.js (or React) project.

---

## 1. Architectural Analysis

### 1.1 High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Browser["Client Browser / Runtime"]
        RootLayout["Root Layout (layout.jsx)"]
        Initializer["<AppInitializer />"]
        UIComp["UI Components (e.g. UploadTab, Header)"]
        ZustandStore["Global Store (Zustand: useStore)"]
        LabelHook["Custom Hook: useLabels()"]
    end

    subgraph StaticAssets["Public Static Assets (/public)"]
        ConfigJSON["config.json\n(Runtime App Settings & Language Code)"]
        EnLabels["DW.labels.en.json\n(English Translations)"]
        ThLabels["DW.labels.th.json\n(Thai Translations)"]
        OtherLabels["DW.labels.<lang>.json"]
    end

    subgraph BackendAPI["Backend / API Route (Optional Sync)"]
        LabelsRoute["/api/labels or Remote API\n(Get / Update Translations)"]
    end

    RootLayout --> Initializer
    Initializer -->|1. fetch /config.json| ConfigJSON
    ConfigJSON -->|Returns configs| Initializer
    Initializer -->|2. Store configs| ZustandStore
    Initializer -->|3. fetch /{appName}.labels.{langCode}.json| StaticAssets
    StaticAssets -->|Returns translation dictionary| Initializer
    Initializer -->|4. setLabels(labelsData)| ZustandStore
    UIComp -->|5. useLabels()| LabelHook
    LabelHook -->|Reads labels state| ZustandStore
    UIComp -->|6. Render translated text| UIComp
    LabelsRoute -.->|Sync / Save Labels| StaticAssets
```

---

### 1.2 The Three Core Files & Their Responsibilities

#### 1. `public/config.json` — The Runtime Control Center
`config.json` serves as the runtime single source of truth for application configuration. Unlike build-time environment variables (`process.env`), static JSON in `/public` can be altered on a live deployment without rebuilding the Next.js bundle.

Key multilingual fields in `public/config.json`:
```json
{
  "APPLICATION_NAME_FOR_LANGUAGE_FILE": "DW",
  "LANGUAGE_CODE": "en",
  "MANAGE_APPLICATION_LANGUAGES": [
    {
      "App": "DocumentWorkspace",
      "Languages": ["en", "th"]
    },
    {
      "App": "Reporting",
      "Languages": ["en", "th"]
    },
    {
      "App": "XTSearch",
      "Languages": ["en", "th"]
    }
  ],
  "GET_LANGUAGE_ENDPOINT": "Language/GetLanguage",
  "UPDATE_LANGUAGE_ENDPOINT": "Language/UpdateLanguage",
  "MOVE_DOCUMENT_FEATURE": {
    "LABEL_NAMESPACE": "move_folder_tree",
    "SUPPORTED_LANGUAGE_CODES": ["en", "th"]
  }
}
```

* **`APPLICATION_NAME_FOR_LANGUAGE_FILE` (`"DW"`)**: Defines the file prefix. This decouples the file naming convention from the codebase and allows different sub-apps or tenants to target specific dictionaries.
* **`LANGUAGE_CODE` (`"en"`)**: Specifies the active/default language locale.
* **`MANAGE_APPLICATION_LANGUAGES`**: Defines available languages per application/module, used by administration editors and language switcher UI controls.
* **`GET_LANGUAGE_ENDPOINT` & `UPDATE_LANGUAGE_ENDPOINT`**: Endpoints for dynamic synchronization between local JSON and a centralized database or translation CMS.

#### 2. `public/DW.labels.en.json` & `public/DW.labels.th.json` — Domain-Partitioned Dictionaries
These files store localized text trees organized hierarchically by page or feature domain.

File naming convention:
$$\text{\{APPLICATION\_NAME\_FOR\_LANGUAGE\_FILE\}}.labels.\text{\{LANGUAGE\_CODE\}}.json$$
Examples:
* `DW.labels.en.json`
* `DW.labels.th.json`

Example dictionary structure:
```json
{
  "app_names": {
    "DocumentWorkspace": "Document Workspace",
    "Reporting": "Reporting"
  },
  "auth_guard": {
    "authenticating": "Authenticating...",
    "auth_failed_title": "Authentication Failed",
    "try_again": "Try Again"
  },
  "tabs": {
    "upload_tab": {
      "labels": {
        "files_already_uploaded": "Some files are already uploaded.",
        "collection_name_new": "Please enter a collection name.",
        "collection_name_taken": "Collection name is already taken."
      }
    }
  },
  "move_folder_tree": {
    "header": {
      "eyebrow": "Moving Document",
      "document_fallback_name": "Document {documentId}"
    },
    "states": {
      "browsing": "Browsing {clientName}"
    }
  }
}
```

Thai counterpart (`DW.labels.th.json`):
```json
{
  "app_names": {
    "DocumentWorkspace": "พื้นที่ทำงานเอกสาร",
    "Reporting": "การรายงาน"
  },
  "auth_guard": {
    "authenticating": "กำลังยืนยันตัวตน...",
    "auth_failed_title": "การยืนยันตัวตนล้มเหลว",
    "try_again": "ลองอีกครั้ง"
  },
  "tabs": {
    "upload_tab": {
      "labels": {
        "files_already_uploaded": "ไฟล์บางไฟล์ถูกอัปโหลดไปแล้ว",
        "collection_name_new": "โปรดป้อนชื่อคอลเลกชัน",
        "collection_name_taken": "ชื่อคอลเลกชันนี้ถูกใช้งานแล้ว"
      }
    }
  },
  "move_folder_tree": {
    "header": {
      "eyebrow": "กำลังย้ายเอกสาร",
      "document_fallback_name": "เอกสาร {documentId}"
    },
    "states": {
      "browsing": "กำลังดู {clientName}"
    }
  }
}
```

---

### 1.3 Key Architectural Advantages

1. **No Rebuild Required**: Changing copy or switching default locale only requires updating a JSON file on the static file server or CDN.
2. **Zero Bundle Bloat**: Translation dictionaries are loaded over HTTP on demand instead of being baked into Webpack/Turbopack JavaScript bundles.
3. **Safe Deep Path Resolution**: The `useLabels` hook uses dot notation parsing (`tabs.upload_tab.labels.files_already_uploaded`) to safely navigate nested dictionaries without `TypeError: Cannot read properties of undefined`.
4. **Parameterized Templating**: Supports token replacement like `{clientName}` and `{documentId}` without extra heavy dependencies.
5. **Multi-Tenant / Multi-App Ready**: Multiple applications can share or separate dictionaries using the `APPLICATION_NAME_FOR_LANGUAGE_FILE` prefix.

---

## 2. Blueprint: Setting Up This System in Another App

Below is the complete, self-contained implementation recipe to reproduce this architecture in any new Next.js 13/14/15 (App Router) or Vite/React application.

### 2.1 Target Project File Tree

```
my-next-app/
├── public/
│   ├── config.json
│   ├── APP.labels.en.json
│   └── APP.labels.th.json
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── labels/
│   │   │       └── route.js           # (Optional) Next.js server route to update labels
│   │   ├── layout.jsx                 # Mounts <AppInitializer />
│   │   └── page.jsx
│   ├── components/
│   │   ├── AppInitializer.jsx         # Fetches config & labels on bootstrap
│   │   └── LanguageSwitcher.jsx       # UI dropdown for runtime switching
│   ├── hooks/
│   │   └── useLabels.js               # Dot-notation getter & parameter replacement hook
│   ├── lib/
│   │   └── config.js                  # Deduplicated config fetcher
│   └── store/
│       └── useStore.js                # Zustand store holding config & labels
```

---

### 2.2 Step 1: Create Static Files in `/public`

#### `public/config.json`
```json
{
  "APPLICATION_NAME_FOR_LANGUAGE_FILE": "APP",
  "LANGUAGE_CODE": "en",
  "SUPPORTED_LANGUAGES": [
    { "code": "en", "name": "English" },
    { "code": "th", "name": "ไทย (Thai)" }
  ]
}
```

#### `public/APP.labels.en.json`
```json
{
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "loading": "Loading...",
    "search_placeholder": "Search..."
  },
  "auth": {
    "welcome": "Welcome back, {userName}!",
    "logout": "Log Out"
  },
  "dashboard": {
    "title": "Document Workspace",
    "total_files": "Total documents: {count}"
  }
}
```

#### `public/APP.labels.th.json`
```json
{
  "common": {
    "save": "บันทึก",
    "cancel": "ยกเลิก",
    "loading": "กำลังโหลด...",
    "search_placeholder": "ค้นหา..."
  },
  "auth": {
    "welcome": "ยินดีต้อนรับกลับ, {userName}!",
    "logout": "ออกจากระบบ"
  },
  "dashboard": {
    "title": "พื้นที่ทำงานเอกสาร",
    "total_files": "เอกสารทั้งหมด: {count}"
  }
}
```

---

### 2.3 Step 2: Global State Management (`src/store/useStore.js`)

Install Zustand:
```bash
npm install zustand
```

Create `src/store/useStore.js`:
```javascript
import { create } from "zustand";

const useStore = create((set, get) => ({
  configs: null,
  labels: null,
  currentLanguage: "en",

  setConfigs: (configs) =>
    set({
      configs,
      currentLanguage: configs?.LANGUAGE_CODE || "en",
    }),

  setLabels: (labels) => set({ labels }),

  setLanguage: async (langCode) => {
    const { configs } = get();
    const appName = configs?.APPLICATION_NAME_FOR_LANGUAGE_FILE || "APP";
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH_URL || "";

    try {
      const response = await fetch(`${basePath}/${appName}.labels.${langCode}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load ${langCode} labels`);
      }
      const labelsData = await response.json();

      set({
        labels: labelsData,
        currentLanguage: langCode,
      });
      localStorage.setItem("app_preferred_language", langCode);
    } catch (error) {
      console.error("[useStore] Failed to switch language:", error);
    }
  },
}));

export default useStore;
```

---

### 2.4 Step 3: Config Fetcher with Request Deduplication (`src/lib/config.js`)

Create `src/lib/config.js` to ensure concurrent calls share a single HTTP promise:
```javascript
import useStore from "@/store/useStore";

let configsPromise = null;

export const fetchConfigs = async (caller = "default") => {
  const { configs, setConfigs } = useStore.getState();

  // 1. Return cached configs from store if already loaded
  if (configs && Object.keys(configs).length > 0) {
    return configs;
  }

  // 2. Return pending in-flight promise if a request is already running
  if (configsPromise) {
    return configsPromise;
  }

  // 3. Otherwise fetch from public/config.json
  configsPromise = (async () => {
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH_URL || "";
      const res = await fetch(`${basePath}/config.json`, {
        cache: "no-store", // Guarantees fresh config without aggressive browser caching
      });

      if (!res.ok) {
        throw new Error(`Failed to load config.json (status: ${res.status})`);
      }

      const data = await res.json();
      setConfigs(data);
      return data;
    } finally {
      configsPromise = null;
    }
  })();

  return configsPromise;
};
```

---

### 2.5 Step 4: The Core Hook (`src/hooks/useLabels.js`)

Create `src/hooks/useLabels.js`:
```javascript
/**
 * useLabels Hook
 * Safe dot-notation traversal and parameter replacement for dynamic translations.
 */
import useStore from "@/store/useStore";

export const useLabels = () => {
  const labels = useStore((state) => state.labels);
  const currentLanguage = useStore((state) => state.currentLanguage);

  /**
   * Get a label by dot notation path
   * @param {string} path - E.g. 'common.save' or 'dashboard.title'
   * @param {*} defaultValue - Fallback value if path is missing
   * @returns {string|object}
   */
  const get = (path, defaultValue = null) => {
    if (!path || !labels) return defaultValue ?? path;

    const keys = path.split(".");
    let value = labels;

    for (const key of keys) {
      if (value && typeof value === "object" && key in value) {
        value = value[key];
      } else {
        return defaultValue ?? path;
      }
    }

    return value;
  };

  /**
   * Get a section branch object
   * @param {string} path - E.g. 'common'
   */
  const getSection = (path) => {
    return get(path, {});
  };

  /**
   * Get a label with placeholder substitution
   * Pattern: {paramKey} -> value
   * Example: getWithReplacement('auth.welcome', { userName: 'Alice' })
   */
  const getWithReplacement = (path, replacements = {}) => {
    let label = get(path, "");
    if (typeof label !== "string") return label;

    Object.keys(replacements).forEach((key) => {
      label = label.replace(new RegExp(`\\{${key}\\}`, "g"), replacements[key]);
    });

    return label;
  };

  return {
    get,
    getSection,
    getWithReplacement,
    language: currentLanguage,
    rawLabels: labels,
  };
};

export default useLabels;
```

---

### 2.6 Step 5: Bootstrapping in `<AppInitializer />` (`src/components/AppInitializer.jsx`)

Create `src/components/AppInitializer.jsx`:
```javascript
"use client";

import { useEffect, useState } from "react";
import useStore from "@/store/useStore";
import { fetchConfigs } from "@/lib/config";

const AppInitializer = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const setLabels = useStore((state) => state.setLabels);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Step 1: Load config.json
        const configs = await fetchConfigs("AppInitializer");

        const basePath = process.env.NEXT_PUBLIC_BASE_PATH_URL || "";
        const appName = configs?.APPLICATION_NAME_FOR_LANGUAGE_FILE || "APP";

        // Prioritize user preference from localStorage, then config.json, then fallback to 'en'
        const savedLang = typeof window !== "undefined" ? localStorage.getItem("app_preferred_language") : null;
        const langCode = savedLang || configs?.LANGUAGE_CODE || "en";

        // Step 2: Fetch corresponding language file
        const labelsResponse = await fetch(`${basePath}/${appName}.labels.${langCode}.json`);
        if (!labelsResponse.ok) {
          throw new Error(`Failed to load ${appName}.labels.${langCode}.json`);
        }

        const labelsData = await labelsResponse.json();
        setLabels(labelsData);
      } catch (error) {
        console.error("[AppInitializer] Localization startup error:", error);
      } finally {
        setIsReady(true);
      }
    };

    initializeApp();
  }, [setLabels]);

  if (!isReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Initializing workspace...
      </div>
    );
  }

  return children;
};

export default AppInitializer;
```

---

### 2.7 Step 6: Layout Mounting (`src/app/layout.jsx`)

Wrap your application in `src/app/layout.jsx`:
```javascript
import AppInitializer from "@/components/AppInitializer";
import "./globals.css";

export const metadata = {
  title: "Document Workspace",
  description: "Enterprise Document Management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppInitializer>{children}</AppInitializer>
      </body>
    </html>
  );
}
```

---

### 2.8 Step 7: Language Switcher Component (`src/components/LanguageSwitcher.jsx`)

Create `src/components/LanguageSwitcher.jsx`:
```javascript
"use client";

import useStore from "@/store/useStore";
import useLabels from "@/hooks/useLabels";

export default function LanguageSwitcher() {
  const { currentLanguage, setLanguage, configs } = useStore();
  const labels = useLabels();

  const supportedLanguages = configs?.SUPPORTED_LANGUAGES || [
    { code: "en", name: "English" },
    { code: "th", name: "ไทย" },
  ];

  return (
    <div className="inline-flex items-center gap-2">
      <span className="text-xs text-slate-500">{labels.get("common.language", "Language")}:</span>
      <select
        value={currentLanguage}
        onChange={(e) => setLanguage(e.target.value)}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {supportedLanguages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}
```

---

### 2.9 Step 8: Consuming Labels in Pages and Components

Create `src/app/page.jsx`:
```javascript
"use client";

import useLabels from "@/hooks/useLabels";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function HomePage() {
  const labels = useLabels();

  return (
    <main className="p-8 max-w-4xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold text-slate-900">
          {labels.get("dashboard.title")}
        </h1>
        <LanguageSwitcher />
      </header>

      <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
        <p className="text-blue-900 font-medium">
          {labels.getWithReplacement("auth.welcome", { userName: "John Doe" })}
        </p>
        <p className="text-blue-700 text-sm">
          {labels.getWithReplacement("dashboard.total_files", { count: 42 })}
        </p>
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
          {labels.get("common.save", "Save")}
        </button>
        <button className="px-4 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 text-sm">
          {labels.get("common.cancel", "Cancel")}
        </button>
      </div>
    </main>
  );
}
```

---

### 2.10 Step 9: (Optional) Local Write-Back API Route (`src/app/api/labels/route.js`)

If you want the in-app Label Editor to save edits back into the `/public/*.json` files on disk (as used in development or dedicated server setups):

```javascript
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const { lang, data } = await request.json();

    if (!lang || !data) {
      return NextResponse.json(
        { error: "Language code and dictionary data are required." },
        { status: 400 }
      );
    }

    // Whitelist supported language codes to prevent directory traversal
    if (lang !== "en" && lang !== "th") {
      return NextResponse.json(
        { error: "Unsupported language code." },
        { status: 400 }
      );
    }

    // Resolve target path to public/APP.labels.<lang>.json
    const filePath = path.join(process.cwd(), "public", `APP.labels.${lang}.json`);

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");

    return NextResponse.json({ success: true, message: `Updated ${lang} translations` });
  } catch (error) {
    console.error("Error writing labels file:", error);
    return NextResponse.json(
      { error: error.message || "Failed to save labels." },
      { status: 500 }
    );
  }
}
```

---

## 3. Best Practices & Troubleshooting Checklist

| Scenario | Potential Issue | Solution |
| :--- | :--- | :--- |
| **Missing Translation Key** | Blank text or `undefined` rendered on screen | Always provide a fallback string in `labels.get("key.path", "Fallback Text")`. |
| **Concurrent Initial Fetch** | Multiple components fetch `config.json` simultaneously | The deduplication wrapper `configsPromise` in `src/lib/config.js` ensures only one network request occurs. |
| **Caching on CDN / Reverse Proxy** | Browser keeps old translations after updating `config.json` or `.json` | Add `{ cache: "no-store" }` to fetch options, or append a build/version timestamp query parameter (e.g. `?v=${configs.VERSION}`). |
| **Subpath Deployments** | App deployed under a subpath (e.g., `/DocumentWorkspace/`) breaks `/config.json` fetch | Always prefix URLs with `process.env.NEXT_PUBLIC_BASE_PATH_URL || ""` (e.g. `${basePath}/config.json`). |
| **Special characters in replacement** | Tokens with regex metacharacters break `RegExp` replacement | Use clean identifier naming for replacement variables (e.g., `{documentId}`, `{userName}`). |
