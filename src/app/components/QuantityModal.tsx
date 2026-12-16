import React, { useState } from 'react';
import { X, Delete, Check } from 'lucide-react';
import { Product, UnitType } from '../../shared/types';
import { ProductAvatar } from '../../shared/ProductAvatar';
import {
  UNIT_LABELS,
  UNIT_SHORT_LABELS,
  calculateLinePrice,
  getAvailableSaleUnits,
} from '../../shared/units';
import { formatMoney } from '../../shared/format';

interface QuantityModalProps {
  product: Product;
  initialUnit?: UnitType;
  initialQuantity?: number;
  isEditing?: boolean;
  onClose: () => void;
  onConfirm: (selectedUnit: UnitType, quantity: number) => void;
}

const QUICK_QUANTITIES = [
  { label: '1/2', value: '0.5' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '6', value: '6' },
  { label: '12', value: '12' },
];

export const QuantityModal: React.FC<QuantityModalProps> = ({
  product,
  initialUnit,
  initialQuantity,
  isEditing = false,
  onClose,
  onConfirm,
}) => {
  const availableUnits = getAvailableSaleUnits(product.unit);
  const [selectedUnit, setSelectedUnit] = useState<UnitType>(
    initialUnit && availableUnits.includes(initialUnit)
      ? initialUnit
      : product.unit
  );
  const [qtyStr, setQtyStr] = useState<string>(
    initialQuantity ? String(initialQuantity) : '1'
  );

  const numericQty = parseFloat(qtyStr) || 0;
  const calc = calculateLinePrice(
    product.price,
    product.unit,
    selectedUnit,
    numericQty
  );

  const handleDigit = (digit: string) => {
    setQtyStr((prev) => {
      if (digit === '.') {
        if (prev.includes('.')) return prev;
        return prev === '' || prev === '0' ? '0.' : prev + '.';
      }
      if (prev === '0' || prev === '1' && !isEditing && prev === '1') {
        // Si es la primera pulsación después del valor por defecto '1', reemplazar solo si el usuario empieza a escribir?
        // Mejor: agregar normalmente, pero si es '0' reemplazar.
      }
      if (prev === '0') return digit;
      if (prev.length >= 6) return prev;
      return prev + digit;
    });
  };

  const handleBackspace = () => {
    setQtyStr((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const handleConfirm = () => {
    if (numericQty <= 0) return;
    onConfirm(selectedUnit, numericQty);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        {/* Cabecera del producto */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ProductAvatar image={product.image} name={product.name} size={56} />
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
                {product.name}
              </h2>
              <div style={{ color: 'var(--green-primary)', fontWeight: 700, fontSize: 17 }}>
                {formatMoney(product.price)} / {UNIT_SHORT_LABELS[product.unit]}
              </div>
            </div>
          </div>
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

        {/* Selector de unidad */}
        {availableUnits.length > 1 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 15, color: 'var(--text-muted)' }}>
              ¿Cómo se vende?
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {availableUnits.map((unit) => {
                const active = selectedUnit === unit;
                return (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setSelectedUnit(unit)}
                    style={{
                      flex: '1 1 auto',
                      minHeight: 46,
                      padding: '8px 12px',
                      borderRadius: 12,
                      fontWeight: 800,
                      fontSize: 15,
                      border: active
                        ? '2px solid var(--green-primary)'
                        : '2px solid #cbd5e1',
                      background: active ? 'var(--green-light)' : '#ffffff',
                      color: active ? 'var(--green-dark)' : 'var(--text-main)',
                    }}
                  >
                    {UNIT_LABELS[unit]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Botones rápidos de cantidad */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 15, color: 'var(--text-muted)' }}>
            Cantidad rápida
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: 6,
            }}
          >
            {QUICK_QUANTITIES.map((q) => {
              const isSelected = qtyStr === q.value;
              return (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => setQtyStr(q.value)}
                  style={{
                    minHeight: 46,
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: 17,
                    background: isSelected ? 'var(--orange-primary)' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                    border: isSelected ? '2px solid var(--orange-dark)' : '2px solid #e2e8f0',
                  }}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pantalla de cantidad + cálculo */}
        <div
          style={{
            background: 'var(--green-soft)',
            border: '2px solid #86efac',
            borderRadius: 16,
            padding: '12px 14px',
            marginBottom: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>
              Cantidad ({UNIT_LABELS[selectedUnit]}):
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={qtyStr}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '');
                setQtyStr(v);
              }}
              style={{
                width: 110,
                textAlign: 'right',
                fontSize: 26,
                fontWeight: 900,
                border: '2px solid #86efac',
                borderRadius: 10,
                padding: '4px 10px',
                background: '#ffffff',
                color: 'var(--text-main)',
              }}
            />
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: 'var(--green-dark)',
              textAlign: 'right',
              marginTop: 4,
            }}
          >
            {calc.formulaText}
          </div>
        </div>

        {/* Teclado numérico grande */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginBottom: 14,
          }}
        >
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleDigit(key)}
              style={{
                minHeight: 50,
                borderRadius: 12,
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                fontSize: 22,
                fontWeight: 800,
                color: 'var(--text-main)',
              }}
            >
              {key}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Borrar"
            style={{
              minHeight: 50,
              borderRadius: 12,
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              color: '#b91c1c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Delete size={24} />
          </button>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setQtyStr('0')}
            style={{ flex: '0 0 auto' }}
          >
            Limpiar
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={numericQty <= 0}
            onClick={handleConfirm}
            style={{ flex: 1, fontSize: 19 }}
          >
            <Check size={22} />
            {isEditing ? 'Guardar cambio' : `Agregar (${formatMoney(calc.subtotal)})`}
          </button>
        </div>
      </div>
    </div>
  );
};
