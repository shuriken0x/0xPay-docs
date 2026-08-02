---
title: Deployment
sidebar_position: 1
---

# Deployment

Deploying Zero Pay consists of three simple steps:

1. Install Docker
2. Configure the application
3. Run the deployment

## Docker Installation

Docker (and Docker Compose) must be installed on both the **host machine** (used for building and deploying images) and the **target server** (used for running the services).

Both environments must also have access to the private container registry.

```shell
apt-get update

curl -fsSL https://get.docker.com | sh

docker login
```

> The `docker login` command is required to authenticate with the private container registry before building or deploying images.

## Configuration

Before deployment, configure the `settings.yaml` file.

This is the main configuration file of Zero Pay. It defines blockchain networks, infrastructure services, deployment settings, backups, SSH access, and other system options.

### Blockchain Networks

Each supported blockchain network must be configured individually.

```yaml
networks:
  tron:
    enabled: true
    rpcUrl: "https://..."
```

- `enabled` — Enables or disables the network.
- `rpcUrl` — RPC endpoint used to communicate with the blockchain.

Only enabled networks are initialized during startup.

## Deployment

After completing the configuration, build the Docker images and deploy the application.

```shell
nx run scripts:build-images

nx run scripts:deploy
```

## DNS

Before starting the deployment, configure the following DNS A records:

- `<your-domain>` → `<server-ip>`
- `metrics.<your-domain>` → `<server-ip>`

## Next Steps

Once the deployment is complete, open the Admin Panel and create your first Project to start accepting payments.