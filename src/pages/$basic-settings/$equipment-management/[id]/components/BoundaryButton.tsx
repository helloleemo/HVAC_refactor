import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import type { TagItem } from "@/api/types/equipment";
import type { TagBoundary } from "../charts/TagValueTrendChart";

interface BoundaryButtonProps {
    tags: TagItem[];
    boundaries: Record<string, TagBoundary>;
    onChange: (boundaries: Record<string, TagBoundary>) => void;
}

const BoundaryButton = ({ tags, boundaries, onChange }: BoundaryButtonProps) => {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<Record<string, TagBoundary>>(boundaries);

    useEffect(() => {
        if (open) {
            setDraft(boundaries);
        }
    }, [open, boundaries]);

    const handleClose = () => setOpen(false);

    const handleFieldChange = (tagId: string, field: "min" | "max", value: string) => {
        setDraft((prev) => ({
            ...prev,
            [tagId]: {
                ...prev[tagId],
                [field]: value === "" ? undefined : Number(value),
            },
        }));
    };

    const handleReset = () => {
        setDraft({});
    };

    const isTagInvalid = (boundary: TagBoundary) =>
        boundary.min !== undefined && boundary.max !== undefined && boundary.max < boundary.min;

    const hasInvalidBoundary = tags.some((tag) => isTagInvalid(draft[tag.id] ?? {}));

    const handleSave = () => {
        if (hasInvalidBoundary) return;
        onChange(draft);
        setOpen(false);
    };

    return (
        <>
            <Button
                variant="outlined"
                // size="small"
                sx={{ textTransform: "none", }}
                onClick={() => setOpen(true)}
            >
                邊界條件設定
            </Button>

            <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    邊界條件設定
                    <IconButton size="small" onClick={handleClose}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {tags.length === 0 ? (
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            尚未有建模點位資料
                        </Typography>
                    ) : (
                        <Stack spacing={2}>
                            {tags.map((tag) => {
                                const boundary = draft[tag.id] ?? {};
                                const invalid = isTagInvalid(boundary);
                                return (
                                    <Box key={tag.id}>
                                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                                            {tag.name || tag.nodeName}
                                        </Typography>
                                        <Stack direction="row" spacing={1.5}>
                                            <TextField
                                                label="下界"
                                                type="number"
                                                size="small"
                                                fullWidth
                                                error={invalid}
                                                value={boundary.min ?? ""}
                                                onChange={(e) => handleFieldChange(tag.id, "min", e.target.value)}
                                            />
                                            <TextField
                                                label="上界"
                                                type="number"
                                                size="small"
                                                fullWidth
                                                error={invalid}
                                                helperText={invalid ? "上界不可小於下界" : undefined}
                                                value={boundary.max ?? ""}
                                                onChange={(e) => handleFieldChange(tag.id, "max", e.target.value)}
                                            />
                                        </Stack>
                                    </Box>
                                );
                            })}
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleReset}>重設</Button>
                    <Box sx={{ flex: 1 }} />
                    <Button onClick={handleClose}>取消</Button>
                    <Button variant="contained" onClick={handleSave} disabled={hasInvalidBoundary}>
                        儲存
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default BoundaryButton;
