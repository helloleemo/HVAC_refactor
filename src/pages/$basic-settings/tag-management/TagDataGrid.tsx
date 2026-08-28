import { useMemo } from "react";
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
    type GridSortModel,
    type GridPaginationModel,
} from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import type { TagItem } from "@/api/types/tag";
// import { aiTrainingFlagLabelMap, statusLabelMap } from "@/api/types/shared";
import formatDateTime from "@/helpers/formatDateTime";
import IconButton from "@mui/material/IconButton";
import N30x30OptionsEyesopen from "@/components/icons/generated/N30x30OptionsEyesopen";
import { getStatusText } from "@/helpers/getStatusText";
import { getYesOrNoText } from "@/helpers/getYesOrNoText";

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
    const { t } = useTranslation("basicSettings");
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

    const columns: GridColDef<TagItem>[] = useMemo(() => [
        {
            field: "no",
            headerName: t("TagManagement.table.no"),
            width: 90,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<TagItem>) => {
                const rowIndexInPage = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                const rowNo = paginationModel.page * paginationModel.pageSize + rowIndexInPage + 1;
                return <span>{rowNo}</span>;
            },
        },
        {
            field: "displayName",
            headerName: t("TagManagement.table.displayName"),
            minWidth: 220,
            flex: 1,
            sortable: false,
            renderCell: ({ value }: GridRenderCellParams<TagItem, string | null | undefined>) => <span>{value || "-"}</span>,
        },
        {
            field: "aiTraining",
            headerName: t("TagManagement.table.aiTraining"),
            minWidth: 140,
            sortable: false,
            renderCell: (params: GridRenderCellParams<TagItem>) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {getYesOrNoText(params.row.aiTraining, t)}
                </Box>
            ),
        },
        {
            field: "unit",
            headerName: t("TagManagement.table.unit"),
            minWidth: 120,
            sortable: false,
            renderCell: ({ value }: GridRenderCellParams<TagItem, string | null | undefined>) => <span>{value || "-"}</span>,
        },
        {
            field: "status",
            headerName: t("TagManagement.table.status"),
            width: 120,
            sortable: false,
            renderCell: (params: GridRenderCellParams<TagItem>) => (
                <Box sx={{ display: "flex", height: "100%", alignItems: "center" }}>
                    {t(getStatusText(params.row.status, t))}
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: t("TagManagement.table.createdAt"),
            minWidth: 180,
            renderCell: ({ value }: GridRenderCellParams<TagItem, string | Date | null | undefined>) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "updatedAt",
            headerName: t("TagManagement.table.updatedAt"),
            minWidth: 180,
            renderCell: ({ value }: GridRenderCellParams<TagItem, string | Date | null | undefined>) => <span>{formatDateTime(value)}</span>,
        },
        {
            field: "actions",
            headerName: t("TagManagement.table.actions"),
            width: 144,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<TagItem>) => (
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