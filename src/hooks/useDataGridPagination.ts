import { useState } from "react";
import type { GridPaginationModel } from "@mui/x-data-grid";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

const useDataGridPagination = (initialPageSize = 10) => {
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: initialPageSize,
    });

    return {
        paginationModel,
        setPaginationModel,
        pageSizeOptions: DEFAULT_PAGE_SIZE_OPTIONS,
    };
};

export default useDataGridPagination;