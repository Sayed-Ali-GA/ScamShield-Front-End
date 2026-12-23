import { useState } from "react";

const MIN_TIME = 2600;

export const useScan = (scan) => {
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const reset = () => {
        setResult(null);
        setError("");
    };

    const run = async (input) => {
        reset();
        setLoading(true);
        const wait = new Promise((resolve) => setTimeout(resolve, MIN_TIME));
        try {
            setResult(await Promise.resolve().then(() => scan(input)).finally(() => wait));
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return { result, error, loading, run, reset, setError };
};