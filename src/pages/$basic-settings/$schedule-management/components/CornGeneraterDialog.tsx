import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Select,
    Tab,
    Tabs,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import {
    buildCronExpression,
    cronDialogStateToHumanText,
    DEFAULT_CRON_DIALOG_STATE,
    parseCronExpressionToDialogState,
    type CronDialogState,
    type CronDialogTab,
} from "../utils/cronExpression";
import TitleText from "@/components/TitleText";

type CornGeneraterDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    onChange?: (cronValue: string, humanText: string) => void;
    initialCronExpression?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");
const hours = Array.from({ length: 24 }, (_, i) => i);
const minutes = Array.from({ length: 60 }, (_, i) => i);
const monthDays = Array.from({ length: 31 }, (_, i) => i + 1);

const createDefaultDialogState = (): CronDialogState => ({
    ...DEFAULT_CRON_DIALOG_STATE,
    weeklyDays: [...DEFAULT_CRON_DIALOG_STATE.weeklyDays],
});

const CornGeneraterDialog = ({ dialogOpen, onClose, onChange, initialCronExpression }: CornGeneraterDialogProps) => {
    const { t } = useTranslation("basicSettings")
    const [cronState, setCronState] = useState<CronDialogState>(createDefaultDialogState);

    const days = [
        { label: t("scanRateManagement.dialog.setScanRate.mon"), value: 1 },
        { label: t("scanRateManagement.dialog.setScanRate.tue"), value: 2 },
        { label: t("scanRateManagement.dialog.setScanRate.wed"), value: 3 },
        { label: t("scanRateManagement.dialog.setScanRate.thu"), value: 4 },
        { label: t("scanRateManagement.dialog.setScanRate.fri"), value: 5 },
        { label: t("scanRateManagement.dialog.setScanRate.sat"), value: 6 },
        { label: t("scanRateManagement.dialog.setScanRate.sun"), value: 0 },
    ];

    const updateState = <K extends keyof CronDialogState>(key: K, value: CronDialogState[K]) => {
        setCronState((prev) => ({ ...prev, [key]: value }));
    };

    useEffect(() => {
        if (!dialogOpen) return;

        const parsed = parseCronExpressionToDialogState(initialCronExpression);
        setCronState(parsed ?? createDefaultDialogState());
    }, [dialogOpen, initialCronExpression]);

    const value = buildCronExpression(cronState);
    const humanText = cronDialogStateToHumanText(cronState, t);

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title={t("scanRateManagement.dialog.setScanRate.title")} />
            </DialogTitle>

            <DialogContent dividers>
                <Tabs
                    value={cronState.tab}
                    onChange={(_, v: CronDialogTab) => updateState("tab", v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
                >
                    <Tab label={t("scanRateManagement.dialog.setScanRate.minutes")} value="minutes" />
                    <Tab label={t("scanRateManagement.dialog.setScanRate.hourly")} value="hourly" />
                    <Tab label={t("scanRateManagement.dialog.setScanRate.daily")} value="daily" />
                    <Tab label={t("scanRateManagement.dialog.setScanRate.weekly")} value="weekly" />
                    <Tab label={t("scanRateManagement.dialog.setScanRate.monthly")} value="monthly" />
                </Tabs>

                {cronState.tab === "minutes" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <TextField
                            type="number"
                            size="small"
                            value={cronState.minuteInterval}
                            onChange={(e) => updateState("minuteInterval", Math.max(1, Math.min(59, Number(e.target.value))))}
                            slotProps={{ htmlInput: { min: 1, max: 59 } }}
                            sx={{ width: 90 }}
                        />
                        {(() => {
                            const timeText = t("scanRateManagement.dialog.setScanRate.executeEveryMinute", {
                                minutes: cronState.minuteInterval,
                                unit: t("scanRateManagement.dialog.setScanRate.unit.minute"),
                            });
                            const executeText = t("scanRateManagement.dialog.setScanRate.action.executeOnce");
                            return <Typography>{timeText} {executeText}</Typography>;
                        })()}
                    </Box>
                )}

                {cronState.tab === "hourly" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>

                        <Select size="small" value={cronState.hourMinute} onChange={(e) => updateState("hourMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        {(() => {
                            const timeText = t("scanRateManagement.dialog.setScanRate.executeEveryMinute", {
                                minutes: cronState.hourMinute,
                                unit: t("scanRateManagement.dialog.setScanRate.unit.minute"),
                            });
                            const executeText = t("scanRateManagement.dialog.setScanRate.action.executeOnce");
                            return <Typography>{timeText} {executeText}</Typography>;
                        })()}
                    </Box>
                )}

                {cronState.tab === "daily" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.daily")}</Typography>
                        <Select size="small" value={cronState.dailyHour} onChange={(e) => updateState("dailyHour", Number(e.target.value))} sx={{ width: 90 }}>
                            {hours.map((h) => (
                                <MenuItem key={h} value={h}>{pad(h)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.unit.hour")}</Typography>
                        <Select size="small" value={cronState.dailyMinute} onChange={(e) => updateState("dailyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.unit.minute")}{t("scanRateManagement.dialog.setScanRate.action.executeOnce")}</Typography>
                    </Box>
                )}

                {cronState.tab === "weekly" && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Box>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                                {t("scanRateManagement.dialog.setScanRate.selectWeeklyDay")}
                            </Typography>
                            <ToggleButtonGroup
                                value={cronState.weeklyDays}
                                onChange={(_, val: number[]) => {
                                    if (val.length > 0) updateState("weeklyDays", val);
                                }}
                                size="small"
                            >
                                {days.map((d) => (
                                    <ToggleButton key={d.value} value={d.value} sx={{ minWidth: 44 }}>
                                        {d.label}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <Select size="small" value={cronState.weeklyHour} onChange={(e) => updateState("weeklyHour", Number(e.target.value))} sx={{ width: 90 }}>
                                {hours.map((h) => (
                                    <MenuItem key={h} value={h}>{pad(h)}</MenuItem>
                                ))}
                            </Select>
                            <Typography>{t("scanRateManagement.dialog.setScanRate.unit.hour")}</Typography>
                            <Select size="small" value={cronState.weeklyMinute} onChange={(e) => updateState("weeklyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                                {minutes.map((m) => (
                                    <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                                ))}
                            </Select>
                            <Typography>{t("scanRateManagement.dialog.setScanRate.unit.minute")}{t("scanRateManagement.dialog.setScanRate.action.executeOnce")}</Typography>
                        </Box>
                    </Box>
                )}

                {cronState.tab === "monthly" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.monthly")}</Typography>
                        <Select size="small" value={cronState.monthlyDay} onChange={(e) => updateState("monthlyDay", Number(e.target.value))} sx={{ width: 90 }}>
                            {monthDays.map((d) => (
                                <MenuItem key={d} value={d}>{d}</MenuItem>
                            ))}
                        </Select>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.unit.day")}</Typography>
                        <Select size="small" value={cronState.monthlyHour} onChange={(e) => updateState("monthlyHour", Number(e.target.value))} sx={{ width: 90 }}>
                            {hours.map((h) => (
                                <MenuItem key={h} value={h}>{pad(h)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.unit.hour")}</Typography>
                        <Select size="small" value={cronState.monthlyMinute} onChange={(e) => updateState("monthlyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>{t("scanRateManagement.dialog.setScanRate.unit.minute")}{t("scanRateManagement.dialog.setScanRate.action.executeOnce")}</Typography>
                    </Box>
                )}

                <Box sx={{ mt: 3, px: 1.5, py: 1, bgcolor: "semantic.borderSubtle", borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">{t("scanRateManagement.dialog.create.cronExpressionPreview")}</Typography>
                    <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>{humanText}</Typography>
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>{t("shared.cancel")}</Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        onChange?.(value, humanText);
                        onClose();
                    }}
                >
                    {t("shared.confirm")}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CornGeneraterDialog;
