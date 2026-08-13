
export const API_ENDPOINTS = {
    // Auth
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    REFRESH_TOKEN: "/auth/refresh-token",

    // ConnectionConfig
    CONNECTION_CONFIG_LIST: "/connection-config/list",
    CONNECTION_CONFIG: "/connection-config",
    CONNECTION_CONFIG_ID: (id: string) => `/connection-config/${id}`,

    // Equipment
    EQUIPMENT: "/equipment",
    EQUIPMENT_LIST: "/equipment/list",
    EQUIPMENT_ID: (id: string) => `/equipment/${id}`,

    // Equipment Categories
    EQUIPMENT_CATEGORY_LIST: "/equipment-category/list",
    EQUIPMENT_CATEGORY_ID: (categoryId: string) => `/equipment-category/${categoryId}`,
    EQUIPMENT_CATEGORY: "/equipment-category",
    EQUIPMENT_CATEGORY_PARAMS: "/equipment-category/params",
    EQUIPMENT_CATEGORY_PARAMS_ID: (categoryParamId: string) => `/equipment-category/params/${categoryParamId}`,

    // Menu
    MENU_LIST: "/menu/list",

    // OpcUA
    OPCUA_TEST_CONNECTION: "/opcua/test-connection",
    OPCUA_BROWSE: "/opcua/browse",
    OPCUA_VALUE: "/opcua/value",
    OPCUA_VALUE_WRITE: "/opcua/value/write",

    // OrgLevel
    ORG_LEVEL_LIST: "/org-level/list",
    ORG_LEVEL_ID: (id: string) => `/org-level/${id}`,
    ORG_LEVEL: "/org-level",

    // OrgType
    ORG_TYPE_LIST: "/org-type/list",


    // ScheduledTask
    SCHEDULED_TASK_LIST: "/scheduled-task/list",
    SCHEDULED_TASK: "/scheduled-task",
    SCHEDULED_TASK_ID: (id: string) => `/scheduled-task/${id}`,
    SCHEDULED_TASK_TAGS: "/scheduled-task/tags",

    // Tag
    TAG_LIST: "/tag/list",
    TAG_ID: (id: string) => `/tag/${id}`,
    TAG_VALUE_LATEST: "/tag/value/latest",
    TAG_VALUE_RANGE: "/tag/value/range",
    TAG: "/tag",
    TAG_VALIDATE_FORMULAR: "/tag/validate-formular",

    // Users
    USERS_LIST: "/users/list",
    USERS_ID: (id: string) => `/users/${id}`,
    USERS: "/users",
    USERS_ORG_LEVEL_LIST_DEPTH: (depth: number) => `/users/org-level-list/${depth}`,
    USERS_PERMISSIONS: "/users/permissions",
    USERS_PERMISSIONS_ROLE: (role: number) => `/users/permissions/${role}`,


    // VTScadaRest
    VTSCADA_REST_TAGS: "/vtscada/rest/tags",
    VTSCADA_REST_VALUE: "/vtscada/rest/value",
    VTSCADA_REST_HISTORY: "/vtscada/rest/history"


}



