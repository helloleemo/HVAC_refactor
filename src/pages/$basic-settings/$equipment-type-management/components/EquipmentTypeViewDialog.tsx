import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Skeleton,
    Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory, EquipmentCategoryDetail } from "@/api/types/equipmentCategory";
import { ParamTypeNum } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";
import { getStatusText } from "@/helpers/getStatusText";

type EquipmentTypeViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    equipmentType?: EquipmentCategory | null;
};

const EquipmentTypeViewDialog = ({
    dialogOpen,
    onClose,
    equipmentType,
}: EquipmentTypeViewDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [detail, setDetail] = useState<EquipmentCategoryDetail | null>(null);
    const [isFetching, setIsFetching] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !equipmentType?.id) {
            setDetail(null);
            return;
        }

        let isActive = true;

        const fetchDetail = async () => {
            try {
                setIsFetching(true);
                const data = await equipmentCategoryService.getById(equipmentType.id, { i18n: true });
                if (!isActive) return;
                setDetail(data);
            } catch {
                if (!isActive) return;
                setDetail(null);
            } finally {
                if (isActive) {
                    setIsFetching(false);
                }
            }
        };

        fetchDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, equipmentType?.id]);

    const Row = ({ label, value }: { label: string; value?: string | null }) => (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 0.75, gap: 2 }}>
            <Typography variant="body2" color="text.primary" sx={{ minWidth: 100 }}>
                {label}
            </Typography>
            <Typography variant="body2" sx={{ textAlign: "right", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>
                {value || "-"}
            </Typography>
        </Box>
    );

    const getParamTypeLabel = (paramType: number) => {
        if (paramType === ParamTypeNum.REQUIRED) return t("equipmentTypeManagement.parameterDialog.paramTypes.required");
        if (paramType === ParamTypeNum.OPTIONAL) return t("equipmentTypeManagement.parameterDialog.paramTypes.optional");
        if (paramType === ParamTypeNum.OUTPUT) return t("equipmentTypeManagement.parameterDialog.paramTypes.output");
        return String(paramType);
    };

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={t("equipmentTypeManagement.viewDialog.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {isFetching ? (
                    <Box sx={{ pt: 1 }}>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <Box key={i} sx={{ py: 0.75 }}>
                                <Skeleton variant="text" width="100%" height={28} />
                                {i < 7 && <Divider />}
                            </Box>
                        ))}
                    </Box>
                ) : detail ? (
                    <>
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.id")} value={detail.id} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.categoryCode")} value={detail.categoryCode} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.name")} value={detail.displayName} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.description")} value={detail.description} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.status")} value={t(getStatusText(detail.status, t))} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.metadata")} value={detail.metadata} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.createdAt")} value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label={t("equipmentTypeManagement.viewDialog.fields.updatedAt")} value={formatDateTime(detail.updatedAt)} />
                        <Divider />
                        <Box sx={{ py: 1 }}>
                            <Typography variant="body2" color="text.primary" sx={{ mb: 1 }}>
                                {t("equipmentTypeManagement.viewDialog.parameterSection")}
                            </Typography>
                            {detail.parameters.length > 0 ? (
                                <Box sx={{ display: "grid", gap: 1 }}>
                                    {detail.parameters.map((parameter) => (
                                        <Box
                                            key={parameter.id}
                                            sx={{
                                                border: "1px solid",
                                                borderColor: "divider",
                                                borderRadius: 1,
                                                px: 1.5,
                                                py: 1,
                                                display: "grid",
                                                gap: 0.5,
                                            }}
                                        >
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                {parameter.displayName || t("equipmentTypeManagement.common.unnamedParameter")}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {t("equipmentTypeManagement.viewDialog.parameterTypeLabel")}: {getParamTypeLabel(parameter.paramType)}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {t("equipmentTypeManagement.viewDialog.parameterUnitLabel")}: {parameter.units.length > 0 ? parameter.units.join(", ") : "-"}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {t("equipmentTypeManagement.viewDialog.parameterDescriptionLabel")}: {parameter.description || "-"}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    {t("equipmentTypeManagement.viewDialog.noParameters")}
                                </Typography>
                            )}
                        </Box>
                    </>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        {t("equipmentTypeManagement.viewDialog.loadFailed")}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t("equipmentTypeManagement.common.close")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export default EquipmentTypeViewDialog;
