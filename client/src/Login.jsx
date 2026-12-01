import React, { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function Login({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [isRegistering, setIsRegistering] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/auth/${isRegistering ? "register" : "login"}`,
                isRegistering ? { name, email, password } : { email, password }
            );

            if (isRegistering) {
                setError("Account created. Please sign in.");
                setIsRegistering(false);
                return;
            }

            const { token, user } = response.data;

            // Store JWT
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            console.log("Login successful:", user);

            // Tell App.jsx login is complete
            onLogin(user);

        } catch (error) {
            console.error("Login error:", error);

            setError(
                error.response?.data?.message ||
                "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>

                <div style={styles.logo}>
                    🛡️
                </div>

                <h1 style={styles.title}>
                    ThreatChain
                </h1>

                <p style={styles.subtitle}>
                    AI SECURITY PLATFORM
                </p>

                <h2 style={styles.heading}>
                    Welcome Back
                </h2>

                <p style={styles.description}>
                    {isRegistering ? "Create an account to start protecting your assets." : "Sign in to access your security dashboard."}
                </p>

                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>

                    {isRegistering && (
                        <>
                            <label style={styles.label}>Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                style={styles.input}
                            />
                        </>
                    )}

                    <label style={styles.label}>
                        Email
                    </label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label style={styles.label}>
                        Password
                    </label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading ? "Please wait..." : isRegistering ? "Create Account" : "Sign In"}
                    </button>

                </form>

                <button
                    type="button"
                    onClick={() => { setIsRegistering((value) => !value); setError(""); }}
                    style={styles.switchButton}
                >
                    {isRegistering ? "Already have an account? Sign in" : "New to ThreatChain? Create an account"}
                </button>

                <div style={styles.footer}>
                    ThreatChain-AI
                    <br />
                    AI-Powered Blockchain Cybersecurity Platform
                </div>

            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#070b14",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif"
    },

    card: {
        width: "400px",
        padding: "40px",
        background: "#0d1422",
        border: "1px solid #1d2a42",
        borderRadius: "16px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.45)"
    },

    logo: {
        width: "55px",
        height: "55px",
        borderRadius: "14px",
        background: "#315ee7",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "27px",
        marginBottom: "15px"
    },

    title: {
        margin: 0,
        fontSize: "30px"
    },

    subtitle: {
        color: "#668cff",
        fontSize: "11px",
        letterSpacing: "3px",
        marginTop: "6px"
    },

    heading: {
        marginTop: "35px",
        marginBottom: "8px",
        fontSize: "24px"
    },

    description: {
        color: "#8290a8",
        marginBottom: "25px"
    },

    label: {
        display: "block",
        marginBottom: "8px",
        marginTop: "18px",
        fontSize: "14px",
        color: "#b9c3d4"
    },

    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "13px",
        borderRadius: "8px",
        border: "1px solid #263550",
        background: "#080e19",
        color: "#ffffff",
        outline: "none",
        fontSize: "14px"
    },

    button: {
        width: "100%",
        marginTop: "28px",
        padding: "14px",
        border: "none",
        borderRadius: "8px",
        background: "#2864e8",
        color: "#ffffff",
        fontSize: "15px",
        fontWeight: "bold",
        cursor: "pointer"
    },

    error: {
        padding: "12px",
        marginBottom: "15px",
        borderRadius: "8px",
        background: "#3a1519",
        border: "1px solid #7d2d35",
        color: "#ff8f98",
        fontSize: "13px"
    },

    footer: {
        textAlign: "center",
        marginTop: "30px",
        color: "#59677f",
        fontSize: "11px",
        lineHeight: "1.6"
    },

    switchButton: {
        width: "100%",
        marginTop: "14px",
        border: "none",
        background: "transparent",
        color: "#7da4ff",
        cursor: "pointer",
        fontSize: "13px"
    }
};

export default Login;
