import { useEffect, useMemo, useState } from "react";
import { FilterTabs } from "@/components";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useSearchFilter from "@/hooks/useSearchFilter";
import useLoadingState from "@/hooks/useLoadingState";
import { Box, Button } from "@mui/material";
import type { EquipmentItem } from "@/api/types/equipment";
import { equipmentService } from "@/api/services/equipmentService";
import EquipmentDataGrid from "./EquipmentDataGrid";

const ALL_CATEGORY_TAB = "all";

const EquipmentManagement = () => {
    const [equipments, setEquipments] = useState<EquipmentItem[]>([])
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>(ALL_CATEGORY_TAB)
    const { isLoading, withLoading } = useLoadingState()

    const { searchValue, handleSearchChange, filteredItems: filteredEquipments } = useSearchFilter({
        items: equipments,
        fields: ["equipmentCode", "name", "categoryName"],
    });

    const equipmentCategoryTabs = useMemo(() => {
        const uniqueCategories = new Map<string, string>();

        equipments.forEach((item) => {
            if (!item.categoryId) return;
            if (!uniqueCategories.has(item.categoryId)) {
                uniqueCategories.set(item.categoryId, item.categoryName || item.categoryId);
            }
        });

        return [
            { value: ALL_CATEGORY_TAB, label: "全部" },
            ...Array.from(uniqueCategories.entries()).map(([value, label]) => ({ value, label })),
        ];
    }, [equipments]);

    const filteredByCategory = selectedCategoryId === ALL_CATEGORY_TAB
        ? filteredEquipments
        : filteredEquipments.filter((item) => item.categoryId === selectedCategoryId)

    const getData = async () => {
        await withLoading(async () => {
            const data = await equipmentService.getList({
                page: 1,
                pageSize: 1000,
            });
            setEquipments(data.items)
        })
    }

    useEffect(() => {
        getData();
    }, [])

    useEffect(() => {
        if (selectedCategoryId === ALL_CATEGORY_TAB) return;

        const hasSelectedCategory = equipments.some((item) => item.categoryId === selectedCategoryId);
        if (!hasSelectedCategory) {
            setSelectedCategoryId(ALL_CATEGORY_TAB);
        }
    }, [equipments, selectedCategoryId])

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
                        placeholder="搜尋設備代碼、設備名稱、設備類型"
                        sx={{ width: 280 }}
                    />

                    <Button
                        variant="outlined"
                        onClick={() => { }}
                    >
                        + 新增
                    </Button>
                </Box>
            </Box>

            <FilterTabs
                value={selectedCategoryId}
                onChange={setSelectedCategoryId}
                tabs={equipmentCategoryTabs}
            />

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <EquipmentDataGrid
                    rows={filteredByCategory}
                    loading={isLoading}
                />
            </Box>
        </SectionLayout>
    );
}

export default EquipmentManagement;