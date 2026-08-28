import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
    APIConnectionConfigUpdateRequest,
    ConnectionConfigItem,
    OPCUAConnectionConfigUpdateRequest,
} from "@/api/types/connectionConfig";
// import { ProtocolTypeNum } from "@/api/types/shared";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import { editTypeConfig } from "../helpers/protocolTypeConfig";
import SourceFormDialog from "./SourceFormDialog";
import {
    buildSourceBaseForm,
    buildUpdatePayload,
    findFirstMissingField,
    getProtocolFields,
    getRequiredProtocolKeys,
    getSubmitErrorMessage,
    toSourceDetailForm,
    // type SourceDetail,
    type SourceFormState,
} from "../helpers/sourceForm";

type SourceEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    source?: ConnectionConfigItem | null;
    onSubmit: (payload: OPCUAConnectionConfigUpdateRequest | APIConnectionConfigUpdateRequest) => Promise<void> | void;
    submitting?: boolean;
};

const SourceEditDialog = ({
    dialogOpen,
    onClose,
    source,
    onSubmit,
    submitting = false,
}: SourceEditDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [activeStep, setActiveStep] = useState(0);
    const [errorText, setErrorText] = useState("");
    const { withLoading } = useCrudOperationState({ initialLoading: false });
    const [form, setForm] = useState<SourceFormState>(buildSourceBaseForm());

    useEffect(() => {
        let cancelled = false;

        const getSourceData = async () => {
            if (!dialogOpen || !source?.id) return;

            setActiveStep(0);
            setErrorText("");

            try {
                await withLoading(async () => {
                    const data = await connectionConfigService.getById(source.id);
                    if (cancelled) return;
                    setForm(toSourceDetailForm(data));
                });
            } catch {
                if (cancelled) return;
                setForm(buildSourceBaseForm(source));
                setErrorText("讀取詳細資料失敗，請稍後再試。");
            }
        };

        if (!dialogOpen) {
            setActiveStep(0);
            setErrorText("");
            setForm(buildSourceBaseForm());
        } else {
            void getSourceData();
        }

        return () => {
            cancelled = true;
        };
    }, [dialogOpen, source]);

    const protocolType = Number(form.protocolType);
    const protocolFields = useMemo(() => getProtocolFields(protocolType), [protocolType]);
    const requiredProtocolKeys = useMemo(() => getRequiredProtocolKeys(protocolType), [protocolType]);

    const handleFieldChange = (key: keyof SourceFormState, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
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

        const payload = buildUpdatePayload(form);
        if (!payload) {
            setErrorText("目前僅支援 API 或 OPC-UA 。");
            return;
        }

        try {
            await onSubmit(payload);
        } catch (error) {
            setErrorText(getSubmitErrorMessage(error));
        }
    };

    return (
        <SourceFormDialog
            activeStep={activeStep}
            dialogOpen={dialogOpen}
            emptyProtocolMessage={t("sourceManagement.dialog.edit.emptyProtocol")}
            errorText={errorText}
            form={form}
            onBack={() => setActiveStep(0)}
            onClose={onClose}
            onFieldChange={handleFieldChange}
            onNext={handleNextStep}
            onSubmit={handleSubmit}
            protocolFields={protocolFields}
            readonlyFieldKeys={new Set(["sourceType", "protocolType"])}
            requiredProtocolKeys={requiredProtocolKeys}
            submitLabel={t("sourceManagement.dialog.edit.submit")}
            submitting={submitting}
            title={t("sourceManagement.dialog.edit.title")}
        />
    );
};

export default SourceEditDialog;
