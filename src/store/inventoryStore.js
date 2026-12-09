import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  createAdmissionForm,
  createFeeReceipt,
  createUniversityIdCard,
  DEFAULT_PERSONAL_ITEMS,
} from '../data/inventoryItems.js';
import {
  ADMISSION_FEE_AMOUNT,
  formatCurrency,
} from '../data/walletConfig.js';

const STORAGE_KEY = 'klu_inventory_v1';

function syncSave() {
  import('./saveSystem.js')
    .then((m) => m.saveAllProgress?.())
    .catch(() => {});
}

const getInitialState = () => ({
  items: [...DEFAULT_PERSONAL_ITEMS],
  idCardEquipped: false,
  contacts: [],
});

export const useInventoryStore = create(
  persist(
    (set, get) => ({
      ...getInitialState(),

      initAdmissionForm: (playerName) => {
        const existing = get().items.find((item) => item.id === 'admission_form');
        if (existing) {
          if (playerName && existing.studentName !== playerName && existing.status === 'PENDING') {
            set((state) => ({
              items: state.items.map((item) =>
                item.id === 'admission_form' ? { ...item, studentName: playerName } : item
              ),
            }));
          }
          return existing;
        }
        const form = createAdmissionForm(playerName);
        set((state) => ({
          items: [form, ...state.items],
        }));
        syncSave();
        return form;
      },

      markAdmissionFormSubmitted: () => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === 'admission_form'
              ? { ...item, status: 'SUBMITTED', submittedAt: Date.now() }
              : item
          ),
        }));
        syncSave();
      },

      issueFeeReceipt: (playerName) => {
        const existing = get().items.find((item) => item.id === 'fee_receipt');
        if (existing) return existing;
        const formattedFee = formatCurrency(ADMISSION_FEE_AMOUNT);
        const receipt = {
          ...createFeeReceipt(playerName),
          amount: formattedFee,
          subtitle: `Semester 1 • ${formattedFee} PAID`,
        };
        set((state) => ({
          items: [receipt, ...state.items],
        }));
        syncSave();
        return receipt;
      },

      issueUniversityIdCard: ({ playerName, gender, outfit, outfitId, accessory } = {}) => {
        const existing = get().items.find((item) => item.id === 'university_id');
        if (existing) return existing;
        const card = createUniversityIdCard({
          playerName,
          gender,
          outfit: outfit || outfitId || 'kl-casual',
          accessory: accessory || 'none',
        });
        set((state) => ({
          items: [card, ...state.items],
        }));
        syncSave();
        return card;
      },

      equipIdCard: () => {
        const hasCard = get().items.some((item) => item.id === 'university_id');
        if (!hasCard) return false;
        set({ idCardEquipped: true });
        syncSave();
        return true;
      },

      unequipIdCard: () => {
        set({ idCardEquipped: false });
        syncSave();
      },

      toggleEquipIdCard: () => {
        const hasCard = get().items.some((item) => item.id === 'university_id');
        if (!hasCard) return false;
        set((state) => ({ idCardEquipped: !state.idCardEquipped }));
        syncSave();
        return true;
      },

      addCollectedItem: (item) => {
        if (!item || !item.id) return null;
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) return existing;
        const newItem = {
          category: 'Other Collected Items',
          type: 'collected_item',
          icon: 'Package',
          ...item,
          newlyCollected: item.newlyCollected !== undefined ? item.newlyCollected : true,
          createdAt: item.createdAt || Date.now(),
        };
        set((state) => ({
          items: [newItem, ...state.items],
        }));
        syncSave();
        return newItem;
      },

      addContact: (contact) => {
        if (!contact) return null;
        const id = contact.id || `contact_${(contact.name || 'friend').toLowerCase().replace(/\s+/g, '_')}`;
        const existing = get().contacts.find((c) => c.id === id);
        if (existing) return existing;
        const newContact = {
          id,
          name: contact.name || 'Campus Friend',
          role: contact.role || 'B.Tech CSE Student',
          location: contact.location || 'KL University Campus',
          phone: contact.phone || 'KLU-CAMPUS',
          addedAt: Date.now(),
          ...contact,
        };
        set((state) => ({
          contacts: [...state.contacts, newContact],
        }));
        syncSave();
        return newContact;
      },

      hasItem: (id) => get().items.some((item) => item.id === id),

      getItem: (id) => get().items.find((item) => item.id === id),

      getEffectiveItems: (playModeType, freeDayNumber = 1, playerProfile = {}) => {
        const baseItems = get().items;
        if (playModeType !== 'free-day') {
          return baseItems;
        }

        const day = Number(freeDayNumber) || 1;
        const playerName = playerProfile?.name || 'Student';
        const gender = playerProfile?.gender || 'male';
        const outfit = playerProfile?.outfitId || playerProfile?.outfit || 'kl-casual';
        const accessory = playerProfile?.accessory || 'none';

        const effective = [...baseItems];
        const hasId = (id) => effective.some((item) => item.id === id);

        if (!hasId('admission_form')) {
          effective.unshift({
            ...createAdmissionForm(playerName),
            status: day >= 2 ? 'SUBMITTED' : 'PENDING',
            newlyCollected: false,
            isPracticeCopy: true,
          });
        }

        if (day >= 2 && !hasId('fee_receipt')) {
          const formattedFee = formatCurrency(ADMISSION_FEE_AMOUNT);
          effective.unshift({
            ...createFeeReceipt(playerName),
            amount: formattedFee,
            subtitle: `Semester 1 • ${formattedFee} PAID`,
            newlyCollected: false,
            isPracticeCopy: true,
          });
        }

        if (day >= 3 && !hasId('university_id')) {
          effective.unshift({
            ...createUniversityIdCard({ playerName, gender, outfit, accessory }),
            newlyCollected: false,
            isPracticeCopy: true,
          });
        }

        return effective;
      },

      hasEffectiveItem: (id, playModeType, freeDayNumber = 1) =>
        get()
          .getEffectiveItems(playModeType, freeDayNumber)
          .some((item) => item.id === id),

      clearNewlyCollected: (id) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, newlyCollected: false } : item
          ),
        }));
      },

      resetInventory: () => {
        set(getInitialState());
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        idCardEquipped: state.idCardEquipped,
        contacts: state.contacts,
      }),
    }
  )
);
