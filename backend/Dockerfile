# Multi-stage production build for the FastAPI backend
FROM python:3.10-slim AS builder

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

RUN apt-get update && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

# CPU-only PyTorch first, so sentence-transformers doesn't pull the multi-GB CUDA build
RUN pip install --user torch \
      --index-url https://download.pytorch.org/whl/cpu \
      --extra-index-url https://pypi.org/simple

COPY backend/requirements.txt .
RUN pip install --user -r requirements.txt

# NLTK resources used by the NLP pipeline (incl. the newer *_tab / *_eng names)
RUN python -m nltk.downloader -d /root/nltk_data \
    stopwords punkt punkt_tab wordnet omw-1.4 \
    averaged_perceptron_tagger averaged_perceptron_tagger_eng \
    maxent_ne_chunker maxent_ne_chunker_tab words

# Bake the Hugging Face models into the image so containers start without downloading them
ENV HF_HOME=/root/.cache/huggingface
RUN PATH=/root/.local/bin:$PATH python -c "\
from transformers import pipeline; \
from sentence_transformers import SentenceTransformer; \
pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english'); \
pipeline('text-classification', model='bhadresh-savani/distilbert-base-uncased-emotion'); \
SentenceTransformer('all-MiniLM-L6-v2')"


# Production runtime stage
FROM python:3.10-slim AS runner

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH=/root/.local/bin:$PATH \
    HF_HOME=/root/.cache/huggingface \
    HF_HUB_DISABLE_TELEMETRY=1

COPY --from=builder /root/.local /root/.local
COPY --from=builder /root/nltk_data /root/nltk_data
COPY --from=builder /root/.cache/huggingface /root/.cache/huggingface
COPY backend ./backend

EXPOSE 8000

# Model loading takes a while on first boot, hence the generous start period
HEALTHCHECK --interval=15s --timeout=10s --start-period=180s --retries=5 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen('http://localhost:%s/api/v1/' % os.getenv('PORT', '8000'), timeout=8)" || exit 1

# Hosted platforms (Railway, Render, Fly.io) assign the port via $PORT; default to 8000.
CMD ["sh", "-c", "exec python -m uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
