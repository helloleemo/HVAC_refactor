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
    { key: "id", label: "id", placeholder: "" },
    { key: "refId", label: "refId", placeholder: "" },
    { key: "configName", label: "configName", placeholder: "configName_placeholder" },
    { key: "sourceType", label: "sourceType", placeholder: "sourceType_placeholder" },
    { key: "protocolType", label: "protocolType", placeholder: "protocolType_placeholder" },
    { key: "configParams", label: "configParameters", placeholder: "configParams_placeholder" },
    { key: "status", label: "status", placeholder: "" },
    { key: "createdAt", label: "createdAt", placeholder: "" },
    { key: "updatedAt", label: "updatedAt", placeholder: "" },
    { key: "scheduledTask", label: "scheduleTask", placeholder: "" },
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
    { key: "configName", label: "sourceName", placeholder: "sourceName_placeholder", required: true, type: "text" },
    { key: "sourceType", label: "sourceType", placeholder: "sourceType_placeholder", required: true, type: "select", selectOptions: sourceTypeOption },
    { key: "protocolType", label: "protocolType", placeholder: "protocolType_placeholder", required: true, type: "select", selectOptions: protocolTypeOption },
    { key: "configParams", label: "configParameters", placeholder: "configParams_placeholder", required: false, type: "text" },
    // { key: "status", label: "狀態", placeholder: "例如：啟用", required: true, type: "select", selectOptions: statusOption },
];



const protocolTypeConfig = (protocolType: number): ProtocolFields[] => {
    switch (protocolType) {
        case 1: // API
            return [
                ...commonTypeConfig,
                { key: "apiName", label: "apiName", placeholder: "apiName_placeholder" },
                { key: "apiBaseUrl", label: "apiBaseUrl", placeholder: "apiBaseUrl_placeholder" },
                { key: "apiTimeoutSeconds", label: "apiTimeoutSeconds", placeholder: "apiTimeoutSeconds_placeholder", type: "number" },
                { key: "apiUsername", label: "apiUsername", placeholder: "apiUsername_placeholder" },
                { key: "apiPassword", label: "apiPassword", placeholder: "apiPassword_placeholder", type: "password" },
                { key: "apiDescription", label: "apiDescription", placeholder: "apiDescription_placeholder" },
            ];
        case 5: // OPC_UA
            return [
                ...commonTypeConfig,
                { key: "opcUaEndpointUrl", label: "opcUaEndpointUrl", placeholder: "opcUaEndpointUrl_placeholder" },
                { key: "opcUaUsername", label: "opcUaUsername", placeholder: "opcUaUsername_placeholder" },
                { key: "opcUaPassword", label: "opcUaPassword", placeholder: "opcUaPassword_placeholder", type: "password" },
                { key: "opcUaSecurityPolicy", label: "opcUaSecurityPolicy", placeholder: "opcUaSecurityPolicy_placeholder", type: "number" },
                { key: "opcUaApplicationName", label: "opcUaApplicationName", placeholder: "opcUaApplicationName_placeholder" },
                { key: "opcUaSessionTimeoutMs", label: "opcUaSessionTimeoutMs", placeholder: "opcUaSessionTimeoutMs_placeholder", type: "number" },
                { key: "opcUaOperationTimeoutMs", label: "opcUaOperationTimeoutMs", placeholder: "opcUaOperationTimeoutMs_placeholder", type: "number" },
                {
                    key: "opcUaAutoAcceptUntrusted",
                    label: "opcUaAutoAcceptUntrusted",
                    placeholder: "opcUaAutoAcceptUntrusted_placeholder",
                    type: "select",
                    selectOptions: booleanOption,
                },
                { key: "opcUaDescription", label: "opcUaDescription", placeholder: "opcUaDescription_placeholder" },
            ];
        default:
            return [
                ...commonTypeConfig
            ];
    }
}


export { protocolTypeConfig };