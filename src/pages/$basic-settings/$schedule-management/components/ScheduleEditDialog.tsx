import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation("basicSettings");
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
                <TitleText title={t("scanRateManagement.dialog.create.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TextField
                        fullWidth
                        required
                        label={t("scanRateManagement.dialog.create.taskName")}
                        value={form.taskName}
                        onChange={(event) => handleChange("taskName", event.target.value)}
                    />

                    <Button
                        variant="outlined"
                        onClick={() => setIsCronDialogOpen(true)}
                        sx={{ justifyContent: "flex-start", textAlign: "left", py: 1.25 }}
                    >
                        {t("scanRateManagement.dialog.create.cronExpressionSetting")}
                    </Button>

                    <Box sx={{ px: 1.5, py: 1, bgcolor: "semantic.borderSubtle", borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">{t("scanRateManagement.dialog.create.cronExpressionPreview")}</Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {cronExpressionToHumanText(form.cronExpression, t)}
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={submitting}>{t("shared.cancel")}</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting}>{t("shared.save")}</Button>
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
