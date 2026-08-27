import { useEffect, useMemo, useState } from "react";
import { FilterTabs, SearchBar } from "@/components";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box } from "@mui/material";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useDataGridPagination from "@/hooks/useDataGridPagination";
import useOpenDialog from "@/hooks/useOpenDialog";
import { tagService } from "@/api/services/tagService";
import { TagTypeNum, tagTypeLabelMap } from "@/api/types/shared";
import type { TagItem } from "@/api/types/tag";
import TagDataGrid from "./TagDataGrid";
import TagViewDialog from "./TagViewDialog";
import type { GridSortModel } from "@mui/x-data-grid";

const ALL_TAG_TYPE_TAB = "all";

type TagListQuery = NonNullable<Parameters<typeof tagService.getList>[0]>;

const TagManagement = () => {
    const [tags, setTags] = useState<TagItem[]>([])
    const [rowCount, setRowCount] = useState(0)
    const [selectedTagType, setSelectedTagType] = useState<string>(ALL_TAG_TYPE_TAB)
    const [searchValue, setSearchValue] = useState("")
    const [sortModel, setSortModel] = useState<GridSortModel>([])
    const { isLoading, withLoading } = useCrudOperationState()
    const { target, setTarget, clearTarget } = useDialogTarget<TagItem, "view">();
    const { open, openDialog, closeDialog } = useOpenDialog({ view: false });
    const { paginationModel, setPaginationModel } = useDataGridPagination();
    const normalizedSearchValue = searchValue.trim();
    const selectedTagTypeQuery: TagListQuery["tagType"] = selectedTagType === ALL_TAG_TYPE_TAB
        ? undefined
        : Number(selectedTagType) as TagListQuery["tagType"];
    const activeSort = sortModel[0];
    const sortBy: TagListQuery["sortBy"] = activeSort?.field === "createdAt"
        ? "CreatedAt"
        : activeSort?.field === "updatedAt"
            ? "UpdatedAt"
            : undefined;
    const isAscending: TagListQuery["isAscending"] = activeSort?.sort === "asc"
        ? true
        : activeSort?.sort === "desc"
            ? false
            : undefined;

    const tagTypeTabs = useMemo(() => ([
        { value: ALL_TAG_TYPE_TAB, label: "全部" },
        { value: String(TagTypeNum.REQUIRED), label: tagTypeLabelMap[TagTypeNum.REQUIRED] },
        { value: String(TagTypeNum.OPTIONAL), label: tagTypeLabelMap[TagTypeNum.OPTIONAL] },
        { value: String(TagTypeNum.FORMULA), label: tagTypeLabelMap[TagTypeNum.FORMULA] },
        { value: String(TagTypeNum.OUTPUT), label: tagTypeLabelMap[TagTypeNum.OUTPUT] },
    ]), []);

    const getData = async (
        keyword = normalizedSearchValue,
        tagType = selectedTagTypeQuery,
        page = paginationModel.page,
        pageSize = paginationModel.pageSize,
        querySortBy = sortBy,
        queryIsAscending = isAscending,
    ) => {
        await withLoading(async () => {
            const query: TagListQuery = {
                page: page + 1,
                pageSize,
                ...(keyword ? { displayName: keyword } : {}),
                ...(tagType ? { tagType } : {}),
                ...(querySortBy ? { sortBy: querySortBy } : {}),
                ...(queryIsAscending !== undefined ? { isAscending: queryIsAscending } : {}),
            };

            const data = await tagService.getList(query);
            setTags(data.items ?? []);
            setRowCount(data.total ?? data.items.length);
        })
    }

    const handleOpenViewDialog = (row: TagItem) => {
        setTarget("view", row);
        openDialog("view");
    };

    const handleCloseViewDialog = () => {
        closeDialog("view");
        clearTarget("view");
    };

    const handleSearchChange = (value: string) => {
        setSearchValue(value);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    const handleTagTypeChange = (value: string) => {
        setSelectedTagType(value);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    const handleSortModelChange = (model: GridSortModel) => {
        setSortModel(model);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            void getData(
                normalizedSearchValue,
                selectedTagTypeQuery,
                paginationModel.page,
                paginationModel.pageSize,
                sortBy,
                isAscending,
            );
        }, 300);

        return () => {
            window.clearTimeout(timerId);
        };
    }, [normalizedSearchValue, selectedTagTypeQuery, paginationModel.page, paginationModel.pageSize, sortBy, isAscending])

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
                <TitleText title="點位管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋點位名稱"
                        sx={{ width: 280 }}
                    />

                    {/* <Button
                        variant="outlined"
                        onClick={() => { }}
                    >
                        + 新增
                    </Button> */}
                </Box>
            </Box>

            <FilterTabs
                value={selectedTagType}
                onChange={handleTagTypeChange}
                tabs={tagTypeTabs}
            />

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <TagDataGrid
                    rows={tags}
                    loading={isLoading}
                    rowCount={rowCount}
                    paginationModel={paginationModel}
                    onPaginationModelChange={setPaginationModel}
                    sortModel={sortModel}
                    onSortModelChange={handleSortModelChange}
                    onView={handleOpenViewDialog}
                />
            </Box>

            <TagViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                tag={target.view}
            />
        </SectionLayout>
    )
}

export default TagManagement