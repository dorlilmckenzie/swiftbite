
# SwiftBite
## Design and Implementation of an Automated Deployment and Monitoring Platform Using Docker, Kubernetes and GitHub Actions

SwiftBite is a containerised food-ordering application designed to demonstrate how a web application can be developed, deployed, monitored and maintained using modern DevOps tools.

The project implements a simple food-ordering journey supported by an automated CI/CD pipeline, Kubernetes orchestration, persistent database storage, monitoring, security scanning and recovery procedures.

**Live Application:** http://54.92.213.150
**GitHub Repository:** https://github.com/dorlilmckenzie/swiftbite

---

## 1. Project Overview

The project demonstrates the deployment and operation of a food-ordering application using AWS infrastructure and a lightweight Kubernetes cluster.

The application focuses on one sample restaurant and a complete order-management journey:

1. Customers view the available food menu.
2. Customers place food orders.
3. Orders are stored in a PostgreSQL database.
4. An administrator updates the order status.
5. Customers can view the updated order status.

The main objective is to demonstrate both application functionality and the DevOps processes required to deploy, monitor and maintain the application.

## 2. Key Features

### Application Features
- Food menu and restaurant display.
- Customer order placement.
- Order storage in PostgreSQL.
- Administrative order-status updates.
- Customer order-status viewing.

### DevOps Features
- Docker containerisation.
- Infrastructure provisioning with Terraform.
- Kubernetes deployment and service management using K3s.
- Automated CI/CD with GitHub Actions.
- Container image publishing to GitHub Container Registry (GHCR).
- Kubernetes readiness and liveness probes.
- Persistent PostgreSQL storage.
- Database backup and restore validation.
- Monitoring and alerting with Prometheus, Grafana and Blackbox Exporter.
- Security scanning with Gitleaks and Trivy.
- Deployment and recovery exercises.

## 3. Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Containerisation | Docker, Docker Compose |
| Infrastructure as Code | Terraform |
| Cloud Infrastructure | AWS EC2 |
| Container Orchestration | Kubernetes (K3s) |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |
| Deployment Access | AWS OIDC and Systems Manager |
| Monitoring | Prometheus, Grafana |
| Availability Checks | Blackbox Exporter |
| Security Scanning | Gitleaks, Trivy |

## 4. System Architecture

The application runs on an AWS EC2 instance with K3s managing the application containers.

- The customer accesses the application through the public web address.
- Traefik routes incoming requests to the frontend service.
- The frontend communicates with the Express backend.
- The backend communicates with PostgreSQL.
- PostgreSQL stores order information using persistent storage.
- Prometheus and Blackbox Exporter monitor application availability.
- Grafana provides monitoring dashboards.
- GitHub Actions builds, publishes and deploys application images.

See [System Architecture](docs/architecture.md) for the architecture diagram and detailed explanation.

## 5. Local Development Setup

### Requirements

- Git
- Node.js 22 or later
- Docker
- Docker Compose

### Clone the repository

```bash
git clone https://github.com/dorlilmckenzie/swiftbite.git
cd swiftbite
```

### Start the application

Set a local development database password and start the services:

```bash
DB_PASSWORD='choose-a-local-password' docker compose up --build
```

The application services will be available at:

| Service | Local Address |
|---|---|
| Frontend | http://localhost:8090 |
| Backend health check | http://localhost:3001/api/health |
| PostgreSQL | localhost:5433 |

To stop the application:

```bash
docker compose down
```

The database uses a Docker named volume so its data is retained when the containers are stopped and removed. Do not use `docker compose down -v` unless you intend to delete that volume.

**Note:** The Compose configuration is intended for local development. Production credentials must be managed securely and must not reuse development passwords.

## 6. Infrastructure and Kubernetes Deployment

Terraform is used to define the AWS infrastructure required to host the application.

The deployment environment includes:

- An AWS EC2 instance running Ubuntu.
- A configured security group controlling network access.
- Encrypted EBS storage.
- A K3s Kubernetes cluster.
- Kubernetes Deployments and Services for the frontend, backend and database.
- A persistent volume claim for PostgreSQL data.

The frontend and backend are deployed as separate application workloads. PostgreSQL is exposed internally through a Kubernetes ClusterIP service rather than directly to the public internet.

Readiness and liveness probes help Kubernetes determine whether application containers are ready to receive traffic and whether they need to be restarted.

## 7. CI/CD Pipeline

GitHub Actions automates the application delivery process whenever changes are pushed to the main branch.

The pipeline follows these stages:

1. **Test and Build:** Installs dependencies, runs backend tests, checks frontend code with ESLint, builds the frontend and builds Docker images.
2. **Publish Images:** Publishes the frontend and backend Docker images to GitHub Container Registry.
3. **Deploy:** Uses GitHub OpenID Connect (OIDC) to obtain AWS access and AWS Systems Manager to execute deployment commands on the EC2 instance.
4. **Verify Deployment:** Updates the Kubernetes application images and checks that the deployments complete successfully.

The publishing and deployment stages depend on the successful completion of the preceding pipeline stage. This prevents a failed test or build from proceeding to deployment.

## 8. Monitoring and Incident Recovery

Prometheus, Grafana and Blackbox Exporter are used to monitor application availability.

The monitoring implementation includes:

- HTTP availability checks against the SwiftBite website.
- Prometheus metrics collection.
- Grafana monitoring dashboards.
- A `SwiftBiteWebsiteDown` alert rule.
- Alert firing and recovery validation.

An incident exercise was performed by temporarily scaling the frontend deployment to zero replicas. Blackbox Exporter detected that the website was unavailable, and Prometheus triggered the configured alert.

The frontend was subsequently restored, and the availability check returned to a successful state.

Evidence of the alert and recovery exercise is available in `evidence/monitoring/`.

## 9. Database Backup and Restore

PostgreSQL uses persistent storage to retain application data.

A database backup was created using `pg_dump`. The backup was then validated by restoring the data into a separate test database and checking the restored records.

This exercise demonstrates that database data can be backed up and recovered independently of the application containers.

The generated SQL backup is kept out of the public repository to avoid exposing application data.

## 10. Security Implementation

Security was considered across the application, infrastructure and deployment pipeline.

The project includes:

- GitHub Actions OIDC authentication for AWS deployment access.
- Kubernetes Secrets for database credentials.
- Restricted SSH access through the AWS security group.
- Encrypted EC2 storage.
- Internal-only PostgreSQL service access.
- Non-root application containers.
- Read-only container filesystems where configured.
- Disabled privilege escalation and dropped Linux capabilities where configured.
- Gitleaks scanning for exposed secrets.
- Trivy scanning for vulnerabilities and configuration issues.

### Security Scan Results

**Gitleaks:** No exposed secrets were detected in the scanned repository history.

**Trivy:** No high or critical vulnerabilities and no secrets were reported in the latest scan. Two critical AWS security-group misconfiguration findings relating to outbound HTTP/HTTPS access were identified and documented for review.

The outbound access supports required services such as container image retrieval and deployment operations. These findings remain a security consideration rather than being reported as fully resolved.

## 11. Project Evidence

Project evidence is organised into the `evidence/` directory.

| Folder | Evidence |
|---|---|
| `application/` | Application interface and functionality |
| `cicd/` | GitHub Actions pipeline |
| `database/` | Database backup and restore validation |
| `infrastructure/` | AWS infrastructure |
| `kubernetes/` | Kubernetes deployments and operations |
| `monitoring/` | Monitoring dashboards, alert firing and recovery |
| `rollback/` | Deployment rollback exercise |
| `security/` | Gitleaks and Trivy reports |

## 12. Project Scope and Future Improvements

The current implementation focuses on one sample restaurant and the core food-ordering journey.

The following features are outside the current project scope and can be considered for future development:

- Integration with a real payment gateway.
- Delivery rider assignment.
- Live delivery location tracking.
- External SMS and email notifications.
- HTTPS configuration and a custom domain.
- Further restriction of infrastructure outbound network access.

## 13. Conclusion

SwiftBite demonstrates how an application can be containerised, deployed and managed using AWS, Docker, Kubernetes and GitHub Actions.

The project brings together application development, infrastructure automation, continuous integration and deployment, persistent database storage, monitoring, security scanning and recovery exercises.

It provides a practical demonstration of how DevOps practices support application availability, reliable deployments, operational visibility and maintainability.
