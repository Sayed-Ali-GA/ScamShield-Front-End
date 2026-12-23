import { Link } from "react-router-dom";
import { FaShieldAlt, FaGithub } from "react-icons/fa";
import "./Footer.css";

export const Footer = () => (
    <footer className="foot">
        <div className="foot-main">
            <Link to="/" className="foot-logo">
                <FaShieldAlt />
                <span>ScamShield</span>
            </Link>

            <p className="foot-description">
                A low risk score is not a guarantee of safety.
                If in doubt, contact the sender through a channel
                you already trust.
            </p>
        </div>

        <div className="foot-bottom">
            <span className="foot-copyright">
                © {new Date().getFullYear()} ScamShield
            </span>

            <div className="foot-developers">
                <a href="https://github.com/Sayed-Ali-GA" target="_blank" rel="noopener noreferrer">
                    <FaGithub />
                    Sayed Ali
                </a>

                <a href="https://github.com/Dragon-Animates" target="_blank" rel="noopener noreferrer">
                    <FaGithub />
                    Talal
                </a>

                <a href="https://github.com/OsamaBarqawi" target="_blank" rel="noopener noreferrer">
                    <FaGithub />
                    Osama
                </a>
            </div>
        </div>
    </footer>
);

export default Footer;