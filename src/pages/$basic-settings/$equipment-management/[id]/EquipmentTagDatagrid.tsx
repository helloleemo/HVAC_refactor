import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import type { TagItem } from "@/api/types/equipment";
import { tagService } from "@/api/services/tagService";
import formatDateTime from "@/helpers/formatDateTime";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import TagViewDialog from "./components/TagViewDialog";
import TagEditDialog, { type TagEditPayload } from "./components/TagEditDialog";
import { useTranslation } from "react-i18next";
import { getStatusText } from "@/helpers/getStatusText";

interface EquipmentTagDatagridProps {
    equipmentId: string;
    equipmentCategoryId?: string;
    tags: TagItem[];
    onRefresh?: () => void | Promise<void>;
}

const EquipmentTagDatagrid = ({ equipmentId, equipmentCategoryId, tags, onRefresh }: EquipmentTagDatagridProps) => {
    const { t } = useTranslation("basicSettings");
    void equipmentId;
    void equipmentCategoryId;

    const { paginationModel, setPaginationModel, pageSizeOptions } = useDataGridPagination();
    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting } = useCrudOperationState();
    const { target, setTarget, clearTarget } = useDialogTarget<any, "view" | "edit" | "delete" | "addTag">();
    const { open, openDialog, closeDialog } = useOpenDialog({
        view: false,
        edit: false,
        delete: false,
        addTag: false,
    });

    const handleViewClick = (row: TagItem) => {
        setTarget("view", row);
        openDialog("view");
    };

    const handleCloseViewDialog = () => {
        closeDialog("view");
        clearTarget("view");
    };

    const handleEditClick = (row: TagItem) => {
        setTarget("edit", row);
        openDialog("edit");
    };

    const handleCloseEditDialog = () => {
        if (isSubmitting) return;
        closeDialog("edit");
        clearTarget("edit");
    };

    const handleSubmitEdit = async (payload: TagEditPayload) => {
        if (!target.edit) return;

        try {
            setIsSubmitting(true);
            await tagService.update(target.edit.id, payload);
            handleCloseEditDialog();
            await onRefresh?.();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = (row: TagItem) => {
        setTarget("delete", row);
        openDialog("delete");
    };

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        closeDialog("delete");
        clearTarget("delete");
    };

    const handleConfirmDelete = async () => {
        if (!target.delete) return;

        try {
            setIsDeleting(true);
            await tagService.delete(target.delete.id);
            closeDialog("delete");
            clearTarget("delete");
            await onRefresh?.();
        } finally {
            setIsDeleting(false);
        }
    };

    const columns: GridColDef<TagItem>[] = [
        {
            field: "no",
            headerName: t("equipmentManagement.tagTable.no"),
            width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            },
        },
        {
            field: "name",
            headerName: t("equipmentManagement.tagTable.name"),
            minWidth: 220,
            flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "tagType",
            headerName: t("equipmentManagement.tagTable.tagType"),
            minWidth: 80,
            flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "aiTraining",
            headerName: t("equipmentManagement.tagTable.aiTraining"),
            minWidth: 80,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {params.row.aiTraining === 1 ? t("shared.yes") : params.row.aiTraining === 0 ? t("shared.no") : String(params.row.aiTraining)}
                </Box>
            ),
        },
        {
            field: "status",
            headerName: t("equipmentManagement.tagTable.status"),
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {t(getStatusText(params.row.status, t))}
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: t("equipmentManagement.tagTable.createdAt"),
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt",
            headerName: t("equipmentManagement.tagTable.updatedAt"),
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        createDataGridActionsColumn<TagItem>({
            onView: handleViewClick,
            onEdit: handleEditClick,
            onDelete: handleDeleteClick,
        }),
    ];

    return (
        <Box sx={{ width: "100%", height: "100%", minHeight: 0, display: "flex", flexDirection: "column" }}>
            <DataGrid
                rows={tags}
                columns={columns}
                sx={{ height: "100%", width: "100%", minHeight: 0 }}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={pageSizeOptions}
                disableRowSelectionOnClick
                showCellVerticalBorder
                showColumnVerticalBorder
            />

            <TagViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                tag={target.view}
            />

            <TagEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                tag={target.edit}
                onSubmit={handleSubmitEdit}
                submitting={isSubmitting}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title={t("equipmentManagement.tagTable.delete.title")}
                description={t("equipmentManagement.tagTable.delete.description")}
                itemName={target.delete?.name}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </Box>
    );
};

export default EquipmentTagDatagrid;