// Edit this file to update site content (contact details, services, projects, team).
export const contact = { email:'zentronetworks@gmail.com', phone:'+91 63813 37271', whatsapp:'+916381337271', location:'Tamil Nadu, India' }
export const phoneHref='tel:+916381337271'
export const social = [] // add [label, url] pairs here once official social profiles exist
export const services = [
 ['Code2','Custom Software Development','Tailored applications designed around how your business actually works.','We plan, design and build software around your workflows, from internal business tools to customer-facing platforms.'],
 ['Globe','Website Development','Fast, accessible and maintainable websites that represent your brand well.','Responsive, accessible websites built to load quickly and to be easy to update as your business grows.'],
 ['Smartphone','Mobile Application Development','Mobile apps for Android and iOS, from first prototype to release.','Mobile apps with a consistent experience, covering interface design, development and release.'],
 ['PenTool','UI/UX Design','Research-led interface design that is clear to use and consistent to build.','Interface and experience design that makes products clear to use, from wireframes to a finished visual system.'],
 ['Cloud','Cloud Solutions','Reliable cloud architecture, deployment and scaling.','Cloud setup and deployment so applications stay available, secure and ready to scale.'],
 ['Compass','IT Consulting','Practical technology guidance for planning, tooling and delivery.','Practical guidance on technology choices, architecture and delivery planning before you commit to a build.'],
 ['LifeBuoy','Software Maintenance and Support','Ongoing updates, fixes and monitoring after launch.','Ongoing fixes, updates and improvements so your software keeps working as your needs change.'],
 ['Workflow','Digital Transformation','Moving manual processes onto modern, connected systems.','Replacing manual or disconnected processes with connected digital systems that save time.'],
]
export const values = ['Innovation','Integrity','Quality','Collaboration','Customer Commitment','Continuous Improvement']
export const why = [['Client-focused development','We start from your goals, not our tooling.'],['Scalable solutions','Foundations that grow with your users and data.'],['Modern technologies','Current, well-supported stacks.'],['Quality-driven engineering','Reviewed, tested and documented work.'],['Transparent communication','Clear progress updates and honest timelines.'],['Continuous support','We stay available after launch.']]
export const tech = ['React','Java','Python','JavaScript','Node.js','MongoDB','SQL','AWS','Git','Docker']
export const techSlug = {React:'react',Java:'openjdk',Python:'python',JavaScript:'javascript','Node.js':'nodedotjs',MongoDB:'mongodb',SQL:'postgresql',AWS:'amazonwebservices',Git:'git',Docker:'docker'}
// Add a project by adding one object here; its page and card are generated automatically.
export const disciplines = [['Code2','Engineering','Web, mobile and backend development.'],['PenTool','Design','Interface and experience design.'],['Cloud','Cloud and infrastructure','Deployment, hosting and reliability.'],['LifeBuoy','Support','Maintenance and ongoing improvements.']]
export const team = [] // add { name, role, bio, photo:'/team/name.jpg', leader:true } objects to show profiles on the Team page
const status='Completed sample / Live demo'
// Deployment URL placeholder for Project 4 — update this single value when deployed
const ATTENDANCE_TIMETABLE_URL = '#deployment-url-pending'
// Add a project by adding one object here; its card and detail page are generated automatically.
export const projects = [
 { slug:'building-enterprise-website', name:'Building Enterprise Website', category:'Construction and Interior Design Website', status, image:'/projects/buildcraft.png', live:'https://building-web-zeta.vercel.app/',
   shots:[
     {src:'/projects/buildcraft-desktop.png',label:'Building Enterprise Website homepage & hero'},
     {src:'/projects/buildcraft-services.png',label:'Construction & engineering specialities'},
     {src:'/projects/buildcraft-packages.png',label:'Standard residential build packages'},
     {src:'/projects/buildcraft-mobile.png',label:'Responsive interior showcase view'},
     {src:'/projects/buildcraft-project.png',label:'Contact office & enquiry form'},
   ],
   description:'A business website for construction and interior design services, with packages, a project gallery and consultation booking.',
   tech:['Deployed on Vercel'],
   overview:'A modern construction and interior design business website designed to showcase residential construction, villa projects, modular kitchens, office interiors, and architectural services. It provides visitors with information about services, pricing packages, project galleries, and consultation booking.',
   problem:'Construction and interior design businesses need a professional digital presence to showcase their services, build customer confidence, display completed work, and make it easier for potential clients to enquire about projects.',
   solution:'A responsive business website that presents construction and interior design services in an organized manner, highlights available packages, showcases project galleries, and provides consultation and enquiry options.',
   features:['Modern homepage and business introduction','Construction and interior design service sections','Residential, villa, kitchen and office project categories','Pricing and package presentation','Project gallery','Consultation booking section','Customer enquiry form','Contact information and responsive navigation'] },
 { slug:'forge-fitness-website', name:'Forge Fitness', category:'Gym and Fitness Centre Website', status, image:'/projects/forge-fitness-card.jpg', live:'https://forge-fitness-pi-two.vercel.app/', imgPos:'center',
    shots:[
      {src:'/projects/forge-fitness-desktop.png',label:'Forge Fitness homepage hero & stats'},
      {src:'/projects/forge-fitness-programs.png',label:'Curated strength & conditioning programs'},
      {src:'/projects/forge-fitness-plans.png',label:'Tiered membership plans'},
      {src:'/projects/forge-fitness-schedule.png',label:'Weekly class & workout schedule'},
      {src:'/projects/forge-fitness-calculator.png',label:'Interactive BMI, calorie & hydration calculator'},
      {src:'/projects/forge-fitness-project.png',label:'Trainer & member QR attendance portal'},
    ],
    description:'A premium gym and fitness centre website featuring nine training programs, certified trainer profiles, tiered membership plans, a weekly workout schedule, a fitness calculator, facilities gallery, FAQ, and an enquiry system.',
    tech:['Deployed on Vercel'],
    overview:'A dark-themed, fully responsive website for Forge Fitness, a premium gym and fitness centre. The site presents nine curated training programs ranging from strength and bodybuilding to HIIT, cardio and mobility, alongside certified trainer profiles, tiered membership plans, a live workout schedule, a BMI and calorie fitness calculator, a facilities gallery, a detailed FAQ section, and a contact and enquiry system.',
    problem:'Fitness centres need a professional digital presence that clearly communicates their training philosophy, programs on offer, coaching team credentials, membership options, and schedule so potential members can make informed decisions before visiting.',
    solution:'A single-page website that organises all Forge Fitness offerings into clearly separated sections, with detail pages for each program, trainer, and membership plan, an interactive fitness calculator, a weekly schedule table, and an enquiry modal that captures member interest.',
    features:['Premium gym homepage with brand positioning','Nine fitness programs: Strength Training, Bodybuilding, Weight Loss, Functional Training, Cross Training, HIIT, Personal Training, Cardio Training, Mobility and Flexibility','Certified trainer profiles with certifications, experience, and philosophy','Tiered membership plans: Basic, Premium, Elite, and Personal Training','Weekly workout schedule with day, time, class, trainer, and level','Facilities gallery with categorised image grid','Interactive fitness calculator: BMI, daily calories, and water intake','FAQ section','Contact and enquiry functionality with form validation','Facility tour booking flow','Responsive layout optimised for mobile and desktop'] },
  { slug:'pearl-dental-studio-website', name:'Pearl Dental Studio', category:'Dental Clinic Website', status, image:'/projects/pearl-dental-card.jpg', live:'https://pearl-dental-six.vercel.app/', imgPos:'center',
    shots:[
      {src:'/projects/pearl-dental-desktop.png',label:'Pearl Dental Studio homepage & intro'},
      {src:'/projects/pearl-dental-project.png',label:'Dental treatments & procedures'},
      {src:'/projects/pearl-dental-doctors.png',label:'Specialist doctors & clinical team'},
      {src:'/projects/pearl-dental-booking.png',label:'Online appointment booking workflow'},
      {src:'/projects/pearl-dental-estimate.png',label:'Interactive treatment cost estimator'},
      {src:'/projects/pearl-dental-gallery.png',label:'Filterable clinic & treatment gallery'},
      {src:'/projects/pearl-dental-mobile.png',label:'Clinic contact, hours & enquiry view'},
    ],
    description:'A professional dental clinic website for Pearl Dental Studio, showcasing eight dental services, specialist doctor profiles, online appointment booking with WhatsApp integration, a treatment gallery, patient testimonials, and an FAQ section.',
    tech:['Deployed on Vercel'],
    overview:'A clean, modern website for Pearl Dental Studio, a dental clinic offering a comprehensive range of oral health services. The site presents eight treatment categories - General Dentistry, Teeth Whitening, Dental Implants, Root Canal Treatment, Orthodontics, Braces and Clear Aligners, Cosmetic Dentistry, and Paediatric Dentistry - alongside four specialist doctor profiles, an online appointment booking system with calendar export, a filterable treatment gallery, patient testimonials, a pricing guide, a detailed FAQ section, and WhatsApp-based enquiry integration.',
    problem:'Dental clinics need a trustworthy, information-rich website that clearly communicates the range of treatments available, introduces the clinical team, provides transparent pricing guidance, and makes it easy for patients to book an appointment without telephoning.',
    solution:'A fully responsive dental clinic website that organises services, doctors, gallery, testimonials, and appointment booking into well-structured sections. Patients can select a treatment, choose a preferred doctor, pick a date and time, and confirm their booking, with a calendar invite download and WhatsApp enquiry option.',
    features:['Dental clinic homepage with brand identity and call to action','Eight treatment services: General Dentistry, Teeth Whitening, Dental Implants, Root Canal Treatment, Orthodontics, Braces and Clear Aligners, Cosmetic Dentistry, Paediatric Dentistry','Four specialist doctor profiles with qualifications and areas of expertise','Online appointment booking with treatment and doctor selection, date and time picker, and calendar invite download','Indicative treatment pricing guide','Filterable clinic and treatment gallery','Patient testimonials section','FAQ section covering common dental questions','WhatsApp enquiry integration','Responsive layout optimised for mobile and desktop'] },
 { slug:'school-erp-system', name:'School ERP', category:'School Management System', status, image:'/projects/school-erp.png', imgPos:'center', live:'https://school-erp-web-cyan.vercel.app',
   shots:[
     {src:'/projects/school-erp-landing.png',label:'Public EduSpark School portal & admissions'},
     {src:'/projects/school-erp-dashboard.png',label:'Admin executive dashboard overview'},
     {src:'/projects/school-erp-management.png',label:'Student directory & profile management'},
     {src:'/projects/school-erp-attendance.png',label:'Daily class attendance & CSV export'},
     {src:'/projects/school-erp-exams.png',label:'Examinations setup & marks management'},
     {src:'/projects/school-erp-fees.png',label:'Bulk fee assignment & payment receipts'},
   ],
   description:'A complete school ERP and campus portal featuring role-based Admin, Teacher, and Student portals, admissions, attendance tracking, exams, and fee management.',
   tech:['Deployed on Vercel'],
   overview:'A web-based School ERP platform for EduSpark School that pairs a public school admissions portal with a role-based administration workspace. Administrators, teachers, and students can sign in to manage admissions, student and staff directories, class attendance, exam results, announcements, and bulk fee assignments.',
   problem:'Schools often manage enquiries, admissions, attendance registers, exam marks, and tuition fees across disconnected spreadsheets and paper logs, causing administrative delays and limited visibility across departments.',
   solution:'A unified school management system that brings the public school website, admissions intake, and day-to-day academic, fee, and staff administration into one structured, role-based portal.',
   features:['Public campus portal with Academics, Facilities, Activities, Admission Application, and Enquiry forms','Role-based login portal supporting Admin, Teacher, and Student accounts','Admin Executive Dashboard tracking students, teachers, classes, attendance, fee collection, and exam averages','Admissions and Enquiries review workflows','Student and Teacher directories with class filtering, search, profile, edit, and add actions','Classes and Sections organization','Class-wise daily attendance marking with monthly report and CSV export','Examinations, Ranks and Results tracking','Bulk fee assignment by class, section, or individual student with payment recording and receipts','Teacher Tasks, Leave Requests, Announcements, and Reports modules'] },
 { slug:'servora-qr-restaurant-platform', name:'Servora', category:'Restaurant QR Ordering & Operations Platform', status, image:'/projects/servora.png', imgPos:'center', live:'https://servora-ten.vercel.app/',
   shots:[
     {src:'/projects/servora-landing.png',label:'Servora platform showcase & menu preview'},
     {src:'/projects/servora-table-qr.png',label:'Dining table QR check-in (T01–T20)'},
     {src:'/projects/servora-customer-interface.png',label:'Customer digital menu, table actions & cart'},
     {src:'/projects/servora-tamil-menu.png',label:'Bilingual Tamil ordering experience'},
     {src:'/projects/servora-order-tracking.png',label:'Real-time post-order progress tracking'},
   ],
   description:'A contactless dine-in QR ordering and restaurant operations platform with table selection, bilingual digital menus, live order tracking, and role-based kitchen and admin portals.',
   tech:['Deployed on Vercel'],
   overview:'Servora is a dine-in QR ordering and restaurant operations system designed to streamline table service without requiring guests to install an app. Diners scan or choose an active hall table, browse a searchable bilingual menu (English and Tamil), place orders with GST calculation, send table requests, and track kitchen status live.',
   problem:'Traditional dine-in workflows rely on manual menu distribution, repetitive order taking, unclear kitchen communication, and slow billing during peak dining hours.',
   solution:'A connected QR dining and restaurant operations platform combining instant table-level customer ordering with dedicated portals for kitchen display operations and floor administration.',
   features:['Interactive table QR check-in displaying 20 active hall tables (T01–T20) with availability and seating capacity','No-app, no-login dine-in flow with guest name, mobile number, and guest count entry','Bilingual digital menu supporting English and Tamil with dish search and category filters','Interactive order cart with automatic 5% GST calculation and item quantity controls','One-tap table service requests: Call waiter, Water, Extra plates, and Request bill','Real-time post-order progress stepper (Order Placed, Preparing, Ready, Served)','Customer portal login via OTP for order tracking and digital bills','Dedicated authentication portals for Admin / Employees, Kitchen Display System (KDS), and Staff Registration'] },
 { slug:'departmental-store-management', name:'Departmental Store Management', category:'Retail & Supermarket Operations System', status, image:'/projects/departmental-store.png', imgPos:'center', live:'https://departmental-store-sigma.vercel.app/dashboard',
   shots:[
     {src:'/projects/departmental-store-dashboard.png',label:'Executive store dashboard & sales trend'},
     {src:'/projects/departmental-store-pos.png',label:'POS billing terminal register #01'},
     {src:'/projects/departmental-store-products.png',label:'Product catalog, SKUs, GST & barcode labels'},
     {src:'/projects/departmental-store-inventory.png',label:'Inventory stock ledger & expiry alerts'},
     {src:'/projects/departmental-store-sales.png',label:'Sales transactions & invoice audit log'},
     {src:'/projects/departmental-store-finance.png',label:'Financial ledger & Profit & Loss statement'},
   ],
   description:'A supermarket and departmental store management platform featuring an executive dashboard, POS billing terminal, stock ledger, expiry radar, supplier tracking, and GST analytics.',
   tech:['Deployed on Vercel'],
   overview:'A retail operations and supermarket management system built for high-velocity grocery and departmental store workflows (demonstrated as Royal Mart). It integrates point-of-sale billing, batch-level stock valuation, expiry radar alerts, supplier management, customer loyalty tracking, and financial analytics in a single role-based dashboard.',
   problem:'Departmental stores handle hundreds of SKUs, rapid checkout queues, batch expiries, GST variations, and supplier restocking where manual tracking leads to stockouts, dead stock, and billing bottlenecks.',
   solution:'A multi-role retail operating engine providing dedicated workflows for Store Owners, Managers, Cashiers, Inventory Managers, and Accountants from checkout billing to profit and loss reporting.',
   features:['Role-based access with quick role switching for Store Owner, Store Manager, Cashier, Inventory Manager, and Accountant','Executive Store Dashboard with Sales Revenue, Gross Margin Profit, Stock Valuation, Low Stock Alerts, and 7-day Sales Velocity Trend','Expiry Radar alerts highlighting batches expiring within 30 days alongside Top Selling Products and Recent Invoices','POS Billing Terminal with barcode/SKU product lookup, customer loyalty points, flat bill discount, and CGST+SGST / IGST selection','Inventory Management and Stock Ledger with Stock Overview, Stock Movements, and filters for Low Stock, Out of Stock, and Expiring Soon','Per-batch stock actions for Adjust, Damage, and Transfer','Integrated store modules for Products, Purchases, Suppliers, Sales and Invoices, Customers, Employees, Finance and P&L, Smart Insights, and Reports'] },
 { slug:'attendance-timetable-management', name:'Attendance & Timetable Management', category:'Academic Scheduling & Attendance System', status:'In development / Deployment pending', image:'/projects/attendance-timetable.png', imgPos:'center', live:ATTENDANCE_TIMETABLE_URL,
   shots:[{src:'/projects/attendance-timetable.png',label:'Attendance & Timetable Management showcase'}],
   description:'An academic timetable scheduling and attendance tracking platform designed to organize weekly class schedules, faculty allocations, and attendance reports in one workspace.',
   tech:['Web Application (Deployment Pending)'],
   overview:'An academic scheduling and attendance management system planned to unify weekly timetable generation, faculty and classroom assignment, and daily student attendance tracking into a centralized portal. Deployment link will be added once published.',
   problem:'Educational institutions frequently spend significant administrative effort resolving timetable clashes across classes, rooms, and teachers while compiling manual daily attendance summaries.',
   solution:'A structured academic workspace combining visual weekly period grids with daily attendance capture and clear attendance reporting.',
   features:['Weekly class and period timetable management','Faculty and room allocation structure','Daily attendance recording workflow','Attendance summary and reporting views','Placeholder deployment configuration ready for final URL'] },
]

export const expertise = [
 ['Code2','Software Engineering','Building scalable web applications, backend systems, APIs, and custom software solutions.',['Web applications','Backend systems','APIs','Custom software']],
 ['PenTool','UI/UX & Product Design','Creating intuitive interfaces and user experiences that make digital products simple and engaging.',['Interface design','User experience','Product design']],
 ['Cloud','Cloud & Infrastructure','Providing reliable deployment, cloud infrastructure, hosting, and scalable application environments.',['Deployment','Cloud infrastructure','Hosting','Scalable environments']],
 ['LifeBuoy','Quality & Technical Support','Ensuring application reliability through testing, maintenance, troubleshooting, and continuous improvements.',['Testing','Maintenance','Troubleshooting','Continuous improvement']],
]
