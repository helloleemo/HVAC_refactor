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
import { useEffect, useState } from "react";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory, EquipmentCategoryDetail } from "@/api/types/equipmentCategory";
import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";

type EquipmentTypeViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    equipmentType?: EquipmentCategory | null;
};

const EquipmentTypeViewDialog = ({
    dialogOpen,
    onClose,
    equipmentType,
}: EquipmentTypeViewDialogProps) => {
    const [detail, setDetail] = useState<EquipmentCategoryDetail | null>(null);
    const [isFetching, setIsFetching] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !equipmentType?.id) {
            setDetail(null);
            return;
        }

        let isActive = true;

        const fetchDetail = async () => {
            try {
                setIsFetching(true);
                const data = await equipmentCategoryService.getById(equipmentType.id, { i18n: true });
                if (!isActive) return;
                setDetail(data);
            } catch {
                if (!isActive) return;
                setDetail(null);
            } finally {
                if (isActive) {
                    setIsFetching(false);
                }
            }
        };

        fetchDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, equipmentType?.id]);

    const Row = ({ label, value }: { label: string; value?: string | null }) => (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 0.75, gap: 2 }}>
            <Typography variant="body2" color="text.primary" sx={{ minWidth: 100 }}>
                {label}
            </Typography>
            <Typography variant="body2" sx={{ textAlign: "right", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>
                {value || "-"}
            </Typography>
        </Box>
    );

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="設備類型詳情" />
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {isFetching ? (
                    <Box sx={{ pt: 1 }}>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <Box key={i} sx={{ py: 0.75 }}>
                                <Skeleton variant="text" width="100%" height={28} />
                                {i < 7 && <Divider />}
                            </Box>
                        ))}
                    </Box>
                ) : detail ? (
                    <>
                        <Row label="ID" value={detail.id} />
                        <Divider />
                        <Row label="類型代碼" value={detail.categoryCode} />
                        <Divider />
                        <Row label="設備類型名稱" value={detail.displayName} />
                        <Divider />
                        <Row label="描述" value={detail.description} />
                        <Divider />
                        <Row label="狀態" value={statusLabelMap[detail.status] ?? String(detail.status)} />
                        <Divider />
                        <Row label="Metadata" value={detail.metadata} />
                        <Divider />
                        <Row label="建立時間" value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label="更新時間" value={formatDateTime(detail.updatedAt)} />
                    </>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        無法取得設備類型詳細資料
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>關閉</Button>
            </DialogActions>
        </Dialog>
    );
};

export default EquipmentTypeViewDialog;
