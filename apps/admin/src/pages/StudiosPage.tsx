import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react';
import {
  ArrowDown,
  ArrowUp,
  Box,
  Copy,
  Download,
  FolderOpen,
  GitBranch,
  Grid,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Monitor,
  Pencil,
  Play,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { getTemplatesByCategory } from '@zentro/templates';
import { ComponentRenderer } from '@zentro/renderer';
import { NetworkHero3D } from '@zentro/three-d';
import { apiFetch } from '../lib/api';
import { FLOWCHART_PRESETS, type FlowchartPreset } from '../lib/flowchartTemplates';
import { MediaPicker } from '../components/MediaPicker';
import { useFeedback } from '../components/FeedbackContext';

function FlowchartCanvasInner({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onSelectNode,
  onSelectEdge,
  showGrid,
  showMiniMap,
}: any) {
  const { fitView } = useReactFlow();

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={(_e, node) => onSelectNode(node)}
      onEdgeClick={(_e, edge) => onSelectEdge(edge)}
      onPaneClick={() => {
        onSelectNode(null);
        onSelectEdge(null);
      }}
      fitView
      fitViewOptions={{ padding: 0.2 }}
    >
      {showGrid && <Background gap={20} size={1} />}
      <Controls />
      {showMiniMap && <MiniMap />}
      <div className="absolute top-3 right-3 z-10">
        <button
          type="button"
          onClick={() => fitView({ padding: 0.2, duration: 300 })}
          className="px-2.5 py-1 rounded bg-white border border-[#D6E6E4] text-[11px] font-semibold shadow-sm hover:border-[#087F7B]"
        >
          Fit & Center
        </button>
      </div>
    </ReactFlow>
  );
}

export const StudiosPage: React.FC = () => {
  const toast = useFeedback();
  const [activeStudio, setActiveStudio] = useState<'flowchart' | 'cards' | 'animation' | 'three-d' | 'library'>('flowchart');
  const [statusMsg, setStatusMsg] = useState('');
  const [savedComponents, setSavedComponents] = useState<any[]>([]);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [libraryCat, setLibraryCat] = useState('all');
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [saveName, setSaveName] = useState('');
  const [applyModal, setApplyModal] = useState<{
    open: boolean;
    sourceType: 'flowchart' | 'cards' | 'animation' | 'three-d' | 'saved';
    title: string;
    componentPayload: any;
  } | null>(null);
  const [applyPageSlug, setApplyPageSlug] = useState('home');
  const [applySectionId, setApplySectionId] = useState('__new__');
  const [applyPosition, setApplyPosition] = useState<'end' | 'start' | 'before' | 'after' | 'replace'>('end');

  const loadSavedComponents = useCallback(async () => {
    try {
      const res = await apiFetch<{ templates: any[] }>('/api/admin/templates');
      setSavedComponents(res.templates || []);
    } catch {}
  }, []);

  useEffect(() => {
    loadSavedComponents();
  }, [loadSavedComponents]);

  // Flowchart Builder State
  const [activePresetId, setActivePresetId] = useState(FLOWCHART_PRESETS[0].id);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(FLOWCHART_PRESETS[0].nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(FLOWCHART_PRESETS[0].edges);
  const [dirty, setDirty] = useState(false);
  const [history, setHistory] = useState<Array<{ nodes: Node[]; edges: Edge[] }>>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const flowContainerRef = useRef<HTMLDivElement>(null);

  const pushHistory = () => setHistory((h) => [...h.slice(-14), { nodes, edges }]);

  const selectFlowchartTemplate = async (preset: FlowchartPreset) => {
    if (dirty) {
      const ok = await toast.confirm({
        title: 'Replace Flowchart?',
        message: `Replace current unsaved diagram with "${preset.name}"?`,
        confirmLabel: 'Replace',
      });
      if (!ok) return;
    }
    pushHistory();
    setActivePresetId(preset.id);
    setNodes(JSON.parse(JSON.stringify(preset.nodes)));
    setEdges(JSON.parse(JSON.stringify(preset.edges)));
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setDirty(false);
    setStatusMsg(`Loaded "${preset.name}" (${preset.nodes.length} nodes, ${preset.edges.length} edges).`);
    toast.info('Template Loaded', `${preset.name} (${preset.nodes.length} nodes)`);
  };

  const onConnect = useCallback(
    (params: Connection) => {
      pushHistory();
      setDirty(true);
      setEdges((eds) => addEdge({ ...params, animated: true, label: 'Next' }, eds));
    },
    [setEdges, nodes, edges]
  );

  const addFlowNode = () => {
    const label = newNodeLabel.trim() || `Node ${nodes.length + 1}`;
    pushHistory();
    setDirty(true);
    const id = `n_${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        id,
        position: { x: 120 + (nds.length % 4) * 90, y: 80 + nds.length * 40 },
        data: { label, description: '' },
        style: { background: '#071415', color: '#FFFFFF', border: '2px solid #00A99D', borderRadius: '12px', padding: '10px 14px', fontSize: '12px', fontWeight: 600 },
      },
    ]);
    setNewNodeLabel('');
    setSelectedNodeId(id);
  };

  const undoFlow = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setNodes(prev.nodes);
    setEdges(prev.edges);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId);

  const updateSelectedNode = (patch: { label?: string; description?: string; bg?: string; color?: string; border?: string; radius?: string }) => {
    if (!selectedNodeId) return;
    setDirty(true);
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNodeId
          ? {
            ...n,
            data: {
              ...n.data,
              ...(patch.label !== undefined ? { label: patch.label } : {}),
              ...(patch.description !== undefined ? { description: patch.description } : {}),
            },
            style: {
              ...(n.style || {}),
              ...(patch.bg ? { background: patch.bg } : {}),
              ...(patch.color ? { color: patch.color } : {}),
              ...(patch.border ? { border: `2px solid ${patch.border}` } : {}),
              ...(patch.radius ? { borderRadius: patch.radius } : {}),
            },
          }
          : n
      )
    );
  };

  const updateSelectedEdge = (patch: { label?: string; animated?: boolean; dashed?: boolean; stroke?: string }) => {
    if (!selectedEdgeId) return;
    setDirty(true);
    setEdges((eds) =>
      eds.map((e) =>
        e.id === selectedEdgeId
          ? {
            ...e,
            ...(patch.label !== undefined ? { label: patch.label } : {}),
            ...(patch.animated !== undefined ? { animated: patch.animated } : {}),
            style: {
              ...(e.style || {}),
              ...(patch.dashed !== undefined ? { strokeDasharray: patch.dashed ? '6 4' : undefined } : {}),
              ...(patch.stroke ? { stroke: patch.stroke } : {}),
            },
          }
          : e
      )
    );
  };

  const saveFlowchartTemplate = async (asNew = false) => {
    const preset = FLOWCHART_PRESETS.find((p) => p.id === activePresetId);
    const name = saveName.trim() || `Flowchart: ${preset?.name || 'Custom'}`;
    try {
      if (editingTplId && !asNew) {
        await apiFetch(`/api/admin/templates/${editingTplId}`, {
          method: 'PUT',
          body: JSON.stringify({ name, category: 'flowcharts', scope: 'component', config: { nodes, edges, templateId: activePresetId } }),
        });
        toast.success('Flowchart Updated', `Updated "${name}" in Saved Components.`);
      } else {
        const res = await apiFetch<{ id: string }>('/api/admin/templates', {
          method: 'POST',
          body: JSON.stringify({ name, category: 'flowcharts', scope: 'component', config: { nodes, edges, templateId: activePresetId } }),
        });
        setEditingTplId(res.id);
        toast.success('Flowchart Saved', `Saved "${name}" to My Saved Components.`);
      }
      setDirty(false);
      setStatusMsg('Flowchart nodes, edges, and styles saved to Database.');
      loadSavedComponents();
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    }
  };

  const downloadBlob = (filename: string, blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildFlowchartSvgString = () => {
    const minX = Math.min(0, ...nodes.map((n) => n.position.x));
    const minY = Math.min(0, ...nodes.map((n) => n.position.y));
    const maxX = Math.max(600, ...nodes.map((n) => n.position.x + 200));
    const maxY = Math.max(400, ...nodes.map((n) => n.position.y + 90));
    const w = Math.round(maxX - minX + 60);
    const h = Math.round(maxY - minY + 60);
    const ox = 30 - minX;
    const oy = 30 - minY;
    const edgeLines = edges
      .map((e) => {
        const s = nodes.find((n) => n.id === e.source);
        const t = nodes.find((n) => n.id === e.target);
        if (!s || !t) return '';
        return `<line x1="${s.position.x + ox + 75}" y1="${s.position.y + oy + 24}" x2="${t.position.x + ox + 75}" y2="${t.position.y + oy + 24}" stroke="#00A99D" stroke-width="2" />`;
      })
      .join('');
    const nodeBoxes = nodes
      .map((n) => {
        const x = n.position.x + ox;
        const y = n.position.y + oy;
        const lbl = String(n.data?.label || n.id).replace(/[<>&"]/g, '');
        return `<g><rect x="${x}" y="${y}" width="150" height="48" rx="10" fill="#071415" stroke="#00A99D" stroke-width="2" /><text x="${x + 75}" y="${y + 29}" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="12" font-weight="bold" text-anchor="middle">${lbl}</text></g>`;
      })
      .join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#040C0D"/>${edgeLines}${nodeBoxes}</svg>`;
  };

  const exportStudioJson = (kind: string, payload: any) => {
    downloadBlob(`zentro-${kind}-${Date.now()}.json`, new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    toast.success('JSON Exported', `Downloaded ${kind} configuration.`);
  };

  const exportFlowchartSvg = () => {
    downloadBlob(`zentro-flowchart-${Date.now()}.svg`, new Blob([buildFlowchartSvgString()], { type: 'image/svg+xml' }));
    toast.success('SVG Exported', 'Downloaded vector flowchart SVG.');
  };

  const exportFlowchartPng = () => {
    const svgStr = buildFlowchartSvgString();
    const img = new Image();
    const svgUrl = URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 900;
      canvas.height = img.height || 520;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(`zentro-flowchart-${Date.now()}.png`, blob);
        URL.revokeObjectURL(svgUrl);
        toast.success('PNG Exported', 'Downloaded high-resolution PNG.');
      }, 'image/png');
    };
    img.src = svgUrl;
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
        setActiveStudio('flowchart');
        setNodes(parsed.nodes);
        setEdges(parsed.edges);
        if (parsed.templateId) setActivePresetId(parsed.templateId);
        toast.success('Flowchart Imported', `Loaded ${parsed.nodes.length} nodes from JSON.`);
      } else if (Array.isArray(parsed.cards)) {
        setActiveStudio('cards');
        setCards(parsed.cards);
        if (parsed.templateId) setSelectedCardTpl(parsed.templateId);
        if (parsed.theme) setCardTheme(parsed.theme);
        toast.success('Cards Imported', `Loaded ${parsed.cards.length} cards from JSON.`);
      } else if (parsed.preset) {
        setActiveStudio('animation');
        setAnimPreset(parsed.preset);
        if (parsed.duration) setAnimDuration(Number(parsed.duration));
        toast.success('Animation Imported', `Loaded "${parsed.preset}" preset.`);
      } else {
        toast.error('Invalid JSON', 'Unrecognized ZENTRO Studio JSON schema.');
      }
    } catch {
      toast.error('Import Failed', 'Could not parse JSON file.');
    }
    e.target.value = '';
  };

  const toggleFullscreen = () => {
    if (!flowContainerRef.current) return;
    if (!document.fullscreenElement) {
      flowContainerRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => { });
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => { });
    }
  };

  // Card Builder State (12 Variations)
  const cardTemplates = getTemplatesByCategory('cards');
  const [selectedCardTpl, setSelectedCardTpl] = useState(cardTemplates[0]?.id || 'cards-1');
  const [cardTheme, setCardTheme] = useState<'dark' | 'light' | 'teal'>('light');
  const [cardColumns, setCardColumns] = useState(3);
  const [cardAlign, setCardAlign] = useState<'left' | 'center'>('left');
  const [cardSpacing, setCardSpacing] = useState<'compact' | 'normal' | 'spacious'>('normal');
  const [cardRadius, setCardRadius] = useState<'none' | 'md' | 'lg'>('md');
  const [cardAnim, setCardAnim] = useState<'none' | 'fade' | 'fade-down' | 'scale'>('fade');
  const [cardViewport, setCardViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [pagesList, setPagesList] = useState<any[]>([]);
  const [targetPageSlug, setTargetPageSlug] = useState('');
  const [cards, setCards] = useState<any[]>([
    { title: 'Cloud Architecture', description: 'Multi-tenant scalable infrastructure.', icon: 'Cloud', badge: 'Cloud', price: '₹25,000', period: '/ month', metric: '99.9%', author: 'Operations Lead', role: 'Engineering', ctaLabel: 'Explore', ctaHref: '/services', extraDetail: 'Includes automated failover and container orchestration.', image: '/products/buildmart-landing.png' },
    { title: 'Product Engineering', description: 'End-to-end SaaS & POS platforms.', icon: 'Code2', badge: 'SaaS', price: '₹45,000', period: '/ month', metric: '2 Platforms', author: 'Product Team', role: 'SaaS', ctaLabel: 'View Products', ctaHref: '/products', extraDetail: 'Built with React, TypeScript, and resilient REST APIs.', image: '/products/fitness-landing.png' },
    { title: 'UI/UX Systems', description: 'Research-led interfaces.', icon: 'PenTool', badge: 'Design', price: 'Custom', period: '/ project', metric: '8 Services', author: 'Design Studio', role: 'UI/UX', ctaLabel: 'See Work', ctaHref: '/projects', extraDetail: 'Accessibility-checked token system across desktop, tablet, and mobile.', image: '/projects/servora-landing.png' },
  ]);

  useEffect(() => {
    apiFetch('/api/admin/pages')
      .then((d) => {
        if (d.pages?.length) {
          setPagesList(d.pages);
          setTargetPageSlug(d.pages[0].slug);
        }
      })
      .catch(() => { });
  }, []);

  const moveCard = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= cards.length) return;
    const copy = [...cards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(next, 0, moved);
    setCards(copy);
  };

  const duplicateCard = (idx: number) => {
    const copy = [...cards];
    copy.splice(idx + 1, 0, { ...cards[idx], title: `${cards[idx].title} (Copy)` });
    setCards(copy);
  };

  const insertCardIntoPage = async () => {
    if (!targetPageSlug) return;
    const page = pagesList.find((p) => p.slug === targetPageSlug);
    if (!page) return;
    const draft = page.draftContent || { sections: [] };
    const newSection = {
      id: `sec_cards_${Date.now()}`,
      name: `Card Grid (${selectedCardTpl})`,
      visible: true,
      order: (draft.sections?.length || 0) + 1,
      components: [
        {
          id: `comp_cards_${Date.now()}`,
          category: 'cards',
          templateId: selectedCardTpl,
          name: cardTemplates.find((c) => c.id === selectedCardTpl)?.name || 'Card Section',
          visible: true,
          locked: false,
          style: { theme: cardTheme, borderRadius: cardRadius, paddingY: 'lg', shadow: 'sm' },
          animation: { preset: cardAnim, durationMs: 450, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onView', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
          threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
          responsive: {},
          props: { eyebrow: 'FEATURED CARDS', headline: 'Highlights & Capabilities', columns: cardColumns, align: cardAlign, spacing: cardSpacing, cards },
        },
      ],
    };
    await apiFetch(`/api/admin/pages/${encodeURIComponent(targetPageSlug)}/draft`, {
      method: 'PUT',
      body: JSON.stringify({ draftContent: { ...draft, sections: [...(draft.sections || []), newSection] } }),
    });
    setStatusMsg(`Inserted card section into "${page.title}" draft. Preview & publish in Preview Studio.`);
  };

  const openApplyToPage = (
    sourceType: 'flowchart' | 'cards' | 'animation' | 'three-d' | 'saved',
    title: string,
    componentPayload: any
  ) => {
    setApplyPageSlug(pagesList[0]?.slug || 'home');
    setApplySectionId('__new__');
    setApplyPosition('end');
    setApplyModal({ open: true, sourceType, title, componentPayload });
  };

  const confirmApplyToPage = async () => {
    if (!applyModal) return;
    const page = pagesList.find((p) => p.slug === applyPageSlug || p.id === applyPageSlug);
    if (!page) {
      toast.error('Apply Failed', 'Select a valid destination page.');
      return;
    }
    const draft = JSON.parse(JSON.stringify(page.draftContent || { sections: [] }));
    const sections: any[] = Array.isArray(draft.sections) ? [...draft.sections] : [];
    const comp = applyModal.componentPayload;

    if (applySectionId === '__new__' || sections.length === 0) {
      const newSec = {
        id: `sec_studio_${Date.now()}`,
        name: applyModal.title,
        visible: true,
        order: sections.length + 1,
        components: [comp],
      };
      if (applyPosition === 'start') sections.unshift(newSec);
      else sections.push(newSec);
    } else {
      const idx = sections.findIndex((s) => s.id === applySectionId);
      const targetIdx = idx >= 0 ? idx : sections.length - 1;
      const newSec = {
        id: `sec_studio_${Date.now()}`,
        name: applyModal.title,
        visible: true,
        order: targetIdx + 1,
        components: [comp],
      };
      if (applyPosition === 'replace') {
        sections[targetIdx] = { ...sections[targetIdx], components: [comp] };
      } else if (applyPosition === 'before') {
        sections.splice(targetIdx, 0, newSec);
      } else if (applyPosition === 'after') {
        sections.splice(targetIdx + 1, 0, newSec);
      } else if (applyPosition === 'start') {
        sections.unshift(newSec);
      } else {
        sections.push(newSec);
      }
    }

    try {
      await apiFetch(`/api/admin/pages/${page.id}/draft`, {
        method: 'PUT',
        body: JSON.stringify({ content: { ...draft, sections } }),
      });
      toast.success('Applied to Page Draft', `"${applyModal.title}" added to "${page.title}". Review in Preview Studio to publish.`);
      setStatusMsg(`Applied "${applyModal.title}" to "${page.title}" draft.`);
      setApplyModal(null);
    } catch (err: any) {
      toast.error('Apply Failed', err.message);
    }
  };

  const saveCardTemplate = async () => {
    const tpl = cardTemplates.find((c) => c.id === selectedCardTpl);
    const name = saveName.trim() || `Cards: ${tpl?.name || 'Custom'}`;
    try {
      await apiFetch('/api/admin/templates', {
        method: 'POST',
        body: JSON.stringify({
          name,
          category: 'cards',
          scope: 'component',
          config: { templateId: selectedCardTpl, theme: cardTheme, columns: cardColumns, align: cardAlign, spacing: cardSpacing, radius: cardRadius, anim: cardAnim, cards },
        }),
      });
      setStatusMsg('Card configuration saved to My Saved Components.');
      toast.success('Card Saved', `"${name}" saved to My Saved Components.`);
      loadSavedComponents();
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    }
  };

  // Animation & 3D Studio State
  const [animPreset, setAnimPreset] = useState('fade-down');
  const [animDuration, setAnimDuration] = useState(500);
  const [animDelay, setAnimDelay] = useState(0);
  const [animRepeat, setAnimRepeat] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [threeDAutoRotate, setThreeDAutoRotate] = useState(true);
  const [threeDSpeed, setThreeDSpeed] = useState(0.4);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Advanced Editing Studios</h1>
          <p className="text-sm text-[#526160]">8 Flowchart Templates, 12-Variation Card Builder, Live Animation & 3D Configuration</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'flowchart', label: 'Flowchart Builder (8)', icon: GitBranch },
            { id: 'cards', label: 'Card Builder (12)', icon: LayoutGrid },
            { id: 'animation', label: 'Animation Studio', icon: Sparkles },
            { id: 'three-d', label: '3D Studio', icon: Box },
            { id: 'library', label: `My Saved Components (${savedComponents.length})`, icon: FolderOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveStudio(t.id as any)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${activeStudio === t.id ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'
                  }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-[#D6E6E4] hover:border-[#087F7B] cursor-pointer">
            <Upload className="w-4 h-4 text-[#087F7B]" /> Import JSON
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </div>

      {statusMsg && <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold">{statusMsg}</div>}

      {/* 1. FLOWCHART BUILDER (ALL 8 GENUINELY DIFFERENT TEMPLATES) */}
      {activeStudio === 'flowchart' && (
        <div className="space-y-4">
          {/* Visual 8-Template Selector */}
          <div className="rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-3">
            <div className="text-xs font-mono uppercase text-[#087F7B] font-bold">
              Select Flowchart Template (8 Distinct Structures)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {FLOWCHART_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectFlowchartTemplate(preset)}
                  className={`p-2.5 rounded-lg border text-left transition-all ${activePresetId === preset.id
                    ? 'bg-[#087F7B] text-white border-[#087F7B]'
                    : 'bg-[#F4F7F3] border-[#D6E6E4] hover:border-[#087F7B]'
                    }`}
                >
                  <div className="text-[11px] font-bold leading-tight">{preset.name}</div>
                  <div className={`text-[10px] mt-1 ${activePresetId === preset.id ? 'text-white/85' : 'text-[#526160]'}`}>
                    {preset.nodes.length} nodes · {preset.edges.length} links
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div ref={flowContainerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#F4F7F3] rounded-xl">
            {/* Canvas + Toolbar */}
            <div className="lg:col-span-9 rounded-xl bg-white border border-[#D6E6E4] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newNodeLabel}
                    onChange={(e) => setNewNodeLabel(e.target.value)}
                    placeholder="New node label..."
                    className="px-3 py-1.5 rounded-lg border border-[#D6E6E4] text-xs"
                  />
                  <button type="button" onClick={addFlowNode} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#087F7B] text-white text-xs font-semibold">
                    <Plus className="w-3.5 h-3.5" /> Add Node
                  </button>
                  <button type="button" onClick={undoFlow} disabled={!history.length} className="p-1.5 rounded border border-[#D6E6E4] disabled:opacity-40" title="Undo">
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setShowGrid((g) => !g)} className={`p-1.5 rounded border ${showGrid ? 'bg-[#087F7B]/10 border-[#087F7B]' : 'border-[#D6E6E4]'}`} title="Toggle Grid">
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setShowMiniMap((m) => !m)} className={`px-2 py-1 rounded border text-[11px] font-mono ${showMiniMap ? 'bg-[#087F7B]/10 border-[#087F7B]' : 'border-[#D6E6E4]'}`}>
                    MiniMap
                  </button>
                  <button type="button" onClick={toggleFullscreen} className="p-1.5 rounded border border-[#D6E6E4]" title="Fullscreen">
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Component name..."
                    className="px-2.5 py-1.5 rounded-lg border border-[#D6E6E4] text-xs w-36"
                  />
                  <button type="button" onClick={() => saveFlowchartTemplate(false)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071415] text-white text-xs font-semibold">
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                  <button type="button" onClick={() => exportStudioJson('flowchart', { templateId: activePresetId, nodes, edges })} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E6E4] text-xs font-semibold" title="Export JSON">
                    <Download className="w-3.5 h-3.5" /> JSON
                  </button>
                  <button type="button" onClick={exportFlowchartSvg} className="px-2.5 py-1.5 rounded-lg border border-[#D6E6E4] text-xs font-semibold">
                    SVG
                  </button>
                  <button type="button" onClick={exportFlowchartPng} className="px-2.5 py-1.5 rounded-lg border border-[#D6E6E4] text-xs font-semibold">
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openApplyToPage('flowchart', saveName.trim() || 'Flowchart Diagram', {
                        id: `comp_flow_${Date.now()}`,
                        category: 'flowcharts',
                        templateId: 'flowchart-linear',
                        name: saveName.trim() || 'Flowchart Diagram',
                        visible: true,
                        locked: false,
                        style: { theme: 'light', borderRadius: 'md', paddingY: 'lg', shadow: 'sm' },
                        animation: { preset: 'fade', durationMs: 450, delayMs: 0, easing: 'ease', direction: 'up', trigger: 'onView', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                        threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: false, rotationSpeed: 0.5, floatingEffect: false, cursorInteraction: false, lightingIntensity: 1, backgroundColor: '#040C0D', mobileEnabled: false },
                        responsive: {},
                        props: {
                          eyebrow: 'WORKFLOW ARCHITECTURE',
                          headline: saveName.trim() || 'Interactive Architecture Flow',
                          steps: nodes.map((n, i) => ({
                            step: String(i + 1).padStart(2, '0'),
                            title: String(n.data?.label || `Step ${i + 1}`),
                            description: String(n.data?.description || ''),
                          })),
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
                  >
                    <Rocket className="w-3.5 h-3.5" /> Apply to Page
                  </button>
                </div>
              </div>

              <div className="h-[540px] rounded-xl border border-[#D6E6E4] overflow-hidden bg-[#F4F7F3] relative">
                <ReactFlowProvider>
                  <FlowchartCanvasInner
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onSelectNode={(n: Node | null) => {
                      setSelectedNodeId(n?.id || null);
                      setSelectedEdgeId(null);
                    }}
                    onSelectEdge={(e: Edge | null) => {
                      setSelectedEdgeId(e?.id || null);
                      setSelectedNodeId(null);
                    }}
                    showGrid={showGrid}
                    showMiniMap={showMiniMap}
                  />
                </ReactFlowProvider>
              </div>
            </div>

            {/* Node & Edge Property Inspector */}
            <div className="lg:col-span-3 rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-4 text-xs">
              <h2 className="font-bold text-xs font-mono uppercase text-[#087F7B]">Element Inspector</h2>
              {selectedNode ? (
                <div className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1">Node Title</label>
                    <input
                      type="text"
                      value={String(selectedNode.data?.label || '')}
                      onChange={(e) => updateSelectedNode({ label: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={String(selectedNode.data?.description || '')}
                      onChange={(e) => updateSelectedNode({ description: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold mb-1">Shape</label>
                      <select
                        value={String(selectedNode.style?.borderRadius || '12px')}
                        onChange={(e) => updateSelectedNode({ radius: e.target.value })}
                        className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]"
                      >
                        <option value="4px">Rectangle</option>
                        <option value="12px">Rounded</option>
                        <option value="9999px">Pill / Loop</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Background</label>
                      <input
                        type="color"
                        value={String(selectedNode.style?.background || '#071415')}
                        onChange={(e) => updateSelectedNode({ bg: e.target.value })}
                        className="w-full h-8 rounded border border-[#D6E6E4]"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const clone: Node = {
                          ...JSON.parse(JSON.stringify(selectedNode)),
                          id: `n_${Date.now()}`,
                          position: { x: selectedNode.position.x + 40, y: selectedNode.position.y + 40 },
                        };
                        setNodes((nds) => [...nds, clone]);
                      }}
                      className="flex-1 py-1.5 rounded border border-[#D6E6E4] font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
                        setSelectedNodeId(null);
                      }}
                      className="px-3 py-1.5 rounded bg-[#FFEDEA] text-[#BA1A1A] font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : selectedEdge ? (
                <div className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1">Connector Label</label>
                    <input
                      type="text"
                      value={String(selectedEdge.label || '')}
                      onChange={(e) => updateSelectedEdge({ label: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                    />
                  </div>
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedEdge.animated)}
                      onChange={(e) => updateSelectedEdge({ animated: e.target.checked })}
                    />
                    Animated Flow
                  </label>
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedEdge.style?.strokeDasharray)}
                      onChange={(e) => updateSelectedEdge({ dashed: e.target.checked })}
                    />
                    Dashed Line
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id));
                      setSelectedEdgeId(null);
                    }}
                    className="w-full py-1.5 rounded bg-[#FFEDEA] text-[#BA1A1A] font-semibold"
                  >
                    Delete Connection
                  </button>
                </div>
              ) : (
                <p className="text-[#778581]">Click any node or connector line on the canvas to edit its properties.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CARD BUILDER */}
      {activeStudio === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-4 text-xs">
            <h2 className="font-bold text-sm">Card Configuration (12 Variations)</h2>
            <div>
              <label className="block font-semibold mb-1">Card Template Variation</label>
              <select value={selectedCardTpl} onChange={(e) => setSelectedCardTpl(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]">
                {cardTemplates.map((ct) => (
                  <option key={ct.id} value={ct.id}>{ct.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold mb-1">Theme</label>
                <select value={cardTheme} onChange={(e) => setCardTheme(e.target.value as any)} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value="light">Editorial Light</option>
                  <option value="dark">Obsidian Dark</option>
                  <option value="teal">Teal</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Columns</label>
                <select value={cardColumns} onChange={(e) => setCardColumns(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value={2}>2 Columns</option>
                  <option value={3}>3 Columns</option>
                  <option value={4}>4 Columns</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Alignment</label>
                <select value={cardAlign} onChange={(e) => setCardAlign(e.target.value as any)} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Spacing</label>
                <select value={cardSpacing} onChange={(e) => setCardSpacing(e.target.value as any)} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Border Radius</label>
                <select value={cardRadius} onChange={(e) => setCardRadius(e.target.value as any)} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value="none">Sharp</option>
                  <option value="md">Rounded</option>
                  <option value="lg">Extra Rounded</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Animation</label>
                <select value={cardAnim} onChange={(e) => setCardAnim(e.target.value as any)} className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]">
                  <option value="none">None</option>
                  <option value="fade">Fade</option>
                  <option value="fade-down">Fade Down</option>
                  <option value="scale">Scale</option>
                </select>
              </div>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {cards.map((c, idx) => (
                <div key={idx} className="p-2.5 rounded bg-[#F4F7F3] border border-[#D6E6E4] space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Card {idx + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => moveCard(idx, -1)} title="Move up" className="p-0.5 text-[#526160] hover:text-[#087F7B]"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveCard(idx, 1)} title="Move down" className="p-0.5 text-[#526160] hover:text-[#087F7B]"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => duplicateCard(idx)} title="Duplicate" className="p-0.5 text-[#526160] hover:text-[#087F7B]"><Copy className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setCards(cards.filter((_, i) => i !== idx))} className="text-[#BA1A1A] font-semibold ml-1">Delete</button>
                    </div>
                  </div>
                  <input type="text" placeholder="Title" value={c.title} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, title: e.target.value } : x))} className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                  <input type="text" placeholder="Description" value={c.description || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, description: e.target.value } : x))} className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                  <div className="grid grid-cols-2 gap-1.5">
                    {(selectedCardTpl === 'cards-8' || selectedCardTpl === 'cards-9') && (
                      <input type="text" placeholder={selectedCardTpl === 'cards-8' ? 'Price (e.g. ₹25,000)' : 'Metric (e.g. 99.9%)'} value={selectedCardTpl === 'cards-8' ? (c.price || '') : (c.metric || '')} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, price: e.target.value, metric: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    )}
                    {selectedCardTpl === 'cards-8' && (
                      <input type="text" placeholder="Period (/ month)" value={c.period || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, period: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    )}
                    {(selectedCardTpl === 'cards-2' || selectedCardTpl === 'cards-4' || selectedCardTpl === 'cards-12') && (
                      <select value={c.icon || 'Code2'} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, icon: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white">
                        {['Code2', 'Cloud', 'PenTool', 'Globe', 'Smartphone', 'Layers', 'Workflow', 'Compass', 'LifeBuoy'].map((ic) => (
                          <option key={ic} value={ic}>{ic}</option>
                        ))}
                      </select>
                    )}
                    <input type="text" placeholder="Badge / Category" value={c.badge || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, badge: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                  </div>
                  {(selectedCardTpl === 'cards-7' || selectedCardTpl === 'cards-11') && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <input type="text" placeholder="Author / Name" value={c.author || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, author: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                      <input type="text" placeholder="Designation / Role" value={c.role || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, role: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    </div>
                  )}
                  {(selectedCardTpl === 'cards-4' || selectedCardTpl === 'cards-5' || selectedCardTpl === 'cards-6' || selectedCardTpl === 'cards-8') && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <input type="text" placeholder="CTA Label" value={c.ctaLabel || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, ctaLabel: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                      <input type="text" placeholder="CTA Link (/contact)" value={c.ctaHref || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, ctaHref: e.target.value } : x))} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    </div>
                  )}
                  {selectedCardTpl === 'cards-12' && (
                    <input type="text" placeholder="Expandable Extra Detail" value={c.extraDetail || ''} onChange={(e) => setCards(cards.map((x, i) => i === idx ? { ...x, extraDetail: e.target.value } : x))} className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                  )}
                  {(selectedCardTpl === 'cards-3' || selectedCardTpl === 'cards-5' || selectedCardTpl === 'cards-6' || selectedCardTpl === 'cards-7' || selectedCardTpl === 'cards-12') && (
                    <MediaPicker label="Card Image" value={c.image || ''} onChange={(url) => setCards(cards.map((x, i) => i === idx ? { ...x, image: url } : x))} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCards([...cards, { title: `Card ${cards.length + 1}`, description: 'Configurable card item.', icon: 'Layers', badge: 'Feature', price: 'Custom', period: '/ month', metric: '100%', ctaLabel: 'Explore', ctaHref: '/products', extraDetail: 'Additional specification details.', image: '/products/buildmart-landing.png' }])}
                className="flex-1 py-2 rounded-lg bg-[#087F7B] text-white font-semibold"
              >
                + Add Card
              </button>
              <button
                type="button"
                onClick={saveCardTemplate}
                className="px-3 py-2 rounded-lg bg-[#071415] text-white font-semibold"
              >
                Save
              </button>
            </div>
            <div className="pt-2 border-t border-[#D6E6E4] space-y-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => exportStudioJson('cards', { templateId: selectedCardTpl, theme: cardTheme, columns: cardColumns, align: cardAlign, spacing: cardSpacing, radius: cardRadius, anim: cardAnim, cards })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D6E6E4] font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Export JSON
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openApplyToPage('cards', `Card Grid (${selectedCardTpl})`, {
                      id: `comp_cards_${Date.now()}`,
                      category: 'cards',
                      templateId: selectedCardTpl,
                      name: cardTemplates.find((c) => c.id === selectedCardTpl)?.name || 'Card Section',
                      visible: true,
                      locked: false,
                      style: { theme: cardTheme, borderRadius: cardRadius, paddingY: 'lg', shadow: 'sm' },
                      animation: { preset: cardAnim, durationMs: 450, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onView', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                      threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
                      responsive: {},
                      props: { eyebrow: 'FEATURED CARDS', headline: 'Highlights & Capabilities', columns: cardColumns, align: cardAlign, spacing: cardSpacing, cards },
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#087F7B] text-white font-semibold"
                >
                  <Rocket className="w-3.5 h-3.5" /> Apply to Page
                </button>
              </div>
              {pagesList.length > 0 && (
                <div className="flex gap-1.5">
                  <select value={targetPageSlug} onChange={(e) => setTargetPageSlug(e.target.value)} className="flex-1 px-2 py-1.5 rounded border border-[#D6E6E4]">
                    {pagesList.map((p) => (
                      <option key={p.slug} value={p.slug}>{p.title} ({p.slug})</option>
                    ))}
                  </select>
                  <button type="button" onClick={insertCardIntoPage} className="px-3 py-1.5 rounded bg-[#00A99D] text-[#040C0D] font-bold">
                    Quick Insert
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center justify-between bg-white px-4 py-2 rounded-xl border border-[#D6E6E4] text-xs">
              <span className="font-semibold text-[#526160]">Live Card Preview ({cardTemplates.find((c) => c.id === selectedCardTpl)?.name})</span>
              <div className="flex gap-1">
                {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setCardViewport(vp)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold capitalize ${cardViewport === vp ? 'bg-[#087F7B] text-white' : 'bg-[#F4F7F3] text-[#526160]'}`}
                  >
                    {vp === 'desktop' ? <Monitor className="w-3.5 h-3.5" /> : vp === 'tablet' ? <Tablet className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
                    {vp}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#D6E6E4] bg-[#040C0D]/5 p-2 flex justify-center">
              <div style={{ width: cardViewport === 'mobile' ? 390 : cardViewport === 'tablet' ? 768 : '100%' }} className="transition-all duration-200 rounded-xl overflow-hidden border border-[#D6E6E4] bg-white">
                <ComponentRenderer
                  viewport={cardViewport}
                  component={{
                    id: 'preview_cards',
                    category: 'cards',
                    templateId: selectedCardTpl,
                    name: 'Card Preview',
                    visible: true,
                    locked: false,
                    style: { theme: cardTheme, borderRadius: cardRadius, paddingY: 'lg', shadow: 'sm' },
                    animation: { preset: cardAnim as any, durationMs: 450, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onLoad', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                    threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
                    responsive: {},
                    props: { eyebrow: 'LIVE CARD BUILDER', headline: 'Dynamic Card Preview', columns: cardColumns, align: cardAlign, spacing: cardSpacing, cards },
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. ANIMATION STUDIO WITH LIVE PLAYBACK */}
      {activeStudio === 'animation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4 text-xs">
            <h2 className="font-bold text-base">Animation Studio</h2>
            <div>
              <label className="block font-semibold mb-1">Animation Preset</label>
              <select value={animPreset} onChange={(e) => { setAnimPreset(e.target.value); setAnimKey((k) => k + 1); }} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                {['fade', 'fade-down', 'slide-left', 'slide-right', 'scale', 'reveal', 'stagger', 'rotate', 'floating'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Duration ({animDuration}ms)</label>
                <input type="range" min={150} max={1500} step={50} value={animDuration} onChange={(e) => { setAnimDuration(Number(e.target.value)); setAnimKey((k) => k + 1); }} className="w-full accent-[#087F7B]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Delay ({animDelay}ms)</label>
                <input type="range" min={0} max={1000} step={50} value={animDelay} onChange={(e) => { setAnimDelay(Number(e.target.value)); setAnimKey((k) => k + 1); }} className="w-full accent-[#087F7B]" />
              </div>
            </div>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={animRepeat} onChange={(e) => { setAnimRepeat(e.target.checked); setAnimKey((k) => k + 1); }} />
              Repeat on scroll re-entry
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setAnimKey((k) => k + 1)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">
                <Play className="w-3.5 h-3.5" /> Replay Animation
              </button>
              <button type="button" onClick={() => { setAnimPreset('fade'); setAnimDuration(450); setAnimKey((k) => k + 1); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#D6E6E4]">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button
                type="button"
                onClick={async () => {
                  const name = saveName.trim() || `Animation: ${animPreset}`;
                  await apiFetch('/api/admin/templates', {
                    method: 'POST',
                    body: JSON.stringify({ name, category: 'animation-presets', scope: 'component', config: { preset: animPreset, duration: animDuration, delay: animDelay, repeat: animRepeat } }),
                  });
                  toast.success('Animation Saved', `Saved "${name}" to My Saved Components.`);
                  loadSavedComponents();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#071415] text-white font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                type="button"
                onClick={() => exportStudioJson('animation', { preset: animPreset, duration: animDuration, delay: animDelay, repeat: animRepeat })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#D6E6E4] font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
              <button
                type="button"
                onClick={() =>
                  openApplyToPage('animation', `Animated Banner (${animPreset})`, {
                    id: `comp_anim_${Date.now()}`,
                    category: 'cta-banners',
                    templateId: 'cta-obsidian-split',
                    name: `Animated Banner (${animPreset})`,
                    visible: true,
                    locked: false,
                    style: { theme: 'teal', borderRadius: 'xl', paddingY: 'md', shadow: 'glow' },
                    animation: { preset: animPreset as any, durationMs: animDuration, delayMs: animDelay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onView', intensity: 50, repeat: animRepeat, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                    threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
                    responsive: {},
                    props: { headline: 'Ready to Engineer Your Next Platform?', subheadline: 'Built with ZENTRO NETWORKS.' },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#00A99D] text-[#040C0D] font-bold"
              >
                <Rocket className="w-3.5 h-3.5" /> Apply to Page
              </button>
            </div>
          </div>
          <div className="lg:col-span-7 rounded-xl bg-[#040C0D] p-8 flex items-center justify-center border border-[#00A99D]/25">
            <div key={animKey} className="w-full">
              <ComponentRenderer
                component={{
                  id: `anim_${animKey}`,
                  category: 'cta-banners',
                  templateId: 'cta-obsidian-split',
                  name: 'Animation Preview',
                  visible: true,
                  locked: false,
                  style: { theme: 'teal', borderRadius: 'xl', paddingY: 'md', shadow: 'glow' },
                  animation: { preset: animPreset as any, durationMs: animDuration, delayMs: animDelay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onLoad', intensity: 50, repeat: animRepeat, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                  threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
                  responsive: {},
                  props: { headline: `Live "${animPreset}" (${animDuration}ms)`, subheadline: 'Respects prefers-reduced-motion automatically.' },
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. 3D CONFIGURATION STUDIO */}
      {activeStudio === 'three-d' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4 text-xs">
            <h2 className="font-bold text-base">3D Scene Configuration</h2>
            <p className="text-[#526160]">Note: Homepage hero uses clean static gradient lighting; 3D scenes are available for dedicated showcase sections.</p>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={threeDAutoRotate} onChange={(e) => setThreeDAutoRotate(e.target.checked)} />
              Auto-Rotate 3D Scene
            </label>
            <div>
              <label className="block font-semibold mb-1">Rotation Speed ({threeDSpeed})</label>
              <input type="range" min={0} max={2} step={0.1} value={threeDSpeed} onChange={(e) => setThreeDSpeed(Number(e.target.value))} className="w-full accent-[#087F7B]" />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  const name = saveName.trim() || `3D Scene (${threeDAutoRotate ? 'Auto' : 'Static'} · ${threeDSpeed}x)`;
                  await apiFetch('/api/admin/templates', {
                    method: 'POST',
                    body: JSON.stringify({ name, category: 'three-d-sections', scope: 'component', config: { autoRotate: threeDAutoRotate, speed: threeDSpeed } }),
                  });
                  toast.success('3D Scene Saved', `Saved "${name}" to My Saved Components.`);
                  loadSavedComponents();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#071415] text-white font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save 3D
              </button>
              <button
                type="button"
                onClick={() =>
                  openApplyToPage('three-d', '3D Network Architecture Showcase', {
                    id: `comp_3d_${Date.now()}`,
                    category: 'three-d-sections',
                    templateId: 'three-d-network',
                    name: '3D Network Architecture Showcase',
                    visible: true,
                    locked: false,
                    style: { theme: 'dark', borderRadius: 'lg', paddingY: 'lg', shadow: 'glow' },
                    animation: { preset: 'fade', durationMs: 450, delayMs: 0, easing: 'ease', direction: 'up', trigger: 'onView', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                    threeD: { enabled: true, sceneType: 'network-hero', deviceFrame: 'laptop', autoRotate: threeDAutoRotate, rotationSpeed: threeDSpeed, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: true },
                    responsive: {},
                    props: { eyebrow: 'INTERACTIVE 3D', headline: 'Connected Infrastructure Architecture', subheadline: 'Real-time node topology rendered cleanly.' },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#087F7B] text-white font-semibold"
              >
                <Rocket className="w-3.5 h-3.5" /> Apply to Page
              </button>
            </div>
          </div>
          <div className="lg:col-span-8 h-80 rounded-2xl overflow-hidden border border-[#00A99D]/30 bg-[#040C0D]">
            <NetworkHero3D className="w-full h-full" autoRotate={threeDAutoRotate} speed={threeDSpeed} />
          </div>
        </div>
      )}

      {/* 5. MY SAVED COMPONENTS LIBRARY */}
      {activeStudio === 'library' && (
        <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-base">My Saved Components Library ({savedComponents.length})</h2>
              <p className="text-xs text-[#526160]">Load, rename, duplicate, export, delete, or apply saved Studio components to any page.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <input
                type="search"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
                placeholder="Search saved components..."
                className="px-3 py-1.5 rounded-lg border border-[#D6E6E4]"
              />
              <select value={libraryCat} onChange={(e) => setLibraryCat(e.target.value)} className="px-3 py-1.5 rounded-lg border border-[#D6E6E4]">
                <option value="all">All Studios</option>
                <option value="flowcharts">Flowcharts</option>
                <option value="cards">Cards</option>
                <option value="animation-presets">Animations</option>
                <option value="three-d-sections">3D Scenes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedComponents
              .filter((c) => (libraryCat === 'all' || c.category === libraryCat) && (!libraryQuery.trim() || c.name?.toLowerCase().includes(libraryQuery.trim().toLowerCase())))
              .map((item) => (
                <div key={item.id} className="rounded-xl border border-[#D6E6E4] bg-[#F4F7F3] p-4 flex flex-col justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] uppercase text-[#087F7B]">{item.category}</span>
                    <div className="font-bold text-sm">{item.name}</div>
                    <div className="text-[11px] text-[#526160]">Updated {String(item.updated_at || '').slice(0, 10)}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#D6E6E4]">
                    <button
                      type="button"
                      onClick={() => {
                        const cfg = item.config || {};
                        if (item.category === 'flowcharts' && cfg.nodes) {
                          setNodes(cfg.nodes);
                          setEdges(cfg.edges || []);
                          setEditingTplId(item.id);
                          setSaveName(item.name);
                          setActiveStudio('flowchart');
                        } else if (item.category === 'cards' && cfg.cards) {
                          setCards(cfg.cards);
                          if (cfg.templateId) setSelectedCardTpl(cfg.templateId);
                          if (cfg.theme) setCardTheme(cfg.theme);
                          setEditingTplId(item.id);
                          setSaveName(item.name);
                          setActiveStudio('cards');
                        } else if (item.category === 'animation-presets') {
                          if (cfg.preset) setAnimPreset(cfg.preset);
                          if (cfg.duration) setAnimDuration(Number(cfg.duration));
                          setActiveStudio('animation');
                        } else if (item.category === 'three-d-sections') {
                          if (cfg.speed !== undefined) setThreeDSpeed(Number(cfg.speed));
                          setActiveStudio('three-d');
                        }
                        toast.info('Loaded into Studio', `Editing "${item.name}".`);
                      }}
                      className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextName = window.prompt('Rename saved component:', item.name);
                        if (!nextName?.trim()) return;
                        await apiFetch(`/api/admin/templates/${item.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ name: nextName.trim() }),
                        });
                        toast.success('Renamed', `Renamed to "${nextName.trim()}".`);
                        loadSavedComponents();
                      }}
                      className="p-1.5 rounded border border-[#D6E6E4] bg-white"
                      title="Rename"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch('/api/admin/templates', {
                          method: 'POST',
                          body: JSON.stringify({ name: `${item.name} (Copy)`, category: item.category, scope: item.scope || 'component', config: item.config }),
                        });
                        toast.success('Duplicated', `Created copy of "${item.name}".`);
                        loadSavedComponents();
                      }}
                      className="p-1.5 rounded border border-[#D6E6E4] bg-white"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => exportStudioJson(item.category, item.config)}
                      className="p-1.5 rounded border border-[#D6E6E4] bg-white"
                      title="Export JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await toast.confirm({
                          title: 'Delete Saved Component?',
                          message: `Delete "${item.name}" from My Saved Components?`,
                          confirmLabel: 'Delete',
                          destructive: true,
                        });
                        if (!ok) return;
                        await apiFetch(`/api/admin/templates/${item.id}`, { method: 'DELETE' });
                        toast.success('Deleted', `Removed "${item.name}".`);
                        loadSavedComponents();
                      }}
                      className="p-1.5 rounded bg-[#FFEDEA] text-[#BA1A1A]"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
          {savedComponents.length === 0 && (
            <p className="text-xs text-[#526160] py-6 text-center">No saved components yet. Save any Flowchart, Card Grid, Animation, or 3D scene to see it here.</p>
          )}
        </div>
      )}

      {/* APPLY TO PAGE MODAL */}
      {applyModal?.open && (
        <div className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Apply "{applyModal.title}" to Page</h3>
              <button type="button" onClick={() => setApplyModal(null)} className="p-1"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Destination Page</label>
                <select
                  value={applyPageSlug}
                  onChange={(e) => {
                    setApplyPageSlug(e.target.value);
                    setApplySectionId('__new__');
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                >
                  {pagesList.map((p) => (
                    <option key={p.id} value={p.slug}>{p.title} (/{p.slug})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Target Section</label>
                <select value={applySectionId} onChange={(e) => setApplySectionId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]">
                  <option value="__new__">Create New Section</option>
                  {(pagesList.find((p) => p.slug === applyPageSlug)?.draftContent?.sections || []).map((s: any) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Insertion Position</label>
                <select value={applyPosition} onChange={(e) => setApplyPosition(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]">
                  <option value="end">End of Page</option>
                  <option value="start">Beginning of Page</option>
                  <option value="before">Before Selected Section</option>
                  <option value="after">After Selected Section</option>
                  <option value="replace">Replace Selected Section</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setApplyModal(null)} className="px-4 py-2 rounded-lg border border-[#D6E6E4] text-xs font-semibold">
                Cancel
              </button>
              <button type="button" onClick={confirmApplyToPage} className="px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5" /> Save to Page Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
