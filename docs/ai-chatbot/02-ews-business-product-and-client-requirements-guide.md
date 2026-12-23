# Client Requirements & EWS Product Knowledge Discovery Guide

> **Purpose of this Document**  
> **`EWS_Portal`** is the public landing page and registration/onboarding portal, while the AI Chatbot's brain must understand the **actual EWS (Enterprise Workspace Suite) products, modules, industry solutions, licensing rules, and onboarding journey**.  
>  
> Right now, `Features List V1.0.xlsx` only contains short feature labels (e.g., *"Column profile"*, *"Collection"*, *"Student Pack"*, *"Knowledge Pack"*, *"Public Chat"*, *"IDP"*, *"LMS"*). If an end user asks the chatbot *"What is a Column Profile?"* or *"What comes in the Student Pack?"*, the chatbot can only give a great answer if we gather that product knowledge from your client first.  
>  
> This guide tells you **how to approach your client**, **what exact questions to ask across every EWS product and business area**, and provides a **ready-to-send questionnaire template**.

---

## Part 1: How to Approach Your Client (Step-by-Step Playbook)

Don't just send the client a blank email asking *"Tell me about EWS."* Enterprise clients are busy and often don't know what level of detail an AI chatbot needs. Follow this 4-step approach:

```mermaid
flowchart LR
    S1["Step 1: Request Existing Artifacts (Brochures, Manuals, Demo Videos)"] --> S2["Step 2: 60-Min Discovery Call (Modules, Packs, Pricing, Onboarding)"]
    S2 --> S3["Step 3: Build Draft Knowledge Base (Structured Q and A Chunks)"]
    S3 --> S4["Step 4: Client Review and Sign-Off (Test 20-30 Questions in EN and TH)"]
```

### Step 1: Ask for Existing Materials First (Saves 50% of Meeting Time)
Before your meeting, ask the client to share any existing files they already use with customers:
1. **Sales Pitch Decks / Product Brochures** (English & Thai PDFs or PowerPoints).
2. **EWS User Manuals / Admin Guides / Help Center Docs** for the actual EWS workspace application.
3. **Demo Recording or Live Walkthrough** (a 15–20 minute screen recording of someone using EWS Document Workspace, Document Chat, Reporting, and Auto-Classification).
4. **Standard Sales Proposals / Pricing Sheets / Contract Terms** (to confirm real commercial prices and SLAs).

### Step 2: Run a Structured 60-Minute Discovery Interview
Break the conversation with the client into **5 focused blocks** (using the questions in Part 2 below):
- **00–10 min**: Business Context, Target Customers & Value Proposition
- **10–30 min**: Deep-Dive on EWS Products, Features & Specialized Packs (`Features List V1.0.xlsx`)
- **30–45 min**: Pricing Tiers (`Free`, `Bronze`, `Silver`, `Gold`), Commercial Rules & Support
- **45–55 min**: Onboarding, Microsoft Account Requirement & Post-Registration Provisioning
- **55–60 min**: Chatbot Tone, Escalation to Sales, and Technical Hosting/LLM Preference

---

## Part 2: What You Need to Ask Your Client (By Category)

### Category 1: EWS Business Context, Target Customers & Solutions
*Goal: Help the chatbot explain **who** EWS is built for and **why** an organization should adopt it.*

| # | Question to Ask the Client | Why the Chatbot Needs This |
| :--- | :--- | :--- |
| **1.1** | **Who are the primary target customers for EWS?** (e.g., K–12 Schools, Universities, Government Departments, Corporate Enterprises, Legal/Finance teams?) | Notice `Features List V1.0.xlsx` mentions *"Student Pack"*, *"Integration to school systems"*, *"LMS"*, and *"School Relationship Manager"*, while `EWS_Portal` says *"Enterprise Workspace Suite"*. We need to know if EWS is primarily focused on **Education / Schools & Universities**, **General Enterprises**, or **both**, so the chatbot tailors its examples properly. |
| **1.2** | **What are the top 3–5 business problems EWS solves for a customer?** (e.g., scattered files across drives/emails, slow manual document filing, inability to search scanned Thai/English PDFs, lack of audit/security controls?) | When a visitor asks *"Why should we use EWS instead of Google Drive / SharePoint / OneDrive?"*, the chatbot needs the client's official positioning. |
| **1.3** | **How does EWS work alongside Microsoft 365?** Does EWS sit on top of Microsoft 365 / SharePoint / Outlook, or does it use its own storage while using Microsoft 365 strictly for Single Sign-On (SSO) identity? | Registration requires a valid Microsoft account. Users will frequently ask how EWS relates to their existing Microsoft 365 subscription. |
| **1.4** | **What are the real-world use cases / industry solutions?** (e.g., School admissions & student records, HR onboarding, invoice/contract processing, academic knowledge base?) | Lets the chatbot give concrete examples when a school principal, IT director, or department manager asks *"How can EWS help our team?"* |

---

### Category 2: Deep-Dive into the Actual EWS Products & Modules
*Goal: Turn every row in `Features List V1.0.xlsx` from a 2-word label into a clear, accurate product explanation.*

#### 2A. Document Workspace Module
Ask the client to explain how these specific features in `Features List V1.0.xlsx` work in the actual EWS product:
1. **Folders, Subfolders & Folder Security**:
   - *Question*: How does folder security work? Can admins set view/edit/delete permissions per user, per role, or per Microsoft 365 group?
2. **Files (Upload, Show, Preview, Edit, Delete, Copy/Paste, Download)**:
   - *Question*: What file formats are supported for upload, in-browser preview, and in-browser editing (e.g., PDF, Word, Excel, PowerPoint, images, `.eml`/`.msg` emails)? Is there a maximum single-file upload size limit?
3. **Column Profile** *(Bronze, Silver, Gold)*:
   - *Question*: What is a **"Column Profile"** in EWS? Does it let different folders or departments define custom metadata columns (e.g., *Student ID*, *Invoice Number*, *Contract Expiry Date*, *Department*) in the document grid?
4. **Collection** *(Bronze, Silver, Gold)*:
   - *Question*: What is a **"Collection"** in EWS? Is it a virtual grouping / bookmark list of related files across multiple folders without duplicating the files?
5. **Email Integration in EWS (`email file`, `View email in EWS`, `download email and open and reply email`)**:
   - *Question*: Why is *"Download email and open and reply email"* included in **Free**, while *"Email file"* and *"View email in EWS"* require **Bronze/Silver/Gold**? How does email work inside EWS — does it connect to Outlook/Exchange, or allow uploading `.eml`/`.msg` files and sending files via email directly from the workspace?
6. **Document Share** *(Bronze, Silver, Gold)*:
   - *Question*: Note that in `src/config/apps.js`, `Document Share` is currently marked `status: "soon"`, whereas in `Features List V1.0.xlsx` it is marked `Yes` for Bronze, Silver, and Gold. Is Document Share live now or coming soon? Can users share links externally (with password/expiry) or only internally within the organization?

#### 2B. Document Chat Module *(Bronze, Silver, Gold)*
1. **Search, Preview & Chat with Documents**:
   - *Question*: Can users chat with a **single document** at a time, or across **multiple documents / entire folders / collections** at once?
   - *Question*: Does Document Chat provide **inline page/paragraph citations** (`[1]`, `[2]`), and what languages (English, Thai, etc.) does it support?
   - *Question*: Are there daily/monthly AI query limits per user on Bronze vs. Silver vs. Gold?

#### 2C. Search Engine & OCR Module
1. **Metadata Search vs. OCR & Keyword Search**:
   - *Question*: In `Features List V1.0.xlsx`, the Free plan license terms state *"No OCR and Keyword Search"* (only search by name/date), while Bronze, Silver, and Gold include full OCR search.
   - *Question*: Does the OCR engine support **scanned PDFs and images (JPG/PNG/TIFF)** in both **Thai and English**? Does it index handwritten text or printed text only?

#### 2D. Reporting Module *(Bronze, Silver, Gold)*
1. **Widgets, Multiple Dashboards, Date Filters, Sorting, Export & Cross-Dataset Search**:
   - *Question*: What kind of data do EWS Reporting dashboards show? (e.g., document upload volumes, storage usage, user activity/audit logs, extracted business/student data from documents?)
   - *Question*: What formats can users **export data** to (CSV, Excel `.xlsx`, PDF)?
   - *Question*: What does **"Faster response"** under Reporting mean in the spreadsheet?

#### 2E. AI Document Classification Module *(Silver & Gold Only)*
1. **Context-Based Understanding, Automatic Metadata Tagging & Auto-Filing**:
   - *Question*: When a user uploads a batch of files into EWS on Silver or Gold, how does auto-classification work?
   - *Question*: Does the AI read the document content, automatically fill in the metadata fields (tags), and move the file into the right folder (**Auto-filing**)?
   - *Question*: Can the school/company define their own custom document categories, tags, and folder routing rules, or are they configured during onboarding?

#### 2F. Specialized Deliverables & Integrations *(Crucial to Clarify!)*
In Row 38 of `Features List V1.0.xlsx` (`Deliverables`), several specialized packs and integrations are listed. **Ask the client to give a 2–3 sentence definition of each one**:

| Deliverable in Excel Sheet | Available In | What You Must Ask the Client |
| :--- | :--- | :--- |
| **Student Pack** | `Silver`, `Gold` | What is the **Student Pack**? Is it pre-built templates/folders for student records, or student user licenses with restricted access? |
| **Integration to School Systems** | `Silver`, `Gold` | Which school systems (SIS / ERP / Admissions / Grading systems) does EWS integrate with, and how (REST API, CSV sync, webhooks)? |
| **IDP (Intelligent Document Processing)** | `Silver`, `Gold` | How is **IDP** different from Document Classification? Does IDP extract structured tables/fields from forms, transcripts, ID cards, and invoices? |
| **LMS Integration** | `Gold` only | Which **Learning Management Systems (LMS)** are supported (e.g., Moodle, Canvas, Blackboard, Google Classroom, Microsoft Teams for Education), or does EWS include its own built-in LMS? |
| **Knowledge Pack** | `Gold` only | What is the **Knowledge Pack**? Is it an institutional AI knowledge base / SOP repository for staff and faculty? |
| **Public Chat** | `Gold` only | What is **Public Chat**? Does it allow a school or enterprise to embed a public-facing AI chatbot on their own website powered by documents stored in their EWS workspace? |

---

### Category 3: Plans, Pricing, Licensing & Support Rules (`Free`, `Bronze`, `Silver`, `Gold`)
*Goal: Ensure the chatbot never misquotes a price, commitment term, user minimum, or support rate.*

| # | Question to Ask the Client | Context from Codebase & Excel Sheet |
| :--- | :--- | :--- |
| **3.1** | **What are the official subscription prices for Bronze, Silver, and Gold?** | `Features List V1.0.xlsx` does **not** contain monthly/annual subscription prices (only Thai Baht support rates). Meanwhile, `public/config.json` currently displays placeholder USD prices (`Bronze: $29/mo or $24/mo annual`, `Silver: $69/mo or $55/mo annual`, `Gold: $149/mo or $119/mo annual`). Ask: Are these USD prices real, should they be in **Thai Baht (฿)**, or should pricing be quote-based via Sales? |
| **3.2** | **Why do the minimum user counts go from `Min 10` (Bronze) → `Min 7` (Silver) → `Min 5` (Gold)?** | Prospects will ask why Higher tiers require fewer minimum users, and whether there is a **maximum** user limit on Bronze, Silver, or Gold. |
| **3.3** | **How does storage (`100 GB`, `300 GB`, `1 TB`, `1–5 TB`) scale?** | Notice `Storage Size*` has an asterisk `*` in the Excel sheet. What does the `*` footnote mean? Is storage pooled across the whole organization or per user? Can extra storage be purchased as an add-on? |
| **3.4** | **How do the License Terms work?** | • `Free` & `Bronze`: What does **"Restricted"** license mean in practice?<br>• `Silver` (**3-year minimum**) & `Gold` (**5-year minimum**): Are customers billed annually under a 3-yr/5-yr contract, or upfront? Can they upgrade from Bronze to Silver/Gold mid-term? |
| **3.5** | **How does the 30-Day Free Trial work?** | Currently the portal states the 30-day free trial is on **Bronze** (no credit card required). When the 30 days end, does the account pause, downgrade to `Free` (if <= 2 users & <= 100 GB), or prompt for payment? |
| **3.6** | **How does Technical Support billing work?** | In the Excel sheet:<br>• `Free`: *No support (1,500 Baht/hr on request + taxes)*<br>• `Bronze`: *Remote Support at 1,000 Baht/hr + taxes*<br>• `Silver`: *Remote Support — 3 months free, then 1,000 Baht/hr + taxes*<br>• `Gold`: *Remote & Onsite Support — 6 months free, then 1,000 Baht/hr + taxes* (Note: cell `F34` in Excel had a typo saying *"6 months free, After 3 months, 1000 Baht per hour"* — confirm with client that Gold is indeed *"After 6 months, 1,000 Baht/hr"*). |
| **3.7** | **What is the School Relationship Manager?** | • `Silver`: *Yes (Partner Support)*<br>• `Gold`: *Yes (Includes Partner Support / Product)*<br>Ask the client to explain what a Customer/School gets from Partner Support vs. Partner + Product Support. |

---

### Category 4: Onboarding, Registration & Provisioning Journey
*Goal: Enable the chatbot to guide users smoothly through `/register` and `/register/status`.*

1. **Individual vs. Enterprise Account Type (Step 1 of `/register`)**:
   - *Question*: In the registration wizard, users first pick **Individual** (company auto-filled as `"Personal"`) or **Enterprise** (enters organization name), and both show `Free`, `Bronze`, `Silver`, and `Gold`. Should all 4 plans be available to both Individual and Enterprise, or are `Silver`/`Gold` meant primarily for organizations/schools?
2. **Mandatory Microsoft Account Requirement (Step 4 of `/register`)**:
   - *Question*: Can a user register with **any** Microsoft account (both personal Outlook/Hotmail MSA accounts and organizational Microsoft 365 / Entra ID accounts), or do Enterprise plans require an organizational domain on Microsoft 365?
3. **Post-Registration Approval & Provisioning (`/register/status`)**:
   - *Question*: Once a user completes `/register`, their status becomes **`Pending`**.
   - *Question*: Who reviews the registration in the Admin Dashboard, and **how long does approval typically take** (e.g., instant, within 24 business hours, after sales contract signature for Silver/Gold)?
   - *Question*: Once the status changes to **`Approved`**, how does the user access the actual EWS workspace? Do they receive a welcome email with their dedicated workspace URL, or do they click **Login** (`/login`) on `EWS_Portal`?
   - *Question*: What are the most common reasons an application is **`Rejected`** (shown in `managerComment`), and how can the user fix and resubmit?

---

### Category 5: Chatbot UX, Escalation & Technical Infrastructure Requirements
*Goal: Finalize operational details so development and deployment go smoothly.*

1. **Human Handoff / Sales Escalation**:
   - When a user asks for a custom quote, onsite demo, or help with a stuck registration, where should the chatbot send their contact details & chat summary? (e.g., an endpoint on `EWS.RegistrationAPI`, an email address like `sales@...`, Microsoft Teams webhook, or LINE Official Account?)
2. **Languages & Localization**:
   - `EWS_Portal` supports **English (`en`)** and **Thai (`th`)**. Should the chatbot answer in both English and Thai automatically? Are there specific Thai terms they prefer for EWS module names (or keep module names like *Document Workspace*, *Document Chat*, *Free/Bronze/Silver/Gold* in English inside Thai sentences)?
3. **LLM Provider & Server Connectivity**:
   - Which AI provider does the client approve (e.g., **Azure OpenAI** — often preferred since EWS is already Microsoft-centric — or **OpenAI API** or **Google Gemini**)?
   - Does the Windows IIS server hosting `EWS_Portal` have outbound HTTPS internet access to call the LLM API directly, or should the LLM call be proxied through their backend (`https://app.xectec.in/EWS.RegistrationAPI`)?

---

## Part 3: Ready-to-Send Client Discovery Questionnaire Template

> **How to use**: Copy the section below into an email, Word doc, or Google Doc and send it to your client before your discovery call, or fill it out live with them during the call.

```markdown
### EWS AI Chatbot — Product & Business Knowledge Questionnaire

To make sure our new EWS Portal AI Assistant answers customer questions with 100% accuracy and guides them to the right plan and registration flow, please help us confirm the details below:

#### 1. Business Overview & Target Audience
1. Who are our primary target customers (e.g., K-12 schools, universities, corporate enterprises, government)?
2. In 2–3 sentences, what makes EWS better than standard cloud drives (like SharePoint, OneDrive, or Google Drive)?
3. How does EWS connect with a customer's existing Microsoft 365 account (SSO only, or storage/email integration too)?

#### 2. EWS Product Modules & Features (from Features List V1.0.xlsx)
Please briefly describe what each of these features does so the chatbot can explain them to visitors:
- **Column Profile** (Bronze/Silver/Gold):
- **Collection** (Bronze/Silver/Gold):
- **View & Send Email in EWS** vs. **Download/Reply Email**:
- **Document Share** (Is this live now or coming soon? Internal only or external links?):
- **Document Chat** (Single file or multi-file chat? Supported file formats & languages?):
- **OCR & Keyword Search** (Supports scanned Thai + English PDFs/images?):
- **Reporting Dashboards** (What metrics/data are reported and what export formats are supported?):
- **AI Document Classification** (How does context understanding, auto-tagging, and auto-filing work?):

#### 3. Specialized Deliverables (Silver & Gold)
What does a customer receive with each of these deliverables?
- **Student Pack** (Silver & Gold):
- **Integration with School Systems** (Silver & Gold — which systems?):
- **IDP — Intelligent Document Processing** (Silver & Gold):
- **LMS Integration** (Gold — which LMS platforms or built-in?):
- **Knowledge Pack** (Gold):
- **Public Chat** (Gold):

#### 4. Pricing, Plans & Support (Free, Bronze, Silver, Gold)
1. Should the chatbot quote monthly/annual seat prices (and in THB ฿ or USD $), or guide users to request a quote from Sales?
2. What does the asterisk (*) on "Storage Size*" (100 GB / 300 GB / 1 TB / 1–5 TB) refer to? Is storage pooled per organization?
3. What does "Restricted License" mean for Free and Bronze plans?
4. For Gold Technical Support, please confirm: is it "6 months free, and after 6 months 1,000 Baht/hour"?
5. What is the difference between the School Relationship Manager on Silver ("Partner Support") vs. Gold ("Partner & Product Support")?

#### 5. Registration & Onboarding Flow
1. After a customer submits their registration on `/register` (Status = `Pending`), what is the expected approval time and what steps happen next?
2. Once `Approved`, how does the customer access their EWS workspace (via email link or `/login` on EWS Portal)?
3. When a visitor wants to talk to a human (Sales or Support) inside the chatbot, what email address, webhook, or API endpoint should receive the lead?
```
