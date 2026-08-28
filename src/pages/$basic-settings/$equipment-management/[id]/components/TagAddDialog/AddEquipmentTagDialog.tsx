import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import AddEquipmentTagDialogCardList from "./AddEquipmentTagDialogCardList";
import AddEquipmentTagDialogTemplatePicker from "./AddEquipmentTagDialogTemplatePicker";
import AddEquipmentTagDialogSettingDialog from "./AddEquipmentTagDialogSettingDialog";
import { useAddEquipmentTagDialogState } from "../useAddEquipmentTagDialogState";
import { useTranslation } from "react-i18next";

interface AddEquipmentTagDialogProps {
    dialogOpen: boolean;
    equipmentId: string;
    equipmentCategoryId?: string;
    onClose: () => void;
    onRefresh?: () => void | Promise<void>;
}

const AddEquipmentTagDialog = ({
    dialogOpen,
    equipmentId,
    equipmentCategoryId,
    onClose,
    onRefresh,
}: AddEquipmentTagDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const state = useAddEquipmentTagDialogState({
        dialogOpen,
        equipmentId,
        equipmentCategoryId,
        onClose,
        onRefresh,
    });

    return (
        <Dialog open={dialogOpen} onClose={state.handleClose} fullWidth maxWidth="md">
            <DialogTitle>{t("equipmentManagement.tagDialog.add.title")}</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <AddEquipmentTagDialogCardList
                    equipmentCategoryId={equipmentCategoryId}
                    isLoadingTemplateParameters={state.isLoadingTemplateParameters}
                    onOpenTemplateDialog={() => state.setTemplateDialogOpen(true)}
                    onAddCustomCard={state.handleAddCustomCard}
                    errorText={state.errorText}
                    cards={state.cards}
                    submittingCardIds={state.submittingCardIds}
                    onDeleteCard={state.handleDeleteCard}
                    onChangeCardField={state.handleChangeCardField}
                    onOpenSettingDialog={state.handleOpenSettingDialog}
                    canSubmitCard={state.canSubmitCard}
                    onSubmitCard={(cardId) => void state.handleSubmitCard(cardId)}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={state.handleClose}>{t("shared.close")}</Button>
            </DialogActions>

            <AddEquipmentTagDialogTemplatePicker
                open={state.templateDialogOpen}
                onClose={() => state.setTemplateDialogOpen(false)}
                isLoadingTemplateParameters={state.isLoadingTemplateParameters}
                templateParameters={state.templateParameters}
                selectedTemplateId={state.selectedTemplateId}
                onSelectedTemplateIdChange={state.setSelectedTemplateId}
                onSelectTemplate={state.handleAddTemplateCard}
            />

            <AddEquipmentTagDialogSettingDialog state={state} />
        </Dialog>
    );
};

export default AddEquipmentTagDialog;
