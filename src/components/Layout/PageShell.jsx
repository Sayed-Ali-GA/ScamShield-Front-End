import Icon from "./Icon";
import Navbar from "./Navbar";
import "./PageShell.css";

const PageShell = ({ type, title, text, children }) => (
    <main className={`page ${type}`}>
        <Navbar />
        <header className="head">
            <span className="icon"><Icon name={type} /></span>
            <div>
                <h2>{title}</h2>
                <p>{text}</p>
            </div>
        </header>
        {children}
    </main>
);

export default PageShell;