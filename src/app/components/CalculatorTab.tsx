import React, { useMemo, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import {
  BusinessInfo,
  CATEGORIES,
  CartItem,
  Product,
  ProductCategory,
  UnitType,
} from '../../shared/types';
import { ProductAvatar } from '../../shared/ProductAvatar';
import { formatMoney } from '../../shared/format';
import { UNIT_SHORT_LABELS, calculateLinePrice } from '../../shared/units';
import { QuantityModal } from './QuantityModal';
import { CartModal } from './CartModal';

interface CalculatorTabProps {
  products: Product[];
  business: BusinessInfo;
}

export const CalculatorTab: React.FC<CalculatorTabProps> = ({
  products,
  business,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | ProductCategory>('Todas');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [editingLine, setEditingLine] = useState<CartItem | null>(null);
  const [showCart, setShowCart] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Todas' || p.category === category;
      const matchText = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [products, search, category]);

  const total = useMemo(
    () => cart.reduce((acc, item) => acc + item.subtotal, 0),
    [cart]
  );

  const handleConfirmQuantity = (selectedUnit: UnitType, quantity: number) => {
    if (editingLine) {
      const product = products.find((p) => p.id === editingLine.productId);
      const basePrice = product ? product.price : editingLine.basePrice;
      const baseUnit = product ? product.unit : editingLine.baseUnit;
      const calc = calculateLinePrice(basePrice, baseUnit, selectedUnit, quantity);

      setCart((prev) =>
        prev.map((item) =>
          item.lineId === editingLine.lineId
            ? {
                ...item,
                selectedUnit,
                quantity,
                effectiveUnits: calc.effectiveUnits,
                subtotal: calc.subtotal,
                formulaText: calc.formulaText,
              }
            : item
        )
      );
      setEditingLine(null);
      return;
    }

    if (!activeProduct) return;
    const calc = calculateLinePrice(
      activeProduct.price,
      activeProduct.unit,
      selectedUnit,
      quantity
    );

    const newItem: CartItem = {
      lineId: `${activeProduct.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: activeProduct.id,
      productName: activeProduct.name,
      productImage: activeProduct.image,
      baseUnit: activeProduct.unit,
      basePrice: activeProduct.price,
      selectedUnit,
      quantity,
      effectiveUnits: calc.effectiveUnits,
      subtotal: calc.subtotal,
      formulaText: calc.formulaText,
    };

    setCart((prev) => [...prev, newItem]);
    setActiveProduct(null);
  };

  const editingProduct: Product | null = editingLine
    ? products.find((p) => p.id === editingLine.productId) || {
        id: editingLine.productId,
        name: editingLine.productName,
        category: 'Verduras',
        image: editingLine.productImage,
        unit: editingLine.baseUnit,
        price: editingLine.basePrice,
        available: true,
        updatedAt: Date.now(),
      }
    : null;

  return (
    <div style={{ paddingBottom: cart.length > 0 ? 96 : 16 }}>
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

      {/* Filtros de categoría */}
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

      {/* Lista de productos */}
      {filtered.length === 0 ? (
        <div
          className="card"
          style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}
        >
          <div style={{ fontSize: 42, marginBottom: 8 }}>🧺</div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>
            No hay productos que mostrar
          </div>
          <p style={{ margin: '6px 0 0' }}>
            Agrega productos desde la pestaña <strong>Precios</strong> o cambia el filtro.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
            gap: 10,
          }}
        >
          {filtered.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setActiveProduct(product)}
              className="card"
              style={{
                padding: 12,
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                opacity: product.available ? 1 : 0.65,
                borderColor: product.available ? '#e2e8f0' : '#fecaca',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <ProductAvatar image={product.image} name={product.name} size={58} />
                {!product.available && (
                  <span className="badge-soldout">Agotado</span>
                )}
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-main)' }}>
                {product.name}
              </div>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: 19,
                  color: 'var(--green-primary)',
                }}
              >
                {formatMoney(product.price)}{' '}
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>
                  / {UNIT_SHORT_LABELS[product.unit]}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Barra fija inferior del carrito */}
      {cart.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: 72,
            left: 12,
            right: 12,
            maxWidth: 680,
            margin: '0 auto',
            zIndex: 50,
          }}
        >
          <button
            type="button"
            onClick={() => setShowCart(true)}
            style={{
              width: '100%',
              background: 'var(--orange-primary)',
              color: '#ffffff',
              borderRadius: 18,
              padding: '14px 18px',
              boxShadow: '0 8px 24px rgba(234, 88, 12, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShoppingCart size={26} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.95 }}>
                  Ver carrito ({cart.length} {cart.length === 1 ? 'artículo' : 'artículos'})
                </div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>Cobrar y dar vuelto</div>
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 900 }}>{formatMoney(total)}</div>
          </button>
        </div>
      )}

      {/* Modal de cantidad */}
      {activeProduct && (
        <QuantityModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onConfirm={handleConfirmQuantity}
        />
      )}

      {editingLine && editingProduct && (
        <QuantityModal
          product={editingProduct}
          initialUnit={editingLine.selectedUnit}
          initialQuantity={editingLine.quantity}
          isEditing
          onClose={() => setEditingLine(null)}
          onConfirm={handleConfirmQuantity}
        />
      )}

      {/* Modal del carrito */}
      {showCart && (
        <CartModal
          items={cart}
          business={business}
          onClose={() => setShowCart(false)}
          onEditItem={(item) => {
            setShowCart(false);
            setEditingLine(item);
          }}
          onRemoveItem={(lineId) =>
            setCart((prev) => prev.filter((item) => item.lineId !== lineId))
          }
          onClearCart={() => setCart([])}
        />
      )}
    </div>
  );
};
