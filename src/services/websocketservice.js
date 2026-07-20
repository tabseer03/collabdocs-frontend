import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client/dist/sockjs";

let client = null;

export const connectWebSocket = (onConnect) => {
    client = new Client({
        webSocketFactory: () => new SockJS("http://localhost:8080/ws"),

        reconnectDelay: 5000,

        debug: (str) => {
            console.log(str);
        },

        onConnect: () => {
            console.log("✅ WebSocket Connected");

            if (onConnect) {
                onConnect();
            }
        },

        onDisconnect: () => {
            console.log("❌ WebSocket Disconnected");
        },

        onStompError: (frame) => {
            console.error("STOMP Error", frame);
        },
    });

    client.activate();
};

export const disconnectWebSocket = () => {
    if (client) {
        client.deactivate();
    }
};

export const getClient = () => client;

export const subscribeToDocument = (documentId, callback) => {
    if (!client || !client.connected) return;

    return client.subscribe(`/topic/document/${documentId}`, (message) => {
        callback(JSON.parse(message.body));
    });
};

export const sendEdit = (editMessage) => {
    if (!client || !client.connected) return;

    client.publish({
        destination: "/app/edit",
        body: JSON.stringify(editMessage),
    });
};

export function subscribeToPresence(documentId, callback) {
    if (!client) return;

    return client.subscribe(`/topic/presence/${documentId}`, (message) =>
        callback(JSON.parse(message.body))
    );
}

export function joinDocument(documentId, username) {
    if (!client) return;

    client.publish({
        destination: "/app/presence/join",
        body: JSON.stringify({
            documentId,
            username,
        }),
    });
}

export function leaveDocument(documentId, username) {
    if (!client) return;

    client.publish({
        destination: "/app/presence/leave",
        body: JSON.stringify({
            documentId,
            username,
        }),
    });
}
