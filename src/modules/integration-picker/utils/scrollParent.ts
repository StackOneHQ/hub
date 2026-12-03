export interface ScrollableNode {
    parentElement: ScrollableNode | null;
    scrollTop: number;
}

const scrolls = (overflowY: string) => overflowY === 'auto' || overflowY === 'scroll';

// The list does not own its scroll container: the card body around it scrolls, and that
// element comes from malachite, so it is found from the list rather than passed in. The first
// ancestor that does not let content overflow decides: the card body when it scrolls, or the
// card, which clips, when the hub has no height and the body does not scroll. Either way the
// walk ends inside the hub and never reaches the host page.
export const findScrollParent = <T extends ScrollableNode>(
    node: T | null,
    overflowYOf: (element: T) => string,
): T | null => {
    let current = node?.parentElement as T | null | undefined;
    while (current) {
        const overflowY = overflowYOf(current);
        if (overflowY !== 'visible') return scrolls(overflowY) ? current : null;
        current = current.parentElement as T | null;
    }
    return null;
};

export const domOverflowY = (element: HTMLElement): string =>
    window.getComputedStyle(element).overflowY;
