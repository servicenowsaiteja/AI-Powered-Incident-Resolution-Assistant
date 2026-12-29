# Data model: AI-Powered Incident Resolution Assistant

| Table | Type | Fields |
|---|---|---|
| `incident` | Native | short_description, close_notes, state |
| `kb_knowledge` | Native | short_description, text, workflow_state |

## Relationships
```mermaid
erDiagram
  incident ||--o{ kb_knowledge : "may be helped by"
```

