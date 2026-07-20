import { AppBar, Box, Toolbar, Typography } from "@mui/material";

function MainLayout({ children }) {
    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6">CollabDocs</Typography>
                </Toolbar>
            </AppBar>

            <Box sx={{ p: 3 }}>{children}</Box>
        </>
    );
}

export default MainLayout;
