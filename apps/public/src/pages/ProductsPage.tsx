import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Play, Search, CheckCircle2 } from 'lucide-react';
import { DeviceMockupFrame } from '@zentro/three-d';
import { sanitizeUrl } from '@zentro/utilities';

export const ProductsPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const products: any[] = bootstrap?.products || [];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [compareMode, setCompareMode] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === 'All' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortSummary?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, query, category]);

  return (
    <div className="bg-[#040C0D] text-white min-h-screen">
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 lg:py-16 space-y-10">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono zentro-eyebrow text-[#00A99D]">
            ZENTRO NETWORKS · IN-HOUSE SOFTWARE PRODUCTS
          </p>
          <h1 className="zentro-page-heading">
            Technology Built to Make Businesses Better.
          </h1>
          <p className="text-[#9FAEAD] zentro-body">
            Alongside bespoke client engineering, Zentro Networks designs, builds, and operates its own
            proprietary software platforms—crafted to simplify complex daily operations.
          </p>
        </div>

        {/* Unobtrusive Search, Category Filter & Comparison Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#00A99D]/20 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-[#087F7B] text-white'
                    : 'bg-[#071415] text-[#9FAEAD] hover:text-white border border-[#00A99D]/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#778581] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="pl-9 pr-3 py-1.5 rounded-lg bg-[#071415] border border-[#00A99D]/25 text-sm text-white placeholder-[#778581] focus:outline-none focus:border-[#00A99D]"
              />
            </div>
            {products.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareMode((v) => !v)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  compareMode
                    ? 'bg-[#00A99D] text-[#040C0D] border-[#00A99D]'
                    : 'border-[#00A99D]/30 text-[#95F2ED] hover:bg-[#071415]'
                }`}
              >
                {compareMode ? 'Hide Comparison' : 'Compare Platforms'}
              </button>
            )}
          </div>
        </div>

        {/* Optional Product Comparison Table */}
        {compareMode && products.length >= 2 && (
          <div className="rounded-2xl border border-[#00A99D]/30 bg-[#071415] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#00A99D]/20 text-xs font-mono uppercase text-[#00A99D]">
                <tr>
                  <th className="p-4">Capability</th>
                  {products.map((p) => (
                    <th key={p.slug} className="p-4 text-white">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-[#9FAEAD]">
                <tr>
                  <td className="p-4 font-semibold text-white">Category</td>
                  {products.map((p) => <td key={p.slug} className="p-4">{p.category}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">User Roles</td>
                  {products.map((p) => (
                    <td key={p.slug} className="p-4">{(p.roles || []).map((r: any) => r.title).join(', ')}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">Core Modules</td>
                  {products.map((p) => <td key={p.slug} className="p-4 tabular-nums">{(p.modules || []).length} Modules</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Flagship Product Presentations */}
        <div className="space-y-12">
          {filtered.map((prod) => (
            <article
              key={prod.slug}
              tabIndex={0}
              className="zentro-interactive-dark rounded-2xl border border-[#00A99D]/25 bg-[#071415] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-mono bg-[#003735] text-[#95F2ED]">
                  {prod.badge}
                </span>
                <h2 className="zentro-section-heading">{prod.name}</h2>
                <p className="text-[#00A99D] font-medium text-sm sm:text-base">{prod.tagline}</p>
                <p className="text-[#9FAEAD] text-sm leading-relaxed">{prod.shortSummary}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {(prod.highlights || []).map((h: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-white/90">
                      <CheckCircle2 className="w-4 h-4 text-[#00A99D] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3 pt-3">
                  <Link
                    to={`/products/${prod.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold"
                  >
                    {prod.ctaText || 'Explore Product'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/demo-theatre?product=${prod.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#00A99D]/30 text-[#95F2ED] hover:bg-[#0E1D1E] text-sm font-semibold"
                  >
                    <Play className="w-4 h-4" />
                    Demo Theatre
                  </Link>
                  {prod.liveUrl && (
                    <a
                      href={sanitizeUrl(prod.liveUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/15 text-white/85 hover:text-white text-sm"
                    >
                      Live App <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
              <div className="lg:col-span-6">
                <DeviceMockupFrame
                  screenshotUrl={prod.heroImage || '/products/buildmart-cover.png'}
                  title={prod.name}
                  device="desktop"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
