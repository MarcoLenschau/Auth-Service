# Auth Microservice

## Table of Contents
- [Technologys](#Technologys)
- [Prerequisites](#prerequisites)
- [Quickstart](#quickstart)
- [Usage](#usage)

### Technologys

![Express](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Prerequisites
- Docker

## Quickstart

### Clone the repository
```bash
git clone https://github.com/MarcoLenschau/Auth-Service
```

### Change Directory
```bash
cd Auth-Service
```

### Create .env file
```bash
cp example.env .env
```

**Important:**

Open `.env` and enter your own values.

### Build the Container
```bash
docker build -t auth-service .
```

### Start the Container 

#### 1. Local

```bash
docker run --env-file .env -p 3000:3000 auth-service
```

#### 2. From Github Regestry 

```bash
docker run --env-file .env -p 3000:3000 ghcr.io/marcolenschau/auth-service
```
## Usage

### Env Variables
| Variable         | Description                                     | Example Value          |
|------------------|-------------------------------------------------|------------------------|
| PORT             | Port where the backend is accessible.           | 3000                   |