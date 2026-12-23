import { post } from "./api";

export const scanQr = (file) => {
    if (typeof file === "string") {
        if (import.meta.env.VITE_API_URL === undefined) {
            throw new Error("Risk scoring is unavailable. The scanner server is not configured.");
        }

        return post("qr", JSON.stringify({ text: file }), "application/json");
    }

    return post("qr", file, file.type || "application/octet-stream");
};