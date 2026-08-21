import { useMemo, useState } from "react";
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

type EquipmentTypeAddPayload = {
    categoryCode: string;
    translations: TranslationResponse[];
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
    const [form, setForm] = useState<EquipmentTypeFormState>(createEmptyForm());

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return form.categoryCode.trim() !== "" && !!en?.displayName.trim();
    }, [form.categoryCode, form.translations]);

    const handleChange = <K extends keyof EquipmentTypeFormState>(key: K, value: EquipmentTypeFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        setForm(createEmptyForm());
        onClose();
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
        });

        setForm(createEmptyForm());
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="新增設備類型" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TranslationsEditor
                        value={form.translations}
                        onChange={(translations) => handleChange("translations", translations)}
                        displayNameLabel="設備類型名稱"
                        descriptionLabel="描述"
                    />

                    <TextField
                        fullWidth
                        required
                        label="類型代碼"
                        value={form.categoryCode}
                        onChange={(event) => handleChange("categoryCode", event.target.value)}
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>新增</Button>
            </DialogActions>
        </Dialog>
    );
};

export type { EquipmentTypeAddPayload };
export default EquipmentTypeAddDialog;