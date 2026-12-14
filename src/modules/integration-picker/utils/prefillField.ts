import type { AccountData, ConnectorConfigField } from '../types';
import { isSecretField } from './credentialsPayload';

const EXTERNAL_TRIGGER_TOKEN_KEY = 'external-trigger-token';

const userCanEdit = (field: ConnectorConfigField) =>
    field.readOnly !== true && field.computed !== true && field.display !== false;

/**
 * A stored 0 or empty value is the account's own value, so it wins over the connector default.
 * The exception is a required field the user cannot see or edit: an empty one would fail
 * validation with no way to fix it, so it keeps the default.
 */
const storedOrDefault = (
    field: ConnectorConfigField,
    storedValue: AccountData['setupInformation'][string] | undefined,
): ConnectorConfigField['value'] => {
    if (storedValue === undefined || storedValue === null) {
        return field.value;
    }
    if (storedValue === '' && field.required && !userCanEdit(field)) {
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
