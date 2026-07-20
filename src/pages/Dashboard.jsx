import { Button, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";

import MainLayout from "../components/layout/MainLayout";
import DocumentList from "../components/documents/DocumentList";
import { getDocuments } from "../api/documentApi";

function Dashboard() {
    const {
        data: documents = [],
        isLoading,
        error,
    } = useQuery({
        queryKey: ["documents"],
        queryFn: getDocuments,
    });

    if (isLoading) return <h2>Loading...</h2>;

    if (error) return <h2>Error loading documents</h2>;

    return (
        <MainLayout>
            <Typography variant="h4" gutterBottom>
                My Documents
            </Typography>

            <Button variant="contained" sx={{ mb: 4 }}>
                New Document
            </Button>

            <DocumentList documents={documents} onOpen={(id) => console.log(id)} />
        </MainLayout>
    );
}

export default Dashboard;
