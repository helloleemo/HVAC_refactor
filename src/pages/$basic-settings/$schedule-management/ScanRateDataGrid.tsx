import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
// import { statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import { cronExpressionToHumanText } from "./utils/cronExpression";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import { getStatusText } from "@/helpers/getStatusText";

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
    const { t } = useTranslation("basicSettings");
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
            field: "no", headerName: t("scanRateManagement.datagrid.columns.no"), width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            }
        },
        { field: "taskName", headerName: t("scanRateManagement.datagrid.columns.taskName"), minWidth: 220, flex: 1 },
        {
            field: "cronExpression",
            headerName: t("scanRateManagement.datagrid.columns.cronExpression.title"),
            minWidth: 180,
            flex: 1,
            renderCell: ({ value }) => <span>{cronExpressionToHumanText(value, t)}</span>,
        },
        {
            field: "status", headerName: t("scanRateManagement.datagrid.columns.status.title"), width: 120,
            renderCell: (params) => {
                return (
                    <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                        {t(getStatusText(params.row.status, t))}
                    </Box>
                );
            },
        },
        {
            field: "createdAt", headerName: t("scanRateManagement.datagrid.columns.createdAt"), minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt", headerName: t("scanRateManagement.datagrid.columns.updatedAt"), minWidth: 180,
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