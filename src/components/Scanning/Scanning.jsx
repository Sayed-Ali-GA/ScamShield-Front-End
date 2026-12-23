import { useEffect, useState } from "react";
import "./Scanning.css";

const STEPS = {
    url: ["Reading the link", "Checking the domain", "Looking for known threats", "Calculating the risk"],
    email: ["Opening the email", "Checking the sender", "Inspecting links and wording", "Calculating the risk"],
    sms: ["Reading the message", "Looking for links", "Analysing the wording", "Calculating the risk"],
    qr: ["Reading the QR code", "Following where it leads", "Looking for known threats", "Calculating the risk"],
};

const Scanning = ({ type }) => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setStep((s) => Math.min(s + 1, 3)), 700);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="scanning" role="status">
            <svg viewBox="0 0 240 170" aria-hidden="true">
                <rect x="55" y="10" width="130" height="150" rx="12" fill="#fff" stroke="#dde7e4" strokeWidth="2" />
                <path d="M74 38h60M74 58h92M74 76h80M74 94h92M74 112h56M74 130h76" stroke="#c9d8d4" strokeWidth="6" strokeLinecap="round" />
                <g className="lens" fill="none" stroke="var(--c)" strokeLinecap="round">
                    <circle cx="125" cy="75" r="32" fill="#0b6e5f14" strokeWidth="5" />
                    <path d="M148 98l27 27" strokeWidth="9" />
                </g>
            </svg>
            <progress max="4" value={step + 0.5} aria-label="Scan progress" />
            <ol>
                {STEPS[type].map((label, i) => (
                    <li key={label} className={i < step ? "done" : i === step ? "now" : ""}>
                        <i aria-hidden="true">{i < step ? "✓" : ""}</i>
                        {label}
                    </li>
                ))}
            </ol>
        </section>
    );
};

export default Scanning;