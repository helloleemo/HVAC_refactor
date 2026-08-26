import {
    Alert,
    Box,
    Button,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { TranslationsEditor } from "@/components";
import type { ParameterCard } from "./addEquipmentTagDialog.types";

interface AddEquipmentTagDialogCardListProps {
    equipmentCategoryId?: string;
    isLoadingTemplateParameters: boolean;
    onOpenTemplateDialog: () => void;
    onAddCustomCard: () => void;
    errorText: string;
    cards: ParameterCard[];
    submittingCardIds: Record<string, boolean>;
    onDeleteCard: (cardId: string) => void;
    onChangeCardField: (cardId: string, patch: Partial<ParameterCard>) => void;
    onOpenSettingDialog: (cardId: string) => void;
    canSubmitCard: (card: ParameterCard) => boolean;
    onSubmitCard: (cardId: string) => void;
}

const AddEquipmentTagDialogCardList = ({
    equipmentCategoryId,
    isLoadingTemplateParameters,
    onOpenTemplateDialog,
    onAddCustomCard,
    errorText,
    cards,
    submittingCardIds,
    onDeleteCard,
    onChangeCardField,
    onOpenSettingDialog,
    canSubmitCard,
    onSubmitCard,
}: AddEquipmentTagDialogCardListProps) => {
    return (
        <>
            <Box sx={{ display: "flex", gap: 1.25, mb: 2 }}>
                <Button
                    variant="outlined"
                    onClick={onOpenTemplateDialog}
                    disabled={isLoadingTemplateParameters || !equipmentCategoryId}
                >
                    從模板新增
                </Button>
                <Button variant="outlined" onClick={onAddCustomCard}>
                    新增自定義參數
                </Button>
            </Box>

            {!equipmentCategoryId ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    目前設備缺少類型資訊，暫時無法讀取模板。
                </Alert>
            ) : null}

            {errorText ? (
                <Alert severity="error" sx={{ my: 2 }}>
                    {errorText}
                </Alert>
            ) : null}

            {cards.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    先選擇「從模板新增」或「新增自定義參數」，系統會建立卡片。完成卡片後再點擊「設定參數值」設定來源點位或自定義點位。
                </Typography>
            ) : (
                <Stack spacing={1.5}>
                    {cards.map((card) => {
                        const isSubmitting = !!submittingCardIds[card.id];
                        const hasSetting = card.setting.mode === "source"
                            ? !!card.setting.tagPath
                            : !!card.setting.formula.trim();

                        return (
                            <Box
                                key={card.id}
                                sx={{
                                    border: 1,
                                    borderColor: card.saved ? "success.main" : "divider",
                                    borderRadius: 1,
                                    p: 1.5,
                                    bgcolor: "semantic.subtle",
                                }}
                            >
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                                    <Typography variant="subtitle2">
                                        {card.sourceType === "template" ? "模板參數" : "自定義參數"}
                                    </Typography>
                                    <Button
                                        color="error"
                                        onClick={() => onDeleteCard(card.id)}
                                        disabled={isSubmitting}
                                        sx={{
                                            display: card.saved ? "none" : "inline-flex"
                                        }}
                                    >
                                        移除此卡片
                                    </Button>
                                </Box>

                                {/* {card.sourceType === "template" && card.description.trim() ? (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 1 }}
                                    >
                                        {card.description}
                                    </Typography>
                                ) : null} */}

                                <Stack spacing={1.25}>
                                    <TranslationsEditor
                                        value={card.translations}
                                        onChange={(translations) => onChangeCardField(card.id, { translations })}
                                        displayNameLabel="點位名稱"
                                        hintText="至少填寫英文名稱，其它語系可選填。"
                                        showDescription={false}
                                        disabled={card.saved}
                                    />
                                    {card.sourceType === "template" && card.units.length > 0 ? (
                                        <TextField
                                            select
                                            fullWidth
                                            label="單位"
                                            value={card.unit}
                                            onChange={(event) => onChangeCardField(card.id, { unit: event.target.value })}
                                            disabled={card.saved}
                                        >
                                            {card.units.map((unit) => (
                                                <MenuItem key={`${card.id}-${unit}`} value={unit}>{unit}</MenuItem>
                                            ))}
                                        </TextField>
                                    ) : (
                                        <TextField
                                            fullWidth
                                            label="單位"
                                            value={card.unit}
                                            onChange={(event) => onChangeCardField(card.id, { unit: event.target.value })}
                                        />
                                    )}

                                    <Typography variant="caption" color="text.secondary">
                                        參數值: {hasSetting ? card.setting.previewValue || "-" : "尚未設定"}
                                    </Typography>

                                    <Box sx={{ display: "flex", gap: 1 }}>
                                        <Button
                                            onClick={() => onOpenSettingDialog(card.id)}
                                            disabled={card.saved}
                                        >
                                            設定參數值
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => onSubmitCard(card.id)}
                                            disabled={!canSubmitCard(card) || isSubmitting || card.saved}
                                        >
                                            {isSubmitting ? "新增中..." : (card.saved ? "已新增" : "確認新增")}
                                        </Button>
                                    </Box>
                                </Stack>
                            </Box>
                        );
                    })}
                </Stack>
            )}
        </>
    );
};

export default AddEquipmentTagDialogCardList;
