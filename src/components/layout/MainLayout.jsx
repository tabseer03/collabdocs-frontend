import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";

import { useAuth } from "../../contexts/AuthContext";

function MainLayout({ children }) {
    const { user, logout } = useAuth();

    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        CollabDocs
                    </Typography>

                    <Typography sx={{ mr: 3 }}>{user?.username}</Typography>

                    <Button color="inherit" onClick={logout}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Box sx={{ p: 4 }}>{children}</Box>
        </>
    );
}

export default MainLayout;
