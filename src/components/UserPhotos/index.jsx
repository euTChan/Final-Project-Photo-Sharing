import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import fetchModel, { API_BASE, getAuthHeaders } from "../../lib/fetchModelData";

function UserPhotos({ currentUser, photoRefreshKey }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [commentInputs, setCommentInputs] = useState({});
  const [errorMsg, setErrorMsg] = useState("");

  const loadPhotos = useCallback(() => {
    if (!userId || !currentUser) return;
    fetchModel(`/api/photo/photosOfUser/${userId}`)
      .then((data) => setPhotos(data))
      .catch((err) => console.error("Lỗi tải ảnh:", err));
  }, [userId, currentUser]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos, photoRefreshKey]);

  const handleAddComment = async (photoId) => {
    const text = (commentInputs[photoId] || "").trim();
    if (!text) {
      setErrorMsg("Bình luận không được để trống.");
      return;
    }
    setErrorMsg("");

    try {
      const res = await fetch(`${API_BASE}/api/photo/commentsOfPhoto/${photoId}`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ comment: text }),
      });

      if (!res.ok) {
        const msg = await res.text();
        setErrorMsg(msg || "Không thể gửi bình luận.");
        return;
      }

      setCommentInputs((prev) => ({ ...prev, [photoId]: "" }));
      loadPhotos(); // Cập nhật lại giao diện ngay lập tức
    } catch (err) {
      setErrorMsg("Lỗi kết nối khi gửi bình luận.");
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm("Bạn có chắc muốn xóa ảnh này?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/photo/photos/${photoId}`, {
        method: "DELETE",
        headers: getAuthHeaders(true),
      });
      if (res.ok) loadPhotos();
    } catch (err) {
      console.error("Lỗi xóa ảnh:", err);
    }
  };

  const handleDeleteComment = async (photoId, commentId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/photo/commentsOfPhoto/${photoId}/${commentId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(true),
        }
      );
      if (res.ok) loadPhotos();
    } catch (err) {
      console.error("Lỗi xóa bình luận:", err);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

      {photos.length === 0 ? (
        <Typography>Người dùng này chưa có ảnh nào.</Typography>
      ) : (
        photos.map((photo) => (
          <Card key={photo._id} sx={{ mb: 4 }}>
            <CardMedia
              component="img"
              image={`${API_BASE}/images/${photo.file_name}`}
              alt={photo.file_name}
              sx={{ maxHeight: 500, objectFit: "contain", bgcolor: "#f5f5f5" }}
            />
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Đăng lúc: {new Date(photo.date_time).toLocaleString()}
                </Typography>

                {currentUser && currentUser._id === photo.user_id && (
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDeletePhoto(photo._id)}
                  >
                    Xóa ảnh
                  </Button>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" gutterBottom>
                Bình luận ({photo.comments?.length || 0})
              </Typography>

              {(photo.comments || []).map((c) => (
                <Box
                  key={c._id}
                  sx={{ mb: 1.5, p: 1, bgcolor: "#fafafa", borderRadius: 1 }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2">
                      <Link to={`/users/${c.user._id}`} style={{ fontWeight: "bold" }}>
                        {c.user.first_name} {c.user.last_name}
                      </Link>{" "}
                      <span style={{ color: "gray", fontSize: "0.8em" }}>
                        ({new Date(c.date_time).toLocaleString()})
                      </span>
                    </Typography>

                    {currentUser && currentUser._id === c.user._id && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleDeleteComment(photo._id, c._id)}
                      >
                        Xóa
                      </Button>
                    )}
                  </Box>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {c.comment}
                  </Typography>
                </Box>
              ))}

              {/* Ô thêm bình luận mới */}
              <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Viết bình luận..."
                  value={commentInputs[photo._id] || ""}
                  onChange={(e) =>
                    setCommentInputs({ ...commentInputs, [photo._id]: e.target.value })
                  }
                />
                <Button
                  variant="contained"
                  onClick={() => handleAddComment(photo._id)}
                >
                  Gửi
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserPhotos;