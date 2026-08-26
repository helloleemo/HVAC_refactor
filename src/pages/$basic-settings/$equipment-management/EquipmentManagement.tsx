import { useEffect, useMemo, useState } from "react";
import { FilterTabs } from "@/components";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import { Box, Button } from "@mui/material";
import type { EquipmentAddRequest, EquipmentItem } from "@/api/types/equipment";
import { equipmentService } from "@/api/services/equipmentService";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import EquipmentDataGrid from "./EquipmentDataGrid";
import EquipmentViewDialog from "./components/EquipmentViewDialog";
import EquipmentEditDialog, { type EquipmentEditPayload } from "./components/EquipmentEditDialog";
import EquipmentAddDialog from "./components/EquipmentAddDialog";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import useOpenDialog from "@/hooks/useOpenDialog";
import useDialogTarget from "@/hooks/useDialogTarget";
import type { GridSortModel } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import PATHS from "@/routes/paths";

type EquipmentListQuery = NonNullable<Parameters<typeof equipmentService.getList>[0]>;

const ALL_CATEGORY_TAB = "all";

const EquipmentManagement = () => {
    const navigate = useNavigate();
    const [equipments, setEquipments] = useState<EquipmentItem[]>([])
    const [equipmentCategories, setEquipmentCategories] = useState<EquipmentCategory[]>([])
    const [rowCount, setRowCount] = useState(0)
    const [searchValue, setSearchValue] = useState("")
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>(ALL_CATEGORY_TAB)
    const [sortModel, setSortModel] = useState<GridSortModel>([])

    const { isSubmitting, setIsSubmitting, isLoading, withLoading } = useCrudOperationState()
    const { target, setTarget, clearTarget } = useDialogTarget<EquipmentItem, "view" | "edit" | "delete">()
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
            { value: ALL_CATEGORY_TAB, label: "全部" },
            ...equipmentCategories.map((item) => ({
                value: item.id,
                label: item.displayName || item.categoryCode,
            })),
        ];
    }, [equipmentCategories]);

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

    // const handleCloseViewDialog = () => {
    //     closeDialog("view");
    //     clearTarget("view");
    // };

    // const handleOpenEditDialog = (row: EquipmentItem) => {
    //     setTarget("edit", row);
    //     openDialog("edit");
    // };

    // const handleCloseEditDialog = () => {
    //     if (isSubmitting) return;
    //     closeDialog("edit");
    //     clearTarget("edit");
    // };

    const handleSubmitEdit = async (payload: EquipmentEditPayload) => {
        if (!target.edit) return;

        try {
            setIsSubmitting(true);
            await equipmentService.update(target.edit.id, payload);
            // handleCloseEditDialog();
            await getData();
        } finally {
            setIsSubmitting(false);
        }
    };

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
    }, [])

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
    }, [normalizedSearchValue, selectedCategoryQuery, paginationModel.page, paginationModel.pageSize, sortBy, isAscending])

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
                <TitleText title="設備管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋設備名稱"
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
                // onEdit={handleOpenEditDialog}
                />
            </Box>

            {/* <EquipmentViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                equipment={target.view}
            />

            <EquipmentAddDialog
                dialogOpen={Boolean(open.create)}
                onClose={handleCloseCreateDialog}
                onSubmit={handleSubmitCreate}
                submitting={isSubmitting}
            />

            <EquipmentEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                equipment={target.edit}
                onSubmit={handleSubmitEdit}
                submitting={isSubmitting}
            /> */}
        </SectionLayout>
    );
}

export default EquipmentManagement;