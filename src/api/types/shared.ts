// sourceType 0:None, 1:VTScada
const SourceTypeNum = {
    NONE: 0,
    VTSCADA: 1,
} as const;

type SourceTypeTypes = typeof SourceTypeNum[keyof typeof SourceTypeNum];

// protocolType 協定類型: 0:None, 1:API, 2:ODBC, 3:ModbusTCP, 4:ModbusRTU, 5:OPC-UA, 6:OPC-DA, 7:MQTT
const ProtocolTypeNum = {
    NONE: 0,
    API: 1,
    ODBC: 2,
    MODBUS_TCP: 3,
    MODBUS_RTU: 4,
    OPC_UA: 5,
    OPC_DA: 6,
    MQTT: 7,
} as const;

type ProtocolTypeTypes = typeof ProtocolTypeNum[keyof typeof ProtocolTypeNum];

// status 狀態: 0:停用, 1:啟用, -1:刪除
const ConfigStatusNum = {
    DISABLED: 0,
    ENABLED: 1,
    DELETED: -1,
} as const;

type StatusTypes = typeof ConfigStatusNum[keyof typeof ConfigStatusNum];

type SharedLabelMap<T extends number> = Record<T, string>;

const sourceTypeLabelMap: SharedLabelMap<SourceTypeTypes> = {
    [SourceTypeNum.NONE]: "None",
    [SourceTypeNum.VTSCADA]: "VTScada",
};

const protocolTypeLabelMap: SharedLabelMap<ProtocolTypeTypes> = {
    [ProtocolTypeNum.NONE]: "None",
    [ProtocolTypeNum.API]: "API",
    [ProtocolTypeNum.ODBC]: "ODBC",
    [ProtocolTypeNum.MODBUS_TCP]: "ModbusTCP",
    [ProtocolTypeNum.MODBUS_RTU]: "ModbusRTU",
    [ProtocolTypeNum.OPC_UA]: "OPC-UA",
    [ProtocolTypeNum.OPC_DA]: "OPC-DA",
    [ProtocolTypeNum.MQTT]: "MQTT",
};

const statusLabelMap: SharedLabelMap<StatusTypes> = {
    [ConfigStatusNum.ENABLED]: "啟用",
    [ConfigStatusNum.DISABLED]: "停用",
    [ConfigStatusNum.DELETED]: "已刪除",
};


export interface PaginationResponse<T> {
    total: number;
    totalPage: number;
    currentPage: number;
    pageSize: number;
    items: T[];
}

export interface TranslationResponse {
    id: string;
    locale: string;
    displayName: string;
    description: string;
}

// Tag 類型: 1:必要參數, 2:非必要參數, 9:由其他Tag公式計算(Formula), 10:輸出參數
const TagTypeNum = {
    REQUIRED: 1,
    OPTIONAL: 2,
    FORMULA: 9,
    OUTPUT: 10,
} as const;

type TagTypeTypes = typeof TagTypeNum[keyof typeof TagTypeNum];

const tagTypeLabelMap: SharedLabelMap<TagTypeTypes> = {
    [TagTypeNum.REQUIRED]: "必要參數",
    [TagTypeNum.OPTIONAL]: "非必要參數",
    [TagTypeNum.FORMULA]: "公式",
    [TagTypeNum.OUTPUT]: "輸出參數",
};

// aiTraining 是否為 AI 訓練資料標籤 (0: 否, 1: 是)
const AiTrainingFlagNum = {
    NO: 0,
    YES: 1,
} as const;

type AiTrainingFlagTypes = typeof AiTrainingFlagNum[keyof typeof AiTrainingFlagNum];

const aiTrainingFlagLabelMap: SharedLabelMap<AiTrainingFlagTypes> = {
    [AiTrainingFlagNum.NO]: "否",
    [AiTrainingFlagNum.YES]: "是",
};

// 0 = Null 1 = Numeric 2 = String 3 = Array 4 = Boolean 5 = Object
const DataTypeNum = {
    NULL: 0,
    NUMERIC: 1,
    STRING: 2,
    ARRAY: 3,
    BOOLEAN: 4,
    OBJECT: 5,
} as const;
type DataTypeTypes = typeof DataTypeNum[keyof typeof DataTypeNum];


// 1:必要變數(input),2:可選變數(input),10:輸出變數(output)
const ParamTypeNum = {
    REQUIRED: 1,
    OPTIONAL: 2,
    OUTPUT: 10,
};
type ParamTypeTypes = typeof ParamTypeNum[keyof typeof ParamTypeNum];

export {
    ConfigStatusNum,
    ProtocolTypeNum,
    SourceTypeNum,
    TagTypeNum,
    AiTrainingFlagNum,
    aiTrainingFlagLabelMap,
    protocolTypeLabelMap,
    sourceTypeLabelMap,
    statusLabelMap,
    tagTypeLabelMap,
    ParamTypeNum
};



export type { SourceTypeTypes, ProtocolTypeTypes, StatusTypes, TagTypeTypes, AiTrainingFlagTypes, DataTypeTypes, ParamTypeTypes };