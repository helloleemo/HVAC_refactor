import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
} from "@mui/material";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentAddRequest } from "@/api/types/equipment";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import { ConfigStatusNum, type TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";

type EquipmentAddDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: EquipmentAddRequest) => Promise<void> | void;
    submitting?: boolean;
};

type EquipmentAddFormState = {
    equipmentCategoryId: string;
    equipmentCode: string;
    translations: TranslationResponse[];
};

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

const createEmptyForm = (): EquipmentAddFormState => ({
    equipmentCategoryId: "",
    equipmentCode: "",
    translations: [
        {
            id: EMPTY_ID,
            locale: "en-US",
            displayName: "",
            description: "",
        },
    ],
});

const EquipmentAddDialog = ({
    dialogOpen,
    onClose,
    onSubmit,
    submitting = false,
}: EquipmentAddDialogProps) => {
    const [form, setForm] = useState<EquipmentAddFormState>(createEmptyForm());
    const [categories, setCategories] = useState<EquipmentCategory[]>([]);
    const [isCategoryLoading, setIsCategoryLoading] = useState(false);

    useEffect(() => {
        if (!dialogOpen) {
            setForm(createEmptyForm());
            return;
        }

        let isActive = true;

        const getCategories = async () => {
            try {
                setIsCategoryLoading(true);
                const data = await equipmentCategoryService.getList({ page: 1, pageSize: 999 });
                if (!isActive) return;
                setCategories(data.items ?? []);
            } finally {
                if (isActive) {
                    setIsCategoryLoading(false);
                }
            }
        };

        void getCategories();

        return () => {
            isActive = false;
        };
    }, [dialogOpen]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return (
            form.equipmentCategoryId.trim() !== "" &&
            !!en?.displayName.trim()
        );
    }, [form.equipmentCategoryId, form.equipmentCode, form.translations]);

    const handleChange = <K extends keyof EquipmentAddFormState>(key: K, value: EquipmentAddFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        onClose();
        setForm(createEmptyForm());
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            equipmentCategoryId: form.equipmentCategoryId.trim(),
            equipmentCode: form.equipmentCode.trim(),
            imageBase64: "",
            status: ConfigStatusNum.ENABLED,
            translations: form.translations
                .map((item) => ({
                    ...item,
                    id: item.id || EMPTY_ID,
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
                <TitleText title="新增設備" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TranslationsEditor
                        value={form.translations}
                        onChange={(translations) => handleChange("translations", translations)}
                        displayNameLabel="設備名稱"
                        descriptionLabel="描述"
                    />

                    <TextField
                        select
                        fullWidth
                        required
                        label="設備類型"
                        value={form.equipmentCategoryId}
                        onChange={(event) => handleChange("equipmentCategoryId", event.target.value)}
                        helperText={isCategoryLoading ? "載入設備類型中..." : undefined}
                    >
                        <MenuItem value="" disabled>
                            請選擇設備類型
                        </MenuItem>
                        {categories.map((item) => (
                            <MenuItem key={item.id} value={item.id}>
                                {item.displayName}
                            </MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        fullWidth
                        // required
                        label="設備代碼"
                        value={form.equipmentCode}
                        onChange={(event) => handleChange("equipmentCode", event.target.value)}
                        slotProps={{ htmlInput: { maxLength: 10 } }}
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

export default EquipmentAddDialog;