import React, { useEffect, useState } from 'react';
import { Download, ShieldAlert, Settings } from 'lucide-react';
import { VersionInfo } from '../../shared/types';
import {
  AppUpdater,
  isNativeAndroid,
  postponeUpdateUntilTomorrow,
} from '../updateService';

interface UpdateModalProps {
  versionInfo: VersionInfo;
  onClose: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  versionInfo,
  onClose,
}) => {
  const [step, setStep] = useState<'prompt' | 'permission' | 'downloading'>('prompt');
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isNativeAndroid()) return;
    let removeListener: (() => Promise<void>) | null = null;
    AppUpdater.addListener('downloadProgress', (data) => {
      setProgress(Math.max(0, Math.min(100, Math.round(data.progress))));
    })
      .then((handle) => {
        removeListener = handle.remove;
      })
      .catch(() => {});

    return () => {
      if (removeListener) removeListener();
    };
  }, []);

  const startDownload = async () => {
    setErrorMsg('');
    if (!versionInfo.urlApk) {
      setErrorMsg('No se encontró el enlace de descarga del APK.');
      return;
    }

    if (!isNativeAndroid()) {
      window.open(versionInfo.urlApk, '_blank');
      return;
    }

    try {
      const perm = await AppUpdater.canInstallPackages();
      if (!perm.allowed) {
        setStep('permission');
        return;
      }

      setStep('downloading');
      setProgress(0);
      await AppUpdater.downloadAndInstall({
        url: versionInfo.urlApk,
        fileName: `verduque-v${versionInfo.versionName}.apk`,
      });
    } catch (err) {
      setStep('prompt');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo descargar la actualización. Intenta de nuevo.'
      );
    }
  };

  const handleOpenPermissionSettings = async () => {
    try {
      await AppUpdater.openInstallPermissionSettings();
    } catch {
      setErrorMsg('Abre Ajustes del celular → Aplicaciones → Verduque → Instalar apps desconocidas.');
    }
  };

  const handleLater = () => {
    postponeUpdateUntilTomorrow();
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-sheet" style={{ padding: 24 }}>
        {step === 'permission' ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <ShieldAlert size={56} color="#ea580c" />
              <h2 style={{ margin: '10px 0 6px', fontSize: 25, fontWeight: 900 }}>
                Permiso necesario para actualizar
              </h2>
            </div>
            <div
              style={{
                background: 'var(--orange-light)',
                border: '2px solid var(--orange-primary)',
                borderRadius: 16,
                padding: 16,
                fontSize: 19,
                fontWeight: 700,
                lineHeight: 1.5,
                marginBottom: 18,
              }}
            >
              1. Toca el botón naranja de abajo.<br />
              2. Activa la casilla <strong>"Permitir desde esta fuente"</strong>.<br />
              3. Presiona la flecha atrás para volver aquí y toca <strong>"Ya lo activé, continuar"</strong>.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn-orange"
                onClick={handleOpenPermissionSettings}
              >
                <Settings size={22} />
                Abrir ajustes para permitir
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={startDownload}
              >
                Ya lo activé, continuar
              </button>
              {!versionInfo.obligatoria && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleLater}
                >
                  Más tarde
                </button>
              )}
            </div>
          </div>
        ) : step === 'downloading' ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <h2 style={{ margin: '0 0 10px', fontSize: 24, fontWeight: 900 }}>
              Descargando versión {versionInfo.versionName}...
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 17, marginBottom: 18 }}>
              No cierres la aplicación. Al terminar se abrirá el instalador de Android.
            </p>
            <div
              style={{
                width: '100%',
                height: 26,
                background: '#e2e8f0',
                borderRadius: 999,
                overflow: 'hidden',
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'var(--green-primary)',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--green-dark)' }}>
              {progress}%
            </div>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 48 }}>🚀</div>
              <h2 style={{ margin: '6px 0 4px', fontSize: 26, fontWeight: 900 }}>
                Hay una versión nueva
              </h2>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--green-primary)' }}>
                Versión {versionInfo.versionName}
              </div>
            </div>

            <div
              style={{
                background: '#f8fafc',
                border: '2px solid #e2e8f0',
                borderRadius: 16,
                padding: 14,
                fontSize: 18,
                marginBottom: 18,
                whiteSpace: 'pre-line',
              }}
            >
              {versionInfo.notas || 'Mejoras generales y correcciones.'}
            </div>

            {errorMsg && (
              <div
                style={{
                  background: 'var(--danger-light)',
                  color: 'var(--danger)',
                  padding: 12,
                  borderRadius: 12,
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={startDownload}
                style={{ fontSize: 20 }}
              >
                <Download size={22} />
                Actualizar ahora
              </button>

              {!versionInfo.obligatoria && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleLater}
                >
                  Más tarde
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
