import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface BlockWrapperProps {
  blockId: string;
  isPaid: boolean;
  onToggleAccess: (blockId: string) => void;
  onDelete: (blockId: string) => void;
  label?: string;
  children: React.ReactNode;
}

export const BlockWrapper: React.FC<BlockWrapperProps> = ({
  blockId,
  isPaid,
  onToggleAccess,
  onDelete,
  label,
  children,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: blockId });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: 'relative',
  };

  return (
    <div ref={setNodeRef} style={style} className={`block-wrapper ${isPaid ? 'block-wrapper--paid' : ''}`}>
      {/* Drag Handle */}
      <div
        className="block-drag-handle"
        {...attributes}
        {...listeners}
        title="拖动排序"
      >
        ⋮⋮
      </div>

      {label && <div className="block-wrapper-label">{label}</div>}
      <div className="block-wrapper-content">
        {children}
      </div>
      <div className="block-wrapper-actions">
        <button
          className={`block-action-btn block-access-toggle ${isPaid ? 'is-paid' : ''}`}
          onClick={() => onToggleAccess(blockId)}
          title={isPaid ? '点击设为免费' : '点击设为付费'}
          type="button"
        >
          {isPaid ? '付费' : '免费'}
        </button>
        <button
          className="block-action-btn block-delete-btn"
          onClick={() => onDelete(blockId)}
          title="删除此块"
          type="button"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
