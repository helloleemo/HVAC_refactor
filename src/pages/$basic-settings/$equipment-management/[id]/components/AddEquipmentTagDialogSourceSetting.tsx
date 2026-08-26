import {
    Box,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";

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
                        label="來源"
                        value={settingSourceId}
                        onChange={(event) => onSourceChange(event.target.value)}
                        disabled={sourceOptions.length === 0}
                        helperText={sourceOptions.length === 0 ? "沒有可用來源，請先建立來源設定。" : ""}
                    >
                        {sourceOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                沒有可用來源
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
                    label="點位"
                    value={settingTagPath}
                    onChange={(event) => onTagPathChange(event.target.value)}
                    disabled={isLoadingSettingTags || settingTagOptions.length === 0}
                    helperText={
                        isLoadingSettingTags
                            ? "讀取點位中..."
                            : settingTagOptions.length === 0
                                ? "目前來源沒有可用點位"
                                : ""
                    }
                >
                    {settingTagOptions.length === 0 ? (
                        <MenuItem value="" disabled>
                            {isLoadingSettingTags ? "讀取中..." : "請先選擇來源"}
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
                    即時值
                </Typography>
                {isLoadingSettingValue ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2" color="text.secondary">
                            讀取中...
                        </Typography>
                    </Box>
                ) : (
                    <Typography variant="body1" sx={{ wordBreak: "break-all" }}>
                        {settingTagPath ? settingTagValue || "-" : "請先選擇點位"}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};

export default AddEquipmentTagDialogSourceSetting;
