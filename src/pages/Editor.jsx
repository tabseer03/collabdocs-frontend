import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
    Avatar,
    AvatarGroup,
    Box,
    Button,
    CircularProgress,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import MainLayout from "../components/layout/MainLayout";
import RichTextEditor from "../components/editor/RichTextEditor";
import { getDocument, shareDocument, updateDocument } from "../api/documentApi";
import EditorToolbar from "../components/editor/EditorToolbar.jsx";
import {
    connectWebSocket,
    getClient,
    joinDocument,
    leaveDocument,
    sendCursor,
    sendEdit,
    subscribeToCursor,
    subscribeToDocument,
    subscribeToPresence,
} from "../services/websocketservice";
import ShareDialog from "../components/documents/ShareDialog.jsx";
import { getCurrentUser } from "../api/authApi.js";
import { cursorPluginKey } from "../editor/CursorPlugin";
import { CursorExtension } from "../editor/CursorExtension.js";

function Editor() {
    const { id } = useParams();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [saveStatus, setSaveStatus] = useState("Saved");
    const saveTimeout = useRef(null);
    const initialized = useRef(false);
    const [shareOpen, setShareOpen] = useState(false);
    const wsTimeout = useRef(null);
    const applyingRemoteUpdate = useRef(false);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const { data: currentUser } = useQuery({
        queryKey: ["currentUser"],
        queryFn: getCurrentUser,
    });

    const editor = useEditor({
        extensions: [StarterKit, Underline, CursorExtension],

        content: "",
        immediatelyRender: false,

        onUpdate: ({ editor }) => {
            if (applyingRemoteUpdate.current) {
                return;
            }

            const html = editor.getHTML();

            setContent(html);

            clearTimeout(wsTimeout.current);

            wsTimeout.current = setTimeout(() => {
                sendEdit({
                    documentId: id,
                    content: html,
                    version: 1,
                });
            }, 150);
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

    useEffect(() => {
        if (!editor) return;

        console.log(editor.state.plugins);
    }, [editor]);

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

    const shareMutation = useMutation({
        mutationFn: (data) => shareDocument(id, data),

        onSuccess: () => {
            alert("Document shared successfully");
            setShareOpen(false);
        },

        onError: () => {
            alert("Failed to share document");
        },
    });

    const handleShare = (data) => {
        shareMutation.mutate(data);
    };

    const autoSave = () => {
        if (!document) return;

        if (document.permission === "VIEWER") {
            return;
        }

        setSaveStatus("Saving...");

        updateMutation.mutate(
            {
                id,
                data: {
                    title,
                    content: editor.getHTML(),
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
        if (!editor || !currentUser) return;

        let documentSubscription;
        let presenceSubscription;
        let cursorSubscription;
        console.log("EDITOR EFFECT RUNNING");
        connectWebSocket(() => {
            documentSubscription = subscribeToDocument(id, (message) => {
                if (message.content === editor.getHTML()) {
                    return;
                }

                const { from, to } = editor.state.selection;

                applyingRemoteUpdate.current = true;

                editor.commands.setContent(message.content);

                editor.commands.setTextSelection({
                    from: Math.min(from, editor.state.doc.content.size),
                    to: Math.min(to, editor.state.doc.content.size),
                });

                setContent(message.content);

                applyingRemoteUpdate.current = false;
            });

            presenceSubscription = subscribeToPresence(id, (message) => {
                setOnlineUsers(message.users);
            });

            cursorSubscription = subscribeToCursor(id, (message) => {
                if (message.username === currentUser.username) {
                    return;
                }

                editor.view.dispatch(editor.state.tr.setMeta(cursorPluginKey, message));
            });

            joinDocument(id, currentUser.username);
        });

        return () => {
            leaveDocument(id, currentUser.username);

            presenceSubscription?.unsubscribe();
            documentSubscription?.unsubscribe();
            cursorSubscription?.unsubscribe();
        };
    }, [id, editor, currentUser]);

    useEffect(() => {
        if (!document || !editor || initialized.current) {
            return;
        }

        setTitle(document.title);
        setContent(document.content || "");

        editor.commands.setContent(document.content || "", false);

        initialized.current = true;
    }, [document, editor]);

    useEffect(() => {
        if (!editor || !document) return;

        editor.setEditable(document.permission !== "VIEWER");
    }, [editor, document]);

    useEffect(() => {
        if (!document || !initialized.current) return;

        if (document.permission === "VIEWER") {
            return;
        }

        setSaveStatus((prev) => (prev.startsWith("Unsaved") ? prev : "Unsaved changes"));

        clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(() => {
            autoSave();
        }, 2000);

        return () => clearTimeout(saveTimeout.current);
    }, [title, content, document]);

    useEffect(() => {
        if (!editor || !currentUser) return;

        const handleSelectionUpdate = () => {
            const client = getClient();

            if (!client || !client.connected) {
                return;
            }

            const { from, to } = editor.state.selection;

            sendCursor({
                documentId: id,
                username: currentUser.username,
                from,
                to,
            });
        };

        editor.on("selectionUpdate", handleSelectionUpdate);

        return () => {
            editor.off("selectionUpdate", handleSelectionUpdate);
        };
    }, [editor, id, currentUser]);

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
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <AvatarGroup max={4}>
                        {onlineUsers.map((username) => (
                            <Tooltip key={username} title={username}>
                                <Avatar>{username.charAt(0).toUpperCase()}</Avatar>
                            </Tooltip>
                        ))}
                    </AvatarGroup>

                    <Typography variant="body2" color="text.secondary">
                        {onlineUsers.length} online
                    </Typography>
                </Box>
                <EditorToolbar editor={editor} />
                {document.permission === "OWNER" && (
                    <Button variant="outlined" onClick={() => setShareOpen(true)}>
                        Share
                    </Button>
                )}
                <TextField
                    fullWidth
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={{ mb: 3 }}
                />

                <RichTextEditor editor={editor} />
            </Box>
            <ShareDialog
                open={shareOpen}
                documentId={id}
                onClose={() => setShareOpen(false)}
                onShare={handleShare}
            />
        </MainLayout>
    );
}

export default Editor;
