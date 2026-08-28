import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
} from "@mui/material";
import type { TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";
import useOpenDialog from "@/hooks/useOpenDialog";
import EquipmentTypeParameterAddDialog, { type EquipmentTypeParameterDraft } from "./EquipmentTypeParameterAddDialog";

type EquipmentTypeAddPayload = {
    categoryCode: string;
    translations: TranslationResponse[];
    parameters: EquipmentTypeParameterDraft[];
};

type EquipmentTypeAddDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: EquipmentTypeAddPayload) => Promise<void> | void;
    submitting?: boolean;
};

type EquipmentTypeFormState = {
    categoryCode: string;
    translations: TranslationResponse[];
};

const createEmptyForm = (): EquipmentTypeFormState => ({
    categoryCode: "",
    translations: [
        {
            id: "00000000-0000-0000-0000-000000000000",
            locale: "en-US",
            displayName: "",
            description: "",
        },
    ],
});

const EquipmentTypeAddDialog = ({
    dialogOpen,
    onClose,
    onSubmit,
    submitting = false,
}: EquipmentTypeAddDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [form, setForm] = useState<EquipmentTypeFormState>(createEmptyForm());
    const [parameters, setParameters] = useState<EquipmentTypeParameterDraft[]>([]);
    const { open, openDialog, closeDialog } = useOpenDialog({
        addParams: false,
    });

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.categoryCode, form.translations]);

    const handleChange = <K extends keyof EquipmentTypeFormState>(key: K, value: EquipmentTypeFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        setForm(createEmptyForm());
        setParameters([]);
        onClose();
    };

    const handleAddParameter = () => {
        openDialog("addParams");
    };

    const handleCloseAddParameter = () => {
        closeDialog("addParams");
    };

    const handleSubmitAddParameter = (payload: EquipmentTypeParameterDraft) => {
        setParameters((prev) => [...prev, payload]);
        closeDialog("addParams");
    };

    const handleRemoveParameter = (index: number) => {
        setParameters((prev) => prev.filter((_, parameterIndex) => parameterIndex !== index));
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            categoryCode: form.categoryCode.trim(),
            translations: form.translations
                .map((item) => ({
                    ...item,
                    id: item.id || "00000000-0000-0000-0000-000000000000",
                    displayName: item.displayName.trim(),
                    description: (item.description ?? "").trim(),
                }))
                .filter((item) => item.locale === "en-US" || item.displayName !== "" || item.description !== ""),
            parameters,
        });

        setForm(createEmptyForm());
        setParameters([]);
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={t("equipmentTypeManagement.addDialog.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TranslationsEditor
                        value={form.translations}
                        onChange={(translations) => handleChange("translations", translations)}
                        displayNameLabel={t("equipmentTypeManagement.addDialog.name")}
                        descriptionLabel={t("equipmentTypeManagement.addDialog.description")}
                    />

                    <TextField
                        fullWidth
                        // required
                        label={t("equipmentTypeManagement.addDialog.categoryCode")}
                        value={form.categoryCode}
                        onChange={(event) => handleChange("categoryCode", event.target.value)}
                    />
                    <Button variant="outlined" onClick={handleAddParameter} disabled={submitting}>
                        {t("equipmentTypeManagement.addDialog.addParameter")}
                    </Button>

                    {parameters.length > 0 && (
                        <Box sx={{ display: "grid", gap: 1 }}>
                            {parameters.map((parameter, index) => {
                                const en = parameter.translations.find((item) => item.locale === "en-US");
                                return (
                                    <Box
                                        key={`${en?.displayName || "parameter"}-${index}`}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 1,
                                            px: 1.5,
                                            py: 1,
                                        }}
                                    >
                                        <Box>
                                            {en?.displayName || t("equipmentTypeManagement.common.unnamedParameter")}
                                        </Box>
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => handleRemoveParameter(index)}
                                            disabled={submitting}
                                        >
                                            {t("equipmentTypeManagement.common.remove")}
                                        </Button>
                                    </Box>
                                );
                            })}
                        </Box>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>{t("equipmentTypeManagement.common.cancel")}</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>{t("equipmentTypeManagement.common.add")}</Button>
            </DialogActions>

            <EquipmentTypeParameterAddDialog
                dialogOpen={Boolean(open.addParams)}
                onClose={handleCloseAddParameter}
                onSubmit={handleSubmitAddParameter}
                submitting={submitting}
            />
        </Dialog>
    );
};

export type { EquipmentTypeAddPayload };
export default EquipmentTypeAddDialog;