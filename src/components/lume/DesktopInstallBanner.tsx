import React, { useRef, useState } from 'react';
import { Download, HardDrive, Check, Upload, FolderDown } from 'lucide-react';
import { usePWA } from '@/hooks/usePWA';
import { downloadBackup, restoreBackupFromFile } from '@/lib/backup';
import { useToast } from '@/hooks/use-toast';

const DesktopInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleInstall = async () => {
    const ok = await installApp();
    if (ok) {
      toast({ title: 'App instalado!', description: 'O Lume agora abre como aplicação no seu PC.' });
    }
  };

  const handleExport = () => {
    try {
      setBusy(true);
      const name = downloadBackup();
      toast({
        title: 'Backup criado',
        description: `O arquivo ${name} foi salvo na pasta Downloads do seu PC.`,
      });
    } catch (e) {
      toast({ title: 'Erro ao exportar', description: String(e), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      await restoreBackupFromFile(file);
      toast({
        title: 'Backup restaurado',
        description: 'Os dados foram importados. A página irá recarregar.',
      });
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      toast({
        title: 'Falha ao importar',
        description: err instanceof Error ? err.message : 'Arquivo inválido.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="glass rounded-2xl border border-border p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
      <div className="flex items-start gap-3 flex-1">
        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <HardDrive size={22} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Instale o Lume no seu PC</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tenha acesso rápido como aplicação desktop e guarde backups dos seus dados na pasta Downloads.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {isInstalled ? (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/10 text-green-600 text-sm font-medium">
            <Check size={16} /> Instalado
          </div>
        ) : isInstallable ? (
          <button
            onClick={handleInstall}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition shadow-md shadow-primary/20"
          >
            <Download size={16} /> Instalar no PC
          </button>
        ) : null}

        <button
          onClick={handleExport}
          disabled={busy}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold hover:bg-secondary/80 transition disabled:opacity-50"
        >
          <FolderDown size={16} /> Baixar backup
        </button>

        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-secondary/50 transition disabled:opacity-50"
        >
          <Upload size={16} /> Restaurar
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImport}
        />
      </div>
    </div>
  );
};

export default DesktopInstallBanner;
