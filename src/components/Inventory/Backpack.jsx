import React, { useMemo, useState } from 'react';
import { Backpack as BackpackIcon, Users, X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useMissionStore } from '../../store/missionStore.js';
import { useInventoryStore } from '../../store/inventoryStore.js';
import { useInventory } from '../../hooks/useInventory.js';
import { useWallet } from '../../hooks/useWallet.js';
import { InventoryItem } from './InventoryItem.jsx';
import { DocumentViewer } from './DocumentViewer.jsx';
import { WalletPanel } from '../Wallet/WalletPanel.jsx';

const TABS = [
  'All',
  'Documents',
  'Student ID',
  'Personal Items',
  'Other Collected Items',
  'Wallet',
];

export function Backpack() {
  const backpackOpen = useGameStore((s) => Boolean(s.backpackOpen));
  const setBackpackOpen = useGameStore((s) => s.setBackpackOpen);
  const toggleBackpack = useGameStore((s) => s.toggleBackpack);
  const character = useGameStore((s) => s.character);

  const playModeType = useMissionStore((s) => s.playModeType);
  const freeDayNumber = useMissionStore((s) => s.freeDayNumber);
  const getEffectiveItems = useInventoryStore((s) => s.getEffectiveItems);

  const {
    items,
    idCardEquipped,
    contacts,
    toggleEquipIdCard,
    clearNewlyCollected,
  } = useInventory();
  const { formattedBalance } = useWallet();

  const [activeTab, setActiveTab] = useState('All');
  const [selectedItemId, setSelectedItemId] = useState(null);

  const isFreeDay = playModeType === 'free-day';

  const effectiveItems = useMemo(
    () => (isFreeDay ? getEffectiveItems(playModeType, freeDayNumber, character) : items),
    [isFreeDay, playModeType, freeDayNumber, character, items, getEffectiveItems]
  );

  const effectiveByCategory = useMemo(() => {
    const grouped = {
      Documents: [],
      'Student ID': [],
      'Personal Items': [],
      'Other Collected Items': [],
    };
    for (const item of effectiveItems) {
      const cat = grouped[item.category] ? item.category : 'Other Collected Items';
      grouped[cat].push(item);
    }
    return grouped;
  }, [effectiveItems]);

  const selectedItem = useMemo(
    () => effectiveItems.find((i) => i.id === selectedItemId) || null,
    [effectiveItems, selectedItemId]
  );

  const displayedItems = useMemo(() => {
    if (activeTab === 'All') return effectiveItems;
    return effectiveByCategory[activeTab] || [];
  }, [activeTab, effectiveItems, effectiveByCategory]);

  if (!backpackOpen) return null;

  const handleClose = () => {
    setSelectedItemId(null);
    if (typeof setBackpackOpen === 'function') {
      setBackpackOpen(false);
    } else if (typeof toggleBackpack === 'function') {
      toggleBackpack();
    }
  };

  const handleSelectItem = (item) => {
    if (item.newlyCollected) {
      clearNewlyCollected(item.id);
    }
    setSelectedItemId(item.id);
  };

  return (
    <div
      className="backpack-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="My Backpack"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="hud-glass backpack-modal">
        <div className="backpack-header">
          <div className="backpack-title-wrap">
            <BackpackIcon size={20} className="backpack-title-icon" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 className="backpack-title">MY BACKPACK</h2>
                {isFreeDay && (
                  <span className="practice-mode-badge">
                    PRACTICE MODE • DAY {freeDayNumber}
                  </span>
                )}
              </div>
              <p className="backpack-subtitle">
                {isFreeDay
                  ? 'Practice Mode documents (Story saves are protected)'
                  : 'Campus Documents, Student ID & Collected Items'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="hud-button backpack-close-btn"
            onClick={handleClose}
            title="Close Backpack (B or ESC)"
          >
            <span>B / ESC</span>
            <X size={16} />
          </button>
        </div>

        {selectedItem ? (
          <DocumentViewer
            item={selectedItem}
            idCardEquipped={idCardEquipped}
            onToggleEquipId={toggleEquipIdCard}
            onBack={() => setSelectedItemId(null)}
            onClose={handleClose}
          />
        ) : (
          <>
            <div className="backpack-tabs" role="tablist">
              {TABS.map((tab) => {
                const count =
                  tab === 'All'
                    ? effectiveItems.length
                    : tab === 'Wallet'
                    ? formattedBalance
                    : (effectiveByCategory[tab] || []).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`backpack-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    <span>{tab}</span>
                    <span className="backpack-tab-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="backpack-content">
              {activeTab === 'Wallet' ? (
                <WalletPanel />
              ) : displayedItems.length === 0 ? (
                <div className="backpack-empty">
                  No items in {activeTab} yet. Explore KL University campus and complete
                  missions to collect items!
                </div>
              ) : (
                <div className="backpack-grid">
                  {displayedItems.map((item) => (
                    <InventoryItem
                      key={item.id}
                      item={item}
                      isEquipped={item.id === 'university_id' && idCardEquipped}
                      onSelect={handleSelectItem}
                    />
                  ))}
                </div>
              )}

              {contacts.length > 0 &&
                (activeTab === 'All' || activeTab === 'Other Collected Items') && (
                  <div className="backpack-contacts-section">
                    <div className="backpack-contacts-header">
                      <Users size={14} />
                      <span>Campus Friends & Contacts ({contacts.length})</span>
                    </div>
                    <div className="backpack-contacts-list">
                      {contacts.map((c) => (
                        <div key={c.id} className="backpack-contact-pill">
                          <strong>{c.name}</strong>
                          <span>{c.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Backpack;
