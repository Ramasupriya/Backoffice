"use client";

export default function LockPopup({ lockedBy }: { lockedBy: string }) {
    return (
        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                height: "100vh",
                width: "100vw",
                backgroundColor: "rgba(0,0,0,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
            }}
        >
            <div
                style={{
                    background: "white",
                    padding: "24px",
                    borderRadius: "10px",
                    width: "350px",
                    textAlign: "center",
                }}
            >
                <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>
                    Someone is editing this driver check-in
                </h3>
                <p style={{ color: "gray", marginBottom: "20px" }}>
                    Currently being edited by <b>{lockedBy}</b>
                </p>

                <button
                    onClick={() => (window.location.href = "/")}
                    style={{
                        padding: "10px 22px",
                        backgroundColor: "#d32f2f",
                        color: "white",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                    }}
                >
                    Go Back
                </button>
            </div>
        </div>
    );
}
