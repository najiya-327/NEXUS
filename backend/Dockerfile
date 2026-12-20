
FROM python:3.12-slim

WORKDIR /app

# Update system packages
RUN apt-get update && apt-get upgrade -y && apt-get clean && rm -rf /var/lib/apt/lists/*

# Install application dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && pip install --no-cache-dir --upgrade pip setuptools

# Create dedicated non-root user
RUN groupadd --system --gid 10001 nexus \
    && useradd --system --uid 10001 --gid nexus \
       --home-dir /app --shell /usr/sbin/nologin nexus

# Copy application source code with correct ownership
COPY --chown=nexus:nexus . .

# Prepare SQLite database directory
RUN mkdir -p /app/data \
    && chown -R nexus:nexus /app/data

# Run application as non-root user
USER nexus:nexus

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
