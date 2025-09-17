import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { loadDB, saveDB } from "./utils.js";
import { measureModel, computeScaleFactor } from "./scaleModel.js";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/getModel", (req, res) => {
  const { productId } = req.query;
  const db = loadDB();
  res.json(db[productId] || null);
});

app.post("/generateModel", async (req, res) => {
  const { productId, images } = req.body;
  const db = loadDB();
  const product = db[productId];
  if (!product)
    return res.status(404).json({ error: "Produkt nie znaleziony" });

  try {
    // Wyślij zadanie do Meshy.ai
    const payload = {
      image_url:
        "https://rowerszosowy.pl/userdata/public/gfx/35265/C-SPORT-DAMA.jpg", // Assuming the first image is the main one",
      enable_pbr: true,
      should_remesh: true,
      should_texture: true,
    };
    const headers = { Authorization: `Bearer ${process.env.MESHY_API_KEY}` };
    // const response = await axios.post(
    //   "https://api.meshy.ai/openapi/v1/image-to-3d",
    //   payload,
    //   { headers }
    // );

    // const task = response.data;

    // if (!task.result) {
    //   console.error("❌ Meshy.ai response error:", task);
    //   return res
    //     .status(500)
    //     .json({ error: "Błąd Meshy.ai", details: task.result });
    // }

    // console.log("⏳ Zadanie Meshy:", task.result);

    // // Polling
    let modelData = null;
    for (let i = 0; i < 30; i++) {
      const check = await axios.get(
        `https://api.meshy.ai/openapi/v1/image-to-3d/019957fb-e7cb-7210-9109-4e63a0952479`,
        {
          headers,
        }
      );
      const status = check.data;

      if (status.status === "SUCCEEDED") {
        modelData = status.output;
        break;
      }
      if (status.status === "FAILED") {
        console.error("❌ Meshy nie wygenerował modelu:", status);
        return res
          .status(500)
          .json({ error: "Meshy nie wygenerował modelu", details: status });
      }

      console.log("⏳ Status Meshy:", status.status);
      await new Promise((r) => setTimeout(r, 5000));
    }

    if (!modelData) {
      console.error(
        "❌ Timeout Meshy.ai dla zadania:",
        "019957fb-e7cb-7210-9109-4e63a0952479"
      );
      return res
        .status(500)
        .json({
          error: "Timeout Meshy.ai",
          taskId: "019957fb-e7cb-7210-9109-4e63a0952479",
        });
    }

    const glbResp = await fetch(modelData.model_urls.glb);
    const glbBuffer = await glbResp.arrayBuffer();
    const actualDims = await measureModel(glbBuffer);
    const scaleFactor = computeScaleFactor(actualDims, product.dimensions);

    product.glbUrl = modelData.model_urls.glb;
    product.usdzUrl = modelData.model_urls.usdz;
    product.scaleApplied = true;
    product.scaleFactor = scaleFactor;

    db[productId] = product;
    saveDB(db);

    res.json(product);
  } catch (err) {
    console.error("❌ Błąd Meshy:", err, "\nRequest body:", req.body);
    res.status(500).json({
      error: "Meshy error",
      details: err?.message || err,
      request: req.body,
    });
  }
});

app.listen(3000, () =>
  console.log("✅ Backend działa na http://localhost:3000")
);
