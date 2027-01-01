# Build stage
FROM golang:1.26-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o portfolio-backend .

# Runtime stage
FROM alpine:3.23

RUN apk add --no-cache ca-certificates su-exec && adduser -D -H app

WORKDIR /app

COPY --from=builder /app/portfolio-backend .
COPY docker-entrypoint.sh /usr/local/bin/

RUN mkdir -p /app/uploads

ENV PORT=8080
ENV UPLOAD_PATH=/app/uploads

EXPOSE 8080

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["./portfolio-backend"]
