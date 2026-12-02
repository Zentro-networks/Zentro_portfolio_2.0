import { describe, expect, it } from 'vitest';
import { COMPONENT_TEMPLATES, TEMPLATE_CATEGORIES, getTemplatesByCategory } from '../../packages/templates/src/index';
import { isSafeUrl, sanitizeRichHtml, slugify, computeContentHash } from '../../packages/utilities/src/index';
import { EnquiryPayloadSchema, RESERVED_PUBLIC_SLUGS } from '../../packages/schemas/src/index';

describe('ZENTRO NETWORKS 2.0 Core Verification', () => {
  it('provides exactly 25 template categories and 148 variations', () => {
    expect(TEMPLATE_CATEGORIES.length).toBe(25);
    expect(COMPONENT_TEMPLATES.length).toBe(148);
    const flowcharts = getTemplatesByCategory('flowcharts');
    expect(flowcharts.length).toBe(8);
    expect(flowcharts.every((t) => t.category === 'flowcharts')).toBe(true);
  });

  it('validates safe URLs and blocks XSS vectors', () => {
    expect(isSafeUrl('/products/zentro-buildmart')).toBe(true);
    expect(isSafeUrl('https://zentro-buildmart-five.vercel.app/')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);

    const cleaned = sanitizeRichHtml('<p onclick="alert(1)">Hello</p><script>evil()</script>');
    expect(cleaned).not.toContain('<script');
    expect(cleaned).not.toContain('onclick');
  });

  it('validates 7-field enquiry schema and blocks reserved slugs', () => {
    expect(RESERVED_PUBLIC_SLUGS.has('admin')).toBe(true);
    expect(RESERVED_PUBLIC_SLUGS.has('products')).toBe(true);
    expect(slugify('ZENTRO BUILDMART 2.0')).toBe('zentro-buildmart-2-0');

    const bad = EnquiryPayloadSchema.safeParse({ name: 'A', email: 'bad', service: '', message: 'short' });
    expect(bad.success).toBe(false);

    const good = EnquiryPayloadSchema.safeParse({
      name: 'Arun Kumar',
      email: 'arun@example.com',
      phone: '+91 98765 43210',
      company: 'Apex Tiles',
      service: 'ZENTRO BUILDMART',
      budget: '₹2L',
      message: 'We want to deploy ZENTRO BUILDMART across two tile showrooms in Chennai.',
    });
    expect(good.success).toBe(true);
  });

  it('computes deterministic content hashes for revision approval invalidation', () => {
    const h1 = computeContentHash({ headline: 'Original' });
    const h2 = computeContentHash({ headline: 'Modified' });
    expect(h1).not.toBe(h2);
    expect(h1).toBe(computeContentHash({ headline: 'Original' }));
  });
});
