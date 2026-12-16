import React, { useState } from 'react';
import { X, Trash2, Edit3, MessageCircle } from 'lucide-react';
import { BusinessInfo, CartItem } from '../../shared/types';
import { ProductAvatar } from '../../shared/ProductAvatar';
import { buildWhatsAppUrl, formatMoney } from '../../shared/format';
import { UNIT_SHORT_LABELS, formatQuantity } from '../../shared/units';

interface CartModalProps {
  items: CartItem[];
  business: BusinessInfo;
  onClose: () => void;
  onEditItem: (item: CartItem) => void;
  onRemoveItem: (lineId: string) => void;
  onClearCart: () => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  items,
  business,
  onClose,
  onEditItem,
  onRemoveItem,
  onClearCart,
}) => {
  const [paidStr, setPaidStr] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState(false);

  const total = items.reduce((acc, item) => acc + item.subtotal, 0);
  const paidAmount = parseFloat(paidStr) || 0;
  const hasPaidInput = paidStr.trim().length > 0;
  const change = Math.round((paidAmount - total) * 100) / 100;

  const handleShareWhatsApp = () => {
    const lines = items.map(
      (it) =>
        `• ${formatQuantity(it.quantity)} ${UNIT_SHORT_LABELS[it.selectedUnit]} ${it.productName} (${it.formulaText})`
    );
    const msgLines = [
      `*${business.name}*`,
      `Resumen de compra:`,
      ...lines,
      ``,
      `*TOTAL: ${formatMoney(total)}*`,
    ];
    if (hasPaidInput && paidAmount > 0) {
      msgLines.push(`Pagó con: ${formatMoney(paidAmount)}`);
      if (change >= 0) {
        msgLines.push(`Vuelto: ${formatMoney(change)}`);
      }
    }
    const url = buildWhatsAppUrl('', msgLines.join('\n'));
    window.open(url, '_blank');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 23, fontWeight: 900 }}>
            Cuenta actual ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={24} />
          </button>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🛒</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>El carrito está vacío</div>
            <p style={{ marginTop: 6 }}>Toca cualquier producto para agregarlo.</p>
          </div>
        ) : (
          <>
            {/* Lista de líneas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {items.map((item) => (
                <div
                  key={item.lineId}
                  style={{
                    border: '2px solid #e2e8f0',
                    borderRadius: 14,
                    padding: 10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: '#ffffff',
                  }}
                >
                  <ProductAvatar
                    image={item.productImage}
                    name={item.productName}
                    size={46}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 17 }}>
                      {item.productName}
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {formatQuantity(item.quantity)} {UNIT_SHORT_LABELS[item.selectedUnit]} •{' '}
                      <span style={{ color: 'var(--green-dark)', fontWeight: 800 }}>
                        {item.formulaText}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label="Editar línea"
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        background: 'var(--orange-light)',
                        color: 'var(--orange-dark)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Edit3 size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.lineId)}
                      aria-label="Quitar línea"
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        background: 'var(--danger-light)',
                        color: 'var(--danger)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* TOTAL GRANDE */}
            <div
              style={{
                background: 'var(--green-primary)',
                color: '#ffffff',
                borderRadius: 16,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 800 }}>TOTAL</span>
              <span style={{ fontSize: 34, fontWeight: 900 }}>{formatMoney(total)}</span>
            </div>

            {/* Cliente pagó con + Vuelto */}
            <div
              style={{
                background: '#f8fafc',
                border: '2px solid #cbd5e1',
                borderRadius: 16,
                padding: 14,
                marginBottom: 16,
              }}
            >
              <label
                style={{
                  display: 'block',
                  fontWeight: 800,
                  fontSize: 17,
                  marginBottom: 8,
                }}
              >
                Cliente pagó con ($):
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.05"
                  placeholder="0.00"
                  value={paidStr}
                  onChange={(e) => setPaidStr(e.target.value)}
                  className="input-lg"
                  style={{ fontSize: 24, fontWeight: 900 }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setPaidStr(total.toFixed(2))}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Exacto
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {[1, 5, 10, 20, 50].map((bill) => (
                  <button
                    key={bill}
                    type="button"
                    onClick={() => setPaidStr(String(bill))}
                    style={{
                      flex: 1,
                      minWidth: 54,
                      minHeight: 42,
                      borderRadius: 10,
                      background: '#ffffff',
                      border: '2px solid #cbd5e1',
                      fontWeight: 800,
                      fontSize: 16,
                    }}
                  >
                    ${bill}
                  </button>
                ))}
              </div>

              {hasPaidInput && (
                <div
                  style={{
                    borderRadius: 12,
                    padding: '10px 14px',
                    background: change >= 0 ? 'var(--orange-light)' : 'var(--danger-light)',
                    color: change >= 0 ? 'var(--orange-dark)' : 'var(--danger)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: 19 }}>
                    {change >= 0 ? 'Vuelto:' : 'Falta:'}
                  </span>
                  <span style={{ fontWeight: 900, fontSize: 28 }}>
                    {formatMoney(Math.abs(change))}
                  </span>
                </div>
              )}
            </div>

            {/* Acciones finales */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={handleShareWhatsApp}
                style={{ width: '100%' }}
              >
                <MessageCircle size={22} />
                Compartir resumen por WhatsApp
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConfirmClear(true)}
                  style={{ width: '100%', color: 'var(--danger)' }}
                >
                  <Trash2 size={20} />
                  Vaciar carrito
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setConfirmClear(false)}
                    style={{ flex: 1 }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => {
                      onClearCart();
                      setConfirmClear(false);
                      onClose();
                    }}
                    style={{ flex: 1 }}
                  >
                    Sí, vaciar todo
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
