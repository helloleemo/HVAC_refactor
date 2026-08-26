import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Skeleton,
    TextField,
} from "@mui/material";
import { equipmentService } from "@/api/services/equipmentService";
import type { EquipmentDetail, EquipmentItem } from "@/api/types/equipment";
import { ConfigStatusNum, statusLabelMap, type StatusTypes, type TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";

type EquipmentEditPayload = {
    equipmentCode: string;
    translations: TranslationResponse[];
    status: StatusTypes;
};

type EquipmentEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    equipment?: EquipmentDetail | null;
    onSubmit: (payload: EquipmentEditPayload) => Promise<void> | void;
    submitting?: boolean;
};

type EquipmentFormState = {
    equipmentCode: string;
    status: StatusTypes;
    translations: TranslationResponse[];
};

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

const createEmptyForm = (): EquipmentFormState => ({
    equipmentCode: "",
    status: ConfigStatusNum.ENABLED,
    translations: [
        {
            id: EMPTY_ID,
            locale: "en-US",
            displayName: "",
            description: "",
        },
    ],
});

const toTranslations = (detail: EquipmentDetail): TranslationResponse[] => {
    if (detail.translations?.length) {
        return detail.translations;
    }

    return [
        {
            id: EMPTY_ID,
            locale: "en-US",
            displayName: detail.displayName ?? "",
            description: detail.description ?? "",
        },
    ];
};

const EquipmentEditDialog = ({
    dialogOpen,
    onClose,
    equipment,
    onSubmit,
    submitting = false,
}: EquipmentEditDialogProps) => {
    const [form, setForm] = useState<EquipmentFormState>(createEmptyForm());
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !equipment?.id) return;

        let isActive = true;

        const getDetail = async () => {
            try {
                setIsFetchingDetail(true);
                const detail = await equipmentService.getById(equipment.id, { i18n: true }) as EquipmentDetail;
                if (!isActive) return;

                setForm({
                    equipmentCode: detail.equipmentCode ?? "",
                    status: detail.status,
                    translations: toTranslations(detail),
                });
            } finally {
                if (isActive) {
                    setIsFetchingDetail(false);
                }
            }
        };

        void getDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, equipment?.id]);

    useEffect(() => {
        if (!dialogOpen) {
            setForm(createEmptyForm());
            return;
        }

        if (!equipment) {
            setForm(createEmptyForm());
            return;
        }

        setForm((prev) => ({
            ...prev,
            equipmentCode: equipment.equipmentCode ?? "",
            status: equipment.status,
        }));
    }, [dialogOpen, equipment]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.equipmentCode, form.translations]);

    const handleChange = <K extends keyof EquipmentFormState>(key: K, value: EquipmentFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        onClose();
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            equipmentCode: form.equipmentCode.trim(),
            status: form.status,
            translations: form.translations
                .map((item) => ({
                    ...item,
                    id: item.id || EMPTY_ID,
                    displayName: item.displayName.trim(),
                    description: (item.description ?? "").trim(),
                }))
                .filter((item) => item.locale === "en-US" || item.displayName !== "" || item.description !== ""),
        });
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="編輯設備" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    {isFetchingDetail ? (
                        <Box sx={{ pt: 0.5 }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Skeleton key={i} variant="text" width="100%" height={28} />
                            ))}
                        </Box>
                    ) : (
                        <TranslationsEditor
                            value={form.translations}
                            onChange={(translations) => handleChange("translations", translations)}
                            displayNameLabel="設備名稱"
                            descriptionLabel="描述"
                        />
                    )}

                    <TextField
                        fullWidth
                        // required
                        label="設備代碼"
                        value={form.equipmentCode}
                        onChange={(event) => handleChange("equipmentCode", event.target.value)}
                        slotProps={{ htmlInput: { maxLength: 10 } }}
                    />

                    {/* <TextField
                        fullWidth
                        select
                        label="狀態"
                        value={form.status}
                        onChange={(event) => handleChange("status", Number(event.target.value) as StatusTypes)}
                    >
                        <MenuItem value={ConfigStatusNum.ENABLED}>{statusLabelMap[ConfigStatusNum.ENABLED]}</MenuItem>
                        <MenuItem value={ConfigStatusNum.DISABLED}>{statusLabelMap[ConfigStatusNum.DISABLED]}</MenuItem>
                    </TextField> */}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting || isFetchingDetail}>儲存</Button>
            </DialogActions>
        </Dialog>
    );
};

export type { EquipmentEditPayload };
export default EquipmentEditDialog;