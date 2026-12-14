import type { AccountData, ConnectorConfigField } from '../types';

const EXTERNAL_TRIGGER_TOKEN_KEY = 'external-trigger-token';

const isSecretField = (field: ConnectorConfigField) =>
    field.secret !== false || field.type === 'password';

const userCanEdit = (field: ConnectorConfigField) =>
    field.readOnly !== true && field.computed !== true && field.display !== false;

/**
 * A stored 0 or empty value is the account's own value, so it wins over the connector default.
 * Only a field the user can see and edit shows a stored empty value: a read-only one would fail
 * its forced `required` check with no way to fix it, and a hidden one never showed it anyway.
 */
const storedOrDefault = (
    field: ConnectorConfigField,
    storedValue: AccountData['setupInformation'][string] | undefined,
): ConnectorConfigField['value'] => {
    if (storedValue === undefined || storedValue === null) {
        return field.value;
    }
    if (storedValue === '' && !userCanEdit(field)) {
        return field.value;
    }
    return storedValue;
};

export const prefillField = (
    field: ConnectorConfigField,
    account: AccountData | undefined,
    externalTriggerToken: string | undefined,
): ConnectorConfigField => {
    if (field.key === EXTERNAL_TRIGGER_TOKEN_KEY) {
        return { ...field, value: externalTriggerToken };
    }

    if (account && isSecretField(field)) {
        return { ...field, value: account.secrets?.[field.key] || '' };
    }

    return { ...field, value: storedOrDefault(field, account?.setupInformation?.[field.key]) };
};
