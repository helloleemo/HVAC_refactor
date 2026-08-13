import { API_ENDPOINTS, GET } from "../base"
import type { MenuList } from "../types"

export const menuService = {
    getList: async () => {
        return GET<MenuList[]>({
            endpoint: API_ENDPOINTS.MENU_LIST,
        })
    }
}