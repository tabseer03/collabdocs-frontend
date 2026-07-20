import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Box, CircularProgress, Typography } from "@mui/material";

import MainLayout from "../components/layout/MainLayout";
import { getDocument } from "../api/documentApi";

function Editor() {
    const { id } = useParams();

    const {
        data: document,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["document", id],
        queryFn: () => getDocument(id),
    });

    if (isLoading) return <CircularProgress />;

    if (error) return <Typography>Error loading document</Typography>;

    return (
        <MainLayout>
            <Box>
                <Typography variant="h4">{document.title}</Typography>

                <Typography sx={{ mt: 3 }}>{document.content || "Empty document"}</Typography>
            </Box>
        </MainLayout>
    );
}

export default Editor;
