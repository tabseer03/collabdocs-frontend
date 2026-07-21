import { Extension } from "@tiptap/core";
import { createCursorPlugin } from "./CursorPlugin";

export const CursorExtension = Extension.create({
    name: "remoteCursor",

    addProseMirrorPlugins() {
        return [createCursorPlugin()];
    },
});
