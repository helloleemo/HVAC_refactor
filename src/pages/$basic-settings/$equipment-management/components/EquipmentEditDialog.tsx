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
    Typography,
    styled,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { equipmentService } from "@/api/services/equipmentService";
import type { EquipmentDetail } from "@/api/types/equipment";
import { ConfigStatusNum, type StatusTypes, type TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";
import { compressImageFileToWebpBase64 } from "@/helpers/imageUpload";
import { useTranslation } from "react-i18next";

type EquipmentEditPayload = {
    equipmentCode: string;
    translations: TranslationResponse[];
    status: StatusTypes;
    imageBase64: string;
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
    imageBase64: string;
    imagePreviewUrl: string;
    translations: TranslationResponse[];
};

const VisuallyHiddenInput = styled("input")({
    clip: "rect(0 0 0 0)",
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    bottom: 0,
    left: 0,
    whiteSpace: "nowrap",
    width: 1,
});

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

const createEmptyForm = (): EquipmentFormState => ({
    equipmentCode: "",
    status: ConfigStatusNum.ENABLED,
    imageBase64: "",
    imagePreviewUrl: "",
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
    const { t } = useTranslation("basicSettings");
    const [form, setForm] = useState<EquipmentFormState>(createEmptyForm());
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);
    const [uploadError, setUploadError] = useState("");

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
                    imageBase64: "",
                    imagePreviewUrl: detail.imageUri ?? "",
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
            imageBase64: "",
            imagePreviewUrl: equipment.imageUri ?? "",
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
        setUploadError("");
    };

    const handleImageUpload = async (file: File | null) => {
        if (!file) return;

        try {
            const imageBase64 = await compressImageFileToWebpBase64(file);
            setForm((prev) => ({
                ...prev,
                imageBase64,
                imagePreviewUrl: imageBase64,
            }));
            setUploadError("");
        } catch (error) {
            setUploadError(error instanceof Error ? error.message : t("equipmentManagement.dialog.edit.uploadFailed"));
        }
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            equipmentCode: form.equipmentCode.trim(),
            status: form.status,
            imageBase64: form.imageBase64,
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
                <TitleText title={t("equipmentManagement.dialog.edit.title")} />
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
                            displayNameLabel={t("equipmentManagement.dialog.edit.name")}
                            descriptionLabel={t("equipmentManagement.dialog.edit.description")}
                        />
                    )}

                    <TextField
                        fullWidth
                        // required
                        label={t("equipmentManagement.dialog.edit.equipmentCode")}
                        value={form.equipmentCode}
                        onChange={(event) => handleChange("equipmentCode", event.target.value)}
                        slotProps={{ htmlInput: { maxLength: 10 } }}
                    />

                    <Button
                        component="label"
                        variant="outlined"
                        startIcon={<CloudUploadIcon />}
                        disabled={submitting || isFetchingDetail}
                    >
                        {t("equipmentManagement.dialog.edit.uploadImage")}
                        <VisuallyHiddenInput
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/webp"
                            onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                void handleImageUpload(file);
                                event.target.value = "";
                            }}
                        />
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                        {t("equipmentManagement.dialog.edit.uploadHint")}
                    </Typography>
                    {uploadError && (
                        <Typography variant="body2" color="error">
                            {uploadError}
                        </Typography>
                    )}
                    {form.imagePreviewUrl && (
                        <Box
                            component="img"
                            src={form.imagePreviewUrl}
                            alt={t("equipmentManagement.dialog.edit.imageAlt")}
                            sx={{
                                width: 120,
                                height: 120,
                                objectFit: "cover",
                                borderRadius: 1,
                                border: (theme) => `1px solid ${theme.palette.divider}`,
                            }}
                        />
                    )}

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
                <Button onClick={handleClose} disabled={submitting}>{t("equipmentManagement.dialog.edit.cancel")}</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting || isFetchingDetail}>{t("equipmentManagement.dialog.edit.submit")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export type { EquipmentEditPayload };
export default EquipmentEditDialog;