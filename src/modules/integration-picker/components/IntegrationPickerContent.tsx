import React from 'react';
import {
    AuthenticationNotice,
    ConnectorConfig,
    ConnectorConfigField,
    HubData,
    Integration,
    SupportRequirements,
} from '../types';
import { describeLoadError } from '../utils/requestErrors';
import { ErrorView } from './views/ErrorView';
import { IntegrationFormView } from './views/IntegrationFormView';
import { IntegrationListView } from './views/IntegrationListView';
import { LoadingView } from './views/LoadingView';
import { SuccessView } from './views/SuccessView';

interface IntegrationPickerContentProps {
    // State flags
    isLoading: boolean;
    hasError: boolean;
    connectionState: {
        loading: boolean;
        success: boolean;
        error?: {
            message: string;
            provider_response: string;
        };
    };

    // Data
    selectedIntegration: Integration | null;
    connectorData: ConnectorConfig | null;
    hubData: HubData | null;
    fields: ConnectorConfigField[];
    notices?: AuthenticationNotice[];
    requirements?: SupportRequirements | null;
    guideUrl?: string | null;
    linkedAtSignIn?: boolean;
    isOAuthFlow?: boolean;
    selectedCategory: string | null;
    search: string;
    listScrollTop: number | undefined;
    onListScrollTopChange: (scrollTop: number | undefined) => void;

    // Errors
    loadError: unknown;

    // Actions
    onRetryLoad: () => void;
    onSelect: (integration: Integration) => void;
    onChange: (data: Record<string, string>) => void;
    onValidationChange?: (isValid: boolean) => void;
    onCancelOAuth?: () => void;
    editingSecrets?: Set<string>;
    setEditingSecrets?: (updater: (prev: Set<string>) => Set<string>) => void;
}

export const IntegrationPickerContent: React.FC<IntegrationPickerContentProps> = ({
    isLoading,
    hasError,
    connectionState,
    selectedIntegration,
    connectorData,
    hubData,
    fields,
    notices,
    requirements,
    guideUrl,
    linkedAtSignIn,
    isOAuthFlow,
    selectedCategory,
    search,
    listScrollTop,
    onListScrollTopChange,
    loadError,
    onRetryLoad,
    onSelect,
    onChange,
    onValidationChange,
    onCancelOAuth,
    editingSecrets,
    setEditingSecrets,
}) => {
    // Loading states
    if (isLoading) {
        return (
            <LoadingView
                title="Loading connector data"
                description="Please wait, this may take a moment."
            />
        );
    }

    if (connectionState.loading && selectedIntegration) {
        return (
            <LoadingView
                title={`Connecting to ${connectorData?.name ?? selectedIntegration.name}`}
                description="Please wait, this may take a moment."
                onCancel={onCancelOAuth}
            />
        );
    }

    // Error states
    if (hasError) {
        const { title, message, retryable } = describeLoadError(loadError);
        return (
            <ErrorView
                title={title}
                message={message}
                onRetry={retryable ? onRetryLoad : undefined}
            />
        );
    }

    // Success state
    if (connectionState.success && selectedIntegration) {
        return <SuccessView integrationName={connectorData?.name ?? selectedIntegration.name} />;
    }

    // Integration selection flow
    if (!selectedIntegration) {
        if (!hubData?.integrations.length) {
            return <ErrorView message="No configured connectors available." />;
        }
        return (
            <IntegrationListView
                integrations={hubData.integrations}
                onSelect={onSelect}
                selectedCategory={selectedCategory}
                search={search}
                initialScrollTop={listScrollTop}
                onScrollTopChange={onListScrollTopChange}
            />
        );
    }

    // Form view (when integration is selected and connector data is available)
    if (connectorData) {
        return (
            <IntegrationFormView
                key={selectedIntegration?.integration_id}
                fields={fields}
                notices={notices}
                requirements={requirements}
                guideUrl={guideUrl}
                linkedAtSignIn={linkedAtSignIn}
                isOAuthFlow={isOAuthFlow}
                error={connectionState.error}
                onChange={onChange}
                onValidationChange={onValidationChange}
                integrationName={connectorData.name}
                connectorKey={connectorData.key}
                editingSecrets={editingSecrets}
                setEditingSecrets={setEditingSecrets}
            />
        );
    }

    // Fallback
    return null;
};
