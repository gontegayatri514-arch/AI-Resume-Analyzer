
import { useState } from "react";
import axiosInstance from "../api/axiosInstance";

function Login({ onLogin, onSwitch }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await axiosInstance.post(
                "/api/auth/login",
                {
                    email,
                    password
                }
            );

            const { token, user } = response.data;

            sessionStorage.setItem("token", token);
            sessionStorage.setItem(
                "user",
                JSON.stringify(user)
            );

            setMessage("Login successful!");

            onLogin(user);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>ResumeAI</h1>
                <h2>Welcome Back!</h2>

                <p>Login to your account</p>

                <form onSubmit={handleLogin}>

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
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="auth-message">{message}</p>

                <p>
                    Don't have an account?{" "}
                    <button
                        type="button"
                        className="auth-switch"
                        onClick={onSwitch}
                    >
                        Register
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Login;
