
# SwiftBite System Architecture

## 1. Project Overview

SwiftBite is a containerised food-ordering application deployed on an AWS EC2 instance using K3s Kubernetes.

The application uses a React frontend, an Express backend and a PostgreSQL database.

Customers can browse a sample restaurant menu, place orders and view order updates. An administrator can manage incoming orders and update their status.

## 2. System Architecture

```mermaid
flowchart TD
    Customer[Customer Browser] --> Ingress[Traefik Ingress]
    Admin[Administrator Browser] --> Ingress
    Ingress --> Frontend[React Frontend and Nginx]
    Frontend --> Backend[Node.js and Express API]
    Backend --> Database[(PostgreSQL)]
    Database --> Storage[Persistent Volume]

    GitHub[GitHub Repository] --> Actions[GitHub Actions]
    Actions --> GHCR[GitHub Container Registry]
    Actions --> OIDC[AWS OIDC Authentication]
    OIDC --> SSM[AWS Systems Manager]
    SSM --> K3s[K3s on AWS EC2]
    K3s --> Frontend
    K3s --> Backend
    K3s --> Database

    Prometheus[Prometheus] --> Blackbox[Blackbox Exporter]
    Prometheus --> Grafana[Grafana Dashboard]
```

## 3. Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React, Vite, Nginx | Customer and administrator interfaces |
| Backend | Node.js, Express | API and order processing |
| Database | PostgreSQL 16 | Persistent order storage |
| Containerisation | Docker | Application packaging |
| Orchestration | K3s Kubernetes | Deployment and recovery |
| Cloud | AWS EC2 | Application hosting |
| Infrastructure as Code | Terraform | Infrastructure definition |
| CI/CD | GitHub Actions | Automated testing and deployment |
| Image Registry | GitHub Container Registry | Container image storage |
| Deployment Access | AWS OIDC and SSM | Workflow authentication and remote deployment |
| Monitoring | Prometheus, Grafana, Blackbox Exporter | Availability monitoring and alerting |

## 4. Application Request Flow

1. A customer or administrator opens the SwiftBite website.
2. Traefik routes the request to the frontend service.
3. The frontend communicates with the Express backend API.
4. The backend reads and writes order information in PostgreSQL.
5. PostgreSQL stores its data on a persistent volume.
6. Customers can view order status changes made by the administrator.

## 5. Deployment Flow

1. Code is pushed to the GitHub main branch.
2. GitHub Actions installs dependencies and runs backend tests.
3. The frontend is linted and built.
4. Docker images are built and published to GitHub Container Registry.
5. GitHub Actions authenticates with AWS using OIDC.
6. AWS Systems Manager sends deployment commands to EC2.
7. Kubernetes updates the application deployments and checks rollout status.

## 6. Monitoring and Recovery

Prometheus uses Blackbox Exporter to check website availability. Grafana displays monitoring information, while a Prometheus alert rule detects website unavailability.

Kubernetes readiness and liveness probes help detect unhealthy application containers. Kubernetes replaces failed application pods to restore the desired replica state.

PostgreSQL uses persistent storage. Database backup and restoration were tested as part of the project.

## 7. Security Considerations

- GitHub Actions uses OIDC for AWS authentication instead of storing long-lived AWS access keys in the workflow.
- Database credentials are supplied through Kubernetes Secrets.
- PostgreSQL is exposed internally through a Kubernetes ClusterIP service.
- SSH ingress is restricted to a specified administrator IP address in Terraform.
- Gitleaks and Trivy are used for security checks.
- Trivy reported no high or critical vulnerabilities and no secrets, but identified two critical AWS outbound-egress configuration findings. These are documented for review.

## 8. Project Scope

The implemented project demonstrates the core order journey, deployment automation, monitoring, recovery and database backup/restore.

Real payment processing, delivery-rider allocation, live delivery tracking and external customer notifications are outside the current project scope.
