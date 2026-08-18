export type CronDialogTab = "minutes" | "hourly" | "daily" | "weekly" | "monthly";

export type CronDialogState = {
    tab: CronDialogTab;
    minuteInterval: number;
    hourMinute: number;
    dailyHour: number;
    dailyMinute: number;
    weeklyDays: number[];
    weeklyHour: number;
    weeklyMinute: number;
    monthlyDay: number;
    monthlyHour: number;
    monthlyMinute: number;
};

export const DEFAULT_CRON_DIALOG_STATE: CronDialogState = {
    tab: "minutes",
    minuteInterval: 5,
    hourMinute: 0,
    dailyHour: 8,
    dailyMinute: 0,
    weeklyDays: [1],
    weeklyHour: 8,
    weeklyMinute: 0,
    monthlyDay: 1,
    monthlyHour: 8,
    monthlyMinute: 0,
};

const pad = (value: number) => String(value).padStart(2, "0");

const parseIntInRange = (raw: string, min: number, max: number): number | null => {
    if (!/^\d+$/.test(raw)) return null;
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) return null;
    return parsed;
};

const weekDayLabelMap: Record<number, string> = {
    0: "週日",
    1: "週一",
    2: "週二",
    3: "週三",
    4: "週四",
    5: "週五",
    6: "週六",
};

export const buildCronExpression = (state: CronDialogState): string => {
    switch (state.tab) {
        case "minutes":
            return `*/${state.minuteInterval} * * * *`;
        case "hourly":
            return `${state.hourMinute} * * * *`;
        case "daily":
            return `${state.dailyMinute} ${state.dailyHour} * * *`;
        case "weekly": {
            const weekPart = state.weeklyDays.length > 0
                ? [...state.weeklyDays].sort((a, b) => a - b).join(",")
                : "*";
            return `${state.weeklyMinute} ${state.weeklyHour} * * ${weekPart}`;
        }
        case "monthly":
            return `${state.monthlyMinute} ${state.monthlyHour} ${state.monthlyDay} * *`;
    }
};

export const cronDialogStateToHumanText = (state: CronDialogState): string => {
    switch (state.tab) {
        case "minutes":
            return `每 ${state.minuteInterval} 分鐘執行`;
        case "hourly":
            return `每小時 ${pad(state.hourMinute)} 分執行`;
        case "daily":
            return `每日 ${pad(state.dailyHour)}:${pad(state.dailyMinute)} 執行`;
        case "weekly": {
            const dayLabels = [...state.weeklyDays]
                .sort((a, b) => a - b)
                .map((day) => weekDayLabelMap[day] ?? String(day));

            return `每週 ${dayLabels.join("、")} ${pad(state.weeklyHour)}:${pad(state.weeklyMinute)} 執行`;
        }
        case "monthly":
            return `每月 ${state.monthlyDay} 日 ${pad(state.monthlyHour)}:${pad(state.monthlyMinute)} 執行`;
    }
};

export const parseCronExpressionToDialogState = (cronExpression?: string): CronDialogState | null => {
    const cron = cronExpression?.trim();
    if (!cron) return null;

    const parts = cron.split(/\s+/);
    if (parts.length !== 5) return null;

    const [minutePart, hourPart, dayPart, monthPart, weekPart] = parts;

    if (minutePart.startsWith("*/") && hourPart === "*" && dayPart === "*" && monthPart === "*" && weekPart === "*") {
        const interval = parseIntInRange(minutePart.slice(2), 1, 59);
        if (interval === null) return null;
        return {
            ...DEFAULT_CRON_DIALOG_STATE,
            tab: "minutes",
            minuteInterval: interval,
        };
    }

    if (hourPart === "*" && dayPart === "*" && monthPart === "*" && weekPart === "*") {
        const minute = parseIntInRange(minutePart, 0, 59);
        if (minute === null) return null;
        return {
            ...DEFAULT_CRON_DIALOG_STATE,
            tab: "hourly",
            hourMinute: minute,
        };
    }

    if (dayPart === "*" && monthPart === "*" && weekPart === "*") {
        const minute = parseIntInRange(minutePart, 0, 59);
        const hour = parseIntInRange(hourPart, 0, 23);
        if (minute === null || hour === null) return null;
        return {
            ...DEFAULT_CRON_DIALOG_STATE,
            tab: "daily",
            dailyMinute: minute,
            dailyHour: hour,
        };
    }

    if (dayPart === "*" && monthPart === "*" && weekPart !== "*") {
        const minute = parseIntInRange(minutePart, 0, 59);
        const hour = parseIntInRange(hourPart, 0, 23);
        const dayList = weekPart
            .split(",")
            .map((item) => parseIntInRange(item.trim(), 0, 6))
            .filter((item): item is number => item !== null);

        if (minute === null || hour === null || dayList.length === 0) return null;

        return {
            ...DEFAULT_CRON_DIALOG_STATE,
            tab: "weekly",
            weeklyMinute: minute,
            weeklyHour: hour,
            weeklyDays: Array.from(new Set(dayList)).sort((a, b) => a - b),
        };
    }

    if (monthPart === "*" && weekPart === "*") {
        const minute = parseIntInRange(minutePart, 0, 59);
        const hour = parseIntInRange(hourPart, 0, 23);
        const day = parseIntInRange(dayPart, 1, 31);
        if (minute === null || hour === null || day === null) return null;
        return {
            ...DEFAULT_CRON_DIALOG_STATE,
            tab: "monthly",
            monthlyMinute: minute,
            monthlyHour: hour,
            monthlyDay: day,
        };
    }

    return null;
};

export const cronExpressionToHumanText = (cronExpression?: string): string => {
    const parsed = parseCronExpressionToDialogState(cronExpression);
    if (!parsed) return cronExpression?.trim() || "-";
    return cronDialogStateToHumanText(parsed);
};
