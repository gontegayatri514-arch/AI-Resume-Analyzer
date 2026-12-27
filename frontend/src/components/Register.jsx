
import { useState } from "react";
import axiosInstance from "../api/axiosInstance";

function Register({ onSwitch }) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        if (password.length < 8) {
            setMessage("Password must be at least 8 characters");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const response = await axiosInstance.post(
                "/api/auth/register",
                {
                    fullName,
                    email,
                    password
                }
            );

            setMessage(
                response.data.message ||
                "Registration successful!"
            );

            setFullName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

            // Switch to Login after successful registration
            setTimeout(() => {
                onSwitch();
            }, 1000);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>ResumeAI</h1>
                <h2>Create Account</h2>

                <p>Register to get started</p>

                <form onSubmit={handleRegister}>

                    <input
                        type="text"
                        placeholder="Enter Full Name"
                        value={fullName}
                        onChange={(e) =>
                            setFullName(e.target.value)
                        }
                        required
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <input
                        type="password"
                        placeholder="Create Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        minLength={8}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(e.target.value)
                        }
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Registering..." : "Register"}
                    </button>

                </form>

                <p className="auth-message">{message}</p>

                <p>
                    Already have an account?{" "}
                    <button
                        type="button"
                        className="auth-switch"
                        onClick={onSwitch}
                    >
                        Login
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Register;
