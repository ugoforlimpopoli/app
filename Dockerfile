FROM node:22-alpine AS web
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
ARG GIT_SHA
RUN npm run build

FROM rust:1-bookworm AS server
WORKDIR /src
COPY Cargo.toml Cargo.lock ./
COPY migrations migrations
COPY src src
RUN cargo build --release --locked

FROM gcr.io/distroless/cc-debian12:nonroot
COPY --from=server /src/target/release/ugo-app /app/ugo-app
COPY --from=web /web/dist /app/dist
ENV STATIC_DIR=/app/dist DATABASE_PATH=/data/app.sqlite LISTEN=0.0.0.0:8080
EXPOSE 8080
USER 65532
ENTRYPOINT ["/app/ugo-app"]
