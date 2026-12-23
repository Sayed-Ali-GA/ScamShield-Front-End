import { useState } from "react";
import { scanUrl } from "../../services/UrlScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import Scanning from "../Scanning/Scanning";
import { useScan } from "../ScanResult/useScan";
import PageShell from "../Layout/PageShell";

const UrlScanner = () => {
    const [url, setUrl] = useState("");
    const { result, error, loading, run, reset } = useScan(scanUrl);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (url.trim() && !loading) run(url);
    };

    return (
        <PageShell type="url" title="URL Scanner" text="Check a website URL for potential security threats.">
            <form className="panel" onSubmit={handleSubmit}>
                <label htmlFor="url">Website URL</label>
                <input id="url" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="example.com"
                    value={url} disabled={loading} onChange={(e) => { setUrl(e.target.value); reset(); }} />
                <button disabled={loading || !url.trim()}>{loading ? "Scanning..." : "Scan"}</button>
            </form>
            {loading ? <Scanning type="url" /> : <ScanResult result={result} error={error} />}
        </PageShell>
    );
};

export default UrlScanner;