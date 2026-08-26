export type ProtocolFields = {
    key: string;
    label: string;
    placeholder: string;
    type?: "text" | "number" | "password" | "select"
    selectOptions?: { value: string | number; label: string }[];
    required?: boolean;

}
export type optionType = { value: string | number; label: string }[]

export const commonTypeConfig: ProtocolFields[] = [
    { key: "id", label: "ID", placeholder: "" },
    { key: "refId", label: "Ref ID", placeholder: "" },
    { key: "configName", label: "配置名稱", placeholder: "例如：HVAC 配置" },
    { key: "sourceType", label: "來源類型", placeholder: "例如：API" },
    { key: "protocolType", label: "協定類型", placeholder: "例如：OPC UA" },
    { key: "configParams", label: "配置參數", placeholder: "JSON 格式" },
    { key: "status", label: "狀態", placeholder: "例如：啟用" },
    { key: "createdAt", label: "創建時間", placeholder: "" },
    { key: "updatedAt", label: "更新時間", placeholder: "" },
    { key: "scheduledTask", label: "排程任務", placeholder: "例如：每日同步" },
];
// 0:None, 1:VTScada
export const sourceTypeOption: optionType = [
    { value: 0, label: "None" },
    { value: 1, label: "VTScada" },
];
// protocolType 協定類型: 0:None, 1:API, 2:ODBC, 3:ModbusTCP, 4:ModbusRTU, 5:OPC-UA, 6:OPC-DA, 7:MQTT
export const protocolTypeOption: optionType = [
    { value: 1, label: "API" },
    { value: 2, label: "ODBC" },
    { value: 3, label: "Modbus TCP" },
    { value: 4, label: "Modbus RTU" },
    { value: 5, label: "OPC UA" },
    { value: 6, label: "OPC DA" },
    { value: 7, label: "MQTT" },
];

export const statusOption: optionType = [
    { value: 0, label: "停用" },
    { value: 1, label: "啟用" },
];

export const booleanOption: optionType = [
    { value: 1, label: "是" },
    { value: 0, label: "否" },
];

export const editTypeConfig: ProtocolFields[] = [
    { key: "configName", label: "來源名稱", placeholder: "例如：HVAC 配置", required: true, type: "text" },
    { key: "sourceType", label: "來源類型", placeholder: "例如：API", required: true, type: "select", selectOptions: sourceTypeOption },
    { key: "protocolType", label: "協定類型", placeholder: "例如：OPC UA", required: true, type: "select", selectOptions: protocolTypeOption },
    { key: "configParams", label: "配置參數", placeholder: "JSON 格式", required: false, type: "text" },
    // { key: "status", label: "狀態", placeholder: "例如：啟用", required: true, type: "select", selectOptions: statusOption },
];



const protocolTypeConfig = (protocolType: number): ProtocolFields[] => {
    switch (protocolType) {
        case 1: // API
            return [
                ...commonTypeConfig,
                { key: "apiName", label: "API 名稱", placeholder: "例如：HVAC API" },
                { key: "apiBaseUrl", label: "API Base URL", placeholder: "https://api.example.com" },
                { key: "apiTimeoutSeconds", label: "連線超時（秒）", type: "number", placeholder: "30" },
                { key: "apiUsername", label: "帳號", placeholder: "可選" },
                { key: "apiPassword", label: "密碼", placeholder: "可選", type: "password" },
                { key: "apiDescription", label: "描述", placeholder: "可選" },
            ];
        case 5: // OPC_UA
            return [
                ...commonTypeConfig,
                { key: "opcUaEndpointUrl", label: "OPC UA Endpoint", placeholder: "opc.tcp://host:4840" },
                { key: "opcUaUsername", label: "使用者名稱", placeholder: "可選" },
                { key: "opcUaPassword", label: "密碼", placeholder: "可選", type: "password" },
                { key: "opcUaSecurityPolicy", label: "安全策略", type: "number", placeholder: "例如：0" },
                { key: "opcUaApplicationName", label: "應用程式名稱", placeholder: "例如：EnergyAI OPC UA Client" },
                { key: "opcUaSessionTimeoutMs", label: "Session Timeout (ms)", type: "number", placeholder: "60000" },
                { key: "opcUaOperationTimeoutMs", label: "Operation Timeout (ms)", type: "number", placeholder: "30000" },
                {
                    key: "opcUaAutoAcceptUntrusted",
                    label: "自動接受不受信任憑證",
                    placeholder: "是/否",
                    type: "select",
                    selectOptions: booleanOption,
                },
                { key: "opcUaDescription", label: "描述", placeholder: "可選" },
            ];
        default:
            return [
                ...commonTypeConfig
            ];
    }
}


export { protocolTypeConfig };