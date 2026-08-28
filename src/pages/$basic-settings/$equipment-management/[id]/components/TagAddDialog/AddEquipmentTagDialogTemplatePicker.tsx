import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";
import type { TemplateParameter } from "./addEquipmentTagDialog.types";
import { useTranslation } from "react-i18next";

interface AddEquipmentTagDialogTemplatePickerProps {
    open: boolean;
    onClose: () => void;
    isLoadingTemplateParameters: boolean;
    templateParameters: TemplateParameter[];
    selectedTemplateId: string;
    onSelectedTemplateIdChange: (value: string) => void;
    onSelectTemplate: (template: TemplateParameter) => void;
}

const AddEquipmentTagDialogTemplatePicker = ({
    open,
    onClose,
    isLoadingTemplateParameters,
    templateParameters,
    selectedTemplateId,
    onSelectedTemplateIdChange,
    onSelectTemplate,
}: AddEquipmentTagDialogTemplatePickerProps) => {
    const { t } = useTranslation("basicSettings");
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{t("equipmentManagement.tagDialog.templatePicker.title")}</DialogTitle>
            <DialogContent sx={{ pt: 2, pb: 1 }}>
                {isLoadingTemplateParameters ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : templateParameters.length === 0 ? (
                    <Box
                        sx={{
                            border: "1px dashed",
                            borderColor: "divider",
                            borderRadius: 2,
                            py: 3,
                            textAlign: "center",
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            {t("equipmentManagement.tagDialog.templatePicker.noTemplates")}
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ display: "grid", gap: 1.5 }}>
                        {templateParameters.map((item) => {
                            return (
                                <Button
                                    key={item.id}
                                    fullWidth
                                    variant="outlined"
                                    color={selectedTemplateId === item.id ? "primary" : "inherit"}
                                    onClick={() => {
                                        onSelectedTemplateIdChange(item.id);
                                        onSelectTemplate(item);
                                    }}
                                    sx={{
                                        justifyContent: "flex-start",
                                        alignItems: "flex-start",
                                        textAlign: "left",
                                        px: 2,
                                        py: 1.5,
                                        minHeight: 72,
                                        borderRadius: 2,
                                        whiteSpace: "normal",
                                    }}
                                >
                                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", width: "100%" }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                            {item.displayName}
                                        </Typography>
                                        {item.description ? (
                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                                                {item.description}
                                            </Typography>
                                        ) : null}
                                    </Box>
                                </Button>
                            );
                        })}
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t("shared.cancel")}</Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddEquipmentTagDialogTemplatePicker;
