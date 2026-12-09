import { useMemo } from 'react';
import { useInventoryStore } from '../store/inventoryStore.js';
import { INVENTORY_CATEGORIES } from '../data/inventoryItems.js';

export function useInventory() {
  const items = useInventoryStore((s) => s.items);
  const idCardEquipped = useInventoryStore((s) => s.idCardEquipped);
  const contacts = useInventoryStore((s) => s.contacts);

  const initAdmissionForm = useInventoryStore((s) => s.initAdmissionForm);
  const markAdmissionFormSubmitted = useInventoryStore((s) => s.markAdmissionFormSubmitted);
  const issueFeeReceipt = useInventoryStore((s) => s.issueFeeReceipt);
  const issueUniversityIdCard = useInventoryStore((s) => s.issueUniversityIdCard);
  const equipIdCard = useInventoryStore((s) => s.equipIdCard);
  const unequipIdCard = useInventoryStore((s) => s.unequipIdCard);
  const toggleEquipIdCard = useInventoryStore((s) => s.toggleEquipIdCard);
  const addCollectedItem = useInventoryStore((s) => s.addCollectedItem);
  const addContact = useInventoryStore((s) => s.addContact);
  const hasItem = useInventoryStore((s) => s.hasItem);
  const getItem = useInventoryStore((s) => s.getItem);
  const clearNewlyCollected = useInventoryStore((s) => s.clearNewlyCollected);
  const resetInventory = useInventoryStore((s) => s.resetInventory);

  const newItemsCount = useMemo(
    () => items.filter((item) => item.newlyCollected).length,
    [items]
  );

  const itemsByCategory = useMemo(() => {
    const grouped = {};
    for (const cat of INVENTORY_CATEGORIES) {
      grouped[cat] = [];
    }
    for (const item of items) {
      const cat = INVENTORY_CATEGORIES.includes(item.category)
        ? item.category
        : 'Other Collected Items';
      grouped[cat].push(item);
    }
    return grouped;
  }, [items]);

  return {
    items,
    itemsByCategory,
    categories: INVENTORY_CATEGORIES,
    idCardEquipped,
    contacts,
    newItemsCount,
    initAdmissionForm,
    markAdmissionFormSubmitted,
    issueFeeReceipt,
    issueUniversityIdCard,
    equipIdCard,
    unequipIdCard,
    toggleEquipIdCard,
    addCollectedItem,
    addContact,
    hasItem,
    getItem,
    clearNewlyCollected,
    resetInventory,
  };
}

export default useInventory;
