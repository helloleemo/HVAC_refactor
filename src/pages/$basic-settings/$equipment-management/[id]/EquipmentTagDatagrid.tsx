import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import type { TagItem } from "@/api/types/equipment";
import { tagService } from "@/api/services/tagService";
import { aiTrainingFlagLabelMap, statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import TagViewDialog from "./components/TagViewDialog";
import TagEditDialog, { type TagEditPayload } from "./components/TagEditDialog";
import Button from "@mui/material/Button";
import AddEquipmentTagDialog from "./components/AddEquipmentTagDialog";

interface EquipmentTagDatagridProps {
    equipmentId: string;
    equipmentCategoryId?: string;
    tags: TagItem[];
    onRefresh?: () => void | Promise<void>;
}

const EquipmentTagDatagrid = ({ equipmentId, equipmentCategoryId, tags, onRefresh }: EquipmentTagDatagridProps) => {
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

    const handleAddTagClick = () => {
        setTarget("addTag", equipmentId);
        openDialog("addTag");
    }

    const handleCloseAddTagDialog = () => {
        closeDialog("addTag");
        clearTarget("addTag");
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
            headerName: "序號",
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
            headerName: "點位名稱",
            minWidth: 220,
            flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "tagType",
            headerName: "類型",
            minWidth: 80,
            flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "aiTraining",
            headerName: "AI 訓練",
            minWidth: 80,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {aiTrainingFlagLabelMap[params.row.aiTraining] ?? params.row.aiTraining}
                </Box>
            ),
        },
        {
            field: "status",
            headerName: "狀態",
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {statusLabelMap[params.row.status] ?? params.row.status}
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: "建立時間",
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt",
            headerName: "更新時間",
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
            <Button
                onClick={handleAddTagClick}
                variant="outlined"
                sx={{ mb: 1.5, alignSelf: "flex-end" }}
            >新增設備點位</Button>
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
                title="確認刪除"
                description="這個操作無法復原，確定要刪除這個點位嗎？"
                itemName={target.delete?.name}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
            <AddEquipmentTagDialog
                dialogOpen={Boolean(open.addTag)}
                equipmentId={equipmentId}
                equipmentCategoryId={equipmentCategoryId}
                onClose={handleCloseAddTagDialog}
                onRefresh={onRefresh}
            />
        </Box>
    );
};

export default EquipmentTagDatagrid;