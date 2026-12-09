import React, { useEffect } from 'react';
import { MessageSquare, X, FileText, AlertCircle, CheckCircle2, ShieldCheck, Wallet, User, GraduationCap } from 'lucide-react';
import { useMissionStore } from '../../store/missionStore.js';
import { useGameStore } from '../../store/gameStore.js';
import { useWalletStore } from '../../store/walletStore.js';
import { ADMISSION_FEE_AMOUNT, formatCurrency } from '../../data/walletConfig.js';
import { SENIOR_CONVERSATION } from '../../data/seniorConversation.js';

export default function DialogueBox() {
  const activeDialogue = useMissionStore((s) => s.activeDialogue);
  const executeDialogueOption = useMissionStore((s) => s.executeDialogueOption);
  const advanceSeniorConvo = useMissionStore((s) => s.advanceSeniorConvo);
  const closeDialogue = useMissionStore((s) => s.closeDialogue);
  const openBackpack = useGameStore((s) => s.openBackpack);
  const playerName = useGameStore((s) => s.character?.name || 'You');
  const walletBalance = useWalletStore((s) => s.balance);

  useEffect(() => {
    useGameStore.getState().setDialogueOpen?.(Boolean(activeDialogue));
  }, [activeDialogue]);

  if (!activeDialogue) return null;

  const {
    npcName,
    task,
    stepIndex,
    responseText,
    errorText,
    showViewReceipt,
    isFreeRoam,
    isGateIdCheck,
    isSeniorConvo,
    convoStepId,
    verifyingIdCard,
    greeting,
    options: directOptions,
  } = activeDialogue;

  if (isSeniorConvo) {
    const node = SENIOR_CONVERSATION[convoStepId];
    const isPlayer = node?.speaker === 'Player';
    const speakerTitle = isPlayer ? `${playerName} (You)` : 'Senior Student';

    return (
      <div
        className="dialogue-backdrop"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 55,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          padding: '20px 20px 84px',
          background: 'rgba(2, 6, 23, 0.35)',
          pointerEvents: 'auto',
        }}
      >
        <div
          className="hud-glass dialogue-box"
          style={{
            width: '100%',
            maxWidth: 640,
            padding: '18px 20px',
            background: 'rgba(15, 23, 42, 0.94)',
            borderColor: isPlayer ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.45)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isPlayer ? 'rgba(52, 211, 153, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                  border: `1px solid ${isPlayer ? '#34d399' : '#38bdf8'}`,
                }}
              >
                {isPlayer ? (
                  <User size={16} color="#34d399" />
                ) : (
                  <GraduationCap size={16} color="#38bdf8" />
                )}
              </div>
              <div>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc' }}>
                  {speakerTitle}
                </span>
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: isPlayer ? 'rgba(52, 211, 153, 0.16)' : 'rgba(56, 189, 248, 0.16)',
                    color: isPlayer ? '#6ee7b7' : '#7dd3fc',
                  }}
                >
                  {isPlayer ? 'Player' : 'Senior'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="hud-button"
              onClick={closeDialogue}
              title="Exit & Resume Later (ESC)"
              style={{ padding: '4px 8px' }}
            >
              <X size={14} />
              <span>Exit [ESC]</span>
            </button>
          </div>

          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: '#f1f5f9' }}>{node?.text}</p>

          <div
            style={{
              marginTop: 16,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              justifyContent: 'flex-end',
            }}
          >
            {node?.choices ? (
              node.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="hud-button active"
                  style={{ padding: '8px 14px', fontSize: 12.5, fontWeight: 700 }}
                  onClick={() => advanceSeniorConvo(ch.next)}
                >
                  {ch.label}
                </button>
              ))
            ) : (
              <button
                type="button"
                className="hud-button active"
                style={{ padding: '8px 16px', fontSize: 12.5, fontWeight: 700 }}
                onClick={() => advanceSeniorConvo()}
              >
                Continue [E]
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const dialogueData = task?.dialogue;
  const currentStep = dialogueData?.steps ? dialogueData.steps[stepIndex] : null;
  const displayPrompt = isFreeRoam || isGateIdCheck
    ? responseText || greeting
    : responseText || currentStep?.prompt || dialogueData?.greeting;
  const options = isFreeRoam
    ? []
    : responseText || verifyingIdCard
      ? []
      : isGateIdCheck
        ? directOptions || []
        : currentStep?.options || dialogueData?.options || [];

  const remainingBalance = walletBalance - ADMISSION_FEE_AMOUNT;

  const handleViewReceipt = () => {
    closeDialogue();
    openBackpack?.();
  };

  return (
    <div
      className="dialogue-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '20px 20px 84px',
        background: 'rgba(2, 6, 23, 0.35)',
        pointerEvents: 'auto',
      }}
    >
      <div
        className="hud-glass dialogue-box"
        style={{
          width: '100%',
          maxWidth: 640,
          padding: '18px 20px',
          background: 'rgba(15, 23, 42, 0.92)',
          borderColor: 'rgba(56, 189, 248, 0.35)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={16} color="#38bdf8" />
            <span style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc' }}>{npcName}</span>
            {task?.locationName && (
              <span
                style={{
                  fontSize: 11,
                  color: '#94a3b8',
                  background: 'rgba(30, 41, 59, 0.8)',
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                {task.locationName}
              </span>
            )}
          </div>
          <button
            type="button"
            className="hud-button"
            onClick={closeDialogue}
            title="Close (ESC)"
            style={{ padding: '4px 8px' }}
          >
            <X size={14} />
            <span>Close</span>
          </button>
        </div>

        <p style={{ fontSize: 14, lineHeight: 1.55, color: '#e2e8f0' }}>{displayPrompt}</p>

        {/* Fee Breakdown Card for Day 1 Fee Cabin */}
        {!responseText && dialogueData?.showFeeBreakdown && (
          <div
            className="dialogue-fee-card"
            style={{
              marginTop: 12,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'rgba(30, 41, 59, 0.72)',
              border: '1px solid rgba(56, 189, 248, 0.28)',
              fontSize: 12.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8', fontWeight: 700 }}>
              <Wallet size={14} />
              <span>Admission Fee Breakdown</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Total Admission Fee:</span>
              <strong style={{ color: '#f8fafc' }}>{formatCurrency(ADMISSION_FEE_AMOUNT)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Current Wallet Balance:</span>
              <strong style={{ color: '#34d399' }}>{formatCurrency(walletBalance)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Amount to Pay:</span>
              <strong style={{ color: '#facc15' }}>{formatCurrency(ADMISSION_FEE_AMOUNT)}</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 5,
                borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#cbd5e1',
              }}
            >
              <span>Remaining Balance After Payment:</span>
              <strong style={{ color: remainingBalance >= 0 ? '#34d399' : '#f87171' }}>
                {remainingBalance >= 0
                  ? formatCurrency(remainingBalance)
                  : `Short by ${formatCurrency(Math.abs(remainingBalance))}`}
              </strong>
            </div>
          </div>
        )}

        {/* Brief ID Verification Animation */}
        {verifyingIdCard && (
          <div
            className="gate-verifying-banner"
            style={{
              marginTop: 10,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              color: '#7dd3fc',
              fontSize: 13,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <ShieldCheck size={16} />
            <span>Verifying KL University ID Card...</span>
          </div>
        )}

        {/* Senior Student's 8 Pieces of Advice (Day 1 Task 5) */}
        {!responseText && dialogueData?.adviceList && (
          <ul
            style={{
              marginTop: 10,
              padding: '10px 12px',
              borderRadius: 8,
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              maxHeight: 190,
              overflowY: 'auto',
              fontSize: 12.5,
              color: '#cbd5e1',
              lineHeight: 1.4,
            }}
          >
            {dialogueData.adviceList.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        )}

        {errorText && (
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
              borderRadius: 8,
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              fontSize: 12.5,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertCircle size={15} />
            <span>{errorText}</span>
          </div>
        )}

        {responseText && (
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
              borderRadius: 8,
              background: 'rgba(52, 211, 153, 0.14)',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              color: '#a7f3d0',
              fontSize: 12.5,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={15} />
            <span>Objective updated!</span>
          </div>
        )}

        <div
          style={{
            marginTop: 14,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            justifyContent: 'flex-end',
          }}
        >
          {options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              className="hud-button active"
              style={{ padding: '8px 14px', fontSize: 12.5, fontWeight: 700 }}
              onClick={() => executeDialogueOption(opt)}
            >
              {opt.label}
            </button>
          ))}

          {showViewReceipt && (
            <button
              type="button"
              className="hud-button"
              style={{
                padding: '8px 14px',
                fontSize: 12.5,
                fontWeight: 700,
                borderColor: '#34d399',
                color: '#6ee7b7',
              }}
              onClick={handleViewReceipt}
            >
              <FileText size={14} />
              <span>VIEW RECEIPT</span>
            </button>
          )}

          {(responseText || isFreeRoam) && (
            <button
              type="button"
              className="hud-button active"
              style={{ padding: '8px 16px', fontSize: 12.5, fontWeight: 700 }}
              onClick={closeDialogue}
            >
              CONTINUE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
