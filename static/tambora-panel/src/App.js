import React, { useEffect, useState } from 'react';
import { invoke, view } from '@forge/bridge';

// ── Font (Atlassian / Jira) ───────────────────────────────────────────────────
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Ubuntu, "Droid Sans", "Helvetica Neue", sans-serif';

// ── Status colours ────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  Passed:  { background: '#E3FCEF', color: '#006644', border: '#ABF5D1' },
  Failed:  { background: '#FFEBE6', color: '#BF2600', border: '#FFBDAD' },
  Pending: { background: '#FFFAE6', color: '#974F0C', border: '#FFE380' },
  Blocked: { background: '#F4F5F7', color: '#42526E', border: '#C1C7D0' },
};
const DEFAULT_STATUS = { background: '#F4F5F7', color: '#42526E', border: '#C1C7D0' };

const PRIORITY_COLOR = { Critical: '#BF2600', High: '#FF5630', Medium: '#FF8B00', Low: '#36B37E' };

// ── Tiny helpers ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] ?? DEFAULT_STATUS;
  return (
    <span style={{
      display: 'inline-block', padding: '1px 6px', borderRadius: 3,
      fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em',
      background: s.background, color: s.color, border: `1px solid ${s.border}`,
      fontFamily: FONT,
    }}>
      {status}
    </span>
  );
}

function Spinner() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px 0', gap: 10 }}>
      <div style={{
        width: 26, height: 26, border: '3px solid #DFE1E6', borderTopColor: '#0052CC',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <span style={{ color: '#6B778C', fontSize: 12, fontFamily: FONT }}>Loading test cases…</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div style={{ padding: '10px 14px', background: '#FFEBE6', border: '1px solid #FFBDAD', borderRadius: 3, fontFamily: FONT }}>
      <div style={{ fontWeight: 600, color: '#BF2600', fontSize: 13 }}>Error loading test cases</div>
      <div style={{ color: '#BF2600', fontSize: 12, marginTop: 3 }}>{message}</div>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ tc, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const priorityColor = PRIORITY_COLOR[tc.priority] ?? '#42526E';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(9,30,66,0.54)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 3, width: '100%', maxWidth: 640,
          maxHeight: '85vh', display: 'flex', flexDirection: 'column',
          boxShadow: '0 8px 16px -4px rgba(9,30,66,0.25), 0 0 0 1px rgba(9,30,66,0.08)',
          fontFamily: FONT,
        }}
      >
        {/* Modal header */}
        <div style={{
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid #EBECF0',
        }}>
          <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5, flexWrap: 'wrap' }}>
              <span style={{
                fontFamily: 'monospace', fontSize: 11, color: '#0052CC', fontWeight: 700,
                background: '#DEEBFF', padding: '2px 6px', borderRadius: 3,
              }}>
                {tc.id}
              </span>
              <StatusBadge status={tc.status} />
              <span style={{ fontSize: 11, color: priorityColor, fontWeight: 700 }}>
                ● {tc.priority}
              </span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#172B4D', lineHeight: 1.4 }}>
              {tc.title}
            </div>
            {tc.assigned_to && (
              <div style={{ fontSize: 12, color: '#6B778C', marginTop: 4 }}>
                Assigned to <strong style={{ color: '#172B4D' }}>{tc.assigned_to}</strong>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 4,
              color: '#6B778C', borderRadius: 3, lineHeight: 1, flexShrink: 0,
            }}
            title="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal body */}
        <div style={{ overflowY: 'auto', padding: '16px 20px', flex: 1 }}>
          {/* Description */}
          {tc.description && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B778C', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                Description
              </div>
              <p style={{ fontSize: 13, color: '#172B4D', lineHeight: 1.6, margin: 0, padding: '10px 12px', background: '#F4F5F7', borderRadius: 3 }}>
                {tc.description}
              </p>
            </div>
          )}

          {/* Steps */}
          {tc.steps && tc.steps.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B778C', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                Test Steps
              </div>
              <div style={{ border: '1px solid #DFE1E6', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '36px 1fr 1fr', background: '#F4F5F7', borderBottom: '2px solid #DFE1E6' }}>
                  {['#', 'Action', 'Expected Result'].map(h => (
                    <div key={h} style={{ padding: '7px 12px', fontSize: 11, fontWeight: 700, color: '#6B778C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </div>
                  ))}
                </div>
                {tc.steps.map((step, idx) => (
                  <div
                    key={step.order}
                    style={{
                      display: 'grid', gridTemplateColumns: '36px 1fr 1fr',
                      background: idx % 2 === 0 ? '#fff' : '#FAFBFC',
                      borderBottom: idx < tc.steps.length - 1 ? '1px solid #EBECF0' : 'none',
                    }}
                  >
                    <div style={{ padding: '9px 12px', fontSize: 13, color: '#6B778C', fontWeight: 700, textAlign: 'center' }}>
                      {step.order}
                    </div>
                    <div style={{ padding: '9px 12px', fontSize: 13, color: '#172B4D', lineHeight: 1.5 }}>
                      {step.action}
                    </div>
                    <div style={{ padding: '9px 12px', fontSize: 13, color: '#006644', lineHeight: 1.5 }}>
                      {step.expected}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Collapsible test case list ────────────────────────────────────────────────
function TestCaseList({ testCases, onSelect }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div style={{ border: '1px solid #DFE1E6', borderRadius: 3, overflow: 'hidden', fontFamily: FONT }}>
      {/* Section header — click to expand/collapse entire list */}
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', background: '#F4F5F7', border: 'none', borderBottom: expanded ? '1px solid #DFE1E6' : 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Chevron */}
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#42526E" strokeWidth="2.5"
            style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.18s ease', flexShrink: 0 }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#172B4D', fontFamily: FONT }}>
            Linked Test Cases
          </span>
        </div>
        <span style={{ fontSize: 12, color: '#6B778C', fontWeight: 500, fontFamily: FONT }}>
          {testCases.length} {testCases.length === 1 ? 'test case' : 'test cases'}
        </span>
      </button>

      {/* Collapsed list of test cases */}
      {expanded && (
        <div>
          {testCases.map((tc, idx) => {
            const priorityColor = PRIORITY_COLOR[tc.priority] ?? '#42526E';
            return (
              <div
                key={tc.id}
                onClick={() => onSelect(tc)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 14px',
                  borderBottom: idx < testCases.length - 1 ? '1px solid #EBECF0' : 'none',
                  cursor: 'pointer', background: '#fff',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#F4F5F7'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                {/* ID */}
                <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#0052CC', fontWeight: 700, flexShrink: 0, minWidth: 52 }}>
                  {tc.id}
                </span>
                {/* Title */}
                <span style={{ fontSize: 13, color: '#172B4D', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: FONT }}>
                  {tc.title}
                </span>
                {/* Priority */}
                <span style={{ fontSize: 11, color: priorityColor, fontWeight: 700, flexShrink: 0, fontFamily: FONT }}>
                  {tc.priority}
                </span>
                {/* Status */}
                <StatusBadge status={tc.status} />
                {/* Arrow hint */}
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#C1C7D0" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Timeout helper ────────────────────────────────────────────────────────────
function withTimeout(promise, ms, msg) {
  return Promise.race([promise, new Promise((_, r) => setTimeout(() => r(new Error(msg)), ms))]);
}

// ── Root app ──────────────────────────────────────────────────────────────────
export default function App() {
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    async function load() {
      let key = null;
      try {
        const context = await withTimeout(view.getContext(), 5000, 'Context timed out');
        key = context?.extension?.issue?.key ?? context?.extension?.issueKey ?? null;
      } catch (err) {
        setError(err.message);
        setLoading(false);
        return;
      }

      if (!key) {
        setError('Could not determine the current issue key.');
        setLoading(false);
        return;
      }

      try {
        const result = await withTimeout(invoke('getTestCases', { issueKey: key }), 10000, 'Resolver timed out');
        if (result?.error) setError(result.error);
        else setTestCases(result?.testCases ?? []);
      } catch (err) {
        setError(`Resolver error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div style={{ fontFamily: FONT, padding: '4px 0 12px' }}>
      {loading && <Spinner />}
      {!loading && error && <ErrorState message={error} />}
      {!loading && !error && testCases.length === 0 && (
        <div style={{ fontSize: 13, color: '#6B778C', padding: '20px 0', textAlign: 'center', fontFamily: FONT }}>
          No test cases linked to this issue.
        </div>
      )}
      {!loading && !error && testCases.length > 0 && (
        <TestCaseList testCases={testCases} onSelect={setSelected} />
      )}

      {selected && <Modal tc={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
