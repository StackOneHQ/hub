export interface ScrollableNode {
    parentElement: ScrollableNode | null;
    scrollTop: number;
}

const scrolls = (overflowY: string) => overflowY === 'auto' || overflowY === 'scroll';

// Malachite's card body scrolls the list and is not exposed, so it is found from the list. The
// first ancestor that does not let content overflow ends the walk (the card body, or the card
// itself when the hub has no height), so the host page's scroll is never touched.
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
