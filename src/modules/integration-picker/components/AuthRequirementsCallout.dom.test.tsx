// @vitest-environment happy-dom
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SupportRequirements } from '../types';
import { AuthRequirementsCallout } from './AuthRequirementsCallout';

const ENTRA_SETUP_ROLE = 'Microsoft Entra Cloud Application Administrator';
const ENTRA_CONFIG_ROLE = 'Microsoft Entra Privileged Role Administrator';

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

const renderCallout = (requirements?: SupportRequirements | null) => {
    act(() => {
        root.render(<AuthRequirementsCallout requirements={requirements} />);
    });
};

describe('AuthRequirementsCallout', () => {
    it('renders the account linking callout when requirements.config is present', () => {
        renderCallout({ config: 'Okta admin' });

        expect(container.querySelector('.alert-info')).not.toBeNull();
        expect(container.querySelector('.alert-lead strong')?.textContent).toBe(
            'Account linking requires:',
        );
        expect(container.querySelector('.md-paragraph')?.textContent).toBe('Okta admin');
    });

    it('renders long 47-character role names cleanly without truncation', () => {
        expect(ENTRA_SETUP_ROLE.length).toBe(47);
        renderCallout({ config: ENTRA_SETUP_ROLE });

        const message = container.querySelector('.md-paragraph');
        expect(message?.textContent).toBe(ENTRA_SETUP_ROLE);
        expect(container.textContent).toContain(ENTRA_SETUP_ROLE);
    });

    it('trims surrounding whitespace around requirements.config', () => {
        renderCallout({ config: '  Google Workspace admin  \n' });

        const message = container.querySelector('.md-paragraph');
        expect(message?.textContent).toBe('Google Workspace admin');
        expect(container.querySelector('.alert-lead')?.textContent).toBe(
            'Account linking requires: Google Workspace admin',
        );
    });

    it('surfaces only requirements.config and never requirements.setup', () => {
        renderCallout({
            setup: ENTRA_SETUP_ROLE,
            config: ENTRA_CONFIG_ROLE,
        });

        expect(container.querySelector('.alert-lead strong')?.textContent).toBe(
            'Account linking requires:',
        );
        expect(container.querySelector('.md-paragraph')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain('Profile setup requires:');
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);
    });

    it('renders nothing when requirements is missing, null, or empty', () => {
        renderCallout(undefined);
        expect(container.firstChild).toBeNull();

        renderCallout(null);
        expect(container.firstChild).toBeNull();

        renderCallout({});
        expect(container.firstChild).toBeNull();
    });

    it('renders nothing when requirements.config is empty or whitespace-only', () => {
        renderCallout({ config: '' });
        expect(container.firstChild).toBeNull();

        renderCallout({ config: '   \t\n  ' });
        expect(container.firstChild).toBeNull();

        renderCallout({ config: null });
        expect(container.firstChild).toBeNull();
    });

    it('renders nothing when only requirements.setup is set', () => {
        renderCallout({ setup: ENTRA_SETUP_ROLE });

        expect(container.firstChild).toBeNull();
    });
});
