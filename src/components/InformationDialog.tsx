import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

type InformationDialogProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    contentText: string;
    buttonText?: string;
};

const InformationDialog = ({
    open,
    onClose,
    title,
    contentText,
    buttonText = "Close",
}: InformationDialogProps) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Typography variant="body1" sx={{ whiteSpace: "pre-line" }}>
                    {contentText}
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="contained">
                    {buttonText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default InformationDialog;
