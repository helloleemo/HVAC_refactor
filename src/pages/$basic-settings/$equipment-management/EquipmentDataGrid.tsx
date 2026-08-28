import { DataGrid, type GridColDef, type GridSortModel } from "@mui/x-data-grid";
import type { EquipmentItem } from "@/api/types/equipment";
import formatDateTime from "@/helpers/formatDateTime";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import N30x30OptionsDelete from "@/components/icons/generated/N30x30OptionsDelete";
import N30x30OptionsEyesopen from "@/components/icons/generated/N30x30OptionsEyesopen";
import { useTranslation } from "react-i18next";
import { getStatusText } from "@/helpers/getStatusText";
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
    const { t } = useTranslation("basicSettings");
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
            headerName: t("equipmentManagement.table.no"),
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
            field: "equipmentCode", headerName: t("equipmentManagement.table.equipmentCode"), minWidth: 160, flex: 1,
            sortable: false,
            renderCell: ({ value }) => <span>{value || "-"}</span>,

        },
        { field: "name", headerName: t("equipmentManagement.table.name"), minWidth: 220, flex: 1, sortable: false },
        { field: "categoryName", headerName: t("equipmentManagement.table.categoryName"), minWidth: 180, flex: 1, sortable: false },
        {
            field: "description", headerName: t("equipmentManagement.table.description"), minWidth: 240, flex: 1.2,
            sortable: false,
            renderCell: ({ value }) => <span>{value || "-"}</span>,

        },

        {
            field: "status",
            headerName: t("equipmentManagement.table.status"),
            width: 120,
            sortable: false,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {t(getStatusText(params.row.status, t))}
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: t("equipmentManagement.table.createdAt"),
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt",
            headerName: t("equipmentManagement.table.updatedAt"),
            minWidth: 180,
            renderCell: ({ value }) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "actions",
            headerName: t("equipmentManagement.table.actions"),
            width: 144,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", gap: 0.5, width: "100%" }}>
                    <IconButton
                        onClick={() => { handleViewClick(params.row); }}
                        size="small"
                        sx={{ p: 0.5 }}
                    >
                        <N30x30OptionsEyesopen accentColor="text.primary" />

                    </IconButton>
                    <IconButton
                        onClick={() => { handleDeleteClick(params.row); }}
                        size="small"
                        sx={{ p: 0.5 }}
                    >
                        <N30x30OptionsDelete accentColor="error.main" />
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