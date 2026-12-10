import React, { useState } from 'react';
import { ArrowRight, Check, AlertTriangle, Cpu, HardDrive, Tv } from 'lucide-react';
import { ARCHITECTURES, ASSET_IMAGES } from '../data/projectData';
import type { ArchitectureId } from '../utils/dreambridgeLogic';

interface ArchitectureShowcaseProps {
  selectedArch: ArchitectureId;
  onSelectArch: (arch: ArchitectureId) => void;
  onJumpToSchema: () => void;
  onJumpToConfigurator: () => void;
}

export const ArchitectureShowcase: React.FC<ArchitectureShowcaseProps> = ({
  selectedArch,
  onSelectArch,
  onJumpToSchema,
  onJumpToConfigurator,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [archImgFailed, setArchImgFailed] = useState<Record<string, boolean>>({});

  const activeBlueprint =
    ARCHITECTURES.find((arch) => arch.id === selectedArch) ?? ARCHITECTURES[0];

  return (
    <div id="panoramica">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-3">
                Progetto di integrazione hardware · Enigma2 + Android / Linux
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.12] mb-5">
                Trasforma TV Box R1 e Dreambox DM800 HD in un media center moderno
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
                Il Dreambox DM800 HD non regge più YouTube, HEVC o interfacce moderne, ma ha ancora un ottimo
                tuner satellitare DVB-S2, disco SATA interno e display OLED. Accoppiandolo in rete (o nello
                stesso chassis) a un vecchio TV Box R1, dividi i ruoli: il Dreambox fa da server satellitare e
                archivio, l’R1 gestisce streaming, Kodi e uscita HDMI fluida.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  onClick={onJumpToConfigurator}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  Configura il ponte
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onJumpToSchema}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  Esplora schema segnali
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Sorgente TV</p>
                <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                  DVB-S2 · 8001
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Archivio PVR</p>
                <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                  SATA · NFS/SMB
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Telecomando</p>
                <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                  Unico HDMI-CEC
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src={ASSET_IMAGES.hero}
                  alt="Dreambox DM800 HD con display OLED ambrato accoppiato accanto a un compatto TV Box Android R1 su piano da laboratorio"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
                  <Tv className="w-10 h-10 text-slate-400 mb-3" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-700">
                    Dreambox DM800 HD + TV Box Android R1
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5">
                <p className="text-xs font-mono text-amber-300 mb-1">
                  DM800 HD (Tuner + SATA + OLED) ↔ TV Box R1 (Kodi + Streaming HDMI)
                </p>
                <p className="text-sm text-white/95 font-medium">
                  Due vecchi box che da soli sono superati, ma insieme coprono satellitare, PVR e app moderne.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Selector Section */}
      <section
        id="architetture"
        className="scroll-mt-16 border-t border-slate-200 bg-white py-14 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Scegli l’architettura adatta al tuo hardware
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Esistono tre modi concreti per accoppiare il DM800 HD e il TV Box R1. Seleziona il percorso che
              preferisci: schema interattivo, analisi dei colli di bottiglia, script e guida si aggiornano di conseguenza.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Seleziona architettura di accoppiamento"
            className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10"
          >
            {ARCHITECTURES.map((arch) => {
              const isSelected = arch.id === selectedArch;
              return (
                <button
                  key={arch.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectArch(arch.id)}
                  className={`text-left p-6 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-blue-50/60 border-blue-600'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>{arch.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{arch.estimatedTime}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {arch.estimatedCostLabel}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {arch.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {arch.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between text-sm font-semibold">
                    <span className={isSelected ? 'text-blue-700' : 'text-slate-700'}>
                      {isSelected ? 'Architettura attiva' : 'Seleziona progetto'}
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected ? 'text-blue-700 translate-x-0.5' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Architecture Detail Panel */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">
                    Progetto selezionato · {activeBlueprint.shortName}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3">
                    {activeBlueprint.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {activeBlueprint.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-white border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1.5">
                      <HardDrive className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>Ruolo Dreambox DM800 HD</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeBlueprint.dm800Role}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-white border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1.5">
                      <Cpu className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                      <span>Ruolo TV Box Android R1</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeBlueprint.r1Role}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 mb-2.5">Vantaggi concreti</h4>
                    <ul className="space-y-2">
                      {activeBlueprint.pros.map((pro) => (
                        <li key={pro} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 mb-2.5">Limiti da conoscere</h4>
                    <ul className="space-y-2">
                      {activeBlueprint.tradeoffs.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <AlertTriangle
                            className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <div className="flex-1 min-h-[230px] rounded-lg overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                  {activeBlueprint.imageUrl && !archImgFailed[activeBlueprint.id] ? (
                    <img
                      src={activeBlueprint.imageUrl}
                      alt={activeBlueprint.imageAlt ?? activeBlueprint.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setArchImgFailed((prev) => ({ ...prev, [activeBlueprint.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    /* Clean custom architectural visual for LibreELEC Dual-Boot SD */
                    <div className="w-full h-full p-6 flex flex-col justify-between bg-slate-900 text-slate-100">
                      <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                        <span>DUAL-BOOT MICROSD</span>
                        <span>ZERO RISCHIO NAND</span>
                      </div>
                      <svg
                        viewBox="0 0 320 150"
                        className="w-full h-36 my-2"
                        role="img"
                        aria-label="Schema Dual-Boot MicroSD LibreELEC su TV Box R1"
                      >
                        <rect x="12" y="24" width="118" height="102" rx="8" fill="#1E293B" stroke="#334155" />
                        <text x="26" y="48" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
                          MEMORIA INTERNA
                        </text>
                        <text x="26" y="72" fill="#F8FAFC" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans">
                          Android Stock
                        </text>
                        <text x="26" y="92" fill="#94A3B8" fontSize="10" fontFamily="Plus Jakarta Sans">
                          Intatto e recuperabile
                        </text>
                        <text x="26" y="110" fill="#64748B" fontSize="9.5" fontFamily="IBM Plex Mono">
                          (avvio senza SD)
                        </text>

                        <path d="M138 75 L176 75" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4 4" />
                        <polygon points="176,70 186,75 176,80" fill="#3B82F6" />

                        <rect x="190" y="24" width="118" height="102" rx="8" fill="#172554" stroke="#2563EB" strokeWidth="1.5" />
                        <text x="204" y="48" fill="#93C5FD" fontSize="10" fontFamily="IBM Plex Mono">
                          SLOT MICROSD
                        </text>
                        <text x="204" y="72" fill="#FFFFFF" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans">
                          LibreELEC Linux
                        </text>
                        <text x="204" y="92" fill="#BFDBFE" fontSize="10" fontFamily="Plus Jakarta Sans">
                          Kodi + PVR Enigma2
                        </text>
                        <text x="204" y="110" fill="#60A5FA" fontSize="9.5" fontFamily="IBM Plex Mono">
                          ~220 MB RAM usati
                        </text>
                      </svg>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Ideale per TV Box R1 con 1 GB di RAM: togliendo la microSD torni subito al vecchio Android.
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-lg bg-white border border-slate-200">
                  <p className="text-xs font-medium text-slate-500 mb-1">Consigliato per</p>
                  <p className="text-sm font-medium text-slate-900">{activeBlueprint.bestFor}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
