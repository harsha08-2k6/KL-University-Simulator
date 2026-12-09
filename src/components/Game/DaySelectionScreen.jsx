import React, { useEffect } from 'react';
import { Calendar, CheckCircle2, Play, ArrowLeft, Sparkles, Lock } from 'lucide-react';
import { MISSION_DAYS } from '../../data/missions.js';
import { useMissionStore, isFreeDaySelectionUnlocked } from '../../store/missionStore.js';
import { useGameStore } from '../../store/gameStore.js';

export default function DaySelectionScreen() {
  const daySelectionOpen = useGameStore((s) => s.daySelectionOpen);
  const closeDaySelection = useGameStore((s) => s.closeDaySelection);
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const resumeGame = useGameStore((s) => s.resumeGame);

  const currentDay = useMissionStore((s) => s.currentDay);
  const completedDays = useMissionStore((s) => s.completedDays);
  const isCompleted = useMissionStore((s) => s.isCompleted);
  const playModeType = useMissionStore((s) => s.playModeType);
  const freeDayNumber = useMissionStore((s) => s.freeDayNumber);
  const startFreeDay = useMissionStore((s) => s.startFreeDay);
  const returnToStoryMode = useMissionStore((s) => s.returnToStoryMode);

  const unlockedAll = isFreeDaySelectionUnlocked(completedDays);

  useEffect(() => {
    if (!daySelectionOpen) return;
    const onKeyDown = (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeDaySelection?.();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [daySelectionOpen, closeDaySelection]);

  if (!daySelectionOpen) return null;

  const handleSelectDay = (dayNum) => {
    if (phase === 'paused') {
      resumeGame?.();
    } else if (phase !== 'playing') {
      startGame?.(undefined, { fromFreeDay: true });
    }
    startFreeDay(dayNum);
    closeDaySelection?.();
  };

  const handleContinueStory = () => {
    returnToStoryMode();
    if (phase === 'paused') {
      resumeGame?.();
    } else if (phase !== 'playing') {
      startGame?.(undefined, { preservePosition: true, fromFreeDay: true });
    }
    closeDaySelection?.();
  };

  return (
    <div
      className="day-select-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Select Your Day"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(2, 6, 23, 0.82)',
        backdropFilter: 'blur(10px)',
        padding: 20,
      }}
    >
      <div
        className="hud-glass day-select-modal"
        style={{
          width: '100%',
          maxWidth: 880,
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 24,
          borderColor: 'rgba(56, 189, 248, 0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#38bdf8',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Calendar size={13} />
              <span>Free Day Selection (Practice Mode)</span>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f8fafc', marginTop: 2 }}>
              SELECT YOUR DAY
            </h2>
            <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 2 }}>
              Jump to any of the 10 days to practice without affecting your Story progress, wallet, or inventory.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="hud-button active"
              style={{ padding: '8px 14px', fontSize: 12.5, fontWeight: 700 }}
              onClick={handleContinueStory}
            >
              <Play size={14} />
              <span>CONTINUE STORY</span>
            </button>
            <button
              type="button"
              className="hud-button"
              style={{ padding: '8px 12px', fontSize: 12.5 }}
              onClick={closeDaySelection}
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          </div>
        </div>

        {/* Lock Banner when Day 1 & Day 2 are not yet completed */}
        {!unlockedAll && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'rgba(245, 158, 11, 0.14)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#fde68a',
              fontSize: 12.5,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Lock size={15} color="#fbbf24" />
            <span>
              Complete Day 1 &amp; Day 2 first to collect your University ID Card and unlock Day Selection for Days 3–10.
            </span>
          </div>
        )}

        {/* 10-Day Grid */}
        <div
          className="day-select-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 12,
            overflowY: 'auto',
            paddingRight: 4,
          }}
        >
          {MISSION_DAYS.map((dayObj) => {
            const storyStatus = isCompleted || dayObj.day < currentDay
              ? 'Completed'
              : dayObj.day === currentDay
                ? 'In Progress'
                : 'Available';
            const isSelectedPractice =
              playModeType === 'free-day' && freeDayNumber === dayObj.day;
            const isLocked = dayObj.day > 2 && !unlockedAll;

            return (
              <button
                key={dayObj.day}
                type="button"
                disabled={isLocked}
                className={`day-select-card ${isSelectedPractice ? 'active' : ''}`}
                onClick={() => !isLocked && handleSelectDay(dayObj.day)}
                style={{
                  textAlign: 'left',
                  padding: 14,
                  borderRadius: 10,
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  opacity: isLocked ? 0.52 : 1,
                  background: isSelectedPractice
                    ? 'rgba(56, 189, 248, 0.16)'
                    : 'rgba(30, 41, 59, 0.65)',
                  border: isSelectedPractice
                    ? '1px solid #38bdf8'
                    : '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#f8fafc',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                  transition: 'transform 0.12s ease, border-color 0.15s ease',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        color: isLocked ? '#94a3b8' : '#38bdf8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Day {dayObj.day}
                    </span>

                    <span
                      className={storyStatus === 'Completed' && !isLocked ? 'day-badge-completed' : ''}
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 999,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: isLocked
                          ? 'rgba(100, 116, 139, 0.22)'
                          : storyStatus === 'Completed'
                            ? 'rgba(52, 211, 153, 0.16)'
                            : storyStatus === 'In Progress'
                              ? 'rgba(56, 189, 248, 0.16)'
                              : 'rgba(148, 163, 184, 0.15)',
                        color: isLocked
                          ? '#94a3b8'
                          : storyStatus === 'Completed'
                            ? '#34d399'
                            : storyStatus === 'In Progress'
                              ? '#38bdf8'
                              : '#cbd5e1',
                      }}
                    >
                      {isLocked ? (
                        <>
                          <Lock size={11} />
                          <span>Locked (Complete Day 1 &amp; 2)</span>
                        </>
                      ) : (
                        <>
                          {storyStatus === 'Completed' && <CheckCircle2 size={11} />}
                          {storyStatus === 'In Progress' && <Sparkles size={11} />}
                          <span>{storyStatus}</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>
                    {dayObj.title}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: '#94a3b8',
                      lineHeight: 1.4,
                      marginTop: 4,
                    }}
                  >
                    {dayObj.subtitle}
                  </div>
                </div>

                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: isLocked ? '#64748b' : '#7dd3fc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 6,
                    borderTop: '1px solid rgba(148, 163, 184, 0.15)',
                  }}
                >
                  <span>5 Tasks</span>
                  <span>
                    {isLocked
                      ? 'Requires ID Card'
                      : isSelectedPractice
                        ? 'Currently Playing →'
                        : 'Play Day →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
