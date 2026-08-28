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
import { tagService } from "@/api/services/tagService";
import type { TagDetail, TagItem } from "@/api/types/tag";
import { tagTypeLabelMap } from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import formatDateTime from "@/helpers/formatDateTime";
import { getStatusText } from "@/helpers/getStatusText";
import { getYesOrNoText } from "@/helpers/getYesOrNoText";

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
                if (isActive) {
                    setDetail(null);
                }
            } finally {
                if (isActive) {
                    setIsFetching(false);
                }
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
                <TitleText title={t("TagManagement.viewDialog.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {isFetching ? (
                    <Box sx={{ pt: 1 }}>
                        {Array.from({ length: 10 }).map((_, index) => (
                            <Box key={index} sx={{ py: 0.75 }}>
                                <Skeleton variant="text" width="100%" height={28} />
                                {index < 9 && <Divider />}
                            </Box>
                        ))}
                    </Box>
                ) : detail ? (
                    <>
                        <Row label={t("TagManagement.viewDialog.fields.id")} value={detail.id} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.displayName")} value={detail.displayName} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.tagType")} value={tagTypeLabelMap[detail.tagType] ?? String(detail.tagType)} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.unit")} value={detail.unit} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.aiTraining")} value={getYesOrNoText(detail.aiTraining, t)} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.status")} value={t(getStatusText(detail.status, t))} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.tagPath")} value={detail.tagPath} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.formula")} value={formatFormulaForDisplay(detail.formula, detail.formulaTagLookup)} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.connectionConfig")} value={detail.connectionConfig?.configName} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.schedule")} value={detail.scheduledTask?.taskName} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.createdAt")} value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label={t("TagManagement.viewDialog.fields.updatedAt")} value={formatDateTime(detail.updatedAt)} />
                    </>
                ) : (
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {t("TagManagement.viewDialog.loadFailed")}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t("TagManagement.viewDialog.close")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagViewDialog;