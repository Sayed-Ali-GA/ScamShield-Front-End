import { useState } from "react";
import { scanUrl } from "../../services/UrlScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import { useScan } from "../ScanResult/useScan";

const UrlScanner = () => {
    const [url, setUrl] = useState("");
    const { result, error, loading, run, reset } = useScan(scanUrl);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (url.trim() && !loading) run(url);
    };

    return (
        <main className="scanner-page">
            <h2>URL Scanner</h2>
            <p>Check a website URL for potential security threats.</p>

            <form onSubmit={handleSubmit}>
                <label htmlFor="url">Website URL</label>
                <br />
                <input
                    id="url"
                    type="text"
                    placeholder="example.com"
                    value={url}
                    onChange={(e) => {
                        setUrl(e.target.value);
                        reset();
                    }}
                />
                <button disabled={loading || !url.trim()}>
                    {loading ? "Scanning..." : "Scan"}
                </button>
            </form>

            <ScanResult result={result} error={error} />
        </main>
    );
};

export default UrlScanner;