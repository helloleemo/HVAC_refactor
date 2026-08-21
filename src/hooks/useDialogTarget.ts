import { useState } from "react";

const useDialogTarget = <T, K extends string = string>() => {
    const [target, setTargetState] = useState<Record<K, T | null>>({} as Record<K, T | null>);

    const setTarget = (key: K, value: T | null) => {
        setTargetState((prev) => ({ ...prev, [key]: value }));
    };


    const clearTarget = (key: K) => {
        setTargetState((prev) => ({ ...prev, [key]: null }));
    };

    return {
        target,
        setTarget,
        clearTarget,
    };
};

export default useDialogTarget;
