import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Skeleton,
    TextField,
} from "@mui/material";
import {
    AiTrainingFlagNum,
    aiTrainingFlagLabelMap,
    ConfigStatusNum,
    statusLabelMap,
    type AiTrainingFlagTypes,
    type StatusTypes,
} from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";
import TagEditDialogSettingDialog from "./TagEditDialogSettingDialog";
import { useTagEditDialogState, type TagEditDialogProps } from "./useTagEditDialogState";

const TagEditDialog = ({ dialogOpen, onClose, tag, onSubmit, submitting = false }: TagEditDialogProps) => {
    const state = useTagEditDialogState({ dialogOpen, onClose, tag, onSubmit, submitting });

    const {
        form,
        isFetchingDetail,
        setSettingDialogOpen,
        handleChange,
        handleClose,
        handleSubmit,
    } = state;

    const canSubmit = form.translations.some((item) => item.locale === "en-US" && item.displayName.trim())

    return (
        <>
            <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <TitleText title="編輯點位" />
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                        {isFetchingDetail ? (
                            <Box sx={{ pt: 0.5 }}>
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <Skeleton key={i} variant="text" width="100%" height={28} />
                                ))}
                            </Box>
                        ) : (
                            <TranslationsEditor
                                value={form.translations}
                                onChange={(translations) => handleChange("translations", translations)}
                                displayNameLabel="點位名稱"
                                descriptionLabel="描述"
                            />
                        )}

                        <TextField
                            fullWidth
                            label="單位"
                            value={form.unit}
                            onChange={(event) => handleChange("unit", event.target.value)}
                        />

                        <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
                            <Button
                                variant="text"
                                onClick={() => setSettingDialogOpen(true)}
                                disabled={isFetchingDetail || !tag}
                            >
                                設定參數值
                            </Button>
                        </Box>
                        {/* <TextField
                            fullWidth
                            select
                            label="AI 訓練"
                            value={form.aiTraining}
                            onChange={(event) => handleChange("aiTraining", Number(event.target.value) as AiTrainingFlagTypes)}
                        >
                            <MenuItem value={AiTrainingFlagNum.NO}>{aiTrainingFlagLabelMap[AiTrainingFlagNum.NO]}</MenuItem>
                            <MenuItem value={AiTrainingFlagNum.YES}>{aiTrainingFlagLabelMap[AiTrainingFlagNum.YES]}</MenuItem>
                        </TextField> */}

                        {/* <TextField
                            fullWidth
                            select
                            label="狀態"
                            value={form.status}
                            onChange={(event) => handleChange("status", Number(event.target.value) as StatusTypes)}
                        >
                            <MenuItem value={ConfigStatusNum.ENABLED}>{statusLabelMap[ConfigStatusNum.ENABLED]}</MenuItem>
                            <MenuItem value={ConfigStatusNum.DISABLED}>{statusLabelMap[ConfigStatusNum.DISABLED]}</MenuItem>
                        </TextField> */}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} disabled={submitting}>取消</Button>
                    <Button variant="contained" onClick={() => void handleSubmit()} disabled={!canSubmit || submitting || isFetchingDetail}>
                        儲存
                    </Button>
                </DialogActions>
            </Dialog>

            <TagEditDialogSettingDialog state={state} />
        </>
    );
};

export type { TagEditDialogProps };
export default TagEditDialog;
