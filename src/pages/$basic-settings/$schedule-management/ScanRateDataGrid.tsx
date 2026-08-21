import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Box } from "@mui/material";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import { cronExpressionToHumanText } from "./utils/cronExpression";

type ScanRateDataGridProps = {
    rows?: ScheduledTaskItem[];
    loading?: boolean;
    onView?: (row: ScheduledTaskItem) => void;
    onEdit?: (row: ScheduledTaskItem) => void;
    onDelete?: (row: ScheduledTaskItem) => void;
};

const ScanRateDataGrid = ({
    rows = [],
    loading = false,
    onView,
    onEdit,
    onDelete,
}: ScanRateDataGridProps) => {
    const { paginationModel, setPaginationModel, pageSizeOptions } = useDataGridPagination();

    const handleViewClick = (row: ScheduledTaskItem) => {
        onView?.(row);
    };

    const handleEditClick = (row: ScheduledTaskItem) => {
        onEdit?.(row);
    };

    const handleDeleteClick = (row: ScheduledTaskItem) => {
        onDelete?.(row);
    };

    const columns: GridColDef<ScheduledTaskItem>[] = [
        {
            field: "no", headerName: "序號", width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            }
        },
        { field: "taskName", headerName: "名稱", minWidth: 220, flex: 1 },
        {
            field: "cronExpression",
            headerName: "頻率",
            minWidth: 180,
            flex: 1,
            renderCell: ({ value }) => <span>{cronExpressionToHumanText(value)}</span>,
        },
        {
            field: "status", headerName: "狀態", width: 120,
            renderCell: (params) => {
                return (
                    <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                        {statusLabelMap[params.row.status] ?? params.row.status}
                    </Box>
                );
            },
        },
        {
            field: "createdAt", headerName: "建立時間", minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt", headerName: "更新時間", minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        createDataGridActionsColumn<ScheduledTaskItem>({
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
                sx={{
                    height: "100%",
                    width: "100%",
                    minHeight: 0,
                }}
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

export default ScanRateDataGrid;