import React, { useState } from 'react';
import { X, Check, Upload } from 'lucide-react';
import {
  ALL_UNITS,
  CATEGORIES,
  Product,
  ProductCategory,
  UnitType,
} from '../../shared/types';
import { EMOJI_PRESETS } from '../../shared/presets';
import { UNIT_LABELS } from '../../shared/units';
import { ProductAvatar } from '../../shared/ProductAvatar';

interface ProductFormModalProps {
  initial?: Product | null;
  onClose: () => void;
  onSave: (data: Omit<Product, 'id' | 'updatedAt'>) => Promise<void>;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 220;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  initial,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initial?.name || '');
  const [category, setCategory] = useState<ProductCategory>(
    initial?.category || 'Verduras'
  );
  const [image, setImage] = useState(initial?.image || '🥬');
  const [unit, setUnit] = useState<UnitType>(initial?.unit || 'libra');
  const [priceStr, setPriceStr] = useState(
    initial ? String(initial.price) : ''
  );
  const [available, setAvailable] = useState(
    initial ? initial.available : true
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImage(dataUrl);
    } catch {
      setError('No se pudo cargar la foto. Intenta con otra.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const numericPrice = parseFloat(priceStr);

    if (!cleanName) {
      setError('Escribe el nombre del producto.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Escribe un precio válido (ej. 0.50).');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: cleanName,
        category,
        image: image.trim() || '🥬',
        unit,
        price: Math.round(numericPrice * 100) / 100,
        available,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo guardar el producto.'
      );
    } finally {
      setSaving(false);
    }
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
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
            {initial ? 'Editar producto' : 'Nuevo producto'}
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Nombre */}
          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Nombre del producto
            </label>
            <input
              type="text"
              placeholder="Ej. Manzana Roja"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-lg"
            />
          </div>

          {/* Categoría */}
          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Categoría
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    flex: 1,
                    minHeight: 48,
                    borderRadius: 12,
                    fontWeight: 800,
                    border:
                      category === cat
                        ? '2px solid var(--green-primary)'
                        : '2px solid #cbd5e1',
                    background:
                      category === cat ? 'var(--green-light)' : '#ffffff',
                    color:
                      category === cat
                        ? 'var(--green-dark)'
                        : 'var(--text-main)',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Precio y unidad */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
                Precio ($)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.50"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                className="input-lg"
                style={{ fontWeight: 900 }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
                Se vende por
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                className="input-lg"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Foto o Emoji */}
          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Foto o Emoji
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <ProductAvatar image={image} name={name || 'Producto'} size={58} />
              <label
                className="btn-secondary"
                style={{ flex: 1, cursor: 'pointer', textAlign: 'center' }}
              >
                <Upload size={20} />
                Subir foto del celular
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(9, 1fr)',
                gap: 6,
                background: '#f8fafc',
                padding: 8,
                borderRadius: 12,
                border: '1px solid #e2e8f0',
              }}
            >
              {EMOJI_PRESETS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setImage(em)}
                  style={{
                    height: 40,
                    fontSize: 22,
                    borderRadius: 8,
                    background: image === em ? 'var(--green-light)' : 'transparent',
                    border:
                      image === em
                        ? '2px solid var(--green-primary)'
                        : '1px solid transparent',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Disponible */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 12,
              background: available ? 'var(--green-soft)' : 'var(--danger-light)',
              border: '2px solid #cbd5e1',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <span>{available ? 'Disponible para la venta' : 'Marcado como Agotado'}</span>
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              style={{ width: 24, height: 24 }}
            />
          </label>

          {error && (
            <div
              style={{
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                padding: 12,
                borderRadius: 12,
                fontWeight: 700,
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={saving}>
            <Check size={22} />
            {saving ? 'Guardando...' : 'Guardar producto'}
          </button>
        </form>
      </div>
    </div>
  );
};
