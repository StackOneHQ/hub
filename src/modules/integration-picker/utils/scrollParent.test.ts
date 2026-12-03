import { describe, expect, it } from 'vitest';
import { type ScrollableNode, findScrollParent } from './scrollParent';

interface FakeNode extends ScrollableNode {
    name: string;
    overflowY: string;
    parentElement: FakeNode | null;
}

const node = (name: string, overflowY: string, parentElement: FakeNode | null): FakeNode => ({
    name,
    overflowY,
    parentElement,
    scrollTop: 0,
});

const overflowYOf = (element: FakeNode) => element.overflowY;

describe('findScrollParent', () => {
    it('returns the nearest ancestor that can scroll', () => {
        const page = node('page', 'auto', null);
        const cardBody = node('cardBody', 'auto', page);
        const list = node('list', 'visible', node('wrapper', 'visible', cardBody));

        expect(findScrollParent(list, overflowYOf)?.name).toBe('cardBody');
    });

    it('stops at the card body even when the host page around it scrolls too', () => {
        const hostPage = node('hostPage', 'scroll', null);
        const cardBody = node('cardBody', 'auto', node('hub', 'visible', hostPage));
        const list = node('list', 'visible', cardBody);

        expect(findScrollParent(list, overflowYOf)?.name).toBe('cardBody');
    });

    it('stops at the card when it clips, so a hub with no height leaves the host page alone', () => {
        const hostPage = node('hostPage', 'auto', null);
        const card = node('card', 'hidden', hostPage);
        const list = node('list', 'visible', node('cardBody', 'visible', card));

        expect(findScrollParent(list, overflowYOf)).toBeNull();
    });

    it('never returns the node itself', () => {
        expect(findScrollParent(node('list', 'auto', null), overflowYOf)).toBeNull();
    });

    it('returns null when nothing scrolls or the node is missing', () => {
        const list = node('list', 'visible', node('root', 'visible', null));

        expect(findScrollParent(list, overflowYOf)).toBeNull();
        expect(findScrollParent<FakeNode>(null, overflowYOf)).toBeNull();
    });
});
