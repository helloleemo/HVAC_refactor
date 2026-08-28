import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { DataGrid, type GridColDef, type GridRenderCellParams } from "@mui/x-data-grid";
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
    const { t } = useTranslation("basicSettings");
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

    const columns: GridColDef<EquipmentCategory>[] = useMemo(() => [
        {
            field: "no",
            headerName: t("equipmentTypeManagement.table.no"),
            width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<EquipmentCategory>) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            },
        },
        { field: "displayName", headerName: t("equipmentTypeManagement.table.name"), minWidth: 220, flex: 1 },
        {
            field: "categoryCode",
            headerName: t("equipmentTypeManagement.table.categoryCode"),
            minWidth: 180,
            flex: 1,
            renderCell: ({ value }: GridRenderCellParams<EquipmentCategory, string | null | undefined>) => <span>{value || "-"}</span>,
        },
        { field: "description", headerName: t("equipmentTypeManagement.table.description"), minWidth: 260, flex: 1.2 },
        createDataGridActionsColumn<EquipmentCategory>({
            t,
            headerNameKey: "equipmentTypeManagement.table.actions",
            onView: handleViewClick,
            onEdit: handleEditClick,
            onDelete: handleDeleteClick,
        }),
    ], [t, paginationModel.page, paginationModel.pageSize]);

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