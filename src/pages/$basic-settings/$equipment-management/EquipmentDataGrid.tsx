import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import { statusLabelMap } from "@/api/types/shared";
import type { EquipmentItem } from "@/api/types/equipment";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import formatDateTime from "@/helpers/formatDateTime";
import Box from "@mui/material/Box";

type EquipmentDataGridProps = {
    rows?: EquipmentItem[];
    loading?: boolean;
};

const EquipmentDataGrid = ({
    rows = [],
    loading = false,
}: EquipmentDataGridProps) => {
    const { paginationModel, setPaginationModel, pageSizeOptions } = useDataGridPagination();

    const handleViewClick = (_row: EquipmentItem) => {
        // TODO: implement view flow
    };

    const handleEditClick = (_row: EquipmentItem) => {
        // TODO: implement edit flow
    };

    const handleDeleteClick = (_row: EquipmentItem) => {
        // TODO: implement delete flow
    };

    const columns: GridColDef<EquipmentItem>[] = [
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
            field: "equipmentCode", headerName: "設備代碼", minWidth: 160, flex: 1,
            renderCell: ({ value }) => <span>{value || "-"}</span>,

        },
        { field: "name", headerName: "設備名稱", minWidth: 220, flex: 1 },
        { field: "categoryName", headerName: "設備類型", minWidth: 180, flex: 1 },
        {
            field: "description", headerName: "描述", minWidth: 240, flex: 1.2,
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
        createDataGridActionsColumn<EquipmentItem>({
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

export default EquipmentDataGrid;