import React, { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, Clock, MessageCircle } from 'lucide-react';
import { isFirebaseConfigured } from '../../src/shared/firebase';
import {
  subscribeBusinessInfo,
  subscribeProducts,
} from '../../src/shared/firestoreService';
import {
  BusinessInfo,
  CATEGORIES,
  DEFAULT_BUSINESS_INFO,
  Product,
  ProductCategory,
} from '../../src/shared/types';
import { ProductAvatar } from '../../src/shared/ProductAvatar';
import {
  buildWhatsAppUrl,
  formatDayMonthTime,
  formatMoney,
} from '../../src/shared/format';
import { UNIT_SHORT_LABELS } from '../../src/shared/units';

export const WebApp: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [business, setBusiness] = useState<BusinessInfo>(DEFAULT_BUSINESS_INFO);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | ProductCategory>('Todas');
  const [loading, setLoading] = useState(true);

  const configured = isFirebaseConfigured();

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    const unsubProducts = subscribeProducts((list) => {
      setProducts(list);
      setLoading(false);
    });
    const unsubBusiness = subscribeBusinessInfo(setBusiness);

    return () => {
      unsubProducts();
      unsubBusiness();
    };
  }, [configured]);

  const lastUpdatedAt = useMemo(() => {
    const productMax = products.reduce(
      (max, p) => (p.updatedAt > max ? p.updatedAt : max),
      0
    );
    return Math.max(productMax, business.updatedAt || 0);
  }, [products, business.updatedAt]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Todas' || p.category === category;
      const matchText = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [products, search, category]);

  const groupedByCategory = useMemo(() => {
    const catsToShow =
      category === 'Todas' ? CATEGORIES : ([category] as ProductCategory[]);
    return catsToShow
      .map((cat) => ({
        category: cat,
        items: filtered.filter((p) => p.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [filtered, category]);

  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hola, vi los precios de ${business.name} y quiero hacer un pedido.`
  );

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 92 }}>
      {/* Cabecera del negocio */}
      <header
        style={{
          background: 'linear-gradient(135deg, #15803d 0%, #166534 100%)',
          color: '#ffffff',
          padding: '20px 16px 18px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
        }}
      >
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <h1 style={{ margin: '0 0 8px', fontSize: 26, fontWeight: 900 }}>
            🥬 {business.name}
          </h1>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              fontSize: 15,
              opacity: 0.95,
            }}
          >
            {business.schedule && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={16} />
                <span>{business.schedule}</span>
              </div>
            )}
            {business.address && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={16} />
                <span>{business.address}</span>
              </div>
            )}
          </div>

          <div
            style={{
              marginTop: 12,
              display: 'inline-block',
              background: 'rgba(255,255,255,0.18)',
              padding: '6px 12px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Precios actualizados el {formatDayMonthTime(lastUpdatedAt)}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main style={{ maxWidth: 680, margin: '0 auto', padding: '14px 12px' }}>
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
            Falta configurar Firebase en <code>.env</code>.
          </div>
        )}

        {/* Buscador */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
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
            placeholder="Buscar fruta o verdura..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-lg"
            style={{ paddingLeft: 44 }}
          />
        </div>

        {/* Filtros */}
        <div className="pill-tabs" style={{ marginBottom: 16 }}>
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

        {loading ? (
          <div className="card" style={{ padding: 28, textAlign: 'center' }}>
            Cargando precios frescos...
          </div>
        ) : groupedByCategory.length === 0 ? (
          <div
            className="card"
            style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}
          >
            <div style={{ fontSize: 44, marginBottom: 8 }}>🧺</div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>
              No encontramos productos con ese nombre
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {groupedByCategory.map((group) => (
              <section key={group.category}>
                <h2
                  style={{
                    margin: '0 0 10px',
                    fontSize: 20,
                    fontWeight: 900,
                    color: 'var(--green-dark)',
                  }}
                >
                  {group.category}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {group.items.map((product) => (
                    <div
                      key={product.id}
                      className="card"
                      style={{
                        padding: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        opacity: product.available ? 1 : 0.65,
                        borderColor: product.available ? '#e2e8f0' : '#fecaca',
                      }}
                    >
                      <ProductAvatar
                        image={product.image}
                        name={product.name}
                        size={60}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 19 }}>
                          {product.name}
                        </div>
                        {!product.available && (
                          <span className="badge-soldout" style={{ marginTop: 4, display: 'inline-block' }}>
                            Agotado
                          </span>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 900,
                            color: product.available
                              ? 'var(--green-primary)'
                              : 'var(--text-muted)',
                            textDecoration: product.available ? 'none' : 'line-through',
                          }}
                        >
                          {formatMoney(product.price)}
                        </div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                          }}
                        >
                          por {UNIT_SHORT_LABELS[product.unit]}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Botón flotante Pedir por WhatsApp */}
      <div
        style={{
          position: 'fixed',
          bottom: 14,
          left: 12,
          right: 12,
          maxWidth: 680,
          margin: '0 auto',
          zIndex: 50,
        }}
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            background: '#16a34a',
            color: '#ffffff',
            textDecoration: 'none',
            fontWeight: 900,
            fontSize: 20,
            minHeight: 58,
            borderRadius: 18,
            boxShadow: '0 8px 24px rgba(22, 163, 74, 0.4)',
          }}
        >
          <MessageCircle size={26} />
          Pedir por WhatsApp
        </a>
      </div>
    </div>
  );
};
