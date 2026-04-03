import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.scores.list.path, async (req, res) => {
    const topScores = await storage.getTopScores();
    res.json(topScores);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}

async function seedDatabase() {
  const existingScores = await storage.getTopScores(1);
  if (existingScores.length === 0) {
    await storage.createScore({ username: "SniperElite", score: 5000, wave: 10 });
    await storage.createScore({ username: "Rookie", score: 1200, wave: 3 });
    await storage.createScore({ username: "ZombieHunter", score: 3400, wave: 7 });
  }
}

// Run seed
seedDatabase().catch(console.error);
