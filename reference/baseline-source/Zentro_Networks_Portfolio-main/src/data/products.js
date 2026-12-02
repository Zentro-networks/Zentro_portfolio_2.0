// ============================================================================
// ZENTRO NETWORKS — PROPRIETARY SOFTWARE PRODUCTS CONFIGURATION
// ============================================================================
// Update any product name, tagline, live URL, demo URL, modules, user roles,
// workflows, screenshots, or specifications directly in this file.
// ============================================================================

export const productsIntro = {
  eyebrow: 'ZENTRO NETWORKS · IN-HOUSE SOFTWARE PRODUCTS',
  headline: 'Technology Built to Make Businesses Better.',
  description:
    'Alongside bespoke client engineering, Zentro Networks designs, builds, and operates its own software products—purpose-built platforms crafted to simplify complex daily operations and connect physical businesses with modern digital workflows.',
  distinction: [
    {
      label: 'Client Projects',
      heading: 'Custom Solutions Delivered for Clients',
      text: 'Websites, business portals, and tailored applications engineered around an individual organization’s specific brand and workflows.',
    },
    {
      label: 'Our Products',
      heading: 'Proprietary Platforms Owned by Zentro Networks',
      text: 'Complete multi-tenant SaaS and digital retail products developed, maintained, and evolved in-house by Zentro Networks.',
    },
  ],
}

export const products = [
  {
    slug: 'zentro-buildmart',
    badge: 'Flagship Retail Platform · Live',
    category: 'Smart QR Retail & Digital Showroom Platform',
    name: 'ZENTRO BUILDMART',
    tagline: 'One Scan. Seamless Retail — Connecting Physical Showrooms With Digital Commerce & Store Operations.',
    liveUrl: 'https://zentro-buildmart-five.vercel.app/',
    demoUrl: 'https://zentro-buildmart-five.vercel.app/store/zentro-buildmart-showroom',
    demoLabel: 'Explore Live Showroom',
    heroImage: '/products/buildmart-cover.png',
    ctaText: 'Explore Product',
    shortSummary:
      'An intelligent digital retail ecosystem built exclusively for construction material retailers, tile and flooring showrooms, sanitaryware dealers, steel door stores, plumbing, hardware, and home improvement businesses.',
    intro:
      'ZENTRO BUILDMART transforms traditional walk-in construction and interior material showrooms into interactive digital shopping environments. Visitors simply scan a showroom QR code on their smartphone—with zero app downloads—to inspect live pricing, compare product specifications, calculate tile boxes, visualize rooms, request quotations, or complete purchases while store owners manage inventory, counter POS billing, credit accounts, and analytics in one connected platform.',
    intendedAudienceSummary:
      'Built for tile & flooring showrooms, marble & granite dealers, sanitaryware, steel door, plumbing, paint, hardware, electrical, wood, and home improvement retailers.',
    highlights: [
      'Instant QR Showroom Access (0 App Install)',
      '3-in-1 Customer, Owner & Super Admin Portals',
      'POS Billing, Hold Bills & Quotation PDFs',
      'Tile Calculator, Room Visualizer & Project Planner',
    ],

    problem: {
      headline: 'Built to solve real construction & showroom retail bottlenecks.',
      summary:
        'Construction and home improvement retail involves large product catalogues, bulky physical samples, variant-heavy pricing, and complex customer comparisons. Relying on printed binders and disconnected counter tools slows down sales teams and frustrates walk-in buyers.',
      challenges: [
        {
          title: 'Heavy Dependence on Sales Staff for Pricing',
          detail:
            'Walk-in showroom customers frequently wait for attendants just to check square-foot rates, unit prices, variants, or available stock quantities.',
        },
        {
          title: 'Outdated Binders & Difficult Product Comparison',
          detail:
            'Printed brochures go stale quickly when prices change, and comparing tiles, finishes, sizes, and brands side by side on the showroom floor is slow and manual.',
        },
        {
          title: 'Disconnected Stock, Billing & Quotations',
          detail:
            'Keeping counter POS bills, credit ledgers, customer quotations, and physical inventory aligned across spreadsheets leads to manual rework and stock mismatches.',
        },
        {
          title: 'Multi-Store & Multi-Format Complexity',
          detail:
            'Businesses expanding across showrooms struggle to keep store branding, regional language support, and feature configurations consistent without separate tools.',
        },
      ],
    },

    solution: {
      headline: 'Your physical showroom, your digital catalogue, and your store operations — unified.',
      summary:
        'ZENTRO BUILDMART bridges display racks directly to the buyer’s mobile browser via store QR codes, while connecting customer carts, quotation requests, in-store POS billing, inventory batches, and multi-store governance in one real-time system.',
      pillars: [
        {
          title: 'Frictionless Mobile QR Discovery',
          detail:
            'Customers scan QR codes at store entrances, racks, or counters to browse the storefront immediately in English or Tamil with transparent unit pricing and live stock availability.',
        },
        {
          title: 'Interactive Home Planning Tools',
          detail:
            'Built-in Tile Area & Wastage Calculator, Side-by-Side Comparison (up to 4 products), House Project Planner, and AI Room Visualizer empower confident buying decisions.',
        },
        {
          title: 'Connected Back-Office & POS',
          detail:
            'Store owners handle in-store POS registers, hold bills, cash confirmations, online payments, formal PDF quotations, customer credit ledgers, and supplier purchase orders from one workspace.',
        },
      ],
      diagram: {
        inputs: ['Showroom QR Scan', 'Counter POS Walk-ins', 'Multi-Store Configurations'],
        coreTitle: 'ZENTRO BUILDMART Ecosystem',
        coreSubtitle: 'Guest Storefront · Owner Operations · Super Admin Control',
        outputs: ['Instant Quotes & Invoices', 'Synced Stock & Batches', 'QR & Sales Analytics'],
      },
    },

    rolesHeading: 'One Platform. Three Purpose-Built Experiences.',
    rolesIntro:
      'ZENTRO BUILDMART separates responsibilities across Super Administrators, Store Owners, and walk-in Guest Customers so each user works inside a focused, secure interface.',
    roles: [
      {
        id: 'super-admin',
        badge: 'Experience 01',
        title: 'Super Admin',
        subtitle: 'Complete Multi-Store Platform Control',
        description:
          'A centralized administration workspace for governing retail tenants, store owners, commercial plans, feature availability, and platform-wide activity.',
        capabilities: [
          'Store onboarding and lifecycle management',
          'Store owner account creation and administration',
          'Subscription plan management across tiers',
          'Store-specific optional feature toggles and controls',
          'Global feature catalogue management',
          'Platform-wide analytics and utilization tracking',
          'Administrative monitoring across storefronts',
          'Audit logs and strict role-based access control',
        ],
      },
      {
        id: 'store-owner',
        badge: 'Experience 02',
        title: 'Store Owner',
        subtitle: 'Complete Digital Showroom & Store Operations',
        description:
          'An integrated management hub empowering showroom owners and staff to run digital catalogues, physical counter billing, inventory batches, and customer credit accounts.',
        capabilities: [
          'Personalized digital storefront with store branding',
          'Product, variant, shade, and category management (with CSV/XLSX bulk import)',
          'Centralized inventory, tile batch/shade tracking, and stock control',
          'Order management with cash payment confirmation and delivery workflows',
          'POS in-store counter billing with held bills and receipt printing',
          'Invoice management, GST-ready tax receipts, and formal PDF quotations',
          'Customer directory and credit account ledger tracking',
          'Promotional coupon codes and store-wide discounts',
          'Unique showroom QR code generation and scan analytics',
          'Business reports, supplier/purchase orders, and daily sales logs',
        ],
      },
      {
        id: 'guest-customer',
        badge: 'Experience 03',
        title: 'Guest Customer',
        subtitle: 'Discover, Compare, Visualize & Purchase',
        description:
          'A responsive mobile and desktop shopping experience allowing showroom visitors to browse products independently without installing any mobile app.',
        capabilities: [
          'Instant browser access via showroom QR code scan (zero app install)',
          'Full digital catalogue with SKU, brand, variants, dimensions, and live stock status',
          'Smart product search with brand, stock availability, and specification filters',
          'Bilingual English & Tamil storefront switching',
          'Side-by-side comparison for up to 4 products highlighting differing attributes',
          'Personal wishlist and streamlined shopping cart with coupon support',
          'Built-in Tile Area & Wastage Calculator and House Project Planner',
          'Interactive AI Room Visualizer for previewing products inside spaces',
          'Flexible checkout with Cash pickup confirmation or Online Payment (Razorpay UPI/Cards)',
          'Direct digital quotation requests from product pages or cart',
        ],
      },
    ],

    modulesIntro:
      'Every capability in ZENTRO BUILDMART is organized into focused modules—covering both the customer-facing digital showroom and back-office retail operations.',
    modules: [
      {
        id: 'bm-catalogue',
        icon: 'LayoutGrid',
        name: 'Digital Product Catalogue',
        summary:
          'Interactive showroom catalogue showcasing high-resolution imagery, prices per piece or box, SKUs, brand tags, variants (sizes/finishes), and live stock counts.',
        capabilities: [
          'Structured multi-category navigation across tiles, doors, sanitaryware, faucets, and fittings',
          'Variant switching (e.g., Standard vs. 600 × 1200 mm) with automatic price & GST indicators',
          'Bulk CSV / XLSX product import and store-branded PDF catalogue generation',
        ],
        interaction:
          'Customers tap category tiles or product cards to inspect variants and quantities; store owners update prices and items once in the catalog.',
        solves: 'Replaces outdated printed price lists and physical sample binders.',
        value: 'Ensures buyers and staff always view consistent, accurate product pricing and stock availability.',
        previewImage: '/products/buildmart-catalogue.png',
      },
      {
        id: 'bm-discovery',
        icon: 'Compass',
        name: 'Smart Product Discovery',
        summary:
          'Fast keyword search, brand dropdowns, featured sorting, and in-stock filtering helping visitors narrow large inventories immediately.',
        capabilities: [
          'Search across finishes, sizes, SKUs, and brand names',
          'Brand, category, featured sort, and In-Stock-only toggle filters',
          'Bilingual English and Tamil storefront interface switching',
        ],
        interaction:
          'Showroom visitors filter hundreds of SKUs on their own phones in seconds while standing in the aisle.',
        solves: 'Reduces customer wait time when locating specific finishes, dimensions, or ready stock.',
        value: 'Accelerates product discovery and frees sales staff for high-value consultations.',
        previewImage: '/products/buildmart-showroom.png',
      },
      {
        id: 'bm-compare',
        icon: 'Layers',
        name: 'Product Comparison',
        summary:
          'Side-by-side evaluation tool allowing customers to compare up to 4 selected products across brands, pricing, and specifications.',
        capabilities: [
          'Compare up to 4 showroom items simultaneously in a clean attribute matrix',
          'Automatic highlighting of differing specifications between compared products',
          'Direct selection checkboxes to add chosen items straight into the cart',
        ],
        interaction:
          'Shoppers click "Compare" on any catalogue card or product page and review differences before committing.',
        solves: 'Eliminates guesswork and back-and-forth walking across large showroom displays.',
        value: 'Helps buyers finalize confident choices on higher-ticket materials like tiles and doors.',
        previewImage: '/products/buildmart-compare.png',
      },
      {
        id: 'bm-calculator-planner',
        icon: 'CheckSquare',
        name: 'Tile Calculator & House Project Planner',
        summary:
          'Practical construction estimation tools embedded directly inside the digital showroom for accurate quantity and room budgeting.',
        capabilities: [
          'Tile Calculator computing whole boxes needed from room length, width, box coverage, and wastage %',
          'Optional per-box cost calculation feeding directly into purchase decisions',
          'House Project Planner for naming renovation/build projects, tracking target budgets, and organizing room materials',
        ],
        interaction:
          'Customers enter room dimensions or create multi-room renovation plans using current showroom catalogue rates.',
        solves: 'Prevents under-ordering, over-ordering, and manual calculation mistakes on the floor.',
        value: 'Turns casual browsing into accurate, multi-room billable orders and quotations.',
        previewImage: '/products/buildmart-tile-calculator.png',
      },
      {
        id: 'bm-visualizer',
        icon: 'Eye',
        name: 'Room Visualizer',
        summary:
          'Interactive AI Room Visualizer enabling shoppers to upload a private room photo and preview selected showroom products in context.',
        capabilities: [
          'Session-private room photograph upload (JPEG, PNG, WebP up to 8 MB)',
          'Room type labeling (e.g., Living room, Kitchen, Bathroom)',
          'Interactive product pairing preview prior to purchasing or requesting a quote',
        ],
        interaction:
          'Visitors upload a room image directly in their mobile or desktop browser and test product combinations before buying.',
        solves: 'Helps hesitant homeowners imagine how tiles, walls, or finishes look in their own rooms.',
        value: 'Builds buyer confidence at the point of decision inside the showroom.',
        previewImage: '/products/buildmart-visualizer.png',
      },
      {
        id: 'bm-cart-orders',
        icon: 'Database',
        name: 'Order Management, Cart & Quotations',
        summary:
          'Streamlined shopping cart, promotional coupon support, cash/online checkout, formal PDF quotation requests, and live order tracking.',
        capabilities: [
          'Cart management with quantity adjustments, coupon codes, and free showroom pickup summary',
          'Supports Razorpay (UPI / Cards) online checkout or pay-at-counter cash confirmation',
          'One-click quotation request links from individual product pages or full shopping carts',
        ],
        interaction:
          'Customers submit orders or formal quotation requests from their phone; store owners confirm payments and manage fulfilment.',
        solves: 'Bridges mobile showroom discovery cleanly with both counter cash billing and formal contractor estimates.',
        value: 'Captures every buyer intent—whether immediate checkout or multi-phase project quotation.',
        previewImage: '/products/buildmart-cart.png',
      },
      {
        id: 'bm-pos-inventory',
        icon: 'BarChart3',
        name: 'POS Billing, Inventory & Business Analytics',
        summary:
          'Unified back-office operations supporting in-store POS billing, held bills, batch/shade stock tracking, credit accounts, and analytics.',
        capabilities: [
          'POS counter billing with held bills, receipt printing, and invoice/tax receipt workflows',
          'Inventory tracking including tile batch & shade records, supplier records, and purchase orders',
          'Customer credit ledger management, daily sales logs, and QR scan analytics',
        ],
        interaction:
          'Store owners and staff sign into `/owner/login` to manage walk-in billing, reconcile cash orders, and review store performance.',
        solves: 'Consolidates scattered billing registers, supplier notes, and credit books.',
        value: 'Delivers clear visibility into stock movement, receivables, and showroom sales.',
        previewImage: '/products/buildmart-project-planner.png',
      },
      {
        id: 'bm-multistore-customization',
        icon: 'ShieldCheck',
        name: 'Multi-Store, Customization & Feature Control',
        summary:
          'Multi-tenant retail architecture giving each store custom branding and configurable module access managed by Super Admin.',
        capabilities: [
          'Independent store URLs, store-specific logos, GSTIN details, and contact metadata',
          'Dynamic feature flags per subscription plan and store-level feature controls',
          'Strict tenant data isolation and separate Admin, Store Owner, Staff, and Guest roles',
        ],
        interaction:
          'Zentro platform administrators onboard stores and configure enabled features dynamically without redeployment.',
        solves: 'Allows a single platform to serve both single-branch boutiques and multi-store networks safely.',
        value: 'Enables scalable expansion while keeping every retailer’s catalogue and data isolated.',
        previewImage: '/products/buildmart-landing.png',
      },
    ],

    extraModulesTitle: 'Complete Platform Capabilities Covered',
    extraModules: [
      'Digital Product Catalogue',
      'Smart Product Discovery',
      'Side-by-Side Product Comparison',
      'Inventory & Batch/Shade Management',
      'Order Management & Cash Confirmation',
      'POS Billing & Held Bills',
      'Formal Quotations & PDF Catalogues',
      'House Project Planner',
      'AI Room Visualizer',
      'Business & QR Scan Analytics',
      'Store-Specific Customization',
      'Dynamic Feature Management',
      'Multi-Store Architecture',
      'Role-Based Access Control',
    ],

    workflowTitle: 'Customer Shopping & Fulfilment Journey',
    workflowIntro: 'From walking into the showroom to completed order fulfilment — without installing any app.',
    workflow: [
      {
        step: '01',
        title: 'Visit Showroom',
        description:
          'Customer enters the physical showroom where ZENTRO BuildMart QR codes are displayed at entrances, display racks, and counters.',
        outcome: 'Physical retail meets digital convenience.',
      },
      {
        step: '02',
        title: 'Scan QR Code',
        description:
          'Scanning with any smartphone camera opens the store’s branded web showroom instantly in the mobile browser.',
        outcome: 'Zero app downloads or sign-up friction.',
      },
      {
        step: '03',
        title: 'Browse & Compare',
        description:
          'Buyer searches categories, checks stock and prices, runs Tile Calculator estimates, previews rooms, and compares up to 4 products.',
        outcome: 'Independent, confident evaluation.',
      },
      {
        step: '04',
        title: 'Select & Add to Cart',
        description:
          'Selected variants and exact quantities are organized into the cart, wishlist, or House Project Planner.',
        outcome: 'Clear bill of materials before checkout.',
      },
      {
        step: '05',
        title: 'Checkout or Quote',
        description:
          'Customer completes checkout using online payment or pay-at-counter cash, or requests a formal digital quotation.',
        outcome: 'Flexible options for retail and B2B buyers.',
      },
      {
        step: '06',
        title: 'Order Fulfilment',
        description:
          'Store Owner receives the order, confirms cash or online payment, prints tax receipts/invoices, and fulfils pickup or delivery.',
        outcome: 'Stock and billing stay synchronized.',
      },
    ],

    benefits: [
      {
        icon: 'Zap',
        title: 'Self-Service Floor Discovery',
        description:
          'Customers inspect specs, prices, and stock availability instantly on mobile without waiting for busy showroom staff.',
      },
      {
        icon: 'Layers',
        title: 'Connected POS & Online Orders',
        description:
          'Brings walk-in counter billing, held bills, QR orders, and delivery management into one unified store workspace.',
      },
      {
        icon: 'Database',
        title: 'Organized Stock & Batch Tracking',
        description:
          'Centralized catalogue, variant pricing, tile batch/shade tracking, and supplier purchase management.',
      },
      {
        icon: 'Eye',
        title: 'Confident Buyer Decisions',
        description:
          'Side-by-side comparison, Tile Calculator, House Project Planner, and Room Visualizer reduce buyer hesitation.',
      },
      {
        icon: 'CheckSquare',
        title: 'Streamlined Quotes & Credit',
        description:
          'Generate formal customer quotations, apply promotional coupons, and track credit accounts accurately.',
      },
      {
        icon: 'Compass',
        title: 'Multi-Store Scalability',
        description:
          'Expand cleanly across additional showroom branches with store-level branding and centralized administration.',
      },
    ],

    targetAudience: [
      {
        title: 'Tile, Marble & Flooring Showrooms',
        description:
          'Vitrified, ceramic, porcelain, mosaic, marble, and granite showrooms managing size variants, shade batches, and box coverage calculations.',
        needs: 'Tile Calculator, Room Visualizer & batch/shade tracking.',
      },
      {
        title: 'Sanitaryware & Bathroom Stores',
        description:
          'Retailers presenting EWCs, wash basins, cisterns, urinals, mirrors, dispensers, and bathroom accessories with detailed specs.',
        needs: 'Rich specification comparison and variant pricing.',
      },
      {
        title: 'Steel Door & Interior Dealers',
        description:
          'Dealers showcasing security doors, wood-grain finishes, fire-rated doors, wood, and interior finish supplies.',
        needs: 'Visual catalogues and formal customer quotations.',
      },
      {
        title: 'Plumbing, Faucets & Hardware',
        description:
          'Suppliers of taps, mixers, showers, pipes, hardware fittings, fasteners, adhesives, and waterproofing materials.',
        needs: 'Fast SKU search and high-speed counter POS billing.',
      },
      {
        title: 'Paints, Finishes & Electrical Retailers',
        description:
          'Showrooms stocking architectural paints, surface coatings, lighting fixtures, and electrical fittings across brands.',
        needs: 'Brand/category filtering and digital quote requests.',
      },
      {
        title: 'Multi-Category Home Improvement Chains',
        description:
          'Construction supply and home improvement businesses unifying multiple departments across one or more showrooms.',
        needs: 'Multi-store architecture, role access & store analytics.',
      },
    ],

    screenshotsNote:
      'Genuine screenshots captured from the live ZENTRO BuildMart landing page and interactive digital showroom (`/store/zentro-buildmart-showroom`). Store Owner (`/owner/login`) and Super Admin (`/admin/login`) portals are authentication-protected without public demo credentials.',
    screenshots: [
      {
        src: '/products/buildmart-landing.png',
        title: 'Product Landing & QR Portal',
        caption: 'Live ZENTRO BuildMart overview showcasing showroom QR quick-access and platform workflows.',
      },
      {
        src: '/products/buildmart-showroom.png',
        title: 'Live Digital Showroom',
        caption: 'Active ZENTRO BuildMart Showroom with curated departments, category browsing, and smart tools.',
      },
      {
        src: '/products/buildmart-catalogue.png',
        title: 'Digital Catalogue & Discovery',
        caption: 'All-products grid (81 demo products) with live stock badges, brand filters, search, wishlist, and compare.',
      },
      {
        src: '/products/buildmart-product-detail.png',
        title: 'Product Detail & Variants',
        caption: 'Detailed product view displaying SKU, pricing, variant selector, stock count, GST note, and quote button.',
      },
      {
        src: '/products/buildmart-compare.png',
        title: 'Side-by-Side Comparison',
        caption: 'Multi-product comparison table highlighting differing specifications and direct cart addition.',
      },
      {
        src: '/products/buildmart-tile-calculator.png',
        title: 'Tile Area & Box Calculator',
        caption: 'Interactive calculator determining required tile boxes with room dimensions, coverage, and wastage percentage.',
      },
      {
        src: '/products/buildmart-visualizer.png',
        title: 'AI Room Visualizer',
        caption: 'Session-private room upload interface enabling buyers to preview products in their living spaces.',
      },
      {
        src: '/products/buildmart-cart.png',
        title: 'Cart, Coupons & Quotations',
        caption: 'Customer cart with quantity adjustments, coupon code field, checkout flow, and quotation request.',
      },
    ],

    specifications: [
      { label: 'Product Positioning', value: 'Smart QR Retail & Digital Showroom Platform (Multi-Store SaaS)' },
      { label: 'Access Portals', value: 'Guest QR Storefront (/store/...), Store Owner & Staff (/owner/login), Super Admin (/admin/login)' },
      { label: 'Customer Access Method', value: 'Mobile & desktop browser via QR code with installable PWA option — no mandatory app download' },
      { label: 'Language Support', value: 'Bilingual English & Tamil (தமிழ்) storefront verified in live showroom' },
      { label: 'Payment Workflows', value: 'Pay-at-counter Cash confirmation & Online Payments (Razorpay UPI / Cards listed on live plans)' },
      { label: 'Planning & Discovery Tools', value: 'Tile Calculator, Side-by-Side Compare (up to 4 items), House Project Planner, AI Room Visualizer' },
      { label: 'Commercial Tiers (Live)', value: 'Starter, Growth, and Enterprise subscription plans with multi-store tenant isolation' },
      { label: 'Deployment & Access', value: 'Cloud web application deployed on Vercel · Direct enquiries via +91 63813 37271 / Zentro Contact' },
    ],

    cta: {
      title: 'Transform Your Showroom With ZENTRO BUILDMART',
      description:
        'Explore the live interactive showroom in your browser or contact Zentro Networks to schedule a tailored demonstration for your retail business.',
      primaryText: 'Request a Demo',
      secondaryText: 'Contact Zentro',
    },
  },

  {
    slug: 'zentro-fitness',
    badge: 'Flagship SaaS Platform · Live',
    category: 'Complete Multi-Gym Management SaaS Platform',
    name: 'ZENTRO FITNESS',
    tagline: 'One Platform. Every Gym. Complete Control — Cloud Operations for Modern Fitness Businesses.',
    liveUrl: 'https://zentro-fitness.vercel.app/',
    demoUrl: 'https://zentro-fitness.vercel.app/app/#/register/gym',
    demoLabel: 'Open Trial Portal',
    heroImage: '/products/fitness-cover.png',
    ctaText: 'Explore Product',
    shortSummary:
      'A centralized, multi-tenant cloud SaaS platform built for individual gyms, boutique studios, personal training centres, and multi-branch gym chains to unify memberships, QR attendance, workouts, billing, and analytics.',
    intro:
      'ZENTRO FITNESS replaces disconnected desktop gym software, expensive biometric fingerprint hardware, and manual member spreadsheets with one connected cloud ecosystem. Branch administrators, personal trainers, fitness members, and ZENTRO HQ platform operators each work within dedicated role-scoped portals backed by tenant-isolated cloud data.',
    intendedAudienceSummary:
      'Purpose-built for individual gyms, boutique fitness studios, personal training centres, multi-branch operators, gym chains, and fitness franchises.',
    highlights: [
      '10 Connected Gym Operations Modules',
      'Admin, Trainer, Member & ZENTRO HQ Portals',
      'Contactless Smartphone QR Check-In / Check-Out',
      'Tenant-Isolated Multi-Branch Cloud Architecture',
    ],

    problem: {
      headline: 'Fragmented tools and hardware bottlenecks hold fitness operators back.',
      summary:
        'Many gyms still juggle standalone desktop billing tools, biometric hardware failures, paper workout logs, and Excel sheets across branches—creating admin overhead for owners and inconsistent coaching for members.',
      challenges: [
        {
          title: 'Legacy Desktop Software & Biometric Hardware',
          detail:
            'Traditional gym software ties operations to a single front-desk PC and relies on dedicated USB fingerprint scanners that stall check-ins and add maintenance cost.',
        },
        {
          title: 'Disconnected Attendance, Billing & Coaching',
          detail:
            'Membership renewals, offline cash receipts, trainer workout plans, and member progress logs often live in completely separate apps or spreadsheets.',
        },
        {
          title: 'Limited Multi-Branch Operator Visibility',
          detail:
            'Owners operating multiple studios struggle to track consolidated revenue, branch occupancy, trainer workloads, and retention from a single master login.',
        },
        {
          title: 'Login & Onboarding Friction',
          detail:
            'Complex setup workflows and verification hurdles slow down front-desk staff onboarding and member portal adoption.',
        },
      ],
    },

    solution: {
      headline: 'Everything your gym needs across every branch — unified in the cloud.',
      summary:
        'ZENTRO FITNESS delivers 10 specialized gym operations modules, four distinct user experiences (Admin, Trainer, Member, ZENTRO HQ), contactless QR access control, and automated billing through any modern browser with strict per-tenant data isolation.',
      pillars: [
        {
          title: 'Multi-Branch & Tenant-Isolated Cloud',
          detail:
            'Scale seamlessly from a single studio to multi-city chains under one master login while enforcing strict database-level Row Level Security (RLS) per gym tenant.',
        },
        {
          title: 'Contactless QR Attendance & Automated Billing',
          detail:
            'Replace biometric hardware with smartphone QR check-ins featuring anti-passback protection alongside Razorpay recurring billing (Cards, UPI, Netbanking) and offline cash reconciliation.',
        },
        {
          title: 'Connected Trainer & Member Coaching Loop',
          detail:
            'Trainers assign custom workouts, sets/reps, RPE targets, nutrition macros, and water intake goals directly into the member’s mobile portal.',
        },
      ],
      diagram: {
        inputs: ['Multi-Branch Registrations', 'QR Member Check-Ins', 'Trainer Routines & Billing'],
        coreTitle: 'ZENTRO FITNESS Cloud SaaS',
        coreSubtitle: '10 Modular Apps · 4 Role Portals · Postgres RLS Isolation',
        outputs: ['Live Occupancy & Analytics', 'Automated Renewals & Receipts', 'Coordinated Coaching'],
      },
    },

    rolesHeading: 'Designed for Every Role in Your Fitness Business.',
    rolesIntro:
      'Dedicated portals give Gym Administrators, Personal Trainers, Gym Members, and ZENTRO HQ operators exact workflows without interface clutter.',
    roles: [
      {
        id: 'gym-admin',
        badge: 'Branch Command',
        title: 'Gym Administrator',
        subtitle: 'Complete Facility, Staff & Financial Oversight',
        description:
          'Manage daily branch operations, audit online and offline collections, verify attendance live, and customize facility branding.',
        capabilities: [
          'Member and trainer rosters with fast search & filtering',
          'Online payment reconciliation and offline cash/POS mark-as-paid tools',
          'Real-time QR attendance verification and branch occupancy oversight',
          'Custom gym branding, facility logos, operating hours, and business info',
          'Custom membership tier management (Monthly, Quarterly, Annual)',
          'Multi-branch financial oversight and retention analytics',
        ],
      },
      {
        id: 'personal-trainer',
        badge: 'Coaching Workspace',
        title: 'Personal Trainer',
        subtitle: 'Digital Workout & Nutrition Coaching',
        description:
          'Equip coaching staff with structured routine builders, client health notes, nutrition budgeting, and completion auditing.',
        capabilities: [
          'Assigned client roster with medical disclosures and fitness goals',
          'Exercise, set, repetition, weight, RPE, and superset routine builder',
          'Direct workout assignment to individual assigned members',
          'Daily calorie, protein/carb/fat macro, meal timing, and hydration targets',
          'Bodyweight, body fat, and muscle measurement progress monitoring',
          'Member workout completion tracking and accountability auditing',
        ],
      },
      {
        id: 'gym-member',
        badge: 'Member Portal',
        title: 'Gym Member',
        subtitle: 'Mobile-Optimized Self-Service Experience',
        description:
          'Give members fast, barrier-free access to QR door passes, daily workouts, body progress history, and renewal receipts.',
        capabilities: [
          'Instant digital QR attendance pass for contactless check-in & check-out',
          'Assigned daily workout routines with sets, reps, and exercise logs',
          'Visual bodyweight and measurement progress tracking over time',
          'Nutrition and water intake daily guidance synced from trainer targets',
          'Direct online membership renewal without front-desk delays',
          'Instant access to digital payment receipts and plan status',
        ],
      },
      {
        id: 'zentro-hq',
        badge: 'Platform Operator Command',
        title: 'ZENTRO HQ',
        subtitle: 'SaaS Owner & Franchise Governance at Scale',
        description:
          'Built for platform operators, holding companies, and franchises to manage tenant applications, subscription plans, and platform revenue.',
        capabilities: [
          'Gym onboarding application pipeline with credential inspection and one-click approvals',
          'Platform-wide gym onboarding lifecycle management',
          'Commercial subscription plan builder (Starter, Growth, Professional, Enterprise)',
          'Feature catalog management, tenant member/trainer limits, and custom overrides',
          'Platform revenue ledger tracking SaaS subscriptions, cash payments, and refunds',
          'Gateway webhook idempotency audits and platform-wide operational monitoring',
        ],
      },
    ],

    modulesIntro:
      'ZENTRO FITNESS brings together 10 integrated SaaS modules built to automate gym administration, support coaching excellence, and improve member experience.',
    modules: [
      {
        id: 'fit-multi-gym',
        icon: 'Globe',
        name: '1. Multi-Gym Management',
        summary:
          'Manage single studios or multi-location gym chains from one unified cloud account without maintaining separate software instances.',
        capabilities: [
          'Individual branch profiles, addresses, and operating hours',
          'Custom gym logos and branch branding across portals',
          'Centralized master view comparing branch performance and activity',
        ],
        interaction:
          'Multi-branch owners switch cleanly between branch views or inspect aggregate metrics across all active locations.',
        solves: 'Eliminates fragmented logins and separate databases when opening new branches.',
        value: 'Supports seamless expansion from one boutique studio to regional or national gym chains.',
        previewImage: '/products/fitness-landing.png',
      },
      {
        id: 'fit-crm',
        icon: 'Layers',
        name: '2. Member & Client CRM',
        summary:
          'Centralized member profiles capturing contact details, emergency contacts, medical disclosures, goals, and renewal timelines.',
        capabilities: [
          'Structured member directories with rapid search and status filters',
          'Emergency contact records and medical disclosure notes for trainer safety',
          'Active membership state tracking and upcoming renewal timelines',
        ],
        interaction:
          'Admins enroll members once and keep demographics, plan history, and coaching assignments linked.',
        solves: 'Replaces paper registration folders and scattered spreadsheets.',
        value: 'Improves member continuity, safety awareness, and front-desk responsiveness.',
        previewImage: '/products/fitness-modules.png',
      },
      {
        id: 'fit-trainers',
        icon: 'Workflow',
        name: '3. Trainer Management',
        summary:
          'Organize coaching rosters, trainer-to-client pairings, training session logs, and personal trainer productivity metrics.',
        capabilities: [
          'Centralized trainer roster and client assignment workflows',
          'Session activity logs and assigned-client load monitoring',
          'Direct role-scoped trainer workspace without admin financial exposure',
        ],
        interaction:
          'Admins assign members to coaches; trainers access only their assigned roster inside Coaching Workspace.',
        solves: 'Prevents uneven coaching workloads and lost client handover notes.',
        value: 'Increases accountability and coaching consistency across the floor.',
        previewImage: '/products/fitness-roles.png',
      },
      {
        id: 'fit-attendance',
        icon: 'ShieldCheck',
        name: '4. Attendance & QR Access',
        summary:
          'Contactless smartphone QR check-in and check-out with anti-passback protection, live floor occupancy, and attendance logs.',
        capabilities: [
          'Sub-second mobile QR code scanning for entry and exit',
          'Anti-passback validation and real-time live gym occupancy monitoring',
          'Complete historical member attendance audit records',
        ],
        interaction:
          'Members present their digital QR pass at entry; front desk or scanner verifies membership validity instantly.',
        solves: 'Removes expensive biometric fingerprint hardware maintenance and slow manual registers.',
        value: 'Creates fast, hygienic front-desk flow and accurate peak-hour footfall visibility.',
        previewImage: '/products/fitness-landing.png',
      },
      {
        id: 'fit-workouts',
        icon: 'Zap',
        name: '5. Workout & Routine Builder',
        summary:
          'Exercise catalog enabling trainers to design structured workout programs with sets, repetitions, weights, RPE, and supersets.',
        capabilities: [
          'Exercise library covering strength, conditioning, and mobility routines',
          'Detailed prescriptions with sets, reps, target load, RPE tracking, and supersets',
          'Member-side daily routine view and workout completion logging',
        ],
        interaction:
          'Personal trainers build weekly routines once and assign them; members check off exercises as they train.',
        solves: 'Replaces scribbled paper workout cards and forgotten text-message plans.',
        value: 'Elevates coaching quality and gives members structured guidance on the gym floor.',
        previewImage: '/products/fitness-modules.png',
      },
      {
        id: 'fit-nutrition',
        icon: 'CheckSquare',
        name: '6. Nutrition & Diet Management',
        summary:
          'Structured nutrition planning tools for setting daily calorie budgets, macronutrient splits, meal timing, and hydration targets.',
        capabilities: [
          'Daily calorie target assignment tailored to member fitness goals',
          'Protein, carbohydrate, and fat macro breakdowns with meal timing notes',
          'Integrated water intake tracking alongside training plans',
        ],
        interaction:
          'Coaches configure daily dietary targets and hydration goals visible inside each member’s portal.',
        solves: 'Keeps nutrition coaching aligned with training regimens inside one platform.',
        value: 'Delivers a complete fitness coaching experience beyond basic attendance tracking.',
        previewImage: '/products/fitness-modules.png',
      },
      {
        id: 'fit-body-tracking',
        icon: 'Eye',
        name: '7. Fitness & Body Tracking',
        summary:
          'Progress records tracking bodyweight trends, body fat metrics, muscle measurements, and historical comparisons.',
        capabilities: [
          'Time-series bodyweight trend tracking and body fat percentage entries',
          'Circumference and muscle measurement history logs',
          'Side-by-side historical progress comparisons for trainers and members',
        ],
        interaction:
          'Trainers or members record periodic measurements to evaluate program effectiveness over weeks and months.',
        solves: 'Prevents progress records from getting buried across disconnected notes.',
        value: 'Demonstrates tangible progress to members, supporting long-term engagement and retention.',
        previewImage: '/products/fitness-roles.png',
      },
      {
        id: 'fit-billing',
        icon: 'Database',
        name: '8. Memberships & Subscriptions',
        summary:
          'Flexible gym package management supporting Monthly, Quarterly, and Annual billing, Razorpay online payments, and cash reconciliation.',
        capabilities: [
          'Custom membership tiers with automated invoice generation and grace periods',
          'Razorpay integration supporting Cards, UPI, and Netbanking alongside offline cash mark-as-paid',
          'Automated membership expiration warnings and self-service online renewals',
        ],
        interaction:
          'Admins define plans and reconcile counter cash; members renew online and retrieve digital receipts.',
        solves: 'Stops missed membership renewals and unrecorded counter payments.',
        value: 'Streamlines recurring gym revenue collection and administrative reconciliation.',
        previewImage: '/products/fitness-pricing.png',
      },
      {
        id: 'fit-analytics',
        icon: 'BarChart3',
        name: '9. Reports & Business Analytics',
        summary:
          'Visual analytics covering revenue trends, member retention, trainer workload distribution, and peak occupancy heatmaps.',
        capabilities: [
          'Revenue performance charts across membership tiers and branches',
          'Member retention tracking and peak footfall occupancy trends',
          'Trainer workload and session activity reports for staffing optimization',
        ],
        interaction:
          'Owners and ZENTRO HQ operators filter reports by branch or time period to guide commercial planning.',
        solves: 'Replaces end-of-month manual tallying across registers and payment apps.',
        value: 'Empowers data-informed staffing, equipment planning, and retention outreach.',
        previewImage: '/products/fitness-zentro-hq.png',
      },
      {
        id: 'fit-notifications',
        icon: 'Compass',
        name: '10. Notifications & Announcements',
        summary:
          'Operational messaging tools delivering branch announcements, holiday schedule notices, and automated membership renewal reminders.',
        capabilities: [
          'Targeted branch broadcasts for holiday hours, events, and closures',
          'Automated membership renewal and expiration reminders',
          'Operational alerts for front desk, trainers, and branch managers',
        ],
        interaction:
          'Branch admins publish announcements to specific facilities while the system triggers timely renewal notices.',
        solves: 'Prevents members from missing schedule changes or letting plans lapse unknowingly.',
        value: 'Maintains clear, proactive communication across staff and members.',
        previewImage: '/products/fitness-workflow.png',
      },
    ],

    extraModulesTitle: 'Platform Architecture & Operational Capabilities',
    extraModules: [
      'Multi-Branch Real-Time Visibility',
      'Automated Recurring Billing (Razorpay, UPI, Cards, Netbanking)',
      'Contactless QR Attendance With Anti-Passback',
      'Tenant Data Isolation (Postgres Row Level Security)',
      'Custom Membership Tiers & Offline Cash Reconciliation',
      'Trainer Productivity & Roster Oversight',
      'Integrated Workout & Nutrition Management',
      'Revenue, Retention & Occupancy Business Reports',
      'Cloud-Based Browser Access (Zero Desktop Installs)',
      'Seamless Scalability From 1 to 100+ Branches',
    ],

    workflowTitle: 'Get Your Gym Running in 5 Simple Steps',
    workflowIntro: 'Launch a structured multi-role gym portal through the browser with zero local servers or biometric hardware.',
    workflow: [
      {
        step: '01',
        title: 'Register Facility',
        description:
          'Sign up your gym branch, configure location details and branding, and establish your dedicated tenant workspace.',
        outcome: 'Tenant-isolated environment ready.',
      },
      {
        step: '02',
        title: 'Set Up Plans',
        description:
          'Create custom membership packages (Monthly, Quarterly, Annual), pricing rules, and branch operating settings.',
        outcome: 'Billing and membership tiers configured.',
      },
      {
        step: '03',
        title: 'Add Staff',
        description:
          'Invite branch managers and personal trainers—accounts activate immediately without email verification roadblocks.',
        outcome: 'Role-based staff portals ready.',
      },
      {
        step: '04',
        title: 'Enroll Members',
        description:
          'Create member profiles, issue mobile QR attendance passes, and pair members with personal trainers.',
        outcome: 'Members check in via smartphone.',
      },
      {
        step: '05',
        title: 'Automate & Scale',
        description:
          'Track QR occupancy, workout logs, automated payment reminders, and analytics across one or multiple branches.',
        outcome: 'Scalable cloud operations.',
      },
    ],

    benefits: [
      {
        icon: 'Globe',
        title: 'Multi-Branch Visibility',
        description:
          'Monitor membership activity, floor attendance, and branch revenue together from a single cloud dashboard.',
      },
      {
        icon: 'ShieldCheck',
        title: 'Tenant Data Isolation',
        description:
          'Database-level Row Level Security (RLS) isolates each gym’s members, financials, and workouts cleanly.',
      },
      {
        icon: 'Zap',
        title: 'Zero Hardware Check-Ins',
        description:
          'Eliminate biometric machine costs and breakdowns using contactless smartphone QR check-in/out passes.',
      },
      {
        icon: 'Database',
        title: 'Automated & Offline Billing',
        description:
          'Combine Razorpay recurring online billing (UPI, Cards, Netbanking) with structured counter cash reconciliation.',
      },
      {
        icon: 'Layers',
        title: 'Unified Coaching Experience',
        description:
          'Keep workout routines, exercise logs, nutrition macros, and body progress measurements inside one member portal.',
      },
      {
        icon: 'Compass',
        title: 'Built to Scale With Chains',
        description:
          'Grow effortlessly from a single boutique studio to multi-city franchises without changing platforms.',
      },
    ],

    targetAudience: [
      {
        title: 'Individual Commercial Gyms',
        description:
          'Independent fitness centres replacing front-desk spreadsheets and standalone billing software with unified cloud management.',
        needs: 'Member CRM, QR check-in & membership renewals.',
      },
      {
        title: 'Boutique Fitness & Training Studios',
        description:
          'Focused studios seeking custom branding, structured trainer assignments, workout builders, and sleek member portals.',
        needs: 'Personal training tools, nutrition & body tracking.',
      },
      {
        title: 'Multi-Branch Operators & Gym Chains',
        description:
          'Growing brands running multiple city branches under one umbrella needing live cross-branch analytics and unified staff controls.',
        needs: 'Multi-gym visibility & consolidated financial reports.',
      },
      {
        title: 'Fitness Franchises & Platform Operators',
        description:
          'Franchise groups leveraging ZENTRO HQ to manage gym applications, commercial subscription tiers, and per-tenant feature limits.',
        needs: 'Tenant onboarding pipeline, feature flags & revenue ledger.',
      },
    ],

    screenshotsNote:
      'Genuine screenshots captured from the live ZENTRO FITNESS platform (`zentro-fitness.vercel.app`), covering the live landing & dashboard preview, 10-module SaaS suite, role portals, ZENTRO HQ command, onboarding workflow, pricing tiers, authentication portal (`/app/#/login`), and gym registration (`/app/#/register/gym`). Live internal Admin, Trainer, Member, and HQ workspaces require private account sign-in with no public demo credentials.',
    screenshots: [
      {
        src: '/products/fitness-landing.png',
        title: 'Platform Hero & Dashboard Preview',
        caption: 'Live ZENTRO FITNESS hero presenting multi-branch stats, live occupancy bar view, and verified QR check-ins.',
      },
      {
        src: '/products/fitness-modules.png',
        title: '10-Module SaaS Operations Suite',
        caption: 'Modular suite covering Multi-Gym Management, CRM, Trainers, QR Access, Workouts, Nutrition, Tracking, and Analytics.',
      },
      {
        src: '/products/fitness-roles.png',
        title: 'Role-Based Portal Architecture',
        caption: 'Dedicated experiences tailored for Gym Administrators, Personal Trainers, and Gym Members.',
      },
      {
        src: '/products/fitness-zentro-hq.png',
        title: 'ZENTRO HQ Platform Command',
        caption: 'Platform-owner governance overview for gym onboarding pipeline, feature limits, and SaaS revenue ledger.',
      },
      {
        src: '/products/fitness-workflow.png',
        title: '5-Step Facility Onboarding',
        caption: 'Structured workflow: Register Facility, Set Up Plans, Add Staff, Enroll Members, Automate & Scale.',
      },
      {
        src: '/products/fitness-pricing.png',
        title: 'Multi-Tier SaaS Plans',
        caption: 'Starter, Growth, Professional, and Enterprise tiers with monthly/annual billing and tenant limits.',
      },
      {
        src: '/products/fitness-login.png',
        title: 'Unified Multi-Role Sign In',
        caption: 'Cloud portal entry (`/app/#/login`) for Gym Admins, Trainers, and Members with registration links.',
      },
      {
        src: '/products/fitness-register.png',
        title: 'Gym Owner Registration Portal',
        caption: 'Self-service facility owner onboarding screen (`/app/#/register/gym`) inside the live application.',
      },
    ],

    specifications: [
      { label: 'Product Positioning', value: 'Complete Multi-Gym Management SaaS Platform (Multi-Tenant Cloud)' },
      { label: 'User Portals', value: 'Gym Administrator, Personal Trainer, Gym Member, and ZENTRO HQ Platform Operator' },
      { label: 'Supported Devices', value: 'Cloud browser application accessible across laptop, tablet, and smartphone (zero hardware installs)' },
      { label: 'Tenant Isolation & Security', value: 'Database-level Postgres Row Level Security (RLS) per gym tenant with continuous backups' },
      { label: 'Attendance Technology', value: 'Contactless dynamic mobile QR code check-in & check-out with anti-passback protection' },
      { label: 'Payment Integrations', value: 'Razorpay (Cards, UPI, Netbanking) + offline cash/POS payment reconciliation' },
      { label: 'Commercial Tiers (Live)', value: 'Starter (up to 50 members), Growth (250), Professional (1,000), Enterprise (Unlimited & Multi-Branch HQ)' },
      { label: 'Trial & Onboarding', value: '14-day free trial listed on live portal (/app/#/register/gym) · No upfront credit card required' },
    ],

    cta: {
      title: 'Scale Your Gym Operations With ZENTRO FITNESS',
      description:
        'Explore the live platform or contact Zentro Networks to discuss multi-branch onboarding, custom branding, or a guided product walkthrough.',
      primaryText: 'Request a Demo',
      secondaryText: 'Contact Zentro',
    },
  },
]
