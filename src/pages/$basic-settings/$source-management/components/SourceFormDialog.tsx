import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    Step,
    StepLabel,
    Stepper,
    TextField,
    Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { editTypeConfig, type ProtocolFields } from "../helpers/protocolTypeConfig";
import { steps, type SourceFormState } from "../helpers/sourceForm";

type SourceFormDialogProps = {
    activeStep: number;
    dialogOpen: boolean;
    emptyProtocolMessage: string;
    errorText: string;
    form: SourceFormState;
    onBack: () => void;
    onClose: () => void;
    onFieldChange: (field: keyof SourceFormState, value: string | number) => void;
    onNext: () => void;
    onSubmit: () => void | Promise<void>;
    protocolFields: ProtocolFields[];
    readonlyFieldKeys?: ReadonlySet<keyof SourceFormState>;
    requiredProtocolKeys: Array<keyof SourceFormState>;
    submitLabel: string;
    submitting?: boolean;
    title: string;
};

const SourceFormDialog = ({
    activeStep,
    dialogOpen,
    emptyProtocolMessage,
    errorText,
    form,
    onBack,
    onClose,
    onFieldChange,
    onNext,
    onSubmit,
    protocolFields,
    readonlyFieldKeys,
    requiredProtocolKeys,
    submitLabel,
    submitting = false,
    title,
}: SourceFormDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const renderField = (field: ProtocolFields, required: boolean, disabled = false) => {
        const fieldKey = field.key as keyof SourceFormState;
        const fieldValue = form[fieldKey] ?? "";

        if (field.type === "select" && field.selectOptions) {
            return (
                <TextField
                    key={field.key}
                    label={t(`sourceManagement.dialog.add.${field.label}`)}
                    value={fieldValue}
                    onChange={(event) => onFieldChange(fieldKey, Number(event.target.value))}
                    fullWidth
                    required={required}
                    select
                    disabled={disabled}
                >
                    {field.selectOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>
            );
        }

        if (field.type === "number") {
            return (
                <TextField
                    key={field.key}
                    label={t(`sourceManagement.dialog.add.${field.label}`)}
                    placeholder={field.placeholder !== "" ? t(`sourceManagement.dialog.add.${field.placeholder}`) : undefined}
                    value={fieldValue}
                    onChange={(event) => onFieldChange(fieldKey, Number(event.target.value))}
                    fullWidth
                    required={required}
                    type="number"
                    InputLabelProps={{ shrink: true }}
                />
            );
        }

        return (
            <TextField
                key={field.key}
                label={t(`sourceManagement.dialog.add.${field.label}`)}
                placeholder={t(`sourceManagement.dialog.add.${field.placeholder}`)}
                value={String(fieldValue)}
                onChange={(event) => onFieldChange(fieldKey, event.target.value)}
                fullWidth
                required={required}
                type={field.type === "password" ? "password" : "text"}
                InputLabelProps={{ shrink: true }}
            />
        );
    };

    return (
        <Dialog open={dialogOpen} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Box sx={{ mb: 3 }}>
                    <Stepper activeStep={activeStep} alternativeLabel>
                        {steps.map((label, index) => (
                            <Step key={label}>
                                <StepLabel>{t(`sourceManagement.dialog.form.step${index}`)}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                </Box>

                {errorText && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {errorText}
                    </Alert>
                )}

                <Stack spacing={2}>
                    {activeStep === 0 ? (
                        editTypeConfig.map((field) => renderField(
                            field,
                            Boolean(field.required),
                            readonlyFieldKeys?.has(field.key as keyof SourceFormState) ?? false,
                        ))
                    ) : protocolFields.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            {emptyProtocolMessage}
                        </Typography>
                    ) : (
                        protocolFields.map((field) => renderField(
                            field,
                            requiredProtocolKeys.includes(field.key as keyof SourceFormState),
                        ))
                    )}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                <Button onClick={onClose} disabled={submitting}>
                    {t("shared.cancel")}
                </Button>

                {activeStep === 0 ? (
                    <Button variant="contained" onClick={onNext} disabled={submitting}>
                        {t("sourceManagement.dialog.add.next")}
                    </Button>
                ) : (
                    <>
                        <Button variant="text" onClick={onBack} disabled={submitting}>
                            {t("sourceManagement.dialog.add.previous")}
                        </Button>
                        <Button variant="contained" onClick={onSubmit} disabled={submitting}>
                            {submitting ? t("sourceManagement.dialog.add.processing") : submitLabel}
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default SourceFormDialog;