import { useState } from "react";
import { scanQr } from "../../services/QRScannerServices";
import QrCamera from "./QrCamera";
import "./QrScanner.css";
import ScanResult from "../ScanResult/ScanResult";
import Scanning from "../Scanning/Scanning";
import { useScan } from "../ScanResult/useScan";
import PageShell from "../Layout/PageShell";

const MAX_SIZE = 5 * 1024 * 1024;

const QrScanner = () => {
    const [file, setFile] = useState(null);
    const [cameraOn, setCameraOn] = useState(false);
    const [text, setText] = useState("");
    const { result, error, loading, run, reset, setError } = useScan(scanQr);

    const handleChange = (e) => {
        const selected = e.target.files[0] || null;
        reset();
        setText("");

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

    const closeCamera = (value = "", message) => {
        reset();
        setCameraOn(false);
        setFile(null);
        setText(value);

        if (message) setError(message);
        if (value) run(value);
    };

    if (cameraOn) {
        return (
            <PageShell type="qr" title="QR Scanner" text="Hold the code steady inside the frame.">
                <div className="camwrap"><QrCamera onClose={closeCamera} /></div>
            </PageShell>
        );
    }

    return (
        <PageShell type="qr" title="QR Scanner" text="Upload a QR code image or use your camera to check where it leads.">
            <section className="panel">
                <label htmlFor="file">QR Image</label>
                <input id="file" type="file" accept="image/*" disabled={loading} onChange={handleChange} />
                <button onClick={() => run(file)} disabled={loading || !file}>{loading && !text ? "Scanning..." : "Scan"}</button>
                <button className="secondary" onClick={() => setCameraOn(true)} disabled={loading}>Scan with Camera</button>
            </section>

            {text && (
                <p className="read" role="status">
                    {loading ? "Checking link…" : "QR code read"}<br />
                    <bdi>{text}</bdi>
                </p>
            )}
            {loading ? <Scanning type="qr" /> : <ScanResult result={result} error={error} />}
        </PageShell>
    );
};

export default QrScanner;