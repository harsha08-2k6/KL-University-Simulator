import React, { useState } from 'react';
import { Sparkles, Building2, Compass, Monitor } from 'lucide-react';

export const NOTICE_SEEN_KEY = 'klu_campus_notice_seen_v1';

function hasSeenNotice() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(NOTICE_SEEN_KEY) === 'true';
  } catch {
    return true;
  }
}

export function UpdatesComingSoonBadge() {
  return (
    <div
      className="updates-coming-soon-badge"
      style={{
        position: 'fixed',
        bottom: '14px',
        right: '14px',
        zIndex: 18,
        pointerEvents: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 10px',
        borderRadius: '999px',
        background: 'rgba(15, 23, 42, 0.72)',
        border: '1px solid rgba(56, 189, 248, 0.28)',
        color: '#94a3b8',
        fontSize: '10px',
        fontWeight: 600,
        letterSpacing: '0.06em',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Sparkles size={11} color="#38bdf8" />
      <span>UPDATES COMING SOON</span>
    </div>
  );
}

export default function WelcomeNoticeModal() {
  const [visible, setVisible] = useState(() => !hasSeenNotice());
  const [closing, setClosing] = useState(false);

  if (!visible) return null;

  const handleDismiss = () => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(NOTICE_SEEN_KEY, 'true');
      }
    } catch {
      // Ignore storage errors
    }
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
    }, 180);
  };

  return (
    <div
      className={`welcome-notice-backdrop ${closing ? 'closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-notice-heading"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(2, 6, 23, 0.78)',
        backdropFilter: 'blur(10px)',
        opacity: closing ? 0 : 1,
        transition: 'opacity 180ms ease',
      }}
    >
      <div
        className="hud-glass welcome-notice-card"
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '28px 26px',
          borderRadius: '18px',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
          transform: closing ? 'scale(0.97)' : 'scale(1)',
          transition: 'transform 180ms ease',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 10px',
            borderRadius: '999px',
            background: 'rgba(56, 189, 248, 0.14)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#7dd3fc',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            marginBottom: '14px',
          }}
        >
          <Compass size={13} />
          <span>CAMPUS SIMULATOR NOTICE</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            margin: '0 0 12px 0',
          }}
        >
          <img
            src="./klu-logo.png"
            alt="KL University Campus Simulator logo"
            style={{
              height: '36px',
              width: 'auto',
              flexShrink: 0,
              filter: 'drop-shadow(0 0 4px rgba(248, 250, 252, 0.35))',
            }}
          />
          <h2
            id="welcome-notice-heading"
            style={{
              margin: 0,
              fontSize: '20px',
              fontWeight: 800,
              lineHeight: 1.25,
              color: '#f8fafc',
              letterSpacing: '0.01em',
            }}
          >
            WELCOME TO KL UNIVERSITY CAMPUS SIMULATOR!
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            color: '#cbd5e1',
            fontSize: '14px',
            lineHeight: 1.6,
            marginBottom: '22px',
          }}
        >
          <p style={{ margin: 0 }}>
            The campus simulator is fully playable right now—you can create your
            student, explore the campus, complete missions, and interact with
            campus life.
          </p>
          <p
            style={{
              margin: 0,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
            }}
          >
            <Building2
              size={18}
              color="#38bdf8"
              style={{ flexShrink: 0, marginTop: '2px' }}
            />
              <span>
              Current buildings are default placeholder versions that are being
              gradually updated with more accurate 3D models of real-world KL
              University buildings. New features and improvements are under
              active development—stay tuned!
            </span>
          </p>
          <p
            style={{
              margin: 0,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#e0f2fe',
            }}
          >
            <Monitor
              size={18}
              color="#38bdf8"
              style={{ flexShrink: 0, marginTop: '2px' }}
            />
            <span>
              <strong>RECOMMENDED:</strong> For the best and smoothest gameplay
              experience, we recommend playing on a laptop or desktop computer.
            </span>
          </p>
        </div>

        <button
          type="button"
          className="char-start-btn welcome-notice-btn"
          onClick={handleDismiss}
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '13px 18px',
            fontSize: '14px',
            fontWeight: 700,
          }}
        >
          <span>I UNDERSTAND - LET ME EXPLORE</span>
        </button>
      </div>
    </div>
  );
}
