import { useState } from 'react';
import { TopBar } from './components/TopBar';
import { ArchitectureShowcase } from './components/ArchitectureShowcase';
import { InteractiveBlueprint } from './components/InteractiveBlueprint';
import { ConfigGenerator } from './components/ConfigGenerator';
import { BuildGuideChecklist } from './components/BuildGuideChecklist';
import type { ArchitectureId, NetworkConfig } from './utils/dreambridgeLogic';

const INITIAL_CONFIG: NetworkConfig = {
  dm800Ip: '192.168.1.50',
  r1Ip: '192.168.1.55',
  webPort: 80,
  streamPort: 8001,
  enigmaUser: 'root',
  enigmaPassword: '',
  dm800Model: 'dm800-pvr',
  r1Model: 'r1-rk3328-2g',
  networkLink: 'ethernet-100',
  architecture: 'lan-bridge',
  enableSambaPvr: true,
  enableEpgPicons: true,
  enableOledBridge: true,
  enableHdmiCec: true,
};

export default function App() {
  const [config, setConfig] = useState<NetworkConfig>(INITIAL_CONFIG);

  const updateConfig = (patch: Partial<NetworkConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectArchitecture = (architecture: ArchitectureId) => {
    updateConfig({ architecture });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar onJumpToConfigurator={() => scrollToSection('configuratore')} />

      <main className="flex-1">
        <ArchitectureShowcase
          selectedArch={config.architecture}
          onSelectArch={handleSelectArchitecture}
          onJumpToSchema={() => scrollToSection('schema')}
          onJumpToConfigurator={() => scrollToSection('configuratore')}
        />

        <InteractiveBlueprint
          architecture={config.architecture}
          dm800Model={config.dm800Model}
          r1Model={config.r1Model}
          networkLink={config.networkLink}
          onChangeDm800Model={(dm800Model) => updateConfig({ dm800Model })}
          onChangeR1Model={(r1Model) => updateConfig({ r1Model })}
          onChangeNetworkLink={(networkLink) => updateConfig({ networkLink })}
        />

        <ConfigGenerator config={config} onChangeConfig={updateConfig} />

        <BuildGuideChecklist architecture={config.architecture} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            DreamBridge R1×800 — Progetto di recupero hardware per Dreambox DM800 HD e TV Box Android R1
          </p>
          <p>
            Compatibile con immagini Enigma2 (OpenPLi, OpenATV, Nemesis) e Kodi / LibreELEC / TiviMate
          </p>
        </div>
      </footer>
    </div>
  );
}
