import { useState } from "react";

const useLoadingState = (initialValue = true) => {
    const [isLoading, setIsLoading] = useState(initialValue);

    const withLoading = async <T,>(action: () => Promise<T>) => {
        setIsLoading(true);
        try {
            return await action();
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        setIsLoading,
        withLoading,
    };
};

export default useLoadingState;