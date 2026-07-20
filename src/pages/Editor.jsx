import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Box, CircularProgress, TextField, Typography } from "@mui/material";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import MainLayout from "../components/layout/MainLayout";
import RichTextEditor from "../components/editor/RichTextEditor";
import { getDocument, updateDocument } from "../api/documentApi";
import EditorToolbar from "../components/editor/EditorToolbar.jsx";

function Editor() {
    const { id } = useParams();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [saveStatus, setSaveStatus] = useState("Saved");
    const saveTimeout = useRef(null);
    const initialized = useRef(false);
    const editor = useEditor({
        extensions: [StarterKit, Underline],

        content: "",

        immediatelyRender: false,

        onUpdate: ({ editor }) => {
            setContent(editor.getHTML());
        },

        editorProps: {
            attributes: {
                class: "ProseMirror",
                style: `
                min-height:500px;
                border:1px solid #ddd;
                border-radius:8px;
                padding:16px;
                outline:none;
            `,
            },
        },
    });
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
    });

    const autoSave = () => {
        if (!document) return;

        setSaveStatus("Saving...");

        updateMutation.mutate(
            {
                id,
                data: {
                    title,
                    content,
                },
            },
            {
                onSuccess: () => {
                    setSaveStatus(
                        `Saved at ${new Date().toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}`
                    );
                },
                onError: () => {
                    setSaveStatus("Save failed");
                },
            }
        );
    };

    useEffect(() => {
        if (!document || !editor) return;

        if (title === document.title && content === (document.content || "")) {
            initialized.current = true;
            return;
        }

        setTitle(document.title);
        setContent(document.content || "");

        editor.commands.setContent(document.content || "", false);

        initialized.current = true;
    }, [document, editor]);

    useEffect(() => {
        if (!document || !initialized.current) return;

        setSaveStatus((prev) => (prev.startsWith("Unsaved") ? prev : "Unsaved changes"));

        clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(() => {
            autoSave();
        }, 2000);

        return () => clearTimeout(saveTimeout.current);
    }, [title, content, document]);

    if (isLoading) {
        return (
            <MainLayout saveStatus={saveStatus}>
                <Box display="flex" justifyContent="center" alignItems="center" mt={5}>
                    <CircularProgress />
                </Box>
            </MainLayout>
        );
    }

    if (error) {
        return (
            <MainLayout saveStatus={saveStatus}>
                <Typography color="error">Error loading document</Typography>
            </MainLayout>
        );
    }

    return (
        <MainLayout saveStatus={saveStatus}>
            <Box
                sx={{
                    mb: 3,
                    "& input": {
                        fontSize: "2rem",
                        fontWeight: 600,
                    },
                }}
            >
                <EditorToolbar editor={editor} />
                <TextField
                    fullWidth
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={{ mb: 3 }}
                />

                <RichTextEditor editor={editor} />
            </Box>
        </MainLayout>
    );
}

export default Editor;
