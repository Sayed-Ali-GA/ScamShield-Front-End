
import { useState } from "react";
import { scanQr } from "../../services/QRScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import { useScan } from "../ScanResult/useScan";

const MAX_SIZE = 5 * 1024 * 1024;

const QrScanner = () => {
    const [file, setFile] = useState(null);
    const { result, error, loading, run, reset, setError } = useScan(scanQr);

    const handleChange = (e) => {
        const selected = e.target.files[0] || null;
        reset();

        if (selected && !selected.type.startsWith("image/")) {
            setError("Please upload a valid image file.");
            setFile(null);
            return;
        }

        if (selected && selected.size > MAX_SIZE) {
            setError("The file exceeds the 5 MB limit.");
            setFile(null);
            return;
        }

        setFile(selected);
    };

    return (
        <main className="scanner-page">
            <h2>QR Scanner</h2>
            <p>Upload a QR code image to check where it leads.</p>

            <section>
                <label htmlFor="file">QR Image</label>
                <br />
                <input
                    id="file"
                    type="file"
                    accept="image/*"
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

export default QrScanner;
