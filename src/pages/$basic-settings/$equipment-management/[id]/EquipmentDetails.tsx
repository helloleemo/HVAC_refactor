

import { N30x30ArrowLeft, N30x30OptionsEdit } from "@/components/icons/generated";
import SectionLayout from "@/components/SectionLayout";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import Divider from "@mui/material/Divider";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { equipmentService } from "@/api/services/equipmentService";
import type { EquipmentDetail } from "@/api/types/equipment";
import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import EquipmentTagDatagrid from "./EquipmentTagDatagrid";
import AddEquipmentTagDialog from "./components/AddEquipmentTagDialog";
import EquipmentEditDialog, { type EquipmentEditPayload } from "../components/EquipmentEditDialog";
import TrendChart from "./TrendChart";
import { N30x30ArrowUpArrow } from "@/components/icons/generated";
import IconButton from "@mui/material/IconButton";

const FieldRow = ({ label, value }: { label: string; value?: ReactNode }) => (
    <Box
        sx={{
            display: "grid",
            gridTemplateColumns: "128px 1fr",
            gap: 2,
            alignItems: "center",
            py: 1.25,
        }}
    >
        <Typography
            variant="body2"
            sx={{
                color: "text.secondary",
                fontWeight: 600,
                letterSpacing: "0.02em",
            }}
        >
            {label}
        </Typography>
        <Typography
            variant="body2"
            sx={{
                color: "text.primary",
                wordBreak: "break-word",
                whiteSpace: "pre-wrap",
                lineHeight: 1.7,
            }}
        >
            {value ?? "-"}
        </Typography>
    </Box>
);

const EquipmentDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const theme = useTheme();
    const [detail, setDetail] = useState<EquipmentDetail | null>(null);
    const [isAddTagDialogOpen, setIsAddTagDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const { isLoading, isSubmitting, setIsSubmitting, withLoading } = useCrudOperationState();
    type SectionKey = "info" | "modeling" | "trend";
    const [expandedSection, setExpandedSection] = useState<SectionKey | null>("info");

    const toggleSection = (key: SectionKey) => {
        setExpandedSection((prev) => (prev === key ? null : key));
    };

    useEffect(() => {
        if (!id) {
            setDetail(null);
            return;
        }

        let isActive = true;

        const fetchDetail = async () => {
            await withLoading(async () => {
                const details = await equipmentService.getById(id, { i18n: true });
                if (!isActive) return;
                setDetail(details as EquipmentDetail);
            });
        };

        void fetchDetail();

        return () => {
            isActive = false;
        };
    }, [id]);

    const refreshDetail = async () => {
        if (!id) return;
        const details = await equipmentService.getById(id, { i18n: false });
        setDetail(details as EquipmentDetail);
    };

    const handleReturnToList = () => {
        navigate(-1);
    };

    const handleOpenAddTagDialog = () => {
        if (!detail) return;
        setIsAddTagDialogOpen(true);
    };

    const handleCloseAddTagDialog = () => {
        setIsAddTagDialogOpen(false);
    };

    const handleOpenEditDialog = () => {
        if (!detail) return;
        setIsEditDialogOpen(true);
    };

    const handleCloseEditDialog = () => {
        if (isSubmitting) return;
        setIsEditDialogOpen(false);
    };

    const handleSubmitEdit = async (payload: EquipmentEditPayload) => {
        if (!detail) return;

        try {
            setIsSubmitting(true);
            const { imageBase64, ...restPayload } = payload;
            await equipmentService.update(
                detail.id,
                imageBase64
                    ? payload
                    : restPayload,
            );
            handleCloseEditDialog();
            await refreshDetail();
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderSectionHeader = (title: string, key: SectionKey, action?: ReactNode) => (
        <Box
            onClick={() => toggleSection(key)}
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                py: 1.25,
                px: 0.5,
                cursor: "pointer",
                userSelect: "none",
                bgcolor: theme.palette.semantic.surfaceSubtle,
                transition: "transform 0.5s ease",

            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
                <Box
                    sx={{
                        pl: 1,
                    }}
                ><TitleText title={title} size="small" /></Box>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2, pr:2 }}>
                {action && (
                    <Box
                        onClick={(event) => {
                            event.stopPropagation();
                            // if (typeof action === "object") {
                            //     // no-op: action is rendered by caller
                            // }
                        }}
                    >
                        {action}
                    </Box>
                )}

                <Box
                    sx={{
                        width: 20,
                        height: 20,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "text.secondary",
                        transition: "transform 0.3s ease",
                        transform: expandedSection === key ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 700,
                            fontSize: 18,
                            lineHeight: 0,
                            display: "block",
                            
                        }}
                    >
                        {/* <IconButton> */}
                            <N30x30ArrowUpArrow accentColor={"text.secondary"} />
                        {/* </IconButton> */}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );

    return (
        <>
            <SectionLayout>
                <Box sx={{ minHeight: "100%", display: "flex", flexDirection: "column", gap: 2 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        {/* <TitleText title="設備詳情" /> */}

                        <Button
                            variant="outlined"
                            onClick={handleReturnToList}
                            size="small"
                        >
                            <N30x30ArrowLeft accentColor={"primary.main"} />
                            <Typography variant="button" sx={{
                                ml: 1,
                                color: "primary.main"
                            }}>
                                返回列表
                            </Typography>
                        </Button>
                    </Box>
                    <Box
                        sx={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            overflow: "hidden",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
                                borderRadius: 2,
                                bgcolor: alpha(theme.palette.background.paper, 0.8),
                                overflow: "hidden",

                            }}
                        >
                            {/* 設備資訊 */}
                            {renderSectionHeader(
                                "設備資訊",
                                "info",
                                <Button
                                    // variant="outlined"
                                    size="small"
                                    onClick={handleOpenEditDialog}
                                    disabled={!detail || isSubmitting}
                                    sx={{ minWidth: 0, p: 0, borderRadius: 1.5 }}
                                >
                                    <N30x30OptionsEdit accentColor="text.secondary" />
                                </Button>
                            )}
                            <Collapse in={expandedSection === "info"} timeout={300} unmountOnExit>
                                <Box sx={{
                                    p: 1,
                                }}>
                                    {isLoading ? (
                                        <Box >
                                            {Array.from({ length: 7 }).map((_, index) => (
                                                <Box key={index} sx={{ py: 0 }}>
                                                    <Skeleton variant="text" width="100%" height={28} sx={{ bgcolor: alpha(theme.palette.text.primary, 0.08) }} />
                                                    {index < 6 && <Divider sx={{ mt: 1, borderColor: alpha(theme.palette.divider, 0.8) }} />}
                                                </Box>
                                            ))}
                                        </Box>
                                    ) : detail ? (
                                        <Box
                                            sx={{
                                                display: "grid",
                                                gridTemplateColumns: { md: "0.8fr 1.5fr" },
                                                gap: 2,
                                                alignItems: "stretch",
                                                // overflowY: "hidden",
                                                // overflowX: "hidden",
                                                // height: "100%",
                                                height: `calc(85vh - 300px)`,
                                                overflowY: "scroll",

                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: 2,
                                                    // p: 1,
                                                }}
                                            >
                                                {detail.imageUri ? (
                                                    <Box
                                                        component="img"
                                                        src={detail.imageUri}
                                                        alt={detail.displayName || "Equipment Image"}
                                                        sx={{
                                                            width: "100%",
                                                            height: 220,
                                                            objectFit: "cover",
                                                            borderRadius: 2,
                                                        }}
                                                    />
                                                ) : (
                                                    <Box
                                                        sx={{
                                                            width: "100%",
                                                            height: 220,
                                                            borderRadius: 2,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            color: "text.secondary",
                                                        }}
                                                    >
                                                        無圖片
                                                    </Box>
                                                )}

                                                <Box sx={{ display: "grid", gap: 1.2 }}>
                                                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                                        <Typography sx={{ color: "text.secondary" }}>設備名稱</Typography>
                                                        <Typography sx={{ color: "text.primary", fontWeight: 600 }}>{detail.displayName}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                                        <Typography sx={{ color: "text.secondary" }}>設備代碼</Typography>
                                                        <Typography sx={{ color: "text.primary", fontWeight: 600 }}>{detail.equipmentCode || "-"}</Typography>
                                                    </Box>
                                                </Box>
                                            </Box>

                                            <Box
                                                sx={{ pr: 0.5 }}
                                            >
                                                <FieldRow label="ID" value={detail.id} />
                                                <Divider />
                                                <FieldRow label="設備代碼" value={detail.equipmentCode} />
                                                <Divider />
                                                <FieldRow label="設備名稱" value={detail.displayName} />
                                                <Divider />
                                                <FieldRow label="設備類型" value={detail.categoryName} />
                                                <Divider />
                                                <FieldRow label="描述" value={detail.description || "-"} />
                                                <Divider />
                                                <FieldRow label="狀態" value={statusLabelMap[detail.status] ?? String(detail.status)} />
                                                <Divider />
                                                <FieldRow label="建立時間" value={formatDateTime(detail.createdAt)} />
                                                <Divider />
                                                <FieldRow label="更新時間" value={formatDateTime(detail.updatedAt)} />
                                            </Box>
                                        </Box>
                                    ) : (
                                        <Box
                                            sx={{
                                                m: 2,
                                                p: 3,
                                                borderRadius: 2,
                                                border: `1px dashed ${alpha(theme.palette.divider, 0.65)}`,
                                                bgcolor: alpha(theme.palette.background.default, 0.46),
                                                textAlign: "center",
                                            }}
                                        >
                                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                                無法取得設備詳細資料
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Collapse>
                        </Box>

                        <Box
                            sx={{
                                border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
                                borderRadius: 2,
                                bgcolor: alpha(theme.palette.background.paper, 0.8),
                                overflow: "hidden",
                            }}
                        >
                            {/* 建模點位列表 */}
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                                <Box sx={{ flex: 1 }}>
                                    {renderSectionHeader("建模點位列表", "modeling")}
                                </Box>
                            </Box>
                            <Collapse in={expandedSection === "modeling"} timeout={300} unmountOnExit>
                                <Box sx={{
                                    p: 1,
                                    bgcolor: alpha(theme.palette.background.default, 0.05),
                                }}>
                                    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1.5 }}>
                                        <Button
                                            onClick={handleOpenAddTagDialog}
                                            variant="outlined"
                                            disabled={!detail}
                                        >
                                            新增設備點位
                                        </Button>
                                    </Box>
                                    <Box
                                        sx={{
                                            borderRadius: 2,
                                            border: `1px dashed ${alpha(theme.palette.divider, 0.65)}`,
                                            height: `calc(85vh - 300px)`,
                                        }}
                                    >
                                        {
                                            detail && detail.tags.length > 0
                                                ? (
                                                    <EquipmentTagDatagrid
                                                        equipmentId={detail.id}
                                                        equipmentCategoryId={detail.categoryId}
                                                        tags={detail.tags}
                                                        onRefresh={refreshDetail}
                                                    />
                                                )
                                                : (
                                                    <Box
                                                        sx={{
                                                            p: 3,
                                                            borderRadius: 2,
                                                            border: `1px dashed ${alpha(theme.palette.divider, 0.65)}`,
                                                            textAlign: "center",
                                                        }}
                                                    >
                                                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                                            尚未有建模點位資料
                                                        </Typography>
                                                    </Box>
                                                )
                                        }
                                    </Box>
                                </Box>
                            </Collapse>
                        </Box>

                        {detail && (
                            <>
                                <AddEquipmentTagDialog
                                    dialogOpen={isAddTagDialogOpen}
                                    equipmentId={detail.id}
                                    equipmentCategoryId={detail.categoryId}
                                    onClose={handleCloseAddTagDialog}
                                    onRefresh={refreshDetail}
                                />
                                <EquipmentEditDialog
                                    dialogOpen={isEditDialogOpen}
                                    equipment={detail}
                                    onClose={handleCloseEditDialog}
                                    onSubmit={handleSubmitEdit}
                                    submitting={isSubmitting}
                                />
                            </>
                        )}

                        <Box
                            sx={{
                                border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
                                borderRadius: 2,
                                bgcolor: alpha(theme.palette.background.paper, 0.8),
                                overflow: "hidden",
                            }}
                        >
                            {/* 趨勢圖 */}
                            {renderSectionHeader("趨勢圖", "trend")}
                            <Collapse in={expandedSection === "trend"} timeout={300} unmountOnExit>
                                <Box sx={{ px: 2, pb: 2 }}>
                                    <TrendChart tags={detail?.tags ?? []} />
                                </Box>
                            </Collapse>
                        </Box>
                    </Box>
                </Box>
            </SectionLayout>
        </>
    );
};

export default EquipmentDetails;