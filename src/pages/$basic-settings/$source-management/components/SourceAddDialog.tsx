import { useEffect, useMemo, useState } from "react";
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
            emptyProtocolMessage="目前協定類型無可設定參數。"
            errorText={errorText}
            form={form}
            onBack={() => setActiveStep(0)}
            onClose={onClose}
            onFieldChange={handleFieldChange}
            onNext={handleNextStep}
            onSubmit={handleSubmit}
            protocolFields={protocolFields}
            requiredProtocolKeys={requiredProtocolKeys}
            submitLabel="建立"
            submitting={submitting}
            title="新增來源"
        />
    );
};

export default SourceAddDialog;
