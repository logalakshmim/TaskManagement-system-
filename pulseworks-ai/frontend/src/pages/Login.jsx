import { useState } from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Login() {

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  const { login } = useAuth();

  const go = useNavigate();

  async function submit(e) {

    e.preventDefault();

    setError("");

    setBusy(true);

    try {

      await login(form);

      void go("/dashboard");

    } catch (error_) {

      setError(
        error_.response?.data?.message ||
        "Login failed"
      );

    } finally {

      setBusy(false);

    }

  }

  return (

    <div className="auth">

      <div className="auth-art">

        <h1>
          PulseWorks<span> AI</span>
        </h1>

        <h2>
          Great work happens
          <br />
          when teams move in sync.
        </h2>

        <p>
          Your team's work, conversations and momentum —
          all in one place.
        </p>

      </div>

      <form
        className="auth-box"
        onSubmit={submit}
      >

        <h2>Welcome back</h2>

        <p>Sign in to your workspace.</p>

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        <label>
          <span>Email</span>

          <input
            type="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
          />

        </label>

        <label>
          <span>Password</span>

          <input
            type="password"
            required
            value={form.password}
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value
              })
            }
          />

        </label>

        <button
          type="submit"
          className="primary"
          disabled={busy}
        >

          {busy ? "Signing in..." : "Sign in"}

        </button>

        <p>
          New here?{" "}
          <Link to="/register">
            Create an account
          </Link>
        </p>

      </form>

    </div>

  );

}