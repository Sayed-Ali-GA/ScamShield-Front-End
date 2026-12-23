import { Link } from "react-router-dom";

const scanners = [
    { title: "URL Scanner", text: "Inspect website links for suspicious domains and potential security threats.", path: "/url-scanner", code: "01", symbol: "↗", type: "url" },
    { title: "Email Scanner", text: "Check email files for phishing indicators and suspicious content.", path: "/email-scanner", code: "02", symbol: "✉", type: "email" },
    { title: "Message Scanner", text: "Analyze text messages and identify common signs of scams.", path: "/sms-scanner", code: "03", symbol: "⌁", type: "message" },
    { title: "QR Code Scanner", text: "Inspect QR code images and check where their links lead.", path: "/qr-scanner", code: "04", symbol: "▦", type: "qr" },
];

const HomePage = () => (
    <main className="home-page">
        <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> PERSONAL CYBERSECURITY SUITE</div>
            <h1>Stay one step<br /><span>ahead of threats.</span></h1>
            <p className="hero-description">Scan suspicious links, messages, emails and QR codes before they put your information at risk.</p>
            <div className="hero-meta">
                <span><b>04</b> SCANNING TOOLS</span>
                <span><b>24/7</b> DIGITAL AWARENESS</span>
            </div>
        </div>

        <div className="section-heading">
            <div><span className="eyebrow">THREAT DETECTION</span><h2>Choose a scanner</h2></div>
            <span className="section-index">SCANNER MODULES / 04</span>
        </div>

        <div className="scanner-grid">
            {scanners.map((scanner) => (
                <Link className={`scanner-card ${scanner.type}`} to={scanner.path} key={scanner.path}>
                    <div className="card-topline"><span>MODULE {scanner.code}</span><span className="card-symbol">{scanner.symbol}</span></div>
                    <h3>{scanner.title}</h3>
                    <p>{scanner.text}</p>
                    <div className="card-action"><span>OPEN SCANNER</span><span className="arrow">↗</span></div>
                </Link>
            ))}
        </div>
        <div className="security-note"><span className="note-icon">盾</span><p><strong>Think before you click.</strong> ScamShield helps you examine suspicious content, but always use your judgement when sharing personal information.</p></div>
    </main>
);

export default HomePage;
