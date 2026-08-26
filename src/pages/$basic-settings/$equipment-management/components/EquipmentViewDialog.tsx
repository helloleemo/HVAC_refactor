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
import { equipmentService } from "@/api/services/equipmentService";
import type { EquipmentDetail, EquipmentItem } from "@/api/types/equipment";
import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import TitleText from "@/components/TitleText";

type EquipmentViewDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    equipment?: EquipmentItem | null;
};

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

const EquipmentViewDialog = ({ dialogOpen, onClose, equipment }: EquipmentViewDialogProps) => {
    const [detail, setDetail] = useState<EquipmentDetail | null>(null);
    const [isFetching, setIsFetching] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !equipment?.id) {
            setDetail(null);
            return;
        }

        let isActive = true;

        const fetchDetail = async () => {
            try {
                setIsFetching(true);
                const data = await equipmentService.getById(equipment.id, { i18n: true });
                if (!isActive) return;
                setDetail(data as EquipmentDetail);
                console.log("Equipment detail fetched:", data);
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
    }, [dialogOpen, equipment?.id]);

    return (
        <Dialog open={dialogOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="設備詳情" />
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
                        <Row label="設備代碼" value={detail.equipmentCode} />
                        <Divider />
                        <Row label="設備名稱" value={detail.displayName} />
                        <Divider />
                        <Row label="設備類型" value={detail.categoryName} />
                        <Divider />
                        <Row label="描述" value={detail.description} />
                        <Divider />
                        <Row label="狀態" value={statusLabelMap[detail.status] ?? String(detail.status)} />
                        <Divider />
                        <Row label="建立時間" value={formatDateTime(detail.createdAt)} />
                        <Divider />
                        <Row label="更新時間" value={formatDateTime(detail.updatedAt)} />
                        {/* <Divider />
                        <Row label="圖片" value={detail.imageUri
                            ? <img src={detail.imageUri}
                                alt="設備圖片"
                                style={{ width: "130px", objectFit: 'contain' }} />
                            : '-'}
                        /> */}
                    </>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        無法取得設備詳細資料
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>關閉</Button>
            </DialogActions>
        </Dialog>
    );
};

export default EquipmentViewDialog;
