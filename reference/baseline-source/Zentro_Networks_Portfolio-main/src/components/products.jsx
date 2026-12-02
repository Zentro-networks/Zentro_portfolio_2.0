import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, BarChart3, CheckCircle2, CheckSquare, Compass,
  Database, Eye, FileBarChart2, FolderCheck, Globe, Inbox, Layers,
  LayoutGrid, ShieldCheck, Workflow, Zap, Circle
} from 'lucide-react'
import { products, productsIntro } from '../data/products'
import { Section, Reveal } from './ui'

const ProductIcons = {
  BarChart3, CheckSquare, Compass, Database, Eye, FileBarChart2,
  FolderCheck, Globe, Inbox, Layers, LayoutGrid, ShieldCheck, Workflow, Zap
}

export function ProductIcon({ name, ...props }) {
  const Cmp = ProductIcons[name] || Circle
  return <Cmp aria-hidden="true" {...props} />
}

export function ProductShowcaseRow({ p, reverse = false, dark = false }) {
  const [activeMedia, setActiveMedia] = useState(0)
  const previews = [
    { src: p.heroImage, label: 'Cover', caption: p.category },
    ...(p.screenshots || []).slice(0, 3).map(s => ({
      src: s.src,
      label: s.title,
      caption: s.caption,
    })),
  ]
  const current = previews[activeMedia] || previews[0]

  // Elevated dark architectural showcase card on light backgrounds; subtle elevated card on dark backgrounds
  const cardCls = dark
    ? 'border-mist/15 bg-white/[0.03] text-mist hover:border-teal-light/60'
    : 'border-ink/15 bg-ink text-mist shadow-[0_24px_60px_-24px_rgba(7,20,21,0.35)] hover:border-teal'
  const dividerCls = 'hair-d'
  const mutedCls = 'text-mist/70'

  return (
    <Reveal>
      <article className={`grid items-stretch border transition duration-300 lg:grid-cols-12 ${cardCls}`}>
        <div className={`flex flex-col justify-between border-b hair-d bg-[#040c0d] p-4 sm:p-5 lg:col-span-6 lg:border-b-0 ${reverse ? 'lg:order-2 lg:border-l' : 'lg:border-r'}`}>
          <Link
            to={`/products/${p.slug}`}
            className="group relative block aspect-[16/10] w-full overflow-hidden border hair-d bg-ink"
            aria-label={`Explore ${p.name}`}
          >
            <img
              src={current.src}
              alt={`${p.name} — ${current.label}`}
              loading={activeMedia === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${activeMedia === 0 ? 'object-center' : 'object-top'}`}
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 border border-mist/20 bg-ink/85 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[.14em] text-mist backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-light" aria-hidden="true" />
              {current.label}
            </span>
            <span className="pointer-events-none absolute bottom-3 right-3 border border-teal-light/40 bg-ink/85 px-2.5 py-1 text-[11px] font-medium text-teal-light opacity-0 transition duration-200 group-hover:opacity-100">
              View Details
            </span>
          </Link>

          {previews.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2" role="tablist" aria-label={`${p.name} screen previews`}>
              {previews.map((item, idx) => {
                const isActive = idx === activeMedia
                return (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveMedia(idx)}
                    className={`group/thumb overflow-hidden border text-left transition ${isActive ? 'border-teal-light bg-teal/15' : 'border-mist/15 bg-white/[0.02] hover:border-mist/40'}`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-ink">
                      <img
                        src={item.src}
                        alt={item.label}
                        loading="lazy"
                        className={`h-full w-full object-cover transition duration-300 ${idx === 0 ? 'object-center' : 'object-top'} ${isActive ? 'opacity-100' : 'opacity-70 group-hover/thumb:opacity-100'}`}
                      />
                    </div>
                    <p className={`truncate px-2 py-1.5 text-[11px] font-medium ${isActive ? 'text-teal-light' : 'text-mist/70'}`}>
                      {item.label}
                    </p>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className={`flex flex-col justify-between p-7 md:p-10 lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[.16em] text-teal-light">{p.category}</span>
              <span className="border hair-d bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-mist/80">{p.badge}</span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-mist md:text-3xl">{p.name}</h3>
            <p className="mt-2 text-base font-medium text-teal-light">{p.tagline}</p>
            <p className={`mt-4 text-sm leading-relaxed md:text-base ${mutedCls}`}>{p.shortSummary}</p>

            {(p.modules?.length || p.roles?.length || p.screenshots?.length) && (
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                {p.roles?.length > 0 && (
                  <span className="border hair-d bg-white/[0.03] px-2.5 py-1 text-mist/85">
                    {p.roles.length} User Roles
                  </span>
                )}
                {p.modules?.length > 0 && (
                  <span className="border hair-d bg-white/[0.03] px-2.5 py-1 text-mist/85">
                    {p.modules.length} Integrated Modules
                  </span>
                )}
                {p.screenshots?.length > 0 && (
                  <span className="border hair-d bg-white/[0.03] px-2.5 py-1 text-mist/85">
                    {p.screenshots.length} Live App Screens
                  </span>
                )}
              </div>
            )}

            <div className={`mt-6 border-t pt-5 ${dividerCls}`}>
              <p className={`text-xs font-semibold uppercase tracking-[.14em] ${mutedCls}`}>Key Highlights</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {p.highlights.map(h => (
                  <li key={h} className="flex items-start gap-2 text-sm text-mist/90">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-light" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/products/${p.slug}`} className="btn btn-solid">
              {p.ctaText} <ArrowRight size={16} />
            </Link>
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-line-dark"
            >
              Visit Live Product <ArrowUpRight size={16} />
            </a>
            <Link to="/contact" className="btn btn-line-dark">
              Request a Demo
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

export function OurProductsSection({ dark = false, showAllLink = true }) {
  const borderCls = dark ? 'hair-d' : 'hair-l'
  const mutedCls = dark ? 'text-mist/70' : 'text-muted'

  return (
    <Section dark={dark} id="our-products" className={dark ? 'border-t hair-d' : 'border-t border-b hair-l'}>
      <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between md:mb-14">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.22em] text-teal">
            {productsIntro.eyebrow}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Our Product</h2>
          <p className="mt-4 text-lg font-medium text-teal md:text-xl">
            {productsIntro.headline}
          </p>
          <p className={`mt-2.5 leading-relaxed md:text-lg ${mutedCls}`}>
            {productsIntro.description}
          </p>
        </div>

        {showAllLink && (
          <div className="shrink-0">
            <Link to="/products" className={dark ? 'btn btn-line-dark' : 'btn btn-line-light'}>
              Explore All Products <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </div>

      <div className={`mb-12 grid gap-6 border-t border-b py-6 md:grid-cols-2 ${borderCls}`}>
        {productsIntro.distinction.map((item, idx) => (
          <div key={item.label} className={idx === 1 ? `md:border-l md:pl-6 ${borderCls}` : ''}>
            <span className={`text-xs font-semibold uppercase tracking-[.18em] ${idx === 1 ? 'text-teal' : mutedCls}`}>
              {item.label}
            </span>
            <h3 className="mt-1.5 text-lg font-semibold">{item.heading}</h3>
            <p className={`mt-1.5 text-sm leading-relaxed ${mutedCls}`}>{item.text}</p>
          </div>
        ))}
      </div>

      <div className="space-y-8">
        {products.map((p, i) => (
          <ProductShowcaseRow key={p.slug} p={p} reverse={i % 2 === 1} dark={dark} />
        ))}
      </div>
    </Section>
  )
}
