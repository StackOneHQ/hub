import React from 'react';
import { AuthenticationNotice, ConnectorConfigField, SupportRequirements } from '../../types';
import { IntegrationForm } from '../IntegrationFields';

interface IntegrationFormViewProps {
    fields: ConnectorConfigField[];
    notices?: AuthenticationNotice[];
    requirements?: SupportRequirements | null;
    guideUrl?: string | null;
    linkedAtSignIn?: boolean;
    isOAuthFlow?: boolean;
    error?: {
        message: string;
        provider_response: string;
    };
    onChange: (data: Record<string, string>) => void;
    onValidationChange?: (isValid: boolean) => void;
    integrationName: string;
    connectorKey?: string;
    editingSecrets?: Set<string>;
    setEditingSecrets?: (updater: (prev: Set<string>) => Set<string>) => void;
}

export const IntegrationFormView: React.FC<IntegrationFormViewProps> = ({
    fields,
    notices,
    requirements,
    guideUrl,
    linkedAtSignIn,
    isOAuthFlow,
    error,
    onChange,
    onValidationChange,
    integrationName,
    connectorKey,
    editingSecrets,
    setEditingSecrets,
}) => {
    return (
        <IntegrationForm
            fields={fields}
            notices={notices}
            requirements={requirements}
            guideUrl={guideUrl}
            linkedAtSignIn={linkedAtSignIn}
            isOAuthFlow={isOAuthFlow}
            error={error}
            onChange={onChange}
            onValidationChange={onValidationChange}
            integrationName={integrationName}
            connectorKey={connectorKey}
            editingSecrets={editingSecrets}
            setEditingSecrets={setEditingSecrets}
        />
    );
};
