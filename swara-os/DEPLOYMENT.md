
# Deployment Guide for SwaraOS

This guide covers how to deploy the SwaraOS backend to an AWS EC2 instance using Docker and how to build the Android application using Expo EAS.

## Prerequisites

- **AWS Account** (for EC2)
- **Expo Account** (for EAS Build)
- **Docker Hub Account** (optional, for pushing images) or direct transfer
- **Git**

## Part 1: Backend Deployment (AWS EC2 + Docker)

### 1. Prepare EC2 Instance

1.  Launch an **Ubuntu Server 24.04 LTS** (or similar) instance on AWS.
2.  Allow Inbound Traffic on port `80` (HTTP) and `22` (SSH) in the Security Group.
3.  SSH into your instance:
    ```bash
    ssh -i your-key.pem ubuntu@your-ec2-public-ip
    ```

### 2. Install Docker on EC2

Run the following commands on the EC2 instance:

```bash
# Update packages
sudo apt-get update
sudo apt-get install ca-certificates curl gnupg

# Add Docker's official GPG key:
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Add the repository to Apt sources:
echo \
  "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Add user to docker group (avoid sudo)
sudo usermod -aG docker $USER
# Logout and log back in for this to take effect
exit
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### 3. Deploy the Application

**Option A: Build Locally and Copy (Simpler for prototypes)**

1.  **On your local machine**, zip the backend folder (excluding node_modules):
    ```bash
    # Inside swara-os root
    tar -czf backend.tar.gz backend docker-compose.yml
    ```
2.  **SCP to EC2**:
    ```bash
    scp -i your-key.pem backend.tar.gz ubuntu@your-ec2-public-ip:~/
    ```
3.  **On EC2**:
    ```bash
    tar -xzf backend.tar.gz
    cd backend
    # Create .env file if needed (optional, defaults are in Dockerfile)
    # docker compose up -d --build
    ```
    *Note: Since the docker-compose.yml is at the root, you might need to adjust paths or move files. The simpler way is:*
    ```bash
    mv backend swara-backend
    mv docker-compose.yml swara-backend/
    cd swara-backend
    # Edit docker-compose.yml to point build context to . (current dir) instead of ./backend if you moved the file inside.
    docker compose up -d --build
    ```

**Option B: Git Pull on Server (Standard)**

1.  **On EC2**:
    ```bash
    git clone https://github.com/your-username/swara-os.git
    cd swara-os
    docker compose up -d --build
    ```

The backend is now running on port `3000`.

### 4. Configure Nginx (Reverse Proxy & SSL)

For a real app, you should not expose port 3000 directly. Use Nginx.

```bash
sudo apt install nginx certbot python3-certbot-nginx
```

Configure Nginx (`/etc/nginx/sites-available/default`) to proxy `location /api` to `http://localhost:3000`.

## Part 2: Mobile App Build (Android APK)

### 1. Configure EAS

1.  Install EAS CLI globally:
    ```bash
    npm install -g eas-cli
    ```
2.  Login to Expo:
    ```bash
    eas login
    ```
3.  Configure the project (already done in this repo, but for reference):
    ```bash
    cd swara-os/mobile
    eas build:configure
    ```

### 2. Update API URL

Before building, update `swara-os/mobile/src/config.js` or set the environment variable.
For production, hardcode your EC2 public IP or Domain:

```javascript
// src/config.js
export const API_URL = "http://your-ec2-public-ip:3000/api/v1";
// OR https://api.yourdomain.com/api/v1
```

### 3. Build the APK

To build an APK for testing (sideloading):

```bash
eas build -p android --profile preview
```

To build an AAB for Google Play Store:

```bash
eas build -p android --profile production
```

Follow the link provided by EAS to download your artifact.
