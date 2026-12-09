import React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Package,
  ShieldCheck,
  X,
} from 'lucide-react';
import { GENDERS, OUTFITS } from '../../data/characterConfig.js';

function StudentPortraitSVG({ portrait = {} }) {
  const genderId = portrait.gender || 'male';
  const outfitId = portrait.outfit || 'kl-casual';
  const accessory = portrait.accessory || 'none';

  const genderCfg = GENDERS.find((g) => g.id === genderId) || GENDERS[0];
  const outfitCfg = OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0];
  const isFemale = genderId === 'female';

  return (
    <svg
      viewBox="0 0 120 140"
      className="id-portrait-svg"
      role="img"
      aria-label="Student ID Portrait"
    >
      <defs>
        <linearGradient id="idBgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>
      <rect width="120" height="140" rx="8" fill="url(#idBgGrad)" />

      {/* Back hair for female */}
      {isFemale && (
        <path
          d="M32 52 C28 84, 30 105, 38 112 L82 112 C90 105, 92 84, 88 52 Z"
          fill={genderCfg.hairColor}
        />
      )}

      {/* Shoulders / Outfit */}
      <path
        d="M16 140 C18 108, 36 98, 60 98 C84 98, 102 108, 104 140 Z"
        fill={outfitCfg.topColor}
      />
      {/* Collar / Accent */}
      <path
        d="M44 98 L60 116 L76 98 Z"
        fill={outfitCfg.accentColor}
      />
      {/* Lanyard strap preview */}
      <path
        d="M46 99 L60 132 L74 99"
        fill="none"
        stroke="#8b1e24"
        strokeWidth="3.5"
      />

      {/* Neck */}
      <rect x="50" y="78" width="20" height="24" rx="8" fill={genderCfg.skinTone} />

      {/* Head */}
      <ellipse cx="60" cy="56" rx="24" ry="28" fill={genderCfg.skinTone} />

      {/* Hair top */}
      {isFemale ? (
        <path
          d="M34 54 C34 30, 48 22, 60 22 C74 22, 86 30, 86 54 C80 42, 70 38, 60 38 C50 38, 40 42, 34 54 Z"
          fill={genderCfg.hairColor}
        />
      ) : (
        <path
          d="M35 52 C35 28, 47 22, 60 22 C73 22, 85 28, 85 52 C81 40, 72 35, 60 35 C48 35, 39 40, 35 52 Z"
          fill={genderCfg.hairColor}
        />
      )}

      {/* Eyes */}
      <circle cx="50" cy="56" r="2.6" fill="#111827" />
      <circle cx="70" cy="56" r="2.6" fill="#111827" />

      {/* Smile */}
      <path
        d="M52 68 Q60 74 68 68"
        fill="none"
        stroke="#7c2d12"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Optional Glasses accessory */}
      {accessory === 'glasses' && (
        <g stroke="#1e293b" strokeWidth="2" fill="rgba(255,255,255,0.2)">
          <rect x="42" y="50" width="15" height="11" rx="3" />
          <rect x="63" y="50" width="15" height="11" rx="3" />
          <line x1="57" y1="55" x2="63" y2="55" />
        </g>
      )}
    </svg>
  );
}

export function DocumentViewer({
  item,
  idCardEquipped = false,
  onToggleEquipId,
  onBack,
  onClose,
}) {
  if (!item) return null;

  return (
    <div className="doc-viewer">
      <div className="doc-viewer-body">
        {item.type === 'admission_form' && (
          <div className="doc-sheet doc-admission-form">
            <div className="doc-sheet-header">
              <div>
                <div className="doc-uni-kicker">KONERU LAKSHMAIAH EDUCATION FOUNDATION</div>
                <h3 className="doc-uni-title">KL UNIVERSITY — ADMISSION FORM</h3>
              </div>
              <span
                className={`doc-stamp ${
                  item.status === 'SUBMITTED' ? 'stamp-green' : 'stamp-amber'
                }`}
              >
                {item.status}
              </span>
            </div>

            <div className="doc-divider" />

            <div className="doc-fields-grid">
              <div className="doc-field">
                <span>Reference Number</span>
                <strong>{item.reference}</strong>
              </div>
              <div className="doc-field">
                <span>Applicant Name</span>
                <strong>{item.studentName}</strong>
              </div>
              <div className="doc-field">
                <span>Program & Branch</span>
                <strong>{item.program || 'B.Tech CSE'}</strong>
              </div>
              <div className="doc-field">
                <span>Academic Year</span>
                <strong>{item.academicYear || '2026-2027'}</strong>
              </div>
            </div>

            <div className="doc-note-box">
              Present this admission form at the Main Gate Security Desk, FED Block Fee
              Cabin, and CSE HOD Office to complete Day 1 enrollment.
            </div>

            <div className="doc-sheet-footer">
              <span>Registrar Office • Vaddeswaram Campus</span>
              <span>Status: {item.status}</span>
            </div>
          </div>
        )}

        {item.type === 'fee_receipt' && (
          <div className="doc-sheet doc-fee-receipt">
            <div className="doc-sheet-header">
              <div>
                <div className="doc-uni-kicker">KL UNIVERSITY ACCOUNTS & FINANCE</div>
                <h3 className="doc-uni-title">OFFICIAL FEE PAYMENT RECEIPT</h3>
              </div>
              <span className="doc-stamp stamp-green">{item.status || 'PAID'}</span>
            </div>

            <div className="doc-divider" />

            <div className="doc-fields-grid">
              <div className="doc-field">
                <span>Receipt Number</span>
                <strong>{item.receiptNumber}</strong>
              </div>
              <div className="doc-field">
                <span>Student Name</span>
                <strong>{item.studentName}</strong>
              </div>
              <div className="doc-field">
                <span>Payment Date</span>
                <strong>{item.date}</strong>
              </div>
              <div className="doc-field">
                <span>Amount Paid</span>
                <strong className="doc-amount">{item.amount}</strong>
              </div>
            </div>

            <div className="doc-receipt-line">
              <span>Particulars</span>
              <strong>{item.description}</strong>
            </div>

            <div className="doc-sheet-footer">
              <span>FED Block Fee Cabin • Verified Digital Receipt</span>
              <span>Authorized Signatory</span>
            </div>
          </div>
        )}

        {item.type === 'university_id' && (
          <div className="doc-id-wrapper">
            <div className="doc-id-card">
              <div className="doc-id-top">
                <div className="doc-id-brand">
                  <ShieldCheck size={18} />
                  <div>
                    <div className="doc-id-uni">{item.university || 'KL UNIVERSITY'}</div>
                    <div className="doc-id-sub">STUDENT IDENTITY CARD</div>
                  </div>
                </div>
                <span className="doc-id-tag">B.TECH</span>
              </div>

              <div className="doc-id-main">
                <div className="doc-id-photo">
                  <StudentPortraitSVG portrait={item.portrait} />
                </div>

                <div className="doc-id-details">
                  <div className="doc-id-name">{item.studentName}</div>
                  <div className="doc-id-row">
                    <span>ID No:</span>
                    <strong>{item.studentId}</strong>
                  </div>
                  <div className="doc-id-row">
                    <span>Course:</span>
                    <strong>{item.course || 'B.Tech'}</strong>
                  </div>
                  <div className="doc-id-row">
                    <span>Dept:</span>
                    <strong>{item.department || 'CSE'}</strong>
                  </div>
                  <div className="doc-id-row">
                    <span>Valid:</span>
                    <strong>{item.validThru || '2026 - 2030'}</strong>
                  </div>
                </div>
              </div>

              <div className="doc-id-bottom">
                <div className="doc-id-barcode" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="doc-id-equipped-state">
                  {idCardEquipped ? (
                    <span className="equipped-pill">
                      <BadgeCheck size={13} /> WORN ON LANYARD
                    </span>
                  ) : (
                    <span className="unequipped-pill">IN BACKPACK</span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              className={`doc-equip-btn ${idCardEquipped ? 'equipped' : ''}`}
              onClick={() => onToggleEquipId?.()}
            >
              <CheckCircle2 size={16} />
              {idCardEquipped ? 'UNEQUIP ID CARD' : 'EQUIP ID CARD'}
            </button>
          </div>
        )}

        {item.type !== 'admission_form' &&
          item.type !== 'fee_receipt' &&
          item.type !== 'university_id' && (
            <div className="doc-sheet doc-generic-item">
              <div className="doc-generic-icon">
                {item.type === 'personal_item' ? (
                  <BookOpen size={34} />
                ) : (
                  <Package size={34} />
                )}
              </div>
              <h3 className="doc-generic-title">{item.name}</h3>
              <span className="doc-generic-cat">{item.category}</span>
              <p className="doc-generic-desc">{item.description}</p>
            </div>
          )}
      </div>

      <div className="doc-actions">
        <button type="button" className="hud-button" onClick={onBack}>
          <ArrowLeft size={15} /> BACK TO BAG
        </button>
        <button type="button" className="hud-button" onClick={onClose}>
          <X size={15} /> CLOSE
        </button>
      </div>
    </div>
  );
}

export default DocumentViewer;
