import { useEffect, useState } from "react";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import { fetchConnectionConfigOptions } from "../utils/connectionConfigOptions";

const useConnectionConfigOptions = (enabled: boolean) => {
    const [sourceOptions, setSourceOptions] = useState<ConnectionConfigItem[]>([]);
    const [isSourceOptionsLoading, setIsSourceOptionsLoading] = useState(false);

    useEffect(() => {
        if (!enabled) return;

        let active = true;

        const getSourceOptions = async () => {
            try {
                setIsSourceOptionsLoading(true);
                const options = await fetchConnectionConfigOptions();
                if (!active) return;
                setSourceOptions(options);
            } catch (error) {
                console.error("Failed to fetch connection config list", error);
                if (active) {
                    setSourceOptions([]);
                }
            } finally {
                if (active) {
                    setIsSourceOptionsLoading(false);
                }
            }
        };

        getSourceOptions();

        return () => {
            active = false;
        };
    }, [enabled]);

    return {
        sourceOptions,
        isSourceOptionsLoading,
    };
};

export default useConnectionConfigOptions;
