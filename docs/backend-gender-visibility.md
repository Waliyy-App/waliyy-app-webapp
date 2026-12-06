# Backend Gender Visibility Requirement

This repository contains the React client only. The API implementation is hosted separately, so client-side filtering cannot enforce authorization against direct API requests. The backend must enforce the following rules before this feature can be considered secure.

- Resolve the authenticated parent's selected child from the authorized child ID; do not trust a gender, child ID, or target gender supplied in the request body or query string.
- Permit profile discovery only when both genders are exactly `MALE` or `FEMALE` and differ. Apply this to Explore (`GET /parent`), recommendations, search, profile lookup (`GET /recommendation/:id`), likes, and matches.
- Reject like creation and like acceptance when the two selected profiles have the same gender or either gender is missing/invalid. Apply the check to `POST /match/like/child/:id` and `PUT /match/like/child/:id`; do not rely on the client to call these endpoints correctly.
- Keep unlike/rejection available as cleanup actions for legacy invalid interactions, while preventing those records from being returned as discoverable profiles or valid matches.
- Audit existing child records for missing or invalid gender and exclude them until corrected. Audit existing likes and matches for same-gender pairs; invalidate or close them using the backend's normal lifecycle rather than silently presenting them as valid.
- Apply the same checks to every API route that returns profile data, independent of pagination, search, recommendations, or the user's device/session cache.

The frontend's gender checks are defense-in-depth for rendering and normal UI interactions; they are not a substitute for these server-side authorization checks or the required data audit.