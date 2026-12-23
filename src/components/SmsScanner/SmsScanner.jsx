import { useState } from "react";
import { scanSms } from "../../services/SmSScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import { useScan } from "../ScanResult/useScan";

const SmsScanner = () => {
    const [message, setMessage] = useState("");
    const { result, error, loading, run, reset } = useScan(scanSms);

    return (
        <main className="scanner-page">
            <h2>Message Scanner</h2>
            <p>Paste a text message to check it for scam signs.</p>

            <section>
                <label htmlFor="sms">Message</label>
                <br />
                <textarea
                    id="sms"
                    dir="auto"
                    rows="6"
                    cols="50"
                    value={message}
                    onChange={(e) => {
                        setMessage(e.target.value);
                        reset();
                    }}
                />
                <br />
                <button onClick={() => run(message)} disabled={loading || !message.trim()}>
                    {loading ? "Scanning..." : "Scan"}
                </button>
            </section>

            <ScanResult result={result} error={error} />
        </main>
    );
};

export default SmsScanner;