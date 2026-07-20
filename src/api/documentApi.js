import api from "./axios";

export async function getDocuments() {
    const response = await api.get("/documents");
    return response.data;
}

export async function createDocument(title) {
    const response = await api.post("/documents", {
        title,
    });

    return response.data;
}

export async function deleteDocument(id) {
    await api.delete(`/documents/${id}`);
}

export async function getDocument(id) {
    const response = await api.get(`/documents/${id}`);
    return response.data;
}

export async function updateDocument(id, data) {
    const response = await api.put(`/documents/${id}`, data);
    return response.data;
}

export const shareDocument = async (id, data) => {
    const response = await api.post(`/documents/${id}/share`, data);

    return response.data;
};

export const getPermissions = async (documentId) => {
    const response = await api.get(`/documents/${documentId}/permissions`);
    return response.data;
};

export const updatePermission = async (documentId, userId, role) => {
    const response = await api.patch(`/documents/${documentId}/permissions/${userId}`, { role });

    return response.data;
};

export const removePermission = async (documentId, userId) => {
    const response = await api.delete(`/documents/${documentId}/permissions/${userId}`);

    return response.data;
};
