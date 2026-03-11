import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = "http://192.168.0.123:10000";

export default function Login() {
  const navigate = useNavigate();

  // steps: login | mfa
  const [step, setStep] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [backupCode, setBackupCode] = useState("");

  const [tempToken, setTempToken] = useState("");
  const [useBackup, setUseBackup] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getErrorMessage = (err) => {
    if (err?.response?.data?.detail) {
      if (Array.isArray(err.response.data.detail)) {
        return err.response.data.detail[0]?.msg;
      }
      return err.response.data.detail;
    }
    return "Authentication failed";
  };

  /* ================= LOGIN ================= */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/subadmin/login`,
        {
          email,
          password,
        },
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        }
      );

      //  NO MFA
      if (res.data?.access_token || res.data?.token) {
        const token = res.data.access_token || res.data.token;
        localStorage.setItem("token", token);
        navigate("/dashboard");
        return;
      }

      //  MFA REQUIRED
      if (res.data?.mfa_required && res.data?.temp_token) {
        setTempToken(res.data.temp_token);
        setStep("mfa");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  /* ================= MFA VERIFY ================= */
  const handleMfaVerify = async () => {
    if (!tempToken) return;

    setLoading(true);
    setError("");

    try {
      const payload = useBackup
        ? { temp_token: tempToken, backup_code: backupCode }
        : { temp_token: tempToken, code: otp };

      const res = await axios.post(
        `${API_BASE_URL}/mfa/verify-login`,
        payload,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      const token = res.data?.access_token || res.data?.token;
      localStorage.setItem("token", token);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🔐</div>
          <h1 className="text-2xl font-bold">SubAdmin Portal</h1>
        </div>

        {/* LOGIN */}
        {step === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 border rounded bg-blue-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 border rounded bg-blue-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="text-red-600 text-sm text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded font-semibold"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}

        {/* MFA */}
        {step === "mfa" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder={useBackup ? "Backup Code" : "6-digit OTP"}
              className="w-full px-4 py-3 border rounded bg-blue-50 text-center text-xl"
              value={useBackup ? backupCode : otp}
              onChange={(e) =>
                useBackup
                  ? setBackupCode(e.target.value)
                  : setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />

            <button
              onClick={() => {
                setUseBackup(!useBackup);
                setOtp("");
                setBackupCode("");
              }}
              className="text-sm text-blue-600 underline w-full text-center"
            >
              {useBackup ? "Use OTP instead" : "Use backup code"}
            </button>

            {error && (
              <p className="text-red-600 text-sm text-center">{error}</p>
            )}

            <button
              onClick={handleMfaVerify}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded font-semibold"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

