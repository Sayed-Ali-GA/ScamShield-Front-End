import { useState } from "react";
import { scanSms } from "../../services/SmSScannerServices";
import ScanResult from "../ScanResult/ScanResult";
import Scanning from "../Scanning/Scanning";
import { useScan } from "../ScanResult/useScan";
import PageShell from "../Layout/PageShell";

const SmsScanner = () => {
    const [message, setMessage] = useState("");
    const { result, error, loading, run, reset } = useScan(scanSms);

    return (
        <PageShell type="sms" title="Message Scanner" text="Paste a text message to check it for scam signs.">
            <section className="panel">
                <label htmlFor="sms">Message</label>
                <textarea id="sms" dir="auto" rows="6" value={message} disabled={loading}
                    onChange={(e) => { setMessage(e.target.value); reset(); }} />
                <button onClick={() => run(message)} disabled={loading || !message.trim()}>{loading ? "Scanning..." : "Scan"}</button>
            </section>
            {loading ? <Scanning type="sms" /> : <ScanResult result={result} error={error} />}
        </PageShell>
    );
};

export default SmsScanner;