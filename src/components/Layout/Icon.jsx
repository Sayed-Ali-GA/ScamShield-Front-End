import { LuLink, LuMail, LuMessageSquare, LuQrCode, LuShieldCheck } from "react-icons/lu";

const icons = {
    url: LuLink,
    email: LuMail,
    sms: LuMessageSquare,
    qr: LuQrCode,
    shield: LuShieldCheck,
};

const Icon = ({ name }) => {
    const Component = icons[name];
    return Component ? <Component aria-hidden="true" /> : null;
};

export default Icon;