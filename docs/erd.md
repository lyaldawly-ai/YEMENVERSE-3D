# مخطط علاقات الكيانات (ERD) — YEMENVERSE AI

```mermaid
erDiagram
  GOVERNORATE ||--o{ LANDMARK : contains
  USER ||--o{ LANDMARK : creates
  USER ||--o{ CONTENT_REVIEW : reviews
  USER ||--o{ FAVORITE : saves
  USER ||--o{ REPORT : submits
  USER ||--o{ AUDIT_LOG : performs
  LANDMARK ||--o{ HERITAGE_FACT : documents
  LANDMARK ||--o{ MEDIA_ASSET : has
  LANDMARK ||--o{ MODEL_HOTSPOT : annotates
  LANDMARK ||--o{ CONTENT_REVIEW : receives
  LANDMARK ||--o{ FAVORITE : favorited_by
  LANDMARK ||--o{ REPORT : reported_in

  USER {
    string id PK
    string fullName
    string email UK
    string passwordHash
    enum role
    boolean isActive
  }
  GOVERNORATE {
    string id PK
    string slug UK
    string nameAr UK
    string nameEn
    string description
  }
  LANDMARK {
    string id PK
    string slug UK
    string governorateId FK
    string nameAr
    enum category
    enum status
    boolean isDateVerified
    boolean hasIndoorTour
    boolean indoorTourAuthorized
  }
  HERITAGE_FACT {
    string id PK
    string landmarkId FK
    string title
    string content
    string sourceName
    boolean isVerified
  }
  MEDIA_ASSET {
    string id PK
    string landmarkId FK
    enum type
    string fileUrl
    string license
    boolean isAuthorized
  }
  MODEL_HOTSPOT {
    string id PK
    string landmarkId FK
    string title
    string sourceName
    float posX
    float posY
    float posZ
  }
  CONTENT_REVIEW {
    string id PK
    string landmarkId FK
    string reviewerId FK
    enum decision
    string reason
  }
  FAVORITE {
    string id PK
    string userId FK
    string landmarkId FK
  }
  REPORT {
    string id PK
    string landmarkId FK
    string reporterId FK
    enum type
    enum status
  }
  AUDIT_LOG {
    string id PK
    string actorId FK
    string action
    string entityType
    string entityId
  }
```
