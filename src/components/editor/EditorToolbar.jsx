import { Box, Divider, ToggleButton, ToggleButtonGroup } from "@mui/material";

import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import StrikethroughSIcon from "@mui/icons-material/StrikethroughS";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import CodeIcon from "@mui/icons-material/Code";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import UndoIcon from "@mui/icons-material/Undo";
import RedoIcon from "@mui/icons-material/Redo";

function EditorToolbar({ editor }) {
    if (!editor) return null;

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 2,
                p: 1,
                border: "1px solid #ddd",
                borderRadius: 2,
                bgcolor: "#fafafa",
                flexWrap: "wrap",
            }}
        >
            <ToggleButtonGroup size="small">
                <ToggleButton
                    value="bold"
                    selected={editor.isActive("bold")}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                >
                    <FormatBoldIcon />
                </ToggleButton>

                <ToggleButton
                    value="italic"
                    selected={editor.isActive("italic")}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                    <FormatItalicIcon />
                </ToggleButton>

                <ToggleButton
                    value="underline"
                    selected={editor.isActive("underline")}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                >
                    <FormatUnderlinedIcon />
                </ToggleButton>

                <ToggleButton
                    value="strike"
                    selected={editor.isActive("strike")}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                >
                    <StrikethroughSIcon />
                </ToggleButton>
            </ToggleButtonGroup>

            <Divider orientation="vertical" flexItem />

            <ToggleButtonGroup size="small">
                <ToggleButton
                    value="h1"
                    selected={editor.isActive("heading", { level: 1 })}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                >
                    H1
                </ToggleButton>

                <ToggleButton
                    value="h2"
                    selected={editor.isActive("heading", { level: 2 })}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                >
                    H2
                </ToggleButton>
            </ToggleButtonGroup>

            <Divider orientation="vertical" flexItem />

            <ToggleButtonGroup size="small">
                <ToggleButton
                    value="bullet"
                    selected={editor.isActive("bulletList")}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                >
                    <FormatListBulletedIcon />
                </ToggleButton>

                <ToggleButton
                    value="ordered"
                    selected={editor.isActive("orderedList")}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                >
                    <FormatListNumberedIcon />
                </ToggleButton>
            </ToggleButtonGroup>

            <Divider orientation="vertical" flexItem />

            <ToggleButton
                value="quote"
                selected={editor.isActive("blockquote")}
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
            >
                <FormatQuoteIcon />
            </ToggleButton>

            <ToggleButton
                value="code"
                selected={editor.isActive("codeBlock")}
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            >
                <CodeIcon />
            </ToggleButton>

            <Divider orientation="vertical" flexItem />

            <ToggleButton
                value="undo"
                disabled={!editor.can().undo()}
                onClick={() => editor.chain().focus().undo().run()}
            >
                <UndoIcon />
            </ToggleButton>

            <ToggleButton
                value="redo"
                disabled={!editor.can().redo()}
                onClick={() => editor.chain().focus().redo().run()}
            >
                <RedoIcon />
            </ToggleButton>
        </Box>
    );
}

export default EditorToolbar;
