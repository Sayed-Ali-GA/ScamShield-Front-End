
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    LuLink,
    LuMail,
    LuMessageSquare,
    LuQrCode,
    LuTriangleAlert
} from "react-icons/lu";
import Icon from "../Layout/Icon";
import Navbar from "../Layout/Navbar";
import "./HomePage.css";

const scanners = [
    ["url", "URL Scanner", "Check a website link before you open it.", "/url-scanner"],
    ["email", "Email Scanner", "Upload an email file and check it for phishing.", "/email-scanner"],
    ["sms", "Message Scanner", "Paste a text message to check it for scam signs.", "/sms-scanner"],
    ["qr", "QR Code Scanner", "See where a QR code leads before you follow it.", "/qr-scanner"]
];

const tips = [
    ["Check the sender", "A familiar name can hide an unfamiliar address or number."],
    ["Slow down", "Urgent deadlines and threats are common pressure tactics."],
    ["Keep codes private", "Never share a one-time password, even with someone claiming to be your bank."]
];

const examples = [
    {
        type: "url",
        label: "Link",
        icon: LuLink,
        path: "/url-scanner",
        text: "Sign in to keep your account:",
        flags: ["http://secure-login.example/verify"],
        reasons: [
            "The address is not the real company's website",
            "The link does not use HTTPS"
        ]
    },
    {
        type: "email",
        label: "Email",
        icon: LuMail,
        path: "/email-scanner",
        text: "From: Support <help@acc0unt-team.example>.",
        flags: ["Your account will be closed today."],
        reasons: [
            "The sender's address imitates another word",
            "A threat to make you hurry"
        ]
    },
    {
        type: "sms",
        label: "Message",
        icon: LuMessageSquare,
        path: "/sms-scanner",
        text: "Your parcel is on hold.",
        flags: ["Pay within 2 hours: http://post-delivery.example/pay"],
        reasons: [
            "Pressure to act quickly",
            "A link that is not the real company's website"
        ]
    },
    {
        type: "qr",
        label: "QR Code",
        icon: LuQrCode,
        path: "/qr-scanner",
        text: "Parking payment code leads to:",
        flags: ["http://parking-pay.example/card"],
        reasons: [
            "The code opens an unfamiliar website",
            "The page may ask for card details"
        ]
    }
];

const Demo = () => {
    const [active, setActive] = useState(0);
    const [showTry, setShowTry] = useState(false);

    useEffect(() => {
        setShowTry(false);

        const tryTimer = setTimeout(() => {
            setShowTry(true);
        }, 3200);

        const nextTimer = setTimeout(() => {
            setActive(current => (current + 1) % examples.length);
        }, active === examples.length - 1 ? 14000 : 6000);

        return () => {
            clearTimeout(tryTimer);
            clearTimeout(nextTimer);
        };
    }, [active]);

    const ActiveIcon = examples[active].icon;

    return (
        <figure className={`sample ${examples[active].type}`}>
            <figcaption>
                {examples.map((example, index) => {
                    const TabIcon = example.icon;
                    const isActive = index === active;

                    return (
                        <Link
                            to={example.path}
                            key={example.type}
                            className={`tab ${isActive ? "active" : ""}`}
                            aria-current={isActive ? "step" : undefined}
                        >
                            <TabIcon aria-hidden="true" />
                            {example.label}
                        </Link>
                    );
                })}
            </figcaption>

            <div className="deck">
                {examples.map((example, index) => {
                    const ExampleIcon = example.icon;
                    const isActive = index === active;

                    return (
                        <div
                            key={example.type}
                            className={isActive ? "stage on" : "stage"}
                            aria-hidden={!isActive}
                        >
                            <div className="screen">
                                {example.type === "qr" && (
                                    <div className="qr-visual">
                                        <ExampleIcon />
                                        <span>Scan before you trust</span>
                                    </div>
                                )}

                                <p className="bubble">
                                    {example.text}
                                    <mark>{example.flags[0]}</mark>
                                </p>

                                <span className="beam" aria-hidden="true" />
                            </div>

                            <ul>
                                {example.reasons.map(reason => (
                                    <li key={reason}>{reason}</li>
                                ))}
                            </ul>

                            <p className="stamp">
                                <LuTriangleAlert aria-hidden="true" />
                                Likely a scam
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="demo-try-slot">
                {showTry && (
                    <Link to={examples[active].path} className="demo-try">
                        <ActiveIcon aria-hidden="true" />
                        Try {examples[active].label} Scanner
                        <span>→</span>
                    </Link>
                )}
            </div>
        </figure>
    );
};

const HomePage = () => (
    <main className="home">
        <Navbar />

        <header className="hero">
            <div>
                <h1>Check it before you trust it.</h1>
                <p>Scan links, emails, messages and QR codes for signs of a scam.</p>
                <Link to="/sms-scanner" className="cta">Check a message</Link>
            </div>

            <Demo />
        </header>

        <nav className="list" aria-label="Scanners">
            {scanners.map(([type, title, text, path]) => (
                <Link key={path} to={path} className={`row ${type}`}>
                    <span className="icon">
                        <Icon name={type} />
                    </span>
                    <div>
                        <h2>{title}</h2>
                        <p>{text}</p>
                    </div>
                    <b aria-hidden="true">›</b>
                </Link>
            ))}
        </nav>

        <h2 className="title">How it works</h2>

        <ol className="flow">
            <li>
                <h3>Submit</h3>
                <p>Paste a link or message, or upload an email or QR code.</p>
            </li>
            <li>
                <h3>Inspect</h3>
                <p>The scanner looks through it for warning signs.</p>
            </li>
            <li>
                <h3>Decide</h3>
                <p>You get a risk score and the findings behind it.</p>
            </li>
        </ol>

        <section className="tips">
            {tips.map(([title, text]) => (
                <div key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                </div>
            ))}
        </section>
    </main>
);

export default HomePage;
