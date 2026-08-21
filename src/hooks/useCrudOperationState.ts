import { useState } from "react";

type UseCrudOperationStateOptions = {
    initialLoading?: boolean;
};

const useCrudOperationState = ({ initialLoading = true }: UseCrudOperationStateOptions = {}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isLoading, setIsLoading] = useState(initialLoading);

    const withLoading = async <R,>(action: () => Promise<R>) => {
        setIsLoading(true);
        try {
            return await action();
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isSubmitting,
        setIsSubmitting,
        isDeleting,
        setIsDeleting,
        isLoading,
        setIsLoading,
        withLoading,
    };
};

export default useCrudOperationState;
