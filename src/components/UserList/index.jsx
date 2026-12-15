import React, { useEffect, useState } from "react";
import { List, ListItemButton, ListItemText, Divider, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserList({ currentUser }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      setUsers([]);
      return;
    }
    fetchModel("/api/user/list")
      .then((data) => setUsers(data))
      .catch((err) => console.error("Lỗi tải danh sách user:", err));
  }, [currentUser]);

  if (!currentUser) {
    return (
      <Typography variant="body2" sx={{ p: 2, color: "text.secondary" }}>
        Vui lòng đăng nhập để xem danh sách người dùng.
      </Typography>
    );
  }

  return (
    <List component="nav">
      {users.map((u) => (
        <React.Fragment key={u._id}>
          <ListItemButton component={Link} to={`/users/${u._id}`}>
            <ListItemText primary={`${u.first_name} ${u.last_name}`} />
          </ListItemButton>
          <Divider />
        </React.Fragment>
      ))}
    </List>
  );
}

export default UserList;