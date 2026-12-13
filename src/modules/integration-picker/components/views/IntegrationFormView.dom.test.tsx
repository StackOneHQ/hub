// @vitest-environment happy-dom
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConnectorConfigField, SupportRequirements } from '../../types';
import { IntegrationFormView } from './IntegrationFormView';

const ENTRA_SETUP_ROLE = 'Microsoft Entra Cloud Application Administrator';
const ENTRA_CONFIG_ROLE = 'Microsoft Entra Privileged Role Administrator';

const sampleField: ConnectorConfigField = {
    key: 'subdomain',
    label: 'Subdomain',
    type: 'text',
    required: false,
    readOnly: false,
    secret: false,
    placeholder: '',
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const renderFormView = ({
    fields = [sampleField],
    requirements,
    guideUrl,
    linkedAtSignIn,
    integrationName = 'Microsoft Entra',
}: {
    fields?: ConnectorConfigField[];
    requirements?: SupportRequirements | null;
    guideUrl?: string | null;
    linkedAtSignIn?: boolean;
    integrationName?: string;
}) => {
    act(() => {
        root.render(
            <IntegrationFormView
                fields={fields}
                requirements={requirements}
                guideUrl={guideUrl}
                linkedAtSignIn={linkedAtSignIn}
                onChange={vi.fn()}
                integrationName={integrationName}
                connectorKey="microsoftentra"
            />,
        );
    });
};

const helpButton = () =>
    container.querySelector<HTMLButtonElement>('button[aria-label="About role requirements"]');

const popover = (): HTMLElement | null => {
    const hosts = document.body.querySelectorAll('[data-malachite-overlay="popover"]');
    for (const host of Array.from(hosts)) {
        const dialog = host.shadowRoot?.querySelector<HTMLElement>('[role="dialog"]');
        if (dialog) {
            return dialog;
        }
    }
    return document.body.querySelector<HTMLElement>('[role="dialog"]');
};

describe('IntegrationFormView auth requirements callout', () => {
    it('renders the neutral config requirement chip above fields and hides setup requirement', () => {
        renderFormView({
            requirements: {
                setup: ENTRA_SETUP_ROLE,
                config: ENTRA_CONFIG_ROLE,
            },
            guideUrl: 'https://docs.stackone.com/connectors/microsoftentra',
        });

        expect(container.querySelector('.alert-info')).toBeNull();
        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);
        expect(container.querySelector('[name="subdomain"]')).not.toBeNull();

        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Enter the fields below, then sign in to approve access.',
        );
        expect(popover()?.querySelector('a.s1-req-guide-link')?.getAttribute('href')).toBe(
            'https://docs.stackone.com/connectors/microsoftentra',
        );
    });

    it('renders the config requirement chip on fieldless OAuth views with popup handoff copy', () => {
        renderFormView({
            fields: [],
            integrationName: 'Google Workspace',
            requirements: {
                setup: ENTRA_SETUP_ROLE,
                config: ENTRA_SETUP_ROLE,
            },
        });

        expect(ENTRA_SETUP_ROLE.length).toBe(47);
        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_SETUP_ROLE);
        expect(container.textContent).toContain('Press "Connect" below to authenticate');

        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Sign in to Google Workspace and approve permissions in a popup.',
        );
    });

    it('omits auth requirements callout when linkedAtSignIn is true even if requirements.config is set', () => {
        renderFormView({
            fields: [],
            linkedAtSignIn: true,
            requirements: {
                config: ENTRA_CONFIG_ROLE,
            },
        });
        expect(container.querySelector('.s1-req-chip')).toBeNull();
        expect(container.textContent).not.toContain(ENTRA_CONFIG_ROLE);

        renderFormView({
            fields: [sampleField],
            linkedAtSignIn: true,
            requirements: {
                config: ENTRA_CONFIG_ROLE,
            },
        });
        expect(container.querySelector('.s1-req-chip')).toBeNull();
        expect(container.textContent).not.toContain(ENTRA_CONFIG_ROLE);
    });

    it('trims whitespace and omits callout when missing, empty, or setup-only', () => {
        renderFormView({ requirements: { config: '  Okta admin  ' } });
        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Okta admin');

        renderFormView({ requirements: undefined });
        expect(container.querySelector('.s1-req-chip')).toBeNull();

        renderFormView({ requirements: { config: '   ', setup: ENTRA_SETUP_ROLE } });
        expect(container.querySelector('.s1-req-chip')).toBeNull();
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);
    });

    it('updates dynamically when requirements prop changes', () => {
        renderFormView({ requirements: { config: 'Okta admin' } });
        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Okta admin');

        act(() => helpButton()?.click());
        expect(popover()).not.toBeNull();

        renderFormView({ requirements: { config: ENTRA_CONFIG_ROLE } });
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain('Okta admin');
        expect(popover()).toBeNull();

        renderFormView({ requirements: undefined });
        expect(container.querySelector('.s1-req-chip')).toBeNull();
    });
});
