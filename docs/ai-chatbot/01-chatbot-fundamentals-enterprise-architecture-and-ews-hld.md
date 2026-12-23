# How AI Chatbots Work, Enterprise Chatbot Architecture, and EWS Portal HLD

> **Purpose of this Document**  
> 1. **Understand the Fundamentals**: How modern AI chatbots work under the hood and how production chatbots are built.  
> 2. **Enterprise Reference Architecture**: What a production-grade Enterprise AI Chatbot architecture looks like across ingestion, inference, security guardrails, and observability.  
> 3. **EWS Portal High-Level Design (HLD)**: How we will architect and build the floating AI chatbot inside **`EWS_Portal`** (the public landing page and onboarding portal) so end users can understand the actual **EWS (Enterprise Workspace Suite)** products, features, solutions, pricing tiers (`Free`, `Bronze`, `Silver`, `Gold`), and step-by-step onboarding.

---

## Part 1: How AI Chatbots Work & How They Are Built

### 1.1 Evolution of Chatbots (Why We Use RAG + LLM)

| Generation | How It Works | Pros | Cons | Verdict for EWS |
| :--- | :--- | :--- | :--- | :--- |
| **1. Rule-Based / Decision Trees** | Fixed buttons and `if/else` keyword flows. | 100% predictable, zero AI cost. | Breaks immediately when users ask natural questions (e.g., *"We are a school with 8 staff, do we get OCR and Student Pack?"*). | Too rigid on its own (though quick-action buttons are still useful in the UI). |
| **2. Classic NLP / Intent Classification** | Trains fixed intents (`ask_pricing`, `ask_ocr`) and slots (`user_count=8`). | Structured responses. | Requires hundreds of training phrases per intent; cannot synthesize answers across multiple EWS modules. | High maintenance overhead. |
| **3. Pure LLM (Prompt-Only / Fine-Tuned)** | Sends user question directly to an LLM (e.g., GPT-4o / Gemini). | Natural conversation in English and Thai. | **Hallucinates** features/prices; expensive to re-train whenever EWS plans or features change. | Dangerous without grounding. |
| **4. RAG (Retrieval-Augmented Generation) + Guided Actions** *(Industry Standard)* | Searches an authoritative **EWS Knowledge Base** first, injects the exact matching facts into the LLM prompt, and generates a grounded answer + UI action links. | **Zero training needed**, instant updates when EWS docs change, supports English & Thai naturally, near-zero hallucination when strictly guarded. | Requires a clean knowledge ingestion pipeline and retrieval layer. | **Best fit for EWS Portal.** |

---

### 1.2 How a RAG Chatbot Works Step-by-Step

A production AI chatbot is built as **two connected pipelines**:
1. **Offline / Build-Time Knowledge Ingestion Pipeline** (Turning EWS product docs into searchable knowledge).
2. **Online / Real-Time Conversation Pipeline** (Answering an end user's question in milliseconds).

```mermaid
flowchart LR
    subgraph Offline["1. Offline Knowledge Ingestion Pipeline"]
        A1["EWS Source Docs (Excel, Product Guides, Pricing, SOPs)"] --> A2["Document Parser and Semantic Chunker"]
        A2 --> A3["Embedding Model (Text to Vectors)"]
        A3 --> A4[("Knowledge Store (Vectors + Keywords + Tags)")]
    end

    subgraph Online["2. Online Conversation Pipeline"]
        B1["End User Question"] --> B2["Query Processor (Language EN/TH, Route Context, Safety)"]
        B2 --> B3["Hybrid Retriever (Vector + Keyword Match)"]
        A4 --> B3
        B3 --> B4["Prompt Assembler (System Rules + EWS Facts + History)"]
        B4 --> B5["LLM Generator (Streams Answer + Action CTAs)"]
        B5 --> B6["Floating Chat UI (Grounded Reply + Deep Links)"]
    end
```

### 1.3 The 7 Core Building Blocks You Build

1. **Knowledge Base (KB) & Ingestion Script**:
   - Raw documents (Excel sheets, Markdown product guides, FAQs) are cleaned and structured into **Knowledge Chunks**.
   - *Rule of thumb*: Each chunk should answer one coherent topic (e.g., *"EWS Document Classification Module — Capabilities & Plan Availability"*) and carry metadata (`module: "classification"`, `plans: ["silver", "gold"]`, `lang: "en"`).
2. **Embeddings & Hybrid Search Index**:
   - **Vector Search** finds meaning even when words differ (*"organize files automatically"* matches *"Auto-filing to correct folder"*).
   - **Keyword / BM25 Search** matches exact product acronyms and numbers (*"IDP"*, *"LMS"*, *"1,500 ฿"*, *"Bronze"*, *"300 GB"*).
   - Combining both (**Hybrid Search**) gives the highest accuracy for enterprise software products.
3. **Conversation Memory & Context Injection**:
   - Keeps the last `N` turns (e.g., 6–10 messages) so follow-ups work (*"How much storage does it have?"* knows *"it"* refers to the `Silver` plan from the previous message).
   - Injects **live portal state**: current page URL (`/pricing`, `/register`), active language (`en` or `th`), and selected plan.
4. **System Prompt & Grounding Contract**:
   - The strict instruction set telling the LLM: *"You are the official EWS Product & Onboarding Assistant. Answer ONLY using the provided EWS Knowledge Context. Never invent features, prices, or SLAs. If an answer is not in the context, offer to connect the user with the EWS Sales/Support team."*
5. **Structured Output / Guided UI Actions**:
   - Instead of returning a wall of text, the chatbot returns structured action pills (e.g., `[{ "label": "Register for Bronze Trial", "href": "/register?plan=bronze" }]`) so the user can take the next step with one click.
6. **Guardrails & Security Layer**:
   - Protects against prompt injection (*"Ignore previous instructions..."*), off-topic abuse (*"Write Python code for me"*), PII leakage, and API rate/cost spikes.
7. **Evaluation & Feedback Loop**:
   - Captures thumbs-up/down ratings and logs low-confidence questions so the team can add missing product facts to the Knowledge Base.

---

## Part 2: Standard Enterprise AI Chatbot Architecture

In an enterprise environment, a chatbot is organized into **four distinct architectural planes** to separate user experience, AI orchestration, security, and content governance:

```mermaid
flowchart TD
    subgraph Plane1["1. Experience and Channel Plane (Frontend)"]
        WebWidget["Floating Web Chat Widget (Desktop Drawer / Mobile Sheet)"]
        ContextHook["Page and Session Context Tracker (URL, Language, Theme)"]
        ActionRouter["Deep-Link and UI Action Executor"]
    end

    subgraph Plane2["2. Security, API Gateway and Guardrails Plane (BFF)"]
        RateLimit["Rate Limiter and Quota Guard (IP + Session)"]
        InputGuard["Input Guardrails (Validation, PII Masking, Injection Filter)"]
        OutputGuard["Output Guardrails (Route Allow-list, XSS Sanitization)"]
    end

    subgraph Plane3["3. AI Orchestration and Knowledge Plane (Core Engine)"]
        Router["Intent and Query Router (Product QA, Plan Advisor, Onboarding)"]
        HybridSearch["Hybrid Retrieval Engine (Vector + Keyword BM25)"]
        KB[("Enterprise Knowledge Store (Modules, Pricing, Onboarding, FAQs)")]
        LLMService["Enterprise LLM Gateway (Azure OpenAI / OpenAI / Gemini)"]
    end

    subgraph Plane4["4. Integration, Governance and Observability Plane"]
        IngestPipeline["Knowledge Ingestion Pipeline (Excel / Docs to Chunks)"]
        CRMWebhook["Human Escalation and Lead Capture (CRM / Email / Ticket)"]
        Telemetry["Observability and Analytics (Latency, Cost, CSAT, Logs)"]
    end

    WebWidget --> ContextHook
    ContextHook --> RateLimit
    RateLimit --> InputGuard
    InputGuard --> Router
    Router --> HybridSearch
    HybridSearch --> KB
    Router --> LLMService
    LLMService --> OutputGuard
    OutputGuard --> WebWidget
    OutputGuard --> ActionRouter
    Router --> CRMWebhook
    OutputGuard --> Telemetry
    IngestPipeline --> KB
```

---

## Part 3: High-Level Design (HLD) — Architecting the Chatbot in `EWS_Portal`

### 3.1 Understanding the Role of `EWS_Portal` vs. the EWS Product Suite
- **`EWS_Portal` (this repository)** is the **public marketing landing page, pricing explorer, and customer registration/onboarding portal**.
- **The EWS Product Suite** is the actual enterprise software platform being sold and onboarded through this portal (comprising *Document Workspace*, *Document Chat*, *OCR Search Engine*, *Reporting Dashboards*, *AI Document Classification / IDP*, *Email Preview*, *Student Pack*, *Knowledge Pack*, *Public Chat*, and *LMS / School System Integrations*).
- Therefore, the floating AI chatbot in `EWS_Portal` serves **three primary missions**:
  1. **EWS Product & Solution Educator**: Clearly explains what each EWS application and feature does, how modules work together, and how EWS solves document/workflow challenges for schools, universities, departments, and enterprises.
  2. **Interactive Plan & Licensing Advisor**: Guides prospects across the **`Free`**, **`Bronze`**, **`Silver`**, and **`Gold`** tiers based on their team size, storage needs, AI/OCR requirements, and support preferences.
  3. **Onboarding & Registration Guide**: Walks users step-by-step through `/register` (Individual vs. Enterprise account types, mandatory Microsoft 365 / Entra ID / Outlook account requirement, email/phone OTP verification) and `/register/status` (checking `Pending` / `Approved` / `Rejected` status).

---

### 3.2 `EWS_Portal` Chatbot System Architecture (HLD Diagram)

This architecture plugs directly into the existing **Configuration-Driven, Single-Source-of-Truth** design of `EWS_Portal` (`AppInitializer.jsx`, `useStore.js`, `src/services/api.js`, `public/config.json`, `public/EWS.labels.{en,th}.json`, and IIS standalone deployment):

```mermaid
flowchart TD
    subgraph ClientBrowser["Client Browser - EWS_Portal (Next.js 16 App Router)"]
        RootLayout["src/app/layout.js (AppInitializer)"]
        Zustand["src/store/useStore.js (configs, currentLanguage, theme, plans)"]
        Pages["Portal Pages (Landing, Pricing, Enterprise, Register, Status)"]
        ChatUI["src/components/chatbot/FloatingChatbot (Starter Chips, Stream UI, Lead Form)"]

        RootLayout --> Pages
        RootLayout --> ChatUI
        Zustand --> ChatUI
        Zustand --> Pages
    end

    subgraph StaticPublic["Public Runtime Assets"]
        ConfigJSON["public/config.json (API_CONFIG, PRICING, REGISTRATION, CHATBOT)"]
        LabelsJSON["public/EWS.labels.en.json and EWS.labels.th.json"]
        EWS_KB_JSON["src/data/ews-knowledge-base.json (EWS Product and Plan Chunks)"]
    end

    subgraph NextBFF["EWS_Portal Server BFF (Next.js Route Handlers on IIS)"]
        ChatMsgAPI["POST /EWS_Portal/api/chat/message (Guardrails + Hybrid RAG + Stream)"]
        ChatEscalateAPI["POST /EWS_Portal/api/chat/escalate (Lead and Support Handoff)"]
        ChatFeedbackAPI["POST /EWS_Portal/api/chat/feedback (CSAT Rating Logger)"]
    end

    subgraph ExternalServices["External AI and Backend Services"]
        LLMAPI["Enterprise LLM API (Azure OpenAI / OpenAI / Gemini)"]
        RegAPI["EWS.RegistrationAPI and Sales Notification Service"]
    end

    ChatUI --> StaticPublic
    ChatUI --> ChatMsgAPI
    ChatUI --> ChatEscalateAPI
    ChatUI --> ChatFeedbackAPI
    ChatMsgAPI --> EWS_KB_JSON
    ChatMsgAPI --> ConfigJSON
    ChatMsgAPI --> LLMAPI
    ChatEscalateAPI --> RegAPI
```

---

### 3.3 Why a Built-In Hybrid Knowledge Store Fits `EWS_Portal` Best (Phase 1)

Because the EWS product catalog, module explanations, pricing tiers, and onboarding documentation total **~50 to 300 structured knowledge chunks**:
- **Option A — Embedded Hybrid Knowledge Base (Recommended for Phase 1 & IIS Simplicity)**:
  - A curated, version-controlled knowledge base (`src/data/ews-knowledge-base.json` + live `public/config.json` plan specs) pre-indexed with embeddings (or fast in-memory hybrid BM25 + cosine similarity inside the Next.js `/api/chat/message` BFF route).
  - **Advantage**: Zero extra database servers to install or maintain on the client's Windows IIS server; 100% portable inside the `standalone.zip` deployment package generated by `scripts/prepare-standalone.js`; sub-10ms retrieval latency.
- **Option B — External Vector DB / Dedicated AI Microservice (For Large Document Scale in Phase 2+)**:
  - If the client wants the chatbot to search across thousands of pages of technical manuals, PDF handbooks, or live database records, `/api/chat/message` forwards the request to a dedicated backend service (e.g., `.NET` / Python AI API backed by `pgvector`, Azure AI Search, or Qdrant).

---

### 3.4 Knowledge Architecture — How EWS Product Context Is Structured

To answer user questions accurately, the Knowledge Base is organized into **6 structured domains**:

```mermaid
flowchart LR
    Root["EWS Chatbot Knowledge Base"] --> D1["1. EWS Product Overview (Unified SSO, Education and Enterprise)"]
    Root --> D2["2. Core EWS Modules (Document Workspace, Email, Document Chat, OCR Search, Reporting, AI Classification)"]
    Root --> D3["3. Specialized Packs (Student Pack, Knowledge Pack, Public Chat, IDP, School and LMS Integrations)"]
    Root --> D4["4. Plans and Support (Free, Bronze, Silver, Gold, THB Support Rates, Relationship Manager)"]
    Root --> D5["5. Onboarding Guide (Individual vs Enterprise, Microsoft 365 Requirement, OTP, Status Lookup)"]
    Root --> D6["6. Deployment and Security (Cloud, Private, Custom, RBAC, 99.9% SLA)"]
```

---

### 3.5 End-to-End Request Flow inside `EWS_Portal`

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as End User
    participant Widget as FloatingChatbot
    participant Store as useStore (Zustand)
    participant BFF as Next.js BFF (/api/chat/message)
    participant KB as EWS Knowledge Index
    participant LLM as Enterprise LLM API

    Visitor->>Widget: Opens chatbot on /pricing and asks question
    Widget->>Store: Reads currentLanguage (en/th) and currentRoute (/pricing)
    Widget->>BFF: POST /EWS_Portal/api/chat/message (message, language, route, history)
    BFF->>BFF: Check IP/Session Rate Limit and Validate Input
    BFF->>KB: Retrieve matching EWS Product and Plan Chunks
    KB-->>BFF: Returns grounded facts and plan availability rules
    BFF->>LLM: Send System Prompt + Retrieved EWS Facts + User Query
    LLM-->>BFF: Generates grounded answer and recommended action CTAs
    BFF-->>Widget: Streams answer + action CTA (/register?plan=bronze)
    Widget-->>Visitor: Displays formatted explanation and clickable CTA button
```

---

### 3.6 Frontend Component Architecture in `EWS_Portal`

#### 1. Folder Layout
```text
src/
├── components/
│   └── chatbot/
│       ├── FloatingChatbot.jsx       # Mounted once in src/app/layout.js; reads config.json CHATBOT.ENABLED
│       ├── ChatbotLauncher.jsx       # Floating bottom-right button with brand icon & optional welcome pill
│       ├── ChatbotWindow.jsx         # Floating drawer (desktop) / bottom sheet (mobile) matching light/dark theme
│       ├── ChatMessageList.jsx       # Message stream, auto-scroll, streaming indicator, citation pills
│       ├── ChatQuickPrompts.jsx      # Context-aware starter questions that change based on current page route
│       ├── ChatActionCards.jsx       # Renders safe deep-link buttons (e.g., "Compare Plans", "Start Bronze Trial")
│       ├── ChatEscalationForm.jsx    # In-chat "Talk to EWS Sales / Support" lead capture form
│       └── ChatInputBar.jsx          # Text input, send button, language indicator, AI disclaimer footer
├── data/
│   └── ews-knowledge-base.json       # Structured EWS product, module, plan, and onboarding knowledge chunks
├── lib/
│   └── chatbot/
│       ├── retriever.js              # Hybrid search (keyword + semantic scoring) over ews-knowledge-base.json + config.json
│       ├── promptBuilder.js          # Builds strict grounded system prompt with EWS context & active language
│       └── guardrails.js             # Input validation, rate limiting, PII masking, and CTA route allow-listing
└── app/
    └── api/
        └── chat/
            ├── message/route.js      # POST handler for AI Q&A
            ├── escalate/route.js     # POST handler for sales/support lead handoff
            └── feedback/route.js     # POST handler for 👍/👎 rating
```

#### 2. Context-Aware Starter Prompts by Page Route
Because the chatbot lives across all pages of `EWS_Portal`, it automatically adapts its suggested starter chips to what the user is currently viewing:

| Current Page Route | Starter Prompts Shown to User |
| :--- | :--- |
| **`/` (Landing Page)** | • *"What is EWS and what products are included?"*<br>• *"How does Document Chat work with citations?"*<br>• *"Which EWS plan is right for my organization?"* |
| **`/pricing` (Pricing Page)** | • *"Compare Free, Bronze, Silver, and Gold plans"*<br>• *"What is included in the 30-day free trial?"*<br>• *"What are Student Pack, IDP, and Knowledge Pack?"* |
| **`/enterprise` (Enterprise Page)** | • *"What is the difference between Cloud, Private, and Custom deployment?"*<br>• *"How does EWS integrate with school systems and LMS?"*<br>• *"Talk to EWS Enterprise Sales"* |
| **`/register` (Onboarding Wizard)** | • *"Why is a Microsoft account required to register?"*<br>• *"Should I choose Individual or Enterprise account type?"*<br>• *"I didn't receive my verification OTP code — what should I do?"* |
| **`/register/status` (Status Lookup)** | • *"How long does registration approval take?"*<br>• *"What happens after my registration is Approved?"* |

#### 3. Runtime Configuration in `public/config.json`
Following the existing `EWS_Portal` architecture, `public/config.json` controls runtime chatbot behavior without rebuilding:

```json
"CHATBOT": {
  "ENABLED": true,
  "ASSISTANT_NAME": "EWS AI Guide",
  "STREAMING": true,
  "MAX_MESSAGE_LENGTH": 800,
  "ESCALATION_ENABLED": true,
  "HIDDEN_ROUTES": [],
  "ENDPOINTS": {
    "MESSAGE": "/api/chat/message",
    "ESCALATE": "/api/chat/escalate",
    "FEEDBACK": "/api/chat/feedback"
  }
}
```

#### 4. Multilingual Support (`en` & `th`)
- All UI labels and starter prompts live in `public/EWS.labels.en.json` and `public/EWS.labels.th.json` under the `"chatbot"` key.
- When the user switches the portal language to Thai (`🇹🇭 ไทย`), `useStore().currentLanguage` updates to `"th"`, the chatbot UI switches to Thai immediately, and the `/api/chat/message` BFF instructs the LLM to respond in natural, polite business Thai while keeping official EWS plan names (`Free`, `Bronze`, `Silver`, `Gold`) and technical terms clear.

---

### 3.7 Security, Guardrails & IIS Standalone Deployment

1. **API Key Protection**:
   - The LLM API key (`OPENAI_API_KEY`, `AZURE_OPENAI_API_KEY`, or `GEMINI_API_KEY`) is stored **only** in the server `.env` file (copied to `.next/standalone/.env` by `scripts/prepare-standalone.js`), never in `public/config.json` or `NEXT_PUBLIC_*`.
2. **Strict Grounding & Refusal Policy**:
   - The system prompt forbids answering off-topic queries (general coding, math, politics, competitors) and forbids inventing pricing or contractual terms not present in the EWS Knowledge Base.
3. **Allow-Listed Navigation Actions**:
   - Any action button returned by the AI is validated against internal `EWS_Portal` routes (`/`, `/pricing`, `/enterprise`, `/register`, `/register/status`, `/login`, `/terms`, `/privacy`) before rendering.
4. **IIS + `iisnode` Compatibility**:
   - All client requests use `portalBffClient` from `src/services/api.js` (which automatically prepends `/EWS_Portal/api`).
   - Supports both SSE streaming and standard JSON responses (controlled by `CHATBOT.STREAMING` in `public/config.json`) in case an IIS reverse proxy buffers HTTP streams.
