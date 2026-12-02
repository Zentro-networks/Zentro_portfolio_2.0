import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Globe,
  Layers,
  LifeBuoy,
  PenTool,
  Search,
  Smartphone,
  Workflow,
} from 'lucide-react';
import { PageRenderer } from '@zentro/renderer';
import { ZentroLogo } from '@zentro/ui';
import { fetchPublicPage, searchPortfolio } from '../lib/api';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Code2, Globe, Smartphone, PenTool, Cloud, Compass, LifeBuoy, Workflow, Layers,
};

const FRAME = 'max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12';

export const ServicesPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const services: any[] = bootstrap?.services || [];
  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-10 lg:py-14 border-b border-[#00A99D]/20">
        <div className={`${FRAME} space-y-3`}>
          <p className="font-mono zentro-eyebrow text-[#00A99D]">SERVICES EXPERIENCE CENTRE</p>
          <h1 className="zentro-page-heading">Technology services for every stage of your digital journey</h1>
          <p className="text-[#B6C7C5] zentro-body">
            From defining a new product to improving an existing system, our services bring planning, design,
            engineering and ongoing support together. Choose the capability that matches your business needs, or
            discuss a combined solution with us.
          </p>
        </div>
      </section>
      <section className={`${FRAME} py-10 grid grid-cols-1 md:grid-cols-2 gap-5`}>
        {services.map((s) => {
          const Icon = ICON_MAP[s.icon] || Code2;
          const techMeta = s.technologies || {};
          return (
            <article key={s.slug} id={s.slug} tabIndex={0} className="zentro-card-interactive rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-3">
              <div className="zentro-card-icon w-10 h-10 rounded-xl bg-[#087F7B]/12 text-[#087F7B] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="zentro-card-heading zentro-card-title">{s.name}</h2>
              <p className="text-sm font-medium text-[#087F7B]">{s.shortDescription}</p>
              <p className="text-sm text-[#526160] leading-relaxed">{s.fullDescription}</p>
              {techMeta.suitableFor && (
                <p className="text-xs text-[#526160]">
                  <span className="font-semibold text-[#172524]">Suitable for:</span> {techMeta.suitableFor}
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {(s.deliverables || []).map((d: string, i: number) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-[#EEF2EE] text-[#172524]">{d}</span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to={`/services/${s.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087F7B] hover:underline">
                  View Service Details <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to={`/contact?service=${encodeURIComponent(s.name)}`} className="text-xs font-mono text-[#526160] hover:text-[#087F7B]">
                  Enquire →
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};

export const ServiceDetailPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const { slug } = useParams<{ slug: string }>();
  const services: any[] = bootstrap?.services || [];
  const svc = services.find((s) => s.slug === slug);

  if (!svc) {
    return (
      <div className="min-h-[60vh] bg-[#F4F7F3] flex flex-col items-center justify-center p-8 space-y-4">
        <h1 className="text-2xl font-bold">Service Not Found</h1>
        <Link to="/services" className="px-5 py-2.5 rounded-lg bg-[#087F7B] text-white text-sm font-semibold">
          Back to Services
        </Link>
      </div>
    );
  }

  const techMeta = svc.technologies || {};
  const Icon = ICON_MAP[svc.icon] || Code2;

  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-12 lg:py-16 border-b border-[#00A99D]/20">
        <div className={`${FRAME} space-y-4`}>
          <Link to="/services" className="inline-flex items-center gap-2 text-xs font-mono text-[#00A99D] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Services Experience Centre
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#087F7B]/20 text-[#00A99D] flex items-center justify-center">
              <Icon className="w-6 h-6" />
            </div>
            <h1 className="zentro-page-heading">{svc.name}</h1>
          </div>
          <p className="text-[#95F2ED] zentro-body">{svc.shortDescription}</p>
        </div>
      </section>

      <section className={`${FRAME} py-12 space-y-8`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B]">Service Overview</h2>
            <p className="text-sm sm:text-base text-[#526160] leading-relaxed">{svc.fullDescription}</p>
            {techMeta.approach && (
              <div className="pt-2 border-t border-[#EEF2EE]">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#087F7B] mb-1">Delivery Approach</h3>
                <p className="text-sm text-[#526160]">{techMeta.approach}</p>
              </div>
            )}
            {techMeta.businessValue && (
              <div className="pt-2 border-t border-[#EEF2EE]">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#087F7B] mb-1">Business Value</h3>
                <p className="text-sm text-[#172524] font-medium">{techMeta.businessValue}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-3">
              <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B]">Expected Deliverables</h2>
              <ul className="space-y-2">
                {(svc.deliverables || []).map((d: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#087F7B] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            {techMeta.suitableFor && (
              <div className="rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-2">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B]">Suitable For</h2>
                <p className="text-sm text-[#526160]">{techMeta.suitableFor}</p>
              </div>
            )}
            <Link
              to={`/contact?service=${encodeURIComponent(svc.name)}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#087F7B] hover:bg-[#00A99D] text-white font-semibold text-sm"
            >
              Discuss {svc.name} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export const AboutPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const company = bootstrap?.settings?.company_info || {};
  const technologies: any[] = bootstrap?.technologies || [];
  const team: any[] = bootstrap?.team || [];
  const values: any[] = company.values || [];
  const disciplines: any[] = company.disciplines || [];
  const process: any[] = company.process || [];

  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-10 lg:py-14 border-b border-[#00A99D]/20">
        <div className={`${FRAME} space-y-4`}>
          <p className="font-mono zentro-eyebrow text-[#00A99D]">ABOUT ZENTRO NETWORKS</p>
          <h1 className="zentro-page-heading">{company.aboutTitle || 'Engineering meaningful digital experiences'}</h1>
          <div className="space-y-3 max-w-[65ch]">
            {String(company.aboutOverview || company.mission || '')
              .split(/\n\n+|(?<=\.)\s+(?=[A-Z])/)
              .reduce((acc: string[], s: string) => {
                const trimmed = s.trim();
                if (!trimmed) return acc;
                if (acc.length === 0 || acc[acc.length - 1].length > 180) acc.push(trimmed);
                else acc[acc.length - 1] = `${acc[acc.length - 1]} ${trimmed}`;
                return acc;
              }, [])
              .map((para, i) => (
                <p key={i} className="text-[#B6C7C5] zentro-body">
                  {para}
                </p>
              ))}
          </div>
        </div>
      </section>

      <section className={`${FRAME} py-10 space-y-10`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div tabIndex={0} className="zentro-card-interactive rounded-2xl bg-white p-6 border border-[#D6E6E4] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="zentro-card-icon w-8 h-8 rounded-lg bg-[#087F7B]/12 text-[#087F7B] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <h2 className="zentro-eyebrow zentro-card-title text-[#087F7B]">Mission</h2>
            </div>
            <p className="zentro-body text-sm text-[#526160]">{company.mission}</p>
          </div>
          <div tabIndex={0} className="zentro-card-interactive rounded-2xl bg-white p-6 border border-[#D6E6E4] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="zentro-card-icon w-8 h-8 rounded-lg bg-[#087F7B]/12 text-[#087F7B] flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <h2 className="zentro-eyebrow zentro-card-title text-[#087F7B]">Vision</h2>
            </div>
            <p className="zentro-body text-sm text-[#526160]">{company.vision}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="zentro-section-heading">Core Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {values.map((v: any, idx: number) => {
              const title = typeof v === 'string' ? v : v.title;
              const desc = typeof v === 'string' ? '' : v.description;
              return (
                <div key={idx} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-5 border border-[#D6E6E4] space-y-1.5">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <CheckCircle2 className="zentro-card-icon w-4 h-4 text-[#087F7B] shrink-0" />
                    <span className="zentro-card-title">{title}</span>
                  </div>
                  {desc && <p className="text-xs sm:text-sm text-[#526160] leading-relaxed pl-6">{desc}</p>}
                </div>
              );
            })}
          </div>
        </div>

        {disciplines.length > 0 && (
          <div className="space-y-4">
            <h2 className="zentro-section-heading">Our Disciplines</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {disciplines.map(([icon, title, desc]: any, idx: number) => {
                const Icon = ICON_MAP[icon] || Code2;
                return (
                  <div key={idx} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-5 border border-[#D6E6E4] space-y-2.5">
                    <div className="zentro-card-icon w-10 h-10 rounded-xl bg-[#087F7B]/12 text-[#087F7B] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="zentro-card-heading zentro-card-title">{title}</div>
                    <p className="text-xs sm:text-sm text-[#526160] leading-relaxed">{desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {process.length > 0 && (
          <div className="space-y-4">
            <h2 className="zentro-section-heading">Client Engagement Process</h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {process.map((p: any) => (
                <div key={p.step} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-4 border border-[#D6E6E4] space-y-1.5">
                  <div className="zentro-card-icon text-xs font-mono text-[#087F7B] font-bold">{p.step}</div>
                  <div className="zentro-card-title font-bold text-sm">{p.title}</div>
                  <p className="text-xs text-[#526160] leading-relaxed">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="zentro-section-heading">Technology Ecosystem</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {technologies.map((t) => (
              <div key={t.slug} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white p-4 border border-[#D6E6E4] space-y-1">
                <span className="zentro-card-icon inline-block text-[11px] font-mono text-[#087F7B]">{t.category}</span>
                <div className="zentro-card-title font-bold">{t.name}</div>
                {t.description && <p className="text-xs text-[#526160] leading-relaxed">{t.description}</p>}
              </div>
            ))}
          </div>
        </div>

        {team.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Leadership & Team</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {team.map((m) => (
                <div key={m.id} className="rounded-xl bg-white p-5 border border-[#D6E6E4]">
                  <div className="font-bold text-lg">{m.name}</div>
                  <div className="text-xs font-mono text-[#087F7B]">{m.designation}</div>
                  <p className="text-sm text-[#526160] mt-2">{m.bio}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export const ExpertisePage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const company = bootstrap?.settings?.company_info || {};
  const expertise: any[] = company.expertise || [];
  const technologies: any[] = bootstrap?.technologies || [];
  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-10 lg:py-14 border-b border-[#00A99D]/20">
        <div className={`${FRAME} space-y-3`}>
          <p className="font-mono zentro-eyebrow text-[#00A99D]">ENGINEERING EXPERTISE</p>
          <h1 className="zentro-page-heading">Engineering, design and technology working together</h1>
          <p className="text-[#B6C7C5] zentro-body">
            We approach technology as a set of tools for solving business problems. Our documented technology ecosystem
            spans frontend interfaces, backend systems, databases, deployment and collaborative development.
          </p>
        </div>
      </section>
      <section className={`${FRAME} py-10 space-y-10`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {expertise.map(([icon, title, desc, tags]: any, idx: number) => {
            const Icon = ICON_MAP[icon] || Code2;
            return (
              <div key={idx} tabIndex={0} className="zentro-card-interactive rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-3">
                <div className="zentro-card-icon w-11 h-11 rounded-xl bg-[#087F7B]/12 text-[#087F7B] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="zentro-card-heading zentro-card-title">{title}</h2>
                <p className="text-sm text-[#526160] leading-relaxed">{desc}</p>
                <div className="flex flex-wrap gap-2">
                  {(tags || []).map((tag: string) => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-[#EEF2EE] text-[#172524]">{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <h2 className="zentro-section-heading">Core Technologies & Applications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {technologies.map((t) => (
              <div key={t.slug} tabIndex={0} className="zentro-card-interactive rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-1.5">
                <span className="zentro-card-icon inline-block text-[11px] font-mono text-[#087F7B]">{t.category}</span>
                <div className="zentro-card-title font-bold text-base">{t.name}</div>
                <p className="text-xs text-[#526160] leading-relaxed">{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export const ArchitecturePage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const products: any[] = bootstrap?.products || [];
  return (
    <div className="bg-[#040C0D] text-white min-h-screen py-12">
      <div className={`${FRAME} space-y-8`}>
        <div className="space-y-2">
          <p className="font-mono zentro-eyebrow text-[#00A99D]">SYSTEM TOPOLOGY</p>
          <h1 className="zentro-page-heading">Interactive Architecture & Workflow Studio</h1>
        </div>
        {products.map((prod) => (
          <div key={prod.slug} className="rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 sm:p-8 space-y-6">
            <h2 className="text-2xl font-bold">{prod.name} Architecture</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#00A99D]">INPUTS & CHANNELS</div>
                {(prod.architecture?.inputs || ['Web & QR', 'Mobile Browser', 'Admin Portal']).map((i: string) => (
                  <div key={i} className="p-3 rounded-lg bg-[#040C0D] border border-white/10 text-sm">{i}</div>
                ))}
              </div>
              <div className="p-6 rounded-2xl bg-[#087F7B]/20 border border-[#00A99D] text-center space-y-1">
                <div className="font-bold text-lg">{prod.architecture?.coreTitle || prod.name}</div>
                <div className="text-xs text-[#95F2ED]">{prod.architecture?.coreSubtitle}</div>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#00A99D]">OUTPUTS & TELEMETRY</div>
                {(prod.architecture?.outputs || ['Live Sync', 'Analytics', 'Role Governance']).map((o: string) => (
                  <div key={o} className="p-3 rounded-lg bg-[#040C0D] border border-white/10 text-sm">{o}</div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const run = async (val: string) => {
    setQ(val);
    if (val.trim().length >= 2) {
      setResults(await searchPortfolio(val));
    } else {
      setResults([]);
    }
  };
  return (
    <div className="bg-[#F4F7F3] min-h-[70vh] py-12">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        <h1 className="text-3xl font-bold">Search ZENTRO NETWORKS</h1>
        <div className="relative">
          <Search className="w-5 h-5 text-[#778581] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => run(e.target.value)}
            placeholder="Search products, projects, services, or pages..."
            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border border-[#D6E6E4] text-base focus:outline-none focus:border-[#087F7B]"
          />
        </div>
        <div className="space-y-3">
          {results.map((r, i) => (
            <Link key={i} to={r.url} className="block rounded-xl bg-white p-4 border border-[#D6E6E4] hover:border-[#087F7B]">
              <span className="text-[11px] font-mono uppercase text-[#087F7B]">{r.type}</span>
              <div className="font-bold">{r.title}</div>
              <p className="text-xs text-[#526160]">{r.subtitle}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{ bootstrap: any; docKey: 'privacyPolicy' | 'terms' }> = ({ bootstrap, docKey }) => {
  const doc = bootstrap?.settings?.legal_documents?.[docKey];
  return (
    <div className="bg-[#F4F7F3] min-h-[70vh] py-12">
      <div className="max-w-3xl mx-auto px-4 bg-white rounded-2xl border border-[#D6E6E4] p-8 space-y-4">
        <span className="text-xs font-mono text-[#087F7B]">Version {doc?.version || '1.0'}</span>
        <h1 className="text-3xl font-bold">{doc?.title || 'Legal Document'}</h1>
        <p className="text-sm text-[#526160] leading-relaxed whitespace-pre-wrap">{doc?.content}</p>
      </div>
    </div>
  );
};

export const OfflinePage: React.FC = () => (
  <div className="min-h-[70vh] bg-[#040C0D] text-white flex flex-col items-center justify-center p-8 text-center space-y-4">
    <ZentroLogo placement="offline" size="lg" />
    <h1 className="text-2xl font-bold">You Are Currently Offline</h1>
    <p className="text-sm text-[#9FAEAD] max-w-md">
      Cached ZENTRO NETWORKS portfolio pages remain available. Reconnect to submit enquiries or load new demonstrations.
    </p>
  </div>
);

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[70vh] bg-[#040C0D] text-white flex flex-col items-center justify-center p-8 text-center space-y-4">
    <ZentroLogo placement="offline" size="md" />
    <h1 className="text-4xl font-bold">404 — Page Not Found</h1>
    <p className="text-sm text-[#9FAEAD]">The requested route does not exist on ZENTRO NETWORKS 2.0.</p>
    <Link to="/" className="px-5 py-2.5 rounded-lg bg-[#087F7B] text-white text-sm font-semibold">
      Return Home
    </Link>
  </div>
);

export const DynamicCustomPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchPublicPage(slug).then((p) => {
      setPage(p);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return <div className="min-h-[60vh] bg-[#040C0D] text-white flex items-center justify-center">Loading page...</div>;
  }
  if (!page) return <NotFoundPage />;

  return (
    <PageRenderer
      content={page.content}
      data={{
        products: bootstrap?.products || [],
        projects: bootstrap?.projects || [],
        services: bootstrap?.services || [],
        technologies: bootstrap?.technologies || [],
        onNavigate: (href) => navigate(href),
      }}
    />
  );
};
