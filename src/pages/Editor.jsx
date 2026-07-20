import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, TextField, Typography } from "@mui/material";

import MainLayout from "../components/layout/MainLayout";
import { getDocument, updateDocument } from "../api/documentApi";

function Editor() {
    const { id } = useParams();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const {
        data: document,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["document", id],
        queryFn: () => getDocument(id),
    });

    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => updateDocument(id, data),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["document", id],
            });
        },
    });

    useEffect(() => {
        if (document) {
            setTitle(document.title);
            setContent(document.content);
        }
    }, [document]);

    if (isLoading) {
        return (
            <MainLayout>
                <CircularProgress />
            </MainLayout>
        );
    }

    if (error) {
        return (
            <MainLayout>
                <Typography>Error loading document</Typography>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <Box sx={{ maxWidth: 900, mx: "auto" }}>
                <TextField
                    fullWidth
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={{ mb: 3 }}
                />

                <TextField
                    fullWidth
                    label="Content"
                    multiline
                    minRows={20}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    sx={{ mb: 3 }}
                />

                <Button
                    variant="contained"
                    onClick={() =>
                        updateMutation.mutate({
                            id,
                            data: {
                                title,
                                content,
                            },
                        })
                    }
                    disabled={updateMutation.isPending}
                >
                    {updateMutation.isPending ? "Saving..." : "Save"}
                </Button>
            </Box>
        </MainLayout>
    );
}

export default Editor;
