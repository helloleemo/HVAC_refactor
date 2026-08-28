import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
} from "@mui/material";
import { FilterTabs } from "@/components";
import TagEditDialogCustomSetting from "./TagEditDialogCustomSetting";
import TagEditDialogSourceSetting from "./TagEditDialogSourceSetting";
import type { ValueMode } from "../TagAddDialog/addEquipmentTagDialog.types";
import type { UseTagEditDialogStateResult } from "./useTagEditDialogState";
import { useTranslation } from "react-i18next";

interface TagEditDialogSettingDialogProps {
    state: UseTagEditDialogStateResult;
}

const TagEditDialogSettingDialog = ({ state }: TagEditDialogSettingDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const {
        settingDialogOpen,
        handleCloseSettingDialog,
        settingMode,
        setSettingMode,
        scheduleOptions,
        isLoadingSchedules,
        settingScheduleTaskId,
        setSettingScheduleTaskId,
        sourceOptions,
        isLoadingSources,
        settingSourceId,
        setSettingSourceId,
        settingTagPath,
        setSettingTagPath,
        isLoadingSettingTags,
        settingTagOptions,
        isLoadingSettingValue,
        settingTagValue,
        formulaTagOptions,
        isLoadingFormulaTags,
        settingFormula,
        setSettingFormula,
        settingErrorText,
        setSettingErrorText,
        formulaValidationText,
        setFormulaValidationText,
        isFormulaValidated,
        setIsFormulaValidated,
        isValidatingFormula,
        selectedFormulaTagIds,
        setSelectedFormulaTagIds,
        formulaEntries,
        formulaInputRef,
        editingFormulaTagId,
        appendFormulaText,
        handleToggleEditFormulaTagId,
        handleRemoveFormulaToken,
        hasTagNumericValue,
        getTagInputValue,
        handleManualValueChange,
        commitManualValue,
        canConfirmSetting,
        handleSelectFormulaTag,
        handleValidateFormula,
        handleConfirmSetting,
    } = state;

    return (
        <Dialog open={settingDialogOpen} onClose={handleCloseSettingDialog} fullWidth maxWidth="lg">
            <DialogTitle>{t("equipmentManagement.tagDialog.settingDialog.title")}</DialogTitle>
            <DialogContent sx={{ pt: 1.5 }}>
                <FilterTabs
                    value={settingMode}
                    onChange={(value) => {
                        setSettingMode(value as ValueMode);
                        setSettingErrorText("");
                        setFormulaValidationText("");
                    }}
                    tabs={[
                        { value: "source", label: t("equipmentManagement.tagDialog.settingDialog.sourceTab") },
                        { value: "custom", label: t("equipmentManagement.tagDialog.settingDialog.customTab") },
                    ]}
                />

                {settingErrorText ? (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {settingErrorText}
                    </Alert>
                ) : null}

                <Box sx={{ mt: 2 }}>
                    <TextField
                        select
                        fullWidth
                        label={t("equipmentManagement.tagDialog.settingDialog.schedule")}
                        value={settingScheduleTaskId}
                        onChange={(event) => setSettingScheduleTaskId(event.target.value)}
                        disabled={isLoadingSchedules || scheduleOptions.length === 0}
                    >
                        {scheduleOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                {isLoadingSchedules
                                    ? t("equipmentManagement.tagDialog.settingDialog.loading")
                                    : t("equipmentManagement.tagDialog.settingDialog.noSchedules")}
                            </MenuItem>
                        ) : (
                            scheduleOptions.map((item) => (
                                <MenuItem key={item.id} value={item.id}>
                                    {item.taskName || item.cronExpression}
                                </MenuItem>
                            ))
                        )}
                    </TextField>
                </Box>

                {settingMode === "source" ? (
                    <TagEditDialogSourceSetting
                        isLoadingSources={isLoadingSources}
                        sourceOptions={sourceOptions}
                        settingSourceId={settingSourceId}
                        onSourceChange={setSettingSourceId}
                        settingTagPath={settingTagPath}
                        onTagPathChange={setSettingTagPath}
                        isLoadingSettingTags={isLoadingSettingTags}
                        settingTagOptions={settingTagOptions}
                        isLoadingSettingValue={isLoadingSettingValue}
                        settingTagValue={settingTagValue}
                    />
                ) : (
                    <TagEditDialogCustomSetting
                        isLoadingFormulaTags={isLoadingFormulaTags}
                        formulaTagOptions={formulaTagOptions}
                        selectedFormulaTagIds={selectedFormulaTagIds}
                        onSelectFormulaTag={handleSelectFormulaTag}
                        settingFormula={settingFormula}
                        onFormulaChange={(value) => {
                            setSettingFormula(value);
                            setFormulaValidationText("");
                            setIsFormulaValidated(false);
                        }}
                        formulaInputRef={formulaInputRef}
                        formulaEntries={formulaEntries}
                        editingFormulaTagId={editingFormulaTagId}
                        onToggleEditFormulaTagId={handleToggleEditFormulaTagId}
                        onRemoveFormulaToken={handleRemoveFormulaToken}
                        hasTagNumericValue={hasTagNumericValue}
                        getTagInputValue={getTagInputValue}
                        onManualValueChange={handleManualValueChange}
                        onCommitManualValue={commitManualValue}
                        onResetFormula={() => {
                            setSettingFormula("");
                            setSelectedFormulaTagIds([]);
                            setFormulaValidationText("");
                            setIsFormulaValidated(false);
                        }}
                        onAppendFormulaText={appendFormulaText}
                        onValidateFormula={() => void handleValidateFormula()}
                        isValidatingFormula={isValidatingFormula}
                        formulaValidationText={formulaValidationText}
                        isFormulaValidated={isFormulaValidated}
                    />
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleCloseSettingDialog}>{t("shared.cancel")}</Button>
                <Button variant="contained" onClick={handleConfirmSetting} disabled={!canConfirmSetting}>
                    {t("shared.confirm")}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagEditDialogSettingDialog;
