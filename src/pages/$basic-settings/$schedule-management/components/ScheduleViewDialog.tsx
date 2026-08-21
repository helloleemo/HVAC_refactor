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
import { useMemo } from "react";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import { cronExpressionToHumanText } from "../utils/cronExpression";
import {
    mapConnectionConfigNameById,
} from "../utils/connectionConfigOptions";
import useConnectionConfigOptions from "../hooks/useConnectionConfigOptions";
import TitleText from "@/components/TitleText";

type ScheduleViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    schedule?: ScheduledTaskItem | null;
};

const ScheduleViewDialog = ({
    dialogOpen,
    onClose,
    schedule,
}: ScheduleViewDialogProps) => {
    const {
        sourceOptions,
        isSourceOptionsLoading,
    } = useConnectionConfigOptions(dialogOpen);

    const sourceConfigDisplay = useMemo(() => {
        if (!schedule?.connectionConfigId) return "-";
        if (isSourceOptionsLoading) return "載入中...";

        return mapConnectionConfigNameById(sourceOptions, schedule.connectionConfigId);
    }, [schedule?.connectionConfigId, sourceOptions, isSourceOptionsLoading]);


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

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="來源管理" />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {!schedule ? (
                    <Box sx={{ pt: 1 }}>
                        {Array.from({ length: 7 }).map((_, i) => (
                            <Box key={i} sx={{ py: 0.75 }}>
                                <Skeleton variant="text" width="100%" height={28} />
                                {i < 6 && <Divider />}
                            </Box>
                        ))}
                    </Box>
                ) : (
                    <>
                        <Row label="ID" value={schedule.id} />
                        <Divider />
                        <Row label="來源設定" value={sourceConfigDisplay} />
                        <Divider />
                        <Row label="任務名稱" value={schedule.taskName} />
                        <Divider />
                        <Row label="排程週期" value={cronExpressionToHumanText(schedule.cronExpression)} />
                        <Divider />
                        <Row label="狀態" value={statusLabelMap[schedule.status] ?? String(schedule.status)} />
                        <Divider />
                        <Row label="建立時間" value={formatDateTime(schedule.createdAt)} />
                        <Divider />
                        <Row label="更新時間" value={formatDateTime(schedule.updatedAt)} />
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>關閉</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ScheduleViewDialog;
