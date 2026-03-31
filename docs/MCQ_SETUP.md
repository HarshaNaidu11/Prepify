# Dynamic MCQ Practice - Setup (Ollama)

## Overview

The MCQ Practice feature uses **Ollama** (local LLM) to generate placement-level MCQs. No API keys, no rate limits—everything runs on your machine.

## 1. Install Ollama

1. Download from [https://ollama.com](https://ollama.com)
2. Install and start Ollama (it runs in the background)

## 2. Pull a Model

In terminal:

```bash
ollama pull llama3.2
```

Other options: `qwen2.5`, `mistral`, `codellama` (good for CS topics)

## 3. Configure (Optional)

In `backend/.env`:

```
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
```

Defaults work if Ollama runs on localhost:11434.

## 4. Run the Application

**Ollama** (if not auto-started):
```bash
ollama serve
ollama run llama3.2   # optional: pre-load model
```

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm start
```

## 5. Using MCQ Practice

1. Go to **MCQ Practice**
2. Select **Subject**, **Difficulty**, **Number of Questions**
3. Click **Start Quiz**
4. Wait for generation (local = no rate limits)
5. Answer and submit

## Troubleshooting

**"Cannot connect to Ollama"**
- Ensure Ollama is running: `ollama serve`
- Pull a model: `ollama pull llama3.2`

**Slow generation**
- Use a smaller model: `qwen2.5:3b` or `phi3:mini`
- Reduce question count to 5–10
