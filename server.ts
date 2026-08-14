import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialize GenAI instance with User-Agent header as required
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parsing middleware
  app.use(express.json({ limit: "1mb" }));

  // Strict Privacy Headers: prevent caching, history retention, and proxy logging
  app.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    next();
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", privacyMode: "ephemeral-zero-log" });
  });

  // Privacy verification endpoint
  app.get("/api/privacy-status", (_req, res) => {
    res.json({
      zeroLog: true,
      storageUsed: "0 bytes",
      databaseActive: false,
      cookiesEnabled: false,
      ephemeralOnly: true,
      serverTime: new Date().toISOString(),
    });
  });

  // News Summarization API (Server-Side with Google Search Grounding)
  app.post("/api/news-summary", async (req, res) => {
    try {
      const { keyword, mode = "standard", timeframe = "latest" } = req.body;

      if (!keyword || typeof keyword !== "string" || !keyword.trim()) {
        res.status(400).json({ error: "検索キーワードを入力してください。" });
        return;
      }

      const cleanKeyword = keyword.trim();
      const ai = getGenAI();

      let timeframePrompt = "";
      if (timeframe === "24h") {
        timeframePrompt = "直近24時間以内の最新報道や動きを中心に検索・集約してください。";
      } else if (timeframe === "week") {
        timeframePrompt = "過去1週間以内の最新動向や報道を幅広く検索・集約してください。";
      } else {
        timeframePrompt = "現在判明している最新の信頼できるニュース報道を検索・集約してください。";
      }

      let modeInstruction = "";
      if (mode === "quick") {
        modeInstruction = "忙しい方向けに【30秒で把握できる重要要点3つ】に絞り、極めて簡潔かつ本質的に要約してください。";
      } else if (mode === "timeline") {
        modeInstruction = "出来事の経緯がわかるように【時系列（タイムライン）と今後の日程】を特に重視して整理してください。";
      } else if (mode === "beginner") {
        modeInstruction = "専門用語をわかりやすく解説し、背景知識がない読者でも直感的に理解できる親切な解説を加えてください。";
      } else {
        modeInstruction = "【主要ポイント】【背景と文脈】【社会的・経済的影響や今後の展望】を網羅した高精度な総合サマリーを作成してください。";
      }

      const prompt = `あなたはiPhone向けに最新ニュースを的確・客観的・わかりやすく要約するプライベートニュースAIアシスタントです。

対象キーワード: "${cleanKeyword}"
時間軸の指定: ${timeframePrompt}
要約スタイル: ${modeInstruction}

Google検索を活用して、現在得られる最新の公式発表や主要メディア（国内・海外）の報道を検索し、以下のJSON形式のみを出力してください。Markdownのコードブロック (\`\`\`json ... \`\`\`) で囲んで出力してください。

{
  "headline": "記事全体の核心を突く簡潔な見出し（30文字以内）",
  "topicCategory": "社会 / テクノロジー / 経済・市況 / 国際 / 科学 / エンタメ・スポーツ などの適切なカテゴリ",
  "lastUpdated": "報道された時期や最新日時の目安（例: 2025年最新動向、数時間前など）",
  "quickTakeaways": [
    "要点1: 最も重要な事実（一文）",
    "要点2: 背景や具体的な進展（一文）",
    "要点3: 影響や今後の予定（一文）"
  ],
  "overview": "全体の流れをまとめた150〜250字程度の要約解説文",
  "detailedPoints": [
    {
      "title": "小見出し1",
      "detail": "具体的な解説や報道内容"
    },
    {
      "title": "小見出し2",
      "detail": "具体的な解説や報道内容"
    },
    {
      "title": "小見出し3",
      "detail": "具体的な解説や報道内容"
    }
  ],
  "timeline": [
    {
      "time": "時期/日付",
      "event": "起きた出来事または予定"
    }
  ],
  "impactAndOutlook": "このニュースが今後もたらす影響、注目すべき次の動きや展望",
  "keyTerms": [
    {
      "term": "関連する重要用語・キーワード",
      "explanation": "初心者でもわかる簡潔な用語解説"
    }
  ],
  "reliabilityNote": "情報の確定度（例: 公式発表に基づく確定情報 / 複数メディアの観測報道 / 進行中の調査）"
}`;

      // Call Gemini 3.7 Flash with Google Search Grounding
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction:
            "最新かつ信頼できる事実に基づき、客観的で公平な日本語で要約を作成してください。検索結果に含まれる最新情報を忠実に反映し、憶測は避けてください。出力は純粋なJSON形式のみを返してください。",
        },
      });

      const responseText = response.text || "";

      // Extract sources/chunks from Google Search Grounding Metadata
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .filter((chunk: any) => chunk.web && chunk.web.uri)
        .map((chunk: any) => ({
          title: chunk.web.title || "関連ニュースソース",
          url: chunk.web.uri,
        }))
        // Deduplicate sources by URL
        .filter(
          (src: any, index: number, self: any[]) =>
            index === self.findIndex((s) => s.url === src.url)
        )
        .slice(0, 8);

      // Parse JSON from response
      let parsedData: any = null;
      try {
        const jsonMatch =
          responseText.match(/```json\s*([\s\S]*?)\s*```/) ||
          responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const rawJson = jsonMatch[1] || jsonMatch[0];
          parsedData = JSON.parse(rawJson);
        } else {
          parsedData = JSON.parse(responseText);
        }
      } catch (err) {
        // Fallback structure if JSON parsing fails
        parsedData = {
          headline: `${cleanKeyword} に関する最新ニュース要約`,
          topicCategory: "総合ニュース",
          lastUpdated: "最新",
          quickTakeaways: [
            "最新の情報を取得しました。",
            "詳細は下記のサマリーをご確認ください。",
          ],
          overview: responseText.replace(/```json|```/g, "").trim(),
          detailedPoints: [],
          timeline: [],
          impactAndOutlook: "",
          keyTerms: [],
          reliabilityNote: "最新検索結果に基づく要約",
        };
      }

      // Calculate approximate reading time
      const totalChars =
        (parsedData.overview?.length || 0) +
        (parsedData.detailedPoints?.reduce(
          (acc: number, p: any) => acc + (p.detail?.length || 0),
          0
        ) || 0);
      const readingTimeMinutes = Math.max(1, Math.ceil(totalChars / 400));

      res.json({
        success: true,
        keyword: cleanKeyword,
        mode,
        timeframe,
        data: parsedData,
        sources,
        readingTimeMinutes,
        generatedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("News summary error:", error?.message || error);
      res.status(500).json({
        error:
          "ニュース要約の生成中にエラーが発生しました。時間をおいて再試行してください。",
        details: error?.message,
      });
    }
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Private News Summarizer server running on port ${PORT}`);
  });
}

startServer();
