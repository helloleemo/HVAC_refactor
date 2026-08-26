import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Box } from "@mui/material";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import { protocolTypeLabelMap, sourceTypeLabelMap, statusLabelMap } from "@/api/types/shared";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import formatDateTime from "@/helpers/formatDateTime";
import type { GridPaginationModel } from "@mui/x-data-grid";

type SourceDataGridProps = {
    rows?: ConnectionConfigItem[];
    loading?: boolean;
    rowCount: number;
    paginationModel: GridPaginationModel;
    onPaginationModelChange: (model: GridPaginationModel) => void;
    onView?: (row: ConnectionConfigItem) => void;
    onEdit?: (row: ConnectionConfigItem) => void;
    onDelete?: (row: ConnectionConfigItem) => void;
};

const SourceDataGrid = ({
    rows = [],
    loading = false,
    rowCount,
    paginationModel,
    onPaginationModelChange,
    onView,
    onEdit,
    onDelete,
}: SourceDataGridProps) => {
    const pageSizeOptions = [10, 20, 50];
    const handleViewClick = (row: ConnectionConfigItem) => {
        onView?.(row);
    };

    const handleEditClick = (row: ConnectionConfigItem) => {
        onEdit?.(row);
    };

    const handleDeleteClick = (row: ConnectionConfigItem) => {
        onDelete?.(row);
    };

    const columns: GridColDef<ConnectionConfigItem>[] = [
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
        { field: "configName", headerName: "來源名稱", minWidth: 220, flex: 1 },
        // { field: "refId", headerName: "Ref ID", minWidth: 160, flex: 1 },
        {
            field: "sourceType",
            headerName: "來源類型",
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {sourceTypeLabelMap[params.row.sourceType] ?? params.row.sourceType}
                </Box>
            ),
        },
        {
            field: "protocolType",
            headerName: "協定",
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {protocolTypeLabelMap[params.row.protocolType] ?? params.row.protocolType}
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
        createDataGridActionsColumn<ConnectionConfigItem>({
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
                sx={{ height: "100%", width: "100%", minHeight: 0 }}
                loading={loading}
                pagination
                paginationMode="server"
                rowCount={rowCount}
                paginationModel={paginationModel}
                onPaginationModelChange={onPaginationModelChange}
                pageSizeOptions={pageSizeOptions}
                disableRowSelectionOnClick
                showCellVerticalBorder
                showColumnVerticalBorder
            />
        </Box>
    );
};

export default SourceDataGrid;