import { describe, expect, it } from 'vitest';
import { type ScrollableNode, findScrollParent } from './scrollParent';

interface FakeNode extends ScrollableNode {
    name: string;
    overflowY: string;
    parentElement: FakeNode | null;
}

const node = (
    name: string,
    overflowY: string,
    parentElement: FakeNode | null,
    scrollHeight = 100,
    clientHeight = 100,
): FakeNode => ({ name, overflowY, parentElement, scrollTop: 0, scrollHeight, clientHeight });

const overflowYOf = (element: FakeNode) => element.overflowY;

describe('findScrollParent', () => {
    it('returns the nearest ancestor that scrolls and overflows', () => {
        const page = node('page', 'auto', null, 2000, 800);
        const cardBody = node('cardBody', 'auto', page, 1500, 400);
        const wrapper = node('wrapper', 'visible', cardBody);
        const list = node('list', 'visible', wrapper);

        expect(findScrollParent(list, overflowYOf)?.name).toBe('cardBody');
    });

    it('skips an ancestor that can scroll but has nothing to scroll', () => {
        const cardBody = node('cardBody', 'auto', null, 1500, 400);
        const fits = node('fits', 'scroll', cardBody, 300, 300);
        const list = node('list', 'visible', fits);

        expect(findScrollParent(list, overflowYOf)?.name).toBe('cardBody');
    });

    it('skips an ancestor that overflows but clips instead of scrolling', () => {
        const cardBody = node('cardBody', 'scroll', null, 1500, 400);
        const clipped = node('clipped', 'hidden', cardBody, 1500, 400);
        const list = node('list', 'visible', clipped);

        expect(findScrollParent(list, overflowYOf)?.name).toBe('cardBody');
    });

    it('never returns the node itself', () => {
        const list = node('list', 'auto', null, 1500, 400);

        expect(findScrollParent(list, overflowYOf)).toBeNull();
    });

    it('returns null when nothing scrolls or the node is missing', () => {
        const list = node('list', 'visible', node('root', 'visible', null));

        expect(findScrollParent(list, overflowYOf)).toBeNull();
        expect(findScrollParent<FakeNode>(null, overflowYOf)).toBeNull();
    });
});
