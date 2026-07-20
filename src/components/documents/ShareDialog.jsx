import { useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getPermissions, removePermission, updatePermission } from "../../api/documentApi.js";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

function ShareDialog({ open, documentId, onClose, onShare }) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("EDITOR");

    const queryClient = useQueryClient();

    const { data: permissions = [] } = useQuery({
        queryKey: ["permissions", documentId],
        queryFn: () => getPermissions(documentId),
        enabled: open,
    });
    const updateMutation = useMutation({
        mutationFn: ({ userId, role }) => updatePermission(documentId, userId, role),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["permissions", documentId],
            });
        },
    });

    const removeMutation = useMutation({
        mutationFn: (userId) => removePermission(documentId, userId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["permissions", documentId],
            });
        },
    });

    const handleShare = () => {
        onShare({
            email,
            role,
        });

        setEmail("");
        setRole("EDITOR");
    };
    const sortedPermissions = [...permissions].sort((a, b) => {
        if (a.role === "OWNER") return -1;
        if (b.role === "OWNER") return 1;
        return a.username.localeCompare(b.username);
    });

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Share Document</DialogTitle>

            <DialogContent>
                <TextField
                    fullWidth
                    label="User Email"
                    margin="normal"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <FormControl fullWidth margin="normal">
                    <InputLabel>Permission</InputLabel>

                    <Select
                        value={role}
                        label="Permission"
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <MenuItem value="VIEWER">Viewer</MenuItem>
                        <MenuItem value="EDITOR">Editor</MenuItem>
                    </Select>
                </FormControl>
                <Button variant="contained" fullWidth sx={{ mt: 2 }} onClick={handleShare}>
                    Share
                </Button>
                <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
                    People with access ({permissions.length})
                </Typography>
                <Box>
                    {sortedPermissions.map((p) => (
                        <Box
                            key={p.userId}
                            display="flex"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{
                                py: 2,
                                borderBottom: "1px solid #eee",
                            }}
                        >
                            <Box display="flex" alignItems="center" gap={2} flex={1}>
                                <Avatar>{p.username.charAt(0).toUpperCase()}</Avatar>

                                <Box>
                                    <Typography fontWeight={600}>{p.username}</Typography>

                                    <Typography variant="body2" color="text.secondary">
                                        {p.email}
                                    </Typography>
                                </Box>
                            </Box>

                            {p.role === "OWNER" ? (
                                <Chip label="Owner" color="primary" size="small" />
                            ) : (
                                <Box display="flex" gap={1}>
                                    <Select
                                        size="small"
                                        value={p.role}
                                        onChange={(e) =>
                                            updateMutation.mutate({
                                                userId: p.userId,
                                                role: e.target.value,
                                            })
                                        }
                                    >
                                        <MenuItem value="EDITOR">Editor</MenuItem>

                                        <MenuItem value="VIEWER">Viewer</MenuItem>
                                    </Select>

                                    <IconButton
                                        color="error"
                                        onClick={() => removeMutation.mutate(p.userId)}
                                    >
                                        <DeleteOutlinedIcon />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>
                    ))}
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
}

export default ShareDialog;
