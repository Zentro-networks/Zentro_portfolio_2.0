import type { Edge, Node } from '@xyflow/react';

export interface FlowchartPreset {
  id: string;
  name: string;
  description: string;
  useCases: string;
  nodes: Node[];
  edges: Edge[];
}

const nodeStyle = (bg = '#071415', color = '#FFFFFF', border = '#00A99D', radius = '12px') => ({
  background: bg,
  color,
  border: `2px solid ${border}`,
  borderRadius: radius,
  padding: '10px 14px',
  fontSize: '12px',
  fontWeight: 600,
  minWidth: 165,
});

export const FLOWCHART_PRESETS: FlowchartPreset[] = [
  {
    id: 'flowcharts-1',
    name: 'Vertical Process Flowchart',
    description: 'Top-to-bottom sequential process steps.',
    useCases: 'Onboarding flows, approval gates, SOPs',
    nodes: [
      { id: 'v1', position: { x: 220, y: 20 }, data: { label: '1. Requirement Intake', description: 'Capture client scope' }, style: nodeStyle() },
      { id: 'v2', position: { x: 220, y: 130 }, data: { label: '2. Architecture & UI', description: 'Design system & schema' }, style: nodeStyle() },
      { id: 'v3', position: { x: 220, y: 240 }, data: { label: '3. Implementation', description: 'Build & unit tests' }, style: nodeStyle() },
      { id: 'v4', position: { x: 220, y: 350 }, data: { label: '4. Production Release', description: '3-device QA & deploy' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D') },
    ],
    edges: [
      { id: 've1', source: 'v1', target: 'v2', animated: true, label: 'Scoped' },
      { id: 've2', source: 'v2', target: 'v3', animated: true, label: 'Approved' },
      { id: 've3', source: 'v3', target: 'v4', animated: true, label: 'Verified' },
    ],
  },
  {
    id: 'flowcharts-2',
    name: 'Horizontal Pipeline Flowchart',
    description: 'Left-to-right operational pipeline.',
    useCases: 'Retail checkout, CI/CD, order fulfilment',
    nodes: [
      { id: 'h1', position: { x: 20, y: 150 }, data: { label: 'Scan QR Code' }, style: nodeStyle() },
      { id: 'h2', position: { x: 230, y: 150 }, data: { label: 'Browse & Tile Calc' }, style: nodeStyle() },
      { id: 'h3', position: { x: 440, y: 150 }, data: { label: 'Cart / Quote' }, style: nodeStyle() },
      { id: 'h4', position: { x: 650, y: 150 }, data: { label: 'POS Fulfilment' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D') },
    ],
    edges: [
      { id: 'he1', source: 'h1', target: 'h2', animated: true, label: 'Instant' },
      { id: 'he2', source: 'h2', target: 'h3', animated: true, label: 'Select' },
      { id: 'he3', source: 'h3', target: 'h4', animated: true, label: 'Pay / Quote' },
    ],
  },
  {
    id: 'flowcharts-3',
    name: 'Decision Tree Flowchart',
    description: 'Conditional branching with Yes/No outcomes.',
    useCases: 'Publishing gate, eligibility checks, support routing',
    nodes: [
      { id: 'd1', position: { x: 250, y: 20 }, data: { label: 'Draft Saved' }, style: nodeStyle() },
      { id: 'd2', position: { x: 250, y: 130 }, data: { label: 'PC + Tablet + Mobile Reviewed?' }, style: nodeStyle('#0E1D1E', '#95F2ED', '#F59E0B', '24px') },
      { id: 'd3', position: { x: 70, y: 270 }, data: { label: 'Return to Preview Studio' }, style: nodeStyle('#4D2600', '#FFF4E5', '#F59E0B') },
      { id: 'd4', position: { x: 430, y: 270 }, data: { label: 'Publish Live' }, style: nodeStyle('#006E2D', '#FFFFFF', '#34D399') },
    ],
    edges: [
      { id: 'de1', source: 'd1', target: 'd2', animated: true, label: 'Submit' },
      { id: 'de2', source: 'd2', target: 'd3', animated: true, label: 'No (Blocked)', style: { stroke: '#F59E0B' } },
      { id: 'de3', source: 'd2', target: 'd4', animated: true, label: 'Yes (Approved)', style: { stroke: '#34D399' } },
    ],
  },
  {
    id: 'flowcharts-4',
    name: 'Multi-Branch Workflow',
    description: 'Parallel tracks that converge into final delivery.',
    useCases: 'Multi-team sprints, parallel QA, product rollouts',
    nodes: [
      { id: 'm1', position: { x: 260, y: 20 }, data: { label: 'Kickoff & Spec' }, style: nodeStyle() },
      { id: 'm2', position: { x: 60, y: 140 }, data: { label: 'Frontend & UI Track' }, style: nodeStyle() },
      { id: 'm3', position: { x: 260, y: 140 }, data: { label: 'API & Database Track' }, style: nodeStyle() },
      { id: 'm4', position: { x: 460, y: 140 }, data: { label: 'Security & RLS Track' }, style: nodeStyle() },
      { id: 'm5', position: { x: 260, y: 270 }, data: { label: 'Integrated Release' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D') },
    ],
    edges: [
      { id: 'me1', source: 'm1', target: 'm2', animated: true },
      { id: 'me2', source: 'm1', target: 'm3', animated: true },
      { id: 'me3', source: 'm1', target: 'm4', animated: true },
      { id: 'me4', source: 'm2', target: 'm5', animated: true },
      { id: 'me5', source: 'm3', target: 'm5', animated: true },
      { id: 'me6', source: 'm4', target: 'm5', animated: true },
    ],
  },
  {
    id: 'flowcharts-5',
    name: 'Circular Loop Flowchart',
    description: 'Continuous improvement and feedback loop.',
    useCases: 'Agile iterations, telemetry-driven optimization',
    nodes: [
      { id: 'c1', position: { x: 250, y: 20 }, data: { label: '1. Plan & Design' }, style: nodeStyle(' #071415', '#FFFFFF', '#00A99D', '9999px') },
      { id: 'c2', position: { x: 450, y: 140 }, data: { label: '2. Build & Ship' }, style: nodeStyle('#071415', '#FFFFFF', '#00A99D', '9999px') },
      { id: 'c3', position: { x: 250, y: 260 }, data: { label: '3. Measure Analytics' }, style: nodeStyle('#071415', '#FFFFFF', '#00A99D', '9999px') },
      { id: 'c4', position: { x: 50, y: 140 }, data: { label: '4. Refine & Iterate' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D', '9999px') },
    ],
    edges: [
      { id: 'ce1', source: 'c1', target: 'c2', animated: true, label: 'Build' },
      { id: 'ce2', source: 'c2', target: 'c3', animated: true, label: 'Observe' },
      { id: 'ce3', source: 'c3', target: 'c4', animated: true, label: 'Learn' },
      { id: 'ce4', source: 'c4', target: 'c1', animated: true, label: 'Next Cycle' },
    ],
  },
  {
    id: 'flowcharts-6',
    name: 'Hub-and-Spoke Topology',
    description: 'Central platform core connected to surrounding portals.',
    useCases: 'Multi-tenant SaaS, ZENTRO BUILDMART / FITNESS',
    nodes: [
      { id: 'hs_hub', position: { x: 260, y: 145 }, data: { label: 'ZENTRO Core Engine' }, style: nodeStyle('#087F7B', '#FFFFFF', '#95F2ED', '16px') },
      { id: 'hs_1', position: { x: 260, y: 20 }, data: { label: 'Super Admin HQ' }, style: nodeStyle() },
      { id: 'hs_2', position: { x: 490, y: 145 }, data: { label: 'Store / Gym Portal' }, style: nodeStyle() },
      { id: 'hs_3', position: { x: 260, y: 280 }, data: { label: 'Customer / Member QR' }, style: nodeStyle() },
      { id: 'hs_4', position: { x: 20, y: 145 }, data: { label: 'POS & Analytics' }, style: nodeStyle() },
    ],
    edges: [
      { id: 'hse1', source: 'hs_hub', target: 'hs_1', animated: true, label: 'Governance' },
      { id: 'hse2', source: 'hs_hub', target: 'hs_2', animated: true, label: 'Operations' },
      { id: 'hse3', source: 'hs_hub', target: 'hs_3', animated: true, label: 'Self-Service' },
      { id: 'hse4', source: 'hs_hub', target: 'hs_4', animated: true, label: 'Telemetry' },
    ],
  },
  {
    id: 'flowcharts-7',
    name: 'Hierarchical Architecture Tree',
    description: 'Parent-child layered system breakdown.',
    useCases: 'System architecture, org charts, module trees',
    nodes: [
      { id: 't1', position: { x: 260, y: 20 }, data: { label: 'ZENTRO Cloud Platform' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D') },
      { id: 't2', position: { x: 110, y: 135 }, data: { label: 'Public Portfolio App' }, style: nodeStyle() },
      { id: 't3', position: { x: 410, y: 135 }, data: { label: 'Admin Control Centre' }, style: nodeStyle() },
      { id: 't4', position: { x: 30, y: 255 }, data: { label: 'PWA & Theatre' }, style: nodeStyle('#0E1D1E', '#95F2ED', '#087F7B') },
      { id: 't5', position: { x: 190, y: 255 }, data: { label: 'Shared Renderer' }, style: nodeStyle('#0E1D1E', '#95F2ED', '#087F7B') },
      { id: 't6', position: { x: 350, y: 255 }, data: { label: 'Visual Builder' }, style: nodeStyle('#0E1D1E', '#95F2ED', '#087F7B') },
      { id: 't7', position: { x: 510, y: 255 }, data: { label: 'Publishing Gate' }, style: nodeStyle('#0E1D1E', '#95F2ED', '#087F7B') },
    ],
    edges: [
      { id: 'te1', source: 't1', target: 't2', animated: true },
      { id: 'te2', source: 't1', target: 't3', animated: true },
      { id: 'te3', source: 't2', target: 't4', animated: true },
      { id: 'te4', source: 't2', target: 't5', animated: true },
      { id: 'te5', source: 't3', target: 't6', animated: true },
      { id: 'te6', source: 't3', target: 't7', animated: true },
    ],
  },
  {
    id: 'flowcharts-8',
    name: 'Swimlane Cross-Team Flow',
    description: 'Cross-functional workflow separated by team/role lanes.',
    useCases: 'Customer-to-POS handoff, multi-role approvals',
    nodes: [
      { id: 'sw_lane1', position: { x: 10, y: 15 }, data: { label: 'LANE: Customer / Visitor' }, style: nodeStyle('#003735', '#95F2ED', '#00A99D', '6px') },
      { id: 'sw_c1', position: { x: 220, y: 15 }, data: { label: 'Submit Enquiry / QR Order' }, style: nodeStyle() },
      { id: 'sw_lane2', position: { x: 10, y: 135 }, data: { label: 'LANE: Operations / Staff' }, style: nodeStyle('#003735', '#95F2ED', '#00A99D', '6px') },
      { id: 'sw_s1', position: { x: 220, y: 135 }, data: { label: 'Qualify & Prepare' }, style: nodeStyle() },
      { id: 'sw_s2', position: { x: 440, y: 135 }, data: { label: 'Confirm & Invoice' }, style: nodeStyle() },
      { id: 'sw_lane3', position: { x: 10, y: 255 }, data: { label: 'LANE: Management / HQ' }, style: nodeStyle('#003735', '#95F2ED', '#00A99D', '6px') },
      { id: 'sw_m1', position: { x: 440, y: 255 }, data: { label: 'Audit & Analytics' }, style: nodeStyle('#087F7B', '#FFFFFF', '#00A99D') },
    ],
    edges: [
      { id: 'swe1', source: 'sw_c1', target: 'sw_s1', animated: true, label: 'Handoff' },
      { id: 'swe2', source: 'sw_s1', target: 'sw_s2', animated: true, label: 'Process' },
      { id: 'swe3', source: 'sw_s2', target: 'sw_m1', animated: true, label: 'Report' },
    ],
  },
];
