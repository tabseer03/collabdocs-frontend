import { useState } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from "@mui/material";

function ShareDialog({ open, onClose, onShare }) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("EDITOR");

    const handleShare = () => {
        onShare({
            email,
            role,
        });

        setEmail("");
        setRole("EDITOR");
    };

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
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>

                <Button variant="contained" onClick={handleShare}>
                    Share
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ShareDialog;
