import { Grid } from "@mui/material";
import DocumentCard from "./DocumentCard";

function DocumentList({ documents, onOpen }) {
    return (
        <Grid container spacing={2}>
            {documents.map((document) => (
                <Grid item xs={12} md={6} lg={4} key={document.id}>
                    <DocumentCard document={document} onClick={() => onOpen(document.id)} />
                </Grid>
            ))}
        </Grid>
    );
}

export default DocumentList;
