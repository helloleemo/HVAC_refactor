import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import { protocolTypeLabelMap, sourceTypeLabelMap } from "@/api/types/shared";
import createDataGridActionsColumn from "@/helpers/createDataGridActionsColumn";
import formatDateTime from "@/helpers/formatDateTime";
import type { GridPaginationModel } from "@mui/x-data-grid";
import { getStatusText } from "@/helpers/getStatusText";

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
    const { t } = useTranslation("basicSettings");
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
            headerName: t("sourceManagement.table.no"),
            width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            },
        },
        { field: "configName", headerName: t("sourceManagement.table.configName"), minWidth: 220, flex: 1 },
        // { field: "refId", headerName: "Ref ID", minWidth: 160, flex: 1 },
        {
            field: "sourceType",
            headerName: t("sourceManagement.table.sourceType"),
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {sourceTypeLabelMap[params.row.sourceType] ?? params.row.sourceType}
                </Box>
            ),
        },
        {
            field: "protocolType",
            headerName: t("sourceManagement.table.protocolType"),
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {protocolTypeLabelMap[params.row.protocolType] ?? params.row.protocolType}
                </Box>
            ),
        },
        {
            field: "status",
            headerName: t("sourceManagement.table.status"),
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {t(getStatusText(params.row.status, t))}
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: t("sourceManagement.table.createdAt"),
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt",
            headerName: t("sourceManagement.table.updatedAt"),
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