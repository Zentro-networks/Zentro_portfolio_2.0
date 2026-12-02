import { z } from 'zod';

// ============================================================================
// ZENTRO NETWORKS 2.0 — SHARED DOMAIN SCHEMAS & VALIDATION
// ============================================================================

export const RoleSlugSchema = z.enum([
  'super_admin',
  'editor',
  'publisher',
  'lead_manager',
  'custom',
]);
export type RoleSlug = z.infer<typeof RoleSlugSchema>;

export const PermissionKeySchema = z.enum([
  'view',
  'create',
  'edit',
  'delete',
  'review',
  'publish',
  'restore',
  'export',
  'manage_users',
  'manage_settings',
]);
export type PermissionKey = z.infer<typeof PermissionKeySchema>;

export const PublishStatusSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'scheduled',
  'published',
  'archived',
]);
export type PublishStatus = z.infer<typeof PublishStatusSchema>;

export const DeviceTypeSchema = z.enum(['desktop', 'tablet', 'mobile']);
export type DeviceType = z.infer<typeof DeviceTypeSchema>;

export const AnimationConfigSchema = z.object({
  preset: z
    .enum([
      'none',
      'fade',
      'slide',
      'scale',
      'rotate',
      'reveal',
      'stagger',
      'parallax',
      'floating',
      'text-reveal',
      'scroll-trigger',
      'counter',
      'animated-connector',
      'magnetic',
      'tilt-3d',
      'perspective',
    ])
    .default('fade'),
  durationMs: z.number().min(0).max(5000).default(450),
  delayMs: z.number().min(0).max(3000).default(0),
  easing: z.string().default('cubic-bezier(0.16, 1, 0.3, 1)'),
  direction: z.enum(['up', 'down', 'left', 'right', 'none']).default('up'),
  trigger: z.enum(['onLoad', 'onScroll', 'onHover', 'continuous']).default('onScroll'),
  intensity: z.number().min(0).max(100).default(50),
  repeat: z.boolean().default(false),
  staggerIntervalMs: z.number().min(0).max(500).default(80),
  reducedMotionFallback: z.enum(['instant', 'fade', 'static']).default('fade'),
});
export type AnimationConfig = z.infer<typeof AnimationConfigSchema>;

export const ThreeDConfigSchema = z.object({
  enabled: z.boolean().default(false),
  sceneType: z
    .enum(['network-hero', 'tech-ecosystem', 'device-mockup', 'architecture-layer', 'emblem-3d'])
    .default('device-mockup'),
  deviceFrame: z.enum(['laptop', 'tablet', 'mobile', 'floating-cards', 'none']).default('laptop'),
  autoRotate: z.boolean().default(true),
  rotationSpeed: z.number().min(0).max(5).default(0.5),
  floatingEffect: z.boolean().default(true),
  cursorInteraction: z.boolean().default(true),
  lightingIntensity: z.number().min(0.1).max(3).default(1.2),
  backgroundColor: z.string().default('#040C0D'),
  staticFallbackImage: z.string().optional(),
  mobileEnabled: z.boolean().default(false),
});
export type ThreeDConfig = z.infer<typeof ThreeDConfigSchema>;

export const ResponsiveOverrideSchema = z.object({
  hidden: z.boolean().optional(),
  columns: z.number().min(1).max(12).optional(),
  paddingY: z.enum(['none', 'sm', 'md', 'lg', 'xl']).optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
});

export const ComponentInstanceSchema = z.object({
  id: z.string(),
  category: z.string(),
  templateId: z.string(),
  name: z.string(),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  props: z.record(z.string(), z.any()).default({}),
  style: z
    .object({
      theme: z.enum(['dark', 'light', 'teal', 'glass']).default('dark'),
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      borderRadius: z.enum(['none', 'sm', 'md', 'lg', 'xl', 'full']).default('md'),
      paddingY: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('lg'),
      shadow: z.enum(['none', 'sm', 'md', 'lg', 'glow']).default('none'),
    })
    .prefault({}),
  animation: AnimationConfigSchema.prefault({}),
  threeD: ThreeDConfigSchema.prefault({}),
  responsive: z
    .object({
      desktop: ResponsiveOverrideSchema.optional(),
      tablet: ResponsiveOverrideSchema.optional(),
      mobile: ResponsiveOverrideSchema.optional(),
    })
    .default({}),
});
export type ComponentInstance = z.infer<typeof ComponentInstanceSchema>;

export const PageSectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  order: z.number().int().min(0),
  components: z.array(ComponentInstanceSchema).default([]),
});
export type PageSection = z.infer<typeof PageSectionSchema>;

export const PageContentSchema = z.object({
  sections: z.array(PageSectionSchema).default([]),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      canonicalUrl: z.string().optional(),
      ogImage: z.string().optional(),
      noIndex: z.boolean().default(false),
    })
    .prefault({}),
});
export type PageContent = z.infer<typeof PageContentSchema>;

export const EnquiryPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{6,}$/, 'Enter a valid phone number.')
    .max(30)
    .optional()
    .or(z.literal('')),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  service: z.string().trim().min(1, 'Select a service.').max(120),
  budget: z.string().trim().max(60).optional().or(z.literal('')),
  message: z.string().trim().min(20, 'Describe your project in at least 20 characters.').max(5000),
  enquiryType: z
    .enum(['general', 'product', 'project', 'service', 'demo'])
    .default('general'),
  relatedSlug: z.string().max(120).optional(),
  preferredDate: z.string().max(40).optional(),
  preferredTime: z.string().max(40).optional(),
  isPreviewTest: z.boolean().optional(),
});
export type EnquiryPayload = z.infer<typeof EnquiryPayloadSchema>;

export const CustomFieldTypeSchema = z.enum([
  'short_text',
  'long_text',
  'rich_text',
  'number',
  'currency',
  'percentage',
  'boolean',
  'date',
  'url',
  'email',
  'image',
  'video',
  'document',
  'dropdown',
  'multi_select',
  'repeatable_list',
  'key_value_table',
  'content_relationship',
  'icon_selector',
  'colour_selector',
]);
export type CustomFieldType = z.infer<typeof CustomFieldTypeSchema>;

export const FlowchartNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  shape: z.enum(['rectangle', 'rounded', 'diamond', 'circle', 'pill']).default('rounded'),
  color: z.string().default('#087F7B'),
  icon: z.string().optional(),
  x: z.number(),
  y: z.number(),
});

export const FlowchartEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  animated: z.boolean().default(true),
});

export const RESERVED_PUBLIC_SLUGS = new Set([
  'about',
  'services',
  'products',
  'projects',
  'expertise',
  'team',
  'contact',
  'demo-theatre',
  'architecture',
  'search',
  'privacy-policy',
  'terms',
  'legal',
  'offline',
  '404',
  'api',
  'admin',
]);
