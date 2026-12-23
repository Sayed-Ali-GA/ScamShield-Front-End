import { useState } from "react";
import { scanEmail } from "../../services/EmailScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import { useScan } from "../ScanResult/useScan";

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
        <main className="scanner-page">
            <h2>Email Scanner</h2>
            <p>Upload an email file to check for potential phishing and security threats.</p>

            <section>
                <label htmlFor="file">Email File (.eml)</label>
                <br />

                <input 
                    id="file" 
                    type="file" 
                    accept=".eml,message/rfc822" 
                    onChange={handleChange} 
                />
                <button onClick={() => run(file)} disabled={loading || !file}>
                    {loading ? "Scanning..." : "Scan"}
                </button>
            </section>

            <ScanResult result={result} error={error} />
        </main>
    );
};

export default EmailScanner;