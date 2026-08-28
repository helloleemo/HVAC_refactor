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
    // Typography,
} from "@mui/material";
import { FilterTabs } from "@/components";
import AddEquipmentTagDialogSourceSetting from "./AddEquipmentTagDialogSourceSetting";
import AddEquipmentTagDialogCustomSetting from "./AddEquipmentTagDialogCustomSetting";
import type { ValueMode } from "./addEquipmentTagDialog.types";
import type { UseAddEquipmentTagDialogStateResult } from "../useAddEquipmentTagDialogState";
import { useTranslation } from "react-i18next";

interface AddEquipmentTagDialogSettingDialogProps {
    state: UseAddEquipmentTagDialogStateResult;
}

const AddEquipmentTagDialogSettingDialog = ({ state }: AddEquipmentTagDialogSettingDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const {
        settingDialogOpen,
        handleCloseSettingDialog,
        settingMode,
        setSettingMode,
        settingErrorText,
        setSettingErrorText,
        setFormulaValidationText,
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
        isLoadingFormulaTags,
        formulaTagOptions,
        selectedFormulaTagIds,
        setSelectedFormulaTagIds,
        handleSelectFormulaTag,
        settingFormula,
        setSettingFormula,
        setIsFormulaValidated,
        formulaInputRef,
        formulaEntries,
        editingFormulaTagId,
        setEditingFormulaTagId,
        handleRemoveFormulaToken,
        hasTagNumericValue,
        getTagInputValue,
        handleManualValueChange,
        commitManualValue,
        setFormulaValuesByTagId,
        setManualValuesByTagId,
        appendFormulaText,
        handleValidateFormula,
        isValidatingFormula,
        formulaValidationText,
        isFormulaValidated,
        canConfirmSetting,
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


                {settingMode === "source" ? (
                    <>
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
                                    scheduleOptions.map((schedule) => (
                                        <MenuItem key={schedule.id} value={schedule.id}>
                                            {schedule.taskName || schedule.cronExpression}
                                        </MenuItem>
                                    ))
                                )}
                            </TextField>
                        </Box>
                        <AddEquipmentTagDialogSourceSetting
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
                    </>
                ) : (
                    <>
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
                                    scheduleOptions.map((schedule) => (
                                        <MenuItem key={schedule.id} value={schedule.id}>
                                            {schedule.taskName || schedule.cronExpression}
                                        </MenuItem>
                                    ))
                                )}
                            </TextField>
                        </Box>
                        <AddEquipmentTagDialogCustomSetting
                            isLoadingFormulaTags={isLoadingFormulaTags}
                            formulaTagOptions={formulaTagOptions}
                            selectedFormulaTagIds={selectedFormulaTagIds}
                            onSelectFormulaTag={(tag) => void handleSelectFormulaTag(tag)}
                            settingFormula={settingFormula}
                            onFormulaChange={(value) => {
                                setSettingFormula(value);
                                setFormulaValidationText("");
                                setIsFormulaValidated(false);
                            }}
                            formulaInputRef={formulaInputRef}
                            formulaEntries={formulaEntries}
                            editingFormulaTagId={editingFormulaTagId}
                            onToggleEditFormulaTagId={(tagId) => {
                                setEditingFormulaTagId((prev) => (prev === tagId ? null : tagId));
                            }}
                            onRemoveFormulaToken={handleRemoveFormulaToken}
                            hasTagNumericValue={hasTagNumericValue}
                            getTagInputValue={getTagInputValue}
                            onManualValueChange={handleManualValueChange}
                            onCommitManualValue={commitManualValue}
                            onResetFormula={() => {
                                setSettingFormula("");
                                setSelectedFormulaTagIds([]);
                                setFormulaValuesByTagId({});
                                setManualValuesByTagId({});
                                setEditingFormulaTagId(null);
                                setFormulaValidationText("");
                                setIsFormulaValidated(false);
                            }}
                            onAppendFormulaText={appendFormulaText}
                            onValidateFormula={() => void handleValidateFormula()}
                            isValidatingFormula={isValidatingFormula}
                            formulaValidationText={formulaValidationText}
                            isFormulaValidated={isFormulaValidated}
                        />
                    </>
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

export default AddEquipmentTagDialogSettingDialog;
