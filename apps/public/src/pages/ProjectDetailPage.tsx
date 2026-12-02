import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { sanitizeUrl } from '@zentro/utilities';
import { trackEvent } from '../lib/api';
import { LiveWebsitePreview } from '../components/LiveWebsitePreview';
import { ScreenshotCarousel } from '../components/ScreenshotCarousel';

export const ProjectDetailPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const { slug } = useParams<{ slug: string }>();
  const projects: any[] = bootstrap?.projects || [];
  const project = projects.find((p) => p.slug === slug);

  useEffect(() => {
    if (project) trackEvent('project_view', `/projects/${project.slug}`, project.slug);
  }, [project?.slug]);

  if (!project) {
    return (
      <div className="min-h-[60vh] bg-[#F4F7F3] flex flex-col items-center justify-center p-8 space-y-4">
        <h1 className="text-3xl font-bold">Project Not Found</h1>
        <Link to="/projects" className="px-5 py-2.5 rounded-lg bg-[#087F7B] text-white text-sm font-semibold">
          Back to Projects
        </Link>
      </div>
    );
  }

  const related = projects.filter((p) => p.slug !== project.slug).slice(0, 3);

  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-14 lg:py-20 border-b border-[#00A99D]/20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-6">
          <Link to="/projects" className="inline-flex items-center gap-2 text-xs font-mono text-[#00A99D] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects Experience Centre
          </Link>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-mono bg-[#003735] text-[#95F2ED]">
                {project.status}
              </span>
              <h1 className="zentro-page-heading">{project.name}</h1>
              <p className="text-sm font-mono text-[#00A99D]">{project.category}</p>
              <p className="text-[#9FAEAD] zentro-body">{project.overview || project.description}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                {project.live && !project.live.startsWith('#') ? (
                  <a
                    href={sanitizeUrl(project.live)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-sm font-semibold"
                  >
                    Open Live Website <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="px-4 py-2 rounded-lg bg-[#904D00]/20 border border-[#904D00]/40 text-amber-300 text-xs font-mono">
                    Deployment URL Pending
                  </span>
                )}
                <Link
                  to={`/contact?project=${project.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#00A99D]/40 text-[#95F2ED] text-sm font-semibold"
                >
                  Request Similar Solution <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#00A99D]/25 bg-[#071415] p-2 shadow-2xl overflow-hidden flex items-center justify-center">
                <img
                  src={project.image}
                  alt={project.name}
                  className="w-full max-h-[420px] object-contain rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white p-6 border border-[#D6E6E4] space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B]">Business Problem</h2>
            <p className="text-sm text-[#526160] leading-relaxed">{project.problem}</p>
          </div>
          <div className="rounded-2xl bg-white p-6 border border-[#D6E6E4] space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B]">Proposed Solution</h2>
            <p className="text-sm text-[#526160] leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* Features */}
        {(project.features || []).length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Key Capabilities & Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {project.features.map((f: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 bg-white p-4 rounded-xl border border-[#D6E6E4] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#087F7B] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Single-Screen Automatic Project Screenshot Carousel */}
        {(project.shots || []).length > 0 && (
          <ScreenshotCarousel
            shots={project.shots}
            settings={project.carouselSettings}
            title="Project Screenshots"
          />
        )}

        {/* Interactive Live Website Preview */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold">Live Website Preview</h2>
          <LiveWebsitePreview
            liveUrl={project.live}
            title={project.name}
            fallbackImage={project.image}
            screenshots={[
              ...(project.image ? [project.image] : []),
              ...((project.shots || []).map((s: any) => (typeof s === 'string' ? s : s.src)).filter(Boolean)),
            ]}
            previewSettings={project.previewSettings}
          />
        </div>

        {/* Related Projects */}
        {related.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-[#D6E6E4]">
            <h2 className="text-xl font-bold">Related Engineering Samples</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/projects/${r.slug}`}
                  className="rounded-xl bg-white p-4 border border-[#D6E6E4] hover:border-[#087F7B] transition-colors"
                >
                  <div className="text-xs font-mono text-[#087F7B]">{r.category}</div>
                  <div className="font-bold mt-1">{r.name}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
