# VM UI - Azure Virtual Machine Management Interface

## Overview
Frontend application for Azure VM management with chat-based VM creation using OpenAI API.

## Features
- Role-based interface (User/Admin)
- Chat-based VM creation
- Dashboard for VM management
- Notifications system
- Cost tracking

## Docker Setup
```bash
# Build and run
docker-compose up --build

# Access application
http://localhost:3000
```

## Project Structure
```
frontend-ui-project/
├── src/
│   ├── dashboard.html
│   ├── chat.html
│   ├── notifications.html
│   ├── css/
│   └── js/
├── Dockerfile
└── docker-compose.yml
```