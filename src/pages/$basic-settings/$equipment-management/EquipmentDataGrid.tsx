import { DataGrid, type GridColDef, type GridSortModel } from "@mui/x-data-grid";
import { statusLabelMap } from "@/api/types/shared";
import type { EquipmentItem } from "@/api/types/equipment";
import formatDateTime from "@/helpers/formatDateTime";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import N30x30ArrowRight from "@/components/icons/generated/N30x30ArrowRight";
import N30x30OptionsDelete from "@/components/icons/generated/N30x30OptionsDelete";
import N30x30OptionsEyesopen from "@/components/icons/generated/N30x30OptionsEyesopen";
type EquipmentDataGridProps = {
    rows?: EquipmentItem[];
    loading?: boolean;
    rowCount?: number;
    paginationModel: { page: number; pageSize: number };
    onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
    sortModel: GridSortModel;
    onSortModelChange: (model: GridSortModel) => void;
    onView?: (row: EquipmentItem) => void;
    onDelete?: (row: EquipmentItem) => void;
};

const EquipmentDataGrid = ({
    rows = [],
    loading = false,
    rowCount = 0,
    paginationModel,
    onPaginationModelChange,
    sortModel,
    onSortModelChange,
    onView,
    onDelete,
}: EquipmentDataGridProps) => {
    const pageSizeOptions = [10, 20, 50];

    const handleViewClick = (row: EquipmentItem) => {
        onView?.(row);
    };

    const handleDeleteClick = (row: EquipmentItem) => {
        onDelete?.(row);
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
            sortable: false,
            renderCell: ({ value }) => <span>{value || "-"}</span>,

        },
        { field: "name", headerName: "設備名稱", minWidth: 220, flex: 1, sortable: false },
        { field: "categoryName", headerName: "設備類型", minWidth: 180, flex: 1, sortable: false },
        {
            field: "description", headerName: "描述", minWidth: 240, flex: 1.2,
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
                <Box sx={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", gap: 0.5, width: "100%" }}>
                    <IconButton
                        onClick={() => { handleDeleteClick(params.row); }}
                        size="small"
                        sx={{ p: 0.5 }}
                    >
                        <N30x30OptionsDelete accentColor="error.main" />
                    </IconButton>
                    <IconButton
                        onClick={() => { handleViewClick(params.row); }}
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

export default EquipmentDataGrid;