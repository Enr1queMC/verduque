import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { BusinessInfo } from '../../shared/types';

interface BusinessModalProps {
  business: BusinessInfo;
  onClose: () => void;
  onSave: (info: Omit<BusinessInfo, 'updatedAt'>) => Promise<void>;
}

export const BusinessModal: React.FC<BusinessModalProps> = ({
  business,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(business.name);
  const [schedule, setSchedule] = useState(business.schedule);
  const [address, setAddress] = useState(business.address);
  const [whatsapp, setWhatsapp] = useState(business.whatsapp);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        name: name.trim() || business.name,
        schedule: schedule.trim(),
        address: address.trim(),
        whatsapp: whatsapp.replace(/\D/g, ''),
      });
      onClose();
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
            Datos del negocio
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
          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Nombre del negocio
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-lg"
            />
          </div>

          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Horario de atención
            </label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="input-lg"
            />
          </div>

          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Dirección
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="input-lg"
            />
          </div>

          <div>
            <label style={{ fontWeight: 800, display: 'block', marginBottom: 6 }}>
              Número de WhatsApp (con código de país, ej. 50760000000)
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="input-lg"
            />
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            <Check size={22} />
            {saving ? 'Guardando...' : 'Guardar datos'}
          </button>
        </form>
      </div>
    </div>
  );
};
