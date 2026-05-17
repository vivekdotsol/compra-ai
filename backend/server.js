import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "20mb" }));

mongoose.connect(process.env.MONGO_URI);

const chatSchema = new mongoose.Schema(
  {
    messages: Array,
    layout: Object,
    lastModifiedElement: String,
  },
  { timestamps: true },
);

const ChatSession = mongoose.model("ChatSession", chatSchema);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function validateLayout(layout) {
  if (!layout) throw new Error("Layout missing");

  if (!layout.rootNodes || !Array.isArray(layout.rootNodes)) {
    throw new Error("rootNodes invalid");
  }

  if (!layout.nodes || typeof layout.nodes !== "object") {
    throw new Error("nodes invalid");
  }

  return true;
}

function getArtboard(layout) {
  const rootId = layout.rootNodes[0];
  return layout.nodes[rootId];
}

function updateNormalized(node, artboard) {
  node.nx = node.x / artboard.width;
  node.ny = node.y / artboard.height;
  node.nw = node.width / artboard.width;
  node.nh = node.height / artboard.height;
}

function resizeArtboard(layout, width, height) {
  const updated = deepClone(layout);

  const artboard = getArtboard(updated);

  artboard.width = width;
  artboard.height = height;

  artboard.children.forEach((childId) => {
    const node = updated.nodes[childId];

    node.x = node.nx * width;
    node.y = node.ny * height;

    node.width = node.nw * width;
    node.height = node.nh * height;

    if (node.type === "text") {
      if (node.fontSizeRatio) {
        node.style.visual.fontSize = node.fontSizeRatio * width;
      }
    }
  });

  return updated;
}

function findHeadline(layout) {
  return Object.values(layout.nodes).find(
    (n) =>
      n.type === "text" &&
      n.data?.content?.toLowerCase().includes("luxury comfort"),
  );
}

function findOfferBadge(layout) {
  return Object.values(layout.nodes).find(
    (n) => n.type === "shape" && n.data?.shapeType === "circle",
  );
}

function findProduct(layout) {
  return Object.values(layout.nodes).find(
    (n) => n.type === "image" && n.name?.toLowerCase().includes("product"),
  );
}

function moveNode(layout, nodeId, direction) {
  const updated = deepClone(layout);

  const artboard = getArtboard(updated);

  const node = updated.nodes[nodeId];

  if (!node) return updated;

  switch (direction) {
    case "top":
      node.y = 50;
      break;

    case "bottom":
      node.y = artboard.height - node.height - 50;
      break;

    case "center":
      node.x = (artboard.width - node.width) / 2;
      break;

    case "higher":
      node.y -= 100;
      break;
  }

  updateNormalized(node, artboard);

  return updated;
}

function resizeNode(layout, nodeId, scale) {
  const updated = deepClone(layout);

  const artboard = getArtboard(updated);

  const node = updated.nodes[nodeId];

  if (!node) return updated;

  node.width *= scale;
  node.height *= scale;

  if (node.type === "text") {
    if (node.style?.visual?.fontSize) {
      node.style.visual.fontSize *= scale;
    }
  }

  updateNormalized(node, artboard);

  return updated;
}

function changeTextColor(layout, nodeId, color) {
  const updated = deepClone(layout);

  const node = updated.nodes[nodeId];

  if (!node) return updated;

  node.style.visual.color.value = color;

  return updated;
}

function parseSimpleIntent(message) {
  const msg = message.toLowerCase();

  if (msg.includes("9:16")) {
    return {
      action: "resize_artboard",
      width: 1080,
      height: 1920,
    };
  }

  if (msg.includes("headline")) {
    if (msg.includes("top")) {
      return {
        action: "move_headline_top",
      };
    }

    if (msg.includes("smaller")) {
      return {
        action: "headline_smaller",
      };
    }

    if (msg.includes("red")) {
      return {
        action: "headline_red",
      };
    }
  }

  if (msg.includes("offer badge")) {
    if (msg.includes("higher")) {
      return {
        action: "offer_higher",
      };
    }

    if (msg.includes("bigger")) {
      return {
        action: "offer_bigger",
      };
    }
  }

  if (msg.includes("product")) {
    if (msg.includes("large")) {
      return {
        action: "product_large",
      };
    }

    if (msg.includes("center")) {
      return {
        action: "product_center",
      };
    }
  }

  return {
    action: "llm",
  };
}

async function askGPT(layout, history, message) {
  const systemPrompt = `
You are a layout transformation AI agent.

You receive:
- layout JSON
- user instruction
- history

Your job:
- modify layout safely
- preserve structure
- return ONLY valid JSON

Required format:
{
  "explanation": "short message",
  "updatedLayout": {}
}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      ...history,
      {
        role: "user",
        content: `
USER MESSAGE:
${message}

CURRENT LAYOUT:
${JSON.stringify(layout)}
`,
      },
    ],
  });

  const text = completion.choices[0].message.content;

  return JSON.parse(text);
}

app.post("/api/chat", async (req, res) => {
  try {
    const { message, layout, history = [], sessionId } = req.body;

    validateLayout(layout);

    let updatedLayout = deepClone(layout);

    let explanation = "Updated successfully.";

    const intent = parseSimpleIntent(message);

    switch (intent.action) {
      case "resize_artboard":
        updatedLayout = resizeArtboard(
          updatedLayout,
          intent.width,
          intent.height,
        );

        explanation =
          "Converted design to 9:16 while preserving layout proportions.";

        break;

      case "move_headline_top": {
        const headline = findHeadline(updatedLayout);

        if (headline) {
          updatedLayout = moveNode(updatedLayout, headline.id, "top");

          explanation = "Moved headline to the top.";
        }

        break;
      }

      case "headline_smaller": {
        const headline = findHeadline(updatedLayout);

        if (headline) {
          updatedLayout = resizeNode(updatedLayout, headline.id, 0.8);

          explanation = "Made headline smaller.";
        }

        break;
      }

      case "headline_red": {
        const headline = findHeadline(updatedLayout);

        if (headline) {
          updatedLayout = changeTextColor(
            updatedLayout,
            headline.id,
            "#FF0000",
          );

          explanation = "Changed headline color to red.";
        }

        break;
      }

      case "offer_higher": {
        const badge = findOfferBadge(updatedLayout);

        if (badge) {
          updatedLayout = moveNode(updatedLayout, badge.id, "higher");

          explanation = "Moved offer badge higher.";
        }

        break;
      }

      case "offer_bigger": {
        const badge = findOfferBadge(updatedLayout);

        if (badge) {
          updatedLayout = resizeNode(updatedLayout, badge.id, 1.2);

          explanation = "Made offer badge bigger.";
        }

        break;
      }

      case "product_large": {
        const product = findProduct(updatedLayout);

        if (product) {
          updatedLayout = resizeNode(updatedLayout, product.id, 1.2);

          explanation = "Kept the product large.";
        }

        break;
      }

      case "product_center": {
        const product = findProduct(updatedLayout);

        if (product) {
          updatedLayout = moveNode(updatedLayout, product.id, "center");

          explanation = "Centered the product.";
        }

        break;
      }

      default: {
        const aiResult = await askGPT(updatedLayout, history, message);

        updatedLayout = aiResult.updatedLayout;

        explanation = aiResult.explanation;
      }
    }

    validateLayout(updatedLayout);

    let session;

    if (sessionId) {
      session = await ChatSession.findById(sessionId);

      if (session) {
        session.messages.push({
          role: "user",
          content: message,
        });

        session.messages.push({
          role: "assistant",
          content: explanation,
        });

        session.layout = updatedLayout;

        await session.save();
      }
    }

    if (!session) {
      session = await ChatSession.create({
        messages: [
          {
            role: "user",
            content: message,
          },
          {
            role: "assistant",
            content: explanation,
          },
        ],
        layout: updatedLayout,
      });
    }

    res.json({
      success: true,
      sessionId: session._id,
      explanation,
      updatedLayout,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

app.get("/", (req, res) => {
  res.send("Layout Agent Backend Running");
});

app.listen(process.env.PORT || 3001, () => {
  console.log(`Server running on port ${process.env.PORT || 3001}`);
});
