import { useCallback, useState } from "react";

export const useFormState = <T extends Record<string, unknown>>(initialValues: T) => {
    const [form, setForm] = useState<T>(initialValues);

    const setFormValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    }, []);

    const resetForm = useCallback(() => {
        setForm(initialValues);
    }, [initialValues]);

    return {
        form,
        setForm,
        setFormValue,
        resetForm,
    };
};
