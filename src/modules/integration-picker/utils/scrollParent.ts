export interface ScrollableNode {
    parentElement: ScrollableNode | null;
    scrollTop: number;
}

const scrolls = (overflowY: string) => overflowY === 'auto' || overflowY === 'scroll';

// The list does not own its scroll container: the card body around it scrolls, and that
// element comes from malachite, so it is found from the list rather than passed in. The walk
// stops there even when the card body has nothing to scroll, so it never reaches the host page.
export const findScrollParent = <T extends ScrollableNode>(
    node: T | null,
    overflowYOf: (element: T) => string,
): T | null => {
    let current = node?.parentElement as T | null | undefined;
    while (current) {
        if (scrolls(overflowYOf(current))) return current;
        current = current.parentElement as T | null;
    }
    return null;
};

export const domOverflowY = (element: HTMLElement): string =>
    window.getComputedStyle(element).overflowY;
