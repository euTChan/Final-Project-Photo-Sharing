import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Paper,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { API_BASE } from "../../lib/fetchModelData";

function LoginRegister({ onLoginSuccess }) {
  // State Đăng nhập
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // State Đăng ký
  const [regData, setRegData] = useState({
    login_name: "",
    password: "",
    confirmPassword: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login_name: loginName,
          password: loginPassword,
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        setLoginError(msg || "Đăng nhập thất bại.");
        return;
      }

      const data = await res.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data));
      onLoginSuccess(data);
    } catch (err) {
      setLoginError("Không thể kết nối tới máy chủ.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (regData.password !== regData.confirmPassword) {
      setRegError("Mật khẩu nhập lại không khớp.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login_name: regData.login_name,
          password: regData.password,
          first_name: regData.first_name,
          last_name: regData.last_name,
          location: regData.location,
          description: regData.description,
          occupation: regData.occupation,
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        setRegError(msg || "Đăng ký thất bại.");
        return;
      }

      setRegSuccess("Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.");
      setRegData({
        login_name: "",
        password: "",
        confirmPassword: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });
    } catch (err) {
      setRegError("Không thể kết nối tới máy chủ.");
    }
  };

  return (
    <Box sx={{ maxWidth: 500, mx: "auto", mt: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Đăng nhập
        </Typography>
        {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
        <form onSubmit={handleLogin}>
          <TextField
            label="Login Name"
            fullWidth
            margin="normal"
            required
            value={loginName}
            onChange={(e) => setLoginName(e.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            required
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
            Login
          </Button>
        </form>
      </Paper>

      <Divider sx={{ my: 2 }} />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Đăng ký tài khoản mới
        </Typography>
        {regError && <Alert severity="error" sx={{ mb: 2 }}>{regError}</Alert>}
        {regSuccess && <Alert severity="success" sx={{ mb: 2 }}>{regSuccess}</Alert>}
        <form onSubmit={handleRegister}>
          <TextField
            label="Login Name *"
            fullWidth
            margin="dense"
            required
            value={regData.login_name}
            onChange={(e) => setRegData({ ...regData, login_name: e.target.value })}
          />
          <TextField
            label="Password *"
            type="password"
            fullWidth
            margin="dense"
            required
            value={regData.password}
            onChange={(e) => setRegData({ ...regData, password: e.target.value })}
          />
          <TextField
            label="Confirm Password *"
            type="password"
            fullWidth
            margin="dense"
            required
            value={regData.confirmPassword}
            onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
          />
          <TextField
            label="First Name *"
            fullWidth
            margin="dense"
            required
            value={regData.first_name}
            onChange={(e) => setRegData({ ...regData, first_name: e.target.value })}
          />
          <TextField
            label="Last Name *"
            fullWidth
            margin="dense"
            required
            value={regData.last_name}
            onChange={(e) => setRegData({ ...regData, last_name: e.target.value })}
          />
          <TextField
            label="Location"
            fullWidth
            margin="dense"
            value={regData.location}
            onChange={(e) => setRegData({ ...regData, location: e.target.value })}
          />
          <TextField
            label="Description"
            fullWidth
            margin="dense"
            value={regData.description}
            onChange={(e) => setRegData({ ...regData, description: e.target.value })}
          />
          <TextField
            label="Occupation"
            fullWidth
            margin="dense"
            value={regData.occupation}
            onChange={(e) => setRegData({ ...regData, occupation: e.target.value })}
          />
          <Button type="submit" variant="outlined" fullWidth sx={{ mt: 2 }}>
            Register Me
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default LoginRegister;