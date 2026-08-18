import { useEffect, useState } from "react";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useSearchFilter from "@/hooks/useSearchFilter";
import useLoadingState from "@/hooks/useLoadingState";
import { Box, Button } from "@mui/material";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import type { EquipmentCategory } from "@/api/types/equipmentCategory";
import EquipmentTypeDataGrid from "./EquipmentTypeDataGrid";

const EquipmentTypeManagement = () => {
    const [equipmentTypes, setEquipmentTypes] = useState<EquipmentCategory[]>([])
    const { isLoading, withLoading } = useLoadingState()

    const { searchValue, handleSearchChange, filteredItems: filteredEquipmentTypes } = useSearchFilter({
        items: equipmentTypes,
        fields: ["categoryCode", "displayName", "description"],
    });

    const getData = async () => {
        await withLoading(async () => {
            const data = await equipmentCategoryService.getList({ page: 1, pageSize: 10 });
            // console.log('data', data.items)
            setEquipmentTypes(data.items)
        })
    }

    useEffect(() => {
        getData();
    }, [])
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
                        onClick={() => { }}
                    >
                        + 新增
                    </Button>
                </Box>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <EquipmentTypeDataGrid rows={filteredEquipmentTypes} loading={isLoading} />
            </Box>
        </SectionLayout>
    )
}

export default EquipmentTypeManagement;