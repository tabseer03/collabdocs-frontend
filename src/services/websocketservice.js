import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client/dist/sockjs";

let client = null;

let connecting = false;

export const connectWebSocket = (onConnect) => {
    if (client?.connected) {
        onConnect?.();
        return;
    }

    if (connecting) {
        return;
    }

    connecting = true;

    client = new Client({
        webSocketFactory: () => new SockJS("http://localhost:8080/ws"),

        reconnectDelay: 5000,

        debug: console.log,

        onConnect: () => {
            connecting = false;
            onConnect?.();
        },

        onDisconnect: () => {
            connecting = false;
        },

        onStompError: console.error,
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
    console.log("SUBSCRIBING TO", documentId);

    if (!client || !client.connected) {
        console.log("CLIENT NOT CONNECTED");
        return;
    }

    return client.subscribe(`/topic/document/${documentId}`, (message) => {
        console.log("DOCUMENT MESSAGE RECEIVED");
        console.log(message.body);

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

export function sendCursor(message) {
    if (!client) return;

    console.log("Sending cursor:", message);
    console.log("Publishing with client", client);
    client.publish({
        destination: "/app/cursor",
        body: JSON.stringify(message),
    });
}

export function subscribeToCursor(documentId, callback) {
    console.log("subscribeToCursor called");
    console.log("Client object", client);
    if (!client) {
        console.log("client is null");
        return;
    }

    console.log("client.connected =", client.connected);

    return client.subscribe(`/topic/cursor/${documentId}`, (message) => {
        console.log("Cursor callback fired");

        callback(JSON.parse(message.body));
    });
}
