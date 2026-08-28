import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import { Box, Button } from "@mui/material";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type {
    EquipmentCategory,
    EquipmentCategoryAddParameters,
    EquipmentCategoryAddRequest,
    EquipmentCategoryUpdateRequest,
} from "@/api/types/equipmentCategory";
import type { TranslationResponse } from "@/api/types/shared";
import { DeleteConfirmDialog } from "@/components";
import EquipmentTypeDataGrid from "./EquipmentTypeDataGrid";
import EquipmentTypeViewDialog from "./components/EquipmentTypeViewDialog";
import EquipmentTypeAddDialog, { type EquipmentTypeAddPayload } from "./components/EquipmentTypeAddDialog";
import EquipmentTypeEditDialog, { type EquipmentTypeEditPayload } from "./components/EquipmentTypeEditDialog";
import useDataGridPagination from "@/hooks/useDataGridPagination";

const EquipmentTypeManagement = () => {
    const { t, i18n } = useTranslation("basicSettings");
    const [equipmentTypes, setEquipmentTypes] = useState<EquipmentCategory[]>([])
    const [rowCount, setRowCount] = useState(0)
    const [searchValue, setSearchValue] = useState("")
    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting, isLoading, withLoading } = useCrudOperationState()
    const { paginationModel, setPaginationModel } = useDataGridPagination()
    const { target, setTarget, clearTarget } = useDialogTarget<EquipmentCategory, "view" | "edit" | "delete">()
    const { open, openDialog, closeDialog } = useOpenDialog({
        create: false,
        view: false,
        edit: false,
        delete: false,
    });

    const normalizedSearchValue = searchValue.trim();

    const getData = async (keyword = normalizedSearchValue, page = paginationModel.page, pageSize = paginationModel.pageSize) => {
        await withLoading(async () => {
            const query = {
                page: page + 1,
                pageSize,
                ...(keyword ? { displayName: keyword } : {}),
            }
            const data = await equipmentCategoryService.getList(query);
            setEquipmentTypes(data.items)
            setRowCount(data.total)
        })
    }

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            void getData(normalizedSearchValue, paginationModel.page, paginationModel.pageSize)
        }, 300)

        return () => {
            window.clearTimeout(timerId)
        }
    }, [normalizedSearchValue, paginationModel.page, paginationModel.pageSize, i18n.language])

    const resetToFirstPageOrRefresh = async () => {
        if (paginationModel.page === 0) {
            await getData();
            return;
        }

        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    }

    const handleSearchChange = (value: string) => {
        setSearchValue(value)
        setPaginationModel((prev) => ({ ...prev, page: 0 }))
    }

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

            const equipmentCategoryId = await equipmentCategoryService.add(addPayload)

            if (payload.parameters.length > 0) {
                for (const parameter of payload.parameters) {
                    const addParameterPayload: EquipmentCategoryAddParameters = {
                        equipmentCategoryId,
                        paramType: parameter.paramType,
                        units: parameter.units,
                        status: 1,
                        translations: parameter.translations,
                    };

                    await equipmentCategoryService.addParameters(addParameterPayload)
                }
            }

            handleCloseCreateDialog()
            await resetToFirstPageOrRefresh()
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

            if (payload.deletedParameterIds.length > 0) {
                for (const deletedParameterId of payload.deletedParameterIds) {
                    await equipmentCategoryService.deleteParameters(deletedParameterId)
                }
            }

            if (payload.parameters.length > 0) {
                for (const parameter of payload.parameters) {
                    if (parameter.id) {
                        await equipmentCategoryService.updateParameters(parameter.id, {
                            equipmentCategoryId: target.edit.id,
                            paramType: parameter.paramType,
                            units: parameter.units,
                            status: parameter.status,
                            translations: parameter.translations,
                        })
                        continue
                    }

                    const addParameterPayload: EquipmentCategoryAddParameters = {
                        equipmentCategoryId: target.edit.id,
                        paramType: parameter.paramType,
                        units: parameter.units,
                        status: parameter.status,
                        translations: parameter.translations,
                    };

                    await equipmentCategoryService.addParameters(addParameterPayload)
                }
            }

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
            await resetToFirstPageOrRefresh()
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
                <TitleText title={t("equipmentTypeManagement.title")} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder={t("equipmentTypeManagement.search")}
                        sx={{ width: 280 }}
                    />

                    <Button
                        variant="outlined"
                        onClick={handleOpenCreateDialog}
                    >
                        + {t("equipmentTypeManagement.add")}
                    </Button>
                </Box>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <EquipmentTypeDataGrid
                    rows={equipmentTypes}
                    loading={isLoading}
                    rowCount={rowCount}
                    paginationModel={paginationModel}
                    onPaginationModelChange={setPaginationModel}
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