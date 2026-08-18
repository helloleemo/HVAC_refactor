import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import type { TagItem } from "@/api/types/tag";
import { aiTrainingFlagLabelMap, statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import useDataGridPagination from "@/hooks/useDataGridPagination";

type TagDataGridProps = {
    rows?: TagItem[];
    loading?: boolean;
};

const TagDataGrid = ({
    rows = [],
    loading = false,
}: TagDataGridProps) => {
    const { paginationModel, setPaginationModel, pageSizeOptions } = useDataGridPagination();

    const handleViewClick = (_row: TagItem) => {
        // TODO: implement view flow
    };

    const handleEditClick = (_row: TagItem) => {
        // TODO: implement edit flow
    };

    const handleDeleteClick = (_row: TagItem) => {
        // TODO: implement delete flow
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
            field: "displayName", headerName: "點位名稱", minWidth: 220, flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "aiTraining",
            headerName: "AI 訓練",
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {aiTrainingFlagLabelMap[params.row.aiTraining] ?? params.row.aiTraining}
                </Box>
            ),
        },
        {
            field: "unit",
            headerName: "單位",
            minWidth: 120,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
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
            <DataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                sx={{ height: "100%", width: "100%", minHeight: 0 }}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={pageSizeOptions}
                disableRowSelectionOnClick
                showCellVerticalBorder
                showColumnVerticalBorder
            />
        </Box>
    );
};

export default TagDataGrid;