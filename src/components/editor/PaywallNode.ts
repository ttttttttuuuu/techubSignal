/* TipTap `addCommands` 回调依赖 ProseMirror 内部形态，类型由扩展在运行时注入 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Node, mergeAttributes, type RawCommands } from '@tiptap/core'

/**
 * Custom TipTap node that represents a paywall divider.
 * Renders as a <div data-paywall="true"> in the editor.
 * When building blocks for save, content is split at this node into free/paid sections.
 */
export const PaywallNode = Node.create({
  name: 'paywallDivider',
  group: 'block',
  atom: true, // not editable inline

  addAttributes() {
    return {
      label: {
        default: '以下为付费内容',
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-paywall]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-paywall': 'true',
        class: 'paywall-divider-node',
        contenteditable: 'false',
      }),
      [
        'div',
        { class: 'paywall-divider-inner' },
        ['span', { class: 'paywall-divider-line-left' }],
        [
          'span',
          { class: 'paywall-divider-badge' },
          ['span', { class: 'paywall-divider-icon' }, 'PRO'],
          ['span', { class: 'paywall-divider-text' }, HTMLAttributes.label || '以下为付费内容'],
        ],
        ['span', { class: 'paywall-divider-line-right' }],
      ],
    ];
  },

  addCommands() {
    return {
      insertPaywall:
        () =>
        ({ commands }: any) => {
          return commands.insertContent({
            type: this.name,
            attrs: { label: '以下为付费内容' },
          });
        },
      removePaywall:
        () =>
        ({ tr, state, dispatch }: any) => {
          const { doc } = state;
          let found = false;
          doc.descendants((node: any, pos: any) => {
            if (node.type.name === 'paywallDivider' && !found) {
              found = true;
              if (dispatch) {
                tr.delete(pos, pos + node.nodeSize);
                dispatch(tr);
              }
            }
          });
          return found;
        },
    } as Partial<RawCommands>;
  },
});
