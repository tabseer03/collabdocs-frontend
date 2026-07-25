import { useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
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
    const [shareOpen, setShareOpen] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState([]);

    const saveTimeout = useRef(null);
    const initialized = useRef(false);
    const applyingRemoteUpdate = useRef(false);

    // RGA CRDT State
    const logicalClock = useRef(0);
    const rgaNodeMap = useRef(["HEAD"]); // Maps text indices to CRDT Node IDs

    const { data: currentUser } = useQuery({
        queryKey: ["currentUser"],
        queryFn: getCurrentUser,
    });

    const editor = useEditor({
        extensions: [StarterKit, Underline, CursorExtension],
        content: "",
        immediatelyRender: false,

        onUpdate: ({ editor, transaction }) => {
            if (applyingRemoteUpdate.current || !currentUser) return;

            const html = editor.getHTML();
            setContent(html);

            const siteId = currentUser.username;

            // Process Tiptap transaction steps into CRDT operations
            transaction.steps.forEach((step) => {
                if (step.slice) {
                    const position = step.from;
                    const deleteCount = step.to - step.from;

                    // 1. Handle Deletions
                    if (deleteCount > 0) {
                        for (let i = 0; i < deleteCount; i++) {
                            const nodeIdToDelete = rgaNodeMap.current[position + 1];
                            if (nodeIdToDelete) {
                                logicalClock.current += 1;
                                sendEdit({
                                    documentId: id,
                                    type: "DELETE",
                                    nodeId: nodeIdToDelete,
                                    originId: null,
                                    value: "",
                                    timestamp: logicalClock.current,
                                    siteId: siteId,
                                });
                                // Remove from local node map
                                rgaNodeMap.current.splice(position + 1, 1);
                            }
                        }
                    }

                    // 2. Handle Insertions
                    // Note: textBetween extracts plain text. For rich text CRDT,
                    // this requires a deeper ProseMirror JSON schema mapping.
                    const insertedText = step.slice.content.textBetween(0, step.slice.content.size);
                    if (insertedText) {
                        let originId = rgaNodeMap.current[position] || "HEAD";

                        for (let i = 0; i < insertedText.length; i++) {
                            logicalClock.current += 1;
                            const newNodeId = `${siteId}:${logicalClock.current}`;

                            sendEdit({
                                documentId: id,
                                type: "INSERT",
                                nodeId: newNodeId,
                                originId: originId,
                                value: insertedText[i],
                                timestamp: logicalClock.current,
                                siteId: siteId,
                            });

                            // Update local node map and shift origin for subsequent characters
                            rgaNodeMap.current.splice(position + i + 1, 0, newNodeId);
                            originId = newNodeId;
                        }
                    }
                }
            });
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
        if (!document || document.permission === "VIEWER") return;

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
                onError: () => setSaveStatus("Save failed"),
            }
        );
    };

    // WebSocket Subscriptions
    useEffect(() => {
        if (!editor || !currentUser) return;

        let documentSubscription;
        let presenceSubscription;
        let cursorSubscription;

        connectWebSocket(() => {
            documentSubscription = subscribeToDocument(id, (message) => {
                // Ignore our own CRDT reflections
                if (message.siteId === currentUser.username) return;

                applyingRemoteUpdate.current = true;

                // Sync logical clock
                logicalClock.current = Math.max(logicalClock.current, message.timestamp) + 1;

                if (message.type === "INSERT") {
                    const originIndex = rgaNodeMap.current.indexOf(message.originId);
                    if (originIndex !== -1) {
                        rgaNodeMap.current.splice(originIndex + 1, 0, message.nodeId);
                        editor.commands.insertContentAt(originIndex, message.value);
                    }
                } else if (message.type === "DELETE") {
                    const nodeIndex = rgaNodeMap.current.indexOf(message.nodeId);
                    if (nodeIndex !== -1) {
                        rgaNodeMap.current.splice(nodeIndex, 1);
                        // ProseMirror indices are 1-based internally relative to the node,
                        // but insertContentAt uses 0-based relative positions.
                        editor.commands.deleteRange({ from: nodeIndex - 1, to: nodeIndex });
                    }
                }

                // Yield to event loop to allow Tiptap to settle before releasing the lock
                setTimeout(() => {
                    applyingRemoteUpdate.current = false;
                }, 10);
            });

            presenceSubscription = subscribeToPresence(id, (message) => {
                setOnlineUsers(message.users);
            });

            cursorSubscription = subscribeToCursor(id, (message) => {
                if (message.username === currentUser.username) return;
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

    // Initial Data Load
    useEffect(() => {
        if (!document || !editor || initialized.current) return;

        setTitle(document.title);
        const initialText = document.content || "";
        setContent(initialText);
        editor.commands.setContent(initialText, false);

        // Map initial content to baseline nodes
        rgaNodeMap.current = ["HEAD"];
        for (let i = 0; i < initialText.length; i++) {
            rgaNodeMap.current.push(`SERVER:INIT:${i}`);
        }

        initialized.current = true;
    }, [document, editor]);

    // Permissions
    useEffect(() => {
        if (!editor || !document) return;
        editor.setEditable(document.permission !== "VIEWER");
    }, [editor, document]);

    // Auto-Save Trigger
    useEffect(() => {
        if (!document || !initialized.current || document.permission === "VIEWER") return;

        setSaveStatus((prev) => (prev.startsWith("Unsaved") ? prev : "Unsaved changes"));
        clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(() => {
            autoSave();
        }, 2000);

        return () => clearTimeout(saveTimeout.current);
    }, [title, content, document]);

    // Cursor Tracking
    useEffect(() => {
        if (!editor || !currentUser) return;

        const handleSelectionUpdate = () => {
            const client = getClient();
            if (!client || !client.connected) return;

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
                    <Button variant="outlined" onClick={() => setShareOpen(true)} sx={{ mb: 2 }}>
                        Share
                    </Button>
                )}

                <TextField
                    fullWidth
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={{ mb: 3 }}
                    disabled={document.permission === "VIEWER"}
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
