import React from 'react';
import { 
  Settings as SettingsIcon,
  Save,
  Smartphone,
  Globe,
  Target,
  Upload,
  X,
} from 'lucide-react';
import { BusinessConfig } from '@/types';

interface SettingsProps {
  config: BusinessConfig;
  onSave: (config: BusinessConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ config, onSave }) => {
  const [localConfig, setLocalConfig] = React.useState<BusinessConfig>(config);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setLocalConfig({ ...localConfig, logoUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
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
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase ml-1 flex items-center gap-2">
              <Upload size={14} /> Logotipo da Empresa
            </label>
            <div className="flex items-center gap-4">
              {localConfig.logoUrl ? (
                <div className="relative group">
                  <img
                    src={localConfig.logoUrl}
                    alt="Logo"
                    className="w-20 h-20 rounded-2xl object-contain border border-border bg-secondary p-1"
                  />
                  <button
                    onClick={() => setLocalConfig({ ...localConfig, logoUrl: '' })}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-20 rounded-2xl border-2 border-dashed border-border bg-secondary flex flex-col items-center justify-center gap-1 hover:border-primary transition-colors cursor-pointer"
                >
                  <Upload size={18} className="text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">Carregar</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
              {localConfig.logoUrl && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-primary hover:underline"
                >
                  Alterar logo
                </button>
              )}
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
      </div>
    </div>
  );
};

export default Settings;
