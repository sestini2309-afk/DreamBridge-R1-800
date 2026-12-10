import React, { useState } from 'react';
import { Copy, Check, Download, AlertCircle, Terminal, FileCode2, Radio, Tv2 } from 'lucide-react';
import {
  generateDm800SetupScript,
  generateKodiPvrXml,
  generateM3uCommands,
  generateOledBridgeScript,
  validateNetworkConfig,
  type NetworkConfig,
} from '../utils/dreambridgeLogic';

interface ConfigGeneratorProps {
  config: NetworkConfig;
  onChangeConfig: (patch: Partial<NetworkConfig>) => void;
}

type OutputTabId = 'kodi-xml' | 'dm800-sh' | 'm3u-urls' | 'oled-trick';

interface TabMeta {
  id: OutputTabId;
  label: string;
  filename: string;
  mimeType: string;
  hint: string;
}

const OUTPUT_TABS: TabMeta[] = [
  {
    id: 'kodi-xml',
    label: 'Kodi PVR XML',
    filename: 'pvr-vuplus-settings.xml',
    mimeType: 'application/xml',
    hint: 'Incolla o copia nella cartella userdata/addon_data/pvr.vuplus/ di Kodi sull’R1.',
  },
  {
    id: 'dm800-sh',
    label: 'Script DM800',
    filename: 'setup-dm800-headend.sh',
    mimeType: 'text/x-shellscript',
    hint: 'Eseguilo via SSH sul Dreambox DM800 HD per abilitare condivisione disco e standby tuner.',
  },
  {
    id: 'm3u-urls',
    label: 'Playlist M3U',
    filename: 'dm800-openwebif-m3u.txt',
    mimeType: 'text/plain',
    hint: 'Indirizzi pronti per TiviMate, VLC, dreamPlayer o IPTV Simple Client su Android.',
  },
  {
    id: 'oled-trick',
    label: 'Trucco OLED',
    filename: 'oled-notify.sh',
    mimeType: 'text/x-shellscript',
    hint: 'Invia il titolo in riproduzione dall’R1 al display OLED frontale del vecchio DM800.',
  },
];

export const ConfigGenerator: React.FC<ConfigGeneratorProps> = ({ config, onChangeConfig }) => {
  const [activeTab, setActiveTab] = useState<OutputTabId>('kodi-xml');
  const [copied, setCopied] = useState(false);

  const errors = validateNetworkConfig(config);
  const hasErrors = Object.keys(errors).length > 0;

  const activeMeta = OUTPUT_TABS.find((t) => t.id === activeTab) ?? OUTPUT_TABS[0];

  const generatedCode = hasErrors
    ? ''
    : activeTab === 'kodi-xml'
      ? generateKodiPvrXml(config)
      : activeTab === 'dm800-sh'
        ? generateDm800SetupScript(config)
        : activeTab === 'm3u-urls'
          ? generateM3uCommands(config)
          : generateOledBridgeScript(config);

  const handleCopy = async () => {
    if (hasErrors || !generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via textarea if clipboard permission is unavailable
      const el = document.createElement('textarea');
      el.value = generatedCode;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (hasErrors || !generatedCode) return;
    const blob = new Blob([generatedCode], { type: `${activeMeta.mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeMeta.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="configuratore" className="scroll-mt-16 py-14 lg:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Configuratore di rete e generatori pronti all’uso
          </h2>
          <p className="text-base text-slate-600">
            Inserisci gli indirizzi IP locali del tuo Dreambox DM800 HD e del TV Box R1: l’app genera
            istantaneamente il file XML di Kodi, gli URL OpenWebif per TiviMate e lo script SSH calibrato sul tuo modello.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Column */}
          <form
            onSubmit={(e) => e.preventDefault()}
            noValidate
            className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cfg-dm800-ip" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  IP Dreambox DM800 HD
                </label>
                <input
                  id="cfg-dm800-ip"
                  type="text"
                  inputMode="decimal"
                  value={config.dm800Ip}
                  onChange={(e) => onChangeConfig({ dm800Ip: e.target.value })}
                  aria-invalid={Boolean(errors.dm800Ip)}
                  aria-describedby={errors.dm800Ip ? 'err-dm800-ip' : undefined}
                  placeholder="192.168.1.50"
                  className={`w-full h-10 px-3 text-sm font-mono bg-white border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.dm800Ip
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-blue-600'
                  }`}
                />
                {errors.dm800Ip && (
                  <p id="err-dm800-ip" role="alert" className="mt-1.5 text-xs text-rose-700">
                    {errors.dm800Ip}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-r1-ip" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  IP TV Box Android R1
                </label>
                <input
                  id="cfg-r1-ip"
                  type="text"
                  inputMode="decimal"
                  value={config.r1Ip}
                  onChange={(e) => onChangeConfig({ r1Ip: e.target.value })}
                  aria-invalid={Boolean(errors.r1Ip)}
                  aria-describedby={errors.r1Ip ? 'err-r1-ip' : undefined}
                  placeholder="192.168.1.55"
                  className={`w-full h-10 px-3 text-sm font-mono bg-white border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.r1Ip
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-blue-600'
                  }`}
                />
                {errors.r1Ip && (
                  <p id="err-r1-ip" role="alert" className="mt-1.5 text-xs text-rose-700">
                    {errors.r1Ip}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cfg-web-port" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Porta OpenWebif
                </label>
                <input
                  id="cfg-web-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={Number.isNaN(config.webPort) ? '' : config.webPort}
                  onChange={(e) => onChangeConfig({ webPort: Number(e.target.value) })}
                  aria-invalid={Boolean(errors.webPort)}
                  className={`w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.webPort
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-blue-600'
                  }`}
                />
                {errors.webPort && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-700">
                    {errors.webPort}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-stream-port" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Porta Stream MPEG-TS
                </label>
                <input
                  id="cfg-stream-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={Number.isNaN(config.streamPort) ? '' : config.streamPort}
                  onChange={(e) => onChangeConfig({ streamPort: Number(e.target.value) })}
                  aria-invalid={Boolean(errors.streamPort)}
                  className={`w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.streamPort
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-blue-600'
                  }`}
                />
                {errors.streamPort && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-700">
                    {errors.streamPort}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cfg-user" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Utente Enigma2 / SSH
                </label>
                <input
                  id="cfg-user"
                  type="text"
                  value={config.enigmaUser}
                  onChange={(e) => onChangeConfig({ enigmaUser: e.target.value })}
                  aria-invalid={Boolean(errors.enigmaUser)}
                  className={`w-full h-10 px-3 text-sm font-mono bg-white border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.enigmaUser
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-blue-600'
                  }`}
                />
                {errors.enigmaUser && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-700">
                    {errors.enigmaUser}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password OpenWebif (opzionale)
                </label>
                <input
                  id="cfg-pass"
                  type="password"
                  value={config.enigmaPassword}
                  onChange={(e) => onChangeConfig({ enigmaPassword: e.target.value })}
                  placeholder="Vuota su LAN privata"
                  className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <fieldset className="pt-4 border-t border-slate-200 space-y-3">
              <legend className="text-xs font-semibold text-slate-700 mb-2">
                Funzionalità da includere negli script
              </legend>

              <label className="flex items-start gap-3 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={config.enableSambaPvr}
                  onChange={(e) => onChangeConfig({ enableSambaPvr: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>
                  <strong className="font-semibold text-slate-900">Condividi disco SATA 2.5&quot;</strong>
                  <span className="block text-xs text-slate-500">
                    Genera NFS su DM800 PVR (300 MHz) oppure Samba su DM800 SE.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={config.enableEpgPicons}
                  onChange={(e) => onChangeConfig({ enableEpgPicons: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>
                  <strong className="font-semibold text-slate-900">Sincronizza guida EPG e loghi Picon</strong>
                  <span className="block text-xs text-slate-500">
                    Importa i loghi canale e la guida TV direttamente da OpenWebif.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={config.enableOledBridge}
                  onChange={(e) => onChangeConfig({ enableOledBridge: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>
                  <strong className="font-semibold text-slate-900">Invia stato al display OLED del DM800</strong>
                  <span className="block text-xs text-slate-500">
                    Abilita lo script di notifica verso lo schermo frontale del decoder.
                  </span>
                </span>
              </label>
            </fieldset>
          </form>

          {/* Code Output Column */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div role="tablist" aria-label="File di configurazione generati" className="flex flex-wrap items-center gap-1">
                {OUTPUT_TABS.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setCopied(false);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isActive
                          ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.id === 'kodi-xml' && <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />}
                      {tab.id === 'dm800-sh' && <Terminal className="w-3.5 h-3.5" aria-hidden="true" />}
                      {tab.id === 'm3u-urls' && <Radio className="w-3.5 h-3.5" aria-hidden="true" />}
                      {tab.id === 'oled-trick' && <Tv2 className="w-3.5 h-3.5" aria-hidden="true" />}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={hasErrors}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      Copiato
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copia
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={hasErrors}
                  aria-label={`Scarica ${activeMeta.filename}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Scarica file
                </button>
              </div>
            </div>

            {hasErrors ? (
              <div className="p-8 text-center bg-rose-50/50" role="alert">
                <AlertCircle className="w-8 h-8 text-rose-600 mx-auto mb-2" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  Correggi i parametri di rete per generare lo script
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Uno o più campi IP/porta non sono validi. Sistema i campi evidenziati a sinistra per
                  ottenere configurazioni prive di errori di sintassi.
                </p>
              </div>
            ) : (
              <div>
                <div className="px-5 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>{activeMeta.filename}</span>
                  <span>
                    {config.dm800Model === 'dm800-pvr' ? 'DM800 PVR' : 'DM800 SE'} → {config.dm800Ip}
                  </span>
                </div>
                <pre
                  data-testid="generated-code-output"
                  className="p-5 bg-slate-950 text-slate-100 text-xs sm:text-[13px] leading-relaxed font-mono whitespace-pre-wrap break-all sm:break-words overflow-x-auto min-h-[290px]"
                >
                  <code>{generatedCode}</code>
                </pre>
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
                  {activeMeta.hint}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
