import React from 'react';
import {
  BookOpen,
  FileText,
  IdCard,
  Package,
  Receipt,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const ICON_MAP = {
  FileText,
  Receipt,
  IdCard,
  BookOpen,
  Package,
};

export function InventoryItem({ item, isEquipped = false, onSelect }) {
  const Icon = ICON_MAP[item.icon] || Package;

  const statusLabel =
    item.type === 'admission_form'
      ? item.status
      : item.type === 'fee_receipt'
      ? item.status
      : item.type === 'university_id'
      ? item.studentId
      : item.category;

  return (
    <button
      type="button"
      className={`inventory-item-card ${item.newlyCollected ? 'is-new' : ''} ${
        isEquipped ? 'is-equipped' : ''
      }`}
      onClick={() => onSelect?.(item)}
    >
      <div className="inventory-item-badges">
        {item.newlyCollected && (
          <span className="inv-badge inv-badge-new">
            <Sparkles size={10} /> NEW
          </span>
        )}
        {isEquipped && (
          <span className="inv-badge inv-badge-equipped">
            <CheckCircle2 size={10} /> EQUIPPED
          </span>
        )}
      </div>

      <div className="inventory-item-icon-wrap">
        <Icon size={26} />
      </div>

      <div className="inventory-item-info">
        <div className="inventory-item-name">{item.name}</div>
        <div className="inventory-item-meta">
          <span
            className={`inv-status-pill ${
              statusLabel === 'SUBMITTED' || statusLabel === 'PAID'
                ? 'ok'
                : statusLabel === 'PENDING'
                ? 'warn'
                : ''
            }`}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </button>
  );
}

export default InventoryItem;
