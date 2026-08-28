import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { APIConnectionConfigAddRequest, OPCUAConnectionConfigAddRequest } from "@/api/types/connectionConfig";
import { editTypeConfig } from "../helpers/protocolTypeConfig";
import SourceFormDialog from "./SourceFormDialog";
import {
    buildCreatePayload,
    findFirstMissingField,
    getProtocolFields,
    getRequiredProtocolKeys,
    getSubmitErrorMessage,
    initialSourceForm,
    type SourceFormState,
} from "../helpers/sourceForm";

interface SourceAddDialogProps {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit?: (payload?: Partial<OPCUAConnectionConfigAddRequest | APIConnectionConfigAddRequest>) => void | Promise<void>;
    submitting?: boolean;
}

const SourceAddDialog = ({
    dialogOpen,
    onClose,
    onSubmit,
    submitting = false,
}: SourceAddDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [activeStep, setActiveStep] = useState(0);
    const [form, setForm] = useState<SourceFormState>(initialSourceForm);
    const [errorText, setErrorText] = useState("");

    useEffect(() => {
        if (!dialogOpen) {
            setActiveStep(0);
            setErrorText("");
            setForm(initialSourceForm);
        }
    }, [dialogOpen]);

    const protocolType = Number(form.protocolType);
    const protocolFields = useMemo(() => getProtocolFields(protocolType), [protocolType]);
    const requiredProtocolKeys = useMemo(() => getRequiredProtocolKeys(protocolType), [protocolType]);

    const handleFieldChange = (field: keyof SourceFormState, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
        setErrorText("");
    };

    const handleNextStep = () => {
        const missingField = findFirstMissingField(form, editTypeConfig);
        if (missingField) {
            setErrorText(`請填寫 ${missingField.label}`);
            return;
        }

        setErrorText("");
        setActiveStep(1);
    };

    const handleSubmit = async () => {
        const missingField = findFirstMissingField(form, protocolFields, new Set(requiredProtocolKeys));
        if (missingField) {
            setErrorText(`請填寫 ${missingField.label}`);
            return;
        }

        setErrorText("");

        if (!onSubmit) {
            return;
        }

        try {
            await onSubmit(buildCreatePayload(form, protocolFields));
        } catch (error) {
            setErrorText(getSubmitErrorMessage(error));
        }
    };

    return (
        <SourceFormDialog
            activeStep={activeStep}
            dialogOpen={dialogOpen}
            emptyProtocolMessage={t("sourceManagement.dialog.add.emptyProtocol")}
            errorText={errorText}
            form={form}
            onBack={() => setActiveStep(0)}
            onClose={onClose}
            onFieldChange={handleFieldChange}
            onNext={handleNextStep}
            onSubmit={handleSubmit}
            protocolFields={protocolFields}
            requiredProtocolKeys={requiredProtocolKeys}
            submitLabel={t("sourceManagement.dialog.add.submit")}
            submitting={submitting}
            title={t("sourceManagement.dialog.add.title")}
        />
    );
};

export default SourceAddDialog;
