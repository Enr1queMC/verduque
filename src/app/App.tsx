import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Network } from '@capacitor/network';
import { Calculator, Tags, Settings, WifiOff } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../shared/firebase';
import {
  subscribeBusinessInfo,
  subscribeProducts,
} from '../shared/firestoreService';
import {
  BusinessInfo,
  DEFAULT_BUSINESS_INFO,
  Product,
  VersionInfo,
} from '../shared/types';
import { checkForAppUpdate } from './updateService';
import { CalculatorTab } from './components/CalculatorTab';
import { AdminTab } from './components/AdminTab';
import { SettingsTab } from './components/SettingsTab';
import { UpdateModal } from './components/UpdateModal';

type TabKey = 'sell' | 'admin' | 'settings';

export const App: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('sell');
  const [products, setProducts] = useState<Product[]>([]);
  const [business, setBusiness] = useState<BusinessInfo>(DEFAULT_BUSINESS_INFO);
  const [user, setUser] = useState<User | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [availableUpdate, setAvailableUpdate] = useState<VersionInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusMsg, setUpdateStatusMsg] = useState('');

  const configured = isFirebaseConfigured();

  const runSilentUpdateCheck = useCallback(async () => {
    const info = await checkForAppUpdate(false);
    if (info) {
      setAvailableUpdate(info);
    }
  }, []);

  const handleManualUpdateCheck = async () => {
    setCheckingUpdate(true);
    setUpdateStatusMsg('');
    try {
      const info = await checkForAppUpdate(true);
      if (info) {
        setAvailableUpdate(info);
      } else if (!isOnline) {
        setUpdateStatusMsg('Sin conexión a internet. Conéctate para buscar.');
      } else {
        setUpdateStatusMsg('Ya tienes la versión más reciente.');
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  useEffect(() => {
    if (!configured) return;

    const unsubProducts = subscribeProducts(setProducts);
    const unsubBusiness = subscribeBusinessInfo(setBusiness);
    const unsubAuth = auth ? onAuthStateChanged(auth, setUser) : () => {};

    return () => {
      unsubProducts();
      unsubBusiness();
      unsubAuth();
    };
  }, [configured]);

  useEffect(() => {
    runSilentUpdateCheck();

    let removeNetListener: (() => Promise<void>) | null = null;
    Network.getStatus()
      .then((status) => {
        setIsOnline(status.connected);
        if (status.connected) runSilentUpdateCheck();
      })
      .catch(() => {});

    Network.addListener('networkStatusChange', (status) => {
      setIsOnline(status.connected);
      if (status.connected) {
        runSilentUpdateCheck();
      }
    })
      .then((handle) => {
        removeNetListener = handle.remove;
      })
      .catch(() => {});

    const onOnline = () => {
      setIsOnline(true);
      runSilentUpdateCheck();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      if (removeNetListener) removeNetListener();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [runSilentUpdateCheck]);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 78 }}>
      {/* Cabecera */}
      <header
        style={{
          background: 'var(--green-primary)',
          color: '#ffffff',
          padding: '14px 16px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 21, fontWeight: 900, lineHeight: 1.2 }}>
              🥬 {business.name}
            </div>
            <div style={{ fontSize: 13, opacity: 0.9 }}>
              {tab === 'sell'
                ? 'Calculadora de ventas'
                : tab === 'admin'
                ? 'Administrar productos y precios'
                : 'Ajustes y copias de seguridad'}
            </div>
          </div>

          {!isOnline && (
            <div
              style={{
                background: 'var(--orange-primary)',
                color: '#ffffff',
                padding: '6px 10px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                whiteSpace: 'nowrap',
              }}
            >
              <WifiOff size={14} />
              Sin internet
            </div>
          )}
        </div>
      </header>

      {/* Contenido */}
      <main style={{ maxWidth: 700, margin: '0 auto', padding: '14px 12px' }}>
        {!configured && (
          <div
            className="card"
            style={{
              padding: 16,
              marginBottom: 14,
              background: 'var(--orange-light)',
              borderColor: 'var(--orange-primary)',
            }}
          >
            <strong>Falta conectar Firebase:</strong> Completa el archivo{' '}
            <code>.env</code> con tus claves de Firebase para guardar y sincronizar los precios.
          </div>
        )}

        {tab === 'sell' && (
          <CalculatorTab products={products} business={business} />
        )}
        {tab === 'admin' && (
          <AdminTab user={user} products={products} business={business} />
        )}
        {tab === 'settings' && (
          <SettingsTab
            user={user}
            products={products}
            business={business}
            onCheckUpdate={handleManualUpdateCheck}
            checkingUpdate={checkingUpdate}
            updateStatusMsg={updateStatusMsg}
          />
        )}
      </main>

      {/* Navegación inferior fija */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 66,
          background: '#ffffff',
          borderTop: '2px solid #e2e8f0',
          display: 'flex',
          zIndex: 60,
        }}
      >
        {[
          { key: 'sell' as const, label: 'Vender', Icon: Calculator },
          { key: 'admin' as const, label: 'Precios', Icon: Tags },
          { key: 'settings' as const, label: 'Ajustes', Icon: Settings },
        ].map(({ key, label, Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              style={{
                flex: 1,
                background: 'transparent',
                color: active ? 'var(--green-primary)' : 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                fontWeight: active ? 900 : 700,
                fontSize: 14,
                borderTop: active
                  ? '4px solid var(--green-primary)'
                  : '4px solid transparent',
              }}
            >
              <Icon size={24} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modal de actualización */}
      {availableUpdate && (
        <UpdateModal
          versionInfo={availableUpdate}
          onClose={() => setAvailableUpdate(null)}
        />
      )}
    </div>
  );
};
