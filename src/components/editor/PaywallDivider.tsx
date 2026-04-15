import React, { useState } from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

interface PaywallDividerProps {
  onDelete: () => void;
  initialText?: string;
}

export const PaywallDivider: React.FC<PaywallDividerProps> = ({ onDelete, initialText = '以下为付费内容' }) => {
  const [text, setText] = useState(initialText);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);

  const confirmEdit = () => {
    const trimmed = draft.trim();
    if (trimmed) setText(trimmed);
    setEditing(false);
  };

  return (
    <div style={{ margin: '20px 0', position: 'relative' }}>
      {/* Gradient lines */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <div style={{
          flex: 1,
          height: 1,
          background: 'linear-gradient(90deg, transparent, #f59e0b, #ef4444)',
        }} />

        {/* Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          borderRadius: 24,
          background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.15))',
          border: '1px solid rgba(245,158,11,0.4)',
          backdropFilter: 'blur(8px)',
          boxShadow: '0 0 20px rgba(245,158,11,0.15)',
          whiteSpace: 'nowrap',
        }}>
          <span style={{ fontSize: 14, display: 'inline-flex' }}><AppAnimatedIcon kind="lock" size={14} withMotion={false} /></span>
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') confirmEdit(); if (e.key === 'Escape') setEditing(false); }}
              onBlur={confirmEdit}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f59e0b',
                fontSize: 13,
                fontWeight: 600,
                width: Math.max(80, draft.length * 13),
              }}
            />
          ) : (
            <span
              style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b', cursor: 'text' }}
              onDoubleClick={() => { setDraft(text); setEditing(true); }}
              title="双击编辑文字"
            >
              {text}
            </span>
          )}
          <button
            onClick={onDelete}
            title="移除付费分割线"
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(245,158,11,0.6)',
              cursor: 'pointer',
              fontSize: 14,
              lineHeight: 1,
              padding: '0 2px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{
          flex: 1,
          height: 1,
          background: 'linear-gradient(90deg, #ef4444, #f59e0b, transparent)',
        }} />
      </div>

      {/* Blur preview strip */}
      <div style={{
        marginTop: 8,
        height: 32,
        borderRadius: 6,
        background: 'linear-gradient(180deg, transparent, var(--s1))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        color: 'var(--muted)',
      }}>
        读者将看到模糊预览 — 订阅后解锁
      </div>
    </div>
  );
};
