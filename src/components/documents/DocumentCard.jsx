import { Card, CardContent, Typography } from "@mui/material";

function DocumentCard({ document, onClick }) {
    return (
        <Card
            sx={{
                cursor: "pointer",
                transition: ".2s",

                "&:hover": {
                    transform: "scale(1.02)",
                },
            }}
            onClick={onClick}
        >
            <CardContent>
                <Typography variant="h6">{document.title}</Typography>

                <Typography color="text.secondary">Version {document.version}</Typography>
            </CardContent>
        </Card>
    );
}

export default DocumentCard;
