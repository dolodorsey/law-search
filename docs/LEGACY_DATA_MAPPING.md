# Legacy `rr_*` to V2 Mapping

| Legacy | V2 target | Migration rule |
| --- | --- | --- |
| `rr_jurisdictions` | `jurisdictions`, `jurisdiction_relationships`, `jurisdiction_geographies` | Resolve stable identity first; replace single-parent assumptions with explicit relationships. |
| `rr_law_records` | `laws`, `law_versions`, `law_summaries`, `law_applicability` | Split stable identity from immutable content. Default every migrated version to `staged` or `blocked`. |
| `rr_law_versions` | `law_versions`, `law_sections`, `version_diffs` | Preserve original timestamps and hashes; never overwrite. |
| `rr_legal_sources` | `legal_sources`, `source_documents`, `source_checks` | Reclassify authority, retrieve an immutable document, and checksum it before publication. |
| `rr_citations` | `citations` | Require a source document and precise page/section locator. |
| `rr_source_law_records` | `citations`, `law_applicability` | Replace broad linking with version-specific evidence. |
| `rr_review_queue_items` | `review_queue_items`, `verification_reviews` | Preserve original reason and outcome as audit metadata. |

## Migration invariants

- A legacy `published` label does not carry over as V2 publication approval.
- Missing official source, citation, jurisdiction, version hash, or reviewer creates a blocking validation error.
- Conflicting jurisdiction or citation matches never auto-merge.
- Count reconciliation is performed after staging, after deduplication, and after the first controlled release.
