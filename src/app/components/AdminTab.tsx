import React, { useMemo, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Store,
  LogOut,
  Lock,
  Check,
} from 'lucide-react';
import { auth } from '../../shared/firebase';
import {
  BusinessInfo,
  CATEGORIES,
  Product,
  ProductCategory,
} from '../../shared/types';
import {
  createProduct,
  removeProduct,
  saveBusinessInfo,
  updateProduct,
} from '../../shared/firestoreService';
import { ProductAvatar } from '../../shared/ProductAvatar';
import { formatDayMonthTime, formatMoney } from '../../shared/format';
import { UNIT_SHORT_LABELS } from '../../shared/units';
import { ProductFormModal } from './ProductFormModal';
import { BusinessModal } from './BusinessModal';

interface AdminTabProps {
  user: User | null;
  products: Product[];
  business: BusinessInfo;
}

export const AdminTab: React.FC<AdminTabProps> = ({
  user,
  products,
  business,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | ProductCategory>('Todas');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showBusinessModal, setShowBusinessModal] = useState(false);

  const [quickPriceId, setQuickPriceId] = useState<string | null>(null);
  const [quickPriceVal, setQuickPriceVal] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Todas' || p.category === category;
      const matchText = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [products, search, category]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setAuthError('Firebase no está configurado todavía.');
      return;
    }
    setAuthError('');
    setLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthError('Correo o contraseña incorrectos. Revisa e intenta de nuevo.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      setAuthError('Firebase no está configurado todavía.');
      return;
    }
    setAuthError('');
    setLoggingIn(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch {
      setAuthError('No se pudo iniciar con Google. Usa correo y contraseña.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSaveQuickPrice = async (id: string) => {
    const parsed = parseFloat(quickPriceVal);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await updateProduct(id, { price: Math.round(parsed * 100) / 100 });
    setQuickPriceId(null);
  };

  if (!user) {
    return (
      <div className="card" style={{ padding: 20, maxWidth: 460, margin: '12px auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: 'var(--green-light)',
              color: 'var(--green-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Lock size={32} />
          </div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>
            Acceso del Dueño
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
            Inicia sesión una sola vez para administrar productos y precios. El celular recordará tu sesión.
          </p>
        </div>

        <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-lg"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-lg"
            required
          />

          {authError && (
            <div
              style={{
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                padding: 12,
                borderRadius: 12,
                fontWeight: 700,
              }}
            >
              {authError}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loggingIn}>
            {loggingIn ? 'Entrando...' : 'Entrar'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleGoogleLogin}
            disabled={loggingIn}
          >
            Entrar con Google
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 20 }}>
      {/* Acciones rápidas del dueño */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowNewModal(true)}
          style={{ flex: '1 1 180px' }}
        >
          <Plus size={22} />
          Agregar producto
        </button>
        <button
          type="button"
          className="btn-orange"
          onClick={() => setShowBusinessModal(true)}
          style={{ flex: '1 1 160px' }}
        >
          <Store size={20} />
          Datos del negocio
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => auth && signOut(auth)}
          title="Cerrar sesión"
        >
          <LogOut size={20} />
          Salir
        </button>
      </div>

      {/* Buscador y filtros */}
      <div style={{ position: 'relative', marginBottom: 10 }}>
        <Search
          size={22}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }}
        />
        <input
          type="text"
          placeholder="Buscar producto para editar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-lg"
          style={{ paddingLeft: 44 }}
        />
      </div>

      <div className="pill-tabs" style={{ marginBottom: 14 }}>
        {(['Todas', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pill-tab ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lista de productos administrables */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((product) => {
          const isEditingPrice = quickPriceId === product.id;
          const isConfirmingDelete = confirmDeleteId === product.id;

          return (
            <div key={product.id} className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ProductAvatar image={product.image} name={product.name} size={56} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 19 }}>{product.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {product.category} • Act. {formatDayMonthTime(product.updatedAt)}
                  </div>
                </div>

                {/* Interruptor Disponible / Agotado */}
                <button
                  type="button"
                  onClick={() =>
                    updateProduct(product.id, { available: !product.available })
                  }
                  style={{
                    minHeight: 44,
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontWeight: 800,
                    fontSize: 14,
                    background: product.available
                      ? 'var(--green-light)'
                      : 'var(--danger-light)',
                    color: product.available ? 'var(--green-dark)' : 'var(--danger)',
                    border: product.available
                      ? '2px solid #86efac'
                      : '2px solid #fca5a5',
                  }}
                >
                  {product.available ? 'Disponible' : 'Agotado'}
                </button>
              </div>

              {/* Fila de precio rápido y botones */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #e2e8f0',
                  flexWrap: 'wrap',
                }}
              >
                {isEditingPrice ? (
                  <div style={{ display: 'flex', gap: 6, flex: 1, alignItems: 'center' }}>
                    <span style={{ fontWeight: 900, fontSize: 20 }}>$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      value={quickPriceVal}
                      onChange={(e) => setQuickPriceVal(e.target.value)}
                      className="input-lg"
                      style={{ width: 110, minHeight: 44, fontWeight: 900 }}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ minHeight: 44, padding: '6px 14px' }}
                      onClick={() => handleSaveQuickPrice(product.id)}
                    >
                      <Check size={20} />
                      OK
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: 44, padding: '6px 12px' }}
                      onClick={() => setQuickPriceId(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickPriceId(product.id);
                      setQuickPriceVal(String(product.price));
                    }}
                    style={{
                      background: 'var(--green-soft)',
                      border: '2px solid #86efac',
                      borderRadius: 12,
                      padding: '8px 14px',
                      fontWeight: 900,
                      fontSize: 19,
                      color: 'var(--green-dark)',
                    }}
                  >
                    {formatMoney(product.price)} / {UNIT_SHORT_LABELS[product.unit]} ✏️
                  </button>
                )}

                {!isConfirmingDelete ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: 44 }}
                      onClick={() => setEditingProduct(product)}
                    >
                      <Edit3 size={18} />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: 44, color: 'var(--danger)' }}
                      onClick={() => setConfirmDeleteId(product.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: 44 }}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      style={{ minHeight: 44 }}
                      onClick={async () => {
                        await removeProduct(product.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      Sí, eliminar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showNewModal && (
        <ProductFormModal
          onClose={() => setShowNewModal(false)}
          onSave={async (data) => {
            await createProduct(data);
          }}
        />
      )}

      {editingProduct && (
        <ProductFormModal
          initial={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={async (data) => {
            await updateProduct(editingProduct.id, data);
          }}
        />
      )}

      {showBusinessModal && (
        <BusinessModal
          business={business}
          onClose={() => setShowBusinessModal(false)}
          onSave={async (info) => {
            await saveBusinessInfo(info);
          }}
        />
      )}
    </div>
  );
};
