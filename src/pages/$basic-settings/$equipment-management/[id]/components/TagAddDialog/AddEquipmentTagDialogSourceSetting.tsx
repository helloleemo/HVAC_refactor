import {
    Box,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import { useTranslation } from "react-i18next";

interface AddEquipmentTagDialogSourceSettingProps {
    isLoadingSources: boolean;
    sourceOptions: ConnectionConfigItem[];
    settingSourceId: string;
    onSourceChange: (value: string) => void;
    settingTagPath: string;
    onTagPathChange: (value: string) => void;
    isLoadingSettingTags: boolean;
    settingTagOptions: string[];
    isLoadingSettingValue: boolean;
    settingTagValue: string;
}

const AddEquipmentTagDialogSourceSetting = ({
    isLoadingSources,
    sourceOptions,
    settingSourceId,
    onSourceChange,
    settingTagPath,
    onTagPathChange,
    isLoadingSettingTags,
    settingTagOptions,
    isLoadingSettingValue,
    settingTagValue,
}: AddEquipmentTagDialogSourceSettingProps) => {
    const { t } = useTranslation("basicSettings");
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mt: 2 }}>
            <Stack spacing={2}>
                {isLoadingSources ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : (
                    <TextField
                        select
                        fullWidth
                        label={t("equipmentManagement.tagDialog.sourceSetting.source")}
                        value={settingSourceId}
                        onChange={(event) => onSourceChange(event.target.value)}
                        disabled={sourceOptions.length === 0}
                        helperText={sourceOptions.length === 0 ? t("equipmentManagement.tagDialog.sourceSetting.noSourceHelper") : ""}
                    >
                        {sourceOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                {t("equipmentManagement.tagDialog.sourceSetting.noSource")}
                            </MenuItem>
                        ) : (
                            sourceOptions.map((source) => (
                                <MenuItem key={source.id} value={source.id}>
                                    {source.configName}
                                </MenuItem>
                            ))
                        )}
                    </TextField>
                )}

                <TextField
                    select
                    fullWidth
                    label={t("equipmentManagement.tagDialog.sourceSetting.tag")}
                    value={settingTagPath}
                    onChange={(event) => onTagPathChange(event.target.value)}
                    disabled={isLoadingSettingTags || settingTagOptions.length === 0}
                    helperText={
                        isLoadingSettingTags
                            ? t("equipmentManagement.tagDialog.sourceSetting.loadingTags")
                            : settingTagOptions.length === 0
                                ? t("equipmentManagement.tagDialog.sourceSetting.noTag")
                                : ""
                    }
                >
                    {settingTagOptions.length === 0 ? (
                        <MenuItem value="" disabled>
                            {isLoadingSettingTags
                                ? t("equipmentManagement.tagDialog.settingDialog.loading")
                                : t("equipmentManagement.tagDialog.sourceSetting.selectSourceFirst")}
                        </MenuItem>
                    ) : (
                        settingTagOptions.map((tag) => (
                            <MenuItem key={tag} value={tag}>{tag}</MenuItem>
                        ))
                    )}
                </TextField>
            </Stack>

            <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    {t("equipmentManagement.tagDialog.sourceSetting.instantValue")}
                </Typography>
                {isLoadingSettingValue ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2" color="text.secondary">
                            {t("equipmentManagement.tagDialog.settingDialog.loading")}
                        </Typography>
                    </Box>
                ) : (
                    <Typography variant="body1" sx={{ wordBreak: "break-all" }}>
                        {settingTagPath ? settingTagValue || "-" : t("equipmentManagement.tagDialog.sourceSetting.selectTagFirst")}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};

export default AddEquipmentTagDialogSourceSetting;
