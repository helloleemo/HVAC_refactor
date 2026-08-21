import { useEffect, useState } from "react";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useSearchFilter from "@/hooks/useSearchFilter";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import { Box, Button } from "@mui/material";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory, EquipmentCategoryAddRequest, EquipmentCategoryUpdateRequest } from "@/api/types/equipmentCategory";
import type { TranslationResponse } from "@/api/types/shared";
import { DeleteConfirmDialog } from "@/components";
import EquipmentTypeDataGrid from "./EquipmentTypeDataGrid";
import EquipmentTypeViewDialog from "./components/EquipmentTypeViewDialog";
import EquipmentTypeAddDialog, { type EquipmentTypeAddPayload } from "./components/EquipmentTypeAddDialog";
import EquipmentTypeEditDialog, { type EquipmentTypeEditPayload } from "./components/EquipmentTypeEditDialog";

const EquipmentTypeManagement = () => {
    const [equipmentTypes, setEquipmentTypes] = useState<EquipmentCategory[]>([])
    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting, isLoading, withLoading } = useCrudOperationState()
    const { target, setTarget, clearTarget } = useDialogTarget<EquipmentCategory, "view" | "edit" | "delete">()
    const { open, openDialog, closeDialog } = useOpenDialog({
        create: false,
        view: false,
        edit: false,
        delete: false,
    });

    const { searchValue, handleSearchChange, filteredItems: filteredEquipmentTypes } = useSearchFilter({
        items: equipmentTypes,
        fields: ["categoryCode", "displayName", "description"],
    });

    const getData = async () => {
        await withLoading(async () => {
            const data = await equipmentCategoryService.getList();
            // console.log('data', data.items)
            setEquipmentTypes(data.items)
        })
    }

    useEffect(() => {
        getData();
    }, [])

    const handleOpenCreateDialog = () => {
        openDialog("create")
    }

    const handleCloseCreateDialog = () => {
        if (isSubmitting) return;
        closeDialog("create")
    }

    const handleSubmitCreate = async (payload: EquipmentTypeAddPayload) => {
        try {
            setIsSubmitting(true)

            const addPayload: EquipmentCategoryAddRequest = {
                categoryCode: payload.categoryCode,
                metadata: "",
                status: 1,
                translations: payload.translations,
            };

            await equipmentCategoryService.add(addPayload)
            handleCloseCreateDialog()
            await getData()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenViewDialog = (row: EquipmentCategory) => {
        setTarget("view", row)
        openDialog("view")
    }

    const handleCloseViewDialog = () => {
        closeDialog("view")
        clearTarget("view")
    }

    const handleOpenEditDialog = (row: EquipmentCategory) => {
        setTarget("edit", row)
        openDialog("edit")
    }

    const handleCloseEditDialog = () => {
        closeDialog("edit")
        clearTarget("edit")
    }

    const buildUpdatePayload = (
        payload: EquipmentTypeEditPayload,
        current: Awaited<ReturnType<typeof equipmentCategoryService.getById>>,
    ): Partial<EquipmentCategoryUpdateRequest> => {
        const translations: TranslationResponse[] = payload.translations;

        return {
            categoryCode: payload.categoryCode,
            metadata: current.metadata,
            status: current.status,
            translations,
        };
    }

    const handleSubmitEdit = async (payload: EquipmentTypeEditPayload) => {
        if (!target.edit) return;

        try {
            setIsSubmitting(true)
            const detail = await equipmentCategoryService.getById(target.edit.id, { i18n: true })
            const updatePayload = buildUpdatePayload(payload, detail)

            await equipmentCategoryService.update(target.edit.id, updatePayload)
            handleCloseEditDialog()
            await getData()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenDeleteDialog = (row: EquipmentCategory) => {
        setTarget("delete", row)
        openDialog("delete")
    }

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        closeDialog("delete")
        clearTarget("delete")
    }

    const handleConfirmDelete = async () => {
        if (!target.delete) return;

        try {
            setIsDeleting(true)
            await equipmentCategoryService.delete(target.delete.id)
            closeDialog("delete")
            clearTarget("delete")
            await getData()
        } finally {
            setIsDeleting(false)
        }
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
                <TitleText title="設備類型管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋類型代碼、設備類型名稱、描述"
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
                <EquipmentTypeDataGrid
                    rows={filteredEquipmentTypes}
                    loading={isLoading}
                    onView={handleOpenViewDialog}
                    onEdit={handleOpenEditDialog}
                    onDelete={handleOpenDeleteDialog}
                />
            </Box>

            <EquipmentTypeViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                equipmentType={target.view}
            />

            <EquipmentTypeAddDialog
                dialogOpen={Boolean(open.create)}
                onClose={handleCloseCreateDialog}
                onSubmit={handleSubmitCreate}
                submitting={isSubmitting}
            />

            <EquipmentTypeEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                equipmentType={target.edit}
                onSubmit={handleSubmitEdit}
                submitting={isSubmitting}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title="確認刪除"
                description="這個操作無法復原，確定要刪除這筆資料嗎？"
                itemName={target.delete?.displayName}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </SectionLayout>
    )
}

export default EquipmentTypeManagement;