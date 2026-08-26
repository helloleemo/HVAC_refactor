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
import { useState } from "react";
import type { APIConnectionConfigDetail, ConnectionConfigItem, OPCUAConnectionConfigDetail } from "@/api/types/connectionConfig";
import { protocolTypeLabelMap, sourceTypeLabelMap, statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";
import { cronExpressionToHumanText } from "../../$schedule-management/utils/cronExpression";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import { useEffect } from "react";
import { protocolTypeConfig, type ProtocolFields } from "../helpers/protocolTypeConfig";

type SourceViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    source?: ConnectionConfigItem | null;
};

type SourceDetail = OPCUAConnectionConfigDetail | APIConnectionConfigDetail;
type FieldFormatter = (data: SourceDetail) => string | number;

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

const SourceViewDialog = ({ dialogOpen, onClose, source }: SourceViewDialogProps) => {
    const { withLoading } = useCrudOperationState();
    const [fields, setFields] = useState<ProtocolFields[] | null>(null);
    const [detailData, setDetailData] = useState<SourceDetail | null>(null);

    const fieldFormatters: Partial<Record<string, FieldFormatter>> = {
        sourceType: (data) => sourceTypeLabelMap[data.sourceType] ?? String(data.sourceType),
        protocolType: (data) => protocolTypeLabelMap[data.protocolType] ?? String(data.protocolType),
        status: (data) => statusLabelMap[data.status] ?? String(data.status),
        createdAt: (data) => formatDateTime(data.createdAt),
        updatedAt: (data) => formatDateTime(data.updatedAt),
    };

    const getFieldValue = (fieldKey: string, data: SourceDetail): string | number => {
        const formatter = fieldFormatters[fieldKey];
        // console.log("getFieldValue", fieldKey, data, formatter);
        if (formatter) return formatter(data);

        const rawValue = (data as unknown as Record<string, unknown>)[fieldKey];

        if (rawValue == null || rawValue === undefined || rawValue === "") {
            return "-";
        }
        else if (typeof rawValue === "string" || typeof rawValue === "number") {
            return rawValue;
        } else if (typeof rawValue === "boolean") {
            return rawValue ? "是" : "否";
        }

        return JSON.stringify(rawValue);
    };

    const getSourceData = async () => {
        await withLoading(async () => {
            const data = await connectionConfigService.getById(source?.id || "");
            const selectedProtocolFields = protocolTypeConfig(data.protocolType);
            setDetailData(data);
            setFields(selectedProtocolFields);
            console.log("Source detail fetched:", fields, data);
        })
    }

    useEffect(() => {
        if (source?.id) {
            getSourceData();
        }
    }, [source?.id]);

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="來源詳情" />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {!source ? (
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
                        {fields?.map((field) => (
                            <Box key={field.key}>
                                {field.key === "scheduledTask" ? (
                                    <Box sx={{ py: 1 }}>
                                        <Typography variant="body2" color="text.primary" sx={{ mb: 1 }}>
                                            {field.label}
                                        </Typography>
                                        {!detailData?.scheduledTask?.length ? (
                                            <Typography variant="body2" color="text.secondary">-</Typography>
                                        ) : (
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                                {detailData.scheduledTask.map((task) => (
                                                    <Box
                                                        key={task.scheduledTaskId}
                                                        sx={{
                                                            border: 1,
                                                            borderColor: "divider",
                                                            borderRadius: 1,
                                                            p: 1.5,
                                                            backgroundColor: "rgba(0,0,0,0.02)",
                                                        }}
                                                    >
                                                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                                            {task.taskName || "未命名任務"}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            掃描頻率: {cronExpressionToHumanText(task.cronExpression)}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            狀態: {statusLabelMap[task.status] ?? String(task.status)}
                                                        </Typography>
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    <Row
                                        label={field.label}
                                        value={detailData ? getFieldValue(field.key, detailData) : "-"}
                                    />
                                )}
                                <Divider />
                            </Box>
                        ))}
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>關閉</Button>
            </DialogActions>
        </Dialog>
    );
};

export default SourceViewDialog;
