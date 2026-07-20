import { EditorContent } from "@tiptap/react";

function RichTextEditor({ editor }) {
    if (!editor) return null;

    return <EditorContent editor={editor} />;
}

export default RichTextEditor;
