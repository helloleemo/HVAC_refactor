import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
} from "@mui/material";
import type { ParamTypeTypes, TranslationResponse } from "@/api/types/shared";
import { ParamTypeNum } from "@/api/types/shared";
import TranslationsEditor from "@/components/TranslationsEditor";
import TitleText from "@/components/TitleText";

type EquipmentTypeParameterDraft = {
    paramType: ParamTypeTypes;
    units: string[];
    translations: TranslationResponse[];
};

type EquipmentTypeParameterAddDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: EquipmentTypeParameterDraft) => void;
    submitting?: boolean;
    title?: string;
    submitText?: string;
    initialValue?: EquipmentTypeParameterDraft | null;
};

type ParameterFormState = {
    paramType: ParamTypeTypes;
    unitInput: string;
    units: string[];
    translations: TranslationResponse[];
};

const createEmptyForm = (): ParameterFormState => ({
    paramType: ParamTypeNum.REQUIRED,
    unitInput: "",
    units: [],
    translations: [
        {
            id: "00000000-0000-0000-0000-000000000000",
            locale: "en-US",
            displayName: "",
            description: "",
        },
    ],
});

const EquipmentTypeParameterAddDialog = ({
    dialogOpen,
    onClose,
    onSubmit,
    submitting = false,
    title = "",
    submitText = "",
    initialValue = null,
}: EquipmentTypeParameterAddDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [form, setForm] = useState<ParameterFormState>(createEmptyForm());

    useEffect(() => {
        if (!dialogOpen) return;
        if (!initialValue) {
            setForm(createEmptyForm());
            return;
        }

        setForm({
            paramType: initialValue.paramType,
            unitInput: "",
            units: initialValue.units,
            translations: initialValue.translations,
        });
    }, [dialogOpen, initialValue]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.translations]);

    const handleChange = <K extends keyof ParameterFormState>(key: K, value: ParameterFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        setForm(createEmptyForm());
        onClose();
    };

    const handleAddUnit = () => {
        const nextUnit = form.unitInput.trim();
        if (!nextUnit) return;

        setForm((prev) => {
            if (prev.units.includes(nextUnit)) {
                return { ...prev, unitInput: "" };
            }

            return {
                ...prev,
                units: [...prev.units, nextUnit],
                unitInput: "",
            };
        });
    };

    const handleRemoveUnit = (unit: string) => {
        setForm((prev) => ({
            ...prev,
            units: prev.units.filter((item) => item !== unit),
        }));
    };

    const handleSubmit = () => {
        if (!canSubmit) return;

        onSubmit({
            paramType: form.paramType,
            units: form.units,
            translations: form.translations
                .map((item) => ({
                    ...item,
                    id: item.id || "00000000-0000-0000-0000-000000000000",
                    displayName: item.displayName.trim(),
                    description: (item.description ?? "").trim(),
                }))
                .filter((item) => item.locale === "en-US" || item.displayName !== "" || item.description !== ""),
        });

        setForm(createEmptyForm());
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={title || t("equipmentTypeManagement.parameterDialog.addTitle")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TranslationsEditor
                        value={form.translations}
                        onChange={(translations) => handleChange("translations", translations)}
                        displayNameLabel={t("equipmentTypeManagement.parameterDialog.name")}
                        descriptionLabel={t("equipmentTypeManagement.parameterDialog.description")}
                    />

                    <TextField
                        select
                        fullWidth
                        label={t("equipmentTypeManagement.parameterDialog.type")}
                        value={form.paramType}
                        onChange={(event) => handleChange("paramType", Number(event.target.value) as ParamTypeTypes)}
                    >
                        <MenuItem value={ParamTypeNum.REQUIRED}>{t("equipmentTypeManagement.parameterDialog.paramTypes.required")}</MenuItem>
                        <MenuItem value={ParamTypeNum.OPTIONAL}>{t("equipmentTypeManagement.parameterDialog.paramTypes.optional")}</MenuItem>
                        <MenuItem value={ParamTypeNum.OUTPUT}>{t("equipmentTypeManagement.parameterDialog.paramTypes.output")}</MenuItem>
                    </TextField>

                    <TextField
                        fullWidth
                        label={t("equipmentTypeManagement.parameterDialog.unit")}
                        value={form.unitInput}
                        onChange={(event) => handleChange("unitInput", event.target.value)}
                        placeholder={t("equipmentTypeManagement.parameterDialog.unitPlaceholder")}
                        onKeyDown={(event) => {
                            if (event.key !== "Enter") return;
                            event.preventDefault();
                            handleAddUnit();
                        }}
                    />

                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                        {/* <Button variant="outlined" onClick={handleAddUnit} disabled={submitting}>
                            + 新增單位
                        </Button> */}
                        {form.units.map((unit) => (
                            <Chip
                                key={unit}
                                label={unit}
                                onDelete={submitting ? undefined : () => handleRemoveUnit(unit)}
                                color="default"
                                variant="outlined"
                            />
                        ))}
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>{t("equipmentTypeManagement.common.cancel")}</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>{submitText || t("equipmentTypeManagement.parameterDialog.addSubmit")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export type { EquipmentTypeParameterDraft };
export default EquipmentTypeParameterAddDialog;