
// traslations
interface translations {
    id?: string;
    locale: string;
    displayName: string;
    description: string;
}


// paramType
// 參數類型:1:必要變數(input),2:可選變數(input),10:輸出變數(output)
const PARAM_TYPES = {
    REQUIRED: 1,
    OPTIONAL: 2,
    OUTPUT: 10,
} as const;
type paramType = typeof PARAM_TYPES[keyof typeof PARAM_TYPES];


// status
// -1: Deleted, 0: Disabled, 1: Enabled
const STATUS_OPTIONS = {
    DELETED: -1,
    DISABLED: 0,
    ENABLED: 1,
} as const;

type status = typeof STATUS_OPTIONS[keyof typeof STATUS_OPTIONS]

// tag types
// 1:必要參數,2:非必要參數,9:由其他Tag公式計算(Formula), 10:輸出參數
const TAG_TYPES = {
    REQUIRED: 1,
    OPTIONAL: 2,
    FORMULA: 9,
    OUTPUT: 10,
} as const;

type tagType = typeof TAG_TYPES[keyof typeof TAG_TYPES]

// aI traning
// 是否為 AI 訓練資料標籤 (0: 否, 1: 是)
const AI_TRAINING = {
    NO: 0,
    YES: 1,
} as const;
type aiTraining = typeof AI_TRAINING[keyof typeof AI_TRAINING]


// source type
// 來源類型: 0:None, 1:VTScada 0 = None 1 = VTScada
const SOURCE_TYPES = {
    None: 0,
    VTScada: 1,
} as const;
type sourceType = typeof SOURCE_TYPES[keyof typeof SOURCE_TYPES]


// 協定類型: 0:None, 1:API, 2:ODBC, 3:ModbusTCP, 4:ModbusRTU, 5:OPC-UA, 6:OPC-DA, 7:MQTT 0 = None 1 = API 2 = ODBC 3 = ModbusTCP 4 = ModbusRTU 5 = OPCUA 6 = OPCDA 7 = MQTT
const PROTOCOL_TYPES = {
    None: 0,
    API: 1,
    ODBC: 2,
    ModbusTCP: 3,
    ModbusRTU: 4,
    OPC_UA: 5,
    OPC_DA: 6,
    MQTT: 7,
} as const;
type protocolType = typeof PROTOCOL_TYPES[keyof typeof PROTOCOL_TYPES]


// 認證方式: 0:None, 1:Basic, 2:Bearer, 3:Token
const API_AUTH_TYPES = {
    None: 0,
    Basic: 1,
    Bearer: 2,
    Token: 3,
} as const;
type ApiAuthType = typeof API_AUTH_TYPES[keyof typeof API_AUTH_TYPES]


// user roles
// 1:管理員, 2:廠長, 3:工程師, 4:操作員
const USER_ROLES = {
    ADMIN: 1,
    FACTORY_MANAGER: 2,
    ENGINEER: 3,
    OPERATOR: 4,
} as const;

type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES]


export {
    type translations,
    type status,
    type tagType,
    type aiTraining,
    type paramType,
    type sourceType,
    type protocolType,
    type ApiAuthType,
    type UserRole,

    PARAM_TYPES,
    PROTOCOL_TYPES,
    SOURCE_TYPES,
    STATUS_OPTIONS,
    API_AUTH_TYPES,
    USER_ROLES
}