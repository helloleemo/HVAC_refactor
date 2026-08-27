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
import type { StatusTypes, TranslationResponse } from "@/api/types/shared";
import { DeleteConfirmDialog } from "@/components";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";
import useOpenDialog from "@/hooks/useOpenDialog";
import EquipmentTypeParameterAddDialog, { type EquipmentTypeParameterDraft } from "./EquipmentTypeParameterAddDialog";

type EquipmentTypeParameterEditItem = EquipmentTypeParameterDraft & {
    id?: string;
    status: StatusTypes;
};

type EquipmentTypeEditPayload = {
    categoryCode: string;
    translations: TranslationResponse[];
    parameters: EquipmentTypeParameterEditItem[];
    deletedParameterIds: string[];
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
    const [parameters, setParameters] = useState<EquipmentTypeParameterEditItem[]>([]);
    const [deletedParameterIds, setDeletedParameterIds] = useState<string[]>([]);
    const [editingParameterIndex, setEditingParameterIndex] = useState<number | null>(null);
    const [pendingDeleteParameterIndex, setPendingDeleteParameterIndex] = useState<number | null>(null);
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);
    const { open, openDialog, closeDialog } = useOpenDialog({
        parameterEditor: false,
    });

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

                const detailParameters = Array.isArray(detail.parameters)
                    ? detail.parameters
                    : detail.parameters
                        ? [detail.parameters]
                        : [];

                setParameters(detailParameters.map((parameter) => ({
                    id: parameter.id,
                    paramType: parameter.paramType,
                    units: parameter.units ?? [],
                    status: parameter.status,
                    translations: parameter.translations?.length
                        ? parameter.translations
                        : [
                            {
                                id: "00000000-0000-0000-0000-000000000000",
                                locale: "en-US",
                                displayName: parameter.displayName ?? "",
                                description: parameter.description ?? "",
                            },
                        ],
                })));
                setDeletedParameterIds([]);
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
            setParameters([]);
            setDeletedParameterIds([]);
        }
    }, [dialogOpen, equipmentType]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.categoryCode, form.translations]);

    const handleChange = <K extends keyof EquipmentTypeFormState>(key: K, value: EquipmentTypeFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        setParameters([]);
        setDeletedParameterIds([]);
        setEditingParameterIndex(null);
        setPendingDeleteParameterIndex(null);
        closeDialog("parameterEditor");
        onClose();
    };

    const handleAddParameter = () => {
        setEditingParameterIndex(null);
        openDialog("parameterEditor");
    };

    const handleOpenEditParameter = (index: number) => {
        setEditingParameterIndex(index);
        openDialog("parameterEditor");
    };

    const handleCloseParameterDialog = () => {
        setEditingParameterIndex(null);
        closeDialog("parameterEditor");
    };

    const handleSubmitParameter = (payload: EquipmentTypeParameterDraft) => {
        setParameters((prev) => {
            if (editingParameterIndex === null) {
                return [...prev, { ...payload, status: 1 }];
            }

            return prev.map((parameter, index) => {
                if (index !== editingParameterIndex) return parameter;
                return {
                    ...parameter,
                    paramType: payload.paramType,
                    units: payload.units,
                    translations: payload.translations,
                };
            });
        });
        setEditingParameterIndex(null);
        closeDialog("parameterEditor");
    };

    const handleRequestDeleteParameter = (index: number) => {
        setPendingDeleteParameterIndex(index);
    };

    const handleCancelDeleteParameter = () => {
        if (submitting) return;
        setPendingDeleteParameterIndex(null);
    };

    const handleConfirmDeleteParameter = () => {
        if (pendingDeleteParameterIndex === null) return;

        const index = pendingDeleteParameterIndex;
        setParameters((prev) => {
            const target = prev[index];
            if (target?.id) {
                setDeletedParameterIds((deletedPrev) => {
                    if (deletedPrev.includes(target.id as string)) {
                        return deletedPrev;
                    }
                    return [...deletedPrev, target.id as string];
                });
            }

            return prev.filter((_, parameterIndex) => parameterIndex !== index);
        });
        setPendingDeleteParameterIndex(null);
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
            deletedParameterIds,
        });

        setParameters([]);
        setDeletedParameterIds([]);
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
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
                        // required
                        label="類型代碼"
                        value={form.categoryCode}
                        onChange={(event) => handleChange("categoryCode", event.target.value)}
                    />

                    <Button variant="outlined" onClick={handleAddParameter} disabled={submitting || isFetchingDetail}>
                        新增設備類型參數
                    </Button>

                    {parameters.length > 0 ? (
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
                                            {en?.displayName || "(未命名參數)"}
                                        </Box>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <Button size="small" onClick={() => handleOpenEditParameter(index)} disabled={submitting}>
                                                編輯
                                            </Button>
                                            <Button
                                                size="small"
                                                color="error"
                                                onClick={() => handleRequestDeleteParameter(index)}
                                                disabled={submitting}
                                            >
                                                刪除
                                            </Button>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                    ) : (
                        <Box sx={{ color: "text.secondary", fontSize: 14 }}>目前沒有設備類型參數</Box>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>儲存</Button>
            </DialogActions>

            <EquipmentTypeParameterAddDialog
                dialogOpen={Boolean(open.parameterEditor)}
                onClose={handleCloseParameterDialog}
                onSubmit={handleSubmitParameter}
                submitting={submitting}
                title={editingParameterIndex === null ? "新增設備類型參數" : "編輯設備類型參數"}
                submitText={editingParameterIndex === null ? "新增參數" : "儲存參數"}
                initialValue={editingParameterIndex === null ? null : parameters[editingParameterIndex]}
            />

            <DeleteConfirmDialog
                open={pendingDeleteParameterIndex !== null}
                title="確認刪除參數"
                description="這個參數刪除後將無法復原，確定要刪除嗎？"
                itemName={pendingDeleteParameterIndex === null
                    ? undefined
                    : parameters[pendingDeleteParameterIndex]?.translations.find((item) => item.locale === "en-US")?.displayName
                }
                isDeleting={submitting}
                onCancel={handleCancelDeleteParameter}
                onConfirm={handleConfirmDeleteParameter}
            />
        </Dialog>
    );
};

export type { EquipmentTypeEditPayload, EquipmentTypeParameterEditItem };
export default EquipmentTypeEditDialog;
