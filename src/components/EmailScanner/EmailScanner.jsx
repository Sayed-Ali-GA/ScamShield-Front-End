import { useState } from "react";
import { scanEmail } from "../../services/EmailScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import Scanning from "../Scanning/Scanning";
import { useScan } from "../ScanResult/useScan";
import PageShell from "../Layout/PageShell";

const MAX_SIZE = 5 * 1024 * 1024;

const EmailScanner = () => {
    const [file, setFile] = useState(null);
    const { result, error, loading, run, reset, setError } = useScan(scanEmail);

    const handleChange = (e) => {
        const selected = e.target.files[0] || null;
        reset();
        if (selected && selected.size > MAX_SIZE) {
            setError("The file exceeds the 5 MB limit.");
            setFile(null);
            return;
        }
        setFile(selected);
    };

    return (
        <PageShell type="email" title="Email Scanner" text="Upload an email file to check for potential phishing and security threats.">
            <section className="panel">
                <label htmlFor="file">Email File (.eml)</label>
                <input id="file" type="file" accept=".eml,message/rfc822" disabled={loading} onChange={handleChange} />
                <button onClick={() => run(file)} disabled={loading || !file}>{loading ? "Scanning..." : "Scan"}</button>
            </section>
            {loading ? <Scanning type="email" /> : <ScanResult result={result} error={error} />}
        </PageShell>
    );
};

export default EmailScanner;