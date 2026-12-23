import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import HomePage from "./components/HomePage/HomePage";
import UrlScanner from "./components/UrlScanner/UrlScanner";
import EmailScanner from "./components/EmailScanner/EmailScanner";
import SmsScanner from "./components/SmsScanner/SmsScanner";
import QrScanner from "./components/QrScanner/QrScanner";

// Shared frame keeps navigation consistent across every page.
const PageFrame = ({ children }) => (
    <>
        <header className="site-header">
            <Link className="brand" to="/" aria-label="ScamShield home">
                <span className="brand-mark">S</span>
                <span>SCAM<span className="brand-accent">SHIELD</span></span>
            </Link>
            <nav className="site-nav" aria-label="Main navigation">
                <Link to="/">Dashboard</Link>
                <Link to="/url-scanner">URL</Link>
                <Link to="/email-scanner">Email</Link>
                <Link to="/sms-scanner">Message</Link>
                <Link to="/qr-scanner">QR</Link>
            </nav>
            <span className="system-status"><span className="status-dot" /> SYSTEM READY</span>
        </header>
        {children}
        <footer className="site-footer">SCAMSHIELD <span>·</span> SECURITY SCANNING INTERFACE</footer>
    </>
);

const App = () => (
    <BrowserRouter>
        <PageFrame>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/url-scanner" element={<UrlScanner />} />
                <Route path="/email-scanner" element={<EmailScanner />} />
                <Route path="/sms-scanner" element={<SmsScanner />} />
                <Route path="/qr-scanner" element={<QrScanner />} />
            </Routes>
        </PageFrame>
    </BrowserRouter>
);

export default App;
