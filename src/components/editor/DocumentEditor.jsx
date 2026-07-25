import React, { useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useCollaboration } from "../hooks/useCollaboration";

// Material UI Icons
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import StrikethroughSIcon from "@mui/icons-material/StrikethroughS";
import UndoIcon from "@mui/icons-material/Undo";
import RedoIcon from "@mui/icons-material/Redo";
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import CloudOffOutlinedIcon from "@mui/icons-material/CloudOffOutlined";

const MenuBar = ({ editor }) => {
    if (!editor) {
        return null;
    }

    return (
        <div className="toolbar" style={styles.toolbar}>
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={!editor.can().chain().focus().toggleBold().run()}
                className={editor.isActive("bold") ? "is-active" : ""}
                style={styles.button}
            >
                <FormatBoldIcon fontSize="small" />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={!editor.can().chain().focus().toggleItalic().run()}
                className={editor.isActive("italic") ? "is-active" : ""}
                style={styles.button}
            >
                <FormatItalicIcon fontSize="small" />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                disabled={!editor.can().chain().focus().toggleUnderline().run()}
                className={editor.isActive("underline") ? "is-active" : ""}
                style={styles.button}
            >
                <FormatUnderlinedIcon fontSize="small" />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleStrike().run()}
                disabled={!editor.can().chain().focus().toggleStrike().run()}
                className={editor.isActive("strike") ? "is-active" : ""}
                style={styles.button}
            >
                <StrikethroughSIcon fontSize="small" />
            </button>

            <div style={styles.divider}></div>

            <button
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().chain().focus().undo().run()}
                style={styles.button}
            >
                <UndoIcon fontSize="small" />
            </button>
            <button
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().chain().focus().redo().run()}
                style={styles.button}
            >
                <RedoIcon fontSize="small" />
            </button>
        </div>
    );
};

const Editor = ({ documentId }) => {
    const { isConnected, insertCharacter, deleteCharacter } = useCollaboration(documentId);

    // To map Tiptap positions to our custom RGA nodes
    const nodeMapRef = useRef(["HEAD"]);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                history: true,
            }),
            Underline,
        ],
        content: "",
        onUpdate: ({ editor, transaction }) => {
            // Intercept document changes to dispatch our custom CRDT operations
            transaction.steps.forEach((step) => {
                if (step.slice) {
                    const content = step.slice.content.textBetween(0, step.slice.content.size);
                    const position = step.from;

                    if (content) {
                        // Handle Insertions
                        const originId = nodeMapRef.current[position] || "HEAD";
                        for (let i = 0; i < content.length; i++) {
                            const char = content[i];
                            const newNodeId = insertCharacter(char, originId);
                            // Keep local map updated with new RGA Node IDs
                            nodeMapRef.current.splice(position + i + 1, 0, newNodeId);
                        }
                    } else {
                        // Handle Deletions
                        const deleteCount = step.to - step.from;
                        for (let i = 0; i < deleteCount; i++) {
                            const nodeIdToDelete = nodeMapRef.current[position + 1];
                            if (nodeIdToDelete) {
                                deleteCharacter(nodeIdToDelete);
                                nodeMapRef.current.splice(position + 1, 1);
                            }
                        }
                    }
                }
            });
        },
    });

    return (
        <div style={styles.editorWrapper}>
            <div style={styles.header}>
                <h3 style={styles.title}>CollabDocs Editor</h3>
                <div style={{ ...styles.status, color: isConnected ? "#4caf50" : "#f44336" }}>
                    {isConnected ? (
                        <>
                            <CloudDoneOutlinedIcon fontSize="small" style={styles.statusIcon} />{" "}
                            Connected
                        </>
                    ) : (
                        <>
                            <CloudOffOutlinedIcon fontSize="small" style={styles.statusIcon} />{" "}
                            Offline
                        </>
                    )}
                </div>
            </div>

            <div style={styles.editorContainer}>
                <MenuBar editor={editor} />
                <div style={styles.contentArea}>
                    <EditorContent editor={editor} />
                </div>
            </div>
        </div>
    );
};

// Basic inline styling for structure
const styles = {
    editorWrapper: {
        maxWidth: "800px",
        margin: "2rem auto",
        fontFamily: "sans-serif",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "1rem",
    },
    title: {
        margin: 0,
        color: "#333",
    },
    status: {
        display: "flex",
        alignItems: "center",
        fontSize: "0.9rem",
        fontWeight: "500",
    },
    statusIcon: {
        marginRight: "4px",
    },
    editorContainer: {
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        overflow: "hidden",
        boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
    },
    toolbar: {
        display: "flex",
        padding: "0.5rem",
        backgroundColor: "#f5f5f5",
        borderBottom: "1px solid #e0e0e0",
        gap: "0.25rem",
    },
    button: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        border: "none",
        padding: "0.4rem",
        cursor: "pointer",
        borderRadius: "4px",
        color: "#555",
        transition: "background-color 0.2s",
    },
    divider: {
        width: "1px",
        backgroundColor: "#ccc",
        margin: "0 0.25rem",
    },
    contentArea: {
        padding: "1rem",
        minHeight: "300px",
        backgroundColor: "#fff",
        outline: "none",
    },
};

export default Editor;
