import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import CloudOffOutlinedIcon from "@mui/icons-material/CloudOffOutlined";
import SyncOutlinedIcon from "@mui/icons-material/SyncOutlined";

import { useAuth } from "../../contexts/AuthContext";

function MainLayout({ children, saveStatus }) {
    const { user, logout } = useAuth();
    const getSaveStatus = () => {
        if (!saveStatus) return null;

        if (saveStatus.startsWith("Saving")) {
            return {
                icon: <SyncOutlinedIcon fontSize="small" />,
                text: "Saving...",
            };
        }

        if (saveStatus.startsWith("Unsaved")) {
            return {
                icon: <CloudOffOutlinedIcon fontSize="small" />,
                text: "Unsaved changes",
            };
        }

        return {
            icon: <CloudDoneOutlinedIcon fontSize="small" />,
            text: saveStatus,
        };
    };

    const status = getSaveStatus();

    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h5" sx={{ mr: 4 }}>
                        CollabDocs
                    </Typography>

                    <Box sx={{ flexGrow: 1 }} />

                    {status && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.75,
                                mr: 3,
                                opacity: 0.9,
                                "& .saving-icon": {
                                    animation: saveStatus?.startsWith("Saving")
                                        ? "spin 1s linear infinite"
                                        : "none",
                                },
                                "@keyframes spin": {
                                    from: {
                                        transform: "rotate(0deg)",
                                    },
                                    to: {
                                        transform: "rotate(360deg)",
                                    },
                                },
                            }}
                        >
                            <Box className={saveStatus?.startsWith("Saving") ? "saving-icon" : ""}>
                                {status.icon}
                            </Box>

                            <Typography variant="body2">{status.text}</Typography>
                        </Box>
                    )}

                    <Button color="inherit">LOGOUT</Button>
                </Toolbar>
            </AppBar>

            <Box sx={{ p: 4 }}>{children}</Box>
        </>
    );
}

export default MainLayout;
