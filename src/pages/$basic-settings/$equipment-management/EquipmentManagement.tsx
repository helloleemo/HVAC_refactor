import { useEffect, useMemo, useState } from "react";
import { FilterTabs } from "@/components";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import { Box, Button } from "@mui/material";
import type { EquipmentAddRequest, EquipmentItem } from "@/api/types/equipment";
import { equipmentService } from "@/api/services/equipmentService";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import EquipmentDataGrid from "./EquipmentDataGrid";
import EquipmentAddDialog from "./components/EquipmentAddDialog";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import useOpenDialog from "@/hooks/useOpenDialog";
import type { GridSortModel } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import PATHS from "@/routes/paths";
import { useTranslation } from "react-i18next";

type EquipmentListQuery = NonNullable<Parameters<typeof equipmentService.getList>[0]>;

const ALL_CATEGORY_TAB = "all";

const EquipmentManagement = () => {
    const { t, i18n } = useTranslation("basicSettings");
    const navigate = useNavigate();
    const [equipments, setEquipments] = useState<EquipmentItem[]>([])
    const [equipmentCategories, setEquipmentCategories] = useState<EquipmentCategory[]>([])
    const [rowCount, setRowCount] = useState(0)
    const [searchValue, setSearchValue] = useState("")
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>(ALL_CATEGORY_TAB)
    const [sortModel, setSortModel] = useState<GridSortModel>([])

    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting, isLoading, withLoading } = useCrudOperationState()
    const { target, setTarget, clearTarget } = useDialogTarget<EquipmentItem, "delete">();
    const { open, openDialog, closeDialog } = useOpenDialog({
        create: false,
        view: false,
        edit: false,
        delete: false,
    });
    const { paginationModel, setPaginationModel } = useDataGridPagination();
    const normalizedSearchValue = searchValue.trim();
    const selectedCategoryQuery = selectedCategoryId === ALL_CATEGORY_TAB ? undefined : selectedCategoryId;
    const activeSort = sortModel[0];
    const sortBy: EquipmentListQuery["sortBy"] = activeSort?.field === "createdAt"
        ? "CreatedAt"
        : activeSort?.field === "updatedAt"
            ? "UpdatedAt"
            : undefined;
    const isAscending: EquipmentListQuery["isAscending"] = activeSort?.sort === "asc"
        ? true
        : activeSort?.sort === "desc"
            ? false
            : undefined;

    const equipmentCategoryTabs = useMemo(() => {
        return [
            { value: ALL_CATEGORY_TAB, label: t("equipmentManagement.allCategory") },
            ...equipmentCategories.map((item) => ({
                value: item.id,
                label: item.displayName || item.categoryCode,
            })),
        ];
    }, [equipmentCategories, i18n.language, t]);

    const resetToFirstPageOrRefresh = async () => {
        if (paginationModel.page === 0) {
            await getData();
            return;
        }

        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    }

    const handleOpenCreateDialog = () => {
        openDialog("create");
    };

    const handleCloseCreateDialog = () => {
        if (isSubmitting) return;
        closeDialog("create");
    };

    const handleSubmitCreate = async (payload: EquipmentAddRequest) => {
        try {
            setIsSubmitting(true);
            await equipmentService.add(payload);
            handleCloseCreateDialog();
            await getCategories();
            await resetToFirstPageOrRefresh();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenViewDetails = (row: EquipmentItem) => {
        // setTarget("view", row);
        // openDialog("view");
        navigate(`/${PATHS.basicSettings}/${PATHS.equipmentManagement}/${row.id}`);
    };

    const handleOpenDeleteDialog = (row: EquipmentItem) => {
        setTarget("delete", row);
        openDialog("delete");
    };

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        closeDialog("delete");
        clearTarget("delete");
    };

    const handleConfirmDelete = async () => {
        if (!target.delete) return;

        try {
            setIsDeleting(true);
            await equipmentService.delete(target.delete.id);
            closeDialog("delete");
            clearTarget("delete");
            await getCategories();
            await resetToFirstPageOrRefresh();
        } finally {
            setIsDeleting(false);
        }
    };

    // const handleCloseViewDialog = () => {
    //     closeDialog("view");
    //     clearTarget("view");
    // };

    const getData = async (
        keyword = normalizedSearchValue,
        categoryId = selectedCategoryQuery,
        page = paginationModel.page,
        pageSize = paginationModel.pageSize,
        querySortBy = sortBy,
        queryIsAscending = isAscending,
    ) => {
        await withLoading(async () => {
            const query: EquipmentListQuery = {
                page: page + 1,
                pageSize,
                ...(keyword ? { name: keyword } : {}),
                ...(categoryId ? { categoryId } : {}),
                ...(querySortBy ? { sortBy: querySortBy } : { sortBy: "CreatedAt" }),
                ...(queryIsAscending !== undefined ? { isAscending: queryIsAscending } : {}),
            };

            const data = await equipmentService.getList(query);
            setEquipments(data.items);
            setRowCount(data.total ?? data.items.length);
        })
    }

    const getCategories = async () => {
        const data = await equipmentCategoryService.getList();
        const categories = data.items ?? [];

        const categoryChecks = await Promise.all(
            categories.map(async (category) => {
                const equipmentData = await equipmentService.getList({
                    categoryId: category.id,
                    page: 1,
                    pageSize: 1,
                });

                return {
                    category,
                    hasEquipment: (equipmentData.total ?? 0) > 0,
                };
            }),
        );

        setEquipmentCategories(
            categoryChecks
                .filter((item) => item.hasEquipment)
                .map((item) => item.category),
        );
    }

    useEffect(() => {
        void getCategories();
    }, [i18n.language])

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            void getData(
                normalizedSearchValue,
                selectedCategoryQuery,
                paginationModel.page,
                paginationModel.pageSize,
                sortBy,
                isAscending,
            )
        }, 300)

        return () => {
            window.clearTimeout(timerId)
        }
    }, [normalizedSearchValue, selectedCategoryQuery, paginationModel.page, paginationModel.pageSize, sortBy, isAscending, i18n.language])

    const handleSearchChange = (value: string) => {
        setSearchValue(value);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    const handleCategoryChange = (value: string) => {
        setSelectedCategoryId(value);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    const handleSortModelChange = (model: GridSortModel) => {
        setSortModel(model);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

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
                <TitleText title={t("equipmentManagement.title")} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder={t("equipmentManagement.search")}
                        sx={{ width: 280 }}
                    />

                    <Button
                        variant="outlined"
                        onClick={handleOpenCreateDialog}
                    >
                        + {t("equipmentManagement.add")}
                    </Button>
                </Box>
            </Box>

            <FilterTabs
                value={selectedCategoryId}
                onChange={handleCategoryChange}
                tabs={equipmentCategoryTabs}
            />

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <EquipmentDataGrid
                    rows={equipments}
                    loading={isLoading}
                    rowCount={rowCount}
                    paginationModel={paginationModel}
                    onPaginationModelChange={setPaginationModel}
                    sortModel={sortModel}
                    onSortModelChange={handleSortModelChange}
                    onView={handleOpenViewDetails}
                    onDelete={handleOpenDeleteDialog}
                />
            </Box>

            <EquipmentAddDialog
                dialogOpen={Boolean(open.create)}
                onClose={handleCloseCreateDialog}
                onSubmit={handleSubmitCreate}
                submitting={isSubmitting}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title={t("equipmentManagement.dialog.delete.title")}
                description={t("equipmentManagement.dialog.delete.description")}
                itemName={target.delete?.name}
                isDeleting={isDeleting}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
            />
        </SectionLayout>
    );
}

export default EquipmentManagement;