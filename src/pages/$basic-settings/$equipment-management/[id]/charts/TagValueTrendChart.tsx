import { Box } from "@mui/material";
import { useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import { Chart, type ChartOptions } from "@highcharts/react";
import { LineSeries } from "@highcharts/react/series/Line";
import { getHighchartsThemeOptions } from "./helpers/highchartsTheme";

export interface TagTrendSeries {
    tagId: string;
    name: string;
    unit?: string;
    data: [number, number][];
}

export interface TagBoundary {
    min?: number;
    max?: number;
}

interface TagValueTrendChartProps {
    series: TagTrendSeries[];
    boundaries?: Record<string, TagBoundary>;
}

const TagValueTrendChart = ({ series, boundaries }: TagValueTrendChartProps) => {
    const theme = useTheme();
    const themeOptions = getHighchartsThemeOptions(theme);
    const xAxisOptions = Array.isArray(themeOptions.xAxis) ? themeOptions.xAxis[0] : themeOptions.xAxis;
    const yAxisOptions = Array.isArray(themeOptions.yAxis) ? themeOptions.yAxis[0] : themeOptions.yAxis;
    const seriesColors = theme.palette.chart.seriesColors;

    const getSeriesColor = (index: number) =>
        seriesColors && seriesColors.length > 0 ? seriesColors[index % seriesColors.length] : theme.palette.primary.main;

    const options = useMemo<ChartOptions>(
        () => ({
            ...themeOptions,
            chart: {
                ...themeOptions.chart,
                type: "line",
                animation: false,
            },
            title: { text: undefined },
            credits: { enabled: false },
            xAxis: {
                ...xAxisOptions,
                type: "datetime",
                title: {
                    ...xAxisOptions?.title,
                    text: "時間",
                },
            },
            yAxis: series.map((s, index) => {
                const color = getSeriesColor(index);
                const boundary = boundaries?.[s.tagId];
                const hasMin = boundary?.min !== undefined;
                const hasMax = boundary?.max !== undefined;
                const normalizedMin = hasMin && hasMax ? Math.min(boundary.min as number, boundary.max as number) : boundary?.min;
                const normalizedMax = hasMin && hasMax ? Math.max(boundary.min as number, boundary.max as number) : boundary?.max;
                const plotLines = [
                    normalizedMin !== undefined
                        ? {
                            value: normalizedMin,
                            color,
                            width: 1,
                            dashStyle: "ShortDash" as const,
                            zIndex: 4,
                            label: { text: "下界", style: { color } },
                        }
                        : undefined,
                    normalizedMax !== undefined
                        ? {
                            value: normalizedMax,
                            color,
                            width: 1,
                            dashStyle: "ShortDash" as const,
                            zIndex: 4,
                            label: { text: "上界", style: { color } },
                        }
                        : undefined,
                ].filter((line): line is NonNullable<typeof line> => line !== undefined);

                return {
                    ...yAxisOptions,
                    title: {
                        ...yAxisOptions?.title,
                        text: s.unit ? `${s.name} (${s.unit})` : s.name,
                        style: { ...yAxisOptions?.title?.style, color },
                    },
                    labels: {
                        ...yAxisOptions?.labels,
                        style: { ...yAxisOptions?.labels?.style, color },
                    },
                    visible: index < 5,
                    opposite: index % 2 === 1,
                    gridLineWidth: index === 0 ? 1 : 0,
                    min: normalizedMin,
                    max: normalizedMax,
                    plotLines,
                };
            }),
            legend: {
                ...themeOptions.legend,
                enabled: true,
                verticalAlign: "top",
                align: "center",
            },
            tooltip: {
                ...themeOptions.tooltip,
                shared: true,
                xDateFormat: "%Y-%m-%d %H:%M",
            },
            plotOptions: {
                series: {
                    lineWidth: 1.5,
                    marker: {
                        enabled: false,
                    },
                },
            },
        }),
        [themeOptions, xAxisOptions, yAxisOptions, series, boundaries, seriesColors],
    );

    return (
        <Box
            sx={{
                width: "100%",
                height: "100%",
                minHeight: 0,
                "& > div": {
                    width: "100%",
                    minHeight: "100%",
                },
            }}
        >
            <Chart
                options={options}
                containerProps={{
                    style: { width: "100%", minHeight: "100%" },
                }}
            >
                {series.map((s, index) => (
                    <LineSeries
                        key={s.tagId}
                        name={s.unit ? `${s.name} (${s.unit})` : s.name}
                        data={s.data}
                        color={getSeriesColor(index)}
                        options={{ yAxis: index, visible: index < 5 }}
                        events={{
                            hide: function () {
                                this.yAxis?.update({ visible: false });
                            },
                            show: function () {
                                this.yAxis?.update({ visible: true });
                            },
                        }}
                    />
                ))}
            </Chart>
        </Box>
    );
};

export default TagValueTrendChart;
