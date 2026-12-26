FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends nodejs python3 gcc g++ default-jdk-headless ca-certificates && rm -rf /var/lib/apt/lists/*
USER 65534:65534
WORKDIR /work
