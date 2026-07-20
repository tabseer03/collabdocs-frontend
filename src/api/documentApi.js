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
