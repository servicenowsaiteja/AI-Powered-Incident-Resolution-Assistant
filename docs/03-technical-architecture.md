# Technical architecture

The diagrams below are the architecture diagrams supplied with this project.

# Architecture: AI-Powered Incident Resolution Assistant

## System
```mermaid
flowchart LR
  U["User or agent"] --> UI["Form, portal or catalog"]
  UI --> L["Server logic and flows"]
  L --> DB[("ServiceNow tables")]
  L --> N["Notifications and logs"]
  SEC["Roles and ACLs"] -.-> DB
```

## Data Flow
```mermaid
flowchart LR
  I["Input"] --> V["Validate"]
  V -->|valid| P["Process"]
  V -->|invalid| E["Error message"]
  P --> T[("incident")]
  T --> R["Lists, reports, notifications"]
```

## Tables
```mermaid
erDiagram
  incident ||--o{ kb_knowledge : "may be helped by"
```

## Workflow
```mermaid
flowchart TD
  S0["Agent clicks Suggest"]
  S1["Fetch similar resolved incidents"]
  S2["Fetch articles"]
  S3["Optional LLM draft"]
  S4["Agent reviews"]
  S5["Agent applies"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> S4
  S4 --> S5
```

## Integration
```mermaid
sequenceDiagram
  participant A as Agent
  participant S as ServiceNow
  participant L as LLM API (advanced)
  A->>S: Suggest resolution
  S->>S: Retrieve and mask
  S->>L: Masked prompt
  L-->>S: Draft
  S-->>A: Draft for review
```


## Modules involved
- Incident Management
- Knowledge Management

## Technologies used
- Retrieval
- GlideRecordSecure
- UI Actions
- Script Includes
- ServiceNow Personal Developer Instance
- JavaScript
- Mermaid
- Git and GitHub
