import { Alert, Card } from '@stackone/malachite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getListedCategory } from './components/IntegrationList';
import { IntegrationPickerContent } from './components/IntegrationPickerContent';
import { IntegrationPickerTitle } from './components/IntegrationPickerTitle';
import CardFooter from './components/cardFooter';
import SuccessCardFooter from './components/successCardFooter';
import { useIntegrationPicker } from './hooks/useIntegrationPicker';

interface IntegrationPickerProps {
    token: string;
    baseUrl: string;
    height: string;
    accountId?: string;
    dashboardUrl?: string;
    onSuccess?: (account: { id: string; provider: string }) => void;
    onClose?: () => void;
    showFooterLinks?: boolean;
    onCloseLabel?: string;
    closable?: boolean;
    showConnectionGuideLink?: boolean;
    debug?: boolean;
}

export const IntegrationPicker: React.FC<IntegrationPickerProps> = ({
    token,
    baseUrl,
    height,
    accountId,
    onSuccess,
    onClose,
    dashboardUrl,
    showFooterLinks = true,
    onCloseLabel,
    closable,
    showConnectionGuideLink,
    debug,
}) => {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [search, setSearch] = useState<string>('');
    const [listScrollTop, setListScrollTop] = useState<number>();

    const {
        // Data
        hubData,
        accountData,
        connectorData,
        selectedIntegration,
        profiles,
        fields,
        notices,
        guide,
        linkedAtSignIn,
        isOAuthFlow,

        // State
        connectionState,
        isLoading,
        hasError,
        isFormValid,

        // Errors
        loadError,

        // Actions
        retryLoad,
        setSelectedIntegration,
        selectProfile,
        setFormData,
        setIsFormValid,
        handleConnect,
        handleCancelOAuth,
        resetConnectionState,
        editingSecrets,
        setEditingSecrets,
    } = useIntegrationPicker({
        token,
        baseUrl,
        accountId,
        onSuccess,
        dashboardUrl,
        debug,
    });

    const handleValidationChange = useCallback(
        (isValid: boolean) => {
            setIsFormValid(isValid);
        },
        [setIsFormValid],
    );

    const hasOnlyOneIntegration = useMemo(() => {
        if (!hubData) return false;
        const activeIntegrations = hubData.integrations.filter((integration) => integration.active);
        return activeIntegrations.length === 1;
    }, [hubData]);

    const listedCategory = useMemo(
        () => getListedCategory(selectedCategory, hubData?.integrations ?? []),
        [selectedCategory, hubData],
    );

    // Cleared, not only hidden, or a refresh that brings the category back would reapply it.
    useEffect(() => {
        if (hubData && selectedCategory !== listedCategory) setSelectedCategory(null);
    }, [hubData, selectedCategory, listedCategory]);

    // Only the close in the header: nothing loaded yet, or nothing could be, and no connector
    // header to stand in. A load that follows a change of account still has the old connector
    // cached, so loading is decided first.
    const connectorHeader = !isLoading && connectorData?.config != null;
    const loneClose = Boolean(closable) && !connectorHeader && (isLoading || hasError);

    const onBack = () => {
        setSelectedIntegration(null);
        resetConnectionState();
    };

    return (
        <Card
            glassFooter
            footer={
                connectionState.success ? (
                    <SuccessCardFooter
                        onClose={onClose}
                        showFooterLinks={showFooterLinks}
                        onCloseLabel={onCloseLabel}
                    />
                ) : (
                    <CardFooter
                        selectedIntegration={selectedIntegration}
                        showActions={
                            !isLoading && !connectionState.loading && !connectionState.success
                        }
                        onBack={accountData || hasOnlyOneIntegration ? undefined : onBack}
                        onNext={linkedAtSignIn ? undefined : handleConnect}
                        isFormValid={isFormValid}
                        showFooterLinks={showFooterLinks}
                    />
                )
            }
            title={
                connectionState.loading ||
                connectionState.success ||
                (isLoading && !closable) ? null : (
                    <IntegrationPickerTitle
                        accountData={accountData}
                        onBack={onBack}
                        onClose={closable ? onClose : undefined}
                        guide={guide}
                        showConnectionGuideLink={showConnectionGuideLink}
                        isLoading={isLoading}
                        hasError={hasError}
                        hubData={hubData}
                        selectedCategory={listedCategory}
                        onCategoryChange={setSelectedCategory}
                        search={search}
                        onSearchChange={setSearch}
                        hideBackButton={
                            connectionState.loading ||
                            connectionState.success ||
                            hasOnlyOneIntegration
                        }
                        connectorData={connectorData?.config ?? null}
                        profiles={profiles}
                        selectedProfileId={selectedIntegration?.integration_id}
                        onProfileChange={selectProfile}
                    />
                )
            }
            height={height}
            padding="0"
            headerConfig={
                selectedIntegration && !loneClose
                    ? undefined
                    : {
                          padding: '0',
                      }
            }
        >
            {connectionState.timedOut && (
                <Alert type="warning" message="Connection timed out. Please try again." hasMargin />
            )}
            <IntegrationPickerContent
                isLoading={isLoading}
                hasError={hasError}
                connectionState={connectionState}
                selectedIntegration={selectedIntegration}
                connectorData={connectorData?.config ?? null}
                hubData={hubData ?? null}
                fields={fields}
                notices={notices}
                requirements={guide?.requirements}
                guideUrl={showConnectionGuideLink === false ? undefined : guide?.supportLink}
                linkedAtSignIn={linkedAtSignIn}
                isOAuthFlow={isOAuthFlow}
                loadError={loadError}
                onRetryLoad={retryLoad}
                onSelect={setSelectedIntegration}
                onChange={setFormData}
                onValidationChange={handleValidationChange}
                onCancelOAuth={handleCancelOAuth}
                selectedCategory={listedCategory}
                search={search}
                listScrollTop={listScrollTop}
                onListScrollTopChange={setListScrollTop}
                editingSecrets={editingSecrets}
                setEditingSecrets={setEditingSecrets}
            />
        </Card>
    );
};
