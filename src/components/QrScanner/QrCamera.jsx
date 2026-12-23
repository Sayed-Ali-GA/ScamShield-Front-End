// useEffect for camera & useRef to access video.
import { useEffect, useRef } from "react";

// Messages for when permission is denied, missing a camera, & a busy camera.
const messages = {
    NotAllowedError: "Allow camera access in your browser or upload a QR image.",
    NotFoundError: "No camera was found. You can upload a QR image instead.",
    NotReadableError: "The camera is busy. Close other camera apps and try again.",
};

// Creates camera component and recieves function to close it.
const QrCamera = ({ onClose }) => {
    const videoRef = useRef(null);

    // Storing camera feed.
    useEffect(() => {
        const video = videoRef.current;
        let stream;
        let scanner;
        let closed = false;

        // Turns off camera and disconnects video.
        const stop = () => {
            closed = true;
            stream?.getTracks().forEach((track) => track.stop());
            stream = null;
            video.srcObject = null;
        };

        // Stops camera & sends the scanned text or error to QRScanner.
        const finish = (text, message) => {
            if (closed) return;
            stop();
            onClose(text, message);
        };

        // Selects appropriate error message based on the camera's problem.
        const handleError = (error) => {
            finish("", messages[error?.name] || "Camera unavailable. Try again or upload a QR image.");
        };

        // Loads QR reader and checks if browser supports camera access.
        const start = async () => {
            const { BrowserQRCodeReader } = await import("@zxing/browser");
            if (closed) return;
            if (!navigator.mediaDevices?.getUserMedia) {
                return finish("", "Camera access requires a supported browser on HTTPS or localhost.");
            }

            // Requests camera access.
            const videoOptions = { facingMode: { ideal: "environment" } };
            stream = await navigator.mediaDevices.getUserMedia({ video: videoOptions, audio: false });

            // Stops camera if permission is granted after the user closes it.
            if (closed) return stop();

            // For displaying live camera feed & handling a disconnection.
            video.srcObject = stream;
            stream.getVideoTracks()[0].onended = handleError;
            await video.play();
            if (closed) return;

            // Scan camera feed for QR code & extracts its text.
            const reader = new BrowserQRCodeReader();
            scanner = reader.scan(video, (result) => {
                if (result) finish(result.getText());
            }, handleError);
        };

        // Closes camera when the user switches tabs/hides the page.
        const handleVisibility = () => {
            if (document.hidden) finish();
        };

        //Starts scanner & releases its resources whe  it closes.
        start().catch(handleError);
        document.addEventListener("visibilitychange", handleVisibility);
        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
            stop();
            scanner?.stop();
        };
    }, [onClose]);

    // Output of camera preview, scanning insctructions, & stop button.
    return (
        <section style={{ width: "min(480px, 100% - 32px)", margin: "24px auto" }}>
            <h2>QR Scanner</h2>
            <video ref={videoRef} muted playsInline aria-label="QR camera preview"
                style={{ width: "100%", maxHeight: "50vh", borderRadius: 12, background: "#111" }} />
            <p role="status">Point your camera at a QR code.</p>
            <button onClick={() => onClose()}>Stop Camera</button>
        </section>
    );
};

export default QrCamera;
