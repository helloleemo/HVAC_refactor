import { useMemo, useState } from "react";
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
} from "@mui/material";
import type { ScheduledTaskAddRequest } from "@/api/types/scheduleTask";
import { ConfigStatusNum } from "@/api/types/shared";
import { cronExpressionToHumanText } from "../utils/cronExpression";
import useConnectionConfigOptions from "../hooks/useConnectionConfigOptions";
import TitleText from "@/components/TitleText";
import CornGeneraterDialog from "./CornGeneraterDialog";
import { useTranslation } from "react-i18next";

type ScheduleAddDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: ScheduledTaskAddRequest) => Promise<void> | void;
    submitting?: boolean;
};

type ScheduleAddFormState = {
    connectionConfigId: string;
    taskName: string;
    cronExpression: string;
};

const createEmptyForm = (): ScheduleAddFormState => ({
    connectionConfigId: "",
    taskName: "",
    cronExpression: "",
});

const ScheduleAddDialog = ({
    dialogOpen,
    onClose,
    onSubmit,
    submitting = false,
}: ScheduleAddDialogProps) => {
    const { t } = useTranslation("basicSettings");

    const [form, setForm] = useState<ScheduleAddFormState>(createEmptyForm());
    const [isCronDialogOpen, setIsCronDialogOpen] = useState(false);
    const {
        sourceOptions,
        isSourceOptionsLoading,
    } = useConnectionConfigOptions(dialogOpen);

    const canSubmit = useMemo(() => {
        return (
            form.connectionConfigId.trim() !== "" &&
            form.taskName.trim() !== "" &&
            form.cronExpression.trim() !== ""
        );
    }, [form.connectionConfigId, form.taskName, form.cronExpression]);

    const handleChange = <K extends keyof ScheduleAddFormState>(key: K, value: ScheduleAddFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        onClose();
        setForm(createEmptyForm());
    };

    const handleSubmit = async () => {
        if (!canSubmit) return;

        await onSubmit({
            connectionConfigId: form.connectionConfigId.trim(),
            taskName: form.taskName.trim(),
            cronExpression: form.cronExpression.trim(),
            status: ConfigStatusNum.ENABLED,
        });

        setForm(createEmptyForm());
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={t("scanRateManagement.dialog.create.title")} />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    <TextField
                        select
                        fullWidth
                        required
                        label={t("scanRateManagement.dialog.create.sourceSettings")}
                        value={form.connectionConfigId}
                        onChange={(event) => handleChange("connectionConfigId", event.target.value)}
                        helperText={isSourceOptionsLoading ? t("scanRateManagement.dialog.create.loadingSourceSettings") : undefined}
                    >
                        <MenuItem value="" disabled>
                            {t("scanRateManagement.dialog.create.pleaseSelectASource")}
                        </MenuItem>
                        {sourceOptions.map((source) => (
                            <MenuItem key={source.id} value={source.id}>
                                {source.configName}
                            </MenuItem>
                        ))}
                    </TextField>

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
                <Button onClick={handleClose} disabled={submitting}>{t("shared.cancel")}</Button>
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

export default ScheduleAddDialog;
