// @vitest-environment happy-dom
import { act, useState } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntegrationPicker } from './IntegrationPicker';
import type { Integration } from './types';

const integration = (name: string, type: string): Integration => ({
    active: true,
    name,
    provider: name.toLowerCase(),
    type,
    version: '1.0.0',
    authentication_config_key: 'default',
    environment: 'production',
    integration_id: `${name.toLowerCase()}-id`,
    logo_url: '',
});

const integrations = [
    integration('Workday', 'hris'),
    integration('BambooHR', 'hris'),
    integration('Figma', 'design'),
];

// Only the list and the Back buttons are under test, so the data and connection hook is stubbed
// with the state the picker reads from it.
vi.mock('./hooks/useIntegrationPicker', () => ({
    useIntegrationPicker: () => {
        const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
        return {
            hubData: { integrations },
            accountData: null,
            connectorData: null,
            selectedIntegration,
            profiles: [],
            fields: [],
            notices: [],
            guide: undefined,
            connectionState: { loading: false, success: false, timedOut: false },
            isLoading: false,
            hasError: false,
            isFormValid: false,
            loadError: null,
            retryLoad: vi.fn(),
            setSelectedIntegration,
            selectProfile: vi.fn(),
            setFormData: vi.fn(),
            setIsFormValid: vi.fn(),
            handleConnect: vi.fn(),
            handleCancelOAuth: vi.fn(),
            resetConnectionState: vi.fn(),
            editingSecrets: false,
            setEditingSecrets: vi.fn(),
        };
    },
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() =>
        root.render(<IntegrationPicker token="t" baseUrl="http://hub.test" height="600px" />),
    );
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const buttons = () => Array.from(container.querySelectorAll('button'));
const button = (text: string) => {
    const found = buttons().find((element) => element.textContent?.trim() === text);
    if (!found) throw new Error(`no button "${text}"`);
    return found;
};
const row = (name: string) =>
    buttons().find(
        (element) => element.textContent?.includes(name) && element.textContent !== name,
    );
const searchInput = () => container.querySelector<HTMLInputElement>('input[name="search"]');

const typeSearch = (value: string) => {
    const input = searchInput();
    if (!input) throw new Error('no search input');
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    act(() => {
        setValue?.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
};

describe('IntegrationPicker Back', () => {
    it('returns to the list with the category filter and search still applied', () => {
        act(() => button('HRIS').click());
        typeSearch('w');
        expect(row('Figma')).toBeUndefined();
        expect(row('BambooHR')).toBeUndefined();

        act(() => row('Workday')?.click());
        expect(row('Workday')).toBeUndefined();

        act(() => button('Back').click());

        expect(searchInput()?.value).toBe('w');
        expect(row('Workday')).toBeDefined();
        expect(row('BambooHR')).toBeUndefined();
        typeSearch('');
        expect(row('BambooHR')).toBeDefined();
        expect(row('Figma')).toBeUndefined();
    });
});
