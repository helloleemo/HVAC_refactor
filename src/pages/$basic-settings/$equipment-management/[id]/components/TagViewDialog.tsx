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
import { aiTrainingFlagLabelMap, statusLabelMap, tagTypeLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";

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
                <TitleText title="點位詳情" />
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
                        <Row label="ID" value={detail.id} />
                        <Divider />
                        <Row label="點位名稱" value={detail.displayName} />
                        <Divider />
                        <Row label="類型" value={tagTypeLabelMap[detail.tagType] ?? String(detail.tagType)} />
                        <Divider />
                        <Row label="單位" value={detail.unit} />
                        <Divider />
                        <Row label="AI 訓練" value={aiTrainingFlagLabelMap[detail.aiTraining] ?? String(detail.aiTraining)} />
                        <Divider />
                        <Row label="狀態" value={statusLabelMap[detail.status] ?? String(detail.status)} />
                        <Divider />
                        <Row label="點位路徑" value={detail.tagPath} />
                        <Divider />
                        <Row
                            label="公式"
                            value={formatFormulaForDisplay(
                                detail.formula,
                                detail.formulaTagLookup as Record<string, string> | null,
                            )}
                        />
                        <Divider />
                        <Row label="資料來源" value={detail.connectionConfig?.configName} />
                        <Divider />
                        <Row label="排程" value={detail.scheduledTask?.taskName} />
                        <Divider />
                        <Row label="建立時間" value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label="更新時間" value={formatDateTime(detail.updatedAt)} />
                    </>
                ) : (
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        無法取得點位詳細資料
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>關閉</Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagViewDialog;
