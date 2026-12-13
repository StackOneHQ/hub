import { zodResolver } from '@hookform/resolvers/zod';
import {
    Alert,
    CodeBlock,
    Dropdown,
    Flex,
    FlexAlign,
    FlexDirection,
    FlexGapSize,
    FlexJustify,
    Form,
    Input,
    Padded,
    Spacer,
    TextArea,
    Typography,
} from '@stackone/malachite';
import { useEffect, useMemo } from 'react';
import { FieldErrors, UseFormSetValue } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import useDeepCompareEffect from 'use-deep-compare-effect';
import { AuthenticationNotice, ConnectorConfigField, SupportRequirements } from '../types';
import { shownFieldValue } from '../utils/credentialsPayload';
import { partitionNotices } from '../utils/partitionNotices';
import { formatSecretPlaceholder, isSecretPlaceholder } from '../utils/secretPlaceholder';
import {
    createFormSchema,
    createValidationFailureRecorder,
    failsFieldRule,
    resolveFieldRules,
} from '../utils/zodSchema';
import { AuthRequirementsCallout, trimmedConfigRequirement } from './AuthRequirementsCallout';

const isInputField = (type: string | undefined): type is 'text' | 'number' | 'password' => {
    return type === 'text' || type === 'number' || type === 'password';
};

interface FieldRendererProps {
    field: ConnectorConfigField;
    errors: FieldErrors;
    setValue: UseFormSetValue<Record<string, unknown>>;
    onLeave?: () => void;
    editingSecrets?: Set<string>;
    setEditingSecrets?: (updater: (prev: Set<string>) => Set<string>) => void;
}

const FieldRenderer: React.FC<FieldRendererProps> = ({
    field,
    errors,
    setValue,
    onLeave,
    editingSecrets,
    setEditingSecrets,
}) => {
    const key = typeof field.key === 'object' ? JSON.stringify(field.key) : String(field.key);

    const errorMessage = errors[key] && (
        <Typography.Text
            color="error"
            style={{
                marginTop: '4px',
                fontSize: '12px',
            }}
        >
            {errors[key]?.message as string}
        </Typography.Text>
    );

    if (isInputField(field.type)) {
        const isReadOnly = field.readOnly;
        const fieldValue = field.value?.toString();

        const isSecret =
            field.key !== 'external-trigger-token' &&
            (field.secret !== false || field.type === 'password');

        const showCopyButton = isReadOnly && fieldValue && !isSecret;
        const isBeingEdited = editingSecrets?.has(key) ?? false;
        const isPlaceholder = isSecret && isSecretPlaceholder(fieldValue) && !isBeingEdited;

        if (isPlaceholder) {
            return (
                <>
                    <Input
                        name={`${key}-display`}
                        label={field.label}
                        placeholder={field.placeholder}
                        type="text"
                        required={field.required}
                        disabled={true}
                        readOnly={true}
                        defaultValue={fieldValue ? formatSecretPlaceholder(fieldValue) : ''}
                        description={field.guide?.description ?? field.description}
                        tooltip={field.guide?.tooltip ?? field.tooltip}
                        showCopyButton={false}
                        buttons={
                            setEditingSecrets
                                ? [
                                      {
                                          label: 'Edit',
                                          variant: 'filled',
                                          size: 'xsmall',
                                          onClick: () => {
                                              setEditingSecrets((prev) => new Set(prev).add(key));
                                              setValue(key, '', {
                                                  shouldValidate: true,
                                                  shouldDirty: true,
                                              });
                                          },
                                      },
                                  ]
                                : undefined
                        }
                    />
                    {errorMessage}
                </>
            );
        }

        const inputDisabled = isSecret ? false : field.readOnly || false;
        const inputOnCopyClick = isSecret
            ? undefined
            : showCopyButton
              ? () => {
                    // Copy functionality is handled in the Input component
                }
              : undefined;

        return (
            <>
                <Input
                    key={`${key}-${isBeingEdited ? 'editing' : 'view'}`}
                    name={key}
                    required={isReadOnly ? true : field.required}
                    placeholder={field.placeholder}
                    disabled={inputDisabled}
                    readOnly={field.readOnly}
                    label={field.label}
                    tooltip={field.guide?.tooltip ?? field.tooltip}
                    description={field.guide?.description ?? field.description}
                    type={field.type}
                    error={!!errors[key]}
                    onChange={(value: string) =>
                        setValue(key, value, {
                            shouldValidate: true,
                        })
                    }
                    onBlur={onLeave}
                    defaultValue={isSecret && isBeingEdited ? '' : fieldValue}
                    showPasswordToggle={false}
                    onCopyClick={inputOnCopyClick}
                />
                {errorMessage}
            </>
        );
    }

    if (field.type === 'text_area') {
        return (
            <>
                <TextArea
                    name={key}
                    required={field.required}
                    placeholder={field.placeholder}
                    disabled={field.readOnly}
                    label={field.label}
                    tooltip={field.guide?.tooltip ?? field.tooltip}
                    description={field.guide?.description ?? field.description}
                    error={!!errors[key]}
                    onChange={(value: string) =>
                        setValue(key, value, {
                            shouldValidate: true,
                        })
                    }
                    onBlur={onLeave}
                    defaultValue={field.value?.toString() || ''}
                />
                {errorMessage}
            </>
        );
    }

    if (field.type === 'select') {
        return (
            <>
                <Dropdown
                    defaultValue={field.value?.toString() || ''}
                    disabled={field.readOnly}
                    items={
                        field.options?.map((option) => ({
                            id: option.value,
                            label: option.label,
                        })) ?? []
                    }
                    onItemSelected={(value) =>
                        setValue(key, value ?? '', {
                            shouldValidate: true,
                        })
                    }
                    name={key}
                    label={field.label}
                    placeholder={field.placeholder}
                    tooltip={field.guide?.tooltip ?? field.tooltip}
                    description={field.guide?.description ?? field.description}
                    required={field.required}
                    error={!!errors[key]}
                />
                {errorMessage}
            </>
        );
    }

    return null;
};

const ErrorBlock = ({ error }: { error?: { message: string; provider_response: string } }) => {
    if (!error) {
        return null;
    }
    try {
        return <CodeBlock json={JSON.parse(error.provider_response)} />;
    } catch (_e) {
        if (error?.provider_response && error?.provider_response.length > 0) {
            return <CodeBlock code={error?.provider_response} />;
        }
        return null;
    }
};
interface IntegrationFieldsProps {
    fields: Array<ConnectorConfigField>;
    notices?: Array<AuthenticationNotice>;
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

const NoFieldsView: React.FC<{
    integrationName: string;
    error?: { message: string; provider_response: string };
    notices?: AuthenticationNotice[];
    requirements?: SupportRequirements | null;
    guideUrl?: string | null;
    linkedAtSignIn?: boolean;
    isOAuthFlow?: boolean;
}> = ({
    integrationName,
    error,
    notices = [],
    requirements,
    guideUrl,
    linkedAtSignIn,
    isOAuthFlow = true,
}) => {
    const hasConfigRequirement = !linkedAtSignIn && trimmedConfigRequirement(requirements) !== '';

    // No fields for a notice to sit above or below, so position is irrelevant here —
    // render every notice together rather than orphaning bottom ones under the card.
    return (
        <Padded vertical="large" horizontal="medium" overflow="auto" fullHeight>
            {(error || hasConfigRequirement || notices.length > 0) && (
                <Spacer direction="vertical" size={8} align="stretch" fullWidth>
                    {error && (
                        <Alert
                            type="error"
                            message={error.provider_response?.trim() || error.message}
                            hasMargin={false}
                        >
                            <ErrorBlock error={error} />
                        </Alert>
                    )}
                    {!linkedAtSignIn && (
                        <AuthRequirementsCallout
                            requirements={requirements}
                            integrationName={integrationName}
                            hasFields={false}
                            guideUrl={guideUrl}
                            isOAuthFlow={isOAuthFlow}
                        />
                    )}
                    {notices.map((n) => (
                        <Alert
                            key={n.key}
                            type={n.type}
                            message={n.description}
                            hasMargin={false}
                        />
                    ))}
                </Spacer>
            )}
            {!linkedAtSignIn && (
                <Flex
                    direction={FlexDirection.Vertical}
                    gapSize={FlexGapSize.Small}
                    fullHeight
                    justify={FlexJustify.Center}
                    align={FlexAlign.Center}
                >
                    <Spacer direction="vertical" size={8} fullWidth>
                        <Typography.Text size="small" fontWeight={'semi-bold'}>
                            Press "Connect" below to authenticate
                        </Typography.Text>
                        <Typography.Text size="small" color="secondary">
                            An authentication window for {integrationName} will display,
                            <br />
                            please complete the necessary steps.
                        </Typography.Text>
                    </Spacer>
                </Flex>
            )}
        </Padded>
    );
};

export const IntegrationForm: React.FC<IntegrationFieldsProps> = ({
    fields,
    notices = [],
    requirements,
    guideUrl,
    linkedAtSignIn,
    isOAuthFlow = true,
    onChange,
    error,
    onValidationChange,
    integrationName,
    connectorKey,
    editingSecrets,
    setEditingSecrets,
}) => {
    const displayedFields = linkedAtSignIn ? [] : fields.filter((f) => f.display !== false);
    const fieldKeys = displayedFields.map((f) =>
        typeof f.key === 'object' ? JSON.stringify(f.key) : String(f.key),
    );
    const { noticesBefore, noticesAfter } = partitionNotices(notices, fieldKeys);

    // One recorder for the life of this form session (re-created only when the connector
    // changes), NOT per schema build — see createValidationFailureRecorder's lifetime note.
    const recordFailure = useMemo(
        () => createValidationFailureRecorder(connectorKey),
        [connectorKey],
    );
    const rules = useMemo(() => resolveFieldRules(fields), [fields]);
    const schema = useMemo(() => createFormSchema(fields, rules), [fields, rules]);

    const defaultValues = useMemo(() => {
        return Object.fromEntries(fields.map((field) => [field.key, shownFieldValue(field)]));
    }, [fields]);

    const { formState, watch, reset, setValue, getValues } = useForm({
        resolver: zodResolver(schema),
        mode: 'onTouched',
        defaultValues,
    });

    const { errors, isValid } = formState;

    useDeepCompareEffect(() => {
        reset(defaultValues);
    }, [defaultValues]);

    const formData = watch();

    useDeepCompareEffect(() => {
        onChange(formData as Record<string, string>);
    }, [formData]);

    useEffect(() => {
        onValidationChange?.(isValid);
    }, [isValid, onValidationChange]);

    // Recorded when the customer leaves a field holding a value that fails its rule, not
    // from validation: every keystroke validates (`shouldValidate`), so a partially typed
    // valid value (`a`, `ad`, … of an email) would otherwise count as a failure. Switching
    // tab or app mid-typing also blurs the field; the document has lost focus then, so skip.
    const recordIfFailing = (field: ConnectorConfigField) => {
        if (!document.hasFocus()) return;
        if (field.validation && failsFieldRule(field, rules, getValues(field.key))) {
            recordFailure(field, field.validation);
        }
    };

    if (displayedFields.length === 0) {
        return (
            <NoFieldsView
                integrationName={integrationName}
                error={error}
                notices={notices}
                requirements={requirements}
                guideUrl={guideUrl}
                linkedAtSignIn={linkedAtSignIn}
                isOAuthFlow={isOAuthFlow}
            />
        );
    }

    return (
        <Padded vertical="large" horizontal="medium" overflow="auto">
            <Spacer direction="vertical" size={8} align="stretch" fullWidth>
                {error && (
                    <Alert type="error" message={error.message} hasMargin={false}>
                        <ErrorBlock error={error} />
                    </Alert>
                )}
                <AuthRequirementsCallout
                    requirements={requirements}
                    integrationName={integrationName}
                    hasFields={true}
                    guideUrl={guideUrl}
                    isOAuthFlow={isOAuthFlow}
                />
                <Form>
                    {displayedFields.map((field) => {
                        const key =
                            typeof field.key === 'object'
                                ? JSON.stringify(field.key)
                                : String(field.key);
                        const hasNotices =
                            noticesBefore(key).length > 0 || noticesAfter(key).length > 0;
                        return (
                            <div
                                key={key}
                                style={{
                                    ...(hasNotices && {
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '8px',
                                    }),
                                    width: '100%',
                                }}
                            >
                                {noticesBefore(key).map((n) => (
                                    <Alert
                                        key={n.key}
                                        type={n.type}
                                        message={n.description}
                                        hasMargin={false}
                                    />
                                ))}
                                <FieldRenderer
                                    field={field}
                                    errors={errors}
                                    setValue={setValue}
                                    onLeave={() => recordIfFailing(field)}
                                    editingSecrets={editingSecrets}
                                    setEditingSecrets={setEditingSecrets}
                                />
                                {noticesAfter(key).map((n) => (
                                    <Alert
                                        key={n.key}
                                        type={n.type}
                                        message={n.description}
                                        hasMargin={false}
                                    />
                                ))}
                            </div>
                        );
                    })}
                </Form>
            </Spacer>
        </Padded>
    );
};
