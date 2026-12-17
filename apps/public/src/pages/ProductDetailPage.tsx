import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Layers, Play, ShieldCheck } from 'lucide-react';
import { DeviceMockupFrame } from '@zentro/three-d';
import { sanitizeUrl } from '@zentro/utilities';
import { trackEvent } from '../lib/api';
import { LiveWebsitePreview } from '../components/LiveWebsitePreview';
import { BilingualDemoPlayer } from '../components/BilingualDemoPlayer';

export const ProductDetailPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const { slug } = useParams<{ slug: string }>();
  const products: any[] = bootstrap?.products || [];
  const product = products.find((p) => p.slug === slug);
  const [activeRole, setActiveRole] = useState(0);
  const [activeModule, setActiveModule] = useState(0);

  useEffect(() => {
    if (product) trackEvent('product_view', `/products/${product.slug}`, product.slug);
    setActiveRole(0);
    setActiveModule(0);
  }, [product?.slug]);

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-[#040C0D] text-white flex flex-col items-center justify-center p-8 text-center space-y-4">
        <h1 className="text-3xl font-bold">Product Not Found</h1>
        <Link to="/products" className="px-5 py-2.5 rounded-lg bg-[#087F7B] text-white text-sm font-semibold">
          Back to Products
        </Link>
      </div>
    );
  }

  const roles: any[] = product.roles || [];
  const modules: any[] = product.modules || [];
  const workflow: any[] = product.workflow || [];
  const benefits: any[] = product.benefits || [];
  const plans: any[] = product.plans || [];
  const specs: any[] = product.specifications || [];
  const faqs: any[] = product.faq || [];
  const currentRole = roles[activeRole];
  const currentModule = modules[activeModule];

  return (
    <div className="bg-[#040C0D] text-white min-h-screen">
      {/* Hero */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 lg:py-16 space-y-6 border-b border-[#00A99D]/15">
        <Link to="/products" className="inline-flex items-center gap-2 text-xs font-mono text-[#00A99D] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Product Experience Centre
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-mono bg-[#003735] text-[#95F2ED]">
              {product.badge}
            </span>
            <h1 className="zentro-page-heading">{product.name}</h1>
            <p className="text-lg text-[#00A99D] font-medium">{product.tagline}</p>
            <p className="text-[#9FAEAD] zentro-body">{product.intro}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              {product.liveUrl && (
                <a
                  href={sanitizeUrl(product.liveUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold"
                >
                  Open Live Product <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {product.demoUrl && (
                <a
                  href={sanitizeUrl(product.demoUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#00A99D]/40 text-[#95F2ED] hover:bg-[#071415] text-sm font-semibold"
                >
                  {product.demoLabel || (product.slug === 'zentro-fitness' ? 'Open Trial Portal' : 'Explore Live Demo')} <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <Link
                to={`/demo-theatre?product=${product.slug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E1D1E] border border-white/15 hover:border-[#00A99D] text-white text-sm font-semibold"
              >
                <Play className="w-4 h-4 text-[#00A99D]" /> Launch Demo Theatre
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <DeviceMockupFrame screenshotUrl={product.heroImage} title={product.name} device="desktop" />
          </div>
        </div>

        {/* Interactive Live Website Preview (Desktop / Laptop / Tablet / Mobile) */}
        {product.liveUrl && (
          <div className="pt-4 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#00A99D]">
              Interactive Live Platform Preview
            </h2>
            <LiveWebsitePreview
              liveUrl={product.liveUrl}
              title={product.name}
              fallbackImage={product.heroImage}
              screenshots={[
                ...(product.heroImage ? [product.heroImage] : []),
                ...modules.map((m: any) => m.previewImage).filter(Boolean),
              ]}
              previewSettings={product.previewSettings}
            />
          </div>
        )}

        {/* Bilingual Video Walkthrough Player (Tamil | English) */}
        {(product.demonstrations || []).some((d: any) => d.video_url || Object.keys(d.videoSources || {}).length > 0) && (
          <div className="pt-6 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#00A99D]">
              Product Video Demonstration (தமிழ் | English)
            </h2>
            <BilingualDemoPlayer
              product={product}
              demo={(product.demonstrations || []).find((d: any) => d.video_url || Object.keys(d.videoSources || {}).length > 0)}
              compact
            />
          </div>
        )}
      </section>

      {/* Problem & Solution */}
      {product.problem?.challenges && (
        <section className="bg-[#F4F7F3] text-[#172524] py-16">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-10">
            <div className="max-w-3xl space-y-3">
              <p className="font-mono zentro-eyebrow text-[#087F7B]">Problem & Solution</p>
              <h2 className="zentro-section-heading">{product.problem.headline}</h2>
              <p className="zentro-body text-[#526160]">{product.problem.summary}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {product.problem.challenges.map((c: any, idx: number) => (
                <div key={idx} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-6 border border-[#D6E6E4]">
                  <h3 className="zentro-card-heading zentro-card-title mb-2">{c.title}</h3>
                  <p className="text-sm text-[#526160] leading-relaxed">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* User Roles */}
      {roles.length > 0 && (
        <section className="bg-[#071415] py-16 border-y border-[#00A99D]/15">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-8">
            <div className="max-w-3xl space-y-2">
              <p className="font-mono zentro-eyebrow text-[#00A99D]">Role-Based Experiences</p>
              <h2 className="zentro-section-heading">{product.rolesHeading || 'Purpose-Built Roles'}</h2>
              <p className="text-sm text-[#9FAEAD]">{product.rolesIntro}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {roles.map((r: any, idx: number) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRole(idx)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    activeRole === idx
                      ? 'bg-[#087F7B] text-white'
                      : 'bg-[#040C0D] text-[#9FAEAD] border border-[#00A99D]/20 hover:text-white'
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>

            {currentRole && (
              <div className="rounded-2xl bg-[#040C0D] border border-[#00A99D]/25 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-3">
                  <span className="text-xs font-mono text-[#00A99D]">{currentRole.badge}</span>
                  <h3 className="text-2xl font-bold">{currentRole.title}</h3>
                  <p className="text-sm font-medium text-[#95F2ED]">{currentRole.subtitle}</p>
                  <p className="text-sm text-[#9FAEAD] leading-relaxed">{currentRole.description}</p>
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(currentRole.capabilities || []).map((cap: string, i: number) => (
                    <div key={i} tabIndex={0} className="zentro-interactive-dark flex items-start gap-2.5 text-sm text-white/90 bg-[#071415] p-3 rounded-lg border border-white/10">
                      <ShieldCheck className="zentro-card-icon w-4 h-4 text-[#00A99D] shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Modules Deep-Dive */}
      {modules.length > 0 && (
        <section className="bg-[#040C0D] py-16">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-8">
            <div className="max-w-3xl space-y-2">
              <p className="font-mono zentro-eyebrow text-[#00A99D]">
                {modules.length} Core Modules
              </p>
              <h2 className="zentro-section-heading">Complete Module Architecture</h2>
              <p className="text-sm text-[#9FAEAD]">{product.modulesIntro}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-2">
                {modules.map((m: any, idx: number) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModule(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-all flex items-center gap-3 ${
                      activeModule === idx
                        ? 'bg-[#087F7B]/20 border-[#00A99D] text-white'
                        : 'bg-[#071415] border-white/10 text-[#9FAEAD] hover:text-white'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-[#00A99D] shrink-0" />
                    <span className="truncate">{m.name}</span>
                  </button>
                ))}
              </div>

              {currentModule && (
                <div className="lg:col-span-8 rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 sm:p-8 space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-mono text-[#00A99D]">{currentModule.id}</span>
                    <h3 className="text-2xl font-bold">{currentModule.name}</h3>
                    <p className="text-sm text-[#9FAEAD]">{currentModule.summary}</p>
                  </div>
                  {currentModule.previewImage && (
                    <DeviceMockupFrame
                      screenshotUrl={currentModule.previewImage}
                      title={`${product.name} · ${currentModule.name}`}
                      device="desktop"
                    />
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(currentModule.capabilities || []).map((c: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-white/90">
                        <CheckCircle2 className="w-4 h-4 text-[#00A99D] shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                  {(currentModule.solves || currentModule.value) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs">
                      {currentModule.solves && (
                        <div>
                          <span className="font-mono text-[#00A99D] block mb-1">PROBLEM SOLVED</span>
                          <p className="text-[#9FAEAD]">{currentModule.solves}</p>
                        </div>
                      )}
                      {currentModule.value && (
                        <div>
                          <span className="font-mono text-[#00A99D] block mb-1">BUSINESS VALUE</span>
                          <p className="text-[#9FAEAD]">{currentModule.value}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Workflow */}
      {workflow.length > 0 && (
        <section className="bg-[#F4F7F3] text-[#172524] py-16">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono zentro-eyebrow text-[#087F7B]">End-to-End Workflow</p>
              <h2 className="zentro-section-heading">{product.workflowTitle}</h2>
              <p className="text-sm text-[#526160]">{product.workflowIntro}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {workflow.map((w: any) => (
                <div key={w.step} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-6 border border-[#D6E6E4] space-y-2">
                  <span className="zentro-card-icon inline-block font-mono text-xs font-bold text-[#087F7B]">STEP {w.step}</span>
                  <h3 className="zentro-card-heading zentro-card-title">{w.title}</h3>
                  <p className="text-sm text-[#526160] leading-relaxed">{w.description}</p>
                  {w.outcome && <p className="text-xs font-semibold text-[#006E2D] pt-1">{w.outcome}</p>}
                </div>
              ))}
            </div>
            <div className="pt-4">
              <Link
                to={`/contact?product=${product.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold"
              >
                Request {product.name} Demo <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Business Benefits & Suitable Businesses */}
      {(benefits.length > 0 || plans.length > 0) && (
        <section className="bg-[#071415] text-white py-12 border-t border-[#00A99D]/15">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-12">
            {benefits.length > 0 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <p className="font-mono zentro-eyebrow text-[#00A99D]">BUSINESS BENEFITS</p>
                  <h2 className="zentro-section-heading">Operational Value for Your Business</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {benefits.map((b: any, i: number) => (
                    <div key={i} tabIndex={0} className="zentro-interactive-dark rounded-xl bg-[#040C0D] border border-[#00A99D]/20 p-5 space-y-2">
                      <h3 className="zentro-card-heading zentro-card-title text-[#95F2ED]">{b.title}</h3>
                      <p className="text-sm text-[#B6C7C5] leading-relaxed">{b.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {plans.length > 0 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <p className="font-mono zentro-eyebrow text-[#00A99D]">SUITABLE BUSINESSES</p>
                  <h2 className="zentro-section-heading">Industries & Formats Supported</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {plans.map((pl: any, i: number) => (
                    <div key={i} tabIndex={0} className="zentro-interactive-dark rounded-xl bg-[#040C0D] border border-white/10 p-5 space-y-1.5">
                      <h3 className="zentro-card-title font-bold text-sm text-white">{pl.name}</h3>
                      <p className="text-xs text-[#9FAEAD] leading-relaxed">{pl.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Technical Information & FAQs */}
      {(specs.length > 0 || faqs.length > 0) && (
        <section className="bg-[#F4F7F3] text-[#172524] py-12">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {specs.length > 0 && (
              <div className="lg:col-span-7 space-y-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#087F7B]">TECHNICAL SPECIFICATIONS</p>
                <h2 className="text-2xl font-bold">Architecture & Platform Details</h2>
                <div className="rounded-xl bg-white border border-[#D6E6E4] divide-y divide-[#EEF2EE]">
                  {specs.map((sp: any, i: number) => (
                    <div key={i} className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <span className="font-bold text-[#172524]">{sp.label}</span>
                      <span className="sm:col-span-2 text-[#526160]">{sp.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {faqs.length > 0 && (
              <div className="lg:col-span-5 space-y-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#087F7B]">FREQUENTLY ASKED QUESTIONS</p>
                <h2 className="text-2xl font-bold">Common Questions</h2>
                <div className="space-y-3">
                  {faqs.map((fq: any, i: number) => (
                    <div key={i} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-1.5">
                      <h3 className="zentro-card-title font-bold text-sm">{fq.q}</h3>
                      <p className="text-xs text-[#526160] leading-relaxed">{fq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
