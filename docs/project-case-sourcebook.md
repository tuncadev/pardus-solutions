# Project case sourcebook

This is a concise research inventory for future portfolio cases. It was assembled from current local repositories under `/home/pardus/Hosting`, `/home/pardus/Apps`, and `/home/pardus/PycharmProjects` on 2026-08-31. Duplicate, backup, reference, and environment folders are consolidated into project families; no performance metrics or business outcomes are assumed.

## Role convention

- **Dev Lead:** Epicflow, Wiki Epicflow, Payem, Buildots, Maruderm, Cinetech, Pardus, AI products, and Python projects, per owner confirmation.
- **Full-stack Developer:** other implementation projects unless later corrected.
- A listed role describes the portfolio position to use when drafting. Detailed responsibilities and outcomes still need confirmation before publishing a case.

## Primary case candidates

### Epicflow

Epicflow is a resource and project-management product. The local work is its content-rich public website, including product pages, knowledge content, interactive experiences, search, SEO, and injected chatbot functionality.

**Role:** Dev Lead. **Stack:** WordPress, PHP, Divi child theme, ACF, Pods, JavaScript, CSS, custom plugins, REST integrations, SEO and performance tooling. **Primary source:** `Hosting/epicflow.local`; related references include `Epicflow-html` and `epicflow.com.local`.

### Wiki Epicflow

The Epicflow Wiki is a searchable product knowledge base supporting documentation, FAQs, glossary content, access control, and content discovery independently from the main marketing site.

**Role:** Dev Lead. **Stack:** WordPress, PHP, KnowAll child theme, Heroic Knowledge Base, custom search/access behavior, translation and export tooling. **Primary source:** `Hosting/wiki.epicflow.local`; related environments are `docker-wiki-epicflow` and `wiki-docker`.

### Payem

Payem is a multilingual spend-management platform. The implementation combines a WordPress editorial backend with a headless frontend for product marketing, resources, forms, media, and localized experiences.

**Role:** Dev Lead. **Stack:** Next.js, React, TypeScript, Sass, WordPress, PHP, ACF, WPGraphQL, WPML, Tailwind CSS, Webpack, custom GraphQL and SEO integrations. **Primary source:** `Hosting/payem/`; older standalone copies include `payem-headless-html`, `payem-refactored`, and `payem-wp`.

### Buildots

Buildots is an AI-powered construction progress-tracking platform. The website presents the product, industry use cases, resources, careers, and lead-generation journeys through reusable editorial blocks.

**Role:** Dev Lead. **Stack:** WordPress, PHP, custom block theme, Gutenberg, ACF, Tailwind CSS, WordPress Scripts, JavaScript, WPML, HubSpot and Comeet integrations, Cloudflare/Kinsta delivery. **Primary source:** `Hosting/buildots.local`; supporting sources are `buildots-html`, `docker-buildots`, `buildots.test`, and `prebuildots.local`.

### Maruderm

Maruderm is a multilingual skincare ecommerce platform. Current work connects a WooCommerce catalog and operational backend to a modern storefront with product discovery, checkout, local delivery branches, and multiple payment methods.

**Role:** Dev Lead. **Stack:** Next.js, React, TypeScript, Tailwind CSS, WordPress, PHP, WooCommerce, WPGraphQL, ACF, Vite, Nova Poshta and Ukrainian payment/shipping integrations. **Primary sources:** `Hosting/maruderm.next`, `maruderm.dev`, and `maruderm.html`; other `maruderm*` and `martfury*` folders are older environments or theme references.

### Cinetech / Cinecity

Cinetech is a movie and television discovery application. It supports category and genre browsing, detail pages, search-style discovery, ratings, and locally managed favorites backed by external media data.

**Role:** Dev Lead. **Stack:** React, Vite, React Router, Tailwind CSS, Zustand-style client state, JavaScript, and a movie database API. **Primary source:** `Hosting/cinecity`; a related copy lives at `Hosting/tunca.site/cinetech`.

### Tunca Ecommerce

Tunca Ecommerce is a working headless ecommerce site that connects a Next.js storefront to WooCommerce product data. It includes product and category discovery, search, customer authentication and profiles, guest and authenticated carts, favorites, product variations, and PWA support backed by PostgreSQL application data.

**Role:** Full-stack Developer. **Stack:** Next.js, React, TypeScript, WooCommerce, WordPress, PostgreSQL, Prisma, NextAuth, Tailwind CSS, and PWA tooling. **Primary source:** `Hosting/tunca.site/ecommerce`; `Hosting/tunca.site/dev-ecommerce` is an earlier working copy of the same project.

### Pardus portfolio

The Pardus portfolio is the case-study and professional publishing system this sourcebook supports. Its interface presents pages as a desktop workspace and loads Selected Work dynamically from self-contained case folders.

**Role:** Dev Lead. **Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, next-intl, JSON content contracts, server-side filesystem loading, Vitest, and Playwright. **Primary source:** `Hosting/Pardus`; `Pardus-Claude` is not treated as a separate product.

### Pardus desktop voice assistant

The Pardus voice assistant is a native Ubuntu application for speech recognition, intent interpretation, desktop actions, dictation, browser control, and privacy-aware confirmations. The graphical application is designed to operate independently of a terminal.

**Role:** Dev Lead. **Stack:** Python 3.12, PySide6/Qt, faster-whisper, Hugging Face, NumPy, Ubuntu/Wayland automation adapters, pytest, Ruff, and mypy. **Primary source:** `Apps/Pardus`.

### EpicStaff

EpicStaff is an agent-driven AI workflow orchestration platform for technical and non-technical users. It combines a visual project interface with modular services for crews, tools, knowledge, sandboxes, realtime behavior, and container-based execution.

**Role:** Dev Lead. **Stack:** Python services, Django, Flask, Docker, Angular 18, TypeScript, OpenAI realtime tooling, WebSockets, AG Grid, pytest, and a packaged installer. **Primary source:** `Hosting/EpicStaff`.

### Buyer Personas Validator

Buyer Personas Validator evaluates proposed content against CFO, PMO, and general-manager priorities. It combines uploaded or Drive-backed knowledge with AI analysis to return a score, verdict, critique, strategic pillars, and actionable revisions.

**Role:** Dev Lead. **Stack:** React, Vite, TypeScript, Tailwind CSS, Recharts, Express, Gemini, Google Drive integration, and shared TypeScript contracts. **Primary source:** `Hosting/buyerPersonas`; `cfo-persona-validator` is an earlier frontend prototype.

### HR Manager

HR Manager is an AI-assisted CV analysis application. It compares applicant documents with job vacancies and generates suitability feedback through an agent-based document-processing workflow.

**Role:** Dev Lead. **Stack:** Python, Streamlit, CrewAI, LangChain, OpenAI, Embedchain, Pandas, Pydantic, PDF/DOCX processing, encryption and password hashing. **Primary source:** `Hosting/hr-manager`.

### IK Bot

IK Bot is an HR chatbot platform with authenticated administration and a separate web client. The current repository contains the service foundation for users, data management, and an HR-focused conversational interface.

**Role:** Dev Lead. **Stack:** Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL, JWT/authentication, Pydantic, Next.js, React, TypeScript, Flowbite, Tailwind CSS, and Uvicorn. **Primary source:** `Hosting/ik-bot`; `Hosting/Stage/ikbot` is a staging copy.

### LinguistPro

LinguistPro is a role-based language-learning platform for students, tutors, and administrators. Its active product direction includes course delivery, access entitlements, dashboards, and Gemini-assisted course drafting.

**Role:** Dev Lead. **Stack:** Next.js, React, TypeScript, Tailwind CSS, Prisma, next-intl, Gemini, API routes, authentication, and Vitest. **Primary source:** `Hosting/linguistpro`; `linguis-pro` is an earlier Vite prototype.

### Marketing Agent

Marketing Agent is an AI-assisted content and sales-analysis workspace. It prepares product, demo, and Epicflow knowledge for retrieval, analyzes audience and funnel stage, and returns persona-aware recommendations through an operator dashboard.

**Role:** Dev Lead. **Stack:** Python, FastAPI, Gemini, OpenAI, PostgreSQL, document chunking/retrieval, React, TypeScript, Vite, and Tailwind CSS. **Primary source:** `Hosting/marketing-agent`; `marketing-conversational-assistant` is a related Gemini/Vite prototype.

### Catalina learning platform

Catalina is an evolving language-school and language-learning platform covering public marketing, enrollment, scheduling, student/tutor/admin experiences, and AI-assisted learning or content workflows. Local folders represent several architecture explorations rather than separate products.

**Role:** Dev Lead because the product variants include AI capabilities. **Stack across current variants:** React, Vite, TypeScript, Tailwind CSS, Fastify, Prisma, Supabase/PostgreSQL, Gemini, plus Next.js/WordPress and a planned Django/REST/GraphQL architecture. **Primary sources:** `Hosting/catalina-lingua`, `catalina.dev`, `catalina`, `catalina-academy`, and `catalina.academy`.

### Product Translator

Product Translator is a command-line tool that translates selected fields in structured product JSON while preserving the original document shape. It supports key and exact-path selection and processes values sequentially for predictable machine-writable output.

**Role:** Dev Lead. **Stack:** Python, OpenAI Agents SDK, setuptools, dotenv, typed package modules, and unittest-style tests. **Primary source:** `PycharmProjects/Product Translator`.

### Sailing Passage Simulator

The Sailing Passage Simulator models navigation, weather, boat motion, sails, engine, radio, systems, controls, and passage timing. An AI scenario generator produces hidden passage plans that the runtime validates against user decisions.

**Role:** Dev Lead because it is an AI product. **Stack:** React, TypeScript, Vite, Tailwind CSS, interactive simulation state, and an external scenario/runtime service. **Primary source:** `Hosting/sailing`.

### Agent Control Center

Agent Control Center is a local administration dashboard for agent activity logs, project settings, and global LLM CLI configuration. It centralizes operational context that would otherwise be spread across repositories and machine-level files.

**Role:** Dev Lead because it is AI operations tooling. **Stack:** Next.js, React, TypeScript, Tailwind CSS, local filesystem-backed configuration, and authenticated server routes. **Primary source:** `Hosting/agent-control-center`.

## Additional client and product work

### Checkmarx

The Checkmarx project family covers corporate cybersecurity websites and several design/theme generations. The current workflow converts a static reference theme into reusable editor-managed Gutenberg/ACF blocks while preserving existing enterprise integrations and content operations.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, custom themes, Gutenberg, ACF, Elementor legacy support, JavaScript, Sass, Gulp, Tailwind CSS, forms, SAML, SEO, security, and performance plugins. **Primary sources:** `Hosting/checkmarx-wp` and `cx-wp-theme`; other `checkmarx*` folders are historical, backup, or test variants.

### Quantum Machines

Quantum Machines is a corporate and product-marketing website for quantum-computer control hardware and software. Its content platform supports technical resources, code and mathematics presentation, media galleries, gated content, and marketing attribution.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, custom Gutenberg block theme, ACF, Tailwind CSS, WordPress Scripts, MathJax, Prism, PhotoSwipe, Swiper, content gating, import and tracking integrations. **Primary source:** `Hosting/quantum-machines-new-wp`; references include `quantum-machines-html` and `quantum.local`.

### NICE

The NICE family represents a large multilingual enterprise website with reusable marketing blocks, localized content, experimentation, analytics, and rich media. Local HTML, WordPress VIP, and headless Next.js repositories capture different delivery layers.

**Role:** Full-stack Developer. **Stack:** WordPress VIP, PHP, Next.js, React, TypeScript, Tailwind CSS, Sass, i18n, GSAP, Lottie, Splide, analytics, VWO, and reusable block development. **Primary source:** `Hosting/nice/`; `tailwind` appears to be a related headless working copy and `nice-emails-2020` contains campaign email templates.

### NICE Actimize

NICE Actimize is an enterprise financial-crime, compliance, and risk-management website built on the WordPress VIP application model. The local project includes custom themes/plugins, SEO behavior, and platform-compatible deployment structure.

**Role:** Full-stack Developer. **Stack:** WordPress VIP, PHP, custom themes and plugins, JavaScript, Tailwind CSS, Webpack, WPGraphQL/SEO extensions, and enterprise editorial tooling. **Primary source:** `Hosting/niceactimize.local`.

### ControlMonkey

ControlMonkey is a product-marketing website for cloud infrastructure and infrastructure-as-code automation. The implementation translates a static interactive design into reusable WordPress content blocks.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, Gutenberg, ACF, Tailwind CSS, Sass, Webpack, Swiper, GSAP, and Vite-based HTML references. **Primary sources:** `Hosting/controlmonkey-wp` and `controlmonkey-html`.

### Datricks

Datricks is a product-marketing and resource website for automated business-process and financial-control monitoring. The site combines flexible editorial blocks with careers, resources, animation, lead capture, and analytics integrations.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, Gutenberg, ACF, Tailwind CSS, Sass, Webpack, GSAP, Lottie, Swiper, HubSpot, and a Gulp-based HTML reference. **Primary sources:** `Hosting/datricks-wp` and `datricks-html`.

### D-Fend Solutions

D-Fend Solutions is a multilingual corporate website for counter-drone cybersecurity products and resources. The local implementation includes complex navigation, content controls, lead tracking, reporting, and performance/security operations.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, custom theme, ACF, WPML, JavaScript, custom monitoring/reporting plugins, analytics, SEO, security, and caching. **Primary source:** `Hosting/d-fend.local`.

### MOS editorial platform

The MOS repository is a multilingual, content-heavy WordPress platform with articles, video, search, saved-item behavior, content scoring, and native-app/multisite support. The exact public brand and business use case are not reliably documented locally and should be confirmed before publishing.

**Role:** Full-stack Developer. **Stack:** WordPress, PHP, OOP theme modules, Gutenberg, ACF, WPML, Tailwind CSS, WordPress Scripts, Swiper, SortableJS, AJAX search, multisite, and app integration. **Primary source:** `Hosting/mos-wp`.

### English Palemma Academy

English Palemma Academy is an educational web application/site for English-language learning. The repository combines a Laravel backend foundation with a modern frontend asset pipeline.

**Role:** Full-stack Developer. **Stack:** Laravel, PHP, Composer, Vite, Tailwind CSS, JavaScript, and Blade-style server rendering. **Primary source:** `Hosting/english.palemma.academy`.

### HZL Global

HZL Global is a focused corporate landing page. It is suitable as a compact delivery example rather than a large standalone case unless business context or measurable outcomes are later supplied.

**Role:** Full-stack Developer. **Stack:** Next.js and React with a lightweight application structure. **Primary source:** `Hosting/hzlglobal.local`.

### QR Codes

QR Codes is a Laravel-based management application with bulk operations and an older Vue/Webpack frontend pipeline. The precise operating audience is not documented well enough locally to make stronger product claims.

**Role:** Full-stack Developer. **Stack:** Laravel, PHP, Composer, JavaScript, Vue tooling, Laravel Mix, Webpack, Sass, and jQuery. **Primary source:** `Hosting/qr-codes`.

### Offshore Sailing Course

Offshore Sailing Course is a curriculum-first learning site that starts with sailing fundamentals and progresses toward practical passage planning. It includes structured lessons and a searchable glossary.

**Role:** Full-stack Developer. **Stack:** Next.js, React, TypeScript, MDX, and CSS. **Primary source:** `Hosting/offshore-sailing-course`.

### Tuncas Finances

Tuncas Finances is a private family-finance platform for accounts, income, expenses, transfers, recurring schedules, budgets, savings goals, and calendar planning, with a responsive web/PWA client.

**Role:** Full-stack Developer. **Stack:** Next.js, React, TypeScript, Tailwind CSS, PostgreSQL-oriented architecture, PWA planning, and Vitest. **Primary source:** `Hosting/tuncas.finances`.

### Tunca.site supporting applications

The remaining Tunca.site workspace contains personal-site and backend experiments that support the separately listed Tunca Ecommerce and Cinetech cases. They are not treated as one additional unified public case.

**Role:** Full-stack Developer. **Stack:** Next.js, React, TypeScript, WordPress, Tailwind CSS, and Vite. **Primary sources:** `Hosting/tunca.site/www` and `Hosting/tunca.site/backend`; `murattunca` is an older WordPress personal-site implementation.

### Home Assistant Desktop

Home Assistant Desktop is a small Linux desktop wrapper that opens a local Home Assistant instance and provides system-tray behavior for show, hide, reload, browser access, and quit actions.

**Role:** Full-stack Developer. **Stack:** Electron, Node.js, Linux desktop integration, shell launcher, and tray assets. **Primary source:** `Apps/home-assistant-desktop`.

## Python utilities and research tools

### SitePeeker

SitePeeker inspects WordPress REST APIs and exports site metadata, post types, taxonomies, terms, posts, media, and endpoint schemas into Markdown research files. It supports public and authenticated inspection modes.

**Role:** Dev Lead. **Stack:** Python, Requests, WordPress REST API, HTTP Basic Auth, filesystem export, and multiprocessing stress utilities. **Primary source:** `PycharmProjects/SitePeeker`.

### PDF Reader

PDF Reader extracts text from document collections for buyer-persona and content research. It uses layered extraction, falling back from native PDF text parsing to OCR when documents are malformed or image-based.

**Role:** Dev Lead. **Stack:** Python, pdfplumber, pdfminer, PyMuPDF, Pillow, Tesseract OCR, Requests, threading, and filesystem batch processing. **Primary source:** `PycharmProjects/PDF-Reader`.

## Engineering foundations and non-case folders

### Baseline / OneV WordPress foundation

Baseline is an AI-assisted WordPress startup package and portable theme framework for generating consistent local projects, server configuration, modular PHP foundations, and reusable agent workflows. It is engineering enablement rather than a client-facing product case.

**Role:** Full-stack Developer; use **Dev Lead** if presented specifically as AI-enabled developer tooling. **Stack:** WordPress, PHP/Composer, modular OOP framework, Gutenberg, Tailwind CSS, WordPress Scripts, environment/bootstrap scripts, and project-local agent instructions. **Primary sources:** `Hosting/baseline`, `baseline-core`, and `baseline-arch`; `onev`, `onevtheme`, and `newproject` are related experiments/scaffolds.

### Allot Cyberhub

`allot-cyberhub-wp` is currently an empty local WordPress installation scaffold. There is not enough first-party implementation or product evidence for a portfolio case.

**Role:** Not assigned. **Stack:** WordPress local environment only. **Source:** `Hosting/allot-cyberhub-wp`.

### Excluded operational and prototype folders

The following folders are not treated as standalone cases because they are certificates, backups, staging copies, empty scaffolds, generic experiments, or duplicate working directories: `.claude`, `Certificates`, `certs`, `db-backups`, `Stage`, `benwp.local`, `checkmarx-test`, `checkmarx-wp-backup`, `checkmarx-wp-corrupt`, `html-tests`, `liveserver`, `martfury`, `martfury.local`, `myapp`, `nice`, `Pardus-Claude`, `ReactApp`, `static`, and `test-figma`.

Folders named for a project but omitted as separate entries are represented by their consolidated family above. Freshness was judged primarily from local Git activity: the newest active sources include Pardus (2026-08-31), Maruderm (2026-08-30), Pardus Voice Assistant (2026-08-26), HR Manager (2026-08-11), Catalina variants (2026-08), Buildots (2026-08), Payem (2026-07), Quantum Machines (2026-07), and Epicflow (2026-07).

## Information still needed before publishing cases

- Confirm which Full-stack entries also involved technical leadership, architecture ownership, or team coordination.
- Add verified outcomes: launches, migrations, performance gains, editorial improvements, conversion changes, delivery scale, or operational savings.
- Add dates, client relationship wording, team size, and the exact responsibilities safe to publish.
- Confirm the public identity/use case of MOS and QR Codes.
- Choose one or two representative screenshots for each case-ready project; do not reuse local client assets publicly without confirming permission.
