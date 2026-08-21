import type {
    APIConnectionConfigAddRequest,
    APIConnectionConfigDetail,
    APIConnectionConfigUpdateRequest,
    ConnectionConfigItem,
    OPCUAConnectionConfigDetail,
    OPCUAConnectionConfigUpdateRequest,
} from "@/api/types/connectionConfig";
import { ConfigStatusNum, ProtocolTypeNum, SourceTypeNum } from "@/api/types/shared";
import { protocolTypeConfig, type ProtocolFields } from "./protocolTypeConfig";

export type SourceDetail = OPCUAConnectionConfigDetail | APIConnectionConfigDetail;

export type SourceFormState = {
    configName: string;
    sourceType: number;
    protocolType: number;
    configParams: string;
    status: number;
    apiName: string;
    apiBaseUrl: string;
    apiRealm: string;
    apiPath: string;
    apiAuthType: number;
    apiUsername: string;
    apiPassword: string;
    apiKey: string;
    apiTimeoutSeconds: number;
    apiDescription: string;
    opcUaBaseUrl: string;
    opcUaUsername: string;
    opcUaPassword: string;
    opcUaDescription: string;
};

export const steps = ["基本資訊", "協定參數"];

const commonFieldKeys = new Set([
    "id",
    "refId",
    "configName",
    "sourceType",
    "protocolType",
    "configParams",
    "status",
    "createdAt",
    "updatedAt",
    "scheduledTask",
]);

const requiredProtocolKeysByType: Partial<Record<number, Array<keyof SourceFormState>>> = {
    [ProtocolTypeNum.API]: ["apiName", "apiBaseUrl"],
    [ProtocolTypeNum.OPC_UA]: ["opcUaBaseUrl"],
};

export const initialSourceForm: SourceFormState = {
    configName: "",
    sourceType: SourceTypeNum.NONE,
    protocolType: ProtocolTypeNum.API,
    configParams: "",
    status: ConfigStatusNum.ENABLED,
    apiName: "",
    apiBaseUrl: "",
    apiRealm: "",
    apiPath: "",
    apiAuthType: 0,
    apiUsername: "",
    apiPassword: "",
    apiKey: "",
    apiTimeoutSeconds: 30,
    apiDescription: "",
    opcUaBaseUrl: "",
    opcUaUsername: "",
    opcUaPassword: "",
    opcUaDescription: "",
};

export const buildSourceBaseForm = (item?: Partial<ConnectionConfigItem> | null): SourceFormState => ({
    ...initialSourceForm,
    configName: item?.configName ?? "",
    sourceType: Number(item?.sourceType ?? SourceTypeNum.NONE),
    protocolType: Number(item?.protocolType ?? ProtocolTypeNum.API),
    configParams: item?.configParams ?? "",
    status: Number(item?.status ?? ConfigStatusNum.ENABLED),
});

export const toSourceDetailForm = (detail: SourceDetail): SourceFormState => ({
    ...buildSourceBaseForm(detail),
    ...("apiName" in detail
        ? {
            apiName: detail.apiName ?? "",
            apiBaseUrl: detail.apiBaseUrl ?? "",
            apiRealm: detail.apiRealm ?? "",
            apiPath: detail.apiPath ?? "",
            apiAuthType: Number(detail.apiAuthType ?? 0),
            apiUsername: detail.apiUsername ?? "",
            apiPassword: detail.apiPassword ?? "",
            apiKey: detail.apiKey ?? "",
            apiTimeoutSeconds: Number(detail.apiTimeoutSeconds ?? 30),
            apiDescription: detail.apiDescription ?? "",
        }
        : {
            opcUaBaseUrl: detail.opcUaBaseUrl ?? "",
            opcUaUsername: detail.opcUaUsername ?? "",
            opcUaPassword: detail.opcUaPassword ?? "",
            opcUaDescription: detail.opcUaDescription ?? "",
        }),
});

export const getProtocolFields = (protocolType: number) => {
    return protocolTypeConfig(protocolType).filter((field) => !commonFieldKeys.has(field.key));
};

export const getRequiredProtocolKeys = (protocolType: number) => {
    return requiredProtocolKeysByType[protocolType] ?? [];
};

const isBlankValue = (value: unknown) => value === undefined || value === null || String(value).trim() === "";

export const findFirstMissingField = (
    form: SourceFormState,
    fields: ProtocolFields[],
    requiredKeys?: ReadonlySet<string>,
) => {
    return fields.find((field) => {
        if (!field.required && !requiredKeys?.has(field.key)) {
            return false;
        }

        return isBlankValue(form[field.key as keyof SourceFormState]);
    });
};

export const buildCreatePayload = (
    form: SourceFormState,
    protocolFields: ProtocolFields[],
): Partial<OPCUAConnectionConfigAddRequest | APIConnectionConfigAddRequest> => {
    const payload: Record<string, string | number> = {
        configName: String(form.configName),
        sourceType: Number(form.sourceType),
        protocolType: Number(form.protocolType),
        configParams: String(form.configParams ?? ""),
        status: Number(form.status),
    };

    for (const field of protocolFields) {
        const value = form[field.key as keyof SourceFormState];
        if (isBlankValue(value)) {
            continue;
        }

        payload[field.key] = typeof value === "number" ? value : String(value);
    }

    return payload;
};

export const buildUpdatePayload = (
    form: SourceFormState,
): APIConnectionConfigUpdateRequest | OPCUAConnectionConfigUpdateRequest | null => {
    const basePayload = {
        configName: String(form.configName ?? ""),
        sourceType: Number(form.sourceType ?? SourceTypeNum.NONE) as 0 | 1,
        configParams: String(form.configParams ?? ""),
        status: Number(form.status ?? ConfigStatusNum.ENABLED) as -1 | 0 | 1,
    };

    if (form.protocolType === ProtocolTypeNum.API) {
        return {
            $protocol: ProtocolTypeNum.API,
            ...basePayload,
            protocolType: ProtocolTypeNum.API,
            apiName: String(form.apiName ?? ""),
            apiBaseUrl: String(form.apiBaseUrl ?? ""),
            apiRealm: String(form.apiRealm ?? ""),
            apiPath: String(form.apiPath ?? ""),
            apiAuthType: Number(form.apiAuthType ?? 0),
            apiUsername: String(form.apiUsername ?? ""),
            apiPassword: String(form.apiPassword ?? ""),
            apiKey: form.apiKey ? String(form.apiKey) : null,
            apiTimeoutSeconds: Number(form.apiTimeoutSeconds ?? 0),
            apiDescription: form.apiDescription ? String(form.apiDescription) : null,
        };
    }

    if (form.protocolType === ProtocolTypeNum.OPC_UA) {
        return {
            $protocol: ProtocolTypeNum.OPC_UA,
            ...basePayload,
            protocolType: ProtocolTypeNum.OPC_UA,
            opcUaBaseUrl: String(form.opcUaBaseUrl ?? ""),
            opcUaUsername: String(form.opcUaUsername ?? ""),
            opcUaPassword: String(form.opcUaPassword ?? ""),
            opcUaDescription: String(form.opcUaDescription ?? ""),
        };
    }

    return null;
};

export const getSubmitErrorMessage = (error: unknown) => {
    if (error instanceof Error && error.message) {
        return error.message;
    }

    if (typeof error === "string" && error.trim()) {
        return error;
    }

    if (typeof error === "object" && error !== null) {
        const maybeError = error as {
            message?: unknown;
            response?: {
                data?: {
                    message?: unknown;
                    error?: unknown;
                };
            };
        };

        const responseMessage = maybeError.response?.data?.message;
        if (typeof responseMessage === "string" && responseMessage.trim()) {
            return responseMessage;
        }

        const responseError = maybeError.response?.data?.error;
        if (typeof responseError === "string" && responseError.trim()) {
            return responseError;
        }

        if (typeof maybeError.message === "string" && maybeError.message.trim()) {
            return maybeError.message;
        }
    }

    return "儲存失敗，請稍後再試。";
};