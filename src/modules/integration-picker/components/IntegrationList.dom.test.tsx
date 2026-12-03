// @vitest-environment happy-dom
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Integration } from '../types';
import { IntegrationList, IntegrationListHeader } from './IntegrationList';

const integration = (name: string): Integration => ({
    active: true,
    name,
    provider: name.toLowerCase(),
    type: 'hris',
    version: '1.0.0',
    authentication_config_key: 'default',
    environment: 'production',
    integration_id: `${name.toLowerCase()}-id`,
    logo_url: '',
});

const integrations = [integration('Workday'), integration('BambooHR')];

// The host page scrolls too, so a walk that overshot the card body would show up on it.
let hostPage: HTMLDivElement;
let cardBody: HTMLDivElement;
let root: Root;

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    hostPage = document.createElement('div');
    hostPage.style.overflowY = 'scroll';
    cardBody = document.createElement('div');
    cardBody.style.overflowY = 'auto';
    hostPage.appendChild(cardBody);
    document.body.appendChild(hostPage);
    root = createRoot(cardBody);
});

afterEach(() => {
    act(() => root.unmount());
    hostPage.remove();
});

const mount = (props: {
    initialScrollTop?: number;
    onScrollTopChange?: (scrollTop: number | undefined) => void;
    onSelect?: (integration: Integration) => void;
}) =>
    act(() =>
        root.render(
            <IntegrationList
                integrations={integrations}
                onSelect={props.onSelect ?? vi.fn()}
                selectedCategory={null}
                search=""
                initialScrollTop={props.initialScrollTop}
                onScrollTopChange={props.onScrollTopChange}
            />,
        ),
    );

describe('IntegrationList scroll offset', () => {
    it('puts the card body back where it was on Back, then forgets the offset', () => {
        const onScrollTopChange = vi.fn();

        mount({ initialScrollTop: 300, onScrollTopChange });

        expect(cardBody.scrollTop).toBe(300);
        expect(hostPage.scrollTop).toBe(0);
        expect(onScrollTopChange).toHaveBeenCalledExactlyOnceWith(undefined);
    });

    it('restores an offset of zero over the one the connector form left behind', () => {
        cardBody.scrollTop = 500;

        mount({ initialScrollTop: 0 });

        expect(cardBody.scrollTop).toBe(0);
    });

    it('leaves the scroll alone when nothing was saved', () => {
        cardBody.scrollTop = 120;
        hostPage.scrollTop = 80;
        const onScrollTopChange = vi.fn();

        mount({ onScrollTopChange });

        expect(cardBody.scrollTop).toBe(120);
        expect(hostPage.scrollTop).toBe(80);
        expect(onScrollTopChange).not.toHaveBeenCalled();
    });

    it('saves the card body offset when a connector is picked', () => {
        const onScrollTopChange = vi.fn();
        const onSelect = vi.fn();
        mount({ onScrollTopChange, onSelect });
        cardBody.scrollTop = 240;

        const row = Array.from(cardBody.querySelectorAll('button')).find((button) =>
            button.textContent?.includes('BambooHR'),
        );
        act(() => row?.click());

        expect(onScrollTopChange).toHaveBeenCalledExactlyOnceWith(240);
        expect(onSelect).toHaveBeenCalledWith(integrations[1]);
    });
});

describe('IntegrationListHeader pill row', () => {
    it('brings the kept category pill into view when the header mounts again', () => {
        const categories = ['Alpha', 'Bravo', 'Charlie'].map((name, index) => ({
            ...integration(name),
            type: ['crm', 'ats', 'scheduling'][index],
        }));
        // Only the last pill sits past the right edge of the row.
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
            this: HTMLElement,
        ) {
            const right = this.textContent === 'SCHEDULING' ? 460 : 300;
            return { right } as DOMRect;
        });

        act(() =>
            root.render(
                <IntegrationListHeader
                    integrations={categories}
                    selectedCategory="scheduling"
                    onCategoryChange={vi.fn()}
                    search=""
                    onSearchChange={vi.fn()}
                />,
            ),
        );

        const row = cardBody.querySelector<HTMLDivElement>('.hide-scrollbar');
        expect(row?.scrollLeft).toBe(167);
        vi.restoreAllMocks();
    });
});
