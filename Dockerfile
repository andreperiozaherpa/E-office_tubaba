# Base image untuk builder
FROM golang:1.24-alpine AS builder

# Set enviroment variabel untuk Go
ENV GO111MODULE=on \
    CGO_ENABLED=0 \
    GOOS=linux \
    GOARCH=amd64

# Mengatur working directory di dalam container
WORKDIR /build

# Menyalin go.mod dan go.sum terlebih dahulu untuk di-cache
COPY go.mod go.sum ./
RUN go mod download

# Menyalin seluruh source code
COPY . .

# Melakukan kompilasi kode Go
RUN go build -o e-office-backend cmd/app/main.go

# ---
# Tahap Eksekusi (Ukuran Image Lebih Kecil)
# ---
FROM alpine:3.18

WORKDIR /app

# Menambahkan timezone data agar manipulasi tanggal sesuai
RUN apk add --no-cache tzdata

# Menyalin binary hasil build dari tahap builder
COPY --from=builder /build/e-office-backend .

# (Opsi) Menyalin file environment jika ingin menggunakannya langsung tanpa docker swarm configs
COPY --from=builder /build/.env .
COPY --from=builder /build/configs ./configs
COPY --from=builder /build/serviceAccountKey.json .

# Ekspose port 8080
EXPOSE 8080

# Command utama yang dijalankan saat container start
CMD ["./e-office-backend"]
