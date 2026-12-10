import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Cable, Gauge, SlidersHorizontal } from 'lucide-react';
import { BLUEPRINT_NODES, WORKLOADS, type BlueprintNode } from '../data/projectData';
import {
  analyzeSystemCompatibility,
  type ArchitectureId,
  type Dm800ModelId,
  type NetworkLinkType,
  type R1ModelId,
  type WorkloadId,
} from '../utils/dreambridgeLogic';

interface InteractiveBlueprintProps {
  architecture: ArchitectureId;
  dm800Model: Dm800ModelId;
  r1Model: R1ModelId;
  networkLink: NetworkLinkType;
  onChangeDm800Model: (model: Dm800ModelId) => void;
  onChangeR1Model: (model: R1ModelId) => void;
  onChangeNetworkLink: (link: NetworkLinkType) => void;
}

interface LinkDef {
  id: string;
  from: BlueprintNode['id'];
  to: BlueprintNode['id'];
  label: string;
  activeFor: (arch: ArchitectureId, workload: WorkloadId) => boolean;
  reverseFor?: (arch: ArchitectureId, workload: WorkloadId) => boolean;
  strokeColor: string;
}

const LINKS: LinkDef[] = [
  {
    id: 'dish-dm800',
    from: 'dish',
    to: 'dm800',
    label: 'Coassiale LNB',
    activeFor: (arch, wl) => arch !== 'sleeper-mod' && wl === 'sat-hd',
    strokeColor: '#D97706',
  },
  {
    id: 'dm800-router',
    from: 'dm800',
    to: 'router',
    label: 'LAN 100M',
    activeFor: (arch, wl) =>
      arch !== 'sleeper-mod' && (wl === 'sat-hd' || wl === 'pvr-mkv' || wl === 'oled-sync'),
    reverseFor: (_arch, wl) => wl === 'oled-sync',
    strokeColor: '#2563EB',
  },
  {
    id: 'router-r1',
    from: 'router',
    to: 'r1',
    label: 'LAN / Wi-Fi',
    activeFor: () => true,
    reverseFor: (_arch, wl) => wl === 'oled-sync',
    strokeColor: '#2563EB',
  },
  {
    id: 'r1-tv',
    from: 'r1',
    to: 'tv',
    label: 'HDMI + CEC',
    activeFor: (_arch, wl) => wl !== 'oled-sync',
    strokeColor: '#059669',
  },
  {
    id: 'router-mobile',
    from: 'router',
    to: 'mobile',
    label: 'Wi-Fi LAN',
    activeFor: (arch, wl) => arch !== 'sleeper-mod' && wl === 'sat-hd',
    strokeColor: '#0284C7',
  },
];

export const InteractiveBlueprint: React.FC<InteractiveBlueprintProps> = ({
  architecture,
  dm800Model,
  r1Model,
  networkLink,
  onChangeDm800Model,
  onChangeR1Model,
  onChangeNetworkLink,
}) => {
  const [workload, setWorkload] = useState<WorkloadId>('sat-hd');
  const [selectedNodeId, setSelectedNodeId] = useState<BlueprintNode['id']>('dm800');

  const selectedNode =
    BLUEPRINT_NODES.find((node) => node.id === selectedNodeId) ?? BLUEPRINT_NODES[1];

  const report = analyzeSystemCompatibility(
    dm800Model,
    r1Model,
    networkLink,
    architecture,
    workload
  );

  const nodeMap = Object.fromEntries(BLUEPRINT_NODES.map((n) => [n.id, n])) as Record<
    BlueprintNode['id'],
    BlueprintNode
  >;

  const activeWorkloadMeta = WORKLOADS.find((w) => w.id === workload) ?? WORKLOADS[0];

  return (
    <section id="schema" className="scroll-mt-16 py-14 lg:py-20 border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
              Schema segnali e simulatore colli di bottiglia
            </h2>
            <p className="text-base text-slate-600">
              Seleziona uno scenario d’uso e il tuo modello esatto di Dreambox e TV Box R1 per verificare
              banda di rete, carico CPU e collegamenti fisici. Clicca sui blocchi dello schema per ispezionare porte e cavi.
            </p>
          </div>

          {/* Workload Segmented Control */}
          <div
            role="tablist"
            aria-label="Simulazione flusso dati"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
          >
            {WORKLOADS.map((wl) => {
              const active = wl.id === workload;
              return (
                <button
                  key={wl.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWorkload(wl.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {wl.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hardware Profile Controls Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-white border border-slate-200 mb-6">
          <div>
            <label
              htmlFor="sim-dm800-model"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Variante Dreambox DM800 HD
            </label>
            <select
              id="sim-dm800-model"
              value={dm800Model}
              onChange={(e) => onChangeDm800Model(e.target.value as Dm800ModelId)}
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="dm800-pvr">DM800 HD PVR (BCM7401 · 300 MHz)</option>
              <option value="dm800-se">DM800 HD SE (BCM7405 · 400 MHz)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-r1-model"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Hardware TV Box Android R1
            </label>
            <select
              id="sim-r1-model"
              value={r1Model}
              onChange={(e) => onChangeR1Model(e.target.value as R1ModelId)}
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="r1-rk3229-1g">R1 Rockchip RK3229 · 1 GB RAM</option>
              <option value="r1-rk3328-2g">R1 Rockchip RK3328 · 2 GB RAM</option>
              <option value="r1-s905w-2g">R1 Amlogic S905W · 2 GB RAM</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-network-link"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Collegamento rete del TV Box R1
            </label>
            <select
              id="sim-network-link"
              value={networkLink}
              disabled={architecture === 'sleeper-mod'}
              onChange={(e) => onChangeNetworkLink(e.target.value as NetworkLinkType)}
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="ethernet-100">Cavo Ethernet 100 Mbps (Consigliato)</option>
              <option value="wifi-5">Wi-Fi 5 GHz (se supportato)</option>
              <option value="wifi-24">Wi-Fi 2.4 GHz (vecchio R1)</option>
            </select>
          </div>
        </div>

        {/* Two-Zone Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Interactive Signal Flow Canvas (65%) */}
          <div className="lg:col-span-8 rounded-xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  Scenario attivo · {activeWorkloadMeta.label}
                </p>
                <p className="text-sm text-slate-700 mt-0.5">{activeWorkloadMeta.description}</p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-600">
                Bitrate: <strong className="text-slate-900">{report.requiredBitrateMbps.toFixed(1)} Mbps</strong>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 overflow-x-auto">
              <svg
                viewBox="0 0 980 330"
                className="w-full min-w-[680px] h-auto"
                role="img"
                aria-label="Diagramma interattivo dei collegamenti hardware tra Parabola, Dreambox DM800 HD, Router, TV Box R1 e TV"
                data-testid="interactive-signal-svg"
              >
                <defs>
                  <pattern id="lab-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <circle cx="1.5" cy="1.5" r="1" fill="#CBD5E1" fillOpacity="0.65" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="980" height="330" rx="8" fill="url(#lab-grid)" />

                {/* Sleeper Mod unified chassis highlight */}
                {architecture === 'sleeper-mod' && (
                  <g>
                    <rect
                      x="212"
                      y="32"
                      width="568"
                      height="168"
                      rx="14"
                      fill="#EFF6FF"
                      fillOpacity="0.55"
                      stroke="#2563EB"
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                    />
                    <text
                      x="228"
                      y="54"
                      fill="#1D4ED8"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono"
                    >
                      UNICO CHASSIS DM800 MODDATO (12V → BUCK 5V + USB-SATA)
                    </text>
                  </g>
                )}

                {/* Connection Links */}
                {LINKS.map((link) => {
                  const a = nodeMap[link.from];
                  const b = nodeMap[link.to];
                  const isActive = link.activeFor(architecture, workload);
                  const isReverse = link.reverseFor ? link.reverseFor(architecture, workload) : false;
                  const x1 = isReverse ? b.x : a.x;
                  const y1 = isReverse ? b.y : a.y;
                  const x2 = isReverse ? a.x : b.x;
                  const y2 = isReverse ? a.y : b.y;
                  const isHorizontal = a.y === b.y;
                  const midX = (a.x + b.x) / 2;
                  const midY = isHorizontal ? a.y - 54 : (a.y + b.y) / 2;

                  return (
                    <g key={link.id}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={isActive ? link.strokeColor : '#CBD5E1'}
                        strokeOpacity={isActive ? 0.3 : 0.75}
                        strokeWidth={isActive ? 5.5 : 2}
                        strokeLinecap="round"
                      />
                      {isActive && (
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={link.strokeColor}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          className="animate-signal-flow"
                        />
                      )}
                      {isHorizontal && (
                        <line
                          x1={midX}
                          y1={midY + 9}
                          x2={midX}
                          y2={a.y - 3}
                          stroke={isActive ? link.strokeColor : '#CBD5E1'}
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                      )}
                      <rect
                        x={midX - 44}
                        y={midY - 9}
                        width="88"
                        height="18"
                        rx="4"
                        fill="#FFFFFF"
                        stroke={isActive ? link.strokeColor : '#E2E8F0'}
                        strokeOpacity={isActive ? 0.55 : 1}
                      />
                      <text
                        x={midX}
                        y={midY + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isActive ? '600' : '400'}
                        fontFamily="IBM Plex Mono"
                        fill={isActive ? '#0F172A' : '#64748B'}
                      >
                        {link.label}
                      </text>
                    </g>
                  );
                })}

                {/* Interactive Hardware Nodes */}
                {BLUEPRINT_NODES.map((node) => {
                  const isSelected = node.id === selectedNodeId;
                  const isBypassed = architecture === 'sleeper-mod' && node.id === 'dish';
                  const isOledHighlight = workload === 'oled-sync' && node.id === 'dm800';

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x - 69}, ${node.y - 40})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="138"
                        height="80"
                        rx="10"
                        fill={isSelected ? '#EFF6FF' : '#FFFFFF'}
                        stroke={
                          isOledHighlight
                            ? '#D97706'
                            : isSelected
                              ? '#2563EB'
                              : '#CBD5E1'
                        }
                        strokeWidth={isSelected || isOledHighlight ? 2 : 1.2}
                        opacity={isBypassed ? 0.5 : 1}
                      />
                      <text
                        x="69"
                        y="29"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="Bricolage Grotesque, sans-serif"
                        fill="#0F172A"
                      >
                        {node.label}
                      </text>
                      <text
                        x="69"
                        y="47"
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#475569"
                      >
                        {node.sublabel}
                      </text>
                      <text
                        x="69"
                        y="66"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="600"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fill={isSelected ? '#1D4ED8' : '#64748B'}
                      >
                        {isBypassed
                          ? 'Non necessaria'
                          : isSelected
                            ? 'Selezionato'
                            : 'Clicca per dettagli'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Accessible Native Node Selector Buttons underneath SVG for full keyboard & screen reader control */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ispeziona dispositivo nello schema">
                {BLUEPRINT_NODES.map((node) => {
                  const active = node.id === selectedNodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {node.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>Ambra: SAT</span>
                <span aria-hidden="true">·</span>
                <span>Blu: LAN</span>
                <span aria-hidden="true">·</span>
                <span>Verde: HDMI-CEC</span>
              </div>
            </div>
          </div>

          {/* Right Zone: Inspector & Compatibility Readout (35%) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Node Inspector Card */}
            <div className="rounded-xl bg-white border border-slate-200 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                <Cable className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>Scheda nodo selezionato</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">{selectedNode.label}</h3>
              <p className="text-xs font-mono text-slate-500 mb-3">
                Porte: {selectedNode.ports.join(' · ')}
              </p>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-0.5">Ruolo nell’architettura</p>
                  <p className="text-slate-600 leading-relaxed">{selectedNode.roleByArch[architecture]}</p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-0.5">Cablaggio richiesto</p>
                  <p className="text-slate-600 leading-relaxed">{selectedNode.cables[architecture]}</p>
                </div>
              </div>
            </div>

            {/* Compatibility & Bottleneck Card */}
            <div className="rounded-xl bg-white border border-slate-200 p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Gauge className="w-4 h-4 text-slate-700" aria-hidden="true" />
                    <span>Diagnosi prestazioni</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      report.status === 'nominal'
                        ? 'text-emerald-700'
                        : report.status === 'caution'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                    }`}
                    data-testid="compatibility-status"
                  >
                    {report.status === 'nominal' && (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    )}
                    {report.status === 'caution' && (
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    )}
                    {report.status === 'bottleneck' && (
                      <AlertCircle className="w-4 h-4" aria-hidden="true" />
                    )}
                    {report.statusLabel}
                  </span>
                </div>

                {/* Numeric Gauges */}
                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">Saturazione rete ({report.lanBandwidthMbps} Mbps eff.)</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {report.bandwidthUtilizationPct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          report.bandwidthUtilizationPct >= 80
                            ? 'bg-rose-600'
                            : report.bandwidthUtilizationPct >= 50
                              ? 'bg-amber-500'
                              : 'bg-blue-600'
                        }`}
                        style={{ width: `${report.bandwidthUtilizationPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">CPU DM800 HD</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
                        {report.dm800CpuLoadPct}%
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                      <p className="text-[11px] text-slate-500">CPU TV Box R1</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
                        {report.r1CpuLoadPct}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pb-3 border-b border-slate-100">
                  <p>
                    <strong className="text-slate-800">Uscita video max:</strong>{' '}
                    <span className="font-mono">{report.maxRecommendedVideo}</span>
                  </p>
                  <p>
                    <strong className="text-slate-800">App consigliata:</strong> {report.recommendedPlayer}
                  </p>
                </div>

                {/* Warnings & Tips */}
                <div className="mt-3 space-y-2">
                  {report.warnings.map((warn) => (
                    <div
                      key={warn}
                      className="flex items-start gap-2 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{warn}</span>
                    </div>
                  ))}
                  {report.tips.slice(0, 1).map((tip) => (
                    <div
                      key={tip}
                      className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
