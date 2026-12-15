import React, { useState } from "react";
import { Button, Typography } from "@mui/material";
import { API_URL } from "../../lib/fetchModelData";

const emptyForm = {
  login_name: "",
  password: "",
  repeat_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLogin }) {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [messageColor, setMessageColor] = useState("error");
  const [isRegistering, setIsRegistering] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submitLogin(event) {
    event.preventDefault();
    setMessage("");
    setMessageColor("error");
    try {
      const response = await fetch(API_URL + "/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ login_name: form.login_name, password: form.password }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const result = await response.json();
      onLogin(result.token, result.user);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setMessage("");
    setMessageColor("error");
    if (form.password !== form.repeat_password) {
      setMessage("Mat khau nhap lai khong khop");
      return;
    }

    try {
      const response = await fetch(API_URL + "/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setForm(emptyForm);
      setMessage("Dang ky thanh cong. Ban co the dang nhap.");
      setMessageColor("success");
      setIsRegistering(false);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <form onSubmit={isRegistering ? submitRegistration : submitLogin}>
      <Typography variant="h5" gutterBottom>{isRegistering ? "Register" : "Please Login"}</Typography>
      <label>
        Login name: 
        <input name="login_name" value={form.login_name} onChange={updateField} required />
      </label>
      <br />

      <label>
        Password: 
        <input name="password" type="password" value={form.password} onChange={updateField} required />
      </label>
      <br />

      {isRegistering && (
        <>
          <label>
            Repeat password:
            <input name="repeat_password" type="password" value={form.repeat_password} onChange={updateField} required />
          </label>
          <br />

          <label>
            First name:
            <input name="first_name" value={form.first_name} onChange={updateField} required />
          </label>
          <br />

          <label>
            Last name:
            <input name="last_name" value={form.last_name} onChange={updateField} required />
          </label>
          <br />

          <label>
            Location:
            <input name="location" value={form.location} onChange={updateField} />
          </label>
          <br />

          <label>
            Description:
            <input name="description" value={form.description} onChange={updateField} />
          </label>
          <br />

          <label>
            Occupation:
            <input name="occupation" value={form.occupation} onChange={updateField} />
          </label>
          <br />
        </>
      )}
      {message && (
        <p
          role="status"
          style={{
            color: messageColor === "error" ? "red" : "green",
            margin: "8px 0",
          }}
        >
          {message}
        </p>
      )}
      <Button type="submit" variant="contained" sx={{ mt: 1 }}>
        {isRegistering ? "Register Me" : "Login"}
      </Button>
      <Button onClick={() => { setIsRegistering(!isRegistering); setMessage(""); }} sx={{ mt: 1, ml: 1 }}>
        {isRegistering ? "Back to login" : "Create account"}
      </Button>
    </form>
  );
}

export default LoginRegister;
