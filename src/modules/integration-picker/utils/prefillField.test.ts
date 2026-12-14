import { describe, expect, it } from 'vitest';
import type { AccountData, ConnectorConfigField } from '../types';
import { prefillField } from './prefillField';

const field = (overrides: Partial<ConnectorConfigField> = {}): ConnectorConfigField => ({
    key: 'region',
    label: 'Region',
    type: 'text',
    required: false,
    readOnly: false,
    secret: false,
    placeholder: '',
    value: 'eu',
    ...overrides,
});

const account = (
    setupInformation: AccountData['setupInformation'],
    secrets?: Record<string, string>,
): AccountData => ({
    secureId: 'acc-1',
    provider: 'workday',
    setupInformation,
    secrets,
    version: '1.0.0',
    integrationId: 'workday-id',
});

const prefilled = (f: ConnectorConfigField, a?: AccountData) => prefillField(f, a, 'trigger').value;

describe('prefillField', () => {
    it('shows a stored 0 instead of the connector default', () => {
        expect(prefilled(field({ key: 'page_size', value: 100 }), account({ page_size: 0 }))).toBe(
            0,
        );
    });

    it('shows a stored empty value instead of the connector default', () => {
        expect(prefilled(field(), account({ region: '' }))).toBe('');
    });

    it('shows a stored empty value on a required field, so the user is asked to fill it', () => {
        expect(prefilled(field({ required: true }), account({ region: '' }))).toBe('');
    });

    it('shows a stored value', () => {
        expect(prefilled(field(), account({ region: 'us' }))).toBe('us');
    });

    it('shows the connector default when nothing is stored, or null is', () => {
        expect(prefilled(field(), account({}))).toBe('eu');
        expect(prefilled(field(), account({ region: null }))).toBe('eu');
    });

    it('shows the connector default on a new account', () => {
        expect(prefilled(field())).toBe('eu');
    });

    it.each([
        ['read-only', { readOnly: true }],
        ['computed', { computed: true }],
        ['hidden', { display: false }],
    ])(
        'keeps the connector default over a stored empty value on a required %s field',
        (_kind, overrides) => {
            expect(
                prefilled(field({ ...overrides, required: true }), account({ region: '' })),
            ).toBe('eu');
        },
    );

    it.each([
        ['read-only', { readOnly: true }],
        ['computed', { computed: true }],
        ['hidden', { display: false }],
    ])('shows a stored empty value on an optional %s field', (_kind, overrides) => {
        expect(prefilled(field(overrides), account({ region: '' }))).toBe('');
    });

    it('shows a stored 0 on a read-only field', () => {
        expect(
            prefilled(field({ key: 'port', readOnly: true, value: 443 }), account({ port: 0 })),
        ).toBe(0);
    });

    it('shows the stored secret, or nothing, and never the connector default', () => {
        const secret = field({ key: 'api_key', secret: true, value: 'default' });
        expect(prefilled(secret, account({}, { api_key: '__secretvalue:**redacted**abc' }))).toBe(
            '__secretvalue:**redacted**abc',
        );
        expect(prefilled(secret, account({ api_key: 'stored' }))).toBe('');
    });

    it('shows the hub external trigger token', () => {
        expect(prefilled(field({ key: 'external-trigger-token' }), account({}))).toBe('trigger');
    });
});
