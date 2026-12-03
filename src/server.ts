import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.get("/tasks", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({ orderBy: { id: "asc" } });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao listar tasks" });
  }
});

app.post("/tasks", async (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string") {
    res.status(400).json({ error: "title é obrigatório" });
    return;
  }

  try {
    const task = await prisma.task.create({ data: { title } });
    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao criar task" });
  }
});

app.put("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, completed } = req.body;

  if (Number.isNaN(id)) {
    res.status(400).json({ error: "id inválido" });
    return;
  }

  if (title !== undefined && (typeof title !== "string" || !title)) {
    res.status(400).json({ error: "title inválido" });
    return;
  }

  if (completed !== undefined && typeof completed !== "boolean") {
    res.status(400).json({ error: "completed deve ser boolean" });
    return;
  }

  try {
    const exists = await prisma.task.findUnique({ where: { id } });

    if (!exists) {
      res.status(404).json({ error: "Task não encontrada" });
      return;
    }

    const task = await prisma.task.update({
      where: { id },
      data: { title, completed },
    });

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao atualizar task" });
  }
});

app.delete("/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    res.status(400).json({ error: "id inválido" });
    return;
  }

  try {
    const exists = await prisma.task.findUnique({ where: { id } });

    if (!exists) {
      res.status(404).json({ error: "Task não encontrada" });
      return;
    }

    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao remover task" });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
