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
import { useTranslation } from "react-i18next";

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
    const { t } = useTranslation("basicSettings");
    return (
        <>
            <Box sx={{ display: "flex", gap: 1.25, mb: 2 }}>
                <Button
                    variant="outlined"
                    onClick={onOpenTemplateDialog}
                    disabled={isLoadingTemplateParameters || !equipmentCategoryId}
                >
                    {t("equipmentManagement.tagDialog.cardList.addFromTemplate")}
                </Button>
                <Button variant="outlined" onClick={onAddCustomCard}>
                    {t("equipmentManagement.tagDialog.cardList.addCustomParameter")}
                </Button>
            </Box>

            {!equipmentCategoryId ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    {t("equipmentManagement.tagDialog.cardList.missingCategory")}
                </Alert>
            ) : null}

            {errorText ? (
                <Alert severity="error" sx={{ my: 2 }}>
                    {errorText}
                </Alert>
            ) : null}

            {cards.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    {t("equipmentManagement.tagDialog.cardList.emptyHint")}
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
                                        {card.sourceType === "template"
                                            ? t("equipmentManagement.tagDialog.cardList.templateParameter")
                                            : t("equipmentManagement.tagDialog.cardList.customParameter")}
                                    </Typography>
                                    <Button
                                        color="error"
                                        onClick={() => onDeleteCard(card.id)}
                                        disabled={isSubmitting}
                                        sx={{
                                            display: card.saved ? "none" : "inline-flex"
                                        }}
                                    >
                                        {t("equipmentManagement.tagDialog.cardList.removeCard")}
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
                                        displayNameLabel={t("equipmentManagement.tagDialog.cardList.tagName")}
                                        hintText={t("equipmentManagement.tagDialog.cardList.translationHint")}
                                        showDescription={false}
                                        disabled={card.saved}
                                    />
                                    {card.sourceType === "template" && card.units.length > 0 ? (
                                        <TextField
                                            select
                                            fullWidth
                                            label={t("equipmentManagement.tagDialog.cardList.unit")}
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
                                            label={t("equipmentManagement.tagDialog.cardList.unit")}
                                            value={card.unit}
                                            onChange={(event) => onChangeCardField(card.id, { unit: event.target.value })}
                                        />
                                    )}

                                    <Typography variant="caption" color="text.secondary">
                                        {t("equipmentManagement.tagDialog.cardList.parameterValue")}:{" "}
                                        {hasSetting ? card.setting.previewValue || "-" : t("equipmentManagement.tagDialog.cardList.notSet")}
                                    </Typography>

                                    <Box sx={{ display: "flex", gap: 1 }}>
                                        <Button
                                            onClick={() => onOpenSettingDialog(card.id)}
                                            disabled={card.saved}
                                        >
                                            {t("equipmentManagement.tagDialog.cardList.setParameter")}
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => onSubmitCard(card.id)}
                                            disabled={!canSubmitCard(card) || isSubmitting || card.saved}
                                        >
                                            {isSubmitting
                                                ? t("equipmentManagement.tagDialog.cardList.creating")
                                                : (card.saved
                                                    ? t("equipmentManagement.tagDialog.cardList.created")
                                                    : t("equipmentManagement.tagDialog.cardList.confirmCreate"))}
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
