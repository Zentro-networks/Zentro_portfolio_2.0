# ZENTRO NETWORKS 2.0 — Admin Control Centre User Manual

**Version:** 2.0  
**Updated:** 2026-12-02  
**Tagline:** Connect. Create. Conquer.

---

## 1. Introduction & Architecture
- **Public Portfolio (`http://localhost:5173`):** Database-driven, installable Progressive Web App (PWA) showcasing ZENTRO BUILDMART, ZENTRO FITNESS, 7 projects, 8 services, 10 technologies, and the 7-mode Product Demonstration Theatre.
- **Admin Control Centre (`http://localhost:5174`):** Separate, invite-only administration workspace for managing all public content, media, enquiries, analytics, and publishing approvals.

## 2. Logging In & Security
1. Open `http://localhost:5174/login`.
2. Sign in with your assigned role email and password.
3. If MFA is enabled on your account, enter your 6-digit verification code.
4. Click **Sign Out** in the bottom-left sidebar when finished.

## 3. Dashboard & Quick Actions
- View live database counts for Published Pages, Drafts Pending Review, Active Products, Portfolio Projects, Total Enquiries, and Media Assets.
- Click the **Notification Bell** in the top bar to see unread enquiries and new demonstration requests.

## 4. Quick Edit Mode vs Visual Website Builder
- **Quick Edit Mode (`/quick-edit`):** Edit homepage eyebrows, headlines, descriptions, company overview, mission, vision, and contact info in simple form fields. Click **Save Homepage Draft** and then **Preview & Publish**.
- **Visual Website Builder (`/builder`):** Full 3-panel no-code workspace:
  - **Left Panel (Structure Tree):** Add sections, insert components from 25 categories / 148 templates, reorder, duplicate, or delete.
  - **Centre Panel:** Scaled live preview using the exact public renderer at Desktop (`1440px`), Tablet (`768px`), or Mobile (`390px`) widths.
  - **Right Panel (Property Inspector):** Edit text, image (via Media Picker), theme, padding, animation preset, and 3D settings.

## 5. Dynamic Page Creation (8-Step Wizard)
1. Open **Pages & 8-Step Wizard (`/pages`)** and click **New Dynamic Page**.
2. Enter Title, URL Slug (reserved routes like `admin` or `products` are protected), choose a template or blank canvas, set navigation placement, and configure SEO.
3. Soft-deleted pages move to the **Recycle Bin** and can be restored anytime.

## 6. Component Library, Flowchart Builder & Card Builder
- **Component Library (`/templates`):** Browse 148 variations across 25 categories with SVG visual thumbnails and live **Preview**.
- **Flowchart Builder (`/studios`):** Choose from 8 genuinely distinct flowchart layouts (`Vertical Process`, `Horizontal Pipeline`, `Decision Tree`, `Multi-Branch`, `Circular Loop`, `Hub-and-Spoke`, `Hierarchical Tree`, `Swimlane Cross-Team Flow`). Click any node or edge to edit labels, colors, shapes, or animations, or click **Fit & Center**.
- **Card Builder (`/studios`):** Switch between 12 distinct card variations (including Pricing, Statistics, Team, Testimonials, Technology, and Expandable cards), edit individual cards with `MediaPicker`, and save reusable templates.
- **Animation & 3D Studios (`/studios`):** Preview presets (`fade`, `fade-down`, `slide-left`, `slide-right`, `scale`, `reveal`, `stagger`, `rotate`, `floating`) with Replay/Reset and configure 3D scene rotation.

## 7. Products, Modules, Projects & Demonstration Theatre
- **Products (`/products`):** Click **Edit Product & Modules** on `ZENTRO BUILDMART` or `ZENTRO FITNESS` to edit all fields, configure Live Website Preview settings, and add, edit (in a dedicated popup), duplicate, reorder, or delete individual modules.
- **Projects (`/projects`):** Click **Edit Project** on any of the 7 projects to update case details, upload/reorder/replace screenshots with `MediaPicker`, set the cover image, and configure the automatic single-screen **Screenshot Carousel** (autoplay, duration, fit mode).
- **Demo Theatre Studio (`/theatre`):** Upload MP4/WebM videos, select from Media Library, or paste video URLs, add chapter timestamps, and edit/delete existing demonstrations.

## 8. Services, Technologies, Media & Logos
- **Services & Tech CMS (`/cms`):** Add, edit, or delete Services and Technologies (with category and logo `MediaPicker`).
- **Media DAM & Logo Studio (`/media`):** Upload images/videos, filter by folder, and assign the 5 official ZENTRO logos across navigation, hero, footer, admin, and PWA icons. Media referenced by published products or projects is protected from accidental deletion.

## 9. Enquiries CRM, Drag-and-Drop Kanban & BI Analytics
- **Enquiries CRM (`/crm`):** Drag and drop leads between all 7 stages (`New`, `Contacted`, `Qualified`, `Proposal sent`, `Won`, `Lost`, `Closed`). Click any card or row to open the **Enquiry Detail Workspace** with **Call Client**, **Send Email**, **Open WhatsApp**, **Copy**, internal notes, activity history, archive, delete, and CSV export.
- **Business Intelligence (`/analytics`):** Filter by date range (`Today`, `7d`, `30d`, `90d`, `All`), view daily trends, device breakdown, top products/projects, CRM conversion funnel, and print or export reports.

## 10. Mandatory 3-Device Preview & Publishing Gate
1. Save your draft in Quick Edit or Visual Builder.
2. Open **3-Device Preview & Gate (`/preview`)**.
3. Inspect **Desktop (`1920/1440/1366`)**, **Tablet (`768px`)**, **Mobile (`390px`)**, or **Before & After Comparison**.
4. Check all three device review boxes + Validation Passed, click **Record Review**, and then click **Publish Now** (or schedule publication).
5. Any edit after review automatically invalidates prior approvals. Use **Revision History** to roll back to any prior version.
