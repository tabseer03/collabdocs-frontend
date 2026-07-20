import { useState } from "react";
import { Button, Card, CardContent, Container, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            await login(form.email, form.password);

            navigate("/");
        } catch (error) {
            console.error(error);

            alert("Invalid email or password");
        }
    }

    return (
        <Container maxWidth="sm" sx={{ mt: 10 }}>
            <Card>
                <CardContent>
                    <Typography variant="h4" align="center" gutterBottom>
                        Login
                    </Typography>

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            margin="normal"
                            label="Email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                        />

                        <TextField
                            fullWidth
                            margin="normal"
                            label="Password"
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                        />

                        <Button fullWidth sx={{ mt: 3 }} variant="contained" type="submit">
                            Login
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </Container>
    );
}

export default Login;
