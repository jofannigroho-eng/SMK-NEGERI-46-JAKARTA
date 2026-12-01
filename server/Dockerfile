# Multi-Stage Build untuk Backend Golang Gin
FROM golang:1.23-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git gcc musl-dev

# Salin modul dan source code
COPY ./server/go.mod* ./server/go.sum* ./
RUN go mod download || true

COPY ./server ./

# Compile binary statis
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o /schoolserve-backend main.go

# Stage 2: Runtime Container Ringan
FROM alpine:3.20

RUN apk --no-cache add ca-certificates tzdata
ENV TZ=Asia/Jakarta

WORKDIR /root/

COPY --from=builder /schoolserve-backend .

EXPOSE 8080

CMD ["./schoolserve-backend"]
