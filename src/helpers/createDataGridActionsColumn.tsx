import { Box, IconButton } from "@mui/material";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import { N30x30OptionsDelete, N30x30OptionsEdit, N30x30OptionsEyesopen } from "@/components/icons/generated";

type CreateDataGridActionsColumnOptions<Row extends GridValidRowModel> = {
    field?: string;
    headerName?: string;
    width?: number;
    onView?: (row: Row) => void;
    onEdit?: (row: Row) => void;
    onDelete?: (row: Row) => void;
};

const createDataGridActionsColumn = <Row extends GridValidRowModel>({
    field = "actions",
    headerName = "操作",
    width = 190,
    onView,
    onEdit,
    onDelete,
}: CreateDataGridActionsColumnOptions<Row>): GridColDef<Row> => ({
    field,
    headerName,
    width,
    sortable: false,
    filterable: false,
    align: "center",
    headerAlign: "center",
    renderCell: ({ row }) => {
        const handleActionClick = (
            event: React.MouseEvent<HTMLButtonElement>,
            callback: ((row: Row) => void) | undefined,
        ) => {
            callback?.(row);
        };

        return (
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
                    onClick={(event) => handleActionClick(event, onView)}
                    size="small"
                    sx={{ p: 0.5 }}
                >
                    <N30x30OptionsEyesopen accentColor="text.primary" />
                </IconButton>
                <IconButton
                    onClick={(event) => handleActionClick(event, onEdit)}
                    size="small"
                    sx={{ p: 0.5 }}
                >
                    <N30x30OptionsEdit
                        accentColor="primary.main"
                    />
                </IconButton>
                <IconButton
                    onClick={(event) => handleActionClick(event, onDelete)}
                    size="small"
                    sx={{ p: 0.5 }}
                >
                    <N30x30OptionsDelete accentColor="error.main" />
                </IconButton>
            </Box>
        );
    },
});

export default createDataGridActionsColumn;