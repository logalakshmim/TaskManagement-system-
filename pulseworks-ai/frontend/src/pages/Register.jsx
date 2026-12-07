import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");

    try {
      await register(form);
      setSuccess("Account created. Please sign in.");
      setTimeout(() => navigate("/login"), 900);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Registration failed"
      );
    }
  }

  return (
    <div className="auth">
      <div className="auth-art">
        <h1>
          PulseWorks<span> AI</span>
        </h1>
        <h2>
          Make space for
          <br />
          great work.
        </h2>
        <p>
          Plan clearly. Collaborate openly.
          Deliver confidently.
        </p>
      </div>

      <form className="auth-box" onSubmit={submit}>
        <h2>Create account</h2>
        <p>Join your workspace.</p>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <label>
          <span>Full name</span>
          <input
            required
            minLength="3"
            value={form.name}
            onChange={(event) =>
              setForm({ ...form, name: event.target.value })
            }
          />
        </label>

        <label>
          <span>Email</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
          />
        </label>

        <label>
          <span>Password</span>
          <input
            type="password"
            minLength="8"
            required
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
          />
        </label>

        <button className="primary" type="submit">
          Create account
        </button>

        <p>
          Already registered? <Link to="/login">Sign in</Link>
        </p>

        <small>
          New accounts receive Member access. Admin access is assigned
          by an administrator.
        </small>
      </form>
    </div>
  );
}
