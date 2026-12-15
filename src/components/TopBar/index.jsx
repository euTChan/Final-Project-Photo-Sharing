import React, { useRef, useState } from "react";
import { AppBar, Toolbar, Typography, Button, Box, Snackbar } from "@mui/material";
import { API_BASE, getAuthHeaders } from "../../lib/fetchModelData";

function TopBar({ currentUser, onLogout, onPhotoUploaded }) {
  const fileInputRef = useRef(null);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  const handleLogoutClick = async () => {
    try {
      await fetch(`${API_BASE}/api/admin/logout`, {
        method: "POST",
        headers: getAuthHeaders(true),
      });
    } catch (e) {
      // Bỏ qua lỗi mạng khi logout
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      onLogout();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("uploadedphoto", file);

    try {
      const res = await fetch(`${API_BASE}/api/photo/photos/new`, {
        method: "POST",
        headers: getAuthHeaders(false), // Không set Content-Type để browser tự thêm boundary
        body: formData,
      });

      if (!res.ok) {
        const msg = await res.text();
        setSnackbarMsg(`Lỗi tải ảnh: ${msg}`);
        return;
      }

      setSnackbarMsg("Tải ảnh lên thành công!");
      if (onPhotoUploaded) onPhotoUploaded();
    } catch (err) {
      setSnackbarMsg("Không thể kết nối tới máy chủ để tải ảnh.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <AppBar position="static">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6">Photo Sharing App</Typography>

        {currentUser ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="body1">Hi {currentUser.first_name}</Typography>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <Button
              variant="contained"
              color="secondary"
              onClick={() => fileInputRef.current.click()}
            >
              Add Photo
            </Button>

            <Button variant="outlined" color="inherit" onClick={handleLogoutClick}>
              Logout
            </Button>
          </Box>
        ) : (
          <Typography variant="body1">Please Login</Typography>
        )}
      </Toolbar>

      <Snackbar
        open={Boolean(snackbarMsg)}
        autoHideDuration={3000}
        onClose={() => setSnackbarMsg("")}
        message={snackbarMsg}
      />
    </AppBar>
  );
}

export default TopBar;