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
import type { ValueMode } from "../addEquipmentTagDialog.types";
import type { UseTagEditDialogStateResult } from "./useTagEditDialogState";

interface TagEditDialogSettingDialogProps {
    state: UseTagEditDialogStateResult;
}

const TagEditDialogSettingDialog = ({ state }: TagEditDialogSettingDialogProps) => {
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
            <DialogTitle>設定參數值</DialogTitle>
            <DialogContent sx={{ pt: 1.5 }}>
                <FilterTabs
                    value={settingMode}
                    onChange={(value) => {
                        setSettingMode(value as ValueMode);
                        setSettingErrorText("");
                        setFormulaValidationText("");
                    }}
                    tabs={[
                        { value: "source", label: "來源點位" },
                        { value: "custom", label: "自定義點位" },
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
                        label="掃描頻率"
                        value={settingScheduleTaskId}
                        onChange={(event) => setSettingScheduleTaskId(event.target.value)}
                        disabled={isLoadingSchedules || scheduleOptions.length === 0}
                    >
                        {scheduleOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                {isLoadingSchedules ? "讀取中..." : "沒有可用掃描頻率"}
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
                <Button onClick={handleCloseSettingDialog}>取消</Button>
                <Button variant="contained" onClick={handleConfirmSetting} disabled={!canConfirmSetting}>
                    確認
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagEditDialogSettingDialog;
