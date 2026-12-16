import React, { useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { Download, Upload, RefreshCw, Sparkles } from 'lucide-react';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { APP_VERSION_CODE, APP_VERSION_NAME } from '../../shared/version';
import { BackupData, BusinessInfo, Product } from '../../shared/types';
import { restoreBackupData, createProduct } from '../../shared/firestoreService';
import { SAMPLE_PRODUCTS } from '../../shared/presets';
import { isNativeAndroid } from '../updateService';

interface SettingsTabProps {
  user: User | null;
  products: Product[];
  business: BusinessInfo;
  onCheckUpdate: () => Promise<void>;
  checkingUpdate: boolean;
  updateStatusMsg: string;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  user,
  products,
  business,
  onCheckUpdate,
  checkingUpdate,
  updateStatusMsg,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState('');
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleExportBackup = async () => {
    setBackupMsg('');
    const payload: BackupData = {
      version: 1,
      exportedAt: Date.now(),
      business,
      products: products.map(({ id: _id, ...rest }) => rest),
    };
    const json = JSON.stringify(payload, null, 2);
    const fileName = `verduque-respaldo-${new Date().toISOString().slice(0, 10)}.json`;

    if (isNativeAndroid()) {
      try {
        await Filesystem.writeFile({
          path: fileName,
          data: json,
          directory: Directory.Documents,
          encoding: Encoding.UTF8,
        });
        setBackupMsg(`Copia guardada en Documentos/${fileName}`);
        return;
      } catch {
        // Fallback a descarga normal si falla Filesystem
      }
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg(`Copia descargada: ${fileName}`);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupData;
        if (!Array.isArray(parsed.products)) {
          setBackupMsg('El archivo no es una copia de seguridad válida.');
          return;
        }
        setPendingBackup(parsed);
      } catch {
        setBackupMsg('No se pudo leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestore = async (replaceAll: boolean) => {
    if (!pendingBackup) return;
    setRestoring(true);
    try {
      await restoreBackupData(
        pendingBackup,
        products.map((p) => p.id),
        replaceAll
      );
      setBackupMsg(
        `Se restauraron ${pendingBackup.products.length} productos correctamente.`
      );
      setPendingBackup(null);
    } catch (err) {
      setBackupMsg(
        err instanceof Error ? err.message : 'Error al restaurar copia.'
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleSeedSample = async () => {
    setSeeding(true);
    setBackupMsg('');
    try {
      for (const item of SAMPLE_PRODUCTS) {
        await createProduct(item);
      }
      setBackupMsg('Se agregaron tus 17 productos iniciales.');
    } catch (err) {
      setBackupMsg(
        err instanceof Error ? err.message : 'Inicia sesión como dueño primero.'
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 24 }}>
      {/* Versión y Actualizaciones */}
      <div className="card" style={{ padding: 18 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 900 }}>
          Versión de la App
        </h2>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--green-dark)', marginBottom: 12 }}>
          Versión instalada: {APP_VERSION_NAME} (código {APP_VERSION_CODE})
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={onCheckUpdate}
          disabled={checkingUpdate}
          style={{ width: '100%' }}
        >
          <RefreshCw size={20} />
          {checkingUpdate ? 'Buscando...' : 'Buscar actualizaciones'}
        </button>

        {updateStatusMsg && (
          <div
            style={{
              marginTop: 10,
              padding: 10,
              borderRadius: 10,
              background: '#f1f5f9',
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            {updateStatusMsg}
          </div>
        )}
      </div>

      {/* Copia de seguridad */}
      <div className="card" style={{ padding: 18 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 900 }}>
          Copia de seguridad
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
          Guarda todos tus productos y precios en un archivo para tener un respaldo o restaurarlos después.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="btn-orange"
            onClick={handleExportBackup}
            style={{ width: '100%' }}
          >
            <Download size={20} />
            Guardar copia de seguridad ({products.length} productos)
          </button>

          <button
            type="button"
            className="btn-secondary"
            disabled={!user}
            onClick={() => fileInputRef.current?.click()}
            style={{ width: '100%' }}
          >
            <Upload size={20} />
            {user ? 'Restaurar copia de seguridad' : 'Inicia sesión en Precios para restaurar'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </div>

        {pendingBackup && (
          <div
            style={{
              marginTop: 12,
              padding: 14,
              borderRadius: 14,
              background: 'var(--orange-light)',
              border: '2px solid var(--orange-primary)',
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 8 }}>
              Archivo listo: {pendingBackup.products.length} productos. ¿Cómo deseas restaurar?
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn-primary"
                disabled={restoring}
                onClick={() => handleConfirmRestore(true)}
              >
                Reemplazar lista actual con la copia
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={restoring}
                onClick={() => handleConfirmRestore(false)}
              >
                Agregar sin borrar los actuales
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={restoring}
                onClick={() => setPendingBackup(null)}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {backupMsg && (
          <div
            style={{
              marginTop: 10,
              padding: 10,
              borderRadius: 10,
              background: 'var(--green-light)',
              color: 'var(--green-dark)',
              fontWeight: 700,
            }}
          >
            {backupMsg}
          </div>
        )}
      </div>

      {/* Productos de ejemplo si está vacío */}
      {user && products.length === 0 && (
        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900 }}>
            ¿Empezar rápido?
          </h2>
          <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
            Tu lista está vacía. Puedes cargar tus 17 frutas y verduras con sus precios actuales y editarlos cuando quieras.
          </p>
          <button
            type="button"
            className="btn-primary"
            disabled={seeding}
            onClick={handleSeedSample}
            style={{ width: '100%' }}
          >
            <Sparkles size={20} />
            {seeding ? 'Cargando...' : 'Cargar 17 productos iniciales'}
          </button>
        </div>
      )}
    </div>
  );
};
