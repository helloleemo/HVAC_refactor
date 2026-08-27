import { DataGrid, type GridColDef, type GridSortModel, type GridPaginationModel } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import type { TagItem } from "@/api/types/tag";
import { aiTrainingFlagLabelMap, statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import IconButton from "@mui/material/IconButton";
import N30x30OptionsEyesopen from "@/components/icons/generated/N30x30OptionsEyesopen";

type TagDataGridProps = {
    rows?: TagItem[];
    loading?: boolean;
    rowCount?: number;
    paginationModel: GridPaginationModel;
    onPaginationModelChange: (model: GridPaginationModel) => void;
    sortModel: GridSortModel;
    onSortModelChange: (model: GridSortModel) => void;
    onView?: (row: TagItem) => void;
};

const TagDataGrid = ({
    rows = [],
    loading = false,
    rowCount = 0,
    paginationModel,
    onPaginationModelChange,
    sortModel,
    onSortModelChange,
    onView,
}: TagDataGridProps) => {
    const pageSizeOptions = [10, 20, 50];

    const handleViewClick = (row: TagItem) => {
        onView?.(row);
    };

    // const handleEditClick = (_row: TagItem) => {
    //     // TODO: implement edit flow
    // };

    // const handleDeleteClick = (_row: TagItem) => {
    //     // TODO: implement delete flow
    // };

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
            sortable: false,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "aiTraining",
            headerName: "AI 訓練",
            minWidth: 140,
            sortable: false,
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
            sortable: false,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        {
            field: "status",
            headerName: "狀態",
            width: 120,
            sortable: false,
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
        {
            field: "actions",
            headerName: "操作",
            width: 144,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "flex",
                        height: "100%",
                        width: "100%",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 0.5,
                    }}
                >
                    <IconButton
                        onClick={() => handleViewClick(params.row)}
                        size="small"
                        sx={{ p: 0.5 }}
                    >
                        <N30x30OptionsEyesopen accentColor="text.primary" />
                    </IconButton>
                </Box>
            ),
        }
    ];

    return (
        <Box sx={{ width: "100%", height: "100%", minHeight: 0, display: "flex", flexDirection: "column" }}>
            <DataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                sx={{ height: "100%", width: "100%", minHeight: 0 }}
                pagination
                paginationMode="server"
                sortingMode="server"
                rowCount={rowCount}
                paginationModel={paginationModel}
                onPaginationModelChange={onPaginationModelChange}
                sortModel={sortModel}
                onSortModelChange={onSortModelChange}
                pageSizeOptions={pageSizeOptions}
                disableRowSelectionOnClick
                showCellVerticalBorder
                showColumnVerticalBorder
            />
        </Box>
    );
};

export default TagDataGrid;