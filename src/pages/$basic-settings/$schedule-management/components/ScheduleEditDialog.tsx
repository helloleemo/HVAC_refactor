import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography,
} from "@mui/material";
import type { ScheduledTaskItem, ScheduledTaskUpdateRequest } from "@/api/types/scheduleTask";
import { cronExpressionToHumanText } from "../utils/cronExpression";
import TitleText from "@/components/TitleText";
import CornGeneraterDialog from "./CornGeneraterDialog";

type ScheduleEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    schedule?: ScheduledTaskItem | null;
    onSubmit: (payload: Partial<ScheduledTaskUpdateRequest>) => Promise<void> | void;
    submitting?: boolean;
};

type ScheduleFormState = {
    taskName: string;
    cronExpression: string;
};

const createEmptyForm = (): ScheduleFormState => ({
    taskName: "",
    cronExpression: "",
});

const ScheduleEditDialog = ({
    dialogOpen,
    onClose,
    schedule,
    onSubmit,
    submitting = false,
}: ScheduleEditDialogProps) => {
    const [form, setForm] = useState<ScheduleFormState>(createEmptyForm());
    const [isCronDialogOpen, setIsCronDialogOpen] = useState(false);

    useEffect(() => {
        if (!dialogOpen) return;
        if (!schedule) {
            setForm(createEmptyForm());
            return;
        }

        setForm({
            taskName: schedule.taskName ?? "",
            cronExpression: schedule.cronExpression ?? "",
        });
    }, [dialogOpen, schedule]);

    const canSubmit = useMemo(() => {
        return form.taskName.trim() !== "" && form.cronExpression.trim() !== "";
    }, [form.taskName, form.cronExpression]);

    const handleChange = <K extends keyof ScheduleFormState>(key: K, value: ScheduleFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        if (!schedule || !canSubmit) return;

        await onSubmit({
            taskName: form.taskName.trim(),
            cronExpression: form.cronExpression.trim(),
            connectionConfigId: schedule.connectionConfigId,
            status: schedule.status,
        });
    };

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="編輯掃描頻率" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TextField
                        fullWidth
                        required
                        label="任務名稱"
                        value={form.taskName}
                        onChange={(event) => handleChange("taskName", event.target.value)}
                    />

                    <Button
                        variant="outlined"
                        onClick={() => setIsCronDialogOpen(true)}
                        sx={{ justifyContent: "flex-start", textAlign: "left", py: 1.25 }}
                    >
                        {`排程週期：${cronExpressionToHumanText(form.cronExpression)}`}
                    </Button>

                    <Box sx={{ px: 1.5, py: 1, bgcolor: "grey.50", borderRadius: 1, border: "1px solid", borderColor: "divider" }}>
                        <Typography variant="caption" color="text.secondary">排程預覽</Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {cronExpressionToHumanText(form.cronExpression)}
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>儲存</Button>
            </DialogActions>

            <CornGeneraterDialog
                dialogOpen={isCronDialogOpen}
                onClose={() => setIsCronDialogOpen(false)}
                initialCronExpression={form.cronExpression}
                onChange={(value) => {
                    handleChange("cronExpression", value);
                }}
            />
        </Dialog>
    );
};

export default ScheduleEditDialog;
