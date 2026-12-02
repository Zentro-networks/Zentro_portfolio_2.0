import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { queryAll, queryOne, execute } from '../db/pg.js';
import { requireAuth, requirePermission, writeAuditLog } from '../middleware/auth.js';

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

export const reportsRouter = Router();
reportsRouter.use(requireAuth);

export const REPORT_TYPES = [
  { id: 'overall-portfolio', label: 'Overall Portfolio Performance' },
  { id: 'website-traffic', label: 'Website Traffic Analytics' },
  { id: 'period-analytics', label: 'Daily / Weekly / Monthly / Annual Analytics' },
  { id: 'page-performance', label: 'Page-wise Performance' },
  { id: 'device-analytics', label: 'Device-wise Analytics' },
  { id: 'product-performance', label: 'Product Performance' },
  { id: 'demo-engagement', label: 'Product Demonstration Engagement' },
  { id: 'project-performance', label: 'Project Performance' },
  { id: 'client-enquiries', label: 'Client Enquiries' },
  { id: 'demo-requests', label: 'Demo Requests' },
  { id: 'crm-pipeline', label: 'CRM Pipeline & Lead Conversion' },
  { id: 'services-enquiry', label: 'Services Enquiry Performance' },
  { id: 'pwa-analytics', label: 'PWA Installation Analytics' },
  { id: 'admin-activity', label: 'Admin Activity' },
  { id: 'security-audit', label: 'Security & Audit Logs' },
  { id: 'publishing-history', label: 'Content Publishing History' },
  { id: 'management-summary', label: 'Complete Management Summary' },
] as const;

// Prevent CSV/Excel formula injection (OWASP recommendation)
function sanitizeExcelCell(val: unknown): string | number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) return `'${s}`;
  return s;
}

function buildDateFilter(range: string, from?: string, to?: string, col = 'created_at'): { sql: string; label: string } {
  switch (range) {
    case 'today':
      return { sql: `(${col}::timestamptz)::date = CURRENT_DATE`, label: 'Today' };
    case 'yesterday':
      return { sql: `(${col}::timestamptz)::date = CURRENT_DATE - INTERVAL '1 day'`, label: 'Yesterday' };
    case '7d':
      return { sql: `(${col}::timestamptz) >= NOW() - INTERVAL '7 days'`, label: 'Last 7 Days' };
    case '30d':
      return { sql: `(${col}::timestamptz) >= NOW() - INTERVAL '30 days'`, label: 'Last 30 Days' };
    case 'this_month':
      return { sql: `to_char(${col}::timestamptz, 'YYYY-MM') = to_char(CURRENT_DATE, 'YYYY-MM')`, label: 'This Month' };
    case 'last_month':
      return { sql: `to_char(${col}::timestamptz, 'YYYY-MM') = to_char(CURRENT_DATE - INTERVAL '1 month', 'YYYY-MM')`, label: 'Last Month' };
    case 'this_year':
      return { sql: `to_char(${col}::timestamptz, 'YYYY') = to_char(CURRENT_DATE, 'YYYY')`, label: 'This Year' };
    case 'custom':
      if (from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
        return { sql: `(${col}::timestamptz)::date BETWEEN '${from}' AND '${to}'`, label: `${from} to ${to}` };
      }
      return { sql: '1=1', label: 'All Time' };
    default:
      return { sql: '1=1', label: 'All Time' };
  }
}

async function buildReportDataset(query: Record<string, any>, canViewClientPii: boolean) {
  const range = String(query.range || '30d');
  const includeTests = String(query.includeTests || '0') === '1';
  const deviceFilter = String(query.device || 'all');
  const statusFilter = String(query.enquiryStatus || 'all');
  const from = String(query.from || '');
  const to = String(query.to || '');

  const evDate = buildDateFilter(range, from, to, 'created_at');
  const evAliasDate = buildDateFilter(range, from, to, 'a.created_at');
  const testCond = includeTests ? '1=1' : 'COALESCE(is_test, 0) = 0';
  const aTestCond = includeTests ? '1=1' : 'COALESCE(a.is_test, 0) = 0';
  const eTestCond = includeTests ? '1=1' : 'COALESCE(e.is_test, 0) = 0';
  const devCond = deviceFilter !== 'all' ? `device_category = '${deviceFilter.replace(/[^a-z]/gi, '')}'` : '1=1';
  const aDevCond = deviceFilter !== 'all' ? `a.device_category = '${deviceFilter.replace(/[^a-z]/gi, '')}'` : '1=1';
  const evWhere = `${evDate.sql} AND ${testCond} AND ${devCond}`;
  const aEvWhere = `${evAliasDate.sql} AND ${aTestCond} AND ${aDevCond}`;

  const enqWhereParts = [evDate.sql, 'COALESCE(is_deleted, 0) = 0', testCond];
  if (statusFilter !== 'all') {
    enqWhereParts.push(`lead_status = '${statusFilter.replace(/[^a-zA-Z ]/g, '')}'`);
  }
  const enqWhere = enqWhereParts.join(' AND ');

  const [
    pvRow,
    sessRow,
    visRow,
    pwaRow,
    demoRow,
    enquiriesRaw,
    dailyTrend,
    topPages,
    deviceBreakdown,
    productPerf,
    projectPerf,
    crmPipeline,
    servicesEnq,
    auditLogs,
    publishingHistory,
    rawEvents,
  ] = await Promise.all([
    queryOne<any>(`SELECT COUNT(*)::int as c FROM analytics_events WHERE event_type = 'page_view' AND ${evWhere}`),
    queryOne<any>(`SELECT COUNT(DISTINCT COALESCE(session_id, id))::int as c FROM analytics_events WHERE event_type = 'page_view' AND ${evWhere}`),
    queryOne<any>(`SELECT COUNT(DISTINCT COALESCE(session_id, COALESCE(device_category,'') || '_' || path, id))::int as c FROM analytics_events WHERE event_type = 'page_view' AND ${evWhere}`),
    queryOne<any>(`SELECT COUNT(*)::int as c FROM analytics_events WHERE event_type = 'pwa_install' AND ${evWhere}`),
    queryOne<any>(`SELECT COUNT(*)::int as c FROM analytics_events WHERE event_type = 'demo_play' AND ${evWhere}`),
    queryAll<any>(`SELECT * FROM enquiries WHERE ${enqWhere} ORDER BY created_at DESC LIMIT 2000`),
    queryAll<any>(
      `SELECT (created_at::timestamptz)::date::text as day,
              SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END)::int as "pageViews",
              COUNT(DISTINCT COALESCE(session_id, id))::int as sessions
       FROM analytics_events WHERE ${evWhere} GROUP BY (created_at::timestamptz)::date ORDER BY day ASC LIMIT 90`
    ),
    queryAll<any>(`SELECT path, COUNT(*)::int as views, COUNT(DISTINCT COALESCE(session_id, id))::int as sessions FROM analytics_events WHERE event_type = 'page_view' AND ${evWhere} GROUP BY path ORDER BY views DESC LIMIT 30`),
    queryAll<any>(`SELECT COALESCE(device_category, 'desktop') as device, COUNT(*)::int as count FROM analytics_events WHERE event_type = 'page_view' AND ${evWhere} GROUP BY device_category ORDER BY count DESC`),
    queryAll<any>(
      `SELECT p.name, p.slug, p.category,
              (SELECT COUNT(*)::int FROM analytics_events a WHERE a.event_type = 'page_view' AND (a.entity_slug = p.slug OR a.path LIKE '%' || p.slug || '%') AND ${aEvWhere}) as views,
              (SELECT COUNT(*)::int FROM analytics_events a WHERE a.event_type = 'demo_play' AND (a.entity_slug = p.slug OR a.path LIKE '%' || p.slug || '%') AND ${aEvWhere}) as demos,
              (SELECT COUNT(*)::int FROM enquiries e WHERE e.related_slug = p.slug AND COALESCE(e.is_deleted, 0) = 0 AND ${eTestCond}) as enquiries
       FROM products p WHERE p.is_deleted = 0 ORDER BY views DESC`
    ),
    queryAll<any>(
      `SELECT pr.name, pr.slug, pr.category, pr.status_label as status,
              (SELECT COUNT(*)::int FROM analytics_events a WHERE a.event_type = 'page_view' AND (a.entity_slug = pr.slug OR a.path LIKE '%' || pr.slug || '%') AND ${aEvWhere}) as views,
              (SELECT COUNT(*)::int FROM enquiries e WHERE e.related_slug = pr.slug AND COALESCE(e.is_deleted, 0) = 0 AND ${eTestCond}) as enquiries
       FROM projects pr WHERE pr.is_deleted = 0 ORDER BY views DESC`
    ),
    queryAll<any>(`SELECT lead_status as stage, COUNT(*)::int as count FROM enquiries WHERE COALESCE(is_deleted, 0) = 0 AND ${testCond} GROUP BY lead_status ORDER BY count DESC`),
    queryAll<any>(`SELECT service, COUNT(*)::int as count FROM enquiries WHERE COALESCE(is_deleted, 0) = 0 AND ${testCond} GROUP BY service ORDER BY count DESC`),
    queryAll<any>(`SELECT created_at, actor_email, action, entity_type, entity_id FROM audit_logs ORDER BY created_at DESC LIMIT 200`),
    queryAll<any>(`SELECT v.created_at, p.title as "pageTitle", p.slug, v.version_number, v.status, v.created_by FROM page_revisions v LEFT JOIN pages p ON p.id = v.page_id ORDER BY v.created_at DESC LIMIT 100`),
    queryAll<any>(`SELECT created_at, event_type, path, device_category, session_id FROM analytics_events WHERE ${evWhere} ORDER BY created_at DESC LIMIT 500`),
  ]);

  const totalPageViews = pvRow?.c || 0;
  const uniqueSessions = sessRow?.c || 0;
  const uniqueVisitors = visRow?.c || 0;
  const pwaInstalls = pwaRow?.c || 0;
  const demoStarts = demoRow?.c || 0;

  const enquiries = enquiriesRaw.map((e) => ({
    id: e.id,
    type: e.enquiry_type,
    relatedSlug: e.related_slug || '-',
    name: e.name,
    email: canViewClientPii ? e.email : '***@protected',
    phone: canViewClientPii ? (e.phone || '-') : 'Protected',
    company: e.company || '-',
    service: e.service,
    stage: e.lead_status,
    sourcePage: e.source_page || '/contact',
    createdAt: e.created_at,
  }));

  return {
    periodLabel: evDate.label,
    kpis: {
      totalPageViews,
      uniqueSessions,
      uniqueVisitors,
      totalEnquiries: enquiries.length,
      demoRequests: enquiries.filter((e) => e.type === 'demo').length,
      demoStarts,
      pwaInstalls,
      conversionRate: uniqueSessions > 0 ? `${((enquiries.length / uniqueSessions) * 100).toFixed(2)}%` : '0.00%',
    },
    dailyTrend,
    topPages,
    deviceBreakdown,
    productPerf,
    projectPerf,
    enquiries,
    demoRequests: enquiries.filter((e) => e.type === 'demo'),
    crmPipeline,
    servicesEnq,
    auditLogs,
    publishingHistory,
    rawEvents,
  };
}

reportsRouter.get('/meta', async (_req, res) => {
  const history = await queryAll(`SELECT * FROM report_history ORDER BY created_at DESC LIMIT 40`);
  res.json({ ok: true, reportTypes: REPORT_TYPES, history });
});

reportsRouter.get('/preview', async (req, res) => {
  const canViewPii = (req.user!.roles || []).some((r) => ['super_admin', 'lead_manager'].includes(r));
  const data = await buildReportDataset(req.query, canViewPii);
  res.json({ ok: true, data });
});

reportsRouter.post('/generate/xlsx', requirePermission('export'), async (req, res) => {
  const { reportType = 'management-summary', filters = {}, includeSections = {} } = req.body || {};
  const canViewPii = (req.user!.roles || []).some((r) => ['super_admin', 'lead_manager'].includes(r));
  const data = await buildReportDataset(filters, canViewPii);
  const reportId = newId('RPT');
  const title = REPORT_TYPES.find((r) => r.id === reportType)?.label || 'ZENTRO Portfolio Report';

  const wb = new ExcelJS.Workbook();
  wb.creator = 'ZENTRO NETWORKS 2.0';
  wb.created = new Date();

  const styleSheet = (ws: ExcelJS.Worksheet, headers: string[], rows: any[][]) => {
    const headerRow = ws.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF087F7B' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
    });
    headerRow.height = 24;
    for (const r of rows) {
      ws.addRow(r.map(sanitizeExcelCell));
    }
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    if (headers.length > 0 && rows.length > 0) {
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: headers.length } };
    }
    ws.columns.forEach((col) => {
      let maxLen = 14;
      col.eachCell?.({ includeEmpty: true }, (cell) => {
        const len = String(cell.value ?? '').length;
        if (len + 3 > maxLen) maxLen = Math.min(48, len + 3);
      });
      col.width = maxLen;
    });
  };

  // 1. Executive Summary
  const execWs = wb.addWorksheet('Executive Summary');
  styleSheet(
    execWs,
    ['Metric', 'Value', 'Period', 'Report ID'],
    [
      ['Report Title', title, data.periodLabel, reportId],
      ['Generated By', req.user!.email, data.periodLabel, reportId],
      ['Total Page Views', data.kpis.totalPageViews, data.periodLabel, reportId],
      ['Unique Sessions', data.kpis.uniqueSessions, data.periodLabel, reportId],
      ['Unique Visitors', data.kpis.uniqueVisitors, data.periodLabel, reportId],
      ['Client Enquiries', data.kpis.totalEnquiries, data.periodLabel, reportId],
      ['Demo Requests', data.kpis.demoRequests, data.periodLabel, reportId],
      ['Demo Theatre Starts', data.kpis.demoStarts, data.periodLabel, reportId],
      ['PWA Installs', data.kpis.pwaInstalls, data.periodLabel, reportId],
      ['Session-to-Enquiry Conversion', data.kpis.conversionRate, data.periodLabel, reportId],
    ]
  );

  // 2. Website Analytics
  if (includeSections.website !== false) {
    const ws = wb.addWorksheet('Website Analytics');
    const rows = data.dailyTrend.map((d) => [d.day, d.pageViews, d.sessions]);
    if (rows.length > 0) rows.push(['TOTAL', { formula: `SUM(B2:B${rows.length + 1})` }, { formula: `SUM(C2:C${rows.length + 1})` }] as any);
    styleSheet(ws, ['Date', 'Page Views', 'Unique Sessions'], rows);
    const pagesWs = wb.addWorksheet('Page Performance');
    styleSheet(pagesWs, ['Page Path', 'Page Views', 'Unique Sessions'], data.topPages.map((p) => [p.path, p.views, p.sessions]));
  }

  // 3. Product Analytics
  if (includeSections.products !== false) {
    const ws = wb.addWorksheet('Product Analytics');
    styleSheet(ws, ['Product Name', 'Slug', 'Category', 'Page Views', 'Demo Plays', 'Enquiries'], data.productPerf.map((p) => [p.name, p.slug, p.category, p.views, p.demos, p.enquiries]));
  }

  // 4. Project Analytics
  if (includeSections.projects !== false) {
    const ws = wb.addWorksheet('Project Analytics');
    styleSheet(ws, ['Project Name', 'Slug', 'Category', 'Status', 'Page Views', 'Enquiries'], data.projectPerf.map((p) => [p.name, p.slug, p.category, p.status, p.views, p.enquiries]));
  }

  // 5. Client Enquiries & Demo Requests
  if (includeSections.enquiries !== false) {
    const ws = wb.addWorksheet('Client Enquiries');
    styleSheet(ws, ['ID', 'Type', 'Name', 'Email', 'Phone', 'Company', 'Service / Product', 'Stage', 'Source Page', 'Created At'], data.enquiries.map((e) => [e.id, e.type, e.name, e.email, e.phone, e.company, e.service, e.stage, e.sourcePage, e.createdAt]));
    const demoWs = wb.addWorksheet('Demo Requests');
    styleSheet(demoWs, ['ID', 'Name', 'Email', 'Company', 'Product', 'Stage', 'Created At'], data.demoRequests.map((e) => [e.id, e.name, e.email, e.company, e.relatedSlug, e.stage, e.createdAt]));
  }

  // 6. CRM Pipeline
  if (includeSections.crm !== false) {
    const ws = wb.addWorksheet('CRM Pipeline');
    styleSheet(ws, ['Pipeline Stage', 'Lead Count'], data.crmPipeline.map((c) => [c.stage, c.count]));
  }

  // 7. Device Analytics
  if (includeSections.devices !== false) {
    const ws = wb.addWorksheet('Device Analytics');
    styleSheet(ws, ['Device Category', 'Page Views'], data.deviceBreakdown.map((d) => [d.device, d.count]));
  }

  // 8. Admin Activity & Raw Data
  if (includeSections.admin !== false) {
    const ws = wb.addWorksheet('Admin Activity');
    styleSheet(ws, ['Timestamp', 'Actor', 'Action', 'Entity Type', 'Entity ID'], data.auditLogs.map((a) => [a.created_at, a.actor_email || 'system', a.action, a.entity_type, a.entity_id || '-']));
  }
  const rawWs = wb.addWorksheet('Raw Data');
  styleSheet(rawWs, ['Timestamp', 'Event Type', 'Path', 'Device', 'Session ID'], data.rawEvents.map((r) => [r.created_at, r.event_type, r.path, r.device_category, r.session_id || '-']));

  const totalRows = data.enquiries.length + data.dailyTrend.length + data.productPerf.length + data.projectPerf.length;
  await execute(
    `INSERT INTO report_history (id, report_type, format, filters_json, generated_by, row_count) VALUES (?, ?, 'xlsx', ?, ?, ?)`,
    [reportId, reportType, JSON.stringify(filters), req.user!.email, totalRows]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'report_exported_xlsx', entityType: 'report', entityId: reportId, details: { reportType } });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="ZENTRO_${reportType}_${reportId}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
});

reportsRouter.post('/generate/pdf', requirePermission('export'), async (req, res) => {
  const { reportType = 'management-summary', orientation = 'portrait', filters = {} } = req.body || {};
  const canViewPii = (req.user!.roles || []).some((r) => ['super_admin', 'lead_manager'].includes(r));
  const data = await buildReportDataset(filters, canViewPii);
  const reportId = newId('RPT');
  const title = REPORT_TYPES.find((r) => r.id === reportType)?.label || 'ZENTRO Portfolio Report';

  const doc = new PDFDocument({
    size: 'A4',
    layout: orientation === 'landscape' ? 'landscape' : 'portrait',
    margin: 42,
    bufferPages: true,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="ZENTRO_${reportType}_${reportId}.pdf"`);
  doc.pipe(res);

  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const currentDir =
    typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
  const candidateLogos = [
    path.resolve(currentDir, '../../assets/zentro-logo.png'),
    path.resolve(process.cwd(), 'assets/zentro-logo.png'),
    path.resolve(process.cwd(), 'apps/api/assets/zentro-logo.png'),
    path.resolve(process.cwd(), '../public/public/logos/zentro_logo_1.png'),
  ];
  const logoPath = candidateLogos.find((p) => fs.existsSync(p));

  // Branded Header Banner
  doc.rect(doc.page.margins.left, 32, pageWidth, 64).fill('#040C0D');
  let titleOffsetX = 16;
  if (logoPath) {
    try {
      doc.image(logoPath, doc.page.margins.left + 12, 46, { height: 34 });
      titleOffsetX = 132;
    } catch {
      // Fallback text logo below
    }
  }
  doc.fillColor('#00A99D').fontSize(8.5).text('ZENTRO NETWORKS · CONNECT. CREATE. CONQUER.', doc.page.margins.left + titleOffsetX, 42);
  doc.fillColor('#FFFFFF').fontSize(14).text(title, doc.page.margins.left + titleOffsetX, 56, { width: pageWidth - titleOffsetX - 165 });
  doc.fillColor('#9FAEAD').fontSize(7.5).text(`Report ID: ${reportId}\nPeriod: ${data.periodLabel}\nGenerated: ${new Date().toLocaleString()}`, doc.page.margins.left + pageWidth - 165, 42, { width: 153, align: 'right' });

  doc.y = 112;
  doc.fillColor('#172524').fontSize(11).text('Executive KPI Summary', { underline: false });
  doc.moveDown(0.4);

  const kpiItems = [
    ['Page Views', String(data.kpis.totalPageViews)],
    ['Unique Sessions', String(data.kpis.uniqueSessions)],
    ['Unique Visitors', String(data.kpis.uniqueVisitors)],
    ['Enquiries', String(data.kpis.totalEnquiries)],
    ['Demo Plays', String(data.kpis.demoStarts)],
    ['Conversion', data.kpis.conversionRate],
  ];
  const boxW = (pageWidth - 25) / 6;
  const startY = doc.y;
  kpiItems.forEach(([k, v], idx) => {
    const x = doc.page.margins.left + idx * (boxW + 5);
    doc.rect(x, startY, boxW, 44).fillAndStroke('#F4F7F3', '#D6E6E4');
    doc.fillColor('#778581').fontSize(7.5).text(k.toUpperCase(), x + 6, startY + 7, { width: boxW - 12 });
    doc.fillColor('#087F7B').fontSize(12).text(v, x + 6, startY + 21, { width: boxW - 12 });
  });
  doc.y = startY + 58;

  // Device Distribution Visual Bar Chart
  if (data.deviceBreakdown.length > 0) {
    doc.fillColor('#172524').fontSize(11).text('Device Distribution', doc.page.margins.left, doc.y);
    doc.moveDown(0.3);
    const maxDev = Math.max(...data.deviceBreakdown.map((d) => d.count), 1);
    data.deviceBreakdown.forEach((d) => {
      const y = doc.y;
      const barW = Math.max(8, Math.round((d.count / maxDev) * (pageWidth - 140)));
      doc.fillColor('#172524').fontSize(8.5).text(String(d.device).toUpperCase(), doc.page.margins.left, y + 2, { width: 80 });
      doc.rect(doc.page.margins.left + 85, y + 2, barW, 10).fill('#087F7B');
      doc.fillColor('#526160').fontSize(8.5).text(String(d.count), doc.page.margins.left + 92 + barW, y + 2);
      doc.y = y + 16;
    });
    doc.moveDown(0.5);
  }

  // Helper for paginated table with repeated headers
  const drawTable = (sectionTitle: string, headers: string[], colWidths: number[], rows: string[][]) => {
    if (doc.y > doc.page.height - 110) doc.addPage();
    doc.fillColor('#172524').fontSize(11).text(sectionTitle, doc.page.margins.left, doc.y);
    doc.moveDown(0.3);

    const drawHeader = () => {
      const hy = doc.y;
      doc.rect(doc.page.margins.left, hy, pageWidth, 20).fill('#087F7B');
      let cx = doc.page.margins.left + 5;
      headers.forEach((h, i) => {
        doc.fillColor('#FFFFFF').fontSize(8).text(h, cx, hy + 6, { width: colWidths[i] - 8, ellipsis: true });
        cx += colWidths[i];
      });
      doc.y = hy + 22;
    };
    drawHeader();

    rows.slice(0, 60).forEach((r, rIdx) => {
      if (doc.y > doc.page.height - 68) {
        doc.addPage();
        drawHeader();
      }
      const ry = doc.y;
      if (rIdx % 2 === 1) doc.rect(doc.page.margins.left, ry - 1, pageWidth, 17).fill('#F4F7F3');
      let cx = doc.page.margins.left + 5;
      r.forEach((cell, i) => {
        doc.fillColor('#172524').fontSize(8).text(String(cell ?? ''), cx, ry + 3, { width: colWidths[i] - 8, ellipsis: true });
        cx += colWidths[i];
      });
      doc.y = ry + 17;
    });
    doc.moveDown(0.7);
  };

  drawTable(
    'Product Performance',
    ['Product', 'Category', 'Views', 'Demos', 'Enquiries'],
    [pageWidth * 0.34, pageWidth * 0.24, pageWidth * 0.14, pageWidth * 0.14, pageWidth * 0.14],
    data.productPerf.map((p) => [p.name, p.category, String(p.views), String(p.demos), String(p.enquiries)])
  );

  drawTable(
    'Project Performance',
    ['Project', 'Category', 'Views', 'Enquiries'],
    [pageWidth * 0.4, pageWidth * 0.3, pageWidth * 0.15, pageWidth * 0.15],
    data.projectPerf.map((p) => [p.name, p.category, String(p.views), String(p.enquiries)])
  );

  drawTable(
    'Recent Client Enquiries & CRM Pipeline',
    ['Visitor', 'Service / Product', 'Stage', 'Source', 'Date'],
    [pageWidth * 0.22, pageWidth * 0.28, pageWidth * 0.18, pageWidth * 0.16, pageWidth * 0.16],
    data.enquiries.map((e) => [e.name, e.service, e.stage, e.sourcePage, String(e.createdAt).slice(0, 10)])
  );

  // Page Numbers & Confidentiality Footer across all buffered pages
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    doc.fillColor('#778581').fontSize(7.5).text(
      `Confidential — ZENTRO NETWORKS · Generated by ${req.user!.email}   |   Page ${i + 1} of ${range.count}`,
      doc.page.margins.left,
      doc.page.height - 32,
      { width: pageWidth, align: 'center' }
    );
  }

  await execute(
    `INSERT INTO report_history (id, report_type, format, filters_json, generated_by, row_count) VALUES (?, ?, 'pdf', ?, ?, ?)`,
    [reportId, reportType, JSON.stringify(filters), req.user!.email, data.enquiries.length + data.productPerf.length]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'report_exported_pdf', entityType: 'report', entityId: reportId, details: { reportType } });

  doc.end();
});
