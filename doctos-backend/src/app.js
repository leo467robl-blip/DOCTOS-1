import cors from "cors";
import express from "express";
import router from "./routes/index.js";

const app = express();

app.use(cors());
app.use(express.json());

// rutas API
app.use("/api", router);

// ruta base
app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "API funcionando" });
});

export default app;