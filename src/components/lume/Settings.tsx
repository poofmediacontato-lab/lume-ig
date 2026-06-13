import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings as SettingsIcon,
  Save,
  Smartphone,
  Globe,
  Target,
  Upload,
  X,
  ImageIcon,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Printer,
  QrCode,
  Download,
} from 'lucide-react';
import lumeLogo from '@/assets/lume-logo.png';
import { BusinessConfig } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import DesktopInstallBanner from '@/components/lume/DesktopInstallBanner';
import {
  PosPrintConfig,
  PosConfigScope,
  DEFAULT_POS_CONFIG,
  getPosConfig,
  savePosConfig,
  getPosConfigScope,
  setPosConfigScope,
} from '@/lib/posConfig';

interface SettingsProps {
  config: BusinessConfig;
  onSave: (config: BusinessConfig) => void;
}

const ACCEPTED_FORMATS = ['image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const Settings: React.FC<SettingsProps> = ({ config, onSave }) => {
  const [localConfig, setLocalConfig] = useState<BusinessConfig>(config);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  // POS print config (per device or per store) — auto-saved on change
  const [posScope, setPosScopeState] = useState<PosConfigScope>(getPosConfigScope());
  const [posCfg, setPosCfg] = useState<PosPrintConfig>(getPosConfig());

  useEffect(() => {
    setPosCfg(getPosConfig());
  }, [posScope]);

  const updatePos = (patch: Partial<PosPrintConfig>) => {
    const next = { ...posCfg, ...patch };
    setPosCfg(next);
    savePosConfig(next);
  };

  const downloadLumeLogo = async () => {
    try {
      const size = 512;
      const radius = size * 0.18; // ~rounded-2xl proportion
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = lumeLogo;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Falha ao carregar o logo'));
      });
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas não suportado');
      ctx.clearRect(0, 0, size, size);
      // Rounded rect clip path
      const r = radius;
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(size - r, 0);
      ctx.quadraticCurveTo(size, 0, size, r);
      ctx.lineTo(size, size - r);
      ctx.quadraticCurveTo(size, size, size - r, size);
      ctx.lineTo(r, size);
      ctx.quadraticCurveTo(0, size, 0, size - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lume-logo.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast({ title: 'Logo transferido!', description: 'lume-logo.png foi guardado.' });
      }, 'image/png');
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message || 'Não foi possível transferir o logo.', variant: 'destructive' });
    }
  };

  const changeScope = (scope: PosConfigScope) => {
    setPosConfigScope(scope);
    setPosScopeState(scope);
    toast({ title: 'Escopo atualizado', description: scope === 'device' ? 'Configuração aplicada apenas neste dispositivo.' : 'Configuração aplicada a esta loja.' });
  };

  // Sync when config prop changes
  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_FORMATS.includes(file.type)) {
      return 'Formato não suportado. Use PNG, JPG ou JPEG.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return `Ficheiro demasiado grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo: 2MB.`;
    }
    return null;
  };

  const uploadLogo = async (file: File) => {
    if (!user) {
      toast({ title: 'Erro', description: 'Precisa estar autenticado para carregar o logo.', variant: 'destructive' });
      return;
    }

    const error = validateFile(file);
    if (error) {
      toast({ title: 'Ficheiro inválido', description: error, variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/logo.${fileExt}`;

      // Remove old logo files first
      const { data: existingFiles } = await supabase.storage
        .from('business-logos')
        .list(user.id);

      if (existingFiles && existingFiles.length > 0) {
        await supabase.storage
          .from('business-logos')
          .remove(existingFiles.map(f => `${user.id}/${f.name}`));
      }

      const { error: uploadError } = await supabase.storage
        .from('business-logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('business-logos')
        .getPublicUrl(filePath);

      // Add cache buster
      const logoUrl = `${publicUrl}?t=${Date.now()}`;
      setLocalConfig(prev => ({ ...prev, logoUrl }));

      toast({ title: 'Logo carregado!', description: 'O logotipo foi atualizado com sucesso.' });
    } catch (err: any) {
      toast({ title: 'Erro ao carregar', description: err.message || 'Tente novamente.', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = async () => {
    if (!user) return;

    setUploading(true);
    try {
      const { data: existingFiles } = await supabase.storage
        .from('business-logos')
        .list(user.id);

      if (existingFiles && existingFiles.length > 0) {
        await supabase.storage
          .from('business-logos')
          .remove(existingFiles.map(f => `${user.id}/${f.name}`));
      }

      setLocalConfig(prev => ({ ...prev, logoUrl: '' }));
      toast({ title: 'Logo removido', description: 'O logotipo foi removido.' });
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadLogo(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadLogo(file);
  };

  const handleSave = () => {
    onSave(localConfig);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-10">
      <div className="flex items-center gap-4 mb-2">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
          <SettingsIcon size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold">Configurações</h2>
          <p className="text-muted-foreground">Personalize sua experiência no Lume.</p>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] p-8 space-y-8 shadow-2xl border border-border">
        <div className="space-y-6">
          {/* Logo Upload */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              <ImageIcon size={14} /> Logotipo da Empresa
            </label>
            <p className="text-xs text-muted-foreground ml-1">
              PNG, JPG ou JPEG · Máximo 2MB · Será usado em faturas, recibos e relatórios.
            </p>

            <div
              className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 ${
                dragOver
                  ? 'border-primary bg-primary/5 scale-[1.01]'
                  : 'border-border hover:border-primary/50'
              } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              {localConfig.logoUrl ? (
                <div className="flex items-center gap-5 p-5">
                  <div className="relative group shrink-0">
                    <img
                      src={localConfig.logoUrl}
                      alt="Logo da empresa"
                      className="w-24 h-24 rounded-2xl object-contain border border-border bg-secondary p-2"
                    />
                    <button
                      onClick={removeLogo}
                      disabled={uploading}
                      className="absolute -top-2 -right-2 w-7 h-7 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <CheckCircle2 size={14} />
                      <span className="font-medium">Logo carregado</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Alterar logo
                      </button>
                      <span className="text-muted-foreground text-xs">·</span>
                      <button
                        onClick={removeLogo}
                        disabled={uploading}
                        className="text-xs font-medium text-destructive hover:underline"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full p-8 flex flex-col items-center justify-center gap-3 cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 size={28} className="text-primary animate-spin" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Upload size={22} className="text-primary" />
                    </div>
                  )}
                  <div className="text-center">
                    <span className="text-sm font-semibold block">
                      {uploading ? 'A carregar...' : 'Carregar Logo'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Clique ou arraste uma imagem aqui
                    </span>
                  </div>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Lume Brand Logo Download */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              <ImageIcon size={14} /> Logotipo Lume
            </label>
            <p className="text-xs text-muted-foreground ml-1">
              Transfere o logotipo oficial do Lume em PNG com cantos arredondados.
            </p>
            <div className="rounded-2xl border border-border bg-secondary/50 p-5 flex items-center gap-5">
              <img
                src={lumeLogo}
                alt="Logo Lume"
                className="w-24 h-24 rounded-2xl object-cover shadow-lg border border-border"
              />
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 size={14} className="text-primary" />
                  <span className="font-semibold">Lume · PNG 512×512</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Imagem com fundo transparente e bordas curvas.
                </p>
                <button
                  type="button"
                  onClick={downloadLumeLogo}
                  className="self-start mt-1 inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 py-2 text-sm font-semibold hover:opacity-90 transition-all active:scale-95 shadow-md"
                >
                  <Download size={14} /> Transferir Logo
                </button>
              </div>
            </div>
          </div>


          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              <Smartphone size={14} /> Nome do Negócio
            </label>
            <input 
              type="text" 
              className="w-full bg-secondary border border-border rounded-2xl p-4 focus:ring-2 focus:ring-primary outline-none transition-all"
              value={localConfig.name}
              onChange={(e) => setLocalConfig({ ...localConfig, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              <Globe size={14} /> Endereço do Estabelecimento
            </label>
            <input 
              type="text" 
              className="w-full bg-secondary border border-border rounded-2xl p-4 focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="Ex: Rua da Missão, 123, Luanda"
              value={localConfig.address}
              onChange={(e) => setLocalConfig({ ...localConfig, address: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              NIF / Nº de Contribuinte
            </label>
            <input 
              type="text" 
              className="w-full bg-secondary border border-border rounded-2xl p-4 focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="Ex: 5417865432"
              value={localConfig.nif}
              onChange={(e) => setLocalConfig({ ...localConfig, nif: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
                <Globe size={14} /> Moeda da Operação
              </label>
              <select 
                className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none appearance-none"
                value={localConfig.currency}
                onChange={(e) => setLocalConfig({ ...localConfig, currency: e.target.value as BusinessConfig['currency'] })}
              >
                <option value="BRL">Real (R$)</option>
                <option value="AOA">Kwanza (Kz)</option>
                <option value="MZN">Metical (MT)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
                <Target size={14} /> Meta Mensal de Lucro
              </label>
              <input 
                type="number" 
                className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none"
                value={localConfig.monthlyGoal}
                onChange={(e) => setLocalConfig({ ...localConfig, monthlyGoal: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1">WhatsApp para Notificações</label>
            <input 
              type="text" 
              className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none"
              placeholder="Ex: 5511999999999"
              value={localConfig.whatsapp}
              onChange={(e) => setLocalConfig({ ...localConfig, whatsapp: e.target.value })}
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <Save size={20} />
          Salvar Alterações
        </button>

        <div className="pt-4">
          <h3 className="text-xs font-bold text-muted-foreground uppercase ml-1 mb-3 flex items-center gap-2">
            <Printer size={14} /> Impressão POS
          </h3>
          <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
            {/* Scope */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Aplicar configuração a</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => changeScope('device')}
                  className={`p-3 rounded-xl text-sm font-bold border transition-all ${posScope === 'device' ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-foreground border-border'}`}
                >
                  Este dispositivo
                </button>
                <button
                  onClick={() => changeScope('store')}
                  className={`p-3 rounded-xl text-sm font-bold border transition-all ${posScope === 'store' ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-foreground border-border'}`}
                >
                  Esta loja
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground ml-1">
                Salvo automaticamente ao alterar.
              </p>
            </div>

            {/* Page width */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Largura do papel (mm)</label>
              <div className="grid grid-cols-3 gap-2">
                {[58, 76, 80].map((w) => (
                  <button
                    key={w}
                    onClick={() => updatePos({ pageWidthMm: w })}
                    className={`p-3 rounded-xl text-sm font-bold border ${posCfg.pageWidthMm === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary border-border'}`}
                  >
                    {w}mm
                  </button>
                ))}
              </div>
            </div>

            {/* Printable width */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase flex justify-between">
                <span>Largura útil do recibo</span>
                <span className="text-primary">{posCfg.paperWidthMm}mm</span>
              </label>
              <input
                type="range" min={48} max={80} step={1}
                value={posCfg.paperWidthMm}
                onChange={(e) => updatePos({ paperWidthMm: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            {/* Margins */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Margens (mm)</label>
              <div className="grid grid-cols-2 gap-3">
                {([
                  ['paddingTopMm', 'Topo'],
                  ['paddingBottomMm', 'Base'],
                  ['paddingLeftMm', 'Esquerda'],
                  ['paddingRightMm', 'Direita'],
                ] as const).map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">{label}</span>
                    <input
                      type="number" min={0} max={20} step={0.5}
                      value={posCfg[key]}
                      onChange={(e) => updatePos({ [key]: Number(e.target.value) } as Partial<PosPrintConfig>)}
                      className="w-full bg-secondary border border-border rounded-xl p-3 outline-none text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* QR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                  <QrCode size={14} /> Mostrar QR Code
                </label>
                <button
                  onClick={() => updatePos({ showQr: !posCfg.showQr })}
                  className={`w-12 h-7 rounded-full transition-all relative ${posCfg.showQr ? 'bg-primary' : 'bg-secondary border border-border'}`}
                >
                  <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${posCfg.showQr ? 'left-6' : 'left-1'}`} />
                </button>
              </div>
              {posCfg.showQr && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase flex justify-between">
                    <span>Tamanho do QR</span>
                    <span className="text-primary">{posCfg.qrSizePx}px</span>
                  </label>
                  <input
                    type="range" min={60} max={180} step={2}
                    value={posCfg.qrSizePx}
                    onChange={(e) => updatePos({ qrSizePx: Number(e.target.value) })}
                    className="w-full accent-primary"
                  />
                </div>
              )}
            </div>

            <button
              onClick={() => { setPosCfg(DEFAULT_POS_CONFIG); savePosConfig(DEFAULT_POS_CONFIG); }}
              className="w-full text-xs font-bold text-muted-foreground hover:text-foreground py-2"
            >
              Restaurar padrões
            </button>
          </div>
        </div>

        <div className="pt-4">
          <h3 className="text-xs font-bold text-muted-foreground uppercase ml-1 mb-3">
            Aplicativo & Backup
          </h3>
          <DesktopInstallBanner />
        </div>
      </div>
    </div>
  );
};

export default Settings;
