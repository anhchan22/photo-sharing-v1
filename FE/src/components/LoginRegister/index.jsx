import React, { useState } from "react";
import { Button, TextField, Typography } from "@mui/material";
import { sendRequest } from "../../lib/fetchModelData";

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
  const [isRegistering, setIsRegistering] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submitLogin(event) {
    event.preventDefault();
    setMessage("");
    try {
      const response = await sendRequest("/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login_name: form.login_name, password: form.password }),
      });
      const result = await response.json();
      onLogin(result.token, result.user);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setMessage("");
    if (form.password !== form.repeat_password) {
      setMessage("Mat khau nhap lai khong khop");
      return;
    }

    try {
      await sendRequest("/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setForm(emptyForm);
      setMessage("Dang ky thanh cong. Ban co the dang nhap.");
      setIsRegistering(false);
    } catch (error) {
      setMessage(error.message);
    }
  }

  const fields = [
    ["login_name", "Login name"],
    ["password", "Password"],
    ["repeat_password", "Repeat password"],
    ["first_name", "First name"],
    ["last_name", "Last name"],
    ["location", "Location"],
    ["description", "Description"],
    ["occupation", "Occupation"],
  ];

  return (
    <form onSubmit={isRegistering ? submitRegistration : submitLogin}>
      <Typography variant="h5" gutterBottom>{isRegistering ? "Register" : "Please Login"}</Typography>
      {(isRegistering ? fields : fields.slice(0, 2)).map(([name, label]) => {
        if (!isRegistering && name !== "login_name" && name !== "password") return null;
        return (
          <TextField
            key={name}
            name={name}
            label={label}
            type={name.includes("password") ? "password" : "text"}
            value={form[name]}
            onChange={updateField}
            required={isRegistering || name === "login_name" || name === "password"}
            fullWidth
            margin="dense"
          />
        );
      })}
      {message && <Typography role="status" color="primary" sx={{ my: 1 }}>{message}</Typography>}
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
