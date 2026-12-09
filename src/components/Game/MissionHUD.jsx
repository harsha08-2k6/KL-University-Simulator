import React, { useState } from 'react';
import { CheckSquare, Square, Navigation, ChevronDown, ChevronUp, Award, Compass, Calendar, Play, Lock } from 'lucide-react';
import { MISSIONS_TITLE, MISSION_DAYS } from '../../data/missions.js';
import { useMissionStore, isFreeDaySelectionUnlocked } from '../../store/missionStore.js';
import { useGameStore } from '../../store/gameStore.js';

export default function MissionHUD() {
  const [collapsed, setCollapsed] = useState(false);

  const currentDay = useMissionStore((s) => s.currentDay);
  const currentTaskIndex = useMissionStore((s) => s.currentTaskIndex);
  const completedTasks = useMissionStore((s) => s.completedTasks);
  const completedDays = useMissionStore((s) => s.completedDays);
  const isCompleted = useMissionStore((s) => s.isCompleted);

  const daySelectionUnlocked = isFreeDaySelectionUnlocked(completedDays);
  const playModeType = useMissionStore((s) => s.playModeType);
  const freeDayNumber = useMissionStore((s) => s.freeDayNumber);
  const freeTaskIndex = useMissionStore((s) => s.freeTaskIndex);
  const freeCompletedTasks = useMissionStore((s) => s.freeCompletedTasks);
  const freeIsCompleted = useMissionStore((s) => s.freeIsCompleted);
  const returnToStoryMode = useMissionStore((s) => s.returnToStoryMode);
  const showCompletionModal = useMissionStore((s) => s.showCompletionModal);
  const enableFreeExploration = useMissionStore((s) => s.enableFreeExploration);
  const toastMessage = useMissionStore((s) => s.toastMessage);

  const [showJourney, setShowJourney] = useState(false);

  const playerPosition = useGameStore((s) => s.playerState.position);
  const openDaySelection = useGameStore((s) => s.openDaySelection);

  const isFreeDayMode = playModeType === 'free-day';
  const activeDayNum = isFreeDayMode ? freeDayNumber : currentDay;
  const activeTaskIdx = isFreeDayMode ? freeTaskIndex : currentTaskIndex;
  const activeCompletedMap = isFreeDayMode ? freeCompletedTasks : completedTasks;
  const activeIsCompleted = isFreeDayMode ? freeIsCompleted : isCompleted;

  const dayData = MISSION_DAYS.find((d) => d.day === activeDayNum) || MISSION_DAYS[0];
  const currentTask = !activeIsCompleted ? dayData.tasks[activeTaskIdx] : null;

  const completedTodayCount = dayData.tasks.filter((t) => activeCompletedMap[t.id]).length;
  const completedDaysCount = isCompleted
    ? MISSION_DAYS.length
    : Math.max(0, currentDay - 1);

  let distanceMeters = null;
  if (currentTask?.targetPosition && playerPosition) {
    const dx = currentTask.targetPosition[0] - playerPosition[0];
    const dz = currentTask.targetPosition[2] - playerPosition[2];
    distanceMeters = Math.round(Math.hypot(dx, dz));
  }

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="hud-glass mission-toast"
          style={{
            position: 'fixed',
            top: 72,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 45,
            padding: '8px 18px',
            borderColor: 'rgba(56, 189, 248, 0.5)',
            background: 'rgba(15, 23, 42, 0.92)',
            color: '#e0f2fe',
            fontSize: 13,
            fontWeight: 600,
            pointerEvents: 'none',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Compact Mission Panel (Top-Right below controls) */}
      <aside
        className="hud-glass mission-hud-panel"
        style={{
          position: 'fixed',
          top: 68,
          right: 16,
          width: 300,
          maxWidth: 'calc(100vw - 32px)',
          zIndex: 28,
          padding: '12px 14px',
          pointerEvents: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            cursor: 'pointer',
          }}
          onClick={() => setCollapsed((c) => !c)}
        >
          <div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#38bdf8',
                textTransform: 'uppercase',
              }}
            >
              {MISSIONS_TITLE}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc', marginTop: 2 }}>
              {activeIsCompleted && !isFreeDayMode
                ? 'Free Exploration Mode'
                : `Day ${dayData.day}/10: ${dayData.title}`}
            </div>
          </div>
          <button
            type="button"
            className="hud-button"
            style={{ padding: '4px 6px' }}
            aria-label={collapsed ? 'Expand Mission Panel' : 'Collapse Mission Panel'}
          >
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>

        {/* Mode Banner & Day Selection Quick Controls */}
        <div
          style={{
            marginTop: 8,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {isFreeDayMode && (
            <span
              className="free-mode-banner"
              style={{
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.05em',
                padding: '2px 7px',
                borderRadius: 999,
                background: 'rgba(250, 204, 21, 0.16)',
                border: '1px solid rgba(250, 204, 21, 0.45)',
                color: '#fde047',
              }}
            >
              FREE DAY SELECTION (PRACTICE)
            </span>
          )}
          <button
            type="button"
            className="hud-button"
            disabled={!daySelectionUnlocked}
            title={daySelectionUnlocked ? 'Select any Day (Practice Mode)' : 'Unlocks after Day 2 (ID Card)'}
            style={{
              padding: '3px 8px',
              fontSize: 10.5,
              fontWeight: 700,
              opacity: daySelectionUnlocked ? 1 : 0.6,
              cursor: daySelectionUnlocked ? 'pointer' : 'not-allowed',
            }}
            onClick={() => daySelectionUnlocked && openDaySelection()}
          >
            {daySelectionUnlocked ? <Calendar size={11} /> : <Lock size={11} />}
            <span>{daySelectionUnlocked ? 'SELECT DAY' : 'SELECT DAY (Unlocks after Day 2)'}</span>
          </button>
          {isFreeDayMode && (
            <button
              type="button"
              className="hud-button active"
              style={{ padding: '3px 8px', fontSize: 10.5, fontWeight: 700 }}
              onClick={returnToStoryMode}
            >
              <Play size={11} />
              <span>CONTINUE STORY</span>
            </button>
          )}
        </div>

        {!collapsed && (
          <div style={{ marginTop: 10 }}>
            {activeIsCompleted ? (
              <div
                style={{
                  fontSize: 12,
                  color: '#cbd5e1',
                  lineHeight: 1.45,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 0',
                }}
              >
                <Compass size={16} color="#34d399" />
                <span>
                  {isFreeDayMode
                    ? `Practice Day ${dayData.day} complete! Pick another day or Continue Story.`
                    : 'All 10 Days completed! Explore KL University freely.'}
                </span>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: '#94a3b8',
                    marginBottom: 6,
                  }}
                >
                  <span>Day {dayData.day} Checklist</span>
                  <span style={{ color: '#38bdf8', fontWeight: 600 }}>
                    {completedTodayCount} / {dayData.tasks.length} Done
                  </span>
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {dayData.tasks.map((task, idx) => {
                    const done = !!activeCompletedMap[task.id];
                    const active = idx === activeTaskIdx;
                    return (
                      <li
                        key={task.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 7,
                          fontSize: 12,
                          lineHeight: 1.35,
                          padding: '4px 6px',
                          borderRadius: 6,
                          background: active ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
                          border: active
                            ? '1px solid rgba(56, 189, 248, 0.35)'
                            : '1px solid transparent',
                          color: done ? '#64748b' : active ? '#f8fafc' : '#cbd5e1',
                          textDecoration: done ? 'line-through' : 'none',
                        }}
                      >
                        <span style={{ marginTop: 1, flexShrink: 0 }}>
                          {done ? (
                            <CheckSquare size={13} color="#34d399" />
                          ) : (
                            <Square size={13} color={active ? '#38bdf8' : '#64748b'} />
                          )}
                        </span>
                        <span>{task.title}</span>
                      </li>
                    );
                  })}
                </ul>

                {currentTask && (
                  <div
                    style={{
                      marginTop: 10,
                      paddingTop: 8,
                      borderTop: '1px solid rgba(148, 163, 184, 0.18)',
                      fontSize: 11.5,
                    }}
                  >
                    <div style={{ color: '#94a3b8', marginBottom: 3 }}>Current Objective</div>
                    <div style={{ color: '#f8fafc', fontWeight: 600 }}>
                      {currentTask.description}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 6,
                        color: '#38bdf8',
                        fontWeight: 600,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Navigation size={12} />
                        {currentTask.locationName}
                      </span>
                      {distanceMeters !== null && (
                        <span>{distanceMeters}m away</span>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* MY COLLEGE JOURNEY Progress Section */}
            <div className="journey-section" style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(148, 163, 184, 0.18)' }}>
              <button
                type="button"
                onClick={() => setShowJourney((v) => !v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 'none',
                  color: '#e2e8f0',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '2px 0',
                }}
              >
                <span style={{ letterSpacing: '0.06em', color: '#38bdf8' }}>MY COLLEGE JOURNEY</span>
                <span style={{ color: '#94a3b8' }}>
                  Days Completed: {completedDaysCount} / 10 {showJourney ? '▲' : '▼'}
                </span>
              </button>

              {showJourney && (
                <div
                  className="journey-day-list"
                  style={{
                    marginTop: 6,
                    maxHeight: 140,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  {MISSION_DAYS.map((d) => {
                    const status = isCompleted || d.day < currentDay
                      ? 'Completed'
                      : d.day === currentDay
                        ? 'In Progress'
                        : 'Locked';
                    const badgeColor =
                      status === 'Completed'
                        ? '#34d399'
                        : status === 'In Progress'
                          ? '#38bdf8'
                          : '#64748b';
                    return (
                      <div
                        key={d.day}
                        className="journey-day-row"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: 11,
                          padding: '3px 6px',
                          borderRadius: 5,
                          background: 'rgba(30, 41, 59, 0.45)',
                          color: status === 'Locked' ? '#64748b' : '#e2e8f0',
                        }}
                      >
                        <span>Day {d.day}: {d.title}</span>
                        <span style={{ color: badgeColor, fontWeight: 700, marginLeft: 6, flexShrink: 0 }}>
                          {status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Day 10 Completion Screen */}
      {showCompletionModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2, 6, 23, 0.78)',
            backdropFilter: 'blur(8px)',
            padding: 20,
          }}
        >
          <div
            className="hud-glass"
            style={{
              maxWidth: 460,
              width: '100%',
              padding: 28,
              textAlign: 'center',
              borderColor: 'rgba(52, 211, 153, 0.45)',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                margin: '0 auto 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(52, 211, 153, 0.16)',
                border: '1px solid rgba(52, 211, 153, 0.5)',
              }}
            >
              <Award size={28} color="#34d399" />
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: '#34d399',
                textTransform: 'uppercase',
              }}
            >
              {MISSIONS_TITLE}
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 6, color: '#f8fafc' }}>
              10-Day Journey Complete!
            </h2>
            <p style={{ fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.55, marginTop: 10 }}>
              You have completed all 10 days and 50 tasks at KL University — from Main Gate admission
              verification and fee payment to your University ID card, classes, library, friends,
              sports, and Freshers Celebration.
            </p>
            <button
              type="button"
              className="hud-button active"
              style={{
                marginTop: 20,
                width: '100%',
                padding: '11px 16px',
                fontSize: 14,
                fontWeight: 700,
              }}
              onClick={enableFreeExploration}
            >
              ENTER FREE EXPLORATION MODE
            </button>
          </div>
        </div>
      )}
    </>
  );
}
