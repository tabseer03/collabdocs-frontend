import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { v4 as uuidv4 } from "uuid"; // Assuming you have uuid installed

export const useCollaboration = (documentId, initialContent = "") => {
    const clientRef = useRef(null);
    const [content, setContent] = useState(initialContent);
    const [isConnected, setIsConnected] = useState(false);

    // RGA CRDT State
    const siteIdRef = useRef(uuidv4()); // Unique ID for this user's session
    const logicalClockRef = useRef(0);

    useEffect(() => {
        const socketUrl = import.meta.env.VITE_BACKEND_WS_URL || "http://localhost:8080/ws";

        const client = new Client({
            webSocketFactory: () => new SockJS(socketUrl),
            debug: (str) => console.log("STOMP: ", str),
            reconnectDelay: 5000,
            onConnect: () => {
                setIsConnected(true);

                // Subscribe to document updates
                client.subscribe(`/topic/document/${documentId}`, (message) => {
                    const edit = JSON.parse(message.body);
                    handleIncomingEdit(edit);
                });
            },
            onStompError: (frame) => {
                console.error("Broker reported error: " + frame.headers["message"]);
                console.error("Additional details: " + frame.body);
            },
        });

        client.activate();
        clientRef.current = client;

        return () => {
            client.deactivate();
        };
    }, [documentId]);

    // Handle remote edits from the server
    const handleIncomingEdit = (edit) => {
        // Ignore our own messages since we apply them locally immediately
        if (edit.siteId === siteIdRef.current) return;

        // Sync logical clock
        logicalClockRef.current = Math.max(logicalClockRef.current, edit.timestamp) + 1;

        // Note: In a full implementation, you would pass this edit into a
        // local RgaDocument instance to resolve the final string, exactly
        // as we did on the backend. For this example, we log it.
        console.log("Remote edit received:", edit);
    };

    // Send a local INSERT operation
    const insertCharacter = (value, originId = "HEAD") => {
        logicalClockRef.current += 1;
        const nodeId = `${siteIdRef.current}:${logicalClockRef.current}`;

        const payload = {
            documentId: documentId,
            type: "INSERT",
            nodeId: nodeId,
            originId: originId,
            value: value,
            timestamp: logicalClockRef.current,
            siteId: siteIdRef.current,
        };

        if (clientRef.current && clientRef.current.connected) {
            clientRef.current.publish({
                destination: "/app/document.edit",
                body: JSON.stringify(payload),
            });
        }

        return nodeId; // Return node ID so the frontend can track origins
    };

    // Send a local DELETE operation
    const deleteCharacter = (nodeId) => {
        logicalClockRef.current += 1;

        const payload = {
            documentId: documentId,
            type: "DELETE",
            nodeId: nodeId,
            originId: null, // Not needed for delete
            value: "",
            timestamp: logicalClockRef.current,
            siteId: siteIdRef.current,
        };

        if (clientRef.current && clientRef.current.connected) {
            clientRef.current.publish({
                destination: "/app/document.edit",
                body: JSON.stringify(payload),
            });
        }
    };

    return {
        content,
        isConnected,
        insertCharacter,
        deleteCharacter,
    };
};
