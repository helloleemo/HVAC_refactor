import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Skeleton,
    TextField,
} from "@mui/material";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import type { TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";

type EquipmentTypeEditPayload = {
    categoryCode: string;
    translations: TranslationResponse[];
};

type EquipmentTypeEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    equipmentType?: EquipmentCategory | null;
    onSubmit: (payload: EquipmentTypeEditPayload) => Promise<void> | void;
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

const EquipmentTypeEditDialog = ({
    dialogOpen,
    onClose,
    equipmentType,
    onSubmit,
    submitting = false,
}: EquipmentTypeEditDialogProps) => {
    const [form, setForm] = useState<EquipmentTypeFormState>(createEmptyForm());
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !equipmentType?.id) return;

        let isActive = true;

        const getDetail = async () => {
            try {
                setIsFetchingDetail(true);
                const detail = await equipmentCategoryService.getById(equipmentType.id, { i18n: true });
                if (!isActive) return;

                setForm({
                    categoryCode: detail.categoryCode ?? "",
                    translations: detail.translations?.length
                        ? detail.translations
                        : [
                            {
                                id: "00000000-0000-0000-0000-000000000000",
                                locale: "en-US",
                                displayName: detail.displayName ?? "",
                                description: detail.description ?? "",
                            },
                        ],
                });
            } finally {
                if (isActive) {
                    setIsFetchingDetail(false);
                }
            }
        };

        getDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, equipmentType?.id]);

    useEffect(() => {
        if (!dialogOpen) return;
        if (!equipmentType) {
            setForm(createEmptyForm());
        }
    }, [dialogOpen, equipmentType]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return form.categoryCode.trim() !== "" && !!en?.displayName.trim();
    }, [form.categoryCode, form.translations]);

    const handleChange = <K extends keyof EquipmentTypeFormState>(key: K, value: EquipmentTypeFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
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
    };

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="編輯設備類型" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    {isFetchingDetail ? (
                        <Box sx={{ pt: 0.5 }}>
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton key={i} variant="text" width="100%" height={28} />
                            ))}
                        </Box>
                    ) : (
                        <TranslationsEditor
                            value={form.translations}
                            onChange={(translations) => handleChange("translations", translations)}
                            displayNameLabel="設備類型名稱"
                            descriptionLabel="描述"
                        />
                    )}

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
                <Button onClick={onClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>儲存</Button>
            </DialogActions>
        </Dialog>
    );
};

export type { EquipmentTypeEditPayload };
export default EquipmentTypeEditDialog;
