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
    Typography,
    styled,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentAddRequest } from "@/api/types/equipment";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import { ConfigStatusNum, type TranslationResponse } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";
import { compressImageFileToWebpBase64 } from "@/helpers/imageUpload";
import { useTranslation } from "react-i18next";

type EquipmentAddDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: EquipmentAddRequest) => Promise<void> | void;
    submitting?: boolean;
};

type EquipmentAddFormState = {
    equipmentCategoryId: string;
    equipmentCode: string;
    imageBase64: string;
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

const createEmptyForm = (): EquipmentAddFormState => ({
    equipmentCategoryId: "",
    equipmentCode: "",
    imageBase64: "",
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
    const { t } = useTranslation("basicSettings");
    const [form, setForm] = useState<EquipmentAddFormState>(createEmptyForm());
    const [categories, setCategories] = useState<EquipmentCategory[]>([]);
    const [isCategoryLoading, setIsCategoryLoading] = useState(false);
    const [uploadError, setUploadError] = useState("");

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
        setUploadError("");
    };

    const handleImageUpload = async (file: File | null) => {
        if (!file) return;

        try {
            const imageBase64 = await compressImageFileToWebpBase64(file);
            handleChange("imageBase64", imageBase64);
            setUploadError("");
        } catch (error) {
            setUploadError(error instanceof Error ? error.message : t("equipmentManagement.dialog.add.uploadFailed"));
        }
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            equipmentCategoryId: form.equipmentCategoryId.trim(),
            equipmentCode: form.equipmentCode.trim(),
            imageBase64: form.imageBase64,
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
                <TitleText title={t("equipmentManagement.dialog.add.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TranslationsEditor
                        value={form.translations}
                        onChange={(translations) => handleChange("translations", translations)}
                        displayNameLabel={t("equipmentManagement.dialog.add.name")}
                        descriptionLabel={t("equipmentManagement.dialog.add.description")}
                        hintText={t("equipmentManagement.dialog.add.translationHint")}
                    />

                    <TextField
                        select
                        fullWidth
                        required
                        label={t("equipmentManagement.dialog.add.category")}
                        value={form.equipmentCategoryId}
                        onChange={(event) => handleChange("equipmentCategoryId", event.target.value)}
                        helperText={isCategoryLoading ? t("equipmentManagement.dialog.add.categoryLoading") : undefined}
                    >
                        <MenuItem value="" disabled>
                            {t("equipmentManagement.dialog.add.categoryPlaceholder")}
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
                        label={t("equipmentManagement.dialog.add.equipmentCode")}
                        value={form.equipmentCode}
                        onChange={(event) => handleChange("equipmentCode", event.target.value)}
                        slotProps={{ htmlInput: { maxLength: 10 } }}
                    />
                    <Button
                        component="label"
                        variant="outlined"
                        startIcon={<CloudUploadIcon />}
                        disabled={submitting}
                    >
                        {t("equipmentManagement.dialog.add.uploadImage")}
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
                        {t("equipmentManagement.dialog.add.uploadHint")}
                    </Typography>
                    {uploadError && (
                        <Typography variant="body2" color="error">
                            {uploadError}
                        </Typography>
                    )}
                    {form.imageBase64 && (
                        <Box
                            component="img"
                            src={form.imageBase64}
                            alt={t("equipmentManagement.dialog.add.imageAlt")}
                            sx={{
                                width: 120,
                                height: 120,
                                objectFit: "cover",
                                borderRadius: 1,
                                border: (theme) => `1px solid ${theme.palette.divider}`,
                            }}
                        />
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>{t("equipmentManagement.dialog.add.cancel")}</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>{t("equipmentManagement.dialog.add.submit")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export default EquipmentAddDialog;