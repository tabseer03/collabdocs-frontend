import { Button, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import MainLayout from "../components/layout/MainLayout";
import DocumentList from "../components/documents/DocumentList";
import { useNavigate } from "react-router-dom";
import { createDocument, getDocuments } from "../api/documentApi";

function Dashboard() {
    const {
        data: documents = [],
        isLoading,
        error,
    } = useQuery({
        queryKey: ["documents"],
        queryFn: getDocuments,
    });

    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const createMutation = useMutation({
        mutationFn: createDocument,

        onSuccess: (document) => {
            queryClient.invalidateQueries({
                queryKey: ["documents"],
            });

            navigate(`/documents/${document.id}`);
        },
    });

    if (isLoading) return <h2>Loading...</h2>;

    if (error) return <h2>Error loading documents</h2>;

    return (
        <MainLayout>
            <Typography variant="h4" gutterBottom>
                My Documents
            </Typography>

            <Button
                variant="contained"
                sx={{ mb: 4 }}
                onClick={() => createMutation.mutate("Untitled Document")}
                disabled={createMutation.isPending}
            >
                {createMutation.isPending ? "Creating..." : "New Document"}
            </Button>

            <DocumentList documents={documents} onOpen={(id) => navigate(`/documents/${id}`)} />
        </MainLayout>
    );
}

export default Dashboard;
