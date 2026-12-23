import { Link, NavLink } from "react-router-dom";
import Icon from "./Icon";
import "./Chrome.css";

const links = [
    ["URL", "/url-scanner"],
    ["Email", "/email-scanner"],
    ["Message", "/sms-scanner"],
    ["QR Code", "/qr-scanner"]
];

const Chrome = () => (
    <nav className="bar">
        <Link to="/" className="logo">
            <Icon name="shield" />
            <span>ScamShield</span>
        </Link>

        <div className="bar-links">
            {links.map(([label, path]) => (
                <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) => isActive ? "active" : ""}
                >
                    {label}
                </NavLink>
            ))}
        </div>
    </nav>
);

export default Chrome;