import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, LayoutGrid, List, Search } from 'lucide-react';
import { sanitizeUrl } from '@zentro/utilities';

export const ProjectsPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const projects: any[] = bootstrap?.projects || [];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState<'grid' | 'editorial'>('grid');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = category === 'All' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [projects, query, category]);

  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-10 lg:py-14 border-b border-[#00A99D]/20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-4">
          <p className="font-mono zentro-eyebrow text-[#00A99D]">
            PROJECTS EXPERIENCE CENTRE
          </p>
          <h1 className="zentro-page-heading">
            Sample Projects & Live Demos That Show What We Build.
          </h1>
          <p className="text-[#9FAEAD] zentro-body">
            Explore completed engineering samples and live demonstrations across retail, fitness, healthcare,
            education, and hospitality.
          </p>
        </div>
      </section>

      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 space-y-8">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  category === c
                    ? 'bg-[#087F7B] text-white'
                    : 'bg-white text-[#526160] border border-[#D6E6E4] hover:border-[#087F7B]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#778581] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects..."
                className="pl-9 pr-3 py-1.5 rounded-lg bg-white border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
              />
            </div>
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-lg border ${view === 'grid' ? 'bg-[#087F7B] text-white border-[#087F7B]' : 'bg-white border-[#D6E6E4]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('editorial')}
              aria-label="Editorial list view"
              className={`p-2 rounded-lg border ${view === 'editorial' ? 'bg-[#087F7B] text-white border-[#087F7B]' : 'bg-white border-[#D6E6E4]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listing */}
        <div className={view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
          {filtered.map((proj) => (
            <article
              key={proj.slug}
              className={`rounded-2xl bg-white border border-[#D6E6E4] zentro-card-interactive overflow-hidden ${
                view === 'editorial' ? 'grid grid-cols-1 md:grid-cols-12' : 'flex flex-col justify-between'
              }`}
            >
              <div className={view === 'editorial' ? 'md:col-span-5 bg-[#040C0D] flex items-center justify-center p-2' : 'aspect-video bg-[#040C0D] flex items-center justify-center p-2'}>
                <img
                  src={proj.image}
                  alt={proj.name}
                  loading="lazy"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className={`p-6 flex flex-col justify-between gap-4 ${view === 'editorial' ? 'md:col-span-7' : ''}`}>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase text-[#087F7B]">{proj.category}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EEF2EE] text-[#526160]">
                      {proj.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold">{proj.name}</h2>
                  <p className="text-sm text-[#526160] leading-relaxed">{proj.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EEF2EE]">
                  <Link
                    to={`/projects/${proj.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087F7B] hover:underline"
                  >
                    View Case Details <ArrowRight className="w-4 h-4" />
                  </Link>
                  {proj.live && !proj.live.startsWith('#') ? (
                    <a
                      href={sanitizeUrl(proj.live)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-[#526160] hover:text-[#087F7B]"
                    >
                      Live Demo <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs font-mono text-[#904D00]">Deployment pending</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
