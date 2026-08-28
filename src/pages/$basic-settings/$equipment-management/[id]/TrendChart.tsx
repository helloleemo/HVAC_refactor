import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { tagService } from "@/api/services/tagService";
import type { TagItem } from "@/api/types/equipment";
import TagValueTrendChart, { type TagBoundary, type TagTrendSeries } from "./charts/TagValueTrendChart";
import BoundaryButton from "./components/BoundaryButton";
import { useTranslation } from "react-i18next";

interface TrendChartProps {
    tags: TagItem[];
}

const toDatetimeLocalValue = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const getDefaultRange = () => {
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);
    return {
        startTimeInput: toDatetimeLocalValue(startTime),
        endTimeInput: toDatetimeLocalValue(endTime),
    };
};

const TrendChart = ({ tags }: TrendChartProps) => {
    const { t } = useTranslation("basicSettings");
    const theme = useTheme();
    const defaultRange = useMemo(() => getDefaultRange(), []);
    const [startTimeInput, setStartTimeInput] = useState(defaultRange.startTimeInput);
    const [endTimeInput, setEndTimeInput] = useState(defaultRange.endTimeInput);
    const [appliedRange, setAppliedRange] = useState(defaultRange);
    const [series, setSeries] = useState<TagTrendSeries[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [boundaries, setBoundaries] = useState<Record<string, TagBoundary>>({});

    const tagIds = useMemo(() => tags.map((tag) => tag.id), [tags]);

    const isRangeInvalid = Boolean(startTimeInput) && Boolean(endTimeInput) && new Date(startTimeInput) >= new Date(endTimeInput);

    const handleSearch = () => {
        if (isRangeInvalid) return;
        setAppliedRange({ startTimeInput, endTimeInput });
    };

    const applyQuickRange = (unit: "hour" | "day" | "week" | "month") => {
        const endTime = new Date();
        const startTime = new Date(endTime);
        switch (unit) {
            case "hour":
                startTime.setHours(startTime.getHours() - 1);
                break;
            case "day":
                startTime.setDate(startTime.getDate() - 1);
                break;
            case "week":
                startTime.setDate(startTime.getDate() - 7);
                break;
            case "month":
                startTime.setMonth(startTime.getMonth() - 1);
                break;
        }

        const range = {
            startTimeInput: toDatetimeLocalValue(startTime),
            endTimeInput: toDatetimeLocalValue(endTime),
        };
        setStartTimeInput(range.startTimeInput);
        setEndTimeInput(range.endTimeInput);
        setAppliedRange(range);
    };

    useEffect(() => {
        if (tagIds.length === 0) {
            setSeries([]);
            return;
        }

        let isActive = true;

        const fetchTrend = async () => {
            setIsLoading(true);
            setHasError(false);
            try {
                const items = await tagService.getValueRange({
                    tagIds,
                    startTime: new Date(appliedRange.startTimeInput).toISOString(),
                    endTime: new Date(appliedRange.endTimeInput).toISOString(),
                });
                if (!isActive) return;

                const nextSeries: TagTrendSeries[] = items.map((item) => {
                    const tag = tags.find((t) => t.id === item.dataTagId);
                    const data = item.values
                        .filter((value) => value.numericValue !== null)
                        .map((value) => [new Date(value.time).getTime(), value.numericValue as number] as [number, number])
                        .sort((a, b) => a[0] - b[0]);

                    return {
                        tagId: item.dataTagId,
                        name: tag?.name || tag?.nodeName || item.dataTagId,
                        unit: item.values[0]?.unit,
                        data,
                    };
                });

                setSeries(nextSeries);
            } catch (error) {
                console.error("Failed to fetch tag value range", error);
                if (isActive) {
                    setSeries([]);
                    setHasError(true);
                }
            } finally {
                if (isActive) setIsLoading(false);
            }
        };

        void fetchTrend();

        return () => {
            isActive = false;
        };
    }, [tagIds, appliedRange, tags]);

    const hasData = series.some((s) => s.data.length > 0);

    if (tagIds.length === 0) {
        return (
            <Box
                sx={{
                    p: 3,
                    borderRadius: 2,
                    border: `1px dashed ${alpha(theme.palette.divider, 0.65)}`,
                    textAlign: "center",
                }}
            >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {t("equipmentManagement.details.noModelingData")}
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap", pt: 3 }}>
                <BoundaryButton tags={tags} boundaries={boundaries} onChange={setBoundaries} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                    <Stack direction="row" spacing={0.5}>
                        <Button variant="outlined" size="small" sx={{ minWidth: 0, px: 1.25 }} onClick={() => applyQuickRange("hour")}>
                            {t("equipmentManagement.trend.quickRange.hour")}
                        </Button>
                        <Button variant="outlined" size="small" sx={{ minWidth: 0, px: 1.25 }} onClick={() => applyQuickRange("day")}>
                            {t("equipmentManagement.trend.quickRange.day")}
                        </Button>
                        <Button variant="outlined" size="small" sx={{ minWidth: 0, px: 1.25 }} onClick={() => applyQuickRange("week")}>
                            {t("equipmentManagement.trend.quickRange.week")}
                        </Button>
                        <Button variant="outlined" size="small" sx={{ minWidth: 0, px: 1.25 }} onClick={() => applyQuickRange("month")}>
                            {t("equipmentManagement.trend.quickRange.month")}
                        </Button>
                    </Stack>
                    <TextField
                        label={t("equipmentManagement.trend.startTime")}
                        type="datetime-local"
                        size="small"
                        value={startTimeInput}
                        onChange={(e) => setStartTimeInput(e.target.value)}
                        error={isRangeInvalid}
                        slotProps={{ inputLabel: { shrink: true } }}
                    />
                    <TextField
                        label={t("equipmentManagement.trend.endTime")}
                        type="datetime-local"
                        size="small"
                        value={endTimeInput}
                        onChange={(e) => setEndTimeInput(e.target.value)}
                        error={isRangeInvalid}
                        helperText={isRangeInvalid ? t("equipmentManagement.trend.invalidRange") : undefined}
                        slotProps={{ inputLabel: { shrink: true } }}
                    />
                    <Button
                        variant="contained"
                        // size="small"
                        onClick={handleSearch}
                        disabled={isRangeInvalid || !startTimeInput || !endTimeInput}
                    >
                        {t("equipmentManagement.trend.search")}
                    </Button>
                </Box>
            </Box>

            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    height: `calc(85vh - 380px)`,
                    display: "flex",
                    alignItems: isLoading || hasError || !hasData ? "center" : "stretch",
                    justifyContent: isLoading || hasError || !hasData ? "center" : "stretch",
                    borderRadius: 2,
                    border: !isLoading && (hasError || !hasData) ? `1px dashed ${alpha(theme.palette.divider, 0.65)}` : undefined,
                }}
            >
                {isLoading ? (
                    <CircularProgress size={28} />
                ) : hasError ? (
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {t("equipmentManagement.trend.loadFailed")}
                    </Typography>
                ) : !hasData ? (
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {t("equipmentManagement.trend.noData")}
                    </Typography>
                ) : (
                    <TagValueTrendChart series={series} boundaries={boundaries} />
                )}
            </Box>
        </Box>
    );
};

export default TrendChart;