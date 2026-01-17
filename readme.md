# AI search text documents api

Text search document using AI embeddings and Elasticsearch through a simple REST API.

## Store:
```
POST http://localhost:3000/store
```
```json
{
    "id":"doc1",
    "text":"How to tie your shoes"
}
```

## Find similar:
```
POST http://localhost:3000/find-similar
```
```json
{
    "text":"How do i make sure my shoes do not fall off?"
}
```

## Delete one doc:
```
DELETE http://localhost:3000/delete/doc1
```

# Purge all docs:
```
DELETE http://localhost:3000/purge
```
