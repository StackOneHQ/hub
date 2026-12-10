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
}: {
    fields?: ConnectorConfigField[];
    requirements?: SupportRequirements | null;
}) => {
    act(() => {
        root.render(
            <IntegrationFormView
                fields={fields}
                requirements={requirements}
                onChange={vi.fn()}
                integrationName="Microsoft Entra"
                connectorKey="microsoftentra"
            />,
        );
    });
};

describe('IntegrationFormView auth requirements callout', () => {
    it('renders the config requirement callout above fields and hides setup requirement', () => {
        renderFormView({
            requirements: {
                setup: ENTRA_SETUP_ROLE,
                config: ENTRA_CONFIG_ROLE,
            },
        });

        expect(container.querySelector('.alert-lead strong')?.textContent).toBe(
            'Account linking requires:',
        );
        expect(container.querySelector('.md-paragraph')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);
        expect(container.querySelector('[name="subdomain"]')).not.toBeNull();
    });

    it('renders the config requirement callout on fieldless OAuth views', () => {
        renderFormView({
            fields: [],
            requirements: {
                setup: ENTRA_SETUP_ROLE,
                config: ENTRA_SETUP_ROLE,
            },
        });

        expect(ENTRA_SETUP_ROLE.length).toBe(47);
        expect(container.querySelector('.alert-lead strong')?.textContent).toBe(
            'Account linking requires:',
        );
        expect(container.querySelector('.md-paragraph')?.textContent).toBe(ENTRA_SETUP_ROLE);
        expect(container.textContent).toContain('Press "Connect" below to authenticate');
    });

    it('trims whitespace and omits callout when missing, empty, or setup-only', () => {
        renderFormView({ requirements: { config: '  Okta admin  ' } });
        expect(container.querySelector('.md-paragraph')?.textContent).toBe('Okta admin');

        renderFormView({ requirements: undefined });
        expect(container.querySelector('.alert-lead')).toBeNull();

        renderFormView({ requirements: { config: '   ', setup: ENTRA_SETUP_ROLE } });
        expect(container.querySelector('.alert-lead')).toBeNull();
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);
    });

    it('updates dynamically when requirements prop changes', () => {
        renderFormView({ requirements: { config: 'Okta admin' } });
        expect(container.querySelector('.md-paragraph')?.textContent).toBe('Okta admin');

        renderFormView({ requirements: { config: ENTRA_CONFIG_ROLE } });
        expect(container.querySelector('.md-paragraph')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain('Okta admin');

        renderFormView({ requirements: undefined });
        expect(container.querySelector('.alert-lead')).toBeNull();
    });
});
