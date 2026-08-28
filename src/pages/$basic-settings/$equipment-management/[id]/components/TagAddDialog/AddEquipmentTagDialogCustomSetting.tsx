import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import type { TagItem } from "@/api/types/tag";
import FORMULAS from "../../helpers/formulas";
import { useTranslation } from "react-i18next";

interface FormulaEntry {
    id: string;
    kind: "tag" | "text";
    label: string;
    tagId?: string;
}

interface AddEquipmentTagDialogCustomSettingProps {
    isLoadingFormulaTags: boolean;
    formulaTagOptions: TagItem[];
    selectedFormulaTagIds: string[];
    onSelectFormulaTag: (tag: TagItem) => void;
    settingFormula: string;
    onFormulaChange: (value: string) => void;
    formulaInputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
    formulaEntries: FormulaEntry[];
    editingFormulaTagId: string | null;
    onToggleEditFormulaTagId: (tagId: string | null) => void;
    onRemoveFormulaToken: (entryId: string) => void;
    hasTagNumericValue: (tagId?: string) => boolean;
    getTagInputValue: (tagId: string) => string;
    onManualValueChange: (tagId: string, value: string) => void;
    onCommitManualValue: (tagId: string) => void;
    onResetFormula: () => void;
    onAppendFormulaText: (token: string) => void;
    onValidateFormula: () => void;
    isValidatingFormula: boolean;
    formulaValidationText: string;
    isFormulaValidated: boolean;
}

const AddEquipmentTagDialogCustomSetting = ({
    isLoadingFormulaTags,
    formulaTagOptions,
    selectedFormulaTagIds,
    onSelectFormulaTag,
    settingFormula,
    onFormulaChange,
    formulaInputRef,
    formulaEntries,
    editingFormulaTagId,
    onToggleEditFormulaTagId,
    onRemoveFormulaToken,
    hasTagNumericValue,
    getTagInputValue,
    onManualValueChange,
    onCommitManualValue,
    onResetFormula,
    onAppendFormulaText,
    onValidateFormula,
    isValidatingFormula,
    formulaValidationText,
    isFormulaValidated,
}: AddEquipmentTagDialogCustomSettingProps) => {
    const { t } = useTranslation("basicSettings");
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 2, mt: 2 }}>
            <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    {t("equipmentManagement.tagDialog.customSetting.availableTags")}
                </Typography>

                {isLoadingFormulaTags ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                        <CircularProgress size={22} />
                    </Box>
                ) : (
                    <Stack spacing={1} sx={{ maxHeight: 280, overflowY: "auto", p: 1 }}>
                        {formulaTagOptions.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                {t("equipmentManagement.tagDialog.customSetting.noTags")}
                            </Typography>
                        ) : (
                            formulaTagOptions.map((tag) => {
                                const label = tag.displayName || tag.id;
                                const isSelected = selectedFormulaTagIds.includes(tag.id);

                                return (
                                    <Button
                                        key={tag.id}
                                        variant={isSelected ? "contained" : "outlined"}
                                        size="small"
                                        onClick={() => onSelectFormulaTag(tag)}
                                        disabled={isSelected}
                                        sx={{ justifyContent: "flex-start", width: "fit-content" }}
                                    >
                                        {label}
                                    </Button>
                                );
                            })
                        )}
                    </Stack>
                )}
            </Box>

            <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    {t("equipmentManagement.tagDialog.customSetting.formulaSetting")}
                </Typography>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
                    {FORMULAS.map((item) => (
                        <Button
                            key={item.label}
                            variant="outlined"
                            size="small"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => onAppendFormulaText(item.value)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </Box>

                <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    inputRef={formulaInputRef}
                    value={settingFormula}
                    onChange={(event) => onFormulaChange(event.target.value)}
                    placeholder={t("equipmentManagement.tagDialog.customSetting.formulaPlaceholder")}
                />


                {formulaEntries.length > 0 ? (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, my: 2 }}>

                        {formulaEntries.map((entry) => {
                            if (entry.kind === "text") {
                                return (
                                    <>
                                        <Typography
                                            key={entry.id}
                                            component="span"
                                            sx={{
                                                fontSize: 14,
                                                lineHeight: 1.6,
                                                color: "text.primary",
                                                whiteSpace: "pre-wrap",
                                            }}
                                        >
                                            {entry.label}
                                        </Typography>

                                    </>
                                );
                            }

                            const hasValue = hasTagNumericValue(entry.tagId);
                            const chipColor = editingFormulaTagId === entry.tagId ? "primary" : hasValue ? "success" : "warning";

                            return (
                                <Chip
                                    key={entry.id}
                                    label={entry.label}
                                    clickable
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onToggleEditFormulaTagId(entry.tagId ?? null);
                                    }}
                                    onDelete={() => onRemoveFormulaToken(entry.id)}
                                    color={chipColor}
                                    variant={editingFormulaTagId === entry.tagId ? "filled" : "outlined"}
                                />
                            );

                        })}

                        <Box sx={{
                            display: "block",
                            width: "100%",
                        }}>
                            <Typography
                                sx={{
                                    fontSize: 14,
                                    lineHeight: 1.6,
                                    color: "text.secondary",
                                    whiteSpace: "pre-wrap",
                                }}
                            >{t("equipmentManagement.tagDialog.customSetting.clickTagPrefix")}<Chip
                                    color="warning"
                                    variant="outlined"
                                    label={t("equipmentManagement.tagDialog.customSetting.tagChip")}
                                    sx={{
                                        fontSize: 11.5,
                                        // px: 0.1
                                        height: 20,
                                        marginX: 1
                                    }}
                                />{t("equipmentManagement.tagDialog.customSetting.clickTagSuffix")}
                            </Typography>
                        </Box>
                    </Box>
                ) : null}
                {editingFormulaTagId ? (
                    <Box sx={{ mb: 2 }}>
                        <TextField
                            fullWidth
                            size="small"
                            value={getTagInputValue(editingFormulaTagId)}
                            onChange={(event) => onManualValueChange(editingFormulaTagId, event.target.value)}
                            onBlur={() => onCommitManualValue(editingFormulaTagId)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    event.preventDefault();
                                    onCommitManualValue(editingFormulaTagId);
                                    event.currentTarget.blur();
                                }
                            }}
                            label={t("equipmentManagement.tagDialog.customSetting.inputValue")}
                            placeholder={t("equipmentManagement.tagDialog.customSetting.inputValuePlaceholder")}
                        />

                    </Box>
                ) : null}



                <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 2, mt: 1 }}>
                    <Button variant="text" onClick={onResetFormula}>
                        {t("equipmentManagement.tagDialog.customSetting.clear")}
                    </Button>
                    <Button
                        variant="outlined"
                        onClick={onValidateFormula}
                        disabled={isValidatingFormula || selectedFormulaTagIds.length === 0 || !settingFormula.trim()}
                    >
                        {isValidatingFormula
                            ? t("equipmentManagement.tagDialog.customSetting.validating")
                            : t("equipmentManagement.tagDialog.customSetting.validateFormula")}
                    </Button>
                </Box>

                {formulaValidationText ? (
                    <Alert severity={isFormulaValidated ? "success" : "error"} sx={{ mt: 2 }}>
                        {formulaValidationText}
                    </Alert>
                ) : null}
            </Box>
        </Box>
    );
};

export default AddEquipmentTagDialogCustomSetting;
