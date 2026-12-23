
import { useState } from "react";
import { scanQr } from "../../services/QRScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import { useScan } from "../ScanResult/useScan";
import QrCamera from "./QrCamera";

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

    if (cameraOn) return <QrCamera onClose={closeCamera} />;

    return (
        <>
            <h2>QR Scanner</h2>
            <p>Upload a QR code image or use your camera to check where it leads.</p>

            <section>
                <label htmlFor="file">QR Image</label>
                <br />
                <input
                    id="file"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    disabled={loading && text !== ""}
                />
                <button onClick={() => run(file)} disabled={loading || !file}>
                    {loading && !text ? "Scanning..." : "Scan"}
                </button>
                <br />
                <button onClick={() => setCameraOn(true)} disabled={loading}>
                    Scan with Camera
                </button>
            </section>

            {text && (
                <p role="status" style={{ overflowWrap: "anywhere" }}>
                    {loading ? "Checking link…" : "QR code read"}<br />
                    <bdi>{text}</bdi>
                </p>
            )}

            <ScanResult result={result} error={error} />
        </>
    );
};

export default QrScanner;
