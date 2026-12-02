import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Info, ZoomIn } from 'lucide-react'
import { PageHero, Section, Heading, Reveal, NetworkArt, CtaBand, usePageTitle } from '../components/ui'
import { ProductIcon, ProductShowcaseRow } from '../components/products'
import { products, productsIntro } from '../data/products'
import { NotFound } from './Pages'

export function OurProducts() {
  usePageTitle('Our Products')

  return (
    <>
      <PageHero
        title="Our Products"
        intro={`${productsIntro.headline} ${productsIntro.description}`}
      />

      <Section>
        <div className="mb-12 grid gap-8 border-t border-b hair-l py-8 md:grid-cols-2">
          {productsIntro.distinction.map((d, idx) => (
            <div key={d.label} className={idx === 1 ? 'md:border-l hair-l md:pl-8' : ''}>
              <p className={`text-xs font-semibold uppercase tracking-[.2em] ${idx === 1 ? 'text-teal' : 'text-muted'}`}>
                {d.label}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{d.heading}</h2>
              <p className="mt-2 leading-relaxed text-muted">{d.text}</p>
            </div>
          ))}
        </div>

        <div className="space-y-10">
          {products.map((p, idx) => (
            <ProductShowcaseRow key={p.slug} p={p} reverse={idx % 2 === 1} />
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t hair-l pt-8">
          <p className="text-sm text-muted">Looking for bespoke software built for a specific client requirement?</p>
          <Link to="/projects" className="btn btn-line-light">
            View Client Projects <ArrowRight size={16} />
          </Link>
        </div>
      </Section>

      <CtaBand />
    </>
  )
}

export function ProductDetail() {
  const { slug } = useParams()
  const p = products.find(x => x.slug === slug)
  const [activeModIdx, setActiveModIdx] = useState(0)
  const [zoom, setZoom] = useState(null)

  usePageTitle(p ? p.name : 'Product not found')

  useEffect(() => {
    setActiveModIdx(0)
    setZoom(null)
  }, [slug])

  useEffect(() => {
    if (zoom === null) return
    const onKey = e => e.key === 'Escape' && setZoom(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  if (!p) return <NotFound />

  const activeMod = p.modules[activeModIdx] || p.modules[0]
  const roleCols = p.roles.length === 4 ? 'md:grid-cols-2' : 'lg:grid-cols-3'
  const wfCols = p.workflow.length >= 6 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-5'

  return (
    <>
      {/* 1. Product Hero Section */}
      <section className="relative overflow-hidden bg-ink pb-20 pt-16 text-mist md:pb-28 md:pt-24">
        <NetworkArt className="right-0 top-0 hidden w-[420px] opacity-60 md:block lg:w-[540px]" />
        <div className="wrap relative">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link to="/products" className="inline-flex items-center gap-2 text-sm text-mist/70 transition hover:text-teal-light">
              <ArrowLeft size={16} /> Back to Our Products
            </Link>
            <span className="border border-teal/50 bg-teal/15 px-3 py-1 text-xs font-semibold uppercase tracking-[.14em] text-teal-light">
              {p.badge}
            </span>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[.22em] text-teal-light">{p.category}</p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight md:text-5xl lg:text-6xl">
                {p.name}
              </h1>
              <p className="mt-4 text-xl font-medium text-teal-light">{p.tagline}</p>
              <p className="mt-5 text-base leading-relaxed text-mist/80">{p.intro}</p>

              <div className="mt-6 grid gap-4 border-t hair-d pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">Core Focus</p>
                  <p className="mt-1 text-sm text-mist/75">{p.problem.headline}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">Intended Customers</p>
                  <p className="mt-1 text-sm text-mist/75">{p.intendedAudienceSummary}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn btn-solid">
                  Visit Live Product <ArrowUpRight size={16} />
                </a>
                {p.demoUrl && (
                  <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn btn-line-dark">
                    {p.demoLabel || 'Explore Live Demo'} <ArrowUpRight size={16} />
                  </a>
                )}
                <a href="#product-modules" className="btn btn-line-dark">
                  Explore Modules
                </a>
                <Link to="/contact" className="btn btn-line-dark">
                  Request a Demo
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden border hair-d bg-ink">
                <img
                  src={p.heroImage}
                  alt={`${p.name} showcase preview`}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Problem Statement */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-teal">01 · Problem Statement</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{p.problem.headline}</h2>
            <p className="mt-4 leading-relaxed text-muted">{p.problem.summary}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {p.problem.challenges.map((c, idx) => (
              <Reveal key={c.title} delay={(idx % 2) * 0.06}>
                <div className="h-full border hair-l bg-white/60 p-6">
                  <span className="text-xs font-semibold text-teal">0{idx + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{c.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* 3. Product Solution */}
      <Section dark>
        <NetworkArt className="right-0 top-0 hidden w-80 opacity-45 md:block" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal-light">02 · Product Solution</p>
        <Heading dark title={p.solution.headline} intro={p.solution.summary} />

        <div className="grid gap-6 md:grid-cols-3">
          {p.solution.pillars.map(pl => (
            <div key={pl.title} className="border-t border-teal pt-5">
              <h3 className="text-xl font-semibold">{pl.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist/70">{pl.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 border hair-d bg-white/[0.03] p-6 md:p-8">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[.18em] text-teal-light">
            Connected Architecture Flow
          </p>
          <div className="grid items-center gap-6 lg:grid-cols-11">
            <div className="space-y-2 lg:col-span-3">
              {p.solution.diagram.inputs.map(inp => (
                <div key={inp} className="border hair-d bg-ink px-4 py-2.5 text-sm text-mist/85">
                  {inp}
                </div>
              ))}
            </div>
            <div className="flex justify-center text-teal-light lg:col-span-1">
              <ArrowRight className="rotate-90 lg:rotate-0" size={22} aria-hidden="true" />
            </div>
            <div className="border border-teal bg-teal/15 p-6 text-center lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-light">Platform Core</p>
              <p className="mt-2 text-lg font-semibold text-white">{p.solution.diagram.coreTitle}</p>
              <p className="mt-2 text-xs text-mist/75">{p.solution.diagram.coreSubtitle}</p>
            </div>
            <div className="flex justify-center text-teal-light lg:col-span-1">
              <ArrowRight className="rotate-90 lg:rotate-0" size={22} aria-hidden="true" />
            </div>
            <div className="space-y-2 lg:col-span-3">
              {p.solution.diagram.outputs.map(out => (
                <div key={out} className="border border-teal/40 bg-ink px-4 py-2.5 text-sm font-medium text-teal-light">
                  {out}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* 4. Separate User-Role Experiences */}
      <Section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal">03 · Role-Based Experiences</p>
        <Heading title={p.rolesHeading} intro={p.rolesIntro} />

        <div className={`grid gap-6 ${roleCols}`}>
          {p.roles.map((r, idx) => (
            <Reveal key={r.id} delay={(idx % 3) * 0.05}>
              <article className="flex h-full flex-col border hair-l bg-white/75 p-6 md:p-8">
                <span className="text-xs font-semibold uppercase tracking-[.16em] text-teal">{r.badge}</span>
                <h3 className="mt-2 text-2xl font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm font-medium text-teal">{r.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{r.description}</p>
                <ul className="mt-5 space-y-2 border-t hair-l pt-5 text-sm text-text/85">
                  {r.capabilities.map(cap => (
                    <li key={cap} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 5. Detailed Modules & Platform Capabilities */}
      <Section dark id="product-modules">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal-light">04 · Detailed Modules &amp; Features</p>
        <Heading dark title="Platform Modules" intro={p.modulesIntro} />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-2 lg:col-span-4" role="tablist" aria-label="Product modules">
            {p.modules.map((m, idx) => {
              const selected = idx === activeModIdx
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveModIdx(idx)}
                  className={`flex items-start gap-3 border p-3.5 text-left transition duration-200 ${
                    selected
                      ? 'border-teal bg-teal/15 text-mist'
                      : 'hair-d bg-white/[0.02] text-mist/75 hover:border-teal-light hover:text-mist'
                  }`}
                >
                  <ProductIcon
                    name={m.icon}
                    size={18}
                    className={`mt-0.5 shrink-0 ${selected ? 'text-teal-light' : 'text-teal-light/70'}`}
                  />
                  <div>
                    <span className="block text-sm font-semibold">{m.name}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="border hair-d bg-white/[0.03] p-6 md:p-8 lg:col-span-8" role="tabpanel">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b hair-d pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-light">
                  Module {String(activeModIdx + 1).padStart(2, '0')} · Verified Functionality
                </p>
                <h3 className="mt-1 text-2xl font-semibold text-mist">{activeMod.name}</h3>
              </div>
              <span className="border border-teal/50 bg-teal/15 px-3 py-1 text-xs font-medium text-teal-light">
                Active Module
              </span>
            </div>

            <p className="mt-5 text-base leading-relaxed text-mist/85">{activeMod.summary}</p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="border-t hair-d pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">Key Capabilities</h4>
                <ul className="mt-3 space-y-2 text-sm text-mist/75">
                  {activeMod.capabilities.map(cap => (
                    <li key={cap} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-light" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4 border-t hair-d pt-4 text-sm">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">How Users Interact</h4>
                  <p className="mt-1.5 leading-relaxed text-mist/75">{activeMod.interaction}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">Problem Solved</h4>
                  <p className="mt-1.5 leading-relaxed text-mist/75">{activeMod.solves}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[.14em] text-teal-light">Business Value</h4>
                  <p className="mt-1.5 leading-relaxed text-mist/75">{activeMod.value}</p>
                </div>
              </div>
            </div>

            {activeMod.previewImage && (
              <div className="mt-6 border-t hair-d pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-mist/60">
                  Live Application Screen
                </p>
                <div className="overflow-hidden border hair-d bg-ink">
                  <img
                    src={activeMod.previewImage}
                    alt={`${activeMod.name} screen`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {p.extraModules?.length > 0 && (
          <div className="mt-12 border-t hair-d pt-8">
            <h3 className="text-sm font-semibold uppercase tracking-[.18em] text-teal-light">{p.extraModulesTitle}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {p.extraModules.map(item => (
                <div key={item} className="flex items-center gap-2.5 border hair-d bg-white/[0.02] px-4 py-3 text-sm text-mist/85">
                  <CheckCircle2 size={15} className="shrink-0 text-teal-light" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* 6. Complete Workflow */}
      <Section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal">05 · Complete Workflow</p>
        <Heading title={p.workflowTitle} intro={p.workflowIntro} />

        <div className={`grid gap-6 ${wfCols}`}>
          {p.workflow.map(w => (
            <div key={w.step} className="flex flex-col justify-between border hair-l bg-white/60 p-6">
              <div>
                <span className="inline-block border border-teal/40 bg-teal/5 px-2.5 py-0.5 text-xs font-semibold text-teal">
                  Step {w.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{w.description}</p>
              </div>
              <p className="mt-5 border-t hair-l pt-3 text-xs font-medium text-teal">{w.outcome}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 7. Business Benefits */}
      <Section dark>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal-light">06 · Business Benefits</p>
        <Heading
          dark
          title="Practical Value for Business Operators"
          intro="How teams benefit operationally from deploying this platform."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {p.benefits.map((b, idx) => (
            <Reveal key={b.title} delay={(idx % 3) * 0.05}>
              <div className="h-full border-t border-teal pt-5">
                <ProductIcon name={b.icon} size={24} className="text-teal-light" strokeWidth={1.6} />
                <h3 className="mt-4 text-xl font-semibold">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist/75">{b.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 8. Target Audience */}
      <Section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal">07 · Target Businesses</p>
        <Heading
          title="Who It Is Built For"
          intro="Industries, retail categories, and organizations designed to operate on this platform."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {p.targetAudience.map(aud => (
            <div key={aud.title} className="flex flex-col justify-between border hair-l bg-white/60 p-6">
              <div>
                <h3 className="text-xl font-semibold">{aud.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{aud.description}</p>
              </div>
              <p className="mt-4 border-t hair-l pt-3 text-xs font-medium text-teal">Key Focus: {aud.needs}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 9. Genuine Application Screenshots Gallery */}
      <Section dark>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal-light">08 · Application Interface Gallery</p>
        <Heading dark title="Live Application Screenshots" intro="Genuine screenshots captured directly from the deployed web application." />

        {p.screenshotsNote && (
          <div className="mb-8 flex items-start gap-3 border border-teal/40 bg-teal/10 p-4 text-sm text-mist/85">
            <Info size={18} className="mt-0.5 shrink-0 text-teal-light" aria-hidden="true" />
            <p>{p.screenshotsNote}</p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {p.screenshots.map((shot, i) => (
            <div key={shot.src} className="border hair-d bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setZoom(i)}
                className="group relative block w-full overflow-hidden bg-ink text-left"
                aria-label={`Enlarge ${shot.title}`}
              >
                <img
                  src={shot.src}
                  alt={shot.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:opacity-85"
                />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 border border-white/20 bg-ink/85 px-2.5 py-1 text-xs text-mist">
                  <ZoomIn size={14} aria-hidden="true" /> Enlarge
                </span>
              </button>
              <div className="p-5">
                <h3 className="text-base font-semibold text-mist">{shot.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-mist/70">{shot.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 10. Verified Technical & Commercial Capabilities */}
      <Section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal">09 · Platform Specifications</p>
        <Heading
          title="Verified Technical &amp; Commercial Overview"
          intro="Confirmed portals, integrations, access structure, and deployment specifications."
        />

        <div className="grid border-t hair-l md:grid-cols-2">
          {p.specifications.map((spec, idx) => (
            <div key={spec.label} className={`border-b hair-l py-5 ${idx % 2 === 1 ? 'md:border-l md:pl-8' : 'md:pr-8'}`}>
              <p className="text-xs font-semibold uppercase tracking-[.15em] text-teal">{spec.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text/85">{spec.value}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Call to Action */}
      <Section dark>
        <div className="flex flex-col justify-between gap-8 border hair-d bg-white/[0.03] p-8 md:flex-row md:items-center md:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-teal-light">Get Started</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{p.cta.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-mist/75">{p.cta.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn btn-solid">
              Visit Live Product <ArrowUpRight size={16} />
            </a>
            <Link to="/contact" className="btn btn-line-dark">
              {p.cta.primaryText}
            </Link>
            <Link to="/contact" className="btn btn-line-dark">
              {p.cta.secondaryText}
            </Link>
            <Link to="/products" className="btn btn-line-dark">
              All Products
            </Link>
          </div>
        </div>
      </Section>

      {zoom !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={p.screenshots[zoom].title}
          onClick={() => setZoom(null)}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink/95 p-4"
        >
          <button
            type="button"
            onClick={() => setZoom(null)}
            className="absolute right-4 top-4 border border-white/30 px-3 py-1 text-sm text-mist hover:border-teal-light"
            autoFocus
          >
            Close
          </button>
          <img
            src={p.screenshots[zoom].src}
            alt={p.screenshots[zoom].title}
            onClick={e => e.stopPropagation()}
            className="max-h-[82vh] max-w-full object-contain"
          />
          <p className="mt-3 text-center text-xs text-mist/75">{p.screenshots[zoom].title} — {p.screenshots[zoom].caption}</p>
        </div>
      )}
    </>
  )
}
