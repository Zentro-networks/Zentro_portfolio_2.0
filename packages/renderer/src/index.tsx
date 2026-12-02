import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cloud,
  Compass,
  Download,
  ExternalLink,
  Globe,
  Layers,
  LifeBuoy,
  PenTool,
  Play,
  Smartphone,
  Workflow,
} from 'lucide-react';
import type { ComponentInstance, PageContent, PageSection } from '@zentro/schemas';
import { ZentroLogo } from '@zentro/ui';
import { DeviceMockupFrame } from '@zentro/three-d';
import { sanitizeUrl, sanitizeRichHtml } from '@zentro/utilities';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Code2,
  Globe,
  Smartphone,
  PenTool,
  Cloud,
  Compass,
  LifeBuoy,
  Workflow,
  Layers,
  CheckCircle2,
};

// Consistent global content frame aligned across header, hero, sections, and footer
export const GLOBAL_FRAME_CLASS = 'max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12';

export interface SharedDataContext {
  products?: any[];
  projects?: any[];
  services?: any[];
  technologies?: any[];
  company?: any;
  onNavigate?: (href: string) => void;
}

export interface PageRendererProps {
  content: PageContent;
  data?: SharedDataContext;
  viewport?: 'desktop' | 'tablet' | 'mobile';
  selectedComponentId?: string | null;
  onSelectComponent?: (componentId: string) => void;
  isPreview?: boolean;
}

export const PageRenderer: React.FC<PageRendererProps> = ({
  content,
  data = {},
  viewport = 'desktop',
  selectedComponentId,
  onSelectComponent,
}) => {
  const sections = (content?.sections || []).filter((s) => s.visible !== false);

  return (
    <div className="w-full">
      {sections
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((section: PageSection) => (
          <div key={section.id} data-section-id={section.id}>
            {(section.components || [])
              .filter((c) => {
                if (c.visible === false) return false;
                const ov = c.responsive?.[viewport];
                return !ov?.hidden;
              })
              .map((comp) => {
                const isSelected = selectedComponentId === comp.id;
                return (
                  <div
                    key={comp.id}
                    onClick={
                      onSelectComponent
                        ? (e) => {
                            e.stopPropagation();
                            onSelectComponent(comp.id);
                          }
                        : undefined
                    }
                    className={
                      onSelectComponent
                        ? `relative cursor-pointer transition-all ${
                            isSelected
                              ? 'ring-2 ring-[#00A99D] ring-offset-2 ring-offset-[#040C0D]'
                              : 'hover:ring-1 hover:ring-[#00A99D]/50'
                          }`
                        : 'relative'
                    }
                  >
                    <ComponentRenderer component={comp} data={data} viewport={viewport} />
                  </div>
                );
              })}
          </div>
        ))}
    </div>
  );
};

export const ComponentRenderer: React.FC<{
  component: ComponentInstance;
  data?: SharedDataContext;
  viewport?: 'desktop' | 'tablet' | 'mobile';
}> = ({ component, data = {}, viewport = 'desktop' }) => {
  const { category, templateId, props = {} } = component;
  const style: any = component.style || {};
  const animation: any = component.animation || {};
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState(0);

  const theme = style.theme || 'dark';
  const isDark = theme === 'dark' || theme === 'teal';
  const bgClass =
    theme === 'teal'
      ? 'bg-gradient-to-br from-[#071415] via-[#083836] to-[#087F7B] text-white'
      : theme === 'dark'
      ? 'bg-[#040C0D] text-[#F2FFFD]'
      : 'bg-[#F4F7F3] text-[#172524]';

  // Content-driven compact vertical spacing (eliminates excessive empty gaps)
  const padClass =
    style.paddingY === 'none'
      ? 'py-0'
      : style.paddingY === 'sm'
      ? 'py-6 sm:py-8'
      : style.paddingY === 'md'
      ? 'py-8 sm:py-10'
      : style.paddingY === 'xl'
      ? 'py-12 sm:py-16'
      : 'py-10 sm:py-12';

  const navigate = (href: string) => {
    const safe = sanitizeUrl(href);
    if (data.onNavigate) {
      data.onNavigate(safe);
    } else if (typeof window !== 'undefined' && safe !== '#') {
      window.location.href = safe;
    }
  };

  const getMotionProps = (): Record<string, any> => {
    const p = animation?.preset;
    if (!p || p === 'none') return {};
    const dur = Math.min((animation.durationMs || 450) / 1000, 1.5);
    const delay = (animation.delayMs || 0) / 1000;
    const base = {
      viewport: { once: !animation.repeat, margin: '-30px' },
      transition: { duration: dur, delay },
    };
    switch (p) {
      case 'fade':
        return { ...base, initial: { opacity: 0 }, whileInView: { opacity: 1 } };
      case 'fade-down':
        return { ...base, initial: { opacity: 0, y: -22 }, whileInView: { opacity: 1, y: 0 } };
      case 'slide-left':
        return { ...base, initial: { opacity: 0, x: 28 }, whileInView: { opacity: 1, x: 0 } };
      case 'slide-right':
        return { ...base, initial: { opacity: 0, x: -28 }, whileInView: { opacity: 1, x: 0 } };
      case 'scale':
        return { ...base, initial: { opacity: 0, scale: 0.92 }, whileInView: { opacity: 1, scale: 1 } };
      case 'rotate':
        return { ...base, initial: { opacity: 0, rotate: -4, scale: 0.96 }, whileInView: { opacity: 1, rotate: 0, scale: 1 } };
      case 'floating':
        return {
          animate: { y: [0, -6, 0] },
          transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
        };
      default:
        return {
          ...base,
          initial: { opacity: 0, y: animation.direction === 'down' ? -16 : 16 },
          whileInView: { opacity: 1, y: 0 },
        };
    }
  };
  const motionProps = getMotionProps();

  // ── 1. CLEAN HERO BANNERS (NO overlapping network nodes/lines) ─────────────
  if (category === 'hero-banners') {
    const isSplit = templateId.includes('2') || templateId.includes('split');
    const isCentered = templateId.includes('3') || templateId.includes('6') || templateId.includes('center');

    return (
      <section className="relative overflow-hidden bg-[#040C0D] text-white py-12 sm:py-16 lg:py-20 border-b border-[#00A99D]/15">
        {/* Clean, controlled teal radial lighting & subtle static grid texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(0,169,157,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(8,127,123,0.12),transparent_50%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[linear-gradient(to_right,#00A99D_1px,transparent_1px),linear-gradient(to_bottom,#00A99D_1px,transparent_1px)] bg-[size:48px_48px]"
        />

        <div className={`relative z-10 ${GLOBAL_FRAME_CLASS}`}>
          <div className={isSplit ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center' : ''}>
            <motion.div
              {...motionProps}
              className={`${isSplit ? 'lg:col-span-7' : isCentered ? 'max-w-3xl mx-auto text-center' : 'max-w-4xl'} space-y-5`}
            >
              <div className={`flex items-center gap-4 ${isCentered ? 'justify-center' : ''}`}>
                <ZentroLogo placement="hero" size="md" animated="glow" />
              </div>
              {props.eyebrow && (
                <p className="font-mono zentro-eyebrow text-[#00A99D]">{props.eyebrow}</p>
              )}
              <h1 className="zentro-hero-heading text-white">
                {props.headline || "Building Digital Solutions. Creating What's Next."}
              </h1>
              <p className="zentro-body text-[#B6C7C5]">
                {props.subheadline}
              </p>
              <div className={`flex flex-wrap gap-3 pt-1 ${isCentered ? 'justify-center' : ''}`}>
                {props.primaryCtaLabel && (
                  <button
                    type="button"
                    onClick={() => navigate(props.primaryCtaHref || '/products')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white font-semibold text-sm transition-colors"
                  >
                    {props.primaryCtaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {props.secondaryCtaLabel && (
                  <button
                    type="button"
                    onClick={() => navigate(props.secondaryCtaHref || '/contact')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#00A99D]/40 bg-[#071415]/90 hover:border-[#00A99D] text-white font-semibold text-sm transition-colors"
                  >
                    {props.secondaryCtaLabel}
                  </button>
                )}
              </div>
            </motion.div>

            {isSplit && (
              <div className="lg:col-span-5">
                <DeviceMockupFrame
                  screenshotUrl={props.imageUrl || '/products/buildmart-cover.png'}
                  title={props.headline || 'ZENTRO NETWORKS'}
                  device={viewport === 'mobile' ? 'mobile' : 'desktop'}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ── 2. TEXT & IMAGE SPLIT SECTIONS ────────────────────────────────────────
  if (category === 'text-image-sections') {
    const imgLeft = templateId.includes('-2') || templateId.includes('left');
    return (
      <section className={`${bgClass} ${padClass} border-b ${isDark ? 'border-[#00A99D]/10' : 'border-[#D6E6E4]'}`}>
        <div className={`${GLOBAL_FRAME_CLASS} grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
          <div className={`lg:col-span-6 space-y-4 ${imgLeft ? 'lg:order-2' : ''}`}>
            {props.eyebrow && (
              <p className="font-mono zentro-eyebrow text-[#087F7B]">{props.eyebrow}</p>
            )}
            <h2 className="zentro-section-heading">{props.headline}</h2>
            {props.description && (
              <p className={`zentro-body ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>
                {props.description}
              </p>
            )}
            {props.ctaLabel && (
              <button
                type="button"
                onClick={() => navigate(props.ctaHref || '/about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold transition-colors"
              >
                {props.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className={`lg:col-span-6 ${imgLeft ? 'lg:order-1' : ''}`}>
            <DeviceMockupFrame
              screenshotUrl={props.imageUrl || '/products/buildmart-landing.png'}
              title={props.headline || 'ZENTRO Platform'}
              device={viewport === 'mobile' ? 'mobile' : 'desktop'}
            />
          </div>
        </div>
      </section>
    );
  }

  // ── 3. PRODUCT SHOWCASES ──────────────────────────────────────────────────
  if (category === 'product-showcases') {
    const products = data.products || [];
    return (
      <section className={`${bgClass} ${padClass} border-b border-[#00A99D]/10`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-8`}>
          <div className="max-w-3xl space-y-2">
            {props.eyebrow && (
              <p className="font-mono zentro-eyebrow text-[#00A99D]">{props.eyebrow}</p>
            )}
            <h2 className="zentro-section-heading">{props.headline}</h2>
            {props.description && <p className="text-[#B6C7C5] zentro-body">{props.description}</p>}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {products.map((prod: any) => (
              <motion.div
                key={prod.slug}
                {...motionProps}
                className="rounded-2xl border border-[#00A99D]/20 bg-[#071415] p-6 flex flex-col justify-between gap-5 hover:border-[#00A99D]/60 transition-colors"
              >
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-mono bg-[#003735] text-[#95F2ED]">
                    {prod.badge}
                  </span>
                  <h3 className="text-2xl font-bold text-white">{prod.name}</h3>
                  <p className="text-sm text-[#B6C7C5] leading-relaxed">{prod.shortSummary}</p>
                  {prod.heroImage && (
                    <DeviceMockupFrame
                      screenshotUrl={prod.heroImage}
                      title={prod.name}
                      device={viewport === 'mobile' ? 'mobile' : 'desktop'}
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${prod.slug}`)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold transition-colors"
                  >
                    {prod.ctaText || 'Explore Product'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/demo-theatre?product=${prod.slug}`)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#00A99D]/30 text-[#95F2ED] hover:bg-[#0E1D1E] text-sm font-semibold transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Watch Demo Theatre
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 4. CARDS (ALL 12 GENUINELY DISTINCT VARIATIONS) ───────────────────────
  if (category === 'cards') {
    const services = data.services || [];
    const customCards = Array.isArray(props.cards) ? props.cards : [];
    const useServices = templateId === 'cards-services-grid' || (templateId === 'cards-4' && customCards.length === 0) || (services.length > 0 && customCards.length === 0);
    const items = useServices
      ? services.map((s: any) => ({
          title: s.name,
          description: s.shortDescription,
          icon: s.icon,
          ctaLabel: 'Service details',
          ctaHref: `/services/${s.slug}`,
        }))
      : customCards;

    const cols = viewport === 'mobile' ? 1 : viewport === 'tablet' ? 2 : Math.min(Number(props.columns || 4), 4);
    const gridClass =
      cols === 1 ? 'grid-cols-1' : cols === 2 ? 'grid-cols-1 sm:grid-cols-2' : cols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

    const isStandard = templateId === 'cards-1';
    const isIconFeature = templateId === 'cards-2';
    const isImageShowcase = templateId === 'cards-3';
    const isServicesGrid = templateId === 'cards-4';
    const isProductFlagship = templateId === 'cards-5';
    const isProjectCase = templateId === 'cards-6';
    const isTeam = templateId === 'cards-7';
    const isPricing = templateId === 'cards-8';
    const isStats = templateId === 'cards-9';
    const isTech = templateId === 'cards-10';
    const isQuote = templateId === 'cards-11';
    const isExpandable = templateId === 'cards-12';

    const alignClass = props.align === 'center' ? 'text-center' : 'text-left';
    const gapClass = props.spacing === 'compact' ? 'gap-3' : props.spacing === 'spacious' ? 'gap-6' : 'gap-4';
    const radiusClass = style.borderRadius === 'lg' ? 'rounded-2xl' : style.borderRadius === 'none' ? 'rounded-none' : 'rounded-xl';

    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <div className={`max-w-3xl space-y-2 ${props.align === 'center' ? 'mx-auto text-center' : ''}`}>
            {props.eyebrow && (
              <p className="font-mono zentro-eyebrow text-[#087F7B]">{props.eyebrow}</p>
            )}
            <h2 className="zentro-section-heading">{props.headline}</h2>
            {props.description && (
              <p className={`zentro-body ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{props.description}</p>
            )}
          </div>
          <div className={`grid ${gridClass} ${gapClass}`}>
            {items.map((item: any, idx: number) => {
              const Icon = ICON_MAP[item.icon] || Code2;
              const cardSurface = isDark
                ? 'bg-[#071415] border-[#00A99D]/20'
                : 'bg-white border-[#D6E6E4]';

              if (isStandard) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-6 border zentro-interactive ${alignClass} ${cardSurface}`}>
                    <h3 className="zentro-card-heading mb-2">{item.title}</h3>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{item.description}</p>
                  </motion.div>
                );
              }

              if (isIconFeature) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-6 border zentro-interactive ${alignClass} ${cardSurface}`}>
                    <div className={`w-12 h-12 rounded-2xl bg-[#087F7B]/15 text-[#00A99D] flex items-center justify-center mb-4 ${props.align === 'center' ? 'mx-auto' : ''}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="zentro-card-heading mb-1.5">{item.title}</h3>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{item.description}</p>
                  </motion.div>
                );
              }

              if (isImageShowcase) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} overflow-hidden border zentro-interactive flex flex-col ${cardSurface}`}>
                    <div className="aspect-[16/10] bg-[#040C0D] relative overflow-hidden">
                      <img
                        src={item.image || '/products/buildmart-landing.png'}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                      {item.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#040C0D]/80 text-[#95F2ED] border border-[#00A99D]/30">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className={`p-5 space-y-1.5 ${alignClass}`}>
                      <h3 className="zentro-card-heading">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{item.description}</p>
                    </div>
                  </motion.div>
                );
              }

              if (isServicesGrid) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-6 border zentro-interactive flex flex-col justify-between gap-4 ${cardSurface}`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-[#087F7B]/15 text-[#087F7B] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-mono uppercase text-[#087F7B]">{item.badge || 'Service'}</span>
                      </div>
                      <h3 className="zentro-card-heading">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{item.description}</p>
                    </div>
                    <div className="pt-3 border-t border-[#087F7B]/15 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => navigate(item.ctaHref || '/services')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F7B] hover:text-[#00A99D]"
                      >
                        {item.ctaLabel || 'Explore Service'} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              }

              if (isProductFlagship) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} overflow-hidden border-2 border-[#087F7B]/40 bg-[#071415] text-white zentro-interactive flex flex-col justify-between`}>
                    <div>
                      <div className="p-3 bg-[#040C0D] border-b border-white/10">
                        <img
                          src={item.image || '/products/buildmart-cover.png'}
                          alt={item.title}
                          className="w-full aspect-video object-contain bg-[#040C0D] rounded-lg border border-white/10"
                        />
                      </div>
                      <div className="p-5 space-y-2">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#003735] text-[#95F2ED]">
                          {item.badge || 'Flagship Product'}
                        </span>
                        <h3 className="zentro-card-heading text-white">{item.title}</h3>
                        <p className="text-sm text-[#9FAEAD] leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(item.ctaHref || '/products')}
                        className="px-4 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        {item.ctaLabel || 'Explore Platform'} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              }

              if (isProjectCase) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} overflow-hidden border zentro-interactive flex flex-col justify-between ${cardSurface}`}>
                    <div>
                      <div className="aspect-video bg-[#040C0D] overflow-hidden">
                        <img
                          src={item.image || '/projects/servora-landing.png'}
                          alt={item.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="p-5 space-y-1.5">
                        <span className="text-[11px] font-mono uppercase text-[#087F7B]">{item.badge || 'Case Study'}</span>
                        <h3 className="zentro-card-heading">{item.title}</h3>
                        <p className={`text-sm leading-relaxed line-clamp-2 ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>{item.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-4">
                      <button
                        type="button"
                        onClick={() => navigate(item.ctaHref || '/projects')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F7B] hover:underline"
                      >
                        {item.ctaLabel || 'View Case Study'} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              }

              if (isStats) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-6 border zentro-interactive ${alignClass} ${cardSurface}`}>
                    <div className="text-xs font-mono uppercase text-[#00A99D]">{item.badge || 'Metric'}</div>
                    <div className="text-3xl sm:text-4xl font-extrabold tabular-nums mt-2 text-[#087F7B]">
                      {item.metric || item.price || `${(idx + 1) * 100}%`}
                    </div>
                    <div className="font-bold text-sm mt-1">{item.title}</div>
                    <p className={`text-xs mt-1 ${isDark ? 'text-[#9FAEAD]' : 'text-[#526160]'}`}>{item.description}</p>
                  </motion.div>
                );
              }

              if (isPricing) {
                return (
                  <motion.div key={idx} {...motionProps} className={`rounded-2xl p-6 border zentro-interactive flex flex-col justify-between gap-4 ${cardSurface}`}>
                    <div className="space-y-3">
                      <span className="text-xs font-mono uppercase text-[#00A99D]">{item.badge || 'Plan'}</span>
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <div className="text-2xl font-extrabold tabular-nums">
                        {item.price || 'Custom'}{' '}
                        <span className="text-xs font-normal text-[#778581]">{item.period || '/ month'}</span>
                      </div>
                      <p className={`text-xs ${isDark ? 'text-[#9FAEAD]' : 'text-[#526160]'}`}>{item.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(item.ctaHref || '/contact')}
                      className="w-full py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold transition-colors"
                    >
                      {item.ctaLabel || 'Request Quote'}
                    </button>
                  </motion.div>
                );
              }

              if (isQuote) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-6 border-l-4 border-l-[#00A99D] border zentro-interactive space-y-3 ${cardSurface}`}>
                    <p className={`text-sm italic leading-relaxed ${isDark ? 'text-[#E0ECEB]' : 'text-[#172524]'}`}>
                      “{item.description}”
                    </p>
                    <div className="pt-2 border-t border-[#087F7B]/15">
                      <div className="font-bold text-xs">{item.author || item.title}</div>
                      <div className="text-[11px] font-mono text-[#00A99D]">{item.role || item.badge || 'Verified Feedback'}</div>
                    </div>
                  </motion.div>
                );
              }

              if (isTeam) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-5 border zentro-interactive text-center space-y-2 ${cardSurface}`}>
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="w-16 h-16 rounded-full object-cover mx-auto border border-[#00A99D]/40" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-[#087F7B]/20 text-[#00A99D] flex items-center justify-center mx-auto font-bold text-lg">
                        {String(item.title || 'Z')[0]}
                      </div>
                    )}
                    <div className="font-bold text-sm">{item.title}</div>
                    <div className="text-[11px] font-mono text-[#00A99D]">{item.role || item.badge || 'Engineering'}</div>
                    <p className={`text-xs ${isDark ? 'text-[#9FAEAD]' : 'text-[#526160]'}`}>{item.description}</p>
                  </motion.div>
                );
              }

              if (isTech) {
                return (
                  <motion.div key={idx} {...motionProps} className={`${radiusClass} p-4 border zentro-interactive space-y-1.5 ${cardSurface}`}>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#087F7B]/15 text-[#087F7B]">
                      {item.badge || 'Core Stack'}
                    </span>
                    <h3 className="font-bold text-base">{item.title}</h3>
                    <p className={`text-xs ${isDark ? 'text-[#9FAEAD]' : 'text-[#526160]'}`}>{item.description}</p>
                  </motion.div>
                );
              }

              // cards-12 (Expandable Custom) or default
              return (
                <motion.div
                  key={idx}
                  {...motionProps}
                  className={`${radiusClass} p-5 border zentro-interactive ${alignClass} ${cardSurface}`}
                >
                  {item.image && (
                    <img src={item.image} alt={item.title} className="w-full aspect-video object-contain bg-[#040C0D] rounded-lg mb-3" />
                  )}
                  <div className="w-9 h-9 rounded-lg bg-[#087F7B]/15 text-[#087F7B] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold mb-1.5">{item.title}</h3>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>
                    {item.description}
                  </p>
                  {isExpandable && (
                    <details className="mt-2 text-xs text-[#087F7B]">
                      <summary className="cursor-pointer font-semibold">More details</summary>
                      <p className="mt-1 text-[#526160]">{item.extraDetail || item.description}</p>
                    </details>
                  )}
                  {item.ctaHref && (
                    <button
                      type="button"
                      onClick={() => navigate(item.ctaHref)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F7B] hover:text-[#00A99D]"
                    >
                      {item.ctaLabel || 'Learn more'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // ── 5. PROJECT SHOWCASES ──────────────────────────────────────────────────
  if (category === 'project-showcases') {
    const projects = (data.projects || []).slice(0, 6);
    return (
      <section className={`${bgClass} ${padClass} border-t border-[#D6E6E4]`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              {props.eyebrow && (
                <p className="font-mono text-xs uppercase tracking-widest text-[#087F7B]">{props.eyebrow}</p>
              )}
              <h2 className="zentro-section-heading">{props.headline}</h2>
              {props.description && <p className="text-sm sm:text-base text-[#526160]">{props.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#087F7B] text-[#087F7B] hover:bg-[#087F7B] hover:text-white text-sm font-semibold transition-colors"
            >
              View All Projects
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj: any) => (
              <div
                key={proj.slug}
                className="rounded-xl overflow-hidden bg-white border border-[#D6E6E4] zentro-card-interactive flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video bg-[#040C0D] overflow-hidden flex items-center justify-center p-1.5">
                    <img
                      src={proj.image}
                      alt={proj.name}
                      loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[11px] font-mono uppercase text-[#087F7B]">{proj.category}</span>
                    <h3 className="text-base font-bold text-[#172524]">{proj.name}</h3>
                    <p className="text-xs sm:text-sm text-[#526160] line-clamp-2">{proj.description}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${proj.slug}`)}
                    className="text-xs sm:text-sm font-semibold text-[#087F7B] hover:underline inline-flex items-center gap-1"
                  >
                    Case Details <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {proj.live && !proj.live.startsWith('#') ? (
                    <a
                      href={sanitizeUrl(proj.live)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-mono text-[#526160] hover:text-[#087F7B] inline-flex items-center gap-1"
                    >
                      Live <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-mono text-[#904D00]">Deployment pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 6. TECHNOLOGY STACKS ──────────────────────────────────────────────────
  if (category === 'technology-stacks') {
    const techs = data.technologies || [];
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <div className="space-y-2 max-w-3xl">
            {props.eyebrow && (
              <p className="font-mono text-xs uppercase tracking-widest text-[#00A99D]">{props.eyebrow}</p>
            )}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">{props.headline}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {techs.map((t: any) => (
              <div
                key={t.slug}
                className="rounded-xl p-4 border border-[#00A99D]/20 bg-[#071415] flex flex-col gap-1 hover:border-[#00A99D] transition-colors"
              >
                <span className="text-[11px] font-mono text-[#00A99D]">{t.category}</span>
                <span className="text-base font-bold text-white">{t.name}</span>
                {t.description && <p className="text-xs text-[#9FAEAD] mt-0.5 line-clamp-2">{t.description}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 7. FLOWCHARTS, PROCESS WORKFLOWS & ARCHITECTURE DIAGRAMS ──────────────
  if (category === 'flowcharts' || category === 'process-workflow' || category === 'architecture-diagrams') {
    const nodes = Array.isArray(props.nodes) ? props.nodes : [];
    const steps = Array.isArray(props.steps) ? props.steps : nodes;
    const isVertical = templateId.includes('1') || templateId.includes('vertical') || props.direction === 'vertical';
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <div className="space-y-2 max-w-3xl">
            {props.eyebrow && (
              <p className="font-mono text-xs uppercase tracking-widest text-[#087F7B]">{props.eyebrow}</p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold">{props.title || props.headline || 'Workflow Architecture'}</h2>
          </div>
          <div className={isVertical ? 'space-y-3 max-w-3xl' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4'}>
            {steps.map((node: any, idx: number) => (
              <div
                key={node.id || idx}
                className={`rounded-xl p-4 border ${
                  isDark ? 'bg-[#071415] border-[#00A99D]/30' : 'bg-white border-[#D6E6E4]'
                }`}
              >
                <div className="text-xs font-mono text-[#087F7B] font-bold mb-1">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="font-bold text-sm">{node.label || node.title}</div>
                {node.description && (
                  <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-[#9FAEAD]' : 'text-[#526160]'}`}>
                    {node.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 8. TIMELINES ──────────────────────────────────────────────────────────
  if (category === 'timelines') {
    const items = Array.isArray(props.items) ? props.items : [
      { period: 'Phase 01', title: 'Discovery & Architecture', detail: 'Requirements mapping and technical blueprint.' },
      { period: 'Phase 02', title: 'Design & Prototyping', detail: 'Interactive interface flows and design tokens.' },
      { period: 'Phase 03', title: 'Engineering & QA', detail: 'Full-stack build, testing, and security checks.' },
    ];
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <h2 className="text-2xl sm:text-3xl font-bold">{props.headline || 'Timeline'}</h2>
          <div className="border-l-2 border-[#087F7B] pl-6 space-y-5">
            {items.map((it: any, i: number) => (
              <div key={i} className="relative">
                <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-[#00A99D]" />
                <div className="text-xs font-mono text-[#087F7B]">{it.period}</div>
                <div className="font-bold text-base">{it.title}</div>
                <p className="text-sm text-[#526160]">{it.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 9. FAQ SECTIONS & TABS/ACCORDIONS ─────────────────────────────────────
  if (category === 'faq-sections' || category === 'tabs-accordions') {
    const faqs = Array.isArray(props.items) ? props.items : [
      { q: 'Can we customize modules around our workflows?', a: 'Yes. Both our proprietary platforms and custom software engagements are structured around real business operations.' },
      { q: 'How do we request a demonstration?', a: 'Use the Contact & Business Enquiry Centre or click Request Demo on any product page.' },
    ];
    if (category === 'tabs-accordions') {
      return (
        <section className={`${bgClass} ${padClass}`}>
          <div className={`${GLOBAL_FRAME_CLASS} space-y-4`}>
            <h2 className="text-2xl font-bold">{props.headline || 'Interactive Panels'}</h2>
            <div className="flex flex-wrap gap-2">
              {faqs.map((f: any, idx: number) => (
                <button key={idx} type="button" onClick={() => setActiveTab(idx)} className={`px-4 py-2 rounded-lg text-xs font-semibold ${activeTab === idx ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4] text-[#172524]'}`}>
                  {f.q || f.title}
                </button>
              ))}
            </div>
            <div className="rounded-xl p-5 bg-white border border-[#D6E6E4] text-sm text-[#526160]">
              {faqs[activeTab]?.a || faqs[activeTab]?.description}
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-4 max-w-4xl`}>
          <h2 className="text-2xl font-bold">{props.headline || 'Frequently Asked Questions'}</h2>
          <div className="space-y-2">
            {faqs.map((f: any, idx: number) => (
              <div key={idx} className="rounded-xl bg-white border border-[#D6E6E4] overflow-hidden">
                <button type="button" onClick={() => setOpenFaq(openFaq === idx ? null : idx)} className="w-full px-5 py-4 text-left font-bold text-sm flex items-center justify-between">
                  <span>{f.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && <div className="px-5 pb-4 text-sm text-[#526160]">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 10. STATISTICS & COMPARISON TABLES & PRICING TABLES ───────────────────
  if (category === 'statistics' || category === 'pricing-tables' || category === 'comparison-tables') {
    const rows = Array.isArray(props.items) ? props.items : [
      { label: 'Proprietary Platforms', value: 'ZENTRO BUILDMART & ZENTRO FITNESS' },
      { label: 'Core Services', value: '8 Full-Lifecycle Capabilities' },
      { label: 'Sample Projects', value: '7 Industry Demonstrations' },
    ];
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <h2 className="text-2xl sm:text-3xl font-bold">{props.headline || 'Platform Overview'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {rows.map((r: any, idx: number) => (
              <div key={idx} className={`rounded-xl p-5 border ${isDark ? 'bg-[#071415] border-[#00A99D]/25' : 'bg-white border-[#D6E6E4]'}`}>
                <div className="text-xs font-mono text-[#087F7B]">{r.label}</div>
                <div className="text-lg font-bold mt-1">{r.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 11. IMAGE GALLERIES & LOGO SHOWCASES ──────────────────────────────────
  if (category === 'image-galleries' || category === 'logo-showcases') {
    const imgs = Array.isArray(props.images) ? props.images : ['/products/buildmart-showroom.png', '/products/fitness-landing.png', '/projects/servora-landing.png'];
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} space-y-6`}>
          <h2 className="text-2xl font-bold">{props.headline || 'Visual Showcase'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {imgs.map((src: string, idx: number) => (
              <img key={idx} src={src} alt={`Showcase ${idx + 1}`} loading="lazy" className="w-full aspect-video object-contain bg-[#040C0D] rounded-xl border border-[#D6E6E4]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── 12. CTA BANNERS & DOWNLOAD SECTIONS ───────────────────────────────────
  if (category === 'cta-banners' || category === 'download-sections') {
    return (
      <section className={`${bgClass} ${padClass}`}>
        <div className={`${GLOBAL_FRAME_CLASS} text-center space-y-4`}>
          <h2 className="zentro-section-heading mx-auto">{props.headline}</h2>
          {props.subheadline && <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto">{props.subheadline}</p>}
          {props.ctaLabel && (
            <button
              type="button"
              onClick={() => navigate(props.ctaHref || '/contact')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-white text-[#040C0D] hover:bg-[#F4F7F3] font-bold text-sm transition-colors"
            >
              {category === 'download-sections' && <Download className="w-4 h-4" />}
              {props.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>
    );
  }

  // ── 13. UNIVERSAL STRUCTURED SECTION ──────────────────────────────────────
  return (
    <section className={`${bgClass} ${padClass}`}>
      <div className={`${GLOBAL_FRAME_CLASS} space-y-3`}>
        {props.eyebrow && (
          <p className="font-mono text-xs uppercase tracking-widest text-[#00A99D]">{props.eyebrow}</p>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold">{props.headline || component.name}</h2>
        {props.description && (
          <p className={`max-w-3xl text-sm sm:text-base leading-relaxed ${isDark ? 'text-[#B6C7C5]' : 'text-[#526160]'}`}>
            {props.description}
          </p>
        )}
        {props.richHtml && (
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(props.richHtml)) }}
          />
        )}
      </div>
    </section>
  );
};
