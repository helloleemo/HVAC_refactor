import { useEffect, useState } from "react";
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
    const [cronState, setCronState] = useState<CronDialogState>(createDefaultDialogState);

    const days = [
        { label: "一", value: 1 },
        { label: "二", value: 2 },
        { label: "三", value: 3 },
        { label: "四", value: 4 },
        { label: "五", value: 5 },
        { label: "六", value: 6 },
        { label: "日", value: 0 },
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
    const humanText = cronDialogStateToHumanText(cronState);

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="設定排程週期" />
            </DialogTitle>

            <DialogContent dividers>
                <Tabs
                    value={cronState.tab}
                    onChange={(_, v: CronDialogTab) => updateState("tab", v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
                >
                    <Tab label="每幾分鐘" value="minutes" />
                    <Tab label="每小時" value="hourly" />
                    <Tab label="每日" value="daily" />
                    <Tab label="每週" value="weekly" />
                    <Tab label="每月" value="monthly" />
                </Tabs>

                {cronState.tab === "minutes" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>每</Typography>
                        <TextField
                            type="number"
                            size="small"
                            value={cronState.minuteInterval}
                            onChange={(e) => updateState("minuteInterval", Math.max(1, Math.min(59, Number(e.target.value))))}
                            slotProps={{ htmlInput: { min: 1, max: 59 } }}
                            sx={{ width: 90 }}
                        />
                        <Typography>分鐘執行一次</Typography>
                    </Box>
                )}

                {cronState.tab === "hourly" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>每小時在</Typography>
                        <Select size="small" value={cronState.hourMinute} onChange={(e) => updateState("hourMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>分執行</Typography>
                    </Box>
                )}

                {cronState.tab === "daily" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>每日</Typography>
                        <Select size="small" value={cronState.dailyHour} onChange={(e) => updateState("dailyHour", Number(e.target.value))} sx={{ width: 90 }}>
                            {hours.map((h) => (
                                <MenuItem key={h} value={h}>{pad(h)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>時</Typography>
                        <Select size="small" value={cronState.dailyMinute} onChange={(e) => updateState("dailyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>分執行</Typography>
                    </Box>
                )}

                {cronState.tab === "weekly" && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Box>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                                選擇星期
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
                            <Typography>時</Typography>
                            <Select size="small" value={cronState.weeklyMinute} onChange={(e) => updateState("weeklyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                                {minutes.map((m) => (
                                    <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                                ))}
                            </Select>
                            <Typography>分執行</Typography>
                        </Box>
                    </Box>
                )}

                {cronState.tab === "monthly" && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography>每月</Typography>
                        <Select size="small" value={cronState.monthlyDay} onChange={(e) => updateState("monthlyDay", Number(e.target.value))} sx={{ width: 90 }}>
                            {monthDays.map((d) => (
                                <MenuItem key={d} value={d}>{d}</MenuItem>
                            ))}
                        </Select>
                        <Typography>日</Typography>
                        <Select size="small" value={cronState.monthlyHour} onChange={(e) => updateState("monthlyHour", Number(e.target.value))} sx={{ width: 90 }}>
                            {hours.map((h) => (
                                <MenuItem key={h} value={h}>{pad(h)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>時</Typography>
                        <Select size="small" value={cronState.monthlyMinute} onChange={(e) => updateState("monthlyMinute", Number(e.target.value))} sx={{ width: 90 }}>
                            {minutes.map((m) => (
                                <MenuItem key={m} value={m}>{pad(m)}</MenuItem>
                            ))}
                        </Select>
                        <Typography>分執行</Typography>
                    </Box>
                )}

                <Box sx={{ mt: 3, px: 1.5, py: 1, bgcolor: "grey.50", borderRadius: 1, border: "1px solid", borderColor: "divider" }}>
                    <Typography variant="caption" color="text.secondary">排程預覽</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>{humanText}</Typography>
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>取消</Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        onChange?.(value, humanText);
                        onClose();
                    }}
                >
                    確認
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CornGeneraterDialog;
