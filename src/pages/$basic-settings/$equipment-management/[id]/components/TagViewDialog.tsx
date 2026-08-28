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
import { tagService } from "@/api/services/tagService";
import type { TagDetail } from "@/api/types/tag";
import type { TagItem } from "@/api/types/equipment";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";
import { useTranslation } from "react-i18next";
import { getStatusText } from "@/helpers/getStatusText";

type TagViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    tag?: TagItem | null;
};

const Row = ({ label, value }: { label: string; value?: string | number | null }) => (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 0.75, gap: 2 }}>
        <Typography variant="body2" color="text.primary" sx={{ minWidth: 110 }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ textAlign: "right", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>
            {value ?? "-"}
        </Typography>
    </Box>
);

const formatFormulaForDisplay = (
    formula: string | null | undefined,
    formulaTagLookup?: Record<string, string> | null,
) => {
    if (!formula) return "-";
    if (!formulaTagLookup) return formula;

    return formula.replace(/\[([^\]]+)\]/g, (match, tagId: string) => {
        const tagName = formulaTagLookup[tagId];
        return tagName ? tagName : match;
    });
};

const TagViewDialog = ({ dialogOpen, onClose, tag }: TagViewDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [detail, setDetail] = useState<TagDetail | null>(null);
    const [isFetching, setIsFetching] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !tag?.id) {
            setDetail(null);
            return;
        }

        let isActive = true;

        const fetchDetail = async () => {
            try {
                setIsFetching(true);
                const data = await tagService.getById(tag.id, { i18n: true });
                if (!isActive) return;
                setDetail(data);
            } catch {
                if (isActive) setDetail(null);
            } finally {
                if (isActive) setIsFetching(false);
            }
        };

        void fetchDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, tag?.id]);

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={t("equipmentManagement.tagViewDialog.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {isFetching ? (
                    <Box sx={{ pt: 1 }}>
                        {Array.from({ length: 7 }).map((_, i) => (
                            <Box key={i} sx={{ py: 0.75 }}>
                                <Skeleton variant="text" width="100%" height={28} />
                                {i < 6 && <Divider />}
                            </Box>
                        ))}
                    </Box>
                ) : detail ? (
                    <>
                        <Row label={t("equipmentManagement.tagViewDialog.fields.id")} value={detail.id} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.name")} value={detail.displayName} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.tagType")} value={String(detail.tagType)} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.unit")} value={detail.unit} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.aiTraining")} value={detail.aiTraining === 1 ? t("shared.yes") : detail.aiTraining === 0 ? t("shared.no") : String(detail.aiTraining)} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.status")} value={t(getStatusText(detail.status, t))} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.tagPath")} value={detail.tagPath} />
                        <Divider />
                        <Row
                            label={t("equipmentManagement.tagViewDialog.fields.formula")}
                            value={formatFormulaForDisplay(
                                detail.formula,
                                detail.formulaTagLookup as Record<string, string> | null,
                            )}
                        />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.source")} value={detail.connectionConfig?.configName} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.schedule")} value={detail.scheduledTask?.taskName} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.createdAt")} value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label={t("equipmentManagement.tagViewDialog.fields.updatedAt")} value={formatDateTime(detail.updatedAt)} />
                    </>
                ) : (
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {t("equipmentManagement.tagViewDialog.loadFailed")}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t("shared.close")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagViewDialog;
