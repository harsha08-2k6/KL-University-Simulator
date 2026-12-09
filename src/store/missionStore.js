import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MISSION_DAYS } from '../data/missions.js';
import { SENIOR_CONVERSATION, SENIOR_CONVO_START_ID } from '../data/seniorConversation.js';
import { SPAWN_CONFIG } from '../data/spawnConfig.js';
import { useGameStore } from './gameStore.js';
import { useInventoryStore } from './inventoryStore.js';
import { useWalletStore } from './walletStore.js';
import { ADMISSION_FEE_AMOUNT, formatCurrency } from '../data/walletConfig.js';
import { saveAllProgress } from './saveSystem.js';

function createInitialCompletedMap() {
  return {};
}

export const useMissionStore = create(
  persist(
    (set, get) => ({
      currentDay: 1,
      currentTaskIndex: 0,
      completedTasks: createInitialCompletedMap(), // { [taskId]: true }
      unlockedDays: 1,
      isCompleted: false,
      freeExplorationMode: false,
      showCompletionModal: false,
      seniorConvoStep: SENIOR_CONVO_START_ID,

      // Transient interaction/dialogue UI state (not persisted)
      nearbyInteractable: null,
      activeDialogue: null, // { npcId, npcName, task, stepIndex, responseText, errorText, showViewReceipt, isFreeRoam }
      toastMessage: null,

      getCurrentDayData: () => {
        const { currentDay } = get();
        return MISSION_DAYS.find((d) => d.day === currentDay) || MISSION_DAYS[0];
      },

      getCurrentTask: () => {
        const { currentDay, currentTaskIndex, isCompleted } = get();
        if (isCompleted) return null;
        const dayData = MISSION_DAYS.find((d) => d.day === currentDay);
        if (!dayData) return null;
        return dayData.tasks[currentTaskIndex] || null;
      },

      setNearbyInteractable: (interactable) => {
        const current = get().nearbyInteractable;
        const nextId = interactable?.id || interactable?.npcId;
        const currId = current?.id || current?.npcId;
        if (currId === nextId && current?.label === interactable?.label) {
          return;
        }
        set({ nearbyInteractable: interactable });
      },

      clearToast: () => set({ toastMessage: null }),

      showToast: (msg) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          if (get().toastMessage === msg) {
            set({ toastMessage: null });
          }
        }, 3500);
      },

      dismissCompletionModal: () => set({ showCompletionModal: false }),

      enableFreeExploration: () =>
        set({
          freeExplorationMode: true,
          showCompletionModal: false,
        }),

      closeDialogue: () => {
        set({ activeDialogue: null });
        useGameStore.getState().setDialogueOpen?.(false);
      },

      /**
       * Opens dialogue with the nearby NPC (triggered by pressing E or HUD button).
       * Enforces strict task order & dependencies.
       */
      interactNearby: () => {
        const state = get();
        const gameState = useGameStore.getState();
        if (gameState.phase !== 'playing' || gameState.isBackpackOpen) return;
        if (state.activeDialogue) return;

        const nearby = state.nearbyInteractable;
        if (!nearby) return;

        const nearbyId = nearby.id || nearby.npcId;
        const currentTask = state.getCurrentTask();

        // Main Gate Watchman ID Card Check (for Days 3-10, Free Exploration, or re-entry)
        if (
          nearbyId === 'main_gate_security' &&
          currentTask?.id !== 'd1_t1' &&
          currentTask?.id !== 'd2_t1'
        ) {
          set({
            activeDialogue: {
              npcId: 'main_gate_security',
              npcName: 'Main Gate Security Officer',
              task: currentTask?.id === 'd10_t1' ? currentTask : null,
              isGateIdCheck: true,
              isFreeRoam: false,
              greeting: 'Good morning! Please show your university ID card.',
              options: [
                {
                  label: 'SHOW ID CARD',
                  action: 'verify_id_card_gate',
                  response: 'ID CARD VERIFIED. Welcome to KL University!',
                },
              ],
              stepIndex: 0,
              responseText: null,
              errorText: null,
              verifyingIdCard: false,
            },
          });
          gameState.setDialogueOpen?.(true);
          return;
        }

        // Free exploration or post-completion casual greeting
        if (state.isCompleted || !currentTask) {
          set({
            activeDialogue: {
              npcId: nearbyId,
              npcName: nearby.npcName || nearby.name || 'Campus NPC',
              isFreeRoam: true,
              greeting: `Hello! Hope you are enjoying Free Exploration Mode at KL University. Feel free to explore every corner of campus!`,
              options: [],
              stepIndex: 0,
            },
          });
          gameState.setDialogueOpen?.(true);
          return;
        }

        // Strict dependency enforcement: check if this NPC is the active task's target
        if (nearbyId === currentTask.npcId) {
          if (currentTask.id === 'd1_t5') {
            const resumeStep = state.seniorConvoStep && SENIOR_CONVERSATION[state.seniorConvoStep]
              ? state.seniorConvoStep
              : SENIOR_CONVO_START_ID;
            set({
              activeDialogue: {
                npcId: currentTask.npcId,
                npcName: currentTask.npcName,
                task: currentTask,
                isSeniorConvo: true,
                convoStepId: resumeStep,
                stepIndex: 0,
                responseText: null,
                errorText: null,
                showViewReceipt: false,
                isFreeRoam: false,
              },
            });
            gameState.setDialogueOpen?.(true);
            return;
          }

          set({
            activeDialogue: {
              npcId: currentTask.npcId,
              npcName: currentTask.npcName,
              task: currentTask,
              stepIndex: 0,
              responseText: null,
              errorText: null,
              showViewReceipt: false,
              isFreeRoam: false,
            },
          });
          gameState.setDialogueOpen?.(true);
        } else {
          // Wrong NPC or out-of-order interaction
          const npcLabel = nearby.npcName || nearby.name || 'Campus Staff';
          set({
            activeDialogue: {
              npcId: nearbyId,
              npcName: npcLabel,
              isFreeRoam: true,
              greeting: `Hi! Right now your active objective is: "${currentTask.title}" at ${currentTask.locationName}. Come back when it is my turn!`,
              options: [],
              stepIndex: 0,
            },
          });
          gameState.setDialogueOpen?.(true);
        }
      },

      advanceSeniorConvo: (nextStepId = null) => {
        const state = get();
        const active = state.activeDialogue;
        if (!active?.isSeniorConvo) return;

        const currentNode = SENIOR_CONVERSATION[active.convoStepId];
        if (!currentNode) {
          get().closeDialogue();
          return;
        }

        const targetId = nextStepId || currentNode.next;
        if (targetId && SENIOR_CONVERSATION[targetId]) {
          set({
            seniorConvoStep: targetId,
            activeDialogue: {
              ...active,
              convoStepId: targetId,
            },
          });
          saveAllProgress?.();
          return;
        }

        if (currentNode.isClosing) {
          set({ seniorConvoStep: SENIOR_CONVO_START_ID });
          get().closeDialogue();
          get().completeCurrentTask();
          return;
        }

        get().closeDialogue();
      },

      advanceDialogueStep: (nextStep) => {
        set((state) => {
          if (!state.activeDialogue) return state;
          return {
            activeDialogue: {
              ...state.activeDialogue,
              stepIndex: nextStep,
              errorText: null,
            },
          };
        });
      },

      executeDialogueOption: (option) => {
        if (typeof option.nextStep === 'number') {
          get().advanceDialogueStep(option.nextStep);
          return;
        }

        const state = get();
        const task = state.activeDialogue?.task;
        const isGateIdCheck = state.activeDialogue?.isGateIdCheck;
        if (!task && !isGateIdCheck) return;

        const inv = useInventoryStore.getState();
        const game = useGameStore.getState();
        const playerName = game.character?.name || 'Student';
        const gender = game.character?.gender || 'male';
        const outfit = game.character?.outfitId || 'kl-casual';
        const accessory = game.character?.accessory || 'none';

        let showViewReceipt = false;

        switch (option.action) {
          case 'verify_admission_form': {
            if (!inv.hasItem('admission_form')) {
              inv.initAdmissionForm?.(playerName);
            }
            game.setMainGateOpen?.(true);
            break;
          }

          case 'pay_fees': {
            if (inv.hasItem('fee_receipt')) {
              showViewReceipt = true;
              break;
            }
            const wallet = useWalletStore.getState();
            const payResult = wallet.payAdmissionFee?.(state.currentDay);
            if (!payResult?.ok) {
              if (payResult?.reason === 'ALREADY_PAID') {
                inv.issueFeeReceipt?.(playerName);
                showViewReceipt = true;
                break;
              }
              const shortfallText =
                payResult?.shortfall > 0
                  ? ` Shortfall: ${formatCurrency(payResult.shortfall)} (Required: ${formatCurrency(ADMISSION_FEE_AMOUNT)}).`
                  : '';
              set((s) => ({
                activeDialogue: s.activeDialogue
                  ? {
                      ...s.activeDialogue,
                      errorText: `Insufficient wallet balance. You need additional funds to complete this payment.${shortfallText}`,
                    }
                  : null,
              }));
              return;
            }
            inv.issueFeeReceipt?.(playerName);
            saveAllProgress?.();
            showViewReceipt = true;
            break;
          }

          case 'confirm_hod_outside': {
            if (!inv.hasItem('fee_receipt')) {
              set((s) => ({
                activeDialogue: s.activeDialogue
                  ? { ...s.activeDialogue, errorText: 'You must pay your fees at the Fee Cabin first!' }
                  : null,
              }));
              return;
            }
            break;
          }

          case 'submit_admission_form': {
            if (!inv.hasItem('admission_form')) {
              inv.initAdmissionForm?.(playerName);
            }
            inv.markAdmissionFormSubmitted?.();
            break;
          }

          case 'verify_fee_receipt': {
            if (!inv.hasItem('fee_receipt')) {
              set((s) => ({
                activeDialogue: s.activeDialogue
                  ? {
                      ...s.activeDialogue,
                      errorText: 'Fee Receipt not found in your Backpack! Complete Day 1 Fee Payment first.',
                    }
                  : null,
              }));
              return;
            }
            game.setMainGateOpen?.(true);
            break;
          }

          case 'verify_id_card_gate': {
            set((s) => ({
              activeDialogue: s.activeDialogue
                ? { ...s.activeDialogue, verifyingIdCard: true, errorText: null }
                : null,
            }));
            setTimeout(() => {
              const currInv = useInventoryStore.getState();
              const currGame = useGameStore.getState();
              const idItem = currInv.getItem?.('university_id');
              const expectedName = (currGame.character?.name || 'Student').trim().toLowerCase();
              const cardName = (idItem?.studentName || expectedName).trim().toLowerCase();

              if (!idItem || cardName !== expectedName) {
                set((s) => ({
                  activeDialogue: s.activeDialogue
                    ? {
                        ...s.activeDialogue,
                        verifyingIdCard: false,
                        errorText:
                          "You haven't collected your university ID card yet. Please complete your ID card collection process.",
                      }
                    : null,
                }));
                return;
              }

              currGame.setMainGateOpen?.(true);
              if (get().getCurrentTask()?.id === 'd10_t1') {
                get().completeCurrentTask();
              }
              set((s) => ({
                activeDialogue: s.activeDialogue
                  ? {
                      ...s.activeDialogue,
                      verifyingIdCard: false,
                      responseText: 'ID CARD VERIFIED. Welcome to KL University!',
                      errorText: null,
                    }
                  : null,
              }));
            }, 600);
            return;
          }

          case 'collect_id_card': {
            if (!inv.hasItem('university_id')) {
              inv.issueUniversityIdCard?.({ playerName, gender, outfit, accessory });
            }
            break;
          }

          case 'open_backpack_for_id': {
            get().completeCurrentTask();
            get().closeDialogue();
            game.openBackpack?.();
            return;
          }

          case 'equip_id_card_now': {
            if (!inv.hasItem('university_id')) {
              inv.issueUniversityIdCard?.({ playerName, gender, outfit, accessory });
            }
            inv.equipIdCard?.();
            break;
          }

          case 'verify_id_card': {
            if (!inv.hasItem('university_id')) {
              set((s) => ({
                activeDialogue: s.activeDialogue
                  ? { ...s.activeDialogue, errorText: 'You need your KL University ID Card in your Backpack!' }
                  : null,
              }));
              return;
            }
            break;
          }

          case 'collect_timetable': {
            inv.addCollectedItem?.({
              id: 'cse_timetable',
              name: 'CSE Semester 1 Timetable',
              category: 'Documents',
              description: 'Official B.Tech CSE Semester 1 class & lab schedule.',
            });
            break;
          }

          case 'collect_lab_manual': {
            inv.addCollectedItem?.({
              id: 'cse_lab_manual',
              name: 'CSE Programming Lab Manual',
              category: 'Documents',
              description: 'C & Data Structures lab exercises from Senior Student.',
            });
            break;
          }

          case 'collect_library_pass': {
            inv.addCollectedItem?.({
              id: 'library_pass',
              name: 'Central Library Borrowing Pass',
              category: 'Personal Items',
              description: 'Active KL University Central Library borrowing card.',
            });
            break;
          }

          case 'borrow_textbook': {
            inv.addCollectedItem?.({
              id: 'dsa_textbook',
              name: 'Data Structures Textbook',
              category: 'Other Collected Items',
              description: 'Borrowed from KL Central Library (14-day loan).',
            });
            break;
          }

          case 'collect_canteen_token': {
            inv.addCollectedItem?.({
              id: 'canteen_token',
              name: 'Main Canteen Meal Token',
              category: 'Other Collected Items',
              description: 'KL Main Canteen lunch token.',
            });
            break;
          }

          case 'add_friend_aarav': {
            inv.addContact?.({
              id: 'aarav',
              name: 'Aarav Sharma',
              role: 'B.Tech CSE - Year 1',
              location: 'Recreation Area',
            });
            break;
          }

          case 'add_friends_lawn': {
            inv.addContact?.({
              id: 'priya',
              name: 'Priya Nair',
              role: 'B.Tech CSE - Year 1',
              location: 'Library Lawn',
            });
            inv.addContact?.({
              id: 'rohan',
              name: 'Rohan Verma',
              role: 'B.Tech CSE - Year 1',
              location: 'Library Lawn',
            });
            break;
          }

          case 'collect_sports_badge': {
            inv.addCollectedItem?.({
              id: 'sports_badge',
              name: 'KLU Sports Day Badge',
              category: 'Other Collected Items',
              description: 'Awarded for participating in Cricket & Basketball on Day 7.',
            });
            break;
          }

          case 'collect_event_pass': {
            inv.addCollectedItem?.({
              id: 'freshers_event_pass',
              name: 'Freshers Cultural Night Pass',
              category: 'Documents',
              description: 'VIP entry pass for the Open Air Theatre Freshers Celebration.',
            });
            break;
          }

          case 'complete_journey': {
            get().completeCurrentTask();
            set((s) => ({
              activeDialogue: s.activeDialogue
                ? {
                    ...s.activeDialogue,
                    responseText: option.response || 'Journey complete!',
                    errorText: null,
                  }
                : null,
            }));
            return;
          }

          default:
            break;
        }

        get().completeCurrentTask();
        set((s) => ({
          activeDialogue: s.activeDialogue
            ? {
                ...s.activeDialogue,
                responseText: option.response || 'Task completed!',
                errorText: null,
                showViewReceipt,
              }
            : null,
        }));
      },

      completeCurrentTask: () => {
        const state = get();
        const currentTask = state.getCurrentTask();
        if (!currentTask) return;

        const nextCompleted = {
          ...state.completedTasks,
          [currentTask.id]: true,
        };

        const dayData = MISSION_DAYS.find((d) => d.day === state.currentDay);
        const nextIndex = state.currentTaskIndex + 1;

        if (dayData && nextIndex < dayData.tasks.length) {
          set({
            completedTasks: nextCompleted,
            currentTaskIndex: nextIndex,
          });
          get().showToast(`Task Completed: ${currentTask.title}`);
        } else if (state.currentDay < MISSION_DAYS.length) {
          const nextDay = state.currentDay + 1;
          set({
            completedTasks: nextCompleted,
            currentDay: nextDay,
            currentTaskIndex: 0,
            unlockedDays: Math.max(state.unlockedDays, nextDay),
          });
          if (state.currentDay === 1 && nextDay === 2) {
            const gs = useGameStore.getState();
            gs.setMainGateOpen?.(false);
            gs.teleportPlayer?.(
              [SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z],
              SPAWN_CONFIG.rotationY
            );
            get().showToast('Day 1 Complete! Day 2 Unlocked — Report to the Main Gate!');
          } else {
            get().showToast(`Day ${state.currentDay} Complete! Day ${nextDay} Unlocked!`);
          }
        } else {
          set({
            completedTasks: nextCompleted,
            isCompleted: true,
            freeExplorationMode: true,
            showCompletionModal: true,
          });
          get().showToast('Congratulations! All 10 Days Completed!');
        }
        saveAllProgress?.();
      },

      onIdCardEquipped: () => {
        const state = get();
        const task = state.getCurrentTask();
        if (task?.autoCompleteOnEquip) {
          state.completeCurrentTask();
        }
      },

      resetMissions: () => {
        set({
          currentDay: 1,
          currentTaskIndex: 0,
          completedTasks: createInitialCompletedMap(),
          unlockedDays: 1,
          isCompleted: false,
          freeExplorationMode: false,
          showCompletionModal: false,
          seniorConvoStep: SENIOR_CONVO_START_ID,
          nearbyInteractable: null,
          activeDialogue: null,
          toastMessage: null,
        });
        useGameStore.getState().setDialogueOpen?.(false);
      },
    }),
    {
      name: 'klu_missions_v1',
      partialize: (state) => ({
        currentDay: state.currentDay,
        currentTaskIndex: state.currentTaskIndex,
        completedTasks: state.completedTasks,
        unlockedDays: state.unlockedDays,
        isCompleted: state.isCompleted,
        freeExplorationMode: state.freeExplorationMode,
        seniorConvoStep: state.seniorConvoStep,
      }),
    }
  )
);

// Automatically complete Day 2 Task 4 ("Wear Your University ID Card") when idCardEquipped becomes true
useInventoryStore.subscribe((state, prevState) => {
  if (state.idCardEquipped && !prevState?.idCardEquipped) {
    useMissionStore.getState().onIdCardEquipped();
  }
});
