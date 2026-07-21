import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

export const cursorPluginKey = new PluginKey("remote-cursors");

function getColor(username) {
    const colors = [
        "#4285F4",
        "#EA4335",
        "#FBBC05",
        "#34A853",
        "#9C27B0",
        "#FF5722",
        "#00ACC1",
        "#7CB342",
    ];

    let hash = 0;

    for (const ch of username) {
        hash += ch.charCodeAt(0);
    }

    return colors[hash % colors.length];
}

export function createCursorPlugin() {
    return new Plugin({
        key: cursorPluginKey,

        state: {
            init() {
                return new Map();
            },

            apply(tr, cursors) {
                const update = tr.getMeta(cursorPluginKey);

                if (!update) {
                    return cursors;
                }

                const next = new Map(cursors);
                next.set(update.username, update);
                return next;
            },
        },

        props: {
            decorations(state) {
                const cursors = cursorPluginKey.getState(state);

                if (!cursors) {
                    return DecorationSet.empty;
                }
                const decorations = [];

                cursors.forEach((cursor) => {
                    if (cursor.from == null) return;
                    const from = Math.min(cursor.from, state.doc.content.size);
                    const to = Math.min(cursor.to, state.doc.content.size);
                    const pos = from;

                    const color = getColor(cursor.username);

                    const caret = document.createElement("span");
                    caret.style.display = "inline-block";
                    caret.style.overflow = "visible";
                    caret.style.width = "0";
                    caret.style.zIndex = "999";
                    caret.style.borderLeft = `2px solid ${color}`;
                    caret.style.height = "1.2em";
                    caret.style.marginLeft = "-1px";
                    caret.style.position = "relative";
                    caret.style.pointerEvents = "none";

                    const label = document.createElement("div");

                    label.textContent = cursor.username;

                    label.style.position = "absolute";
                    label.style.left = "2px";

                    label.style.background = color;
                    label.style.color = "#fff";

                    label.style.padding = "2px 6px";
                    label.style.borderRadius = "4px";
                    label.style.bottom = "100%";
                    label.style.top = "auto";
                    label.style.fontSize = "11px";
                    label.style.fontWeight = "600";
                    label.style.whiteSpace = "nowrap";

                    label.style.zIndex = "9999";
                    label.style.pointerEvents = "none";
                    label.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
                    console.log(label.outerHTML);
                    caret.appendChild(label);

                    if (cursor.from !== cursor.to) {
                        decorations.push(
                            Decoration.inline(cursor.from, cursor.to, {
                                style: `background:${color}33`,
                            })
                        );
                    }
                    decorations.push(
                        Decoration.widget(pos, caret, {
                            side: 1,
                        })
                    );
                });

                return DecorationSet.create(state.doc, decorations);
            },
        },
    });
}
