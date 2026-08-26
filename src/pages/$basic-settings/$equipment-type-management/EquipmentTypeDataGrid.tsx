import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import Box from "@mui/material/Box";
import type { GridPaginationModel } from "@mui/x-data-grid";

type EquipmentTypeDataGridProps = {
    rows?: EquipmentCategory[];
    loading?: boolean;
    rowCount: number;
    paginationModel: GridPaginationModel;
    onPaginationModelChange: (model: GridPaginationModel) => void;
    onView?: (row: EquipmentCategory) => void;
    onEdit?: (row: EquipmentCategory) => void;
    onDelete?: (row: EquipmentCategory) => void;
};

const EquipmentTypeDataGrid = ({
    rows = [],
    loading = false,
    rowCount,
    paginationModel,
    onPaginationModelChange,
    onView,
    onEdit,
    onDelete,
}: EquipmentTypeDataGridProps) => {
    const pageSizeOptions = [10, 20, 50];

    const handleViewClick = (row: EquipmentCategory) => {
        onView?.(row);
    };

    const handleEditClick = (row: EquipmentCategory) => {
        onEdit?.(row);
    };

    const handleDeleteClick = (row: EquipmentCategory) => {
        onDelete?.(row);
    };

    const columns: GridColDef<EquipmentCategory>[] = [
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
        { field: "displayName", headerName: "設備類型名稱", minWidth: 220, flex: 1 },
        {
            field: "categoryCode", headerName: "類型代碼", minWidth: 180, flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,
        },
        { field: "description", headerName: "描述", minWidth: 260, flex: 1.2 },
        createDataGridActionsColumn<EquipmentCategory>({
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

export default EquipmentTypeDataGrid;