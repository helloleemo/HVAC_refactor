import { connectionConfigService } from "@/api/services/connectionConfigService";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";

const fetchConnectionConfigOptions = async (): Promise<ConnectionConfigItem[]> => {
    const data = await connectionConfigService.getList({ page: 0, pageSize: 0 });
    return data.items ?? [];
};

const mapConnectionConfigNameById = (
    options: ConnectionConfigItem[],
    connectionConfigId?: string | null,
): string => {
    if (!connectionConfigId) return "-";

    const matched = options.find((item) => item.id === connectionConfigId);
    return matched?.configName ?? connectionConfigId;
};

export {
    fetchConnectionConfigOptions,
    mapConnectionConfigNameById,
};
