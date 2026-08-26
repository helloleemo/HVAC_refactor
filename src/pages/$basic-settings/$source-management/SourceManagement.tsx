import { useEffect, useState } from "react";
import SectionLayout from "@/components/SectionLayout";
import type { ConnectionConfigItem, OPCUAConnectionConfigAddRequest, APIConnectionConfigAddRequest, OPCUAConnectionConfigUpdateRequest, APIConnectionConfigUpdateRequest } from "@/api/types/connectionConfig"
import SearchBar from "@/components/SearchBar";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import { Box, Button } from "@mui/material";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import { DeleteConfirmDialog } from "@/components";
import SourceDataGrid from "./SourceDataGrid";
import SourceViewDialog from "./components/SourceViewDialog"
import SourceAddDialog from "./components/SourceAddDialog"
import SourceEditDialog from "./components/SourceEditDialog"
import TitleText from "@/components/TitleText";
import useDataGridPagination from "@/hooks/useDataGridPagination";

const SourceManagement = () => {
    const [sources, setSources] = useState<ConnectionConfigItem[]>([])
    const [rowCount, setRowCount] = useState(0)
    const [searchValue, setSearchValue] = useState("")
    const [deleteError, setDeleteError] = useState("")
    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting, isLoading, withLoading } = useCrudOperationState()
    const { paginationModel, setPaginationModel } = useDataGridPagination()
    const { target, setTarget, clearTarget } = useDialogTarget<ConnectionConfigItem, "view" | "edit" | "delete">()
    const { open, openDialog, closeDialog } = useOpenDialog({
        create: false,
        view: false,
        edit: false,
        delete: false,
    });

    const normalizedSearchValue = searchValue.trim();

    const getSources = async (keyword = normalizedSearchValue, page = paginationModel.page, pageSize = paginationModel.pageSize) => {
        await withLoading(async () => {
            const query = {
                page: page + 1,
                pageSize,
                ...(keyword ? { configName: keyword } : {}),
            }
            const data = await connectionConfigService.getList(query);
            setSources(data.items)
            setRowCount(data.total)
        })
    }

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            void getSources(normalizedSearchValue, paginationModel.page, paginationModel.pageSize)
        }, 300)

        return () => {
            window.clearTimeout(timerId)
        }
    }, [normalizedSearchValue, paginationModel.page, paginationModel.pageSize])

    const resetToFirstPageOrRefresh = async () => {
        if (paginationModel.page === 0) {
            await getSources();
            return;
        }

        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    }

    const handleOpenCreateDialog = () => {
        openDialog("create")
    }

    const handleCloseCreateDialog = () => {
        if (isSubmitting) return;
        closeDialog("create")
    }

    const handleSubmitCreate = async (payload?: Partial<OPCUAConnectionConfigAddRequest | APIConnectionConfigAddRequest>) => {
        if (!payload) return;

        try {
            setIsSubmitting(true)
            await connectionConfigService.add(
                payload as Partial<OPCUAConnectionConfigAddRequest | APIConnectionConfigAddRequest>,
                Number(payload.protocolType ?? 0),
            )
            handleCloseCreateDialog()
            await resetToFirstPageOrRefresh()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenViewDialog = (row: ConnectionConfigItem) => {
        setTarget("view", row)
        openDialog("view")
    }

    const handleCloseViewDialog = () => {
        closeDialog("view")
        clearTarget("view")
    }

    const handleOpenEditDialog = (row: ConnectionConfigItem) => {
        setTarget("edit", row)
        openDialog("edit")
    }

    const handleCloseEditDialog = () => {
        if (isSubmitting) return;
        closeDialog("edit")
        clearTarget("edit")
    }

    const handleSubmitEdit = async (payload: OPCUAConnectionConfigUpdateRequest | APIConnectionConfigUpdateRequest) => {
        if (!target.edit) return;

        try {
            setIsSubmitting(true)
            await connectionConfigService.update(
                target.edit.id,
                payload as Partial<OPCUAConnectionConfigUpdateRequest | APIConnectionConfigUpdateRequest>,
            )
            handleCloseEditDialog()
            await getSources()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenDeleteDialog = (row: ConnectionConfigItem) => {
        setDeleteError("")
        setTarget("delete", row)
        openDialog("delete")
    }

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        setDeleteError("")
        closeDialog("delete")
        clearTarget("delete")
    }

    const handleConfirmDelete = async () => {
        if (!target.delete) return;

        try {
            setIsDeleting(true)
            setDeleteError("")
            await connectionConfigService.delete(target.delete.id)
            closeDialog("delete")
            clearTarget("delete")
            await resetToFirstPageOrRefresh()
        } catch {
            setDeleteError("刪除失敗，請稍後再試。")
        } finally {
            setIsDeleting(false)
        }
    }

    const handleSearchChange = (value: string) => {
        setSearchValue(value)
        setPaginationModel((prev) => ({ ...prev, page: 0 }))
    }

    return (
        <SectionLayout>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <TitleText title="來源管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋來源名稱"
                        sx={{ width: 280 }}
                    />

                    <Button
                        variant="outlined"
                        onClick={handleOpenCreateDialog}
                    >
                        + 新增
                    </Button>
                </Box>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <SourceDataGrid
                    rows={sources}
                    loading={isLoading}
                    rowCount={rowCount}
                    paginationModel={paginationModel}
                    onPaginationModelChange={setPaginationModel}
                    onView={handleOpenViewDialog}
                    onEdit={handleOpenEditDialog}
                    onDelete={handleOpenDeleteDialog}
                />
            </Box>

            <SourceAddDialog
                dialogOpen={Boolean(open.create)}
                onClose={handleCloseCreateDialog}
                onSubmit={handleSubmitCreate}
                submitting={isSubmitting}
            />

            <SourceViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                source={target.view}
            />

            <SourceEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                source={target.edit}
                onSubmit={handleSubmitEdit}
                submitting={isSubmitting}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title="確認刪除"
                description="這個操作無法復原，確定要刪除這筆資料嗎？"
                itemName={target.delete?.configName}
                errorMessage={deleteError}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </SectionLayout>
    )
};

export default SourceManagement;